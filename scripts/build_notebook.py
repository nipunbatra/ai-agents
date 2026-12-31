"""Build the CPU lab with an embedded, versioned copy of the slide evidence."""
import base64, contextlib, io, json, re, sys, zlib
from pathlib import Path
import nbformat as nb

root = Path(__file__).resolve().parents[1]
traces = {p.stem: json.loads(p.read_text()) for p in sorted((root/'data/traces').glob('*.json'))}
blob = base64.b64encode(zlib.compress(json.dumps(traces).encode(),9)).decode()
source = (root/'notebook/agents.py').read_text()
source, replacements = re.subn(r'^def reference_data.*?^TRACE = reference_data\(\)',
    f'TRACE = json.loads(zlib.decompress(base64.b64decode("{blob}")))',source,flags=re.M|re.S)
assert replacements == 1
cells, env = [], {}
for i,block in enumerate(re.split(r'^# %%',source,flags=re.M)[1:]):
    head,_,body = block.partition('\n')
    if 'markdown' in head:
        text = re.sub(r'^# ?', '',body.strip(),flags=re.M)
        cell = nb.v4.new_markdown_cell(text)
    else:
        cell = nb.v4.new_code_cell(body.strip())
        if body.startswith('#@title'):
            cell.metadata['cellView']='form'
        if '--run' in sys.argv:
            with contextlib.redirect_stdout(out:=io.StringIO()):
                exec(compile(cell.source,f'cell-{i}','exec'),env)
            cell.execution_count = 1+sum(c.cell_type=='code' for c in cells)
            if out.getvalue():
                cell.outputs=[nb.v4.new_output('stream',name='stdout',text=out.getvalue())]
    anchor = re.search(r'<a id="([\w-]+)"',cell.source)
    cell.id = anchor[1] if anchor else f'agents-{i}'
    cell.metadata['id']=cell.id
    cells.append(cell)
doc=nb.v4.new_notebook(cells=cells,metadata={'kernelspec':{'name':'python3','display_name':'Python 3','language':'python'}})
nb.validate(doc)
nb.write(doc,root/'notebook/agents.ipynb')
print(len(cells),'cells')
