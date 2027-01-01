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
    labels: [
      'Fix the failing test',
      'Build a +10 button',
      'Make the planet orbit',
      'Make the stars twinkle',
      'Give the planet a new gradient',
    ],
    prompts: [
      'Fix the failing test',
      'Build a button labelled "+10" that increases count by ten and calls update()',
      'Make the planet spin around its orbit with transform-origin 40% 50%. Only add animation and transform-origin.',
      'Make the stars on body::before fade in and out using opacity',
      'Set the planet background to a linear gradient from orange to purple',
    ],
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
  },
  billing: {
    name: 'Stationery shop',
    file: 'billing.js',
    summary: 'Repair the percentage bug from the talk.',
    prompts: [
      'Fix the discount calculation',
      'Make the total in output bigger and green',
      'Show the savings next to the total',
      'Add a 20% discount preset button',
      'Give the receipt a dark theme',
    ],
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
  },
  energy: {
    name: 'Solar dashboard',
    file: 'energy.js',
    summary: 'Plot a week of solar data and check the average.',
    prompts: [
      'Fix the daily average',
      'Set the .bar background to a purple gradient',
      'Sort the bars by kWh, highest first, in energy.js',
      'Highlight days above 6 kWh in orange in energy.js',
      'Show the weekly total next to the average',
    ],
    files: {
      'index.html': html(
        'Solar dashboard',
        `  <main>
    <header>
      <div><h1>Solar generation</h1><small>This week · sample data</small></div>
      <output id="mean"></output>
    </header>
    <section id="chart" aria-label="Daily energy in kWh"></section>
  </main>`,
        'energy.js',
      ),
      'style.css': `body { margin: 0; font: 14px system-ui; color: #142c35; background: #effaf4; }
main { width: min(86vw, 800px); margin: auto; }
header { display: flex; justify-content: space-between; align-items: center; gap: 8px; height: 30vh; }
h1 { font-size: clamp(16px, 4vw, 25px); margin: 0; letter-spacing: -.04em; }
small { color: #4e7066; }
output { color: #046553; font-size: clamp(13px, 2.8vw, 20px); font-weight: 700; }
#chart {
  height: 58vh; display: flex; gap: 3vw;
  background: repeating-linear-gradient(to top,#cde3da 0 1px,transparent 1px 25%);
}
.day { display: flex; flex: 1; flex-direction: column; justify-content: end; align-items: center; }
.bar { width: 90%; background: linear-gradient(#21baa2, #087968); border-radius: 5px 5px 0 0; }
strong { margin-bottom: 2px; font-size: 12px; }
span { position: absolute; top: 90vh; font-size: 12px; }`,
      'energy.js': `const week = [4, 7, 5, 8, 3, 6, 9].map((kwh, i) => ({
  label: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i],
  kwh
}));

function average(values) {
  if (!values.length) return 0;
  const total = values.reduce((sum, n) => sum + n, 0);
  return total; // TODO: Return total divided by values.length.
}

function draw() {
  const days = week.slice();
  const chart = document.querySelector("#chart");
  chart.replaceChildren();
  for (const day of days) {
    const column = document.createElement("div");
    column.className = "day";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.height = day.kwh * 9 + "%";
    const label = document.createElement("span");
    label.textContent = day.label;
    const value = document.createElement("strong");
    value.textContent = day.kwh;
    column.append(value, bar, label);
    chart.append(column);
  }
  const mean = average(week.map(day => day.kwh));
  document.querySelector("#mean").textContent = mean.toFixed(1) + " kWh/day";
}
draw();
`,
      'tests.js': [
        test('Seven daily bars', 'equal(document.querySelectorAll(".bar").length, 7);'),
        test('Average of 4, 5 and 9', 'equal(average([4, 5, 9]), 6);'),
        test('No readings', 'equal(average([]), 0);'),
      ].join('\n\n'),
    },
  },
  quiz: {
    name: 'Quick quiz',
    file: 'quiz.js',
    summary: 'Play a science quiz and debug the scoring.',
    prompts: [
      'Fix the quiz scoring',
      'Make the question in h1 blue',
      'Show a hint for each question in quiz.js',
      'Give two points per right answer',
      'Make the answer buttons pill shaped',
    ],
    files: {
      'index.html': html(
        'Quick quiz',
        `  <main>
    <header><span>SCIENCE QUIZ</span><output id="score"></output></header>
    <h1 id="question"></h1>
    <section id="answers"></section>
    <p id="feedback" role="status"></p>
  </main>`,
        'quiz.js',
      ),
      'style.css': `body {
  margin: 0; display: grid; place-items: center; min-height: 100vh;
  background: #fff1d8; color: #341e40; font: 15px system-ui;
}
main { width: min(86vw, 620px); text-align: center; }
header { display: flex; align-items: center; justify-content: space-between; font-weight: 750; }
span { font-size: 12px; letter-spacing: .15em; color: #943d26; }
output { background: #ffcf82; padding: .4em .9em; border-radius: 22px; }
h1 { font-size: clamp(19px, 4.5vw, 34px); margin: 6vh 0; letter-spacing: -.035em; }
section { display: flex; justify-content: center; gap: 1.5vw; flex-wrap: wrap; }
button { border: none; border-radius: 8px; background: #4d3265; color: white; font: inherit; font-weight: 600; padding: .7em 1.1em; cursor: pointer; }
button:hover { background: #834576; }
p { margin: 4vh 0 0; min-height: 1.5em; font-size: 14px; }`,
      'quiz.js': `const cards = [
  { question: "Which planet is closest to the Sun?", options: ["Mars", "Venus", "Mercury"], correct: "Mercury", hint: "Also a metal" },
  { question: "Which gas do plants absorb for photosynthesis?", options: ["Oxygen", "CO₂", "Helium"], correct: "CO₂", hint: "It contains carbon" },
  { question: "How many hearts does an octopus have?", options: ["Three", "Four", "Eight"], correct: "Three", hint: "Fewer than four" }
];
const points = 1;
function grade(choice, correct) {
  return choice !== correct ? points : 0; // TODO: Return points if choice equals correct, otherwise 0.
}
let index = 0, score = 0;
const promptEl = document.querySelector("#question");
const answers = document.querySelector("#answers");
const feedback = document.querySelector("#feedback");
function render() {
  document.querySelector("#score").textContent = score + " / " + cards.length * points;
  const card = cards[index];
  answers.replaceChildren();
  if (!card) {
    promptEl.textContent = "Round complete!";
    const again = document.createElement("button");
    again.textContent = "Play again";
    again.onclick = () => { index = score = 0; feedback.textContent = ""; render(); };
    answers.append(again);
    return;
  }
  promptEl.textContent = card.question;
  for (const choice of card.options) {
    const button = document.createElement("button");
    button.textContent = choice;
    button.onclick = () => {
      score += grade(choice, card.correct);
      feedback.textContent = choice === card.correct ? "Correct!" : "Answer: " + card.correct;
      index++;
      render();
    };
    answers.append(button);
  }
}
render();
`,
      'tests.js': [
        test('A right answer earns points', 'equal(grade("Mars", "Mars"), points);'),
        test('A wrong answer earns zero', 'equal(grade("Venus", "Mars"), 0);'),
        test(
          'Every question has a correct option',
          'equal(cards.every(c => c.options.includes(c.correct)), true);',
        ),
      ].join('\n\n'),
    },
  },
  blank: {
    name: 'Blank project',
    file: 'index.html',
    summary: 'Start fresh with HTML, CSS and JavaScript.',
    prompts: [
      'Build a digital clock',
      'Create a tip calculator',
      'Build a two-player scorekeeper',
      'Make a colour mixer with RGB sliders',
      'Create a flashcard game',
    ],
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
