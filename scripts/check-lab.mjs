import puppeteer from 'puppeteer';
import assert from 'node:assert/strict';
const base = process.env.LAB_URL || 'http://127.0.0.1:8795/lab/';
const b = await puppeteer.launch({
  args: ['--enable-gpu'],
  executablePath: process.env.PUPPETEER_EXECUTABLE_PATH,
});
try {
  const p = await b.newPage(),
    errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('dialog', async (d) => {
    await d.accept(d.type() === 'prompt' ? 'notes.txt' : undefined);
  });
  p.setDefaultTimeout(9000);
  const click = (s) => p.click(s),
    wait = (s) => p.waitForSelector(s);
  const text = (s) => p.$eval(s, (e) => e.innerText);
  const look = () => p.$eval('.cm-content', (e) => e.textContent);
  const counter = async () => {
    let f = await (await p.$('iframe')).contentFrame();
    await f.waitForSelector('#count');
    await f.click('[aria-label="Subtract one"]');
    return f.$eval('#count', (el) => el.textContent);
  };
  await p.setViewport({ width: 1586, height: 992 });
  await p.goto(base + '?offline-test');
  await wait('.fail');
  await p.evaluate(() => document.fonts.ready);
  if (process.env.LAB_SHOTS) await p.screenshot({ path: 'qa/smoke/lab-final.png' });
  assert.equal(await counter(), '-2');

  const closedialog = () => click('dialog header button');
  assert(
    await p.evaluate(() => crossOriginIsolated),
    'Lab must enable CPU threads on a service-worker navigation',
  );
  await click('.taskMenu');
  assert.equal(await p.$$eval('dialog .suggest', (els) => els.length), 5);
  await click('dialog .suggest:nth-of-type(3)');
  assert.match(await p.$eval('.composer textarea', (e) => e.value), /planet/);
  await click('[aria-label="Send task"]');
  await wait('dialog .model');
  assert.equal(await p.$$eval('.runtime select', (els) => els.length), 2);
  if (process.env.LAB_SHOTS) await p.screenshot({ path: 'qa/smoke/lab-models.png' });
  await closedialog();
  assert.equal(await p.$('.diff'), null);
  console.log('CPU isolation, tasks and model requirement passed');
  const create = async (i) => {
    await click('.project');
    await click('.starter:nth-of-type(' + i + ')');
    await click('dialog .primary');
    await wait('.choices');
  };
  if (process.env.LAB_INFERENCE) {
    p.setDefaultTimeout(65000);
    await click('[aria-label=Models]');
    if (process.env.LAB_INFERENCE === 'cpu') await p.select('.runtime select', 'cpu');
    await p.evaluate(() => document.querySelectorAll('.model')[2].querySelector('button').click());
    await p.waitForSelector('.online,dialog .error', { timeout: 240000 });
    assert(await p.$('.online'), await text('body'));
    console.log(await text('.device'));
    const prompt = async (i) => {
      await click('.taskMenu');
      await p.evaluate((i) => document.querySelectorAll('dialog .suggest')[i].click(), i);
      await click('[aria-label="Send task"]');
    };
    const clear = () => click('[aria-label="Clear conversation"]');
    const original = await look();
    await prompt(0);
    await wait('.diff');
    assert.equal(await look(), original);
    await click('.diff .outline');
    await wait('.answer');
    assert.equal(await look(), original);
    await clear();
    await prompt(0);
    await wait('.diff');
    await click('.diff .primary');
    await wait('.ok');
    assert.equal(await counter(), '-1');
    await click('[aria-label="Undo last agent run"]');
    await wait('.fail');
    assert.equal(await look(), original);
    await clear();
    await p.select('select', 'auto');
    await prompt(0);
    await wait('.ok');
    assert.equal(await counter(), '-1');
    assert.equal(await p.$('.diff'), null);
    await p.select('select', 'review');
    await clear();
    const start = Date.now();
    await prompt(2);
    await wait('.diff');
    console.log('Time to motion proposal including task picker', Date.now() - start, 'ms');
    assert.match(await text('.diff'), /animation/);
    await click('.diff .primary');
    await wait('.answer');
    assert.match(await text('.messages'), /inspect_preview/);
    const preview = await (await p.$('iframe')).contentFrame();
    await preview.waitForFunction(() => document.querySelector('.planet')?.getAnimations().length > 0);
    const positions = await preview.evaluate(() => {
      const el = document.querySelector('.planet');
      const animation = el.getAnimations()[0];
      animation.pause();
      return [0, 0.5].map((t) => {
        animation.currentTime = animation.effect.getTiming().duration * t;
        const r = el.getBoundingClientRect();
        return [r.x + r.width / 2, r.y + r.height / 2];
      });
    });
    console.log('Planet centers at start and halfway', positions);
    assert(Math.hypot(positions[0][0] - positions[1][0], positions[0][1] - positions[1][1]) > 1);
    assert.match(await text('.messages'), /center moves/);
    await clear();
    await prompt(1);
    await wait('.diff');
    await click('.diff .primary');
    await wait('.answer');
    const changedFrame = await (await p.$('iframe')).contentFrame();
    await changedFrame.waitForSelector('main button:nth-of-type(4)');
    const added = 'main button:nth-of-type(4)';
    assert.equal(await changedFrame.$eval(added, (b) => b.textContent), '+10');
    await changedFrame.click(added);
    assert.equal(await changedFrame.$eval('#count', (n) => n.textContent), '10');
    await p.reload();
    await wait('.ok');
    assert.equal(await p.$eval('select', (e) => e.value), 'review');
    assert.equal(await counter(), '-1');
    console.log('Model review, reject, accept, preview, undo, auto, motion and persistence passed');
  }
  for (const [i, name, selector] of [
    [3, 'Stationery shop', '#total'],
    [4, 'Solar dashboard', '.bar'],
    [5, 'Quick quiz', '#answers button'],
  ]) {
    await create(i);
    await wait('.fail');
    assert.equal(await text('.project'), name);
    await click('.taskMenu');
    assert.equal(await p.$$eval('dialog .suggest', (els) => els.length), 5);
    await closedialog();
    const frame = await (await p.$('iframe')).contentFrame();
    await frame.waitForSelector(selector);
    if (i === 4) assert.equal(await frame.$$eval('.bar', (els) => els.length), 7);
    if (i === 5) {
      for (let j = 0; j < 3; j++) await frame.click(selector);
      assert.equal(await frame.$eval(selector, (e) => e.textContent), 'Play again');
      await frame.click(selector);
    }
    if (process.env.LAB_SHOTS) await p.screenshot({ path: 'qa/smoke/lab-' + i + '.png' });
  }
  console.log('Project switch, shop, data chart and replayable quiz passed');
  await click('.project');
  await click('dialog .primary');
  await wait('.choices');
  await click('.files .paneHead .icon');
  await p.waitForFunction(() => document.body.innerText.includes('notes.txt'));
  await click('.cm-content');
  await p.keyboard.type('Saved locally');
  await p.reload();
  await wait('.cm-content');
  assert.match(await look(), /Saved locally/);
  await click('.file button');
  await p.focus('.cm-content');
  await p.keyboard.down('Control');
  await p.keyboard.press('a');
  await p.keyboard.up('Control');
  await p.keyboard.type('<h1>New app</h1><script>console.log(123)</script>');
  await click('.bar .primary');
  const fr = await (await p.$('iframe')).contentFrame();
  await fr.waitForSelector('h1');
  assert.equal(await fr.$eval('h1', (el) => el.textContent), 'New app');
  await click('.outputs button:nth-child(3)');
  await wait('.console pre');
  assert.match(await text('.console'), /123/);
  console.log('Blank project, file creation, editing, preview and console passed');
  await click('[aria-label="Agent settings"]');
  await p.type('dialog textarea', ' A custom rule.');
  await click('dialog .primary');
  await p.reload();
  await wait('.choices');
  await click('[aria-label="Agent settings"]');
  assert.match(await p.$eval('dialog textarea', (e) => e.value), /custom rule/);
  await click('dialog header button');
  for (const width of [1280, 1024, 768, 390, 360]) {
    await p.setViewport({ width, height: 740 });
    if (width <= 930) await click('nav button:nth-child(3)');
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    await click('[aria-label=Models]');
    assert.equal(await p.$$eval('.model', (els) => els.length), 4);
    assert(await p.$eval('dialog', (e) => e.scrollWidth <= e.clientWidth + 2));
    await click('dialog header button');
  }
  console.log('Settings, responsive layouts and model picker passed');
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true));
  await p.setOfflineMode(true);
  await p.reload();
  await wait('.choices');
  assert.deepEqual(errors, []);
  if (process.env.LAB_INFERENCE) {
    await click('[aria-label=Models]');
    await p.evaluate(() => document.querySelectorAll('.model')[2].querySelector('button').click());
    await p.waitForSelector('.online,dialog .error');
    assert(await p.$('.online'), await text('body'));
    console.log('Cached model reloaded offline');
  }
  console.log('Offline reload passed at', base);
} finally {
  await b.close();
}
