"""Build notebook/agents.ipynb from notebook/agents.py (cells marked with "# %%"), and optionally run it.

    python3 scripts/build_notebook.py            build only
    RECORD_DIR=data/traces ~/base/bin/python scripts/build_notebook.py --run
                                                 build, run every cell, keep the outputs, and write the traces
                                                 the slides use to data/traces/ (scripts/serve_gemma.sh serves the model)
    ~/base/bin/python scripts/build_notebook.py --keep-outputs
                                                 rebuild the code, keep the saved outputs (for a change that does
                                                 not alter what any cell prints)

The published notebook is kept short for a live demo. Two things in the source are for the author only and are taken
out of the cells after they have run: calls to record(...), which save a run for the slides, and lines that end in
"# (recording)". Cells that start with "#@title" are folded away in Colab (a form cell).
"""
import ast, os, re, sys
from pathlib import Path
import nbformat

ROOT = Path(__file__).resolve().parents[1]
SRC, OUT = ROOT / 'notebook' / 'agents.py', ROOT / 'notebook' / 'agents.ipynb'
COLAB = 'https://colab.research.google.com/github/nipunbatra/ai-agents/blob/main/notebook/agents.ipynb'

cells = []
for block in re.split(r'^# %%', SRC.read_text(), flags=re.M)[1:]:
    head, _, body = block.partition('\n')
    if head.strip().startswith('[markdown]'):
        text = '\n'.join(re.sub(r'^# ?', '', line) for line in body.strip('\n').split('\n'))
        cell = nbformat.v4.new_markdown_cell(text)
        anchor = re.search(r'<a id="([\w-]+)"', text)
        if anchor:                                   # Colab's #scrollTo= finds a cell by its id
            cell.id = anchor.group(1)
        cells.append(cell)
    else:
        cell = nbformat.v4.new_code_cell(body.strip('\n'))
        if cell.source.startswith('#@title'):
            cell.metadata['cellView'] = 'form'
        cells.append(cell)
badge = f'[![Open In Colab](https://colab.research.google.com/assets/colab-badge.svg)]({COLAB})'
cells[0].source = cells[0].source.replace('\n', f'\n\n{badge}\n', 1)
nb = nbformat.v4.new_notebook(cells=cells, metadata={
    'kernelspec': {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'},
    'language_info': {'name': 'python'}, 'colab': {'provenance': []}})

if '--run' in sys.argv:
    from nbclient import NotebookClient
    if os.environ.get('RECORD_DIR'):
        os.environ['RECORD_DIR'] = str((ROOT / os.environ['RECORD_DIR']).resolve())
    os.environ.pop('GOOGLE_API_KEY', None)          # use GEMINI_API_KEY, as a reader would
    NotebookClient(nb, timeout=900, kernel_name='python3', resources={'metadata': {'path': str(ROOT / 'notebook')}}).execute()


def published(source):
    """A code cell as readers see it: without the author's record(...) calls and "# (recording)" lines."""
    lines, drop = source.split('\n'), set()
    for node in ast.parse(source).body:
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Call) and getattr(node.value.func, 'id', '') == 'record':
            drop.update(range(node.lineno - 1, node.end_lineno))
    keep = [l for i, l in enumerate(lines) if i not in drop and not l.rstrip().endswith('# (recording)')]
    return '\n'.join(keep).strip('\n')


for cell in nb.cells:
    if cell.cell_type == 'code':
        cell.source = published(cell.source)
if '--keep-outputs' in sys.argv:                     # a source-only change: keep the outputs of the last run
    before = nbformat.read(OUT, as_version=4).cells
    assert [c.cell_type for c in before] == [c.cell_type for c in nb.cells], 'cells were added or removed: use --run'
    for old, new in zip(before, nb.cells):
        if new.cell_type == 'code':
            new.outputs, new.execution_count = old.outputs, old.execution_count
nbformat.write(nb, OUT)
print(OUT, len(cells), 'cells', '(run)' if '--run' in sys.argv else '')
