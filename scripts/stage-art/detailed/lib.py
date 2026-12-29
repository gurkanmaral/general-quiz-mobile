import random,math
W,H=358,372
class Scene:
    def __init__(s,key,seed): s.k=key; s.defs=[]; s.n=0; s.r=random.Random(seed); s.b=[]
    def lin(s,stops,x1=0,y1=0,x2=0,y2=1,user=False): return s._g('linearGradient',f'x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}"',stops,user)
    def rad(s,stops,cx=.5,cy=.5,r=.5,user=False,extra=''): return s._g('radialGradient',f'cx="{cx}" cy="{cy}" r="{r}" {extra}',stops,user)
    def _g(s,t,at,stops,user):
        i=f'{s.k}{s.n}'; s.n+=1
        s.defs.append(f'<{t} id="{i}" {at}'+(' gradientUnits="userSpaceOnUse"' if user else '')+'>'+''.join(f'<stop offset="{o}" stop-color="{c}"'+(f' stop-opacity="{a[0]}"' if a else '')+'/>' for o,c,*a in stops)+f'</{t}>'); return f'url(#{i})'
    def clip(s,inner): i=f'{s.k}{s.n}'; s.n+=1; s.defs.append(f'<clipPath id="{i}">{inner}</clipPath>'); return f'url(#{i})'
    def add(s,*x): s.b+=x
    def out(s): return '<defs>'+''.join(s.defs)+'</defs>'+''.join(s.b)
f1=lambda v:f'{v:.1f}'.rstrip('0').rstrip('.')
def P(d,fill='none',**k): return f'<path d="{d}" fill="{fill}"'+at(k)+'/>'
def at(k): return ''.join(f' {a.replace("_","-")}="{v}"' for a,v in k.items())
def S(d,c,w,**k): return P(d,'none',stroke=c,stroke_width=w,stroke_linecap='round',stroke_linejoin='round',**k)
def C(x,y,r,fill,**k): return f'<circle cx="{f1(x)}" cy="{f1(y)}" r="{f1(r)}" fill="{fill}"'+at(k)+'/>'
def E(x,y,rx,ry,fill,**k): return f'<ellipse cx="{f1(x)}" cy="{f1(y)}" rx="{f1(rx)}" ry="{f1(ry)}" fill="{fill}"'+at(k)+'/>'
def R(x,y,w,h,fill,rx=0,**k): return f'<rect x="{f1(x)}" y="{f1(y)}" width="{f1(w)}" height="{f1(h)}" rx="{rx}" fill="{fill}"'+at(k)+'/>'
def g(inner,t='',**k): return '<g'+(f' transform="{t}"' if t else '')+at(k)+f'>{inner}</g>'
def an(cls,inner,delay=0,origin=''): return f'<g class="{cls}" style="animation-delay: {delay:.2f}s'+(f'; transform-origin: {origin}; transform-box: view-box' if origin else '')+f'">{inner}</g>'
def mv(hole,inner,dur=1,ease='cubic-bezier(.4,0,.2,1)',delay=0): return f'<g style="transform: {{{{ {hole} }}}}; transition: transform {dur}s {ease} {delay}s">{inner}</g>'
def op(hole,inner,dur=.5): return f'<g style="opacity: {{{{ {hole} }}}}; transition: opacity {dur}s">{inner}</g>'
def txt(x,y,s,sz,fill,a='middle',w=700,**k): return f'<text x="{x}" y="{y}" font-size="{sz}" font-weight="{w}" fill="{fill}" text-anchor="{a}" font-family="Onest, system-ui, sans-serif"'+at(k)+f'>{s}</text>'
def ridge(r,x0,y0,x1,y1,rough,depth):
    p=[(x0,y0),(x1,y1)]
    for _ in range(depth):
        q=[p[0]]
        for a,b in zip(p,p[1:]): q+= [((a[0]+b[0])/2+r.uniform(-.3,.3)*rough*.5,(a[1]+b[1])/2+r.uniform(-1,1)*rough),b]
        p=q; rough*=.55
    return p
def line(p,start='M'): return start+'L'.join(f'{f1(x)} {f1(y)}' for x,y in p)
def smooth(p):
    d=f'M{f1(p[0][0])} {f1(p[0][1])}'
    for i in range(1,len(p)-1): mx,my=(p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2; d+=f'Q{f1(p[i][0])} {f1(p[i][1])} {f1(mx)} {f1(my)}'
    return d+f'L{f1(p[-1][0])} {f1(p[-1][1])}'

pi=math.pi
def _filt(s,body,m=.15): i=f'{s.k}{s.n}'; s.n+=1; s.defs.append(f'<filter id="{i}" x="{-m*100:g}%" y="{-m*100:g}%" width="{100+m*200:g}%" height="{100+m*200:g}%" color-interpolation-filters="sRGB">{body}</filter>'); return f'url(#{i})'
def _blur(s,n): return _filt(s,f'<feGaussianBlur stdDeviation="{n}"/>',.6)
def _shadow(s,dx=2,dy=4,b=3,c='#000',o=.45): return _filt(s,f'<feDropShadow dx="{dx}" dy="{dy}" stdDeviation="{b}" flood-color="{c}" flood-opacity="{o}"/>',.35)
def _tex(s,fx,fy=None,k=3,oct=4,az=235,el=52,seed=3,rough=0,amb=.42):
    """lit relief of noise multiplied onto the shape"""
    fy=fy or fx
    r=(f'<feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="3" seed="{seed+7}" result="d"/><feDisplacementMap in="SourceGraphic" in2="d" scale="{rough}" xChannelSelector="R" yChannelSelector="G" result="src"/>' if rough else '<feOffset in="SourceGraphic" result="src"/>')
    return _filt(s,r+f'<feTurbulence type="fractalNoise" baseFrequency="{fx} {fy}" numOctaves="{oct}" seed="{seed}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1.6 0 0 0 -.3" result="h"/><feDiffuseLighting in="h" surfaceScale="{k}" diffuseConstant="1.25" lighting-color="#fff" result="l"><feDistantLight azimuth="{az}" elevation="{el}"/></feDiffuseLighting><feComponentTransfer in="l" result="l">'+''.join(f'<feFunc{c} type="linear" slope="{1-amb:g}" intercept="{amb:g}"/>' for c in 'RGB')+'</feComponentTransfer><feBlend in="src" in2="l" mode="multiply" result="m"/><feComposite in="m" in2="src" operator="in"/>',.06)
Scene.filt=_filt; Scene.blur=_blur; Scene.shadow=_shadow; Scene.tex=_tex
def lerp(a,b,t): return a+(b-a)*t
def star(x,y,q,c='#fff',**k): return P(f'M{f1(x)} {f1(y-q)}Q{f1(x)} {f1(y)} {f1(x+q)} {f1(y)}Q{f1(x)} {f1(y)} {f1(x)} {f1(y+q)}Q{f1(x)} {f1(y)} {f1(x-q)} {f1(y)}Q{f1(x)} {f1(y)} {f1(x)} {f1(y-q)}Z',c,**k)
def box(x,y,w,h,inner): return f'<g data-box="{x} {y} {w} {h}">{inner}</g>'
def vig(s,c,o=.5,a=.62): return R(0,0,W,H,s.rad([(0,c,0),(a,c,0),(1,c,o)],.5,.48,.74))
def iff(c,x): return f'<sc-if value="{{{{ {c} }}}}" hint-placeholder-val="{{{{ false }}}}">{x}</sc-if>'
def still(x): return x

# ---- Codex pictures
import json as _j; from pathlib import Path as _P
SZ=_j.loads((_P(__file__).parent/'sizes.json').read_text())
def IM(n,x,y,w,h=None,**k): W0,H0=SZ[n]; h=h or w*H0/W0; return f'<image href="img/{n}.webp" x="{f1(x)}" y="{f1(y)}" width="{f1(w)}" height="{f1(h)}" preserveAspectRatio="none"'+at(k)+'/>'
def CI(n,w,flip=False): # centred on 0,0
    h=w*SZ[n][1]/SZ[n][0]; i=IM(n,-w/2,-h/2,w); return g(i,'scale(-1 1)') if flip else i
def BI(n,w,flip=False): # standing on 0,0
    h=w*SZ[n][1]/SZ[n][0]; i=IM(n,-w/2,-h,w); return g(i,'scale(-1 1)') if flip else i
def hh(n,w): return w*SZ[n][1]/SZ[n][0]
def BG(n): return IM(n,0,0,W,H)
def pill(x,y,s,w=None,fs=13,fill='#fffaf0',ink='#2a1a10',**k): w=w or 18+len(s)*7.4; return R(x-w/2,y-13,w,26,fill,13,**k)+txt(x,y+4.6,s,fs,ink)
def glow(s,x,y,r,c,o=.7,cls='glow2',d=0): return an(cls,C(x,y,r,s.rad([(0,c,o),(.4,c,o*.4),(1,c,0)])),d)
def motes(r,n,x0,y0,x1,y1,c='#ffe9b0',a=.8,cls='mote',z=(.6,1.5),per=7): return ''.join(an(cls,C(r.uniform(x0,x1),r.uniform(y0,y1),r.uniform(*z),c,opacity=a),-r.uniform(0,per)) for _ in range(n))
def note(s,c,z,col): # a single note, or two joined by a beam
    k=z/26; one=E(0,0,4.6,3.4,col,transform='rotate(-20)')+S('M4 -1.4V-19',col,2)
    d=one+S('M4 -19C5 -13 11 -13 10 -6',col,2.2) if c=='\u266a' else one+E(12,-3,4.6,3.4,col,transform='rotate(-20 12 -3)')+S('M16 -4.4V-22',col,2)+S('M4 -18L16 -21',col,4)
    return g(g(d,f'scale({k:.2f})'),filter=s.shadow(0,1,1.5))
