# Agent Lab

[Open the browser lab](https://nipunbatra.github.io/ai-agents/lab/) · [Return to the talk](https://nipunbatra.github.io/ai-agents/)

## Five-minute classroom demo

1. Open the page in an up-to-date desktop browser. Under Models, download Qwen2.5 Coder 0.5B in advance. Keep the tab open. Reloading retains saved weights if the browser has space, but you must choose Load again.
2. With Orbit counter open, click minus once. The result is −2. Open Tests to see which check fails. Click Preview to return.
3. Select **Fix the failing test**, then send. Expand the tool rows to see the file and test results. Expand **inference** to inspect the actual input, model output and token counts.
4. Reject once and confirm nothing changed. Resend the request. Accept the diff. Show that three checks pass, then click minus again. Switch to Auto edits for a second run if everyone trusts the project.
5. Use Undo or create a fresh counter to compare models. Try **Add a +10 button**. Open the project menu and choose Stationery shop for the discount example or Blank project to build a clock.

If downloading is impractical, choose **Guided demo** on a fresh counter or shop. This deliberately scripted repair uses the same file, review and test tools. It makes no inference calls.

## How it works

The static page bundles a CodeMirror editor, a WebAssembly worker and a small JavaScript agent loop. No model API or API key is used. Files are virtual and saved in browser storage. Export ZIP to keep your work or import individual files. The app supports ten flat files per project, classic JavaScript scripts, HTML and CSS. Link new files from index.html. There is no OS shell, package installation, server code, remote dependency loading or general filesystem access.

* The host lists files, reads the starting file and runs the checks. General requests use constrained model selection from available actions. The program validates filenames, collects an edit, asks for approval and sends fresh observations into the loop. Runs stop after six action selections or up to three edits. Each request starts with the current project. Prior chat messages are for display only.
* Small models benefit from narrower tasks. The starter repair supplies a TODO and the original line. The numeric button task supplies a short arithmetic instruction and wraps the generated handler in a button. Building in a new project targets index.html. Other tasks let the model choose tools. Students can inspect the prompts. The structured starters are demonstrations of scaffolding, not a benchmark for unsupervised coding.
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

Run `npm ci`, `npm test` and `npm run build` here. Vite produces the checked-in sibling directory `lab/`. Avoid editing the generated files. From the repository root, run `python3 scripts/serve.py` and open http://127.0.0.1:8795/lab/. Run `node scripts/check-lab.mjs` with the deck's Puppeteer setup. This smoke test runs the sandbox, guided review, undo, auto mode, project creation, file editing, mobile layouts and offline reload with no weight downloads. The normal local preview does not register a service worker unless the URL includes `?offline-test`.
