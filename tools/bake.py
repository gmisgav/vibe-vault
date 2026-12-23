# paints every card and pack once: python3 tools/bake.py, from the repo root  (run again after changing art or data)
import http.server,threading,base64,os
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def __init__(s,*a): super().__init__(*a,directory='.')
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Q); threading.Thread(target=srv.serve_forever,daemon=True).start(); os.makedirs('pre',exist_ok=True)
def save(n,u): open(f'pre/{n}.webp','wb').write(base64.b64decode(u.split(',')[1]))
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']); g=b.new_page(); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_timeout(1500); g.evaluate('loadDraw()')
    save('foil-normal',g.evaluate("foilMaps().toDataURL('image/webp',1)")); save('back',g.evaluate("drawBack(480).toDataURL('image/webp',.86)"))
    for k,u in g.evaluate("CARDS.map(k=>[k.id,drawSlab(k,480).toDataURL('image/webp',.8)])"): save(k,u)
    for k,u in g.evaluate("PACKS.map(p=>{const s=drawPack(p),c=cv(720,1134),x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(s,0,0,720,1134);return [p.id,c.toDataURL('image/webp',.86)]})"): save('p-'+k,u)
    g.reload(); g.wait_for_timeout(2500)
    for k,u in g.evaluate("(async()=>{const o=[];await Stage.thumbs(PACKS,(p,u)=>o.push([p.id,u]));return o})()"): save('t-'+k,u)
    b.close()
