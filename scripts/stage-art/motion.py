# Writes stageArt.json (short names) and stageMotion.ts into the app.
import json,re
from names import NAMES
from build import frames
import sys
from gen_anim import ANI,ORIG
from pathlib import Path
M=str(Path(__file__).resolve().parents[2]/'src/components/reveal')+'/'
HERE=Path(__file__).resolve().parent; D=HERE/'detailed'; sys.path.insert(0,str(D)); import anim
ANI,ORIG=anim.ANI,anim.ORIG
# starts from what the app has: each build replaces only its own scenes
app=json.load(open(M+'stageArt.json')); rich=json.load(open(D/'detailed.json')) if (D/'detailed.json').exists() else {}
d=json.load(open('stageArt.json')) if Path('stageArt.json').exists() else {}
def clean(x):
    if isinstance(x,float): x=round(x,2); return int(x) if x==int(x) else x
    if isinstance(x,list): return [clean(i) for i in x]
    if isinstance(x,dict): return {k:clean(v) for k,v in x.items() if not (k=='d' and v==0 and not isinstance(v,str))}
    if isinstance(x,str): return x.replace(' rotate(0)','').replace(' scale(1)','')
    return x
def nogrin(n):
    if isinstance(n,dict):
        if n.get('a')=='grin': del n['a']
        for v in n.values(): nogrin(v)
    elif isinstance(n,list): [nogrin(v) for v in n]
nogrin(d)
DETAILED={'abba','didgeridoo','balloon','rain','memed','mercury','crusoe','violin','moonshot','carroll','trench','castle','troy','wilhelm','capitals','emoji','anthem','leave','mehter','bones','flamingo','dracula','monalisa','theremin','uyuni','jellyfish','lighthouse','emu'}
app.update({NAMES[k]:clean(v) for k,v in d.items() if NAMES[k] not in DETAILED}); app.update({k:clean(v) for k,v in rich.items()})
json.dump(app,open(M+'stageArt.json','w'),ensure_ascii=False,separators=(',',':'))
TINY={'shake','vib','st1','st2','jolt','lope','hover','quake','walk','trudge','crawl','sing','hop4'}
kf=frames(anim.CSS); L=[]
used=set(re.findall(r'"a":"(\w+)"',open(M+'stageArt.json').read()))|{'shake','bob','ouch','vib','beat','clapl','clapr','key','st1','st2','bow2','sway2'}
for cls in sorted(used):
    p=ANI[cls]; f=dict(kf[p.split()[0]])
    if '0%' not in f: f={'0%':{'transform':'rotate(0deg)'},**f}
    if any('opacity' in x for x in f.values()):
        for e in('0%','100%'): f[e]={'opacity':'1',**f[e]}
    f=dict(sorted(f.items(),key=lambda i:float(i[0][:-1])))
    times=re.findall(r'(?<![\w.])(\d*\.?\d+)s\b',p); cb=re.search(r'cubic-bezier\(([^)]*)\)',p)
    ez='cubicBezier('+', '.join(f'{float(x):g}' for x in cb.group(1).split(','))+')' if cb else "'"+next(e for e in ['ease-in-out','ease-in','ease-out','linear'] if e in p)+"'"
    def fr(x):
        o=[]
        if 'transform' in x: o.append("transform: '"+x['transform'].replace('rotate(0)','rotate(0deg)')+"'")
        if 'opacity' in x: o.append(f"opacity: {float(x['opacity']):g}")
        return '{ '+', '.join(o)+' }'
    # Calm: quick loops tire the eye on a phone, so anything under 1.3 s runs slower, and the finest shakes are smaller too.
    if 'infinite' in p and float(times[0])<1.3: times[0]=f'{float(times[0])*1.6:.3g}'
    if cls in TINY: f={k:{**v,**({'transform':re.sub(r'-?\d*\.?\d+(?=px|deg)',lambda m:f'{float(m.group())*.5:g}',v['transform'])} if 'transform' in v else {})} for k,v in f.items()}
    extra=''
    if cls in ORIG: o=ORIG[cls].replace('%','').split(); extra+=f', origin: [{float(o[0])/100:g}, {float(o[1])/100:g}]'
    if 'alternate' in p: extra+=', alternate: true'
    if 'infinite' not in p: extra+=', once: true'
    if len(times)>1: extra+=f', delay: {float(times[1]):g}'
    L.append(f"  {cls}: {{ seconds: {float(times[0]):g}, easing: {ez}{extra}, frames: {{ "+', '.join(f"'{k}': {fr(v)}" for k,v in f.items())+' } },')
open(M+'stageMotion.ts','w').write('''import { cubicBezier } from 'react-native-reanimated';

type Easing = 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out' | ReturnType<typeof cubicBezier>;
export type Motion = {
  seconds: number;
  easing: Easing;
  /** The point it turns and grows around, as a share of the drawing's box. The middle when absent. */
  origin?: readonly [x: number, y: number];
  /** Plays back and forth. */
  alternate?: boolean;
  /** Plays once; everything else repeats for as long as the scene is open. */
  once?: boolean;
  delay?: number;
  frames: Readonly<Record<string, { transform?: string; opacity?: number }>>;
};

/** How the moving parts of the drawings in stageArt.json move, by name. */
export const MOTIONS: Readonly<Record<string, Motion>> = {
'''+'\n'.join(L)+'\n};\n')
