"""trim the Codex pictures, split sheets; writes img/<scene>-<name>.webp + sizes.json"""
import sys,json; from pathlib import Path; from PIL import Image; import numpy as np; from scipy import ndimage as nd
A=Path(__file__).parent/'originals/art'; from orders import P
O=Path(__file__).parent/'img'; O.mkdir(exist_ok=True); J=O.parent/'sizes.json'; Z=json.loads(J.read_text()) if J.exists() else {}
FULL=('bg','edit:bg','edit:p0','grey')
CROP={'jellyfish-bg':.8,'lighthouse-bg':.1,'emu-bg':.9,'monalisa-bg':.3,'dracula-bg':.6,'flamingo-bg':.45,'theremin-bg':.6,'monalisa-trunk':.35,'wilhelm-p0':0,'wilhelm-p1':0,'wilhelm-p2':0,'anthem-p0':0,'mehter-bg':.3,'bones-bg':.3,'troy-bg':None,'memed-bg':.5} # which part of a picture that is too tall is kept, 0 top to 1 bottom
def save(im,n,m): im.thumbnail((m,m*2) if im.height>im.width*1.6 else (m,m),Image.LANCZOS); im.save(O/f'{n}.webp',quality=88,method=5); Z[n]=im.size
for s in sys.argv[1:]:
    for f,k,_ in P[s]:
        p=A/s/f'{f}.png'
        if not p.exists(): print('yok',s,f); continue
        im=Image.open(p); kind=k
        if kind=='tall': im=im.convert('RGB'); im=im.resize((1100,round(1100*im.height/im.width))); im.save(O/f'{s}-{f}.webp',quality=86); Z[f'{s}-{f}']=im.size; continue
        if kind in FULL: # whole picture, fitted to the stage
            im=im.convert('RGB')
            if k.startswith('edit'): im=im.resize(Image.open(A/s/f"{k.split(':')[1]}.png").size,Image.LANCZOS) # same place as its partner
            w,h=im.size; r=358/372; bias=CROP.get(f'{s}-{k.split(":")[1] if k.startswith("edit") else f}',.5)
            if bias is None: pass
            elif w/h<r: q=round(w/r); y=round((h-q)*bias); im=im.crop((0,y,w,y+q))
            else: q=round(h*r); x=round((w-q)*.5); im=im.crop((x,0,x+q,h))
            save(im.resize((1140,1185),Image.LANCZOS),f'{s}-{f}',1185); continue
        im=im.convert('RGBA'); a=np.array(im); al=a[...,3]
        if al.min()>200: print('SAYDAM DEGIL',s,f); continue
        a[...,3]=np.where(al<14,0,al); im=Image.fromarray(a); m=a[...,3]>40
        if 'sheet' in kind:
            n=int(k.split(':')[1]); lab,c=nd.label(nd.binary_dilation(m,iterations=5)); sz=nd.sum(m,lab,range(1,c+1)); ob=nd.find_objects(lab)
            big=[i for i in np.argsort(sz)[::-1][:n]]; big.sort(key=lambda i:ob[i][1].start+ob[i][1].stop)
            if c<n or sz[big].min()<sz.max()*.02: print('PARCA SAYISI',s,f,c)
            groups={i:[i] for i in big} # crumbs go to the nearest big piece
            for i in range(c):
                if i not in groups and sz[i]>30:
                    cx=(ob[i][1].start+ob[i][1].stop)/2; cy=(ob[i][0].start+ob[i][0].stop)/2
                    j=min(big,key=lambda b:max(ob[b][1].start-cx,cx-ob[b][1].stop,0)+max(ob[b][0].start-cy,cy-ob[b][0].stop,0)); groups[j].append(i)
            for q,i in enumerate(big):
                keep=np.isin(lab,[x+1 for x in groups[i]]); b=a.copy(); b[...,3]=np.where(keep,b[...,3],0); t=Image.fromarray(b); save(t.crop(t.getbbox()),f'{s}-{f}{q}',760)
        else:
            t=im
            if k.startswith('edit') or any(x[1]=='edit:'+f for x in P[s]): # partners must stay aligned: common box
                fam=[f] + [x[0] for x in P[s] if x[1]=='edit:'+f] + ([k.split(':')[1]] if k.startswith('edit') else [])
                bs=[]
                for q in fam:
                    z=Image.open(A/s/f'{q}.png').convert('RGBA').resize(im.size); w=np.array(z)[...,3]>40; ys,xs=np.where(w); bs.append((xs.min(),ys.min(),xs.max()+1,ys.max()+1))
                print(s,f,'kutular',[tuple(map(int,b)) for b in bs]); bb=(min(b[0] for b in bs),min(b[1] for b in bs),max(b[2] for b in bs),max(b[3] for b in bs))
            else: ys,xs=np.where(m); bb=(xs.min(),ys.min(),xs.max()+1,ys.max()+1)
            save(t.crop(tuple(map(int,bb))),f'{s}-{f}',1100)
J.write_text(json.dumps(Z))
print({k:v for k,v in Z.items() if k.split('-')[0] in sys.argv[1:]})
