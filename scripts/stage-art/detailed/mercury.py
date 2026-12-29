from lib import *
s=Scene('hg',2); r=s.r
# old laboratory
s.add(R(0,0,W,H,s.lin([(0,'#4a2c1c'),(1,'#8a5634')])))
wt=s.tex(.012,.16,3,4,240,55,4); s.add(g(R(0,0,W,262,s.lin([(0,'#5a3622'),(1,'#7a4c2e')])),filter=wt))
# window
s.add(R(112,14,150,150,'#2a160c',6),R(120,22,134,134,s.lin([(0,'#7ec4f0'),(.7,'#d9f0ff'),(1,'#fff3d0')])))
s.add(op('cold',R(120,22,134,134,s.lin([(0,'#1c3a6e'),(.7,'#4a7ab8'),(1,'#c4def4')])),.5))
q=random.Random(4); p=ridge(q,120,122,254,116,10,5); s.add(P(line(p)+'L254 156H120Z','#5a8a5a'),op('cold',P(line(p)+'L254 156H120Z','#eaf4ff'),.5))
s.add(op('snow',box(120,22,134,134,''.join(an('flake',C(r.uniform(122,252),r.uniform(20,40),r.uniform(1,2),'#fff'),-r.uniform(0,5)) for _ in range(18))),.4))
s.add(S('M187 22V156M120 88H254','#2a160c',6)+S('M188.6 22V156M120 89.6H254','#8a5a38',1.2)+R(104,160,166,9,'#6e4428',2)+R(104,160,166,2,'#c08a58'))
s.add(op('hot',P('M120 160L20 330H240L254 160Z',s.lin([(0,'#ffe9b0',.42),(1,'#ffe9b0',0)])),.5))
def frond(x,y,a,z):
    o=''
    for k in range(9): l=(9-k)*2.1; yy=-k*5; o+=S(f'M0 {yy}L{f1(l)} {f1(yy-l*.8)}M0 {yy}L{f1(-l)} {f1(yy-l*.8)}','#fff',1,opacity=.85)
    return g(S('M0 0V-46','#fff',1.4)+o,f'translate({x} {y}) rotate({a}) scale({z})')
s.add(op('fr',box(120,22,134,134,''.join(frond(*a) for a in [(124,156,30,1),(150,158,5,.8),(250,156,-32,1),(224,158,-8,.75),(122,24,140,.9),(252,24,-140,.9),(120,96,80,.6),(254,92,-80,.6)])+R(120,22,134,134,s.rad([(0,'#fff',0),(.55,'#fff',.05),(1,'#fff',.75)],.5,.5,.72))),.6))
# shelf with flasks
s.add(R(276,118,90,7,'#8a5a38',1),R(276,125,90,5,'#1c0c06',opacity=.5))
gl=lambda c:s.lin([(0,'#fff',.7),(.2,c,.55),(.8,c,.75),(1,'#fff',.5)],0,0,1,0)
s.add(P('M290 78H300V92L312 116H278L290 92Z',gl('#5ac8a0'),stroke='#eafff8',stroke_width=1)+P('M284 104H306L312 116H278Z','#2fae8a',opacity=.85)+R(320,84,20,33,gl('#e0a03c'),3,stroke='#fff6dc',stroke_width=1)+R(321,98,18,18,'#d98a1c',2,opacity=.85)+R(323,78,14,7,'#6e4428',2)+E(350,104,12,13,gl('#b06ae0'))+R(346,80,8,14,gl('#b06ae0')))
# bench
s.add(g(P('M-10 262H368V380H-10Z',s.lin([(0,'#b8774a'),(.1,'#8a5230'),(1,'#3a1c10')])),filter=wt),R(0,261,W,2.6,'#ffcf9a',opacity=.8))
# thermometer
tx,t0,t1=52,284,46; yy=lambda t:t0-(t+60)/90*(t0-t1)
s.add(g(R(7,16,92,310,s.lin([(0,'#f6dcae'),(.5,'#e2b476'),(1,'#a8713c')],0,0,1,0),14)+R(11,20,84,302,'none',12,stroke='#7a4a24',stroke_width=1.4)+''.join(C(x,y,2.6,s.rad([(0,'#fff6d0'),(1,'#a8762c')])) for x in(19,88) for y in(28,314)),filter=s.shadow(5,6,5,'#1a0804',.6)))
for t in range(-60,31,2):
    y=yy(t); b=t%10==0; s.add(S(f'M{62} {f1(y)}h{11 if b else 5}','#5a3218',1.4 if b else .8))
    if t%20==0: s.add(txt(88,f1(y+3.8),str(t).replace('-','−'),10.5,'#5a3218','end',800) if False else txt(90,f1(y-2.5) if False else f1(y+3.8),str(t).replace('-','−'),10,'#5a3218','end',800))
s.add(R(44,34,16,256,'#fff',8,opacity=.55)+R(44,34,16,256,'none',8,stroke='#8a6a4a',stroke_width=1))
mg=s.lin([(0,'#6b7684'),(.3,'#ffffff'),(.55,'#b9c4d0'),(1,'#4a5563')],0,0,1,0)
s.add(box(46,34,12,262,mv('ty',R(47.5,0,9,340,mg,4),.2,'linear')),C(52,298,15,s.rad([(0,'#ffffff'),(.3,'#d0d9e2'),(.75,'#76828f'),(1,'#39434f')],.36,.3,.8)),C(52,298,15,'none',stroke='#8a6a4a',stroke_width=1.2),E(46.5,292,4.4,3,'#fff',opacity=.9),S('M48 42V276','#fff',1.8,opacity=.75))
ym=yy(-39); s.add(P(f'M42 {f1(ym)}L33 {f1(ym-5)}V{f1(ym+5)}Z','#2f7fd0')+S(f'M42 {f1(ym)}H62','#2f7fd0',1.8)+R(15.5,f and 0 or 0,0,0,'none') if False else P(f'M42 {f1(ym)}L34 {f1(ym-5)}V{f1(ym+5)}Z','#2f7fd0')+S(f'M42 {f1(ym)}H61','#2f7fd0',1.8)+txt(32.5,f1(ym+3.6),'−39',10,'#1a5aa8','end',800))
# porcelain dish
dx,dy=228,300; s.add(E(dx+6,dy+36,118,20,'#1a0804',opacity=.6,filter=s.blur(6)))
s.add(P(f'M{dx-118} {dy-4}C{dx-108} {dy+40} {dx-50} {dy+50} {dx} {dy+50}C{dx+50} {dy+50} {dx+108} {dy+40} {dx+118} {dy-4}Z',s.lin([(0,'#fff'),(.5,'#e4e8f0'),(1,'#8d97a8')]))+E(dx,dy-4,118,31,s.lin([(0,'#c9d0dc'),(1,'#ffffff')]))+E(dx,dy-4,118,31,'none',stroke='#fff',stroke_width=3)+E(dx,dy,106,25,s.rad([(0,'#eef2f8'),(1,'#a8b2c2')]))+S(f'M{dx-92} {dy+22}C{dx-60} {dy+42} {dx-20} {dy+44} {dx+10} {dy+44}','#3f7ac0',2,opacity=.7))
# liquid: chrome reflections
ch=s.lin([(0,'#f8fbff'),(.22,'#c9d6e4'),(.4,'#5e6c7e'),(.52,'#2a3442'),(.6,'#8d9cb0'),(.8,'#eef4fa'),(1,'#76869a')])
def drop(x,y,rx,ry): return E(x,y+ry*.55,rx*1.02,ry*.7,'#2a3442',opacity=.45,filter=s.blur(2))+E(x,y,rx,ry,ch)+P(f'M{f1(x-rx*.72)} {f1(y-ry*.35)}C{f1(x-rx*.4)} {f1(y-ry*.95)} {f1(x+rx*.3)} {f1(y-ry*.95)} {f1(x+rx*.62)} {f1(y-ry*.5)}C{f1(x+rx*.2)} {f1(y-ry*.62)} {f1(x-rx*.3)} {f1(y-ry*.55)} {f1(x-rx*.72)} {f1(y-ry*.35)}Z','#fff',opacity=.95)+S(f'M{f1(x-rx*.8)} {f1(y+ry*.45)}Q{f1(x)} {f1(y+ry*1.02)} {f1(x+rx*.8)} {f1(y+ry*.45)}','#dfe9f4',1.6,opacity=.8)+E(x+rx*.1,y+ry*.2,rx*.5,ry*.12,'#ffd9a8',opacity=.35)
s.add(op('li',an('blob2',drop(dx-8,dy-4,62,19))+an('blob2',drop(dx+76,dy+4,15,7),-.6)+an('blob2',drop(dx-84,dy+4,10,5),-1)+an('blob2',drop(dx+46,dy+14,7,3.6),-.3),.35))
# pouring drop from a glass at room temperature
s.add(op('hot',g(P('M-24 -30H24L18 24H-18Z',gl('#cfe4ff'),stroke='#fff',stroke_width=1.6)+P('M-20 -6L24 -20L18 24H-18Z',ch),'translate(300 196) rotate(-58)')+S('M268 214C262 232 254 258 250 284',mg,5)+S('M267 216C261 234 253 260 249 284','#fff',1.4,opacity=.8)+an('ringo2',E(248,288,14,4.4,'none',stroke='#fff',stroke_width=1.6)),.4))
# solid: hammered lump with frost
ts=s.tex(.07,.09,7,4,225,45,5)
s.add(op('so',E(dx-4,dy+10,72,14,'#2a3442',opacity=.5,filter=s.blur(4))+g(P(f'M{dx-72} {dy+4}L{dx-58} {dy-20}L{dx-24} {dy-34}L{dx+16} {dy-30}L{dx+50} {dy-20}L{dx+66} {dy+2}L{dx+44} {dy+16}L{dx-6} {dy+20}L{dx-50} {dy+16}Z',s.lin([(0,'#f4f9ff'),(.5,'#a8b8cc'),(1,'#55657c')])),filter=ts)+P(f'M{dx-58} {dy-20}L{dx-24} {dy-34}L{dx-14} {dy-12}L{dx-44} {dy-2}Z','#fff',opacity=.5)+P(f'M{dx+16} {dy-30}L{dx+50} {dy-20}L{dx+30} {dy-4}L{dx-14} {dy-12}Z','#2a4a7a',opacity=.25)+''.join(star(x,y,z) for x,y,z in[(dx-50,dy-22,8),(dx+22,dy-28,6),(dx+52,dy-6,5)])+g(R(-5,-54,10,62,s.lin([(0,'#c98a52'),(1,'#6e3e20')],0,0,1,0),4)+R(-24,-68,48,19,s.lin([(0,'#dfe6ee'),(.4,'#8d98a6'),(1,'#39434f')]),4)+R(-24,-68,48,3,'#fff',2,opacity=.7),'translate(300 262) rotate(38)'),.35))
s.add(op('fr',''.join(an('rise',E(x,268,16,7,'#fff',opacity=.35,filter=s.blur(4)),-i*.8) for i,x in enumerate((160,214,262))),.5))
s.add(op('cold',R(0,0,W,H,'#1c4a9a',opacity=.3),.5),vig(s,'#1a0804',.5))
js="""const L=v>=-38;return {ty:`translateY(${(284-(v+60)/90*238).toFixed(1)}px)`,li:L?1:0,so:L?0:1,fr:v<0?1:0,snow:v<0?1:0,cold:v<0?1:0,hot:v>=18?1:0,say:''}"""
META=dict(slug='liquid-metal',js=js,lo=-60,hi=30,v0=21,body=s.out(),bg='#5a3622')
