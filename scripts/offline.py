"""Bundle the talk for local presentation without a server or network."""
import base64, json, mimetypes, posixpath, re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root/'exports'
out.mkdir(parents=True,exist_ok=True)
def uri(path):
    mime=mimetypes.guess_type(path.name)[0] or 'application/octet-stream'
    return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()

def safe(obj):
    return json.dumps(obj,ensure_ascii=False).replace('<',r'\u003c')

html=(root/'index.html').read_text()
def style(match):
    f=root/match[1]
    s=f.read_text()
    if 'katex' in f.name:
        s=re.sub(r'url\(([^)]+\.woff2)\) format\("woff2"\)[^}]*',lambda m:'url('+uri(f.parent/m[1])+') format("woff2")',s)
    return '<style>'+s+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',style,html)
html=html.replace('src="shared/katex/katex.min.js"','src="'+uri(root/'shared/katex/katex.min.js')+'"')
assets={str(p.relative_to(root)):uri(p) for folder in ['figures','exports/clips'] for p in (root/folder).glob('*') if p.suffix in ('.png','.jpg','.gif')}
# Keep the two opening videos portable without bundling duplicate MP4s of the GIF demos.
for clip in json.loads((root/'data/pelicans.json').read_text())['clips']:
    p=root/'exports/clips'/(clip['file']+'.mp4')
    assets[str(p.relative_to(root))]=uri(p)
records={str(p.relative_to(root/'data').with_suffix('')):json.loads(p.read_text()) for p in (root/'data').rglob('*.json')}
modules={}
for file in [*root.glob('*.js'),*(root/'parts').glob('*.js'),*(root/'shared').glob('*.js')]:
    name=str(file.relative_to(root))
    s=file.read_text()
    def resolve(m):
        return m[1]+"'talk/"+posixpath.normpath(posixpath.join(posixpath.dirname(name),m[2]))+"'"
    s=re.sub(r"(from\s*|import\()'([.][^']+\.js)'",resolve,s)
    s=s.replace('import(`./parts/','import(`talk/parts/').replace('import(moduleURL.href)',"import('talk/content.js')")
    if name=='kit.js':
        s=re.sub(r'export async function data\(name\)\{.*?\n\}',"export async function data(name){return structuredClone(window.records[name])}",s,flags=re.S)
        s=s.replace('src="figures/${name}"','src="${assets["figures/"+name]}"')
    if name=='widgets.js':
        s=s.replace('href="figures/${name}.${ext}"','href="${assets["figures/"+name+"."+ext]}"')
    if name=='studio.js':
        s=s.replace('src="exports/clips/${k}.png"', 'src="${assets["exports/clips/"+k+".png"]}"')
        s=s.replace("pic.src=base+(animate?'.gif?replay='+Date.now():'.png');", """if(pic.dataset.oldUrl)URL.revokeObjectURL(pic.dataset.oldUrl);
  if(animate){
   const bytes=Uint8Array.from(atob(assets[base+'.gif'].split(',')[1]),c=>c.charCodeAt(0));
   pic.src=pic.dataset.oldUrl=URL.createObjectURL(new Blob([bytes],{type:'image/gif'}));
  }else pic.src=assets[base+'.png'];""")
        s=s.replace("film.querySelector('a').href=base+'.gif';","film.querySelector('a').href=assets[base+'.gif'];film.querySelector('a').download=k+'.gif';film.querySelector('a').textContent='Save GIF';")
    if name=='parts/02-engine.js':
        s=s.replace("new URL('../round.html',import.meta.url).href","''").replace("q('.nt').href=`${ROUND}?r=${r}`","q('.nt').hidden=true;q('.nt').style.display='none'")
    if name=='shared/deck.js':
        s=s.replace("window.deckReady=true;", """window.deckReady=true;
if(!reading){
 const tools=document.querySelector('.controls');
 const demo=document.createElement('button');
 demo.textContent='Demos';
 demo.onclick=()=>{const a=['compare','invoice-demo','deny'].filter(x=>slides.some(s=>s.id===x));goTo(a[(a.indexOf(slides[current].id)+1)%a.length]);};
 tools.insertBefore(demo,document.querySelector('#read-link'));
}""")
    modules['talk/'+name]=s

bootstrap="""<script>
window.assets="""+safe(assets)+""";
window.records="""+safe(records)+""";
const sources="""+safe(modules)+""";
const imports=Object.fromEntries(Object.entries(sources).map(([key,src])=>[key,URL.createObjectURL(new Blob([src],{type:'text/javascript'}))]));
const map=document.createElement('script');map.type='importmap';map.textContent=JSON.stringify({imports});document.head.append(map);
</script><script type="module">import 'talk/shared/deck.js'</script>"""
html=html.replace('<script type="module" src="shared/deck.js"></script>',bootstrap)
(out/'ai-agents.html').write_text(html)
print('Portable presentation',len(html),'chars')
