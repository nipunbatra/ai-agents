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
export async function load(m, signal, progress, device = 'auto', requestedThreads = autoThreads()) {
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
  const [{ Wllama }, { default: wasm }, { default: compat }] = await Promise.all([
    import('@wllama/wllama'),
    import('@wllama/wllama/esm/wasm/wllama.wasm?url'),
    import('@wllama/wllama-compat/wasm/wllama.wasm?url'),
  ]);
  // A browser exposes a single adapter to this runtime. Avoid software adapters.
  let adapter;
  if (device !== 'cpu') {
    try {
      adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
    } catch {}
  }
  const gpu = !!adapter && !(adapter.info?.isFallbackAdapter || adapter.isFallbackAdapter);
  const threads = Math.min(threadLimit(), Math.max(1, Math.floor(requestedThreads)));
  const plans = [...(gpu ? [[true, Math.min(threads, 4)]] : []), [false, threads]];
  if (threads > 1) plans.push([false, 1]);
  for (const [offload, n] of plans) {
    signal.throwIfAborted();
    progress(
      offload ? 'Starting WebGPU' : 'Starting CPU · ' + n + (n === 1 ? ' thread' : ' threads'),
      m.size,
    );
    let layers = 0;
    function report(...args) {
      const match = args.join(' ').match(/offloaded (\d+)\/\d+ layers to GPU/i);
      if (match) layers = Number(match[1]);
    }
    const engine = new Wllama(
      { default: new URL(wasm, document.baseURI).href },
      {
        logger: { debug: report, log: report, warn: report, error: report },
      },
    );
    engine.setCompat({ wasm: new URL(compat, document.baseURI).href });
    try {
      await engine.loadModel([file], {
        n_ctx: 4096,
        n_batch: 256,
        n_ubatch: 128,
        n_threads: n,
        n_gpu_layers: offload ? 999 : 0,
        flash_attn: false,
        seed: 42,
      });
      signal.throwIfAborted();
      const actual = engine.isMultithread() ? engine.getNumThreads() : 1;
      if (offload && !layers) throw Error('GPU offload unavailable.');
      llm = engine;
      return { backend: offload ? 'WebGPU' : 'CPU', layers, threads: actual, device, requestedThreads };
    } catch (err) {
      try {
        await engine.exit();
      } catch {}
      if (signal.aborted || (!offload && n === 1)) throw err;
      console.warn('Trying another local backend.', err.message);
    }
  }
}
export function threadLimit() {
  if (!globalThis.crossOriginIsolated || typeof SharedArrayBuffer === 'undefined') return 1;
  return Math.max(1, Math.min(16, (navigator.hardwareConcurrency || 2) - 1));
}
export const autoThreads = () =>
  Math.min(threadLimit(), Math.max(1, Math.ceil((navigator.hardwareConcurrency || 2) / 2)));
export function backendText(m) {
  return m.backend === 'WebGPU'
    ? 'WebGPU'
    : 'CPU · ' + m.threads + (m.threads === 1 ? ' thread' : ' threads');
}
const clean = (text) => text.replaceAll('<|', '< |');
export async function infer(system, user, grammar, signal, update, limit = 650, prefix = '') {
  if (!llm) throw Error('Choose a local model first.');
  const prompt =
    '<|im_start|>system\n' +
    clean(system) +
    '<|im_end|>\n<|im_start|>user\n' +
    clean(user) +
    '<|im_end|>\n<|im_start|>assistant\n' +
    clean(prefix);
  const tokens = (await llm.tokenize(prompt, { addSpecial: true, parseSpecial: true })).length;
  if (tokens + limit > 4090)
    throw Error('The task exceeds the 4,096-token context. Use a shorter prompt or work on a smaller file.');
  signal.throwIfAborted();
  let count = 0,
    text = '',
    processed = 0;
  const started = performance.now();
  const publish = (total = tokens) => update(text, total, count, processed, performance.now() - started);
  publish();
  const stop = new AbortController();
  const cancel = () => stop.abort();
  signal.addEventListener('abort', cancel, { once: true });
  let complete = false;
  try {
    await llm.createCompletion({
      prompt,
      grammar,
      temperature: 0,
      seed: 42,
      max_tokens: limit,
      return_progress: true,
      stream: true,
      abortSignal: stop.signal,
      onData({ choices, usage, prompt_progress: reading }) {
        if (complete || signal.aborted) return;
        if (reading) processed = Math.min(tokens, reading.cache + reading.processed);
        const chunk = choices[0]?.text;
        if (chunk) {
          processed = tokens;
          text += chunk;
          count++;
        }
        if (usage) count = usage.completion_tokens;
        publish(usage?.prompt_tokens);
        if (/```[\s\S]*?```/.test(prefix + text)) {
          complete = true;
          cancel();
        }
      },
    });
  } catch (e) {
    if (!complete) throw e;
  } finally {
    signal.removeEventListener('abort', cancel);
  }
  signal.throwIfAborted();
  return prefix + text;
}
