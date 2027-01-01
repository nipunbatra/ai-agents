// This module only contacts pinned Qwen files when someone explicitly requests a download.
const cacheName = 'ai-agents/lab-models-v1';
const qwen = [
  {
    id: '0.5',
    size: 491400064,
    rev: 'ebb2015119c907b064c512bf053e945850b5875f',
    detail: 'Coding model. Try a small, specific change.',
  },
  {
    id: '1.5',
    size: 1117320768,
    rev: 'f86cb2c1fa58255f8052cc32aeede1b7482d4361',
    detail: 'Better for code changes. Needs more memory and time.',
  },
].map((m) => ({
  ...m,
  name: 'Qwen2.5 Coder ' + m.id + 'B',
  url:
    'https://huggingface.co/Qwen/Qwen2.5-Coder-' +
    m.id +
    'B-Instruct-GGUF/resolve/' +
    m.rev +
    '/qwen2.5-coder-' +
    m.id +
    'b-instruct-q4_k_m.gguf',
}));
const tiny = [
  {
    id: '135',
    size: 105454432,
    rev: '09816acd5d99df7be770d85ea30822623dab342c',
    quant: 'Q4_K_M',
    detail: 'Smallest. Try explaining a line. Edits can be unreliable.',
  },
  {
    id: '360',
    size: 229733280,
    rev: '7be6f65f1db715fe5dc5a4634c0d459b4eed42ec',
    quant: 'Q4_0',
    detail: 'Compact experiment. Compare its edits with Qwen.',
  },
].map((m) => {
  const base = 'SmolLM2-' + m.id + 'M-Instruct';
  return {
    ...m,
    name: 'SmolLM2 ' + m.id + 'M',
    url:
      'https://huggingface.co/bartowski/' +
      base +
      '-GGUF/resolve/' +
      m.rev +
      '/' +
      base +
      '-' +
      m.quant +
      '.gguf',
  };
});
export const models = [...tiny, ...qwen.map((m) => ({ ...m, quant: 'Q4_K_M' }))];
export const sizeText = (n) => (n >= 1e9 ? (n / 1e9).toFixed(2) + ' GB' : Math.round(n / 1e6) + ' MB');
export const cached = async () => {
  const cache = await caches.open(cacheName);
  return (await cache.keys()).map((k) => models.find((m) => k.url === m.url)?.id).filter(Boolean);
};
export const forget = async (m) => (await caches.open(cacheName)).delete(m.url);
let llm;
export async function unload() {
  const old = llm;
  llm = null;
  if (old) await old.exit();
}
export async function load(m, signal, progress) {
  const cache = await caches.open(cacheName);
  const present = await cache.match(m.url);
  let file;
  if (present) file = await present.blob();
  if (!file || file.size !== m.size) {
    if (present) await cache.delete(m.url);
    progress('Downloading', 0);
    const res = await fetch(m.url, { credentials: 'omit', referrerPolicy: 'no-referrer', signal });
    if (!res.ok) throw Error('Download failed (HTTP ' + res.status + '). Check access to Hugging Face.');
    const reader = res.body.getReader(),
      chunks = [];
    let received = 0,
      last = 0;
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      chunks.push(value);
      received += value.length;
      if (Date.now() - last > 160) {
        progress('Downloading', received);
        last = Date.now();
      }
    }
    file = new Blob(chunks);
    chunks.length = 0;
    if (file.size !== m.size || (await file.slice(0, 4).text()) !== 'GGUF')
      throw Error('Incomplete model. Please retry the download.');
    progress('Saving', file.size);
    await cache.put(m.url, new Response(file));
  }
  signal.throwIfAborted();
  progress('Loading', m.size);
  await unload();
  const [{ Wllama }, { default: wasm }] = await Promise.all([
    import('@wllama/wllama/esm/index.js'),
    import('@wllama/wllama/esm/single-thread/wllama.wasm?url'),
  ]);
  const engine = new Wllama(
    { 'single-thread/wllama.wasm': new URL(wasm, document.baseURI).href },
    { suppressNativeLog: true },
  );
  try {
    await engine.loadModel([file], { n_ctx: 4096, n_batch: 128, n_threads: 1, seed: 42 });
    signal.throwIfAborted();
    llm = engine;
  } catch (err) {
    try {
      await engine.exit();
    } catch {}
    throw err;
  }
}
const clean = (text) => text.replaceAll('<|', '< |');
export async function infer(system, user, grammar, signal, update, limit = 650) {
  if (!llm) throw Error('Choose a local model first.');
  const prompt =
    '<|im_start|>system\n' +
    clean(system) +
    '<|im_end|>\n<|im_start|>user\n' +
    clean(user) +
    '<|im_end|>\n<|im_start|>assistant\n';
  const tokens = (await llm.tokenize(prompt, true)).length;
  if (tokens + limit > 4090)
    throw Error('The task exceeds the 4,096-token context. Use a shorter prompt or work on a smaller file.');
  signal.throwIfAborted();
  let count = 0;
  update('', tokens, 0);
  const result = await llm.createCompletion(prompt, {
    nPredict: limit,
    sampling: { temp: 0, grammar },
    useCache: false,
    abortSignal: signal,
    onNewToken: (_token, _piece, text, opt) => {
      count++;
      if (/```[\s\S]*?```/.test(text)) opt.abortSignal();
      if (count % 3 === 0) update(text, tokens, count);
    },
  });
  signal.throwIfAborted();
  update(result, tokens, count);
  return result;
}
