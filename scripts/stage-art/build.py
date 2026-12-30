# Turns the drawings in art.py / art2.py into stageArt.json for the app.
# python3 -B build.py  -> serves a page on :8096; open it in a browser once, it measures every shape and posts the result back.
import json,re,http.server,sys
import art2
from art import A
from gen_anim import CSS,ANI,ORIG
# words inside drawings become holes that the app fills in the player's language
TX={'abba-name':{},'great-dictator':{'PAT!':'w0'},'driest-hot-desert':{},'wilhelm-scream':{},'three-capitals':{},
 'crusoe-friday':{'Pzt':'w0','Sal':'w1','Çar':'w2','Per':'w3','Cum':'w4'},'stradivari-instrument':{'Ladin':'w0','Akçaağaç':'w1'},
 'emoji-language':{'resim':'t0','karakter':'t1','12 × 12 piksel':'t2'},'babies-more-bones':{'Kafatası, üstten':'w0','Kuyruk sokumu':'w1'}}
out={}
for k,a in A.items():
    b=a['body']
    for tr,h in TX.get(k,{}).items():
        assert f'>{tr}</text>' in b,(k,tr); b=b.replace(f'>{tr}</text>','>{{ '+h+' }}</text>')
    c=a['ctl']; n=(0,len(c[1])-1) if c[0]!='slide' else (c[2],c[3])
    out[k]=dict(body=b,js=a['js'],lo=n[0],hi=n[1],v0=a['v0'],bg=a['bg'],words=list(TX.get(k,{}).values()))
def frames(CSS=CSS):
    kf={}
    for l in CSS.split('@keyframes ')[1:]:
        m=re.match(r'(\w+)\{(.*)\}$',l.strip()); f={}
        for sel,body in re.findall(r'([\w%,.]+)\{([^}]*)\}',m.group(2)):
            d=dict(x.split(':',1) for x in body.split(';') if x)
            for s in sel.split(','): f[{'from':'0%','to':'100%'}.get(s,s)]=d
        kf[m.group(1)]=f
    return kf
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
    def do_GET(self):
        p=self.path.split('?')[0]
        if p=='/data': b=json.dumps(dict(art=out,orig=ORIG,ani=ANI,kf=frames()),ensure_ascii=False).encode(); t='application/json'
        elif p=='/': b=open('compile.html','rb').read(); t='text/html'
        else: self.send_response(404); self.end_headers(); return
        self.send_response(200); self.send_header('Content-Type',t); self.end_headers(); self.wfile.write(b)
    def do_POST(self):
        b=self.rfile.read(int(self.headers['Content-Length'])); open('stageArt.json','wb').write(b); self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
if __name__=='__main__': http.server.HTTPServer(('127.0.0.1',8096),H).serve_forever()
