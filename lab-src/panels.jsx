import React, { useEffect, useRef, useState } from 'react';
import { diffLines } from 'diff';
import {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Check,
  CircleCheck,
  CircleX,
  CodeXml,
  Cpu,
  Download,
  File,
  FilePlus2,
  FlaskConical,
  Folder,
  FolderOpen,
  Maximize,
  Minimize,
  Monitor,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Sparkle,
  Sparkles,
  Square,
  SquarePlus,
  SquareTerminal,
  Trash2,
  Undo2,
  Upload,
  Wrench,
  X,
  Zap,
  LoaderCircle,
  RotateCcw,
  ChevronRight,
  Save,
  Info,
  PanelLeft,
  ListTree,
  ShieldCheck,
  Eye,
  Send,
  Menu,
} from 'lucide';
import { starters } from './projects.js';
import { models, sizeText, autoThreads, threadLimit, backendText } from './model.js';
import { defaultSystem } from './agent.js';
const icons = {
  ArrowRight,
  ArrowUp,
  ChevronDown,
  Check,
  CircleCheck,
  CircleX,
  CodeXml,
  Cpu,
  Download,
  File,
  FilePlus2,
  FlaskConical,
  Folder,
  FolderOpen,
  Maximize,
  Minimize,
  Monitor,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Settings,
  SlidersHorizontal,
  Sparkle,
  Sparkles,
  Square,
  SquarePlus,
  SquareTerminal,
  Trash2,
  Undo2,
  Upload,
  Wrench,
  X,
  Zap,
  LoaderCircle,
  RotateCcw,
  ChevronRight,
  Save,
  Info,
  PanelLeft,
  ListTree,
  ShieldCheck,
  Eye,
  Send,
  Menu,
};
export function I({ name, n = 18, cls = '' }) {
  return (
    <svg
      className={cls}
      width={n}
      height={n}
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {icons[name].map(([tag, attrs], i) => React.createElement(tag, { ...attrs, key: i }))}
    </svg>
  );
}
export const Icon = ({ name, label, ...props }) => (
  <button type="button" className="icon" aria-label={label} title={label} {...props}>
    <I name={name} />
  </button>
);
export function FileIcon({ file }) {
  const ext = file.split('.').at(-1);
  if (ext === 'js') return <span className="js">JS</span>;
  if (ext === 'html' || ext === 'css')
    return (
      <svg width="18" height="20" viewBox="0 0 20 22" aria-hidden="true">
        <path fill={ext === 'css' ? '#1484cc' : '#e95125'} d="M1 1h18l-1.7 17L10 21l-7.3-3z" />
        <path
          stroke="white"
          strokeWidth="2"
          fill="none"
          d={ext === 'css' ? 'M5 6h10l-1 9-4 1-4-1-.3-2M6 10h8' : 'M15 6H5l.5 4h9l-.5 5-4 1-4-1-.2-2'}
        />
      </svg>
    );
  return <I name="File" />;
}
export function Modal({ title, close, children, large = false }) {
  const ref = useRef();
  useEffect(() => {
    let node = ref.current;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={large ? 'wide' : ''}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div>
        <header>
          <h2>{title}</h2>
          <Icon label="Close" name="X" onClick={close} />
        </header>
        {children}
      </div>
    </dialog>
  );
}
export function ProjectPicker({ current, items, pick, create, remove, rename, close }) {
  const [name, setName] = useState(''),
    [template, setTemplate] = useState('blank');
  return (
    <Modal title="Projects" close={close}>
      <p className="sub">Edits are saved in this browser. Export a ZIP to keep a copy.</p>
      <div className="projectList">
        {items.map((p) => (
          <div key={p.id} className="projectRow">
            <button onClick={() => pick(p)}>
              <I name={current === p.id ? 'FolderOpen' : 'Folder'} />
              {p.name}
              {current === p.id && <I name="Check" />}
            </button>
            <Icon name="Pencil" label={'Rename ' + p.name} onClick={() => rename(p)} />
            <Icon
              name="Trash2"
              label={'Delete ' + p.name}
              disabled={items.length < 2}
              onClick={() => remove(p)}
            />
          </div>
        ))}
      </div>
      <h3>New project</h3>
      {['blank', 'orbit', 'billing', 'energy', 'quiz'].map((k) => (
        <button
          className={'starter ' + (template === k ? 'selected' : '')}
          key={k}
          onClick={() => setTemplate(k)}
        >
          <I name={template === k ? 'CircleCheck' : 'FilePlus2'} />
          <span>
            <strong>{starters[k].name}</strong>
            <small>{starters[k].summary}</small>
          </span>
        </button>
      ))}
      <form
        className="formrow"
        onSubmit={(e) => {
          e.preventDefault();
          create(template, name);
        }}
      >
        <input
          aria-label="Project name"
          maxLength={45}
          placeholder={starters[template].name}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button className="primary">
          <I name="Plus" />
          Create project
        </button>
      </form>
    </Modal>
  );
}
export function Models({ model, saved, load, remove, process, stop, error, close, release }) {
  const [device, setDevice] = useState(model?.device || 'auto');
  const [threads, setThreads] = useState(model?.requestedThreads || autoThreads());
  const changed = model && (device !== model.device || threads !== model.requestedThreads);
  return (
    <Modal title="Local models" close={close}>
      <p className="sub">
        Download once from Hugging Face. The model, prompts and project stay on this device.
      </p>
      <div className="runtime">
        <label>
          Compute
          <select value={device} onChange={(e) => setDevice(e.target.value)} disabled={!!process}>
            <option value="auto">Auto · prefer WebGPU</option>
            <option value="cpu">CPU only</option>
          </select>
        </label>
        <label>
          CPU threads
          <select
            value={threads}
            onChange={(e) => setThreads(Number(e.target.value))}
            disabled={!!process || threadLimit() === 1}
          >
            {Array.from({ length: threadLimit() }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
                {i + 1 === autoThreads() ? ' (auto)' : ''}
              </option>
            ))}
          </select>
        </label>
      </div>
      <small className="computeInfo">
        {model
          ? 'Active · ' +
            backendText(model) +
            (model.layers ? ' · ' + model.layers + ' GPU layers' : '') +
            (changed ? ' · Reload the model to apply settings.' : '')
          : device === 'auto'
            ? 'Uses one hardware GPU when available. CPU threads apply to fallback.'
            : 'Run on the CPU with the selected number of threads.'}
        {threadLimit() === 1
          ? ' This tab supports one CPU thread. Try reopening the lab in a standalone browser tab.'
          : ''}
      </small>
      {models.map((m) => {
        const cached = saved.includes(m.id),
          selected = model?.id === m.id,
          working = process?.id === m.id;
        return (
          <div className="model" key={m.id}>
            <div>
              <strong>{m.name}</strong>
              <span>
                {sizeText(m.size)} · {m.quant}
              </span>
              <small>{m.detail}</small>
              {working && (
                <>
                  <progress value={process.bytes} max={m.size} />
                  <small>
                    {process.stage} · {sizeText(process.bytes)} / {sizeText(m.size)}
                  </small>
                </>
              )}
            </div>
            <div className="ops">
              {working ? (
                <button className="outline" onClick={stop}>
                  Cancel
                </button>
              ) : selected && !changed ? (
                <button className="outline" disabled={!!process} onClick={release}>
                  Unload
                </button>
              ) : (
                <button
                  className={m.id === '0.5' ? 'primary' : 'outline'}
                  disabled={!!process}
                  onClick={() => load(m, device, threads)}
                >
                  <I name={cached ? 'Play' : 'Download'} n={15} />
                  {selected ? 'Reload' : cached ? 'Load' : 'Download'}
                </button>
              )}
              {cached && !selected && !working && (
                <Icon
                  disabled={!!process}
                  label={'Remove ' + m.name + ' download'}
                  name="Trash2"
                  onClick={() => remove(m)}
                />
              )}
            </div>
          </div>
        );
      })}
      {error && (
        <div className="error" role="alert">
          {error}
        </div>
      )}
      <p className="sub foot">
        For the counter repair, start with Qwen 0.5B. Download size excludes runtime memory. Only one model
        runs at a time.{' '}
        <a href="./models.html" target="_blank" rel="noopener">
          Sources and licences ↗
        </a>
      </p>
    </Modal>
  );
}
export function SettingsPanel({ system, save, close }) {
  const [value, setValue] = useState(system);
  return (
    <Modal title="Agent settings" close={close}>
      <label>
        System prompt
        <textarea rows="5" maxLength={850} value={value} onChange={(e) => setValue(e.target.value)} />
      </label>
      <p className="sub">
        The lab adds tool choices and output formatting. For marked starter repairs, it sends the TODO and
        faulty line. Expand an inference step to inspect the exact prompt. Changes affect the next local model
        run.
      </p>
      <h3>Available tools</h3>
      <div className="toolList">
        {[
          ['list_files', 'List files in this project'],
          ['read_file', 'Inspect a file'],
          ['find_in_files', 'Find matching lines in this project'],
          ['read_lines', 'Read a short section of a file'],
          ['inspect_preview', 'Inspect the rendered page and CSS animations'],
          ['patch_css', 'Append a small model-generated CSS change'],
          ['edit_file', 'Propose a replacement'],
          ['write_file', 'Create a project file'],
          ['run_tests', 'Run tests.js in a separate preview'],
        ].map(([a, b]) => (
          <div key={a}>
            <code>{a}</code>
            {b}
          </div>
        ))}
      </div>
      <p className="sub">
        The agent cannot edit tests.js or access your terminal. Auto mode applies edits and runs project
        scripts without asking. Use trusted projects only.
      </p>
      <footer>
        <button onClick={() => setValue(defaultSystem)}>Restore default</button>
        <button className="primary" onClick={() => save(value.trim() || defaultSystem)}>
          Save settings
        </button>
      </footer>
    </Modal>
  );
}
export function Diff({ patch, respond }) {
  const parts = diffLines(patch.before ?? '', patch.after);
  return (
    <section className="diff">
      <div className="diffTop">
        <I name="File" />
        <strong>{patch.path}</strong>
        <code>{patch.tool}</code>
      </div>
      <div className="patch">
        {parts.map((part, i) => {
          const lines = part.value.replace(/\n$/, '').split('\n');
          const rows =
            part.removed || part.added || lines.length < 7
              ? lines
              : [...lines.slice(0, 2), '…', ...lines.slice(-2)];
          return (
            <pre className={part.removed ? 'del' : part.added ? 'add' : ''} key={i}>
              {rows.map((l, j) => (
                <span key={j}>
                  {part.removed ? '− ' : part.added ? '+ ' : '  '}
                  {l + '\n'}
                </span>
              ))}
            </pre>
          );
        })}
      </div>
      <footer>
        <button className="outline" onClick={() => respond(false)}>
          <I name="X" />
          Reject
        </button>
        <button className="primary" onClick={() => respond(true)}>
          <I name="Check" />
          Accept
        </button>
      </footer>
    </section>
  );
}
export function Chat({
  project,
  model,
  open,
  onTask,
  entries,
  patch,
  respond,
  progress,
  working,
  cancel,
  mode,
  setMode,
  clear,
  draft,
  setDraft,
  logView,
  canUndo,
  undo,
  loading,
}) {
  const [showTasks, setShowTasks] = useState(false);
  const s = starters[project.key],
    scroll = useRef(),
    bottom = useRef();
  const send = (text) => {
    if (!working && text.trim()) {
      if (!model) {
        setDraft(text);
        open('models');
      } else onTask(text.trim());
    }
  };
  useEffect(() => {
    let el = scroll.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [entries.length, patch, progress?.label, !!progress?.raw, logView]);
  const detail = progress?.raw;
  const pickTask = (text) => {
    setDraft(text);
    setShowTasks(false);
    requestAnimationFrame(() => bottom.current?.focus());
  };
  const taskRows = s.prompts.map((text, i) => (
    <button type="button" key={text} className="suggest" onClick={() => pickTask(text)}>
      <I name={['Wrench', 'SquarePlus', 'Sparkles', 'Eye', 'CodeXml'][i]} />
      {s.labels?.[i] || text}
      <I name="ArrowRight" />
    </button>
  ));
  return (
    <section className="chat">
      <div className="paneHead">
        <h2>
          <I name="Sparkle" n={24} cls="purple" />
          Agent
        </h2>
        <div>
          <button className="taskMenu" disabled={working} onClick={() => setShowTasks(true)}>
            <I name="ListTree" n={16} />
            Tasks
          </button>
          {canUndo && <Icon name="Undo2" disabled={working} onClick={undo} label="Undo last agent run" />}
          <Icon name="Trash2" disabled={working} onClick={clear} label="Clear conversation" />
          <Icon name="Settings" disabled={working} label="Agent settings" onClick={() => open('settings')} />
        </div>
      </div>
      {showTasks && (
        <Modal title={s.name + ' · Tasks'} close={() => setShowTasks(false)}>
          <p className="sub">
            Choose a prompt, edit it and send it to your local model. Each run starts with your current files.
          </p>
          {taskRows}
        </Modal>
      )}
      <div className="chatbody" ref={scroll}>
        {!entries.length && !working ? (
          <section className="welcome">
            <div className="avatar">
              <I name="CodeXml" n={47} />
              <I name="Sparkle" n={23} />
            </div>
            <h1>What should we build?</h1>
            <p>
              {model ? model.name + ' is ready on this device.' : 'Choose a local model, then try a task.'}
            </p>
            <div className="choices">
              <button className="outline" onClick={() => open('models')}>
                <I name="Cpu" />
                {model ? 'Switch model' : 'Choose model'}
              </button>
              <button className="purple" onClick={() => setShowTasks(true)}>
                <I name="ListTree" /> All 5 tasks
              </button>
            </div>
            {taskRows.slice(0, 3)}
          </section>
        ) : (
          <section className="messages" aria-live="polite">
            {entries.map((e, i) =>
              e.tool ? (
                <details key={i}>
                  <summary>
                    <I name="ChevronRight" n={14} />
                    <code>{e.tool}</code> {e.label}
                  </summary>
                  {e.detail && <pre>{e.detail}</pre>}
                </details>
              ) : (
                <div key={i} className={e.type || 'answer'}>
                  {e.meta && <small>{e.meta}</small>}
                  {e.text}
                </div>
              ),
            )}
            {progress && (
              <div className="live">
                <b>
                  <I name="LoaderCircle" cls="spin" />
                  {progress.label}
                </b>
                {progress.tokens > 0 && (
                  <small>
                    {progress.count
                      ? progress.tokens + ' in · ' + progress.count + ' generated'
                      : 'Reading ' + progress.processed + ' / ' + progress.tokens + ' input tokens'}{' '}
                    · {(progress.elapsed / 1000).toFixed(1)}s
                    <progress aria-label="Input progress" value={progress.processed} max={progress.tokens} />
                  </small>
                )}
                {detail && <pre>{detail.slice(-420)}</pre>}
              </div>
            )}
            {patch && <Diff patch={patch} respond={respond} />}
          </section>
        )}
      </div>
      <div className="chatbottom">
        {loading && (
          <button className="loadbar" onClick={() => open('models')}>
            <I name="LoaderCircle" cls="spin" />
            {loading.stage} · {sizeText(loading.bytes)} <I name="ChevronRight" />
          </button>
        )}
        <form
          className="composer"
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <textarea
            ref={bottom}
            aria-label="Task for agent"
            placeholder="Ask the agent to edit this project…"
            value={draft}
            maxLength={1600}
            rows={2}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send(draft);
              }
            }}
          />
          <div className="composeActions">
            <label className={mode === 'auto' ? 'auto' : ''}>
              <select
                aria-label="Edit permissions"
                value={mode}
                disabled={working}
                onChange={(e) => setMode(e.target.value)}
              >
                <option value="review">Review edits</option>
                <option value="auto">Auto edits</option>
              </select>
              <I name="ChevronDown" n={16} />
            </label>
            {working ? (
              <button
                key="stop"
                type="button"
                aria-label="Stop agent"
                className="primary stop"
                onClick={cancel}
              >
                <I name="Square" n={15} />
                Stop
              </button>
            ) : (
              <button
                key="submit"
                className="primary send"
                title="Send task"
                aria-label="Send task"
                disabled={!draft.trim() || !!loading}
              >
                <I name="ArrowUp" />
              </button>
            )}
          </div>
        </form>
        <button className="device" onClick={() => open('models')}>
          <I name="Monitor" n={16} />
          {model ? model.name + ' · ' + backendText(model) : 'Runs in this browser'}
          {model && <I name="ChevronDown" n={14} />}
        </button>
      </div>
    </section>
  );
}
