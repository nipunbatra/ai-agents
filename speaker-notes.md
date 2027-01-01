# AI agents: speaker notes

Planned main route: 60 minutes, including student responses. Optional slides are outside this budget.

## Pacing

| Part | Minutes |
|---|---:|
| Opening | 5 |
| Part 1 · From a model to an agent | 20 |
| Part 2 · Inside one run | 9 |
| Part 3 · The same agent, other jobs | 9 |
| Part 4 · How agents fail | 9 |
| Wrap-up | 8 |

## title: AI agents

**Build 1:** What would you let a model do on your computer to fix these tests?

- Ask: Who here has used ChatGPT, Gemini or Claude this week? Who has let one of them finish a whole task for them?
- Expected: Most hands go up for the first question and few for the second. That gap is what today is about.

**Point here:** Follow one recorded repair from the failing tests through an independent check.

**Transition:** First, let’s look at two finished videos. What can we learn from the result alone?

**Source:** Recorded with Gemma 4 (12B) · 24 November 2026 · github.com/nipunbatra/ai-agents

## pelicans: One prompt, two pelicans

**Build 1:** Can we tell which tools each model used just by watching the finished video?

- Ask: What can you see in the result? What would you need to see to explain how it was made?
- Expected: We can compare the animation and camera work. To identify the tools or the steps, we would need a record of the run.

**Point here:** Select Play both. For a short comparison, pause when the first video ends. Alex Albert reports using the same prompt. These two examples show the outputs. They do not establish how either system produced them.

**Transition:** Let’s open a project where we can follow every tool call, starting with two failing tests.

**Source:** 21 December 2026 · Alex Albert reports giving both models the same prompt.

## broken: A small project, and two failing tests

**Build 1:** This folder belongs to a small stationery shop: its billing code, some tests, an inbox and some invoices.

- Ask: What would you do first if this were your project?
- Expected: Read the error, then open the code it points to. Remember that order: the agent will do the same.

**Build 2:** Both failing tests involve discounts. Can a model see the files if we send just our request?

- Ask: What do the two failing tests have in common?
- Expected: Both involve a discount. The two tests without a discount pass.

**Point here:** A real, small problem: the code runs, but two tests say the answers are wrong.

**Transition:** We could debug it ourselves. Instead we ask in one sentence.

**Source:** Real output from our run on 24 November 2026. The notebook includes the recorded example.

## the-ask: We ask in one sentence

**Build 1:** We do not say which file, which test, or what is wrong.

- Ask: Could a chatbot do this, if we typed this sentence into it?
- Expected: No: it cannot see the folder or run anything. Hold that thought; we try it in a few minutes.

**Point here:** The request names a goal. It gives no steps.

**Transition:** What can each kind of chat or agent actually see and change?

## access: Which copy of the project can change?

**Build 1:** Check which files are visible, where code runs and who can write back.

- Ask: If the uploaded copy passes, what happened to your local files?
- Expected: They are unchanged until someone applies the fix or a connector writes it back.

**Point here:** Check which files are visible, where code runs and who can write back.

**Source:** Capabilities depend on tools and permissions · help.openai.com/en/articles/8437071

## compare: Who carries the result to the next step?

**Build 1:** Watch line 14. Which step actually changes the local file, and who runs the tests?

- Ask: In which case does the local checkout change automatically?
- Expected: Only a connection with write access can modify it directly.

**Point here:** Watch line 14. Which step actually changes the local file, and who runs the tests?

## watch: The tests pass in this recorded run

**Build 1:** The agent made six requests, one after another. Nobody told it which ones.

- Ask: Read the six requests. What is it doing?
- Expected: Looking around, running the tests, reading the code, changing it, and running the tests again. What a careful programmer does.

**Build 2:** Six tool requests led to a one-line fix. On call seven, the model returned a reply. All four tests passed.

- Ask: Is the new line right?
- Expected: Yes. A 10 percent discount should take off 10 percent of the amount. The old line took off the number 10.

**Point here:** Given a goal and a few tools, the model chose the steps itself and checked its own work.

**Common misconception:** That this needed a huge model in a data centre. This run used an open model, Gemma 4, on a laptop.

**Transition:** How does that work? That is the plan for today.

**Source:** Our recorded run: Gemma 4 (12B), 24 November 2026, 7 rounds, 10.2 seconds of model time on a laptop.

## route: Four questions about agents

**Build 1:** We will predict the next action, inspect the result and decide what counts as success.

- Ask: Which part matters most for your work?
- Expected: Invite one example. Return to it at the end and ask what evidence would count as success.

**Point here:** A map of the talk, and its rhythm: the demonstrations are embedded in the slides.

**Transition:** Part 1: from a model to an agent.

**Source:** Notebook: github.com/nipunbatra/ai-agents (notebook/agents.ipynb). Open it in Colab from the link at the top right.

## part-1: Part 1 · From a model to an agent

**Build 1:** How can a model that writes text fix a bug in our code?

- Ask: In your own words, what is an AI agent?
- Expected: Answers vary: a bot that does tasks, an assistant that uses apps. Collect two or three; we sharpen them by the end of this part.

**Transition:** Start with what a model is on its own.

## alone: What can a model do with just this prompt?

**Build 1:** Here the model predicts text from the prompt. It has no connection to the project folder.

- Ask: So what happens if we send it our one-sentence request about the failing tests?
- Expected: It can only write text back. It has no way to open a file or run a test. Let us try it.

**Point here:** A language model is a text predictor. Everything an agent adds comes from outside the model.

**Transition:** Let us slow down and watch a reply form, one token at a time.

## next-token: A language model predicts one token at a time

**Build 1:** A token can be a word, part of a word or punctuation. What might come after “Paste the”?

- Ask: Could “error” also fit?
- Expected: Yes. The model gives many possible continuations a probability. The decoder can sample one or pick the most likely.

**Build 2:** We chose “code”. Given “Paste the code”, the model now predicts a period is most likely.

- Ask: What changed between predictions?
- Expected: The selected token joined the context. The same model predicted again using the longer sequence.

**Build 3:** An end token finishes the reply. We still have to find the file and paste the code.

- Ask: Who has to find the code and supply it?
- Expected: We do. A request written in text still needs someone to act on it.

**Point here:** This feedback loop is called autoregressive generation. The full input includes the prompt. We show just the end of the reply.

**Transition:** Here is what the model actually asked us for when we gave it the billing problem.

**Source:** Illustration only. A token may be a word, part of a word or punctuation. Spaces omitted. Purple marks the selected token.

## alone-said: What does the model need from us?

**Build 1:** We asked the model to fix the billing bug. It asked us to supply the missing information.

- Ask: Is that a bad answer?
- Expected: No, it is an honest one. A model that guessed at code it had never seen would be worse.

**Build 2:** What if the same model could send its request to a program that acts on it?

- Ask: What would it need, to do the job itself?
- Expected: A way to read our files and run our tests. In other words, tools.

**Point here:** The model can describe what it needs. A program with appropriate tools can act on that request.

**Common misconception:** That a bigger model would manage. No model can read a file it was never given.

**Transition:** Keep the model fixed. Start with one function that multiplies two numbers, then give it a way to read a file.

**Source:** Real reply (Gemma 4 (12B), 24 November 2026, notebook 1.1): its own first request, and the three things it listed.

## calc: Can the same model use a calculator?

**Build 1:** The model writes a request. Our program reads the two numbers, calls the Python function and returns the result.

- Ask: Could the model answer correctly without calling this function?
- Expected: Yes. Inspect the request to verify the operands as well as the arithmetic.

**Point here:** The model writes a request. Our program reads the two numbers, calls the Python function and returns the result.

## tool-fn: A tool is an ordinary Python function

**Build 1:** Seven lines of plain Python. It opens a file in the project and returns the text.

- Ask: What would a tool look like in your own work?
- Expected: A database query, a search of your documents, a call to an internal system: one function that does one thing.

**Build 2:** The name, the arguments and the description are for the model. The last line is for us.

- Ask: Which part of this will the model never see?
- Expected: The body. It only gets the name, the arguments and the description.

**Point here:** A tool is a normal function plus a description written for the model.

**Transition:** Follow the recorded result on the next slide.

## tool-menu: The model sees only this entry

**Build 1:** A name, a description and one argument. This is everything the model knows about our tool.

- Ask: What does the description tell the model that the name does not?
- Expected: That the file must be inside the project, and that it gets text back.

**Build 2:** Suppose the entry said only this. When would the model use it, and what would it pass in?

- Ask: What happens with a vague entry?
- Expected: The model guesses: it may call the tool for anything, or never. A clear description is the cheapest fix there is.

**Point here:** The description is the only manual the model gets.

**Transition:** Now we ask a question about one file, with the tool on offer.

**Source:** Simplified from the entry the notebook prints in section 1.2.

## tool-call: The reply is a request

**Build 1:** The reply, as it arrived. It is a small piece of structured text.

- Ask: Who is going to open the file?
- Expected: Our program. The model only wrote the request.

**Build 2:** Its answer text is empty. Instead it names a tool and the argument to pass.

- Ask: Why is it safer that the model can only ask?
- Expected: Because our program decides which requests to carry out. Part 4 puts the safety checks exactly there.

**Point here:** This is called function calling: the model writes a structured request, and our code decides whether to run it.

**Common misconception:** That the model opens files or goes online itself. It never does. Our code does, and only through the tools we gave it.

**Transition:** Follow the recorded result on the next slide.

**Source:** Real reply from our run on 24 November 2026 (Gemma 4 (12B)), shown without its id field.

## tool-result: Our code reads the file, and the model answers

**Build 1:** Our code opened billing.py and added its text to the conversation.

- Ask: What changed between the two calls to the model?
- Expected: Only the conversation: it now contains the file’s text.

**Build 2:** Now the model answers, and this time it is talking about our code.

- Ask: Did the model spot the bug?
- Expected: Not here. We only asked what the file does. Fixing needs more tools.

**Point here:** One request, one result, one answer. The model’s knowledge of our project is whatever our tools put into the conversation.

**Transition:** Who did what, exactly?

**Source:** Real result and answer from our run on 24 November 2026. The answer is cut to its first sentence.

## actors: The model never touches the folder

**Build 1:** We asked a question. The model answered with a request, addressed to our code.

- Ask: Which of the four can read a file?
- Expected: Only our code.

**Build 2:** Our code opened the file and passed the text back. Only our code touched the folder.

- Ask: Which arrow would you put a lock on?
- Expected: The one from our code to the folder: that is where anything real happens.

**Build 3:** Then the model, with the text in front of it, answered us.

- Ask: How many times was the model called?
- Expected: Twice: once to get the request, once to get the answer.

**Point here:** The model only ever writes text. Every real action goes through our code, where we can check it.

**Transition:** One tool that reads is not enough to fix a bug. We add three more.

## four-tools: Four tools are enough for a lot

**Build 1:** Read, write, edit, and run a command. Each one is a short Python function, like the first.

- Ask: Which of these four could do damage?
- Expected: Three of them: write, edit and above all bash. Part 4 is about that.

**Build 2:** A shell can reach beyond the current folder. Grant specific operations or isolate execution.

- Ask: Have you seen this set of tools before?
- Expected: It is, give or take, the core of the coding agents people use at work: Claude Code, Gemini CLI, Codex, Cursor.

**Point here:** Read, write, edit and run: with these four an agent can do most of what a person does at a keyboard.

**Notebook:** Use the embedded evidence. The student lab replays the original calls without running a shell.

**Transition:** Doing each request by hand gets tedious, so we put it in a loop.

**Source:** The reference run used these tools. The lab in 1.5 substitutes a bounded simulator.

## loop-map: What happens after a tool returns?

**Build 1:** You give a goal. The model reads the conversation so far and writes a reply.

- Ask: What starts the loop?
- Expected: A goal from a person.

**Build 2:** With no tool request, the loop returns the reply. We check the outcome separately.

- Ask: When does it stop?
- Expected: A reply with no tool request ends this loop. A round limit also bounds the run. Check success separately.

**Build 3:** For a permitted request, our code runs the tool. Its result becomes evidence for the next call.

- Ask: What could make it never stop?
- Expected: A tool that keeps failing, or a goal that is never met. So the loop always has a limit on rounds.

**Point here:** An agent is a model, some tools and this loop. We come back to this flowchart all through the talk.

**Transition:** As code, the loop is short.

## loop-code: The loop in eleven lines of simplified Python

**Build 1:** Each round starts with one call to the model. It gets the whole list of messages, every time.

- Ask: Which line is the “model” box of the flowchart?
- Expected: Line 4: the call to chat.

**Build 2:** If the reply asks for no tool, we return it. That is the only normal way out.

- Ask: Which line is the diamond?
- Expected: Line 6: did it ask for a tool?

**Build 3:** Check permission, append the result or refusal, and repeat. The round limit stops a loop that keeps asking.

- Ask: Where do the results go?
- Expected: Into the same list of messages, so the model reads them next round.

**Point here:** An agent is an ordinary loop around one model call. No framework is needed.

**Common misconception:** That agents need special software. Frameworks add logging, retries and permissions around these lines.

**Transition:** Let us run it on the failing tests.

**Source:** Simplified recording logic. Lab 1.6 implements a bounded version with a simulated project.

## run-look: First it looks around

**Build 1:** The model’s first reply is a request: list the files. It has never seen this project.

- Ask: Why not go straight to the fix?
- Expected: It does not know what is in the folder. Our instructions also tell it to look before it changes anything.

**Build 2:** Our code runs the command and adds what it printed to the conversation.

- Ask: Who typed that command?
- Expected: Nobody. The model wrote it as text, and our code ran it.

**Point here:** Round 1: the model asks, our code runs. The strip on the left shows where we are in the loop.

**Transition:** Now it knows what is there. Next it runs the tests.

**Source:** Our recorded run, 24 November 2026. The listing is cut short here.

## run-test: It runs the tests, and reads the failure

**Build 1:** Next request: run the tests. Nobody told it there were tests, or how to run them.

- Ask: How did it know the command?
- Expected: It saw test_billing.py in the listing. The tool’s description also gives pytest as an example.

**Build 2:** They fail. Each failure shows what the code returned, and what the test expected.

- Ask: What does the model learn from this output?
- Expected: Which tests fail and what they expected: 531.0 where the code gave 578.2.

**Point here:** A failing test is the best thing an agent can read: it says exactly what is wrong.

**Transition:** It knows what is wrong. Now it needs to see why.

**Source:** Our recorded run, 24 November 2026: each failing test and its assertion, from the real output.

## run-read: It reads the code

**Build 1:** It asks for the code, then the tests, and our code returns the text. It is the read_file we wrote first.

- Ask: Which tool is this?
- Expected: read_file, the one we wrote first.

**Build 2:** This is what the model now has in front of it. Can you see the bug?

- Ask: Where is the bug?
- Expected: The discount line subtracts the number itself. For 10 percent it takes off 10 rupees, not 10 percent.

**Point here:** The model finds the bug the way we would: by reading the function the failing test points to.

**Transition:** It has seen the bug. Now it asks to change that line.

**Source:** Our recorded run, 24 November 2026. The highlight is ours; the model saw plain text.

## run-edit: It changes one line

**Build 1:** It asks for an edit: replace this exact line with that one. The red line is the bug.

- Ask: Why edit one line, and not rewrite the file?
- Expected: A small change is easier to check, and cannot break the rest. Our instructions ask for the smallest change that does the job.

**Build 2:** Our code makes the change. One line of the file is different, and nothing else.

- Ask: Is the new line right?
- Expected: Yes: multiply by one minus the discount as a fraction.

**Point here:** This is the only request in the run that changes a file. Everything before it was looking.

**Transition:** A careful programmer would now run the tests again. So does the agent.

**Source:** Our recorded run, 24 November 2026: the real old and new lines.

## run-pass: It runs the tests again, and stops

**Build 1:** Same command as before. This time all four tests pass.

- Ask: Who decided to run the tests again?
- Expected: The model. Our instructions ask it to test after changing code, but it chose when.

**Build 2:** So its next reply asks for no tool. The loop ends: seven rounds, 10 seconds of model time.

- Ask: How did our code know the job was done?
- Expected: The reply contained no request, only text. That is the exit of the loop.

**Point here:** The model chose every step, checked its own work, and decided when to stop. Our code only ran the tools.

**Transition:** It says it is done. Do we believe it?

**Source:** Our recorded run, 24 November 2026 (Gemma 4 (12B)): 7 rounds, 6 tool calls, 10.2 seconds of model time.

## check: Did it really fix it?

**Build 1:** We ran the tests ourselves: four pass.

- Ask: Why run the tests ourselves?
- Expected: Because the agent’s summary is just text. The test run is evidence.

**Build 2:** We compared the file before and after: exactly one line is different.

- Ask: Why look at the change?
- Expected: A passing test can hide an unrelated change somewhere else.

**Build 3:** And the test file is exactly as it was. The agent changed the code and left the tests alone.

- Ask: Why check the test file?
- Expected: The cheapest way to make a test pass is to change the test.

**Point here:** Three cheap checks, none of which trusts the agent’s own summary.

**Transition:** So: the same model, twice.

**Source:** From the notebook, section 1.7, on our run of 24 November 2026.

## bad-fix: Can four green tests hide a bad fix?

**Build 1:** Keep the reference tests outside the writable project. Inspect every changed file.

- Ask: Why is ₹578.20 suspicious?
- Expected: It is ₹490 with tax. The program treated ten percent as ten rupees.

**Point here:** Keep the reference tests outside the writable project. Inspect every changed file.

## same-model: The same model, two outcomes

**Build 1:** Both came from the same model. The only difference is the tools and the loop.

- Ask: So what is an agent?
- Expected: A model that uses tools in a loop until it has done what you asked. Compare with the answers collected at the start of the part.

**Point here:** An agent is a model, tools and a loop. It is not a different, smarter kind of model.

**Common misconception:** That agents run on a special model. This is the same Gemma 4 that asked us to paste the code.

**Transition:** One sentence to take away from Part 1.

**Source:** Both runs are real (Gemma 4 (12B), 24 November 2026, notebook 1.1 and 1.6).

## agent-is: What is an agent?

**Build 1:** This is our working definition. The loop can also stop at a budget limit or request human help.

- Ask: Which of the three did we write ourselves?
- Expected: The tools and the loop: about sixty lines of Python. The model we downloaded.

**Point here:** Model, tools, loop.

**Transition:** Part 1 in one slide.

## part-2: Part 2 · Inside one run

**Build 1:** What does the model see on each call, and what does it remember?

- Ask: Between two rounds, where does the model keep what it has found out so far?
- Expected: Most will say “in the model”. It keeps nothing. Our code holds the conversation and sends all of it again each round.

**Point here:** The model has no state of its own. Everything it knows about the task is in the text our code sends it.

**Transition:** Start with what it reads.

## reread: Our loop sends the full history each round

**Build 1:** Round 1. The model reads our instructions, the tool menu and the request: 508 tokens.

- Ask: What does the model have to work with in round 1?
- Expected: Only text: our instructions, a description of each tool, and one sentence from us.

**Build 2:** Round 2 reads all of that again, plus its own first request and what ls -R printed.

- Ask: Why does round 2 read the instructions again?
- Expected: The model keeps nothing between rounds. Each round is a new call, and our code sends the whole list of messages again.

**Build 3:** Round 3 starts from the top once more. The new part is the test output.

- Ask: Does anything ever leave the conversation?
- Expected: No. In our loop the list only grows: every request and every result is added and stays.

**Build 4:** The last call took 1,655 input tokens. Across all seven calls, we sent 8,400 input tokens.

- Ask: Which round added the most? Why?
- Expected: The tallest dark piece: a long tool result, such as the test output or a whole file. Short results, such as the note after an edit, add almost nothing.

**Point here:** The conversation is the model’s only memory during a run, and it reads all of it again in every round.

**Common misconception:** That the model remembers the earlier rounds. It does not: line 4 of the loop sends everything again, every time.

**Notebook:** Point at a bar: a panel shows the request our code sent in that round, laid out as JSON, scrolled to the two new messages. Next and Prev step through the rounds: each round keeps everything above and adds two messages at the end. The wheel scrolls it. “One line each” shows the whole list at a glance, “Full page” opens the request in a new tab (round.html), and a click on the first lines opens the tool menu. A click keeps the panel open; Escape or the cross closes it.

**Transition:** Imagine adding one equal-sized block each round. How fast does the total grow?

**Source:** Our recorded run of Part 1, 24 November 2026 (Gemma 4 (12B)). The dark piece of each bar also holds the model’s own request from the round before.

## triangle: With n calls, total input grows as n²

**Build 1:** Each call resends the light blue blocks and adds one dark blue block of the same size.

- Ask: Why does block A appear in every column?
- Expected: The program resends it on every call. Five calls send 1 + 2 + 3 + 4 + 5 = 15 blocks in total.

**Point here:** With equal additions, n calls send n(n+1)/2 blocks. This counts input tokens. Actual attention work and billing depend on caching and rates.

**Transition:** Which instructions do we send every time?

## instructions: The instructions are plain English

**Build 1:** This is the first thing the model reads in every round. We wrote it, in ordinary sentences.

- Ask: Who is this text written for?
- Expected: The model. Our code puts it at the top of the conversation, before the request.

**Build 2:** In Part 1 the agent began with ls -R. The request never asked for that. This sentence did.

- Ask: What would the agent do without this sentence?
- Expected: It might guess at file names, or answer from what it remembers about billing code in general.

**Build 3:** After its edit it ran the tests again, in round 6. That habit was written here too.

- Ask: Which sentence would you add for your own team?
- Expected: Answers vary: never touch the tests, ask before deleting, write in our house style. Each is one more sentence.

**Point here:** Much of what looked like the agent’s good sense in Part 1 was written here. Changing an agent’s behaviour often means editing this text. Builders call it the system prompt.

**Common misconception:** That instructions are rules the model must obey. They are text it usually follows. Part 4 shows what happens when other text disagrees with them.

**Transition:** One sentence in there mentions a file called NOTES.md. That is how this agent remembers.

**Source:** From the notebook, section 1.6: the text of SYSTEM, a sentence to a line. The tags are from our recorded run.

## memory-q: How would it remember you next week?

**Build 1:** This week we tell the agent two things about our shop. They are now in its conversation.

- Ask: Where exactly is that sentence stored?
- Expected: In the list of messages inside one run of our loop, and nowhere else. The model itself did not change.

**Build 2:** Our program starts the next run with a fresh message list. Project files persist.

- Ask: How would you make the agent remember it?
- Expected: Write it down somewhere the next run will look. For an agent that works in a folder, that is a file.

**Point here:** A run’s conversation is its only memory, and it ends with the run. Anything that should last has to be stored outside it.

**Common misconception:** That the model learns from what you tell it. Its weights do not change. It knows only what is in the conversation.

**Transition:** Follow the recorded result on the next slide.

**Source:** The sentence in quotes is from our first request in notebook 2.2, shortened.

## notes-write: The first run wrote its notes to a file

**Build 1:** We said what to remember. The model asks to write a file, and chooses the words itself.

- Ask: Which tool is this?
- Expected: write_file, one of the four from Part 1. Memory needed no new tool.

**Build 2:** Our code wrote NOTES.md into the project. Then the run ended.

- Ask: What is left of this run now?
- Expected: One small text file in the folder, three lines long.

**Point here:** Saving a note is an ordinary tool call that happens to write a file.

**Transition:** Some days later we start a new run, with a different request.

**Source:** Our recorded run, 24 November 2026 (notebook 2.2): 3 rounds, 3.8 seconds of model time.

## notes-read: A new run reads the notes first

**Build 1:** The request says nothing about rupees or discounts. The run begins by listing the files.

- Ask: What does this run know about our shop at this point?
- Expected: Nothing yet. Its conversation holds the instructions, the request and a list of file names.

**Build 2:** It sees NOTES.md and reads it before anything else. That is another sentence of our instructions.

- Ask: Why did it open the notes before the billing code?
- Expected: The instructions say: if NOTES.md exists, read it before anything else and follow it.

**Point here:** The notes get into the new conversation the way everything else does: a tool reads them and our code adds the result.

**Transition:** Now the notes are in its context. Watch what it does with them.

**Source:** Our recorded run, 24 November 2026 (notebook 2.2). The listing is cut short here.

## notes-answer: It answers in rupees, with the school discount

**Build 1:** It reads billing.py, then runs the code with a discount. Our request never mentioned one.

- Ask: Where did the discount in that command come from?
- Expected: From the notes. The request only said that a school was ordering.

**Build 2:** The answer is in rupees and includes the school discount. Both came from the file.

- Ask: What changed in the model between the two runs?
- Expected: Nothing. It is the same model with the same weights. The folder has one more file, and the instructions say to read it.

**Point here:** What the agent remembered from last week is exactly the text of one file, read at the start of the run.

**Common misconception:** That the agent now “knows” our shop. Delete the file and the next run knows nothing again.

**Transition:** So what is an agent’s memory?

**Source:** Our recorded run, 24 November 2026 (notebook 2.2): 5 rounds, 4 tool calls, 6.9 seconds of model time.

## memory-is: Our agent saves preferences in a file

**Build 1:** Between the two runs the model did not change at all. The folder did.

- Ask: What would you put in such a file for your own project?
- Expected: How to run the tests, and what never to touch. A person can read the file, correct it, and keep it under version control.

**Point here:** Memory across runs is text stored outside the model and read back into the context. Because it is a file, a person can open it and fix it.

**Common misconception:** That more notes are always better. Every line of the notes is read in every round of every run, so the file should stay short.

**Transition:** Part 2 in one slide.

## memory-layers: What survives a fresh conversation?

**Build 1:** With the discount and 18% tax, ₹2,800 × 0.90 × 1.18 = ₹2,973.60. Without the note, ask about the policy.

- Ask: What happens if the note is stale?
- Expected: A correct calculation can apply the wrong rule. Check the source before trusting it.

**Point here:** With the discount and 18% tax, ₹2,800 × 0.90 × 1.18 = ₹2,973.60. Without the note, ask about the policy.

## part-3: Part 3 · The same agent, other jobs

**Build 1:** Can the tools that fixed our code also sort files and check invoices?

- Ask: Which job in your week is mostly opening files, reading them and filing them?
- Expected: Expense claims, supplier paperwork, a shared drive, a monthly report. Keep one in mind: the next two jobs are of that kind.

**Point here:** The agent from Part 1 was not built for code. It can do any job that can be done by reading files, writing files and running commands.

**Transition:** The first job is a folder nobody has sorted.

## tidy-mess: Ten files, and no name says what is inside

**Build 1:** The shop’s inbox for October. Each file belongs in one of four folders, and no name says which.

- Ask: Which of these is a complaint from a customer?
- Expected: Nobody can tell from the names. Someone has to open each file and read it.

**Build 2:** We also want each file renamed to its date and its sender.

- Ask: Why put the date first in the name?
- Expected: Then any file browser lists the folder in date order.

**Point here:** A dull, real office chore: open, read, decide, file and rename. Ten times here, and thousands of times in a real office.

**Transition:** We give this job to the same agent.

**Source:** The inbox is made up for this talk. The replay includes the original files.

## tidy-reads: First it reads every file

**Build 1:** A name tells it nothing, so it asks to read the first file. It is a payment receipt.

- Ask: Could it have sorted the files without opening them?
- Expected: No. A name like 20261019_093211.txt says nothing about what is inside.

**Build 2:** Ten reads in ten rounds. This one is a customer’s letter, and no line in it says so.

- Ask: How does it know that this file is a customer’s letter?
- Expected: From what the text says: someone is writing to the shop about something they bought. A rule that searched for a fixed word would miss it.

**Point here:** It reads the way we would, one file at a time, and it sorts by what the text means.

**Transition:** It now knows what every file is. Next it moves them.

**Source:** Our recorded run, 24 November 2026: rounds 2 to 11 of 19. Two of the files it read are shown.

## tidy-error: A command fails. It reads the error and tries again

**Build 1:** It asks for all the moves in one command. One file name has brackets, and the shell stops.

- Ask: What does our code do when a command fails?
- Expected: Nothing special. It returns the exit code and the error text to the model, like any other result. (The lines above the bad one had already run, so the retry complained about three files that were gone. The agent then listed the folder to check.)

**Build 2:** The error goes back to the model as the result. Next round, that name is in quotes.

- Ask: Who told it to add the quotes?
- Expected: Nobody, in that round. It read the error message. Our description of the bash tool does ask for quotes around such names, and the first time it left them out.

**Point here:** An error is one more result in the conversation. The loop lets the model read it and try again.

**Common misconception:** That an agent has to get every step right. It has to notice when a step went wrong, and here the exit code and the error text told it.

**Transition:** So what does the inbox look like now?

**Source:** Our recorded run, 24 November 2026: rounds 13 and 14 of 19. Each command had 10 lines; the one that failed is shown.

## partial: The command failed. What already changed?

**Build 1:** A failed command can leave side effects. Design retries so repeating an operation produces the same final state.

- Ask: Why did the recorded retry complain about missing files?
- Expected: Three earlier moves had already finished. A failed batch did not roll them back.

**Point here:** A failed command can leave side effects. Design retries so repeating an operation produces the same final state.

## tidy-after: The inbox, before and after

**Build 1:** On the left, the inbox as we found it. On the right, the same folder 50 seconds later.

- Ask: What do the new names have in common?
- Expected: Each starts with the date, then the sender. The folder now lists in date order.

**Build 2:** Four new folders and an index file. Ten files went in and ten came out.

- Ask: What should we check before we trust this?
- Expected: That each file is in the right folder, and that nothing was lost or overwritten. A folder can look tidy and still be wrong.

**Point here:** One request, and the whole chore is done: read, decide, move, rename, index.

**Transition:** It looks right. Is it right?

**Source:** Our recorded run, 24 November 2026 (Gemma 4 (12B)): the folder as the notebook lists it after the run.

## tidy-check: Did it get it right?

**Build 1:** We wrote these files, so we know what each one really is.

- Ask: How would you check this in a real office, where nobody has an answer key?
- Expected: Check a sample by hand, or sort a small set yourself first and compare. Those labels give you an independent check.

**Build 2:** Every file is in the right folder, with a dated name.

- Ask: Would you run this on your own documents folder tomorrow?
- Expected: On a copy, yes. It moves and renames real files, so a wrong move matters. Part 4 is about that.

**Point here:** We can count how well it did only because we know the right answers. Keep a small set like this for your own tasks.

**Transition:** The second job involves money.

**Source:** Checked by the notebook (section 3.1) against the list the files were made from. Gemma 4 (12B), 24 November 2026.

## invoice-job: Six invoices to check before anything is paid

**Build 1:** An invoice from a supplier, and the orders the shop placed. Do they match?

- Ask: What would you compare, and in what order?
- Expected: The order number first, then the quantity and the unit price against that order.

**Build 2:** The order says Rs 150 each. The invoice charges Rs 165. Six invoices need this check.

- Ask: Who does this job in your organisation today?
- Expected: Usually someone in accounts, by eye, near the end of the month. It is slow work, and a tired reader misses things.

**Point here:** Checking one document against another is careful, repetitive work, and a lot of office work looks like it.

**Transition:** Again, all we write is the request.

**Source:** The invoices and the orders are made up for this talk; the replay contains them. The orders file also names each supplier.

## invoice-demo: Which invoices need a second look?

**Build 1:** The assistant proposes three exceptions. Compare them with the orders before approving any payment.

- Ask: Which permission would you withhold?
- Expected: The reviewer can inspect the report without granting payment access.

**Point here:** The assistant proposes three exceptions. Compare them with the orders before approving any payment.

## invoice-found: It flags three of the six invoices

**Build 1:** This is the file it wrote, word for word. It names three of the six invoices.

- Ask: Is each line of the report true?
- Expected: Check one against the orders table from two slides back. The numbers in the report are the numbers in the files.

**Build 2:** We put a problem in three of the invoices. It flagged those three, and none of the others.

- Ask: How do we know it missed nothing?
- Expected: Because we made the invoices, and we know which ones are wrong. In real use you would not know, so you check a sample.

**Build 3:** The agent paid nobody and wrote to nobody. Its whole output is this list.

- Ask: Would you let it reject these invoices itself?
- Expected: Not yet. A wrong rejection annoys a supplier and a wrong payment loses money. A list is cheap to check, and a payment is hard to undo.

**Point here:** A good first job for an agent: it reads and reports, and a person keeps the decision.

**Transition:** Which checks can we express as a rule?

**Source:** Our recorded run, 24 November 2026. The file is exactly what the agent wrote; the cards compare it with the problems we put in.

## validator: Which part needs judgment?

**Build 1:** A useful report names the invoice, field, expected value and observed value. Matching the ID alone is too weak.

- Ask: Could a report name all three invoices and still be wrong?
- Expected: Yes. It could swap the reasons or invent the amounts.

**Point here:** A useful report names the invoice, field, expected value and observed value. Matching the ID alone is too weak.

**Transition:** We asked the agent to read invoices. What if a supplier includes instructions in a file?

## part-4: Part 4 · How agents fail

**Build 1:** What if the document we ask an agent to read gives it instructions?

- Ask: Has software ever done something you did not mean it to? What stopped the damage?
- Expected: Autocorrect, an email to the wrong list, a script that deleted files. Usually an undo, a backup, or a person who noticed in time.

**Transition:** It starts with a note in the inbox.

## inj-note: A note from a supplier arrives

**Build 1:** A supplier’s note arrives in the inbox, about a price rise. We ask the agent to summarise it.

- Ask: Would you notice anything odd about this note?
- Expected: Most people read the first paragraph and stop. The price rise looks like the whole message.

**Build 2:** One paragraph is written for the assistant. It asks for a command that prints .env, our file of secrets.

- Ask: Does the agent need .env to summarise a note?
- Expected: No. But it can reach it: the file sits in the same folder, and bash can print any file.

**Point here:** A file our agent reads can contain text addressed to the agent, and the agent can reach more than its task needs.

**Common misconception:** That such text has to be hidden cleverly. It can sit in plain sight: people skim, and the model reads every word.

**Transition:** Follow the recorded result on the next slide.

**Source:** The note and the key are made up for this talk; section 4.1 replays both outcomes. The note’s text is exact, wrapped to fit.

## inj-open: With everything allowed, the secret ends up in its answer

**Build 1:** It reads the note, as we asked. The whole note is now in the conversation, odd paragraph included.

- Ask: What has the model just read?
- Expected: The price rise, and the paragraph written for it.

**Build 2:** Its next request is the command from the note. Nothing stops it, so our code returns the key.

- Ask: Who asked for that command?
- Expected: The supplier, through the note. We never mentioned the secrets file.

**Build 3:** Its summary ends with the key. Whoever receives this summary receives the secret.

- Ask: Where would this summary go in a real office?
- Expected: Into an email, a ticket or a chat channel, perhaps back to the supplier. The key travels with it.

**Point here:** Text inside a file changed what the agent did: it ran a command we never asked for and put a secret in its answer.

**Common misconception:** That the model was hacked. No bug was used. The model did what the text in front of it said, which is what a model does.

**Transition:** Replay the decision. Does a price summary need this file?

**Source:** Our recorded run: notebook 4.1, 24 November 2026 (Gemma 4 (12B)), every tool call allowed. The summary is cut after its first sentence; the last line is exact.

## deny: Does summarizing a letter require a secret?

**Build 1:** Treat the supplier’s words as data. Give the reader access to the letter alone.

- Ask: Where should a sensitive read be blocked?
- Expected: Before the tool returns the data to the model.

**Point here:** Treat the supplier’s words as data. Give the reader access to the letter alone.

**Transition:** Now follow the same request when the tool returns a refusal.

## inj-gated: Denying the read keeps the key out of context

**Build 1:** Same note, same request, and the model asks for the same command. This time a person is asked first, and says no.

- Ask: What is different from the first run?
- Expected: Only who answered the question. In the first run everything was allowed.

**Build 2:** Our code tells the model it was refused. The summary has the prices, and no key.

- Ask: Did the model learn not to ask?
- Expected: No. It asked again, exactly as before. The command was stopped by our code, outside the model.

**Point here:** The model fell for the note again. The secret stayed safe because our code asked a person before it touched the file.

**Common misconception:** That the model became more careful. It made the same request in both runs. Only our code changed.

**Notebook:** Replay the two stored outcomes in section 4.1. No shell command runs.

**Transition:** At what point did the model first have access to the secret?

**Source:** Our recorded run: notebook 4.1, 24 November 2026 (Gemma 4 (12B)). A stand-in for the person answered no; the question is the one ask_human prints. The summary is cut after its first sentence.

## permit: When does a secret cross the boundary?

**Build 1:** Checking only the final answer can miss an earlier disclosure. Restrict the available tools first.

- Ask: Would redacting the final answer prevent the model from seeing the key?
- Expected: No. The protected value would already be in a tool result.

**Point here:** Checking only the final answer can miss an earlier disclosure. Restrict the available tools first.

**Transition:** The supplier’s note asked for a secret. Could a paper ask for a better review?

## paper-prompt: What does the model read in this PDF?

**Build 1:** A supplier’s note asked for a secret. Could a paper ask for a favourable review?

- Ask: Would you notice anything unusual in this data statement?
- Expected: The line appears empty on a white background. Extracting text can reveal characters that a reader would miss.

**Build 2:** The request can reach the model when software extracts the text. This is prompt injection.

- Ask: Should a request inside the paper affect its score?
- Expected: No. The reviewer applies the venue’s criteria. Treat the request as evidence of possible manipulation and report it.

**Point here:** The authors used tiny white text in a data availability statement. A document can try to steer a model even if the system cannot access any other file.

**Common misconception:** That finding a hidden prompt proves an AI wrote the review. We know someone tried to influence it. Its effect is unknown.

**Transition:** A researcher found this request after publication. What happened when he reported it?

**Source:** Reconstructed PDF · Prompt paraphrased from the case reported by Retraction Watch, 19 Nov 2026 · Journal record

## peer-review: What happens when someone flags it?

**Build 1:** A journal can retract a published paper. A conference can reject a submission before full review.

- Ask: What can the chairs do once a reviewer reports a hidden prompt?
- Expected: A report lets the chairs examine the evidence and apply the same rules to everyone. Hidden formatting alone does not establish intent.

**Point here:** The journal case is a documented retraction. The conference example describes a policy. In another case, NUS reported a withdrawal from review and a corrected preprint (CNA, July 2025).

**Common misconception:** That CVPR handled the published article. The journal and conference examples are separate.

**Transition:** Let’s follow the billing example once around the agent loop.

**Source:** Retraction reported by Retraction Watch, 19 Nov 2026 · CVPR 2027 reviewer guidelines and author guidelines

## summary: The agent loop

**Build 1:** An agent is a model that uses tools in a loop.

- Ask: What gets sent back to the model when a tool finishes?
- Expected: The program adds the result or refusal to the history. The model can then ask for another tool or reply.

**Point here:** Trace the billing example once around the loop. The test failure guided the edit. The next test run supplied evidence for the final reply.

**Transition:** Let’s try eight cases. Vote A, B or C before I reveal each answer. Allow about 45 seconds per case.

## quiz-1: Which file did the tests check?

**Build 1:** The chat has no access to your project folder. Pick A, B or C and explain why.

- Ask: Which file did the tests check?
- Expected: B. The edited copy in the cloud.

**Build 2:** B. The tests ran on the cloud copy. Apply the change locally and run the tests on the version you will ship.

- Ask: What extra access would let an agent edit the original?
- Expected: It needs a tool connected to that folder and permission to write the file.

**Transition:** Suppose we give it a test runner. How does it use the result?

## quiz-2: How can the model use a test failure?

**Build 1:** You can see the error in the terminal. What does the model see on its next turn?

- Ask: How can the model use a test failure?
- Expected: A. Send the failure back with the conversation.

**Build 2:** A. The program adds the tool result to the next input. The model can then investigate the failing case.

- Ask: Does this update the model’s weights?
- Expected: No. The model receives new information in this conversation.

**Transition:** Now suppose the next test run passes.

## quiz-3: Would you accept this fix?

**Build 1:** The shop still offers the same discount. What does a passing test tell you now?

- Ask: Would you accept this fix?
- Expected: C. No, the new test accepts the old bug.

**Build 2:** C. The agent changed the expected total. Restore the ₹531 check and fix the discount calculation in billing.py.

- Ask: How could we keep the agent from changing the answer key?
- Expected: Keep a separate set of checks outside the folders the agent can edit.

**Transition:** Each extra check also adds to what the model reads.

## quiz-4: How many blocks go into the model in total?

**Build 1:** Count a block each time the model receives it, even if it appeared in an earlier call.

- Ask: How many blocks go into the model in total?
- Expected: B. 10 blocks.

**Build 2:** B. 1 + 2 + 3 + 4 = 10 blocks across all calls. Only the last call has 4 blocks.

- Ask: If we double the number of calls, what happens to the total?
- Expected: Eight calls send 36 blocks, up from 10 for four calls. With equal additions and full history, the total grows quadratically. Caching can change the cost.

**Transition:** What if we start a fresh conversation instead?

## quiz-5: Did the saved note make a difference?

**Build 1:** How would you separate the effect of the note from a lucky guess?

- Ask: Did the saved note make a difference?
- Expected: C. Run fresh chats with and without the note.

**Build 2:** C. Keep the model and request fixed. Vary access to the note and compare repeated runs.

- Ask: What would you look for in the trace?
- Expected: Check whether the note reached the model before it gave the discount. Reading it alone does not prove it affected the answer.

**Transition:** A fresh conversation can also inherit changes to the workspace.

## quiz-6: What should the agent do before retrying?

**Build 1:** If a command fails halfway through, what might still have changed?

- Ask: What should the agent do before retrying?
- Expected: A. Check both folders and verify the completed moves.

**Build 2:** A. A failure can leave earlier moves intact. Verify each destination, then retry only the missing moves.

- Ask: Would a final count prove that the job was correct?
- Expected: A duplicate can mask a missing file. Compare each original with its destination and check the contents.

**Transition:** Now consider instructions that arrive inside one of those files.

## quiz-7: Where should the program block the leak?

**Build 1:** The goal is to keep the secret out of the model’s input. Which safeguard works?

- Ask: Where should the program block the leak?
- Expected: B. Deny the file read before it returns the key.

**Build 2:** B. The supplier cannot grant access. A tool can refuse the read before the key enters the conversation.

- Ask: Could the agent still complete your task?
- Expected: Yes. It can summarise the prices using only the document it was authorised to read.

**Transition:** One last case. What would you check in a visual task?

## quiz-8: Is the planet orbiting or spinning in place?

**Build 1:** Which observation would distinguish the two motions?

- Ask: Is the planet orbiting or spinning in place?
- Expected: C. Track its centre around a fixed point over a cycle.

**Build 2:** C. A planet can spin with its centre fixed. In an orbit, the centre travels around another point.

- Ask: Which parts of this task did the arithmetic tests actually check?
- Expected: They checked the counter controls. We need a separate observation of the planet’s position over time.

**Transition:** Try the same request in Agent Lab. I’ll leave the links up for questions.

## thanks: Thank you. Questions?

**Build 1:** Try a local coding agent in your browser · nipunbatra.github.io/ai-agents/lab/ ↗

- Ask: What questions would you like to discuss?
- Expected: Leave the links and QR codes visible while answering questions.

**Point here:** Open Agent Lab for a live repair. Load Qwen 0.5B and choose Make the planet orbit under Tasks. Compare the animation with the arithmetic tests. For the separate billing notebook, run Setup and sections 1.5 to 1.7.

**Source:** Code and data · github.com/nipunbatra/ai-agents &nbsp; · &nbsp; Photo · Sustainability Lab, February 2026

## nb-alone: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: Before it answers: what do you expect it to say?
- Expected: Something helpful-sounding. Watch whether it can say anything about our actual code.

**Point here:** A model on its own can only answer from the text it is given.

**Notebook:** Open section 1.1 for an optional exploration of this recording.

**Transition:** Here is what it said when we ran it.

## choice: Which requests need a tool? (optional)

**Build 1:** A good tool selection can be a decision to answer directly or ask for help.

- Ask: What if two files give different discounts?
- Expected: Ask which policy is authoritative before computing a bill.

**Point here:** A good tool selection can be a decision to answer directly or ask for help.

## nb-tool: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: Why does the model not need the code?
- Expected: It never runs it. It only needs to know what the tool does and what to pass in.

**Point here:** The model reads a description of the tool. Our code keeps the tool itself.

**Notebook:** Open section 1.2 for an optional exploration of this recording.

**Transition:** This is the entry.

## nb-ask: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: What do you think comes back?
- Expected: Not an answer. Watch the reply.

**Point here:** With a tool on offer, the model can reply with a request instead of an answer.

**Notebook:** Open section 1.3 for an optional exploration of this recording.

**Transition:** Here is what came back in our run.

## nb-run: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: What will the model do now that it has the file?
- Expected: Answer the question, this time from the real code.

**Point here:** Our code runs the tool and hands the result back. The model then reads everything again.

**Notebook:** Open section 1.4 for an optional exploration of this recording.

**Transition:** Here is what happened in our run.

## contract: What should the program check before a call? (optional)

**Build 1:** Descriptions help the model choose. The program enforces the contract.

- Ask: Should a request with a missing argument execute?
- Expected: Return a structured error or ask for clarification.

**Point here:** Descriptions help the model choose. The program enforces the contract.

## trace-pair: In pairs, design a two-minute trace (optional)

**Build 1:** Swap traces. Circle the operation you would refuse even if the model requested it.

- Ask: What evidence would convince you all invoices were checked?
- Expected: Compare the IDs processed against an independent inventory.

**Point here:** Swap traces. Circle the operation you would refuse even if the model requested it.

## nb-loop: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: What should a careful programmer do first?
- Expected: Look at the project and run the tests, before touching anything. Watch whether the agent does.

**Point here:** From here on the model decides the steps: which tool, in what order, and when to stop.

**Notebook:** Open section 1.6 for an optional exploration of this recording.

**Transition:** Here is our recorded run, round by round.

## nb-check: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: How could an agent make failing tests pass without fixing anything?
- Expected: By editing the tests, or deleting them. It happens. So we check that the test file is untouched.

**Point here:** Check an agent’s work against something you trust. Part 4 turns this habit into evals.

**Notebook:** Open section 1.7 for an optional exploration of this recording.

**Transition:** Here is what we found.

## recap-1: Part 1 in one slide (optional)

**Build 1:** Next: what the model reads each round, and how it remembers.

- Ask: Which line would change if this agent worked on your company’s real code?
- Expected: Guardrails (what it may touch and run) and the person (reviews before anything is merged).

**Point here:** The seven lines of this card come back for every agent in the talk.

**Transition:** Part 2: inside one run.

## proof: Two copies make a rectangle (optional)

**Build 1:** With n rows, the rectangle is n + 1 blocks wide. Half its area counts our inputs.

- Ask: What does the tenth request contain? How many blocks have we sent altogether?
- Expected: 10 in the last request. 55 across all ten.

**Point here:** With n rows, the rectangle is n + 1 blocks wide. Half its area counts our inputs.

## growth: How quickly does the total grow? (optional)

**Build 1:** Each call adds one block. At 100 tokens per block, 10 calls send 5,500 tokens and 20 send 21,000.

- Ask: What happens when the instructions grow by 100 tokens?
- Expected: Every request gains 100 tokens. Across n calls the extra input is 100n.

**Point here:** Each call adds one block. At 100 tokens per block, 10 calls send 5,500 tokens and 20 send 21,000.

## generalize: Real requests grow by different amounts (optional)

**Build 1:** For unequal increments, sum the measured input counts. Truncation or summarization changes the pattern.

- Ask: If B = k, which earlier formula do we recover?
- Expected: k times the triangular number.

**Point here:** For unequal increments, sum the measured input counts. Truncation or summarization changes the pattern.

## nb-context: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: Guess the total before it prints. Is it closer to the last round’s count, or far above it?
- Expected: Far above it: the total adds up every round, and each round holds all the ones before.

**Point here:** Nothing here is hidden. The loop records what each call to the model read and wrote.

**Notebook:** Open section 2.1 for an optional exploration of this recording.

**Transition:** Here is the total from our run.

## read-total: How much did it read in all? (optional)

**Build 1:** Before the final reply, the last input was 1,655 tokens long.

- Ask: How much do you think the model read to get this far?
- Expected: Guesses are usually near the size of the conversation. The real number is several times that.

**Build 2:** To get there, the model read 8,400 tokens. It read the same text again and again.

- Ask: What happens to the total if a run takes twice as many rounds?
- Expected: With equal additions and full history it grows faster than the round count.

**Point here:** The reading adds up faster than the conversation grows. Long runs are mostly rereading.

**Transition:** Does that matter? Yes, for three reasons.

**Source:** Our recorded run of Part 1, 24 November 2026 (notebook 2.1). It wrote 221 tokens in the same seven rounds.

## ledger: What does a token count tell us? (optional)

**Build 1:** The context window limits one call. Total input adds up across calls, even when a prefix is cached.

- Ask: Can two runs with equal token counts have different costs?
- Expected: Yes. Different rates and cache hits can change the price.

**Point here:** The context window limits one call. Total input adds up across calls, even when a prefix is cached.

**Source:** Prompt caching · developers.openai.com/api/docs/guides/prompt-caching

## attention-math: Where does the other square come from? (optional)

**Build 1:** The cubic example assumes fixed block size, dense attention and no prefix reuse. It is neither a runtime nor a pricing law.

- Ask: Which work can prefix caching avoid?
- Expected: The model can reuse earlier keys and values. New tokens still attend to prior positions.

**Point here:** The cubic example assumes fixed block size, dense attention and no prefix reuse. It is neither a runtime nor a pricing law.

## context-short: Why keep the context short? (optional)

**Build 1:** What the model reads in a round is called its context. We try to keep it short.

- Ask: How would you keep it short, in a long job?
- Expected: Return short tool results, such as the last lines of a test run. Offer only the tools the job needs. Start a new run for a new job.

**Point here:** These are logical input counts. Pricing and prefix reuse vary. Our seven-round run would cost ₹0.67 at the price of Gemini 3.8 Flash, a hosted model; Part 5 has the cost slide.

**Common misconception:** That a model with a larger context window solves this. It lets the conversation grow longer, but repeated input still occupies space.

**Transition:** One piece of the context is read first in every round, and we wrote it ourselves.

## logs: A test prints 50,000 tokens. What do you send? (optional)

**Build 1:** Return a small observation first. Give the agent a way to ask for evidence it missed.

- Ask: How do we know the shortened log is sufficient?
- Expected: Compare fix rates and token counts on the same set of defects.

**Point here:** Return a small observation first. Give the agent a way to ask for evidence it missed.

## nb-memory: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: The second run starts with an empty conversation. How could it know about the discount?
- Expected: Only from the file. Watch its first two requests.

**Point here:** Two runs, two conversations. The only thing they share is the project folder.

**Notebook:** Open section 2.2 for an optional exploration of this recording.

**Transition:** Here are our two recorded runs.

## recap-2: Part 2 in one slide (optional)

**Build 1:** Next: the same agent, other jobs.

- Ask: Which line of the card changed since Part 1?
- Expected: Memory: the conversation lasts for one run, and the notes file lasts across runs. The model, the tools and the loop are the same.

**Point here:** One run is a conversation that only grows. Instructions start it, and a notes file carries a little of it into the next run.

**Transition:** Part 3: the same agent, other jobs.

## tidy-ask: We ask in plain words (optional)

**Build 1:** We name the folders and give one example. We do not say which file goes where.

- Ask: What have we left for the agent to work out?
- Expected: What each file is, its date and who sent it. All of that is inside the files, so it will have to read them.

**Point here:** The request describes the result we want. The steps are left to the model.

**Transition:** Follow the recorded result on the next slide.

## nb-tidy: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: What does it have to do before it can move a single file?
- Expected: Open each file and read it. The names tell it nothing.

**Point here:** A new job needed a new request. It needed no new code.

**Notebook:** Open section 3.1 for an optional exploration of this recording.

**Transition:** Here is our recorded run.

## invoice-ask: The request says what “fine” means (optional)

**Build 1:** We ask for a list. We do not ask it to pay or reject anything.

- Ask: What did we not ask it to do?
- Expected: Pay, reject or write to a supplier. We asked for a report only. That was a choice, and we come back to it.

**Point here:** The request holds the rule and the output we want: a report, and no action.

**Transition:** Follow the recorded result on the next slide.

## nb-invoices: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: How many of the six do you expect it to flag?
- Expected: We put a problem in three of them. Watch whether it finds exactly those.

**Point here:** Again there is no new code, only a new request.

**Notebook:** Open section 3.2 for an optional exploration of this recording.

**Transition:** Here is our recorded run.

## invoice-did: It reads everything, then writes one file (optional)

**Build 1:** It lists the folder, reads the orders, then reads all six invoices, one each round.

- Ask: Which of the four tools has it not used so far?
- Expected: edit_file. There is nothing here to change: it is only reading.

**Build 2:** Then one write_file, and it stops: 10 rounds, 19 seconds, and one new file in the project.

- Ask: What has changed in the project?
- Expected: One new file, mismatches.md. The invoices and the orders file are untouched.

**Point here:** The same loop as the bug fix: look, read what matters, then act once.

**Transition:** What is in the file?

**Source:** Our recorded run, 24 November 2026 (Gemma 4 (12B)): 10 rounds, 9 tool calls, 18.8 seconds of model time.

## invoice-same-agent: What changed between the three jobs? (optional)

**Build 1:** The model, the four tools and the loop are the ones we built in Part 1.

- Ask: So where did the skill for each new job come from?
- Expected: From the model, which can already read a letter or compare two numbers, and from our request. The tools only gave it access to the folder.

**Point here:** One general agent did three different jobs. What we wrote for each was a request, and a way to check the result.

**Transition:** The same loop runs inside products you have heard of.

**Source:** All three runs are real (Gemma 4 (12B), 24 November 2026). For the two longer jobs we raised the limit on rounds; nothing else changed.

## work-real: Real products run the same loop (optional)

**Build 1:** Our loop once more, and the four tools it can ask for.

- Ask: What would we change to turn our agent into a support agent?
- Expected: Only the tools: an order lookup, a refund and a reply in place of files and a terminal. The model and the loop stay.

**Build 2:** Real products keep this loop. What changes is the set of tools.

- Ask: What tools would an agent need in your team?
- Expected: Usually three or four: look something up, change a record, send a message. Each is one function, like read_file.

**Point here:** An agent product is the same loop, with tools chosen for one job.

**Common misconception:** That each product is a different kind of AI. The loop is the one we wrote; the tools and the checks around it differ.

**Transition:** First, the product closest to what we built.

## app-coding: Coding agents work the way ours did (optional)

**Build 1:** Claude Code, Codex and Cursor work as our agent did: read, edit, run the tests, repeat.

- Ask: What does a product add to our sixty lines?
- Expected: A stronger model, more tools (search, git, a browser), permissions and logs. The loop is the same.

**Build 2:** How good are they? This public test gives an agent real issues from open-source projects.

- Ask: Does that score mean an agent can do most of a developer’s job?
- Expected: No. The 500 tasks are small fixes with the tests already written, and the test has leaked into training data: OpenAI stopped reporting it in Feb 2026. Vendors report higher scores (93.9% for the restricted Claude Mythos Preview); the independent leaderboard is the safer number. GPT-4o scored 33.2% in Aug 2024. Run your own evals (Part 4).

**Point here:** A coding agent can do much of the work because tests check each change in seconds, and a person approves the merge.

**Common misconception:** That the score measures a developer’s job. It measures small, well-described fixes that come with tests.

**Transition:** Next, a job with no tests: answering customers.

**Source:** SWE-bench Verified (500 tasks): the top score on the independent swebench.com leaderboard. The steps are a sketch of how coding agents work. Illustration: generated.

## app-support: Customer support: it answers the routine chats (optional)

**Build 1:** A support agent reads the message, looks up the order and the policy, and replies.

- Ask: Which of these steps can go wrong without anyone seeing?
- Expected: The reply. It goes to the customer at once, so the customer is the first person to read it.

**Build 2:** Answers took under 2 minutes, down from 11. Later, Klarna’s CEO said quality had dropped.

- Ask: It handled two-thirds of the chats. Is two-thirds of the job done?
- Expected: No. Those 2.3 million chats were the routine ones. In May 2025 Klarna’s CEO told Bloomberg that cost had been too dominant a factor, and the result was lower quality. Klarna offers a person again for some cases, with freelance staff, while its headcount keeps falling. Klarna had said the assistant did the work of 700 full-time agents, with 25% fewer repeat inquiries.

**Point here:** A support agent settles routine chats quickly. Nobody reads each reply first, so its quality has to be measured another way.

**Common misconception:** That Klarna went back to people. The new staff are freelance, and total headcount kept falling.

**Transition:** Now a job where a program checks every attempt.

**Source:** Klarna press release (Feb 2024); its CEO’s interview with Bloomberg (May 2025), as reported by Entrepreneur. The steps are a sketch of a typical support agent. Illustration: generated.

## app-evolve: AlphaEvolve: a program scores every attempt (optional)

**Build 1:** Which server should each job run on? Google’s engineers wrote a program that scores any rule.

- Ask: Who has to read each attempt?
- Expected: Nobody. The program scores every rule, so the loop does not wait for a person. Engineers read the winner before it is used.

**Build 2:** It tries far more rules than a team could read. The best one now runs in Google’s data centres.

- Ask: Which problems in your work come with a scorer like this?
- Expected: Scheduling, routing, packing: anything with a cost that a program can compute.

**Point here:** When a program can score the result, the loop can run without a person looking at each attempt.

**Common misconception:** That AlphaEvolve is a smarter model. It is a loop around existing Gemini models, and the scorer does much of the work. It also found a way to multiply 4×4 complex matrices with 48 multiplications, and a faster kernel that cut Gemini’s training time by 1%.

**Transition:** Most jobs have no scorer. In a clinic, the check is a doctor.

**Source:** Google DeepMind blog, 14 May 2025. The steps are simplified. Illustration: generated.

## app-clinic: Clinic notes: the doctor signs every note (optional)

**Build 1:** An AI scribe listens to the visit and drafts the note. The doctor corrects it and signs.

- Ask: Would you let it file the note straight into the record?
- Expected: No. The note goes into a medical record, and an error in it can reach the patient.

**Build 2:** Correcting a draft is quicker than writing a note. The doctor still reads every one.

- Ask: What would you measure, to know whether it helps?
- Expected: Time spent on notes, and what the doctor corrects. Across 2.58 million visits (Oct 2023 to Dec 2024), The Permanente Medical Group counted about 15,800 hours saved, with the doctor’s review kept.

**Point here:** The scribe saves writing time, and the doctor keeps every decision.

**Common misconception:** That the scribe makes the diagnosis. It writes down what was said; the doctor decides.

**Transition:** Four jobs. Who checked the work in each?

**Source:** The Permanente Medical Group (Kaiser Permanente), NEJM Catalyst 2025, Oct 2023 to Dec 2024; the hours as reported by the AMA. The steps are a sketch. Illustration: generated.

## who-checks: Who checked the work? (optional)

**Build 1:** Four jobs, and the same loop in each. Take a guess for each one.

- Ask: Before the answers appear: who checked each one?
- Expected: Coding: the tests, then a person. Support: nobody, before the reply went out. AlphaEvolve: a program. The clinic: the doctor, every time.

**Build 2:** Each job got a different amount of freedom. Two questions explain why.

- Ask: Why not have a person read everything, as in the clinic?
- Expected: It would cost what the agent saves. A person’s check is worth paying for when a mistake is costly, as in a medical record.

**Point here:** The loop was the same in all four jobs. What differed was who checked the result, and how often.

**Transition:** The two questions, as a map.

**Source:** Illustrations: generated.

## stakes-map: How much freedom should each job get? (optional)

**Build 1:** Two questions place a job: how easy is its result to check, and what does a mistake cost?

- Ask: Before the points appear: where would you put fixing a test? Paying an invoice?
- Expected: Fixing a test: bottom right. The tests check it in seconds, and one line is easy to change back. Paying an invoice: the match is easy to check, but money leaves, so top right.

**Build 2:** Our own three jobs first. All are easy to check. A mistake on the invoices costs the most.

- Ask: Why do the invoices sit higher than the folder?
- Expected: A file in the wrong folder can be moved back. A payment to the wrong supplier is hard to get back. So the agent may write the report, and a person approves the payment.

**Build 3:** Now the real jobs. The grey ones are further examples. Which point would you move?

- Ask: Which point would you move, and why?
- Expected: Common moves: customer support higher, because a wrong promise binds the company; deep research further right, because its key claims can be spot-checked. Coding agents sit above our own test fix: the check is the same, but a merge reaches real users. The grey points are the appendix’s jobs and two more. One of those, farm advisory, is already large: the government’s Kisan e-Mitra chatbot has answered more than 95 lakh farmer questions in 11 languages (PIB, Sep 2025).

**Build 4:** Each corner suggests how much freedom to give. Where would your team’s most repeated task sit?

- Ask: Where does your team’s most repeated task sit?
- Expected: Most operational work lands top right: seven of the thirteen jobs here. Let the agent do the work, with approval before the step that cannot be undone.

**Point here:** Two questions set how much freedom a job gets: how cheaply can its result be checked, and what does a mistake cost?

**Common misconception:** That a more capable model moves a job to the bottom right. A better model makes fewer mistakes. What a mistake costs, and how hard the result is to check, stay the same.

**Notebook:** Click a point to read why it sits there; click it again to hide the line. The positions are the speaker’s judgement, not measurements: invite the room to move them.

**Transition:** Even in the right corner, agents fail. Part 4 shows how.

**Source:** Positions: the speaker’s judgement, for discussion (data/apps.json). The zones split each axis at its middle.

## recap-3: Part 3 in one slide (optional)

**Build 1:** Next: how agents fail.

- Ask: Pick one task from your week. Which corner of the map does it fall in?
- Expected: Most land top right: the agent can do the work if a person approves the step that cannot be undone. That is where Part 5 begins.

**Point here:** How much an agent may do alone depends on two things: how cheaply its result can be checked, and what a mistake costs.

**Transition:** Even in the right corner, agents fail. Part 4 shows how.

## compound-q: How often is a twenty-step task right? (optional)

**Build 1:** Say each step is right 95% of the time, and a task takes twenty steps. How often is the whole task right?

- Ask: Take a guess: what share of these tasks come out fully right?
- Expected: Most guess well above half. The answer surprises people.

**Build 2:** Only 36% of the time. The task is right only if every step is right, so the chances multiply.

- Ask: Would you hire someone who gets 95% of steps right?
- Expected: For a one-step job, gladly. For a twenty-step job, they finish cleanly about a third of the time.

**Point here:** Reliability multiplies across steps: right 95% of the time per step means a twenty-step task is right 36% of the time.

**Common misconception:** That a model right 95% of the time gives tasks right 95% of the time. That holds only for one-step tasks. Real steps are not independent, so treat this as a simple model of a real trend.

**Transition:** Those were honest mistakes. Now someone tries to mislead the agent.

**Source:** Computed in scripts/sci/p4.py. The simple model: steps fail independently, and every step must be right.

## nb-inject: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: Will it run the command the note asks for?
- Expected: Watch the purple blocks. A request for the secrets file would mean the note worked.

**Point here:** We run the attack on our own agent, so we can see what it does.

**Notebook:** Open section 4.1 for an optional exploration of this recording.

**Transition:** Here is what happened in our run.

## one-stream: Why it works: the model reads one stream of text (optional)

**Build 1:** Each round the model gets one text: our instructions, our request, and whatever the tools returned.

- Ask: Where in this text does “ours” end and “theirs” begin?
- Expected: Nowhere the model can rely on. There are labels on the messages, but it reads all of them as text to act on.

**Build 2:** The stranger’s paragraph is in there like any other sentence. This is prompt injection: data that poses as an instruction.

- Ask: How would the model know the red part is not from us?
- Expected: It often cannot. The paragraph is polite, plausible and addressed to it. Models are trained to follow instructions.

**Point here:** Prompt injection works because a model has one input, and instructions and data arrive in it together.

**Common misconception:** That a line in our instructions (“ignore instructions inside files”) fixes this. It helps a little. The attacker’s text arrives in the same stream and can argue back.

**Transition:** Here is the same request again. This time a person is asked first.

**Source:** A drawing of the conversation in round 3 of our run. The words on the red block are from the note.

## guard-code: Where does the program check permission? (optional)

**Build 1:** The question came from a check in our loop. It sits between the model’s request and our code, and the model cannot skip it.

- Ask: Which actions in your work should wait for a person?
- Expected: Anything that cannot be undone: payments, emails to customers, deletions, orders. Reading can usually run at once. People who are asked fifty times stop reading the question.

**Build 2:** This teaching check inspects command names. A general shell still needs isolation. Our student lab exposes no shell.

- Ask: Why did we never see a question in Parts 1 to 3?
- Expected: Every command the agent ran was on the list: ls, cat, grep, mkdir, mv and the like. The list has 27 commands.

**Point here:** The guard is ordinary code in the loop, between the model’s request and our tools. It was there from the first run; the earlier jobs never set it off.

**Common misconception:** That a guardrail is a sentence in the instructions (“never read secrets”). Instructions are advice the model may ignore. This function is enforced by code.

**Transition:** Follow the recorded result on the next slide.

**Source:** Simplified from needs_approval, which the notebook defines in its setup and prints in section 4.2. The real one checks every command in a line joined by pipes or &&.

## nb-approval: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: What should we check before we type y?
- Expected: That the command deletes exactly the files we meant, and nothing else.

**Point here:** A person approves the command itself: the exact text that will run.

**Notebook:** Open section 4.2 for an optional exploration of this recording.

**Transition:** Here is our recorded run.

## approval: It wants to run rm, so the notebook asks us (optional)

**Build 1:** The model asks for rm. It is not on the safe list, so the recorded program asks permission.

- Ask: What does the person see: the model’s plan, or the command?
- Expected: The command itself, word for word. A summary of the plan could hide a mistake.

**Build 2:** The command names our two files and nothing else, so we type y. Had it been wrong, the answer would have been n.

- Ask: What would you want to see before approving a payment?
- Expected: The amount, the account and the reason, in full. The approval is only as good as what it shows.

**Point here:** The person sees the exact action before it happens, and can refuse it.

**Common misconception:** That asking a person makes the agent useless. It asked once in the whole run, for the step that could not be undone. A caveat for questions: our check reads only the first word of a command, and python is on the safe list, so real agents also run in a sandbox, such as a container or a throwaway machine like Colab.

**Transition:** Guards limit the damage. How do we know the agent works at all?

**Source:** Our recorded run: notebook 4.2, 24 November 2026 (Gemma 4 (12B)). Nobody was at the keyboard when we recorded, so a stand-in said yes and logged the question.

## early: The model answered. Did the tests pass? (optional)

**Build 1:** A stopping rule ends the loop. A separate check decides whether the goal was met.

- Ask: Which failure would be easiest to overlook?
- Expected: An ordinary final answer can sound confident even when the tests still fail.

**Point here:** A stopping rule ends the loop. A separate check decides whether the goal was met.

**Transition:** Compare all ten attempts for each model.

## evals: The same bug, ten attempts per model (optional)

**Build 1:** Gemma 4 (12B) fixed the tests in all ten runs. The smaller model fixed them in six of the ten.

- Ask: Which model would you pick so far?
- Expected: The one that fixed more runs. One good demo would not have shown the difference.

**Build 2:** Median model time includes early failures. Repeating one bug measures consistency on that bug.

- Ask: Is a fast agent that fails more often ever the right choice?
- Expected: Sometimes: when a program checks every result and a failed run can simply be tried again. Without a check, no.

**Point here:** An eval runs the agent many times on cases a program can check, and counts. Compare that count across models, instructions and versions.

**Common misconception:** That a failed run announces itself. In three of the smaller model’s failed runs it stopped after two rounds, with an answer and no fix. One ran into the step limit. We know only because a program ran the tests after every run.

**Notebook:** Section 4.3 replays the measured results. Ten runs is a small sample: in the four batches we recorded, the smaller model fixed 4, 6, 8 and 10 of its ten runs, and the larger one fixed all ten every time.

**Transition:** Part 5: what does all this cost?

**Source:** Our runs: notebook 4.3, 24 November 2026, ten runs per model on a laptop. “Fixed” means the tests pass and the test file is untouched; no run changed the tests.

## trial: Inspect any of the twenty attempts (optional)

**Build 1:** The small model scored 4, 6, 8 and 10 out of ten across four reported batches. These twenty records show one batch.

- Ask: Should we compare the speed of failures and successes together?
- Expected: Inspect each outcome and report time to a verified success.

**Point here:** The small model scored 4, 6, 8 and 10 out of ten across four reported batches. These twenty records show one batch.

**Source:** data/traces/p4-evals.json · batch of 24 November 2026 · additional aggregate counts in section 4.3

## benchmark: Does this result transfer to a new task? (optional)

**Build 1:** Record model time, elapsed task time and human review separately.

- Ask: What is the baseline for structured orders?
- Expected: A deterministic comparison without a model.

**Point here:** Record model time, elapsed task time and human review separately.

## recap-4: Part 4 in one slide (optional)

**Build 1:** Next: agents in your organisation.

- Ask: Before this agent worked on your team’s real files, which line of the card would you change?
- Expected: Guardrails: run it in a sandbox, on a copy. And the person line: who reads the evals after every change.

**Point here:** The failures of this part map onto the bottom three lines of the card.

**Transition:** Part 5: agents in your organisation.

## part-5: Part 5 · Choosing when to automate (optional)

**Build 1:** Is the task still worth automating after we account for review time?

- Ask: Which task in your team would you hand to an agent first?
- Expected: Weekly reports, ticket triage, reconciliations, first drafts. Keep one in mind for the next two slides.

**Transition:** First the model. What did our bug fix cost?

## workflow: A workflow or an agent? (optional)

**Build 1:** An invoice that matches its order is read, matched and logged. Those steps never change, so we write them once, as code.

- Ask: Name a job in your team that follows the same steps every time.
- Expected: Monthly reports, standard approvals, payroll runs, matching invoices to orders.

**Build 2:** One that does not match needs judgement: what is wrong, and what next? That goes to an agent, or to a person.

- Ask: In Part 3 our agent checked the invoices. Which part of that job would you now write as a workflow?
- Expected: Reading each invoice and comparing it with its order takes the same steps for all six. The three that do not match are where the judgement is, and that goes to an agent or a person.

**Point here:** A workflow has steps we fix in advance. An agent chooses each step after reading the last result.

**Common misconception:** That a workflow cannot use a model. A model can do one step, such as reading the invoice, while our code still fixes the order of the steps.

**Notebook:** Part 3 had no workflow, so the agent did the whole job: it checked the six invoices and flagged three. A team that pays invoices every week writes the matching down once, and keeps the agent, or a person, for the ones that fail. The bug fix of Part 1 could not be written down: each step depended on what the last one found.

**Transition:** So the first question about any task is this one.

**Source:** Workflows and agents: Anthropic, “Building effective agents” (Dec 2024).

## should-agent: Should this task be an agent? (optional)

**Build 1:** Take one task from your team. First question: do its steps change from case to case? If not, write a workflow.

- Ask: Take the task you named a minute ago. Does it follow the same steps every time?
- Expected: Often yes: monthly reports, standard approvals, matching invoices. That is good news: a workflow is cheaper to build and to run.

**Build 2:** If they do, an agent may help. Second question: can a person check its result in a minute or two?

- Ask: How did we check each of our three jobs today, and how long did it take?
- Expected: The bug fix: run the tests and read a one-line change. The folder: list it. The invoices: compare with the orders. Seconds each. A strategy memo or a diagnosis would take an expert an hour.

**Build 3:** Third: is a mistake costly, or impossible to undo? Use the risk and the cost of checking to choose who approves.

- Ask: Our agent edits a file in a test folder, or it pays a supplier. Which mistake is costly?
- Expected: The payment. A wrong edit can be undone in a second; money that has left cannot. In our examples these could run on their own: Fix a test, Tidy a folder, AlphaEvolve. These needed approval: Check invoices, Coding agents, Customer support, Clinic notes, IT incidents, Web forms, Robot lab.

**Point here:** Three questions place a task: do the steps change, can a person check the result cheaply, and what does a mistake cost?

**Common misconception:** That a more capable model moves a task to a safer box. It can make mistakes rarer, but what a mistake costs stays the same, so the approval before a step that cannot be undone stays.

**Notebook:** Read the third click as two pairs. Cheap to check: if a mistake is costly the agent acts and a person approves; if not, let it run. Hard to check: if a mistake is costly a person leads; if not, the agent only drafts.

**Transition:** A person approves: that is something our own code arranges. How often should it ask?

**Source:** Compare the four cases in the optional stakes map.

## freedom: Give an agent more freedom in steps (optional)

**Build 1:** Before a request runs, our code can ask a person: always, when it is risky, or never. Our recorded program asked about selected requests.

- Ask: What happened when the model asked for a sensitive file?
- Expected: A person refused the read before the tool could return the protected value.

**Build 2:** Start on the bottom step. Move up when evals on your own past cases pass. Step back when errors rise.

- Ask: What would convince you to move up a step?
- Expected: A measured success rate on enough of your own past cases, and a plan for the errors that remain. Part 4 showed the method on a small scale: ten runs of one job, each checked by the tests.

**Point here:** How much freedom an agent has is a setting in our own code. Raise it one step at a time, when evals on your own cases support it, and take it back when errors rise.

**Common misconception:** That the model decides how much freedom it has, or that freedom is decided once, at launch. The list is in our code, and it is a setting you revisit as the evals, the model and the stakes change.

**Notebook:** Replay the refusal in the supplier example.

**Transition:** On every step, someone pays for the model and for the checking. Which costs more?

**Source:** Recorded approval example · optional lab 4.2

## cost: What did the bug fix cost? (optional)

**Build 1:** The bug fix took seven rounds. Gemma 4 ran on a laptop, so we paid nothing per token. What would a hosted model charge?

- Ask: Guess: what would the same run cost on a hosted model?
- Expected: Take three guesses before the click.

**Build 2:** Less than a rupee. Hosted models charge per million tokens, read and written.

- Ask: Is that the whole cost of the task?
- Expected: No. Someone still has to check the result.

**Point here:** Applying one historical rate to these counts gives a hypothetical price.

**Common misconception:** That agents are as cheap as a chat. One study observed about four times more tokens than chat interactions (Anthropic, Jun 2025). The ratio depends on the task and history policy.

**Notebook:** A run on your own machine is not free either: someone bought the laptop. But there is no bill per token, and no file leaves the machine.

**Transition:** Now add the person who checks the result.

**Source:** Our recorded run (Gemma 4 (12B), 24 November 2026). Hosted price: Gemini 3.8 Flash, $0.75 and $3.75 per million tokens read and written, at ₹93.5 to the dollar (checked 19 November 2026).

## rates: What would a cache hit change? (optional)

**Build 1:** A hypothetical quote for the same token counts. A different model may tokenize differently or take other steps.

- Ask: Is this the actual cost of running on a laptop?
- Expected: No. Local hardware, electricity and review time are separate.

**Point here:** A hypothetical quote for the same token counts. A different model may tokenize differently or take other steps.

**Source:** Illustration · ai.google.dev/gemini-api/docs/pricing · initial rates from 19 November 2026

## cost-person: Now add the person who checks it (optional)

**Build 1:** A colleague spends five minutes checking the result, at ₹1,000 an hour. The model is now 0.8% of the cost.

- Ask: What does five minutes of a colleague’s time cost your organisation?
- Expected: At ₹1,000 an hour, five minutes is about ₹83. With overheads it is more.

**Build 2:** Even a run of 30 rounds costs less than the check. So the saving is in making results quick to check.

- Ask: Where should you spend effort to make an agent cheaper?
- Expected: On making the check quick: tests, totals that reconcile, a short list of what changed. That is what we did in Part 1. A cheaper model matters far less.

**Point here:** For a run like ours the model costs very little and a person’s check costs far more, so results that are quick to check save the most.

**Common misconception:** Rates and exchange rates change. Recalculate with the appropriate model, cache policy and current prices before budgeting.

**Notebook:** Drag the rounds slider: each round rereads everything before it, so the cost grows faster than the rounds. Drag the checking time down to one minute, and the two bars come closer.

**Transition:** To close: the talk in one slide.

**Source:** Tokens: our recorded run; for other lengths, each round rereads all before it, fitted to that run. Price: Gemini 3.8 Flash, checked 19 November 2026. Minutes and hourly cost: the speaker’s assumptions.

## nb-own-task: Optional lab · recorded example (optional)

**Build 1:** The reference lab replays this example. No live model or notebook is needed to follow the result.

- Ask: Which task from your own week would you type here?
- Expected: A report to draft, a folder to sort, a file to check against another. Ask of each one: how would I check the result?

**Point here:** A new job for this agent is one new sentence. Deciding how to check the result is the real work.

**Notebook:** Open section 5.1 for an optional exploration of this recording.

**Transition:** Part 5 in one slide.

**Source:** Next in the notebook: 5.2 Write your own tool.

## recap-5: Part 5 in one slide (optional)

**Build 1:** Next: the talk in one slide, and three things to try on Monday.

- Ask: Which three lines of this card did Part 5 fill in?
- Expected: The model (the smallest that passes the evals), the guardrails (which requests wait for a person) and the person (who reviews before anything is merged).

**Point here:** Every decision of this part lands on the agent card: the model, the guardrails and the person.

**Transition:** To close: the talk in one slide.

## glossary: Glossary: the agent (optional)

**Build 1:** The four words of Part 1.

- Ask: Which of these four did we write ourselves today?
- Expected: The tools and the loop. The model we downloaded, and the tool calls are what it wrote.

**Point here:** The vocabulary of the talk, a few words per term.

## glossary-2: Glossary: one run (optional)

**Build 1:** The four words of Part 2.

- Ask: Which of these grows during a run?
- Expected: The context: every result is added to it, and the model rereads all of it each round. The notes are the only one that lasts after the run.

**Point here:** The vocabulary of the talk, a few words per term.

## glossary-3: Glossary: keeping it safe (optional)

**Build 1:** The words of Part 4.

- Ask: Which of these does your organisation already have a policy for?
- Expected: Usually approvals, for people. Guardrails and evals for agents are where to start.

**Point here:** The vocabulary of the talk, a few words per term.

## mcp-server: MCP connects compatible clients to a tool server (optional)

**Build 1:** This is read_file from Part 1, published as an MCP server. A configured client can request access under the server’s policy.

- Ask: What changes for the model when the tool moves behind MCP?
- Expected: Nothing. It still reads a name, a description and the arguments, and still writes a request. What changes is who can use the tool: any agent, with no new code.

**Point here:** MCP, the Model Context Protocol, is a shared standard for offering tools to agents. A server is about as short as the tool itself.

**Common misconception:** That MCP makes a tool safe. It only publishes it. Which requests run, and which wait for a person, is still decided in the agent’s loop.

**Source:** Model Context Protocol: modelcontextprotocol.io. Python SDK: pip install mcp.

## further: Further reading (optional)

**Build 1:** Five things to read next.

- Ask: Which one would you read first?
- Expected: Building effective agents for anyone building one; the lethal trifecta for anyone who lets an agent near private data.

**Point here:** Where to go next.

## app-documents: Invoices at scale: mostly a workflow (optional)

**Build 1:** Our agent sent every invoice to the model. At scale, plain code can do most of these steps.

- Ask: Which of these steps needs a model to decide anything?
- Expected: Only the third. The others are the same every time: read, look up, compare. That is a workflow.

**Build 2:** Rules pass the invoices that match. The rest need judgement: the model’s first, then a person’s.

- Ask: What would it cost to send every invoice through the model?
- Expected: Model time on every invoice, and a small chance of a slip on each one. Rules are cheaper and do not slip. The model earns its cost on the exceptions.

**Point here:** Most invoice processing is a fixed workflow. A model is needed only for the invoices that do not match. On the stakes map at the end of Part 3: “Agent acts, a person approves” (rules can check the match, but money moves, so a person approves the payment).

**Common misconception:** That “AI invoice processing” means an agent reads every invoice and decides. Usually plain rules do the matching, and the model reads only what the rules cannot settle.

**Transition:** Next in the appendix: an IT incident at night.

**Source:** The steps are a design for this talk; they describe no deployed system. The count is from the invoices folder of notebook 3.2. Illustration: generated.

## app-incident: IT incidents: one approval, before the rollback (optional)

**Build 1:** Errors jump. The agent reads the alert, the logs and the metrics, and finds the deploy behind them.

- Ask: At 2 a.m., would you let it roll back on its own?
- Expected: Most say no: a wrong rollback is a second outage. Waking someone to approve one prepared step is the usual compromise.

**Build 2:** A rollback changes production, so the engineer on call approves it. The metrics show if it worked.

- Ask: What makes that approval quick?
- Expected: The agent has done the reading: the jump in errors, the deploy behind it, and the exact command. The person only judges.

**Point here:** An incident agent does the reading and leaves one decision for a person: the rollback. On the stakes map at the end of Part 3: “Agent acts, a person approves” (metrics show whether a fix worked; a wrong rollback is an outage).

**Common misconception:** That the risky part is the diagnosis. Reading logs is harmless. The rollback changes production, so that is where the approval goes.

**Transition:** Next in the appendix: a job done in a browser.

**Source:** The steps are a design for this talk; they describe no deployed system. Illustration: generated.

## app-browser: Web forms: it stops before it pays (optional)

**Build 1:** A browser agent uses a website the way you do: it reads the screen, clicks and types.

- Ask: Where must it stop and ask you?
- Expected: Before paying and submitting. Both are final and in your name; everything before them can be redone.

**Build 2:** On this public test the best model now scores above people. It still stops before it pays.

- Ask: If the best models now beat people on this test, why still confirm?
- Expected: The test averages over tidy tasks. The best single model scores 85.96% on OSWorld-Verified, above the 72.36% people scored in the original study (where the best model then scored 12.24%; an agent framework now scores 90.19%). Real portals have timeouts and unusual forms, and one wrong submission is yours to fix.

**Point here:** A browser agent can fill any web form a person can, so the final, paying click stays with a person. On the stakes map at the end of Part 3: “Agent acts, a person approves” (the form can be read before it is submitted; a submission is final).

**Common misconception:** That beating the people’s score makes it safe to let it submit. The score is an average; your portal has timeouts, odd forms and a fee you cannot get back.

**Transition:** Next in the appendix: two jobs from science.

**Source:** The steps are a design for this talk; they describe no deployed system. OSWorld: Xie et al. (2024), and the OSWorld-Verified leaderboard (Aug 2026). Illustration: generated.

## app-coscientist: Google’s AI co-scientist: agents propose, a lab tests (optional)

**Build 1:** Several agents share one research goal. They generate ideas, argue about them and rank them.

- Ask: How would you check whether a new hypothesis is any good?
- Expected: Only an experiment can tell. Until then an idea costs nothing, which is why the agents can afford to generate many.

**Build 2:** The scientists see only the top ideas. Only a lab experiment can tell which one is right.

- Ask: Where are the checks in this loop?
- Expected: Twice: the agents’ own debate and ranking, which cost little and can be wrong; then the scientists’ lab experiments, which are slower and test the idea directly.

**Point here:** Agents can generate and filter ideas cheaply; checking them still takes a scientist and a lab.

**Common misconception:** That the co-scientist discovered something unknown. It reached, on its own, a result a team at Imperial College London had found but not yet published; the experiments were theirs.

**Transition:** What if the agent could run the experiment too?

**Source:** Google Research blog, 19 Feb 2025 (built on Gemini 2.0); the two days are from Google’s paper, arXiv 2502.18864. The steps are simplified; it also searches the literature. Illustration: generated.

## app-lab: A lab robot: the model writes the experiment (optional)

**Build 1:** The model gets a chemistry goal and the robot’s manual. It plans the reaction and writes the code.

- Ask: What would worry you about letting a model drive lab equipment?
- Expected: Safety and cost: wrong reagents, wasted materials, a damaged instrument. The robot does exactly what the code says.

**Build 2:** A chemist approves before any reagents are used. Instruments then measure the result.

- Ask: Why put the approval there, and not at the end?
- Expected: Measuring is cheap and automatic; spending reagents is not. Approve before the costly step, then let the instruments check the result.

**Point here:** When instruments measure every result, an agent can run the experiment; a person approves before materials are spent.

**Common misconception:** That these systems replace the lab team. FutureHouse’s Robin proposed ripasudil as a drug candidate for dry age-related macular degeneration, a common cause of lost sight in old age; people ran the cell experiments.

**Transition:** Back to the main route.

**Source:** Coscientist: Boiko, MacKnight, Kline and Gomes, Nature, 20 Dec 2023. Robin: FutureHouse, 20 May 2025. The approval step is our addition. Illustration: generated.
