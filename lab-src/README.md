# Agent Lab

[Open the browser lab](https://nipunbatra.github.io/ai-agents/lab/) · [Return to the talk](https://nipunbatra.github.io/ai-agents/)

## Five-minute classroom demo

1. Open **Models** in a desktop browser. Load Qwen2.5 Coder 0.5B before the talk. Check the active backend underneath the composer. The model runs locally and must be loaded again after a reload.
2. In **Orbit counter**, click minus. The counter reads −2. Ask the class which test will fail, then open Tests.
3. Choose **Fix the failing test** and send the prompt. Expand the inference rows to compare the tool choice with the code generation. Check the inputs, outputs, token counts and elapsed times.
4. Reject the change. Check that the code stayed the same. Use **Tasks** to retry, accept the diff and try minus again. Inspect the three test results.
5. Type “make the planet spin around its orbit”. Check the CSS proposal and the motion report after accepting. Does the center move, or does the planet rotate in place? Undo, then choose **Tasks → Make the planet orbit**. Read the more precise prompt before sending it. Passing the arithmetic tests tells us nothing about the animation.
6. Try the **+10** task. Click the generated button and check both its label and behavior. Switch between **Auto** compute and **CPU only** under Models and reload the same weights for a speed comparison. Edit permission is a separate control.

Each project offers five editable prompts. The agent always uses a real local model. There are no stored solutions in the task picker. Results can vary, and a small model can choose the wrong file, repeat a bug or produce incomplete code.

| Project | Experiments |
| --- | --- |
| Orbit counter | Arithmetic, adding controls, orbiting, stars and gradients |
| Stationery shop | Discounts, savings, presets and receipt styling |
| Solar dashboard | Averages, sorting, thresholds and weekly totals using sample readings |
| Quick quiz | Scoring, hints and answer controls |
| Blank project | Build a clock, tip calculator, scorekeeper, colour mixer or flashcards |

## Compute and storage

Auto prefers one hardware WebGPU adapter. It falls back to multithreaded WebAssembly, then to one thread if necessary. The lab does not distribute a model across multiple GPUs. A CPU-only run can use up to 16 threads, subject to the browser's available concurrency and cross-origin isolation. The default uses about half the reported logical processors. Check the active backend after loading. Model download size and GPU memory usage are different quantities.

For the GitHub Pages deployment, a service worker scoped to `lab/` applies isolation headers to navigations. The first visit may reload once before the editor opens. If the tab already has an older version, reload after the service worker updates. Open the lab in its own tab if the browser restricts worker threads in an embedded view. The bundled runtime is cached on first use. Load your chosen model once while online before an offline class.

## How it works

The static page bundles a CodeMirror editor, a WebAssembly worker and a small JavaScript agent loop. No model API or API key is used. Files are virtual and saved in browser storage. Export ZIP to keep your work or import individual files. The app supports ten flat files per project, classic JavaScript scripts, HTML and CSS. Link new files from index.html. There is no OS shell, package installation, server code, remote dependency loading or general filesystem access.

* The host lists files, reads the starting file and runs the checks. General requests use constrained model selection from available actions. The program validates filenames, collects an edit, asks for approval and sends fresh observations into the loop. Runs stop after six action selections or up to three edits. Each request starts with the current project. Prior chat messages are for display only.
* The first tool decision receives the menu and request. Later decisions can see selected files, tool results and test feedback. Focused operations keep prompts short. A marked repair uses a TODO and the affected line. The CSS tool offers existing selectors and asks for a patch. The button tool can supply a state variable and the update function. Inspect an inference row to see any assistant prefix separately from generated code. The preview inspection samples animations in a second frame without moving the live preview.
* In Review edits mode every file change waits for approval. Auto edits applies proposals and runs code without further questions. Stop cancels pending work, retaining accepted changes. Undo restores the last agent snapshot until the next manual edit, project switch or reload. The agent cannot rewrite tests.js via the file tools. You can edit it yourself.
* Each preview and test run has its own sandboxed frame with scripts enabled and network resource access restricted by a content security policy. Use trusted teaching projects only. Project code can still hang a tab, attempt navigation or interfere with its own tests. The test runner is for learning and makes no security guarantee. Keep secrets and personal files out of the projects.

For a custom check in tests.js use a synchronous assertion.

```js
test('Adding one changes the display', () => {
  reset();
  increment();
  equal(document.querySelector('#count').textContent, '1');
});
```

## Models

All four are quantized GGUF instruct models. Download size differs from total working memory. The two small general models often repeat or misunderstand edits. The coding models also make mistakes. [Sources and licences](https://nipunbatra.github.io/ai-agents/lab/models.html) and exact pinned revisions are available from the picker and model.js.

| Model | File | Size |
|---|---|---:|
| SmolLM2 135M | Q4_K_M | 105 MB |
| SmolLM2 360M | Q4_0 | 230 MB |
| Qwen2.5 Coder 0.5B | Q4_K_M | 491 MB |
| Qwen2.5 Coder 1.5B | Q4_K_M | 1.12 GB |

Models are fetched only on request from Hugging Face. Loading switches the active model. Unload releases the worker, and the trash icon removes a cached download. After the first successful online visit on HTTPS, a service worker caches the page and runtime under the lab path. Model files have a separate removable cache. Storage eviction, private mode and device memory limits can affect either cache.

## Development

Run `npm ci`, `npm test` and `npm run build` here. Vite produces the checked-in sibling directory `lab/`. Avoid editing the generated files. From the repository root, run `python3 scripts/serve.py` and open http://127.0.0.1:8795/lab/. Run `node scripts/check-lab.mjs` with the deck's Puppeteer setup. This checks starter projects, editing, responsive layouts, thread isolation and offline reload. Set `LAB_INFERENCE=auto` or `LAB_INFERENCE=cpu` for real model tests including generation, reject, accept, undo, auto mode, animation, click behavior and offline model loading. This downloads Qwen 0.5B into a temporary profile. The local preview registers its service worker only with `?offline-test`.
