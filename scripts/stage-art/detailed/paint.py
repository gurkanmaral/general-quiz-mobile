"""Turns the detailed drawings into pictures and layers for the app.

python3 -B paint.py   opens a hidden Chrome, writes assets/stage/*.webp, stageImages.ts and detailed.json here.
Then run ../motion.py, which puts everything into the app.
"""
import base64,http.server,importlib,json,re,shutil,subprocess,sys,tempfile
from pathlib import Path
import anim
HERE=Path(__file__).resolve().parent; APP=HERE.parents[2]; OUT=APP/'assets/stage'
MODULES={'abba':'abba','didgeridoo':'didge','balloon':'dictator','rain':'rain','memed':'memed','mercury':'mercury','crusoe':'crusoe','violin':'violin','moonshot':'moon','carroll':'carroll','trench':'trench','castle':'castle','troy':'troy','wilhelm':'wilhelm','capitals':'capitals','emoji':'emoji','anthem':'anthem','leave':'leave','mehter':'mehter','bones':'bones'}
def data():
    art={}
    for name,mod in MODULES.items():
        m=importlib.import_module(mod).META; c=m.get('ctl'); lo,hi=(m['lo'],m['hi']) if 'lo' in m else (c[2],c[3]) if c[0]=='slide' else (0,len(c[1])-1)
        art[name]=dict(body=m['body'],js=m['js'],lo=lo,hi=hi,bg=m['bg'])
    return dict(art=art,nobox=sorted(anim.NOBOX))
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a): pass
    def say(self,b,t='text/plain'): self.send_response(200); self.send_header('Content-Type',t); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        if self.path=='/': self.say((HERE/'paint.html').read_bytes(),'text/html; charset=utf-8')
        elif self.path=='/data': self.say(json.dumps(data()).encode(),'application/json')
        else: self.send_error(404)
    def do_POST(self):
        d=json.loads(self.rfile.read(int(self.headers['Content-Length']))); self.say(b'ok'); self.server.result=d
def main():
    srv=http.server.HTTPServer(('127.0.0.1',0),H); srv.result=None; prof=tempfile.mkdtemp()
    p=subprocess.Popen(['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','--headless=new','--no-first-run',f'--user-data-dir={prof}','--remote-debugging-port=0',f'http://127.0.0.1:{srv.server_port}/'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    srv.timeout=100
    try:
        for _ in range(5):
            srv.handle_request()
            if srv.result: break
    finally: p.terminate(); p.wait(); shutil.rmtree(prof,ignore_errors=True)
    r=srv.result
    if not r or 'error' in r: sys.exit(str(r and r['error']))
    for f in OUT.glob('*.webp'): f.unlink()
    size={}
    for n,b in r['images'].items(): raw=base64.b64decode(b); (OUT/f'{n}.webp').write_bytes(raw); k=n.rsplit('-',1)[0]; size[k]=size.get(k,0)+len(raw)
    (HERE/'detailed.json').write_text(json.dumps(r['out'],ensure_ascii=False))
    ts="// Written by scripts/stage-art/detailed/paint.py.\n/** The painted layers of the detailed scenes, by the name stageArt.json gives them. */\nexport const STAGE_IMAGES: Readonly<Record<string, number>> = {\n"+''.join(f"  '{n}': require('@/../assets/stage/{n}.webp'),\n" for n in sorted(r['images'],key=lambda n:(n.rsplit('-',1)[0],int(n.rsplit('-',1)[1]))))+'};\n'
    (APP/'src/components/reveal/stageImages.ts').write_text(ts)
    print('\n'.join(r['log'])); print({k:f'{v//1024}KB' for k,v in size.items()},'total',sum(size.values())//1024,'KB',len(r['images']),'images')
if __name__=='__main__': main()
