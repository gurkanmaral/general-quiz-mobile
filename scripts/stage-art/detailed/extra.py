"""extra.py: night copy of the ship, and where the body of each frame of a cycle sits (anchors.json), from img/*.webp"""
import json; from pathlib import Path; from PIL import Image; import numpy as np
H=Path(__file__).parent; J=H/'sizes.json'; Z=json.loads(J.read_text())
a=np.array(Image.open(H/'img/lighthouse-ship.webp').convert('RGBA')).astype(float)
lum=a[...,:3].mean(-1,keepdims=True); a[...,:3]=(a[...,:3]*.45+lum*.55)*np.array([.42,.48,.80]); im=Image.fromarray(a.clip(0,255).astype('uint8')); im.save(H/'img/lighthouse-shipn.webp',quality=88,method=5); Z['lighthouse-shipn']=im.size
w=np.array(Image.open(H/'img/emu-wheat.webp').convert('RGBA')).astype(float); hh=w.shape[0]; ramp=np.clip((.86-np.arange(hh)/hh)/.42,0,1)[:,None]; w[...,3]*=ramp; im=Image.fromarray(w[:int(hh*.86)].clip(0,255).astype('uint8')); im.save(H/'img/emu-tuft.webp',quality=88,method=5); Z['emu-tuft']=im.size
J.write_text(json.dumps(Z))
A={}
for n in ['emu-run0','emu-run1','emu-run2','lighthouse-gulls0','lighthouse-gulls1','lighthouse-gulls2','jellyfish-young0','jellyfish-young1','jellyfish-young2','emu-stand0','emu-stand1','emu-stand2']:
    al=np.array(Image.open(H/f'img/{n}.webp').convert('RGBA'))[...,3].astype(float); al=np.where(al>200,1.,0.)
    from scipy import ndimage as nd
    core=nd.binary_erosion(al>0,iterations=max(2,al.shape[1]//40)) # thick parts only: the body, not legs or wings
    if core.sum()<50: core=al>0
    ys,xs=np.where(core); A[n]=[round(float(xs.mean())/al.shape[1],4),round(float(ys.mean())/al.shape[0],4)]
(H/'anchors.json').write_text(json.dumps(A)); print(A)
