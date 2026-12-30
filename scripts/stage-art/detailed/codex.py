"""python3 codex.py [scene...]: has the Codex app draw the pictures that are missing in originals/ (not in git; needs originals/style.png as the example of the style)."""
import subprocess,sys,threading,queue,time,re
from pathlib import Path
from orders import P
S=Path(__file__).parent/'originals'; C='/Applications/ChatGPT.app/Contents/Resources/codex-cli/bin/codex'
STYLE="Style of ALL pictures: the attached image shows the painting style only, not the content. Richly detailed painted storybook illustration, visible brush texture, dramatic warm light and deep shadow, crisp forms. Never any text, letters, digits, logos, watermark or frame unless asked, and never a recognisable real person."
CUTS={x[0] for v in P.values() for x in v if x[1]=='cut'}
def line(f,k,d):
    n=k.split(':')[-1]; grey=' Everything in black, white and grey like an old film.' if k.startswith('grey') else ''
    if k in('bg','grey'): h='full picture, opaque, nearly square portrait 24:25 (1229x1280, not 4:5)'
    elif k=='tall': h='full picture, opaque, very tall portrait 9:16'
    elif k.startswith('edit'): h=f'EDIT of {n}.png: load it and change only what is described, keep the same canvas size, framing and'+(' positions, and keep the fully TRANSPARENT background, no ground, no cast shadow' if n in CUTS else ' positions')
    elif 'sheet' in k: h=f'sprite sheet with exactly {n} separate objects next to each other in one row from left to right, wide gaps of empty space between them, nothing touching or overlapping, on a fully TRANSPARENT background, no ground, no cast shadow'
    else: h='single cut-out object, complete and not cropped, filling most of the canvas, on a fully TRANSPARENT background, no ground, no cast shadow'
    return f'- {f}.png: {h}.{grey} Content: {d}'
def job(n):
    d=S/'art'/n; d.mkdir(parents=True,exist_ok=True); todo=[x for x in P[n] if not (d/f'{x[0]}.png').exists()]
    if not todo: return 'hazir'
    prompt="Make these pictures with the built-in image_gen tool, one call per picture, in this order, and copy each result into the current folder under exactly the given name. Do not use the API or CLI fallback, do not draw with code, do not alter the results, and read no other files than these pictures and your image skill. If a picture is refused or a limit is reached, say so and stop.\n"+STYLE+"\n"+'\n'.join(line(*x) for x in todo)
    t=time.time()
    with open(S/'art'/f'{n}.log','w') as o:
        r=subprocess.run([C,'exec','-m','gpt-6.2-sol','--skip-git-repo-check','--ephemeral','-s','workspace-write','-C',str(d),'-i',str(S/'style.png'),'--',prompt],stdin=subprocess.DEVNULL,stdout=o,stderr=subprocess.STDOUT,timeout=1500)
    return f"{r.returncode} {time.time()-t:.0f}s eksik: {[x[0] for x in todo if not (d/f'{x[0]}.png').exists()]}"
def main(names,par=6):
    q=queue.Queue(); [q.put(n) for n in names]
    def w():
        while True:
            try: n=q.get_nowait()
            except queue.Empty: return
            try: print(n,job(n),flush=True)
            except Exception as e: print(n,'HATA',e,flush=True)
    T=[threading.Thread(target=w) for _ in range(par)]; [t.start() for t in T]; [t.join() for t in T]
main(sys.argv[1:] or list(P))
