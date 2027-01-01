// Each preview and test run gets its own opaque-origin frame. Never evaluate project code in the IDE.
const policy =
  "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; font-src data:; connect-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'; object-src 'none'; worker-src 'none'";
const send = function (isTest) {
  const log = [],
    checks = [];
  const line = (value) => {
    try {
      return typeof value === 'string' ? value : (JSON.stringify(value) ?? String(value));
    } catch {
      return String(value);
    }
  };
  const post = window.parent.postMessage.bind(window.parent);
  function report(level, ...args) {
    if (log.length >= 80) return;
    const row = { level, text: args.map(line).join(' ').slice(0, 1600) };
    log.push(row);
    if (!isTest) post({ kind: 'console', row }, '*');
  }
  for (const name of ['log', 'error', 'info', 'warn']) console[name] = (...args) => report(name, ...args);
  addEventListener('error', (e) => report('error', e.message || 'Resource failed to load'), true);
  addEventListener('unhandledrejection', (e) => report('error', line(e.reason)));
  addEventListener('submit', (e) => e.preventDefault(), true);
  addEventListener(
    'click',
    (e) => {
      if (e.target.closest?.('a')) e.preventDefault();
    },
    true,
  );
  window.test = (name, fn) => {
    try {
      const result = fn();
      if (result?.then) throw Error('Use synchronous tests');
      if (result === false) throw Error('Returned false');
      checks.push({ name, pass: true });
    } catch (err) {
      checks.push({ name, pass: false, error: String(err.message || err).slice(0, 500) });
    }
  };
  window.equal = (actual, expected) => {
    if (!Object.is(actual, expected)) throw Error('Expected ' + line(expected) + ', got ' + line(actual));
  };
  window.__labDone = () =>
    setTimeout(
      () =>
        post(
          {
            kind: 'tests',
            rows: checks
              .slice(0, 100)
              .concat(
                log
                  .filter((r) => r.level === 'error')
                  .map((r) => ({ name: 'Runtime error', pass: false, error: r.text })),
              ),
          },
          '*',
        ),
      0,
    );
};
function doc(files, tests) {
  const parsed = new DOMParser().parseFromString(
    '<!doctype html><html><head></head><body></body></html>',
    'text/html',
  );
  // Template parsing keeps resource references inert until CSP is installed inside the frame.
  const tpl = parsed.createElement('template');
  tpl.innerHTML = files['index.html'] || '<p>Create index.html to start the preview.</p>';
  const page = tpl.content;
  page.querySelectorAll('base,meta[http-equiv],iframe,object,embed').forEach((x) => x.remove());
  const norm = (s) => s.replace(/^(?:\.\/|\/)/, '').split(/[?#]/)[0];
  for (const el of page.querySelectorAll('link')) {
    const name = norm(el.getAttribute('href') || '');
    if (el.rel === 'stylesheet' && Object.hasOwn(files, name)) {
      const style = parsed.createElement('style');
      style.textContent = files[name].replace(/<\/style/gi, '<\\/style');
      el.replaceWith(style);
    } else el.remove();
  }
  for (const el of page.querySelectorAll('script[src]')) {
    const name = norm(el.getAttribute('src'));
    if (!Object.hasOwn(files, name) || name === 'tests.js') {
      el.remove();
      continue;
    }
    el.removeAttribute('src');
    el.textContent = files[name].replace(/<\/script/gi, '<\\/script');
  }
  const testCode = tests ? (files['tests.js'] || '').replace(/<\/script/gi, '<\\/script') : '';
  return (
    '<!doctype html><meta charset=utf-8><meta http-equiv="Content-Security-Policy" content="' +
    policy +
    '"><script>(' +
    send.toString() +
    ')(' +
    !!tests +
    ')</script>' +
    tpl.innerHTML +
    (tests
      ? '<script>' + testCode + '</script><script>window.addEventListener("load",window.__labDone)</script>'
      : '')
  );
}
export const preview = (files) => doc(files, false);
export function runTests(files) {
  return new Promise((resolve) => {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.cssText =
      'position:fixed;left:-200vw;top:0;width:640px;height:360px;visibility:hidden;pointer-events:none;border:0';
    frame.inert = true;
    frame.title = 'Isolated test run';
    const end = (rows) => {
      clearTimeout(timer);
      window.removeEventListener('message', receive);
      frame.remove();
      resolve(rows);
    };
    function receive(e) {
      if (e.source !== frame.contentWindow || e.data?.kind !== 'tests' || !Array.isArray(e.data.rows)) return;
      end(
        e.data.rows.slice(0, 100).map((r) => ({
          name: String(r?.name).slice(0, 180),
          pass: r?.pass === true,
          error: String(r?.error || '').slice(0, 500),
        })),
      );
    }
    const timer = setTimeout(
      () => end([{ name: 'Test runner', pass: false, error: 'No response in 5 seconds.' }]),
      5000,
    );
    window.addEventListener('message', receive);
    frame.srcdoc = doc(files, true);
    document.body.appendChild(frame);
  });
}
export const describe = (rows) =>
  rows.length
    ? rows.map((r) => (r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.error ? ' · ' + r.error : '')).join('\n')
    : 'No tests defined.';

// Get concrete observations in a fresh sandbox without running the project's tests
// or adding any code to the user's workspace.
export async function inspectPreview(files) {
  const inspect = `const elements = [...document.querySelectorAll("body, body *:not(script, style)")].slice(0, 25);
    for (const el of elements) {
      const style = getComputedStyle(el);
      const selector = el.localName + (el.id ? "#" + el.id : "") + [...el.classList].map(c => "." + c).join("");
      const text = el.childElementCount ? "" : el.textContent.trim().slice(0, 30);
      let motion = "";
      if (style.animationName !== "none") {
        motion = " animation=" + style.animationName + " " + style.animationDuration;
        const animation = el.getAnimations().find(a=>a.animationName===style.animationName);
        const timing=animation?.effect?.getTiming();
        if (timing && timing.duration > 0 && Number.isFinite(timing.duration)) {
          animation.pause();
          const centers = [0,.25,.5,.75].map(t=>{
            animation.currentTime = timing.delay + timing.duration*t;
            const r = el.getBoundingClientRect();
            return [r.x + r.width/2, r.y + r.height/2];
          });
          const moved = centers.some(([x,y])=>Math.hypot(x-centers[0][0],y-centers[0][1])>1);
          motion += moved ? " (center moves)" : " (center stays put)";
        }
      }
      test(selector + motion + " " + text + " · " + style.color + " · " + style.display, () => true);
      for (const pseudo of ["::before","::after"]) {
        const part=getComputedStyle(el,pseudo);
        if(part.animationName!=="none" && part.content!=="none")
          test(selector+pseudo+" animation="+part.animationName+" "+part.animationDuration,()=>true);
      }
    }`;
  const rows = await runTests({ ...files, 'tests.js': inspect });
  return rows.map((r) => (r.pass ? r.name : r.name + ' · ' + r.error)).join('\n');
}
