import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { zipSync, strToU8 } from 'fflate';
import '@fontsource-variable/inter/wght.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import './style.css';
import mark from './mark.svg';
import { Chat, I, Icon, FileIcon, Models, ProjectPicker, Modal, SettingsPanel } from './panels.jsx';
import Editor from './editor.jsx';
import { task, defaultSystem } from './agent.js';
import { makeProject, starters, fileNameOK } from './projects.js';
import { cached, load, unload, forget, backendText } from './model.js';
import { preview, runTests } from './sandbox.js';

const storageKey = 'agents.lab.v1';
function initial() {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey));
    if (
      data?.items?.length &&
      data.items.every(
        (p) =>
          Object.hasOwn(starters, p.key) &&
          p.files &&
          Object.hasOwn(p.files, 'index.html') &&
          Object.keys(p.files).every((k) => fileNameOK(k) && typeof p.files[k] === 'string'),
      )
    )
      return data;
  } catch {}
  const item = makeProject('orbit');
  return { items: [item], current: item.id, system: defaultSystem };
}
function exportProject(p) {
  const bundle = zipSync(Object.fromEntries(Object.entries(p.files).map(([k, v]) => [k, strToU8(v)])));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([bundle], { type: 'application/zip' }));
  a.download = (p.name || 'project') + '.zip';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function App() {
  const [data, setData] = useState(initial);
  const { items, current, system } = data;
  const project = items.find((p) => p.id === current) || items[0],
    { files, active } = project;
  const [opened, setOpened] = useState([active].filter(Boolean));
  const [modal, open] = useState(''),
    [alert, notice] = useState('');
  const [screen, setScreen] = useState('work'),
    [panel, setPanel] = useState('Preview'),
    [big, setBig] = useState(false);
  const [font, setFont] = useState(innerWidth >= 1410 ? 17 : 15),
    [split, divide] = useState(49);
  const [render, show] = useState({}),
    [rows, setRows] = useState([]),
    [logs, setLogs] = useState([]);
  const [entries, setEntries] = useState([]),
    [draft, setDraft] = useState(''),
    [mode, modeTo] = useState('review'),
    [patch, setPatch] = useState(null);
  const [working, setWorking] = useState(false),
    [progress, stream] = useState(null),
    [prior, setPrior] = useState(null);
  const [model, setModel] = useState(null),
    [saved, setSaved] = useState([]),
    [process, setProcess] = useState(null),
    [error, setError] = useState('');
  const pending = useRef(),
    controller = useRef(),
    download = useRef(),
    input = useRef(),
    frame = useRef(),
    seq = useRef(0),
    area = useRef(),
    agentBusy = useRef(false);
  const change = (patch, id = project.id) =>
    setData((d) => ({ ...d, items: d.items.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  const log = (e) => setEntries((es) => [...es, e]);
  const errors = rows.filter((r) => !r.pass).length;
  const dirty = render.files !== files;
  const close = () => open('');
  const updateSaved = () =>
    cached()
      .then(setSaved)
      .catch(() =>
        setError('Model storage is unavailable. Use a regular browser window on HTTPS or localhost.'),
      );
  useEffect(() => {
    updateSaved();
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
    } catch {
      notice('Browser storage is full. Export the project before leaving.');
    }
  }, [data]);
  useEffect(() => {
    if (alert) {
      let t = setTimeout(() => notice(''), 4400);
      return () => clearTimeout(t);
    }
  }, [alert]);
  useEffect(() => {
    function receive(e) {
      const r = e.data?.row;
      if (
        e.source !== frame.current?.contentWindow ||
        e.data?.kind !== 'console' ||
        typeof r?.text !== 'string'
      )
        return;
      setLogs((ls) => [
        ...ls.slice(-79),
        { text: r.text.slice(0, 1600), level: r.level === 'error' ? 'error' : 'log' },
      ]);
    }
    window.addEventListener('message', receive);
    return () => window.removeEventListener('message', receive);
  }, []);
  async function check(next) {
    const id = ++seq.current;
    const result = await runTests(next);
    if (seq.current === id) setRows(result);
    return result;
  }
  function draw(next) {
    setLogs([]);
    show((old) => ({ files: next, html: preview(next), rev: (old.rev || 0) + 1 }));
  }
  function run(next = files, where = 'Preview') {
    draw(next);
    check(next);
    setPanel(where);
    setScreen('work');
  }
  useEffect(() => {
    run(files);
    setOpened(active ? [active] : []);
    setEntries([]);
    setDraft('');
    setPrior(null);
    modeTo('review');
  }, [project.id]);
  function select(path) {
    change({ active: path });
    if (path) setOpened((old) => (old.includes(path) ? old : [...old, path]));
    setBig(false);
    setScreen('work');
  }
  function closeFile(name) {
    const next = opened.filter((f) => f !== name);
    setOpened(next);
    if (active === name) change({ active: next.at(-1) || null });
  }
  function manual(next) {
    if (agentBusy.current) return;
    change({ files: next });
    setPrior(null);
  }
  function pick(item) {
    setData((d) => ({ ...d, current: item.id }));
    setBig(false);
    setScreen('work');
    close();
  }
  function create(key, name) {
    name = name.trim() || starters[key].name;
    let title = name,
      i = 2;
    while (items.some((p) => p.name === title)) title = name + ' ' + i++;
    const p = makeProject(key, title);
    setData((d) => ({ ...d, items: [...d.items, p], current: p.id }));
    setBig(false);
    close();
  }
  function rename(p) {
    const name = prompt('Project name', p.name)?.trim();
    if (name) change({ name: name.slice(0, 45) }, p.id);
  }
  function remove(p) {
    if (items.length < 2 || !confirm('Delete “' + p.name + '” and its files from this browser?')) return;
    const next = items.filter((x) => x.id !== p.id);
    setData((d) => ({ ...d, items: next, current: current === p.id ? next[0].id : current }));
  }
  function newFile() {
    const path = prompt('New file name, for example helpers.js')?.trim();
    if (!path) return;
    if (!fileNameOK(path) || Object.hasOwn(files, path) || Object.keys(files).length >= 10)
      return notice('Use a unique HTML, CSS, JS, JSON, SVG, Markdown or text file name. Maximum 10 files.');
    manual({ ...files, [path]: '' });
    select(path);
  }
  function deleteFile(path) {
    if (!confirm('Delete ' + path + ' from this project?')) return;
    const next = { ...files };
    delete next[path];
    manual(next);
    closeFile(path);
  }
  async function upload(e) {
    const list = [...e.target.files];
    e.target.value = '';
    if (!list.length) return;
    if (list.some((f) => !fileNameOK(f.name) || f.size > 60000))
      return notice('Only flat text or web files up to 60 KB are supported.');
    const next = { ...files };
    for (const f of list) next[f.name] = await f.text();
    if (Object.keys(next).length > 10) return notice('A project can contain up to ten files.');
    const collisions = list.filter((f) => Object.hasOwn(files, f.name));
    if (collisions.length && !confirm('Replace ' + collisions.map((f) => f.name).join(', ') + '?')) return;
    manual(next);
    select(list[0].name);
    notice('Imported. Review the code before running it.');
  }
  async function choose(m, device, threads) {
    if (working || download.current) return;
    const c = (download.current = new AbortController());
    setError('');
    setProcess({ stage: 'Preparing', bytes: 0, id: m.id });
    try {
      await unload();
      setModel(null);
      const runtime = await load(
        m,
        c.signal,
        (stage, bytes) => setProcess({ id: m.id, stage, bytes }),
        device,
        threads,
      );
      setModel({ ...m, ...runtime });
      notice(m.name + ' is ready.');
      open((v) => (v === 'models' ? '' : v));
    } catch (e) {
      if (!c.signal.aborted)
        setError(
          'Could not load ' +
            m.name +
            '. ' +
            e.message +
            ' Check browser storage and network access, or try a smaller model.',
        );
    } finally {
      download.current = null;
      setProcess(null);
      updateSaved();
    }
  }
  async function removeModel(m) {
    try {
      await forget(m);
      await updateSaved();
    } catch (e) {
      setError(e.message);
    }
  }
  function respond(ok) {
    pending.current?.(ok);
    pending.current = null;
    setPatch(null);
  }
  function cancel() {
    controller.current?.abort();
    respond(false);
  }
  async function onTask(goal) {
    if (process || agentBusy.current || !model) return;
    const c = (controller.current = new AbortController());
    const snapshot = { files, active };
    let changed = false;
    agentBusy.current = true;
    setWorking(true);
    setDraft('');
    log({
      type: 'request',
      text: goal,
      meta: model.name + ' · ' + backendText(model),
    });
    const add = (e) => {
      stream(null);
      log(e);
    };
    try {
      const text = await task({
        project,
        system,
        mode,
        goal,
        signal: c.signal,
        log: add,
        progress: stream,
        check,
        review: (p) =>
          new Promise((resolve) => {
            pending.current = resolve;
            setPatch(p);
          }),
        commit: (next, path) => {
          if (!changed) {
            setPrior(snapshot);
            changed = true;
          }
          change({ files: next, active: path });
          setOpened((prev) => (prev.includes(path) ? prev : [...prev, path]));
          draw(next);
          setPanel('Preview');
          setBig(false);
        },
      });
      add({ text });
    } catch (e) {
      add({
        type: c.signal.aborted ? 'answer' : 'error',
        text: c.signal.aborted ? 'Stopped. Accepted changes are still in the workspace.' : e.message,
      });
    } finally {
      controller.current = null;
      agentBusy.current = false;
      setWorking(false);
      stream(null);
      setPatch(null);
    }
  }
  function undo() {
    if (!prior || working) return;
    change(prior);
    setOpened(prior.active ? [prior.active] : []);
    run(prior.files);
    setPrior(null);
    log({ text: 'Restored this project to the start of the last edit run.' });
  }
  function setMode(v) {
    if (
      v === 'auto' &&
      !confirm(
        'Auto edits applies changes and runs the project without asking. Use only with trusted files. Enable for this workspace session?',
      )
    )
      return;
    modeTo(v);
  }
  function splitAt(y) {
    const box = area.current.getBoundingClientRect();
    divide(Math.min(75, Math.max(24, ((y - box.top) / box.height) * 100)));
  }
  const noBusyOpen = (v) => {
    if (working && v === 'models') {
      notice('Stop the agent before switching models.');
      return;
    }
    open(v);
  };
  const appStyle = { '--code-size': font + 'px', '--split': split + '%' };
  return (
    <div className={'app screen-' + screen} style={appStyle}>
      <div className="bar">
        <div className="brand">
          <img src={mark} alt="" />
          Agent Lab
        </div>
        <button className="project" disabled={working} onClick={() => open('projects')}>
          <I name="Folder" n={21} />
          <span>{project.name}</span>
          <I name="ChevronDown" />
        </button>
        <div className="right">
          <button className="outline" aria-label="Models" onClick={() => noBusyOpen('models')}>
            <I name="Cpu" />
            <span>Models</span>
            {model && <i className="online" />}
          </button>
          <Icon label="Workspace settings" name="Settings" onClick={() => open('preferences')} />
          <button
            className="primary"
            disabled={working}
            onClick={() => run()}
            title="Refresh preview and run tests"
          >
            <I name="Play" />
            Run
          </button>
        </div>
      </div>
      <main className="grid">
        <aside className="files">
          <div className="paneHead">
            <h2>Files</h2>
            <div>
              <Icon disabled={working} name="Plus" label="New file" onClick={newFile} />
              <Icon
                disabled={working}
                name="Upload"
                label="Import files"
                onClick={() => input.current.click()}
              />
              <input
                type="file"
                hidden
                multiple
                ref={input}
                onChange={upload}
                accept=".html,.css,.js,.txt,.md,.json,.svg"
              />
            </div>
          </div>
          <div className="fileList">
            {Object.keys(files).map((path) => (
              <div className={'file ' + (path === active ? 'picked' : '')} key={path}>
                <button onClick={() => select(path)} title={path}>
                  <FileIcon file={path} />
                  <span>{path}</span>
                </button>
                {path !== 'index.html' && (
                  <Icon
                    disabled={working}
                    name="Trash2"
                    label={'Delete ' + path}
                    onClick={() => deleteFile(path)}
                  />
                )}
              </div>
            ))}
          </div>
          <button className="export" onClick={() => exportProject(project)}>
            <I name="Download" />
            Export project
          </button>
        </aside>
        <section className={'work ' + (big ? 'big' : '')} ref={area}>
          <div className="sourceView">
            <div className="tabs">
              {opened.map((path) => (
                <div key={path} className={path === active ? 'picked' : ''}>
                  <button onClick={() => select(path)}>
                    <FileIcon file={path} />
                    {path}
                  </button>
                  <Icon name="X" label={'Close ' + path} onClick={() => closeFile(path)} />
                </div>
              ))}
              {dirty && <span className="dirty">Run to refresh</span>}
            </div>
            {active ? (
              <Editor
                file={active}
                key={project.id + active}
                value={files[active] || ''}
                locked={working}
                onChange={(v) => manual({ ...files, [active]: v })}
              />
            ) : (
              <div className="empty">
                <button className="outline" onClick={() => select('index.html')}>
                  Open index.html
                </button>
              </div>
            )}
          </div>
          <div
            aria-label="Resize preview"
            role="separator"
            tabIndex={0}
            className="splitter"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) splitAt(e.clientY);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
                e.preventDefault();
                divide(Math.max(24, Math.min(75, split + (e.key === 'ArrowUp' ? -3 : 3))));
              }
            }}
          />
          <div className="output">
            <div className="outputs">
              {['Preview', 'Tests', 'Console'].map((t, i) => (
                <button
                  className={panel === t ? 'picked' : ''}
                  key={t}
                  onClick={() => {
                    if (i === 1 && !working) {
                      if (dirty) run(files, t);
                      else check(files);
                    }
                    setPanel(t);
                  }}
                >
                  <I name={['Monitor', 'FlaskConical', 'SquareTerminal'][i]} />
                  {t}
                  {i === 1 &&
                    !dirty &&
                    (errors ? (
                      <b className="fail">{errors}</b>
                    ) : rows.length > 0 ? (
                      <I name="CircleCheck" cls="ok" n={15} />
                    ) : null)}
                </button>
              ))}
              <div className="right">
                <Icon
                  name="RefreshCw"
                  label="Run again"
                  disabled={working}
                  onClick={() => run(files, panel)}
                />
                <Icon
                  name={big ? 'Minimize' : 'Maximize'}
                  label={big ? 'Restore editor' : 'Expand output'}
                  onClick={() => setBig(!big)}
                />
              </div>
            </div>
            <iframe
              title="Project preview"
              ref={frame}
              key={render.rev}
              hidden={panel !== 'Preview'}
              sandbox="allow-scripts"
              referrerPolicy="no-referrer"
              srcDoc={render.html || ''}
            />
            {panel === 'Tests' && (
              <div className="results">
                <strong>
                  {rows.length
                    ? rows.length - errors + ' of ' + rows.length + ' tests passed'
                    : 'No tests yet'}
                </strong>
                {!rows.length && (
                  <p>
                    Define synchronous checks in tests.js with{' '}
                    <code>test("Name", () =&gt; equal(actual, expected))</code>.
                  </p>
                )}
                {rows.map((r, i) => (
                  <div key={i}>
                    <I name={r.pass ? 'CircleCheck' : 'CircleX'} cls={r.pass ? 'ok' : 'bad'} />
                    <span>
                      {r.name}
                      {r.error && <small>{r.error}</small>}
                    </span>
                  </div>
                ))}
                <button className="outline" disabled={working} onClick={() => run(files, 'Tests')}>
                  Run tests
                </button>
              </div>
            )}
            {panel === 'Console' && (
              <div className="console">
                {logs.length
                  ? logs.map((l, i) => (
                      <pre key={i} className={l.level}>
                        {l.text}
                      </pre>
                    ))
                  : 'Console output and runtime errors will appear here.'}
              </div>
            )}
          </div>
        </section>
        <Chat
          {...{
            project,
            model,
            onTask,
            entries,
            patch,
            respond,
            progress,
            working,
            cancel,
            mode,
            setMode,
            draft,
            setDraft,
            undo,
          }}
          open={noBusyOpen}
          canUndo={!!prior}
          loading={process}
          clear={() => {
            setEntries([]);
            setDraft('');
          }}
        />
      </main>
      <nav>
        {[
          ['files', 'Files', 'Folder'],
          ['work', 'Workspace', 'CodeXml'],
          ['agent', 'Agent', 'Sparkle'],
        ].map(([id, l, icon]) => (
          <button key={id} className={screen === id ? 'picked' : ''} onClick={() => setScreen(id)}>
            <I name={icon} />
            {l}
            {id === 'agent' && working && ' •'}
          </button>
        ))}
      </nav>
      {modal === 'projects' && <ProjectPicker {...{ items, current, pick, create, rename, remove, close }} />}
      {modal === 'settings' && (
        <SettingsPanel
          system={system}
          save={(s) => {
            setData((d) => ({ ...d, system: s }));
            close();
          }}
          close={close}
        />
      )}
      {modal === 'models' && (
        <Models
          {...{ model, saved, process, error, close }}
          load={choose}
          remove={removeModel}
          stop={() => download.current?.abort()}
          release={async () => {
            await unload();
            setModel(null);
          }}
        />
      )}
      {modal === 'preferences' && (
        <Modal title="Workspace settings" close={close}>
          <label>
            Editor font size · {font}px
            <input type="range" min="12" max="24" value={font} onChange={(e) => setFont(+e.target.value)} />
          </label>
          <h3>How to try the lab</h3>
          <p className="sub">
            Choose a project, load a local model and open Tasks for five examples. Each prompt is editable.
            Send one to watch the model choose tools and generate a change. Review the diff, then check Tests
            and try the preview.
          </p>
          <p className="sub">
            Run refreshes index.html and runs tests.js separately. Use flat HTML, CSS and classic JavaScript
            files. Add a script or stylesheet tag to index.html to use a new file.
          </p>
          <p className="sub">
            Use trusted code only. Previews run scripts in sandboxed frames. A script can still hang the tab.
            Projects are saved in this browser. Only the current request, project and tool results go into the
            local model.
          </p>
          <footer>
            <a href="../" target="_blank" rel="noopener">
              AI agents slides ↗
            </a>
            <button className="primary" onClick={close}>
              Done
            </button>
          </footer>
        </Modal>
      )}
      {alert && (
        <div role="status" className="notice">
          {alert}
        </div>
      )}
    </div>
  );
}
async function start() {
  // GitHub Pages cannot set COOP/COEP. The scoped service worker adds them
  // on navigation. Reload at most once, before an editor or model is active.
  if (
    'serviceWorker' in navigator &&
    (location.protocol === 'https:' || location.search.includes('offline-test'))
  ) {
    try {
      const sw = navigator.serviceWorker;
      const first = !sw.controller;
      const install = async () => {
        await sw.register('./sw.js', { scope: './', updateViaCache: 'none' });
        if (first && !crossOriginIsolated) {
          await sw.ready;
          if (!sw.controller)
            await new Promise((resolve) => sw.addEventListener('controllerchange', resolve, { once: true }));
          return true;
        }
      };
      if (await Promise.race([install(), new Promise((resolve) => setTimeout(() => resolve(false), 4500))])) {
        location.reload();
        return;
      }
    } catch {
      console.warn('Using the online shell.');
    }
  }
  createRoot(document.getElementById('root')).render(<App />);
}
start();
