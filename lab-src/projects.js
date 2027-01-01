const html = (title, main, js, setup = '') => `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
${main}
  <script src="${js}"></script>
${setup}</body>
</html>`;
const test = (name, body) => `test("${name}", () => {
  ${body}
});`;
const counter = `let count = 0;

function increment() {
  count += 1;
  update();
}

function decrement() {
  count -= 2; // TODO: Subtract exactly one from count.
  update();
}

function reset() {
  count = 0;
  update();
}

function update() {
  document.getElementById("count").textContent = count;
}
`;
const counterBody = `  <main>
    <h1>Orbit counter</h1>
    <output id="count">0</output>
    <div>
      <button onclick="decrement()" aria-label="Subtract one">−</button>
      <button onclick="increment()" aria-label="Add one">+</button>
      <button onclick="reset()">Reset</button>
    </div>
  </main>
  <aside class="planet" aria-hidden="true"></aside>`;
const orbit = `* { box-sizing: border-box; }
body {
  margin: 0; min-height: 100vh; overflow: hidden;
  display: grid; align-items: center;
  font-family: system-ui, sans-serif;
  color: white; background: radial-gradient(ellipse at 95% 72%, #523598, #212053 46%, #0d1133 94%);
}
body::before {
  content: ""; position: absolute; inset: -15%; opacity: .86; transform: rotate(-11deg); pointer-events: none;
  background-image:
    radial-gradient(circle at 11px 12px, white .8px, transparent 1.4px),
    radial-gradient(circle at 49px 37px, #dae3ff .8px, transparent 1px),
    radial-gradient(circle at 14px 40px, #c5bcff .65px, transparent 1.2px),
    radial-gradient(circle at 76px 80px, #fff .8px, transparent 1.3px);
  background-size: 97px 89px, 137px 109px, 73px 61px, 179px 123px;
}
main { text-align: center; width: 58%; position: relative; z-index: 2; }
h1 { text-transform: uppercase; letter-spacing: .38em; font-size: clamp(10px, 2.6vw, 22px); color: #ebd9ff; margin: 0; }
output { display: block; font-size: min(12vw, 27vh); font-weight: 800; line-height: 1.45; }
main div { display: flex; justify-content: center; flex-wrap: wrap; gap: 2vw; }
button {
  color: white; border: 1.5px solid #ccc5ff; border-radius: 9px;
  background: #ffffff12; font: 600 clamp(13px, 2.5vw, 20px) system-ui;
  min-width: 2.9em; min-height: 2.3em; padding: 0 .95em; cursor: pointer;
}
button[aria-label] { font-size: min(4vw, 9vh); min-width: 2em; min-height: 1.6em; padding: 0 .45em; }
button:nth-child(2) { background: #815af2; border-color: #a693ff; }
button:hover { background: #9266ed; }
.planet {
  position: absolute; width: 58vw; aspect-ratio: 1; right: -23%; top: 19%;
  border-radius: 50%; transform: rotate(-19deg);
  background: linear-gradient(#eed0ff, #aa72f0 38%, #6146c9 63%, #2f2369 90%);
  box-shadow: inset 7px 12px 14px #f1baff66, 0 0 42px #b27dff72;
}
.planet::before {
  content: ""; position: absolute; inset: 0; border-radius: 50%;
  background: repeating-linear-gradient(transparent 0 7%, #ffd5ff44 7% 12%, transparent 12% 14%, #6438a42b 14% 18%);
}
.planet::after {
  content: ""; position: absolute; width: 151%; height: 16%; left: -27%; top: 31%;
  border-radius: 50%; border: .76vw solid #d1a1ff; border-bottom-color: #fff1ff;
  clip-path: polygon(0 0, 20% 0, 19% 40%, 90% 40%, 90% 0, 100% 0, 100% 100%, 0 100%);
  box-shadow: 0 0 9px #a477ff, inset 0 -5px 4px #b370ff;
}
@media(max-width:430px) { main { width: 68% } .planet { top: 26%; right: -29% } }
`;
const plain = `body {
  font: 16px system-ui, sans-serif;
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  color: #211752;
  background: #f1efff;
}
main { text-align: center; padding: 18px; }
h1 { margin: 0 0 14px; font-size: clamp(24px, 5vw, 48px); }
input, button { font: inherit; border-radius: 7px; padding: 8px; border: 1px solid #aaa5ce; }
input { width: 6em; }
output { display: block; font-size: 32px; font-weight: bold; margin-top: 16px; }`;
export const starters = {
  orbit: {
    name: 'Orbit counter',
    file: 'counter.js',
    summary: 'Debug a counter with three tests.',
    prompts: ['Fix the failing test', 'Add a +10 button'],
    files: {
      'index.html': html('Orbit counter', counterBody, 'counter.js'),
      'style.css': orbit,
      'counter.js': counter,
      'tests.js': ['increment', 'decrement', 'reset']
        .map((fn, i) =>
          test(
            ['Plus adds one', 'Minus subtracts one', 'Reset returns to zero'][i],
            `count = ${[0, 3, 5][i]};\n  ${fn}();\n  equal(count, ${[1, 2, 0][i]});`,
          ),
        )
        .join('\n\n'),
    },
    guide: {
      old: 'count -= 2;',
      next: 'count -= 1;',
      task: 'Make the minus button subtract one and verify the tests.',
    },
  },
  billing: {
    name: 'Stationery shop',
    file: 'billing.js',
    summary: 'Repair the percentage bug from the talk.',
    prompts: ['Fix the discount calculation', 'Give the receipt a dark theme'],
    files: {
      'index.html': html(
        'Stationery shop',
        `  <main>
    <h1>Stationery shop</h1>
    <label>Subtotal ₹ <input type="number" id="amount" value="250"></label>
    <label>Discount % <input type="number" id="rate" value="10"></label>
    <output id="total"></output>
  </main>`,
        'billing.js',
        `  <script>
    function show() {
      const price = document.getElementById('amount').valueAsNumber;
      const rate = document.getElementById('rate').valueAsNumber;
      document.getElementById('total').textContent = '₹' + discounted(price, rate).toFixed(2);
    }
    document.addEventListener('input', show);
    show();
  </script>\n`,
      ),
      'style.css': plain,
      'billing.js': `function discounted(subtotal, percent) {
  return subtotal - percent; // TODO: Return subtotal multiplied by (1 - percent / 100).
}
`,
      'tests.js': [
        test('No discount', 'equal(discounted(120, 0), 120);'),
        test('Ten percent off ₹250', 'equal(discounted(250, 10), 225);'),
        test('Half price', 'equal(discounted(80, 50), 40);'),
      ].join('\n\n'),
    },
    guide: {
      old: 'return subtotal - percent;',
      next: 'return subtotal - subtotal * percent / 100;',
      task: 'Fix the percentage discount and run the receipt tests.',
    },
  },
  blank: {
    name: 'Blank project',
    file: 'index.html',
    summary: 'Start fresh with HTML, CSS and JavaScript.',
    prompts: ['Build a digital clock', 'Create a tip calculator'],
    files: {
      'index.html': html('My project', '  <main>\n    <h1>Hello, world!</h1>\n  </main>', 'app.js'),
      'style.css': plain,
      'app.js': '// Add your JavaScript here.\n',
      'tests.js': '// Example: test("Title", () => equal(document.title, "My project"));\n',
    },
  },
};
export const fileNameOK = (s) =>
  typeof s === 'string' &&
  /^[\w-][\w. -]{0,69}\.(html|css|js|json|md|txt|svg)$/i.test(s) &&
  !s.includes('..');
export const makeProject = (key, name) => {
  let template = starters[key];
  return {
    id: crypto.randomUUID(),
    key,
    name: name || template.name,
    files: { ...template.files },
    active: template.file,
  };
};
