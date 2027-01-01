import test from 'node:test';
import assert from 'node:assert/strict';
import { propose, apply, task } from './agent.js';
import { starters, makeProject, fileNameOK } from './projects.js';
import { models } from './model.js';
test('flat project paths and read-only agent tests', () => {
  for (const f of [
    '../../data',
    'parent/x.js',
    '/app.js',
    'x.js?evil',
    'cloud://x',
    '..',
    'test.sh',
    'test\\x.js',
  ])
    assert(!fileNameOK(f));
  assert(fileNameOK('main.js'));
  for (const f of ['tests.js', 'TESTS.js', '../xx.js']) assert.throws(() => propose({}, f, 'hello', true));
});
test('edit, write and stale review', () => {
  const files = { 'file.js': 'let x=1;' };
  const p = propose(files, 'file.js', 'let x=2;');
  assert.equal(files['file.js'], 'let x=1;');
  const newer = apply(files, p);
  assert.equal(newer['file.js'], 'let x=2;');
  assert.throws(() => apply(newer, p));
  assert.throws(() => propose(files, 'file.js', 'bad', true));
  assert.equal(apply(files, propose(files, 'new.js', '123', true))['new.js'], '123');
  assert.throws(() => propose(files, 'new.js', 'missing'));
});
test('independent workspaces with identical initial content', () => {
  const a = makeProject('orbit'),
    b = makeProject('orbit');
  a.files['counter.js'] = 'changed';
  assert.notEqual(a.id, b.id);
  assert.equal(b.files['counter.js'], starters.orbit.files['counter.js']);
});
test('four pinned model files across download sizes', () => {
  assert.equal(models.length, 4);
  for (const m of models)
    assert.match(m.url, /^https:\/\/huggingface\.co\/.+\/resolve\/[a-f0-9]{40}\/.+\.gguf$/);
  assert(models[0].size < 200e6);
  assert(models[1].size < 250e6);
});
test('an aborted guided review cannot commit', async () => {
  const controller = new AbortController();
  let committed = false;
  await assert.rejects(
    task({
      project: makeProject('orbit'),
      signal: controller.signal,
      goal: 'Fix',
      guided: true,
      mode: 'review',
      log: () => {},
      progress: () => {},
      check: async () => [{ name: 'test', pass: false }],
      review: () => {
        controller.abort();
        return true;
      },
      commit: () => {
        committed = true;
      },
    }),
    { name: 'AbortError' },
  );
  assert.equal(committed, false);
});
