import { starters, fileNameOK } from './projects.js';
import { infer } from './model.js';
import { describe, inspectPreview } from './sandbox.js';
import { search, readRange, cssContext, checkedCSS } from './workshop.js';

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
  mode,
  generate = infer,
}) {
  let files = project.files;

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
  async function ask(label, sys, prompt, n = 600, grammar, prefix = '') {
    signal.throwIfAborted();
    progress({ label, raw: '', prompt, sys });
    let usage = '';
    const raw = await generate(
      sys,
      prompt,
      grammar,
      signal,
      (raw, tokens, count, processed, elapsed) => {
        usage = tokens + ' in · ' + count + ' out · ' + (elapsed / 1000).toFixed(2) + 's';
        progress({ label, raw: prefix + raw, tokens, count, processed, elapsed, prompt, sys });
      },
      n,
      prefix,
    );
    signal.throwIfAborted();
    log({
      tool: 'inference',
      label: usage,
      detail:
        'System\n' +
        sys +
        '\n\nInput\n' +
        prompt +
        (prefix ? '\n\nAssistant prefix\n' + prefix : '') +
        '\n\nOutput\n' +
        raw.slice(prefix.length),
    });
    return raw;
  }
  const names = Object.keys(files);
  record('list_files', names.length + ' files', names.join('\n'));
  read(focus);
  let rows = await test();
  const failing = () => rows.some((r) => !r.pass);
  const fix = /\b(fix|repair|fail\w*|debug|bug|correct)\b/i.test(goal);
  const editorSystem =
    (system === defaultSystem ? '' : system + '\n') +
    'You are a code editor. Give only the replacement line of JavaScript. No comments, no explanation.';
  const observed = new Map();
  const inspect = async (candidate) => {
    const snapshot = await inspectPreview(candidate);
    record('inspect_preview', 'Rendered elements', snapshot);
    observed.set('DOM', snapshot);
    return snapshot;
  };
  for (let round = 0; round < 6; round++) {
    signal.throwIfAborted();
    const all = Object.keys(files);
    const actions = [];
    const option = (key, tool, desc, path = null) => actions.push({ key, tool, path, desc });
    const kinds = {
      html: ['HTML', 'create page, add content, controls and buttons'],
      css: ['CSS', 'change appearance, colors or animations'],
      js: ['JS', 'change logic, functions or fix bugs'],
    };
    for (const category of ['html', 'css', 'js', 'other']) {
      for (const path of all) {
        const ext = path.split('.').at(-1).toLowerCase();
        if (
          (Object.hasOwn(kinds, ext) ? ext : 'other') !== category ||
          path.toLowerCase() === 'tests.js' ||
          done.includes(path)
        )
          continue;
        const [key, desc] = kinds[ext] || ['FILE', 'edit text'];
        const id = actions.some((a) => a.key === key) ? key + actions.length : key;
        option(id, ext === 'css' ? 'patch_css' : 'edit_file', desc + ' (' + path + ')', path);
      }
    }
    if (!observed.has('Matches')) option('SEARCH', 'find_in_files', 'find text');
    const unread = all.filter((k) => !seen.has(k));
    if (unread.length) option('READ', 'read_file', 'inspect source');
    if (!observed.has('DOM')) option('PREVIEW', 'inspect_preview', 'inspect rendered page');
    if (!observed.has('Retested')) option('TEST', 'run_tests', 'run tests');
    if (all.length < 10) option('NEW', 'write_file', 'new file');
    option('ANSWER', 'answer', 'explain or finish');
    const context = () =>
      [
        'Files: ' + all.join(', '),
        'Tests: ' + short(describe(rows), 430),
        'Actions so far: ' + history.join('; '),
        ...[...seen]
          .reverse()
          .slice(0, 3)
          .map(([name, text]) => name + ':\n' + short(text, 850)),
        ...[...observed].map(([key, value]) => key + ': ' + short(value, 650)),
        'Request: ' + goal,
      ].join('\n');
    const menu = actions.map((a) => a.key + ': ' + a.desc).join('\n');
    const buildFirst =
      !round &&
      project.key === 'blank' &&
      files['index.html'] === starters.blank.files['index.html'] &&
      /^(create|build|make|design)\b/i.test(goal);
    const chooseGrammar = (list) => 'root ::= ' + list.map((s) => JSON.stringify(s)).join(' | ');
    const instruction =
      (system === defaultSystem ? '' : system + '\n') +
      'Choose the best tool to handle the task. Output only its name.';
    const choice = await ask(
      'Choosing a tool',
      instruction,
      menu + '\n\n' + (round ? context() : 'Task: ' + goal) + '\nTool:',
      12,
      chooseGrammar(actions.map((a) => a.key)),
    );
    const action = actions.find((a) => a.key === choice.trim());
    if (!action) throw Error('No valid tool selected. Try a more specific request.');
    const { tool } = action;
    let path = action.path;
    record('model', path ? 'Edit ' + path : action.desc, menu + '\nSelected ' + choice);
    if (tool === 'inspect_preview') {
      await inspect(files);
      continue;
    }
    if (tool === 'find_in_files') {
      const term = (
        await ask(
          'Choosing search text',
          'Reply with one literal word or code identifier to search for. No explanation.',
          goal,
          16,
        )
      )
        .trim()
        .replace(/^[\s"'\x60]+|[\s"'\x60.]+$/g, '')
        .split('\n')[0];
      const matches = search(files, term);
      record('find_in_files', term + ' · ' + matches.length + ' matches', matches.join('\n'));
      observed.set('Matches', matches.join('\n') || 'No results for ' + term);
      continue;
    }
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
      const selected =
        unread.length === 1
          ? unread[0]
          : (
              await ask(
                'Selecting a file',
                'Select one file name from the list.',
                unread.join(', ') + '\n' + goal,
                80,
                chooseGrammar(unread),
              )
            ).trim();
      if (!unread.includes(selected)) throw Error('No matching file selected.');
      read(selected);
      continue;
    }
    if (tool === 'run_tests') {
      rows = await test();
      observed.set('Retested', summary(rows));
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
    // The selected document determines the tool's edit scope. The model writes the change.
    const note = existing.match(/^([ \t]*)([^\n]+?)[ \t]+\/\/ TODO: (.+)$/m);
    if (fix && failing() && note && path.endsWith('.js')) {
      const lineNumber = existing.slice(0, note.index).split('\n').length;
      record(
        'read_lines',
        path + ' · ' + lineNumber,
        readRange(files, path + ' ' + lineNumber + '-' + lineNumber),
      );
      const spec = 'Task: ' + note[3] + '\nOriginal line: ' + note[2] + '\nCorrected line:';
      const raw = await ask('Repairing ' + path, editorSystem, spec, 70);
      const line = codeBlock(raw).trim();
      if (line.includes('\n') || line.length > 250 || !line.endsWith(';'))
        throw Error('No complete one-line edit. Try a larger model or give a specific instruction.');
      if (line === note[2].trim())
        throw Error('The model repeated the buggy line. Try a larger model or provide more detail.');
      if (
        !(await change(
          propose(
            files,
            path,
            existing.replace(note[0], () => note[1] + line),
          ),
        ))
      )
        return 'Rejected. The original file is unchanged.';
      rows = await test();
      if (!failing()) return summary(rows) + '. Try the preview to verify the change.';

      continue;
    }
    if (tool === 'patch_css') {
      const { names, focus: selector } = cssContext(existing, goal);
      if (selector) {
        const matches = search(files, selector);
        record('find_in_files', selector + ' · ' + matches.length + ' matches', matches.join('\n'));
      }
      const styleSystem =
        (system === defaultSystem ? '' : system + '\n') +
        'Write a minimal CSS patch. Use exact existing selectors. For motion, include complete @keyframes. No explanation.';
      const prompt = 'Available selectors: ' + names + '\nRequest: ' + goal + '\nCSS to append:';
      const prefix = '```css\n' + (selector ? selector + ' {' : '');
      const raw = await ask('Patching ' + path, styleSystem, prompt, 420, undefined, prefix);
      const css = checkedCSS(codeBlock(raw));
      if (existing.includes(css)) return 'That CSS is already in ' + path + '. Check the preview.';
      const patch = { ...propose(files, path, existing.trimEnd() + '\n\n' + css + '\n'), tool };
      if (!(await change(patch))) return 'Rejected. No further edits will run.';
      rows = await test();
      const dom = await inspect(files);
      const motion = dom
        .split('\n')
        .filter((line) => line.includes(' animation='))
        .map((line) => line.split(' · ')[0].trim());
      return (
        'Updated ' +
        path +
        '. ' +
        summary(rows) +
        '. ' +
        (motion.length ? 'Motion in preview: ' + motion.join(', ') + '.' : 'Check the result in Preview.')
      );
    }
    if (
      !create &&
      path === 'index.html' &&
      /\b(?:add|build|insert|create)\b.*\bbutton\b/i.test(goal) &&
      existing.includes('</button>')
    ) {
      const pos = existing.lastIndexOf('</button>') + '</button>'.length;
      const script = all.find((k) => k.endsWith('.js') && k !== 'tests.js');
      const js = script ? seen.get(script) || read(script) : '';
      const vars = [...js.matchAll(/^let ([a-zA-Z_$][\w$]*)\s*=\s*[^,;]+;/gm)];
      const update = js.match(/^function update\(\)\s*\{[^}]*\}/m);
      const binding = vars.length === 1 && update && update[0].includes(vars[0][1]) ? vars[0] : null;
      const instruction = binding
        ? binding[0] + '\n' + update[0] + '\nTask: ' + goal
        : 'The page already contains this JavaScript:\n' +
          short(js, 580) +
          '\n' +
          goal +
          '. Use an inline onclick attribute. Change the variable and call update() if defined. Return only the new button element.';
      const raw = await ask(
        'Inserting a button',
        binding
          ? (system === defaultSystem ? '' : system + '\n') +
              'Return only one HTML button. The onclick attribute must modify the variable before calling update(). No explanations.'
          : system + '\nWrite one HTML button, with no explanation.',
        instruction,
        100,
        undefined,
        binding ? '<button onclick="' + binding[1] : '',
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
