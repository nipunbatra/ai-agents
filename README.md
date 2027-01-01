# AI agents

**From answering questions to getting things done**
Nipun Batra · IIT Gandhinagar

One self-contained HTML lecture, with a general route and a CS 203 route. A synthetic stationery shop gives us a broken billing function, an untidy inbox and six invoices. Follow a recorded agent through its requests, observations and errors. Decide where a deterministic check or a human approval belongs.

## Present the talk

[Open the slides](https://nipunbatra.github.io/ai-agents/) · [All versions and animations](https://nipunbatra.github.io/ai-agents/review.html) · [Standalone deck](https://nipunbatra.github.io/ai-agents/exports/ai-agents.html)

| Route | Planned time | PDF |
|---|---:|---|
| [General](https://nipunbatra.github.io/ai-agents/) | 60 min | [69 pages](exports/ai-agents.pdf) |
| [STT AI](https://nipunbatra.github.io/ai-agents/?course=stt) | 80 min | [97 pages](exports/ai-agents-stt.pdf) |
| [Short](https://nipunbatra.github.io/ai-agents/?short) | 25 min | [23 pages](exports/ai-agents-short.pdf) |
| [Full reference](https://nipunbatra.github.io/ai-agents/?all) | Select individual examples | [All slides](exports/ai-agents-all.pdf) · [Every reveal](exports/ai-agents-builds.pdf) |

On [slide 2](https://nipunbatra.github.io/ai-agents/#pelicans), select **Play both** to compare the two pelican videos [shared by Alex Albert on X](https://x.com/alexalbert__/status/2135100921264971953). Both clips play silently. For the short talk, pause when the first video ends. The offline HTML includes both videos and the PDFs link to playback.

Use the [agenda](https://nipunbatra.github.io/ai-agents/#route) or the labelled section map on a divider to jump to a part. A tick marks each earlier part. The bar at the top of teaching slides tracks progress through the selected edition, including the opening and wrap-up. The short talk skips the full-page dividers.

Arrows step through builds. F presents, O opens the outline, N opens notes and R resets the current slide. Use Read for the completed slides. Read follows the selected route. Use `?all&reading` for the full reference.

## Teaching sequence

1. Compare pasting an error, uploading a copy and connecting a workspace. Select a mode and play the [illustrated sequences](exports/clips/). These are synthetic illustrations. The actual billing actions and token counts come from recorded model traces.
2. Build [a reply one token at a time](https://nipunbatra.github.io/ai-agents/#next-token), then give [the same model a calculator](https://nipunbatra.github.io/ai-agents/#calc). Follow the billing repair and ask what stops the loop and what proves success.
3. Compare the last input with the total across seven calls. One diagram shows why resending the history with equal additions gives quadratic growth. The STT AI edition retains the derivation and interactive calculator.
4. Read a saved school discount. Inspect a partially completed file move. Compare invoices deterministically and review exceptions.
5. Refuse a request for the shop’s secret. [Reveal hidden text in a reconstructed PDF](https://nipunbatra.github.io/ai-agents/#paper-prompt) and distinguish a journal retraction from a conference’s desk rejection policy.
6. In CS 203, compare twenty trial records, vary pricing and discuss the invoice lab. The trials cover one bug. The six-case lab shows how to broaden the benchmark.
7. [Revisit the agent loop](https://nipunbatra.github.io/ai-agents/#summary) and repeat the definition from Part 1. In the general and STT AI talks, allow six minutes for [eight questions](https://nipunbatra.github.io/ai-agents/#quiz-1). Ask for a show of hands for A, B or C. Press **→** once to reveal the answer and its explanation, then again for the next question. **N** opens the follow-up prompts. **End** skips to the [lab links and QR codes](https://nipunbatra.github.io/ai-agents/#thanks).

## Agent Lab in the browser

[Open Agent Lab](https://nipunbatra.github.io/ai-agents/lab/) after the talk. Load Qwen2.5 Coder 0.5B in **Models**, choose **Fix the failing test**, review the diff and try the minus button. Open **Tasks** for five prompts per project. Compare the same local model on WebGPU and CPU threads. The [demo guide](lab-src/README.md) covers motion, buttons, a shop, a solar dashboard, a quiz and building from scratch.

The [implementation and teaching notes](lab-src/README.md) cover the four quantized model choices, local caching, test runner and browser limitations. The lab has its own static build. The standalone slide deck links to it.

## Optional notebook

Open [agents.ipynb](notebook/agents.ipynb) in Jupyter and run all on a CPU. The default path works offline with standard Python. A fast path needs Setup followed by 1.5, 1.6, 1.7 and 2.1. The replay reads embedded observations. The hands-on loop uses an in-memory project, a bounded registry and independent checks. It never runs a recorded shell command. The scripted lab policy and measured agent trace are labelled separately.

For live tool selection in 1.6, change BACKEND to ollama with an existing local server and gemma4:12b installed, or gemini with an API key provided at the prompt. Only the synthetic billing exercise is sent. Hosted use can incur charges. The student program deliberately cannot execute arbitrary patches. It selects between two known billing rules.

## Build and verify

Use a current Node release with Puppeteer and a Chromium browser. Set PUPPETEER_EXECUTABLE_PATH if using an existing browser. Install nbformat in a Python environment. Start the preview server with `python3 scripts/serve.py`, then open [the local deck](http://127.0.0.1:8795/). Run the following commands from the repository root.

```sh
npm install
python3 scripts/sci/traces.py
python3 scripts/build_notebook.py --run
python3 scripts/check_sync.py
node scripts/clips.mjs
python3 scripts/offline.py
node scripts/verify.mjs
node scripts/density.mjs
node scripts/export.mjs
node scripts/check-routes.mjs
node scripts/check-offline.mjs
node scripts/check-opening.mjs
```

The renderer captures the original layouts at 3× density (3456 × 1062). FFmpeg builds the GIF and MP4 independently from the lossless frames. The slides play GIFs on entry and use static results for reduced motion and PDF. Use Play and Result for playback. The first three clips also have four static checkpoints for discussing the editor and chat side by side. The notebook builder embeds data/traces and executes the CPU lab. It does not start a model. The legacy tool schema and request settings live in data/recorded-menu.json. Historical model rates are illustrative. See [sources](SOURCES.md) and [speaker notes](speaker-notes.md).

Author shared slides in parts/ and teaching extensions in studio.js and studio.css. The latter selects route membership. Pacing lives in kit.js. Rebuild exports after changing content. The QR codes and Colab links target the public repository, so use the local files when reviewing unpublished changes.

## Credits

Existing illustrations generated using Google's Gemini image model, with prompts in plan/images.json. The slide engine was adapted from the ES 667 Deep Learning lectures. Air-quality data from CAMS via Open-Meteo (CC BY 4.0).

## Present offline

On the [materials page](https://nipunbatra.github.io/ai-agents/review.html), choose **Download offline slides**. Open the downloaded HTML file in a modern browser. It includes all five animated examples and the STT AI route. The Demos button jumps between examples. External links and Colab require a network connection.

Run `python3 scripts/offline.py` to regenerate `exports/ai-agents.html`. Run `node scripts/check-offline.mjs` to check both editions, reading mode and animation playback with the browser offline.
