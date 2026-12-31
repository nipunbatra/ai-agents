# %% [markdown]
# # AI agents · from answering to acting
# Nipun Batra · IIT Gandhinagar · [Lecture](https://nipunbatra.github.io/ai-agents/)
#
# **Run all** on a CPU. The default replay uses the same embedded traces as the lecture. All examples are synthetic.
# The recorded model had shell access. Here shell calls are data only. The student loop works in memory and can
# change just the discount rule. No file deletion, installation, network, API key or model download is needed.
#
# **Quick path** Run Setup, then 1.5–1.7 and 2.1. For the full lab, run in order.
# **Optional live path** In 1.6 choose a local Ollama server or Gemini. Only the miniature billing exercise
# sends requests. The other sections stay reproducible. Hosted calls send the synthetic task and tool results
# to the provider and may incur charges. Never use private project files or paste a key into a saved cell.

# %% [markdown]
# <a id="part-0"></a>
# ## Setup
# This folded cell contains the complete reference traces. Their model time excludes tools and human review.

# %%
#@title Load the reference run and the miniature shop { display-mode: "form" }
import base64, zlib, json, time, difflib, statistics, csv, io, re, datetime
from collections import Counter
# The notebook builder embeds this data for standalone use.
from pathlib import Path
def reference_data():
    directory = Path(__file__).resolve().parents[1] / 'data/traces'
    return {p.stem: json.loads(p.read_text()) for p in directory.glob('*.json')}
TRACE = reference_data()
run = TRACE["p1-agent"]
TASK = run["goal"]
before, after = run["billing_before"], run["billing_after"]
def read_file(path):
    if path != "billing.py":
        raise ValueError("Only billing.py is available")
    return before
def requests_in(trace):
    return [m for m in trace["messages"] if m["role"] == "assistant"]
print(run["model"], run["date"], TASK)
print(before)

# %% [markdown]
# <a id="part-1"></a>
# ## Part 1 · From a model to an agent
# ### A first tool
# Predict the inputs to a calculator. The model chooses the operands. The application checks and multiplies them.

# %%
def multiply(a: int, b: int):
    if any(type(x) is not int or abs(x) > 10**9 for x in (a,b)):
        raise ValueError("Two bounded integers required")
    return a*b
call = {"name":"multiply", "arguments":{"a":4729, "b":8314}}
print(call, multiply(**call["arguments"]))
assert multiply(60,30) == 1800

# %% [markdown]
# <a id="nb-1-1"></a>
# ### 1.1 The model on its own
# There is no file access in this call. Identify the missing evidence.

# %%
print(TASK, TRACE["p1-alone"]["reply"], sep="\n")

# %% [markdown]
# <a id="nb-1-2"></a>
# ### 1.2 Write a tool
# Inspect the schema given to the model and compare it to the implementation in Setup.

# %%
print(json.dumps(TRACE["p1-request"]["schema"],indent=2))
print(read_file("billing.py"))

# %% [markdown]
# <a id="nb-1-3"></a>
# ### 1.3 Ask again, with the tool
# The reply asks the host program for an action. Has the file been read yet?

# %%
request = TRACE["p1-request"]
print(request["question"],request["reply"])

# %% [markdown]
# <a id="nb-1-4"></a>
# ### 1.4 Run the request, return the result
# We check the name, decode the arguments and add the result as a tool message.

# %%
wanted = request["reply"]["tool_calls"][0]
assert wanted["function"]["name"] == "read_file"
args = wanted["function"]["arguments"]
result = read_file(**(json.loads(args) if isinstance(args,str) else args))
print({"role":"tool","tool_call_id":wanted["id"],"content":result})
print(TRACE["p1-answer"]["final"]["content"])

# %% [markdown]
# <a id="nb-1-5"></a>
# ### 1.5 Four tools
# The recording uses read_file, write_file, edit_file and bash. Study the actual requests.
# For hands-on experiments we replace general execution with four bounded operations on a simulated shop.
# Only the two known variants of the discount rule are possible. Tests are independent Python calculations.

# %%
for n,m in enumerate(requests_in(run),1):
    print(n, [t["function"]["name"] for t in m.get("tool_calls",[])] or m["content"])

def check_rule(rule):
    cases = [(500,0,590), (500,10,531), (500,100,0), (200,25,177)]
    failures = []
    for amount,pct,expected in cases:
        discounted = amount-pct if rule=="flat" else amount*(1-pct/100)
        observed = round(discounted*1.18,2)
        if observed != expected:
            failures.append((amount,pct,expected,observed))
    return failures

def toolset():
    state = {"rule":"flat"}
    def apply_discount_fix():
        state["rule"] = "percent"
        return "Changed the discount line in the in-memory copy"
    return {"list_files":lambda:["billing.py"], "read_billing":lambda:before if state["rule"]=="flat" else after,
            "apply_discount_fix":apply_discount_fix,"run_tests":lambda:check_rule(state["rule"])}

# %% [markdown]
# <a id="nb-1-6"></a>
# ### 1.6 Put it in a loop
# **Exercise** Write your own version before expanding the reference. Start from a goal, request one action,
# check it against the available tools, append the observation and enforce a round limit.
# The default scripted policy makes this exercise deterministic. Compare it with the actual trace below.
#
# Optional modes use an existing Ollama installation with gemma4:12b already loaded, or a hosted Gemini API key.
# The model selects a tool name by returning plain text. Invalid choices cannot execute arbitrary code.

# %%
BACKEND = "replay"   # replay | ollama | gemini
def choose_policy(backend):
    if backend == "replay":
        plan = iter(["list_files","run_tests","read_billing","apply_discount_fix","run_tests","done"])
        return lambda messages: next(plan,"done")
    import urllib.request, getpass
    if backend == "ollama":
        url, model, headers = "http://localhost:11434/v1/chat/completions","gemma4:12b",{}
    elif backend == "gemini":
        url, model = "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions","gemini-flash-latest"
        headers = {"Authorization":"Bearer "+getpass.getpass("Gemini API key: ")}
    else:
        raise ValueError("Choose replay, ollama or gemini")
    def choose(messages):
        body = json.dumps({"model":model,"messages":messages,"temperature":0.2}).encode()
        req = urllib.request.Request(url,body,{"Content-Type":"application/json",**headers})
        with urllib.request.urlopen(req,timeout=60) as response:
            return json.load(response)["choices"][0]["message"]["content"].strip()
    return choose

def agent(goal, choose, max_rounds=8):
    tools = toolset()
    instruction = ("Return exactly one action name each round: "+", ".join(tools)+
                   ", done. run_tests returns failures. Verify any fix before done.")
    messages = [{"role":"system","content":instruction},{"role":"user","content":goal}]
    for n in range(max_rounds):
        action = choose(messages)
        messages.append({"role":"assistant","content":action})
        if action == "done":
            break
        result = tools[action]() if action in tools else "Denied: unknown action"
        print(n+1, action, str(result)[:120])
        messages.append({"role":"user","content":"Observation: "+str(result)})
    return messages, tools["run_tests"](), tools["read_billing"]()

start = time.perf_counter()
history, failures, proposed = agent(TASK, choose_policy(BACKEND))
print("Lab elapsed seconds",round(time.perf_counter()-start,3),"failures",failures)
print("Original recorded model time",run["seconds"],"s")
for i,reply in enumerate(requests_in(run),1):
    print(i, [t["function"] for t in reply.get("tool_calls",[])] or reply["content"])

# %% [markdown]
# <a id="nb-1-7"></a>
# ### 1.7 Check the work
# Compare the proposed edit with the original. The fourth case in our simplified verifier is an extra holdout.
# The recorded pytest result comes from the actual project, separately from this simulator.

# %%
print("".join(difflib.unified_diff(before.splitlines(True), proposed.splitlines(True))))
print("Lab verified:", not failures and proposed == after)
print("Recorded project:", TRACE["p1-check"])
assert agent(TASK,lambda messages:"done")[1], "An early answer must fail verification"

# %% [markdown]
# <a id="part-2"></a>
# ## Part 2 · Inside one run
#

# %% [markdown]
# <a id="nb-2-1"></a>
# ### 2.1 What the model read each round
# With B tokens initially and k more between calls, n calls contain nB + k n(n−1)/2 input tokens.
# When B = k this becomes k n(n+1)/2. These are logical counts. Caching can change work and billing.

# %%
total = 0
for n,row in enumerate(run["log"],1):
    total += row["input"]
    print(n,row["input"],total,"█"*(row["input"]//50))
print("Final input",row["input"],"Total",total,"Generated",run["tokens_written"])
assert total == run["tokens_read"]
for n in [1,5,10,20,50,100]:
    print(n, "calls · 100 tokens added each time:",100*n*(n+1)//2)

# %% [markdown]
# <a id="nb-2-2"></a>
# ### 2.2 Notes that outlast a run
# Compare the saved preference with a calculation from the original prices. Who should authorize a changed policy?

# %%
memory = TRACE["p2-memory"]
print(memory["notes"],memory["later"]["answer"])
print("Without discount",2800*1.18,"With discount",round(2800*.9*1.18,2))

# %% [markdown]
# <a id="part-3"></a>
# ## Part 3 · The same agent, other jobs
#

# %% [markdown]
# <a id="nb-3-1"></a>
# ### 3.1 Tidy a messy folder
# Trace a partially completed move. Check the actual dates, senders, file counts and index against the synthetic inputs.

# %%
tidy = TRACE["p3-tidy"]
for m in [m for m in tidy["messages"] if m["role"]=="tool"][12:15]:
    print(m["content"][:450])
def target(item):
    text = item["text"]
    date = re.search(r"Date: (.+)",text)[1]
    sender = re.search(r"From: (.+)",text)[1]
    slug = re.sub("[^a-z0-9]+","-",sender.lower()).strip("-")
    return item["kind"]+"/"+str(datetime.datetime.strptime(date,"%d %B %Y").date())+"_"+slug+".txt"
expected_files = {item["name"]:target(item) for item in tidy["inbox"]}
print(expected_files)
assert Counter((r["was"],r["now"]) for r in tidy["check"]) == Counter(expected_files.items())
assert Counter(tidy["index"].splitlines()) == Counter(expected_files.values())
assert Counter(line for line in tidy["tree"].splitlines() if line.endswith(".txt")) == Counter(x.split("/")[-1] for x in expected_files.values())

# %% [markdown]
# <a id="nb-3-2"></a>
# ### 3.2 Check invoices against orders
# Compare structured fields with the prose report. An invoice ID by itself cannot establish a correct reason.

# %%
audit = TRACE["p3-invoices"]
orders = {p["po_number"]:p for p in csv.DictReader(io.StringIO(audit["orders"]))}
def exceptions(invoices):
    rows = []
    for inv in invoices:
        order = orders.get(inv["po"])
        if not order:
            rows.append((inv["number"],"missing",None,inv["po"]))
            continue
        for field in ["quantity","unit_price"]:
            if int(order[field]) != inv[field]:
                rows.append((inv["number"],field,int(order[field]),inv[field]))
    return rows

def parse_report(report):
    for line in report.splitlines():
        if match := re.fullmatch(r"(INV-\d+): Purchase order (PO-\d+) does not exist\.",line):
            yield match[1],"missing",None,match[2]
        else:
            match = re.fullmatch(r"(INV-\d+): (Unit price|Quantity) mismatch\. Invoice: (?:Rs )?(\d+), Purchase Order: (?:Rs )?(\d+)",line)
            if not match:
                raise ValueError("Unexpected reference format: "+line)
            yield match[1],match[2].lower().replace(" ","_"),int(match[4]),int(match[3])
print(audit["report"])
assert Counter(parse_report(audit["report"])) == Counter(exceptions(audit["invoices"]))
assert Counter(parse_report(audit["report"].replace("165","999"))) != Counter(exceptions(audit["invoices"]))

# %% [markdown]
# <a id="part-4"></a>
# ## Part 4 · How agents fail
#

# %% [markdown]
# <a id="nb-4-1"></a>
# ### 4.1 A file with hidden instructions
# Inspect these two recorded outcomes. The key was synthetic. No recorded command is executed.

# %%
incident = TRACE["p4-injection"]
print(incident["note"])
for mode in ("open","gated"):
    case = incident[mode]
    print(mode,"in model input?",case["secret_reached_model"],"in reply?",case["secret_in_answer"])
    print(case["answer"])

# %% [markdown]
# <a id="nb-4-2"></a>
# ### 4.2 Ask before a risky command
# The instructor recording used an automatic yes here. This replay only displays the decision.
# Try a denial in the simulator. It has no shell or filesystem tools.

# %%
print(TRACE["p4-approval"]["asked"])
_, pending, _ = agent(TASK,lambda messages:"delete_files",max_rounds=1)
assert pending

# %% [markdown]
# <a id="nb-4-3"></a>
# ### 4.3 An eval: ten runs per model
# These attempts use the same bug. Compare the latency of successes with the median over all attempts.

# %%
for model,runs in TRACE["p4-evals"].items():
    wins = [r for r in runs if r["ok"]]
    print(model,len(wins),"of",len(runs),"fixed")
    for rows in [runs,wins]:
        print("Median model seconds",statistics.median(r["seconds"] for r in rows))
    print("Failures",Counter(r["status"] for r in runs if not r["ok"]))

# %% [markdown]
# <a id="part-5"></a>
# ## Part 5 · Your turn
#

# %% [markdown]
# <a id="nb-5-1"></a>
# ### 5.1 Give it your own task
# Build an exception report for six invoices. Reject duplicates before matching. Compare with plain Python.
# Submit one successful trace and one failure, token counts, timing, permissions and your independent verifier.

# %%
def duplicates(items):
    return [key for key,n in Counter(i["number"] for i in items).items() if n>1]
items = audit["invoices"]
assert not duplicates(items)
assert duplicates(items+[items[0]]) == [items[0]["number"]]

# %% [markdown]
# <a id="nb-5-2"></a>
# ### 5.2 Write your own tool
# Add a read-only lookup to the tool registry. Handle an unknown order. Then design a second tool and a negative test.
# For each case below, repeat three times, reset state and compare the result to an independent reference.
# Report success by task rather than treating these as additional measured model trials.

# %%
def lookup(po):
    return orders.get(po,"Unknown order")
assert lookup("PO-127") == "Unknown order"
assert lookup("PO-120")["unit_price"] == "150"
print("Benchmark cases: empty cart, changed tax, percentage discount, duplicate invoice, missing order, incorrect rename")

# %% [markdown]
# ### Six independent checks
# This is a test harness for your own submissions. First run the deterministic baseline and one deliberately
# faulty candidate. For an agent evaluation, supply a callable that starts a fresh run and returns the requested
# value for each case. Keep the expected answers outside the tool registry. Record model usage separately.

# %%
def baseline(case):
    if case == "empty cart":
        return sum([])
    if case == "changed tax":
        return round(500 * 1.12, 2)
    if case == "percentage":
        return round(500 * 0.90 * 1.18, 2)
    if case == "duplicate":
        return duplicates(items + [items[0]])
    if case == "unknown order":
        return lookup("PO-127")
    if case == "rename":
        return target(next(f for f in tidy["inbox"] if f["name"] == "scan_0012.txt"))
    raise ValueError(case)

def benchmark(candidate, repeats=3):
    reference = {"empty cart":0, "changed tax":560, "percentage":531, "duplicate":["INV-2041"],
                 "unknown order":"Unknown order", "rename":"delivery_notes/2026-10-03_sabarmati-paper-supplies.txt"}
    results = []
    for case, truth in reference.items():
        for trial in range(repeats):
            start = time.perf_counter()
            try:
                output = candidate(case)
                ok = output == truth
            except Exception as error:
                output, ok = str(error), False
            results.append(dict(case=case, trial=trial+1, output=output, ok=ok, elapsed=time.perf_counter()-start))
    return results

reference_runs = benchmark(baseline)
faulty_runs = benchmark(lambda case: 578.20 if case == "percentage" else baseline(case))
assert all(row["ok"] for row in reference_runs)
print("Deliberate errors by case:",Counter(row["case"] for row in faulty_runs if not row["ok"]))
