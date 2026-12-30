"""Turns the detailed drawings into pictures and layers for the app.

python3 -B paint.py   opens a hidden Chrome, writes assets/stage/*.webp, stageImages.ts and detailed.json here.
Then run ../motion.py, which puts everything into the app.
"""
import base64,http.server,json,time,re,shutil,subprocess,sys,tempfile
from pathlib import Path
import anim
HERE=Path(__file__).resolve().parent; APP=HERE.parents[2]; OUT=APP/'assets/stage'
BG={'abba': '#260b56', 'didgeridoo': '#c04c26', 'balloon': '#3a3d42', 'rain': '#6fb8ec', 'memed': '#f2744a', 'mercury': '#5a3622', 'crusoe': '#8fd8f4', 'violin': '#3a2016', 'moonshot': '#0b1236', 'carroll': '#c98a4a', 'trench': '#0b2f66', 'castle': '#1d2a55', 'troy': '#7a5434', 'wilhelm': '#24120a', 'capitals': '#1f8cc4', 'emoji': '#5a2f8a', 'anthem': '#1f4a94', 'leave': '#a88aa8', 'mehter': '#5e0a1c', 'bones': '#0f3444', 'flamingo': '#d98a86', 'dracula': '#16203f', 'monalisa': '#5a0f10', 'theremin': '#2a1408', 'uyuni': '#2456a8', 'jellyfish': '#0b4f74', 'lighthouse': '#2a6cb0', 'emu': '#d79a35'}
def data():
    import scenes
    states=json.loads(subprocess.run(['node','--no-warnings',str(HERE/'states.mjs')],capture_output=True,text=True,check=True).stdout)
    pics={f.stem:base64.b64encode(f.read_bytes()).decode() for f in (HERE/'img').glob('*.webp')}
    return dict(art={n:dict(body=b,states=states[n],bg=BG[n]) for n,b in scenes.A.items()},nobox=sorted(anim.NOBOX),pics=pics)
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
    srv.timeout=5; end=time.time()+240
    try:
        while not srv.result and time.time()<end and p.poll() is None: srv.handle_request()
    finally: p.terminate(); p.wait(); shutil.rmtree(prof,ignore_errors=True)
    r=srv.result
    if not r or 'error' in r: sys.exit(r['error'] if r else f'no answer from Chrome (exit {p.returncode})')
    for f in OUT.glob('*.webp'): f.unlink()
    size={}
    for n,b in r['images'].items(): raw=base64.b64decode(b); (OUT/f'{n}.webp').write_bytes(raw); k=n.rsplit('-',1)[0]; size[k]=size.get(k,0)+len(raw)
    (HERE/'detailed.json').write_text(json.dumps(r['out'],ensure_ascii=False))
    ts="// Written by scripts/stage-art/detailed/paint.py.\n/** The painted layers of the detailed scenes, by the name stageArt.json gives them. */\nexport const STAGE_IMAGES: Readonly<Record<string, number>> = {\n"+''.join(f"  '{n}': require('@/../assets/stage/{n}.webp'),\n" for n in sorted(r['images'],key=lambda n:(n.rsplit('-',1)[0],int(n.rsplit('-',1)[1]))))+'};\n'
    (APP/'src/components/reveal/stageImages.ts').write_text(ts)
    print('\n'.join(r['log'])); print({k:f'{v//1024}KB' for k,v in size.items()},'total',sum(size.values())//1024,'KB',len(r['images']),'images')
if __name__=='__main__': main()
