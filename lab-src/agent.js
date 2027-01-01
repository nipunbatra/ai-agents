import { starters, fileNameOK } from './projects.js';
import { infer } from './model.js';
import { describe } from './sandbox.js';

export const defaultSystem =
  'You are a careful JavaScript developer. Preserve unrelated code. Keep the page self-contained and accessible.';
export function propose(files, path, text, create = false) {
  if (!fileNameOK(path) || path.toLowerCase() === 'tests.js')
    throw Error('That file is outside the editable workspace.');
  const exists = Object.hasOwn(files, path);
  if (create === exists) throw Error(create ? 'That file already exists.' : 'No such file.');
  if (create && Object.keys(files).length >= 10) throw Error('This project already has ten files.');
  if (!text.trim() || text.length > 60000) throw Error('The replacement was empty or too large.');
  if (text.trim() === files[path]?.trim())
    throw Error('The model returned the original code. Try naming the exact change.');
  return { path, before: files[path], after: text, tool: create ? 'write_file' : 'edit_file' };
}
export function apply(files, proposal) {
  const { path, before, after } = proposal;
  if (files[path] !== before) throw Error('The file changed since review. Try again.');
  return { ...files, [path]: after };
}
function codeBlock(raw) {
  const result = raw.trim();
  if (!result.includes('```')) return result;
  const match = result.match(/```[^\n]*\n([\s\S]*?)```/);
  if (!match) throw Error('The code block was incomplete. Try a smaller change.');
  return match[1].trimEnd();
}
const summary = (rows) =>
  rows.length
    ? rows.filter((r) => r.pass).length + ' of ' + rows.length + ' tests passed'
    : 'No tests defined';

const short = (s, n) => (s.length > n ? s.slice(0, n) + '…' : s);
export async function task({
  project,
  goal,
  system,
  signal,
  log,
  progress,
  check,
  review,
  commit,
  guided,
  mode,
}) {
  let files = project.files;
  const template = starters[project.key];
  const seen = new Map(),
    done = [],
    history = [];
  const focus = project.active || 'index.html';
  function record(tool, label, detail) {
    signal.throwIfAborted();
    log({ tool, label, detail });
    history.push(tool + ' ' + label);
  }
  function read(path) {
    const text = files[path];
    if (text === undefined) throw Error('Missing file ' + path);
    seen.set(path, text);
    record('read_file', path, text);
    return text;
  }
  async function test() {
    signal.throwIfAborted();
    const rows = await check(files);
    record('run_tests', summary(rows), describe(rows));
    return rows;
  }
  async function change(p) {
    signal.throwIfAborted();
    progress(null);
    if (mode !== 'auto' && !(await review(p))) {
      signal.throwIfAborted();
      record(p.tool, 'Rejected · ' + p.path);
      return false;
    }
    signal.throwIfAborted();
    files = apply(files, p);
    seen.set(p.path, p.after);
    done.push(p.path);
    commit(files, p.path);
    record(p.tool, (mode === 'auto' ? 'Auto applied · ' : 'Accepted · ') + p.path, undefined);
    return true;
  }
  async function ask(label, sys, prompt, n = 600, grammar) {
    signal.throwIfAborted();
    progress({ label, raw: '', prompt, sys });
    let usage = '';
    const raw = await infer(
      sys,
      prompt,
      grammar,
      signal,
      (raw, tokens, count) => {
        usage = tokens + ' in · ' + count + ' out';
        progress({ label, raw, tokens, count, prompt, sys });
      },
      n,
    );
    signal.throwIfAborted();
    log({
      tool: 'inference',
      label: usage,
      detail: 'System\n' + sys + '\n\nInput\n' + prompt + '\n\nOutput\n' + raw,
    });
    return raw;
  }
  const pause = () => new Promise((r) => setTimeout(r, 410));
  const names = Object.keys(files);
  record('list_files', names.length + ' files', names.join('\n'));
  if (guided) await pause();
  const starterRepair = goal === template.prompts[0] && template.guide && Object.hasOwn(files, template.file);
  const start = guided || starterRepair ? template.file : focus;
  const source = read(start);
  if (guided) await pause();
  let rows = await test();
  const failing = () => rows.some((r) => !r.pass);
  const fix = /\b(fix|repair|fail\w*|debug|bug|correct)\b/i.test(goal);
  const note = source.match(/^([ \t]*)([^\n]+?)[ \t]+\/\/ TODO: (.+)$/m);
  if (guided) {
    const guide = template.guide;
    if (!guide || !source.includes(guide.old) || !failing())
      return 'The starting bug is missing or the tests already pass. Open a fresh starter from the project menu to replay this demo.';
    await pause();
    const candidate = source.replace(guide.old, guide.next).replace(/ +\/\/ TODO: [^\n]+/, '');
    if (!(await change(propose(files, start, candidate))))
      return 'You rejected the proposed edit. No file changed.';
    rows = await test();
    return (
      summary(rows) +
      '. ' +
      (failing()
        ? 'Open Tests to inspect the failure.'
        : 'Try the updated preview. This was a scripted run, with no model call.')
    );
  }
  const editorSystem =
    (system === defaultSystem ? '' : system + '\n') +
    'You are a code editor. Give only the replacement line of JavaScript. No comments, no explanation.';
  // Focus the small model on a marked line when a starter test is failing.
  if (
    fix &&
    note &&
    failing() &&
    start !== 'tests.js' &&
    (/^(fix|repair|debug) (the )?(failing tests?|bug|discount calculation)[.!]?$/i.test(goal) ||
      goal === template.guide?.task)
  ) {
    const spec = 'Task: ' + note[3] + '\nOriginal line: ' + note[2] + '\nCorrected line:';
    const raw = await ask('Repairing ' + start, editorSystem, spec, 70);
    const line = codeBlock(raw).trim();
    if (line.includes('\n') || line.length > 250 || !line.endsWith(';'))
      throw Error('No complete one-line edit. Try a larger model or give a specific instruction.');
    if (line === note[2].trim())
      throw Error('The model repeated the buggy line. Try a larger model or the guided demo.');
    if (
      !(await change(
        propose(
          files,
          start,
          source.replace(note[0], () => note[1] + line),
        ),
      ))
    )
      return 'Rejected. The original file is unchanged.';
    rows = await test();
    if (!failing()) return summary(rows) + '. Try the preview to verify the change.';
  }
  for (let round = 0; round < 6; round++) {
    signal.throwIfAborted();
    const all = Object.keys(files);
    const actions = [];
    const option = (tool, path, desc) =>
      actions.push({ tool, path, desc, letter: String.fromCharCode(65 + actions.length) });
    for (const name of all)
      if (name !== 'tests.js' && !done.includes(name)) option('edit_file', name, 'Edit ' + name);
    for (const name of all) if (!seen.has(name)) option('read_file', name, 'Inspect ' + name);
    option('write_file', null, 'Create a new file');
    option('run_tests', null, 'Run tests again');
    option('answer', null, 'Answer or finish without further edits');
    const context = () =>
      [
        'Files: ' + all.join(', '),
        'Tests: ' + short(describe(rows), 430),
        'Actions so far: ' + history.join('; '),
        ...[...seen]
          .reverse()
          .slice(0, 3)
          .map(([name, text]) => name + ':\n' + short(text, 850)),
        'Request: ' + goal,
      ].join('\n');
    const menu = actions.map((a) => a.letter + '. ' + a.desc).join('\n');
    const buildFirst =
      !round &&
      project.key === 'blank' &&
      files['index.html'] === starters.blank.files['index.html'] &&
      /^(create|build|make|design)\b/i.test(goal);
    const insertFirst =
      !round && /\badd\b.*\bbutton\b/i.test(goal) && files['index.html'].includes('</button>');
    const target =
      buildFirst || insertFirst
        ? actions.find((a) => a.tool === 'edit_file' && a.path === 'index.html')
        : null;
    const letter =
      target?.letter ??
      (await ask(
        'Choosing a tool',
        system + '\nChoose one next action for the task. Respond with just the letter.',
        context() + '\n' + menu + '\nChoice:',
        1,
        'root ::= [A-' + actions.at(-1).letter + ']',
      ));
    const action = actions.find((a) => a.letter === letter.trim());
    if (!action) throw Error('No valid tool selected. Try a more specific request.');
    const { tool } = action;
    let path = action.path;
    if (target)
      record(
        'workspace',
        action.desc,
        'This starter action targets the HTML entry point. The model supplies the code.',
      );
    else record('model', action.desc, menu + '\nSelected ' + letter);
    if (tool === 'answer') {
      const text = await ask(
        'Writing a reply',
        system + '\nAnswer briefly. Only report actions shown in the record.',
        context(),
        170,
      );
      return text.trim() + '\n' + summary(rows) + '.';
    }
    if (tool === 'read_file') {
      read(path);
      continue;
    }
    if (tool === 'run_tests') {
      rows = await test();
      continue;
    }
    const create = tool === 'write_file';
    if (create) {
      path = (
        await ask(
          'Naming a file',
          system + '\nOutput one new filename with extension, nothing else.',
          context(),
          24,
        )
      )
        .trim()
        .replaceAll('`', '');
      if (!fileNameOK(path) || Object.hasOwn(files, path))
        throw Error('The model did not supply a valid new file name.');
    } else if (!seen.has(path)) read(path);
    const existing = create ? 'New file' : files[path];
    if (
      !create &&
      path === 'index.html' &&
      /\badd\b.*\bbutton\b/i.test(goal) &&
      existing.includes('</button>')
    ) {
      const pos = existing.lastIndexOf('</button>') + '</button>'.length;
      const script = all.find((k) => k.endsWith('.js') && k !== 'tests.js');
      const js = script ? seen.get(script) || read(script) : '';
      // Numeric counter requests need a short JavaScript statement, not a regenerated page.
      const increment = goal.match(/^add (?:an? )?([+-]\d{1,4}) button[.!]?$/i)?.[1];
      if (
        project.key === 'orbit' &&
        increment &&
        js.includes('let count') &&
        js.includes('function update(')
      ) {
        const original = js.match(/count [+-]= \d+;/)?.[0];
        const prompt =
          'Task: ' +
          (Number(increment) > 0 ? 'Increase' : 'Decrease') +
          ' count by ' +
          Math.abs(Number(increment)) +
          '.\nOriginal line: ' +
          original +
          '\nCorrected line:';
        const raw = await ask('Generating the click handler', editorSystem, prompt, 55);
        const stmt = codeBlock(raw).trim();
        if (!/^count\s*[+-]=\s*\d+;$/.test(stmt))
          throw Error(
            'The model did not produce a usable counter update. Inspect its output or try another model.',
          );
        const button = '<button onclick="' + stmt + ' update()">' + increment + '</button>';
        if (
          !(await change(
            propose(files, path, existing.slice(0, pos) + '\n      ' + button + existing.slice(pos)),
          ))
        )
          return 'Rejected. No further edits will run.';
        rows = await test();
        const delta = Number(stmt.replace(/[^+\d-]/g, ''));
        return (
          (delta === Number(increment)
            ? 'Added the ' + increment + ' control. Try it in Preview.'
            : 'The generated update changes count by ' + delta + '. Undo the change and try again.') +
          ' ' +
          summary(rows) +
          '.'
        );
      }
      const instruction =
        'The page already contains this JavaScript:\n' +
        short(js, 580) +
        '\n' +
        goal +
        '. Use an inline onclick attribute. Change the variable and call update() if defined. Return only the new button element.';
      const raw = await ask(
        'Inserting a button',
        system + '\nWrite one HTML button, with no explanation.',
        instruction,
        100,
      );
      const button = raw.match(/<button\b[^>]*>[\s\S]*?<\/button>/i)?.[0];
      if (!button)
        throw Error('The model did not supply a complete button. Try a more specific instruction.');
      if (
        !(await change(
          propose(files, path, existing.slice(0, pos) + '\n      ' + button + existing.slice(pos)),
        ))
      )
        return 'Rejected. No further edits will run.';
      rows = await test();
      break;
    }
    const fresh =
      buildFirst &&
      project.key === 'blank' &&
      path === 'index.html' &&
      existing === starters.blank.files['index.html'];
    const prompt = fresh
      ? goal +
        '. Create a compact, complete index.html with embedded style and script. Return a single HTML code block.'
      : 'Project files: ' +
        all.join(', ') +
        '\n' +
        [...seen]
          .filter(([n]) => n !== path)
          .map(([n, t]) => n + ': ' + short(t, 390))
          .join('\n')
          .slice(0, 950) +
        '\nTest output: ' +
        short(describe(rows), 450) +
        '\nFile ' +
        path +
        ':\n' +
        existing +
        '\nTask: ' +
        goal +
        '\nReturn the complete ' +
        path +
        ' in one fenced code block.';
    const raw = await ask(
      'Writing ' + path,
      system +
        '\nOutput only a complete file in triple backticks. Use plain browser HTML, CSS and JavaScript without dependencies.',
      prompt,
      850,
    );
    const value = codeBlock(raw);
    if (!raw.includes('```') && raw.length > 1800)
      throw Error('The answer may be incomplete. Request a smaller change.');
    if (!(await change(propose(files, path, value + '\n', create))))
      return 'Rejected ' + path + '. No further edits will run.';
    rows = await test();
    if (fresh || (fix && !failing() && rows.length)) break;
    if (done.length >= 3) break;
  }
  return (
    (done.length
      ? 'Changed ' + [...new Set(done)].join(', ') + '. '
      : 'Step limit reached. No files changed. ') +
    summary(rows) +
    '. Check the preview.'
  );
}
