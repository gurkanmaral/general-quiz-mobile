from lib import *
A={}
# ---------------------------------------------------------------- flamingo
s=Scene('fl',31); r=random.Random(21)
bw=262; bx,by=36,326; fh=hh('flamingo-bird',bw); bird=lambda n:IM(n,bx,by-fh,bw)
s.add(BG('flamingo-bg'),glow(s,56,126,80,'#fff0b0',.6))
s.defs.append(f'<linearGradient id="flf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity=".12"/></linearGradient><mask id="flm"><rect x="0" y="{by-8}" width="358" height="60" fill="url(#flf)"/></mask>')
fl=lambda n:g(g(bird(n),f'translate(0 {2*by-7}) scale(1 -1)'),mask='url(#flm)')
s.add(fl('flamingo-grey'),op('pk',fl('flamingo-bird'),.3))
tip=(bx+bw*.632,by-fh*.062)
s.add(''.join(g(an('ringo',E(0,0,z,z*.24,'none',stroke='#fff6e6',stroke_width=1.3,opacity=.8),-d),f'translate({x:.0f} {y:.0f})') for x,y,z,d in ((bx+bw*.375,by-7,24,0),(bx+bw*.375,by-7,24,1.2),(bx+bw*.49,by-10,22,.6),(tip[0],tip[1]+1,20,.3),(tip[0],tip[1]+1,20,1.5))))
s.add(an('breath',bird('flamingo-grey')+op('pk',bird('flamingo-bird'),.3),0,f'{bx+100}px {by}px'))
s.add(op('sh',''.join(g(an('swimin',CI(f'flamingo-shrimp{i%3}',w),-i*.75),f'translate({x} {y})') for i,(x,y,w) in enumerate(((232,338,30),(262,352,36),(226,358,26),(290,336,30),(254,330,24),(300,356,32)))),.4))
s.add(motes(r,12,20,60,340,250,'#fff3cf',.8))
s.add(op('sp',''.join(an('twinkle',star(x,y,z,'#fff'),-i*.5) for i,(x,y,z) in enumerate(((92,130,8),(168,112,10),(226,150,7),(64,186,6),(286,206,8)))),.4))
A['flamingo']=s.out()
# ---------------------------------------------------------------- dracula
s=Scene('dr',32); r=random.Random(22)
s.add(BG('dracula-bg'),op('st',''.join(an('twinkle',C(r.uniform(150,350),r.uniform(6,120),r.uniform(.7,1.5),'#fff'),-r.uniform(0,3)) for _ in range(26)),.6))
s.add(op('mo',mv('moon',C(0,0,70,s.rad([(0,'#fff2c0',.55),(.4,'#fff2c0',.3),(1,'#fff2c0',0)]))+CI('dracula-moon',54),.5,'linear'),.5))
s.add(op('day',BG('dracula-day'),.5))
s.add(op('su',mv('sun',an('glow2',C(0,0,74,s.rad([(0,'#fffbe0',.95),(.22,'#fff3b0',.8),(.5,'#ffd880',.3),(1,'#ffd880',0)])))+C(0,0,17,'#fffdf0'),.5,'linear'),.4))
s.add(op('warm',R(0,0,W,H,s.lin([(0,'#ff8a3c',.10),(.45,'#ff7a30',.5),(1,'#7a1c40',.34)])),.5))
s.add(op('bat',''.join(g(an('batfly',an('flapb',CI(f'dracula-bats{i%3}',w),-i*.13),-i*1.7),f'translate({x} {y})') for i,(x,y,w) in enumerate(((170,44,50),(226,112,36),(120,96,34),(290,120,30),(40,40,40))))))
ch=282; cw=ch*727/1100; cx0=226-cw/2; cy0=367-ch
s.add(E(228,360,82,9,'#000',opacity=.5,filter=s.blur(5)))
eye=lambda x,y:g(C(0,0,3.6,s.rad([(0,'#ff3a20',.9),(.35,'#ff2a1a',.45),(1,'#ff2a1a',0)]))+C(0,0,.8,'#ffb090'),f'translate({x:.1f} {y:.1f})')
s.add(an('breath',IM('dracula-count',cx0,cy0,cw)+op('day',IM('dracula-countd',cx0,cy0,cw),.5)+op('red',an('shimw',eye(cx0+cw*.409,cy0+ch*.0445)+eye(cx0+cw*.459,cy0+ch*.0455)),.5),0,'226px 367px'))
s.add(op('st',''.join(g(an('fog',E(0,0,120,17,s.rad([(0,'#c8d4ec',.42),(1,'#c8d4ec',0)])),-i*3),f'translate({x} {y})') for i,(x,y) in enumerate(((60,352),(250,362),(330,340)))),.6))
A['dracula']=s.out()
# ---------------------------------------------------------------- mona lisa
s=Scene('ml',33); r=random.Random(23)
s.add(BG('monalisa-wall'),an('shimw',P('M150 26L208 26L262 300H96Z',s.lin([(0,'#ffe2a0',.34),(1,'#ffe2a0',0)]),filter=s.blur(9))),motes(r,14,90,40,270,300))
pw=106; tw=184; th=hh('monalisa-thief',tw)
s.add(mv('pa',g(CI('monalisa-paint',pw),filter=s.shadow(3,6,5,'#000',.6)),.9,'cubic-bezier(.45,.05,.3,1)'))
s.add(mv('th',E(120,356,62,7,'#000',opacity=.5,filter=s.blur(4))+an('trudge',IM('monalisa-thief',34,358-th,tw)),.9,'cubic-bezier(.45,.05,.3,1)'))
s.add(mv('cr',g(an('kb',IM('monalisa-crowd',-14,376-hh('monalisa-crowd',386),386)),filter=s.shadow(0,-3,8,'#1a0404',.7)),.7,'cubic-bezier(.25,.9,.35,1)'))
s.add(op('tr',an('kb',IM('monalisa-trunk',-4,-4,W+8,H+8),0,'179px 200px')+glow(s,49,118,60,'#ffc060',.65)+motes(r,14,60,40,320,280),.5))
A['monalisa']=s.out()
# ---------------------------------------------------------------- theremin
s=Scene('th',34); r=random.Random(24)
s.add(BG('theremin-bg'),an('shimw',P('M40 0L70 0L190 330H20Z',s.lin([(0,'#ffe2a0',.32),(1,'#ffe2a0',0)]),filter=s.blur(8))),an('shimw',P('M288 0L318 0L338 330H168Z',s.lin([(0,'#ffe2a0',.32),(1,'#ffe2a0',0)]),filter=s.blur(8)),-1.4),motes(r,16,30,70,330,300))
tw=290; tx,ty=50,322-hh('theremin-box',tw); ax=tx+tw*.899
s.add(E(200,322,130,9,'#000',opacity=.55,filter=s.blur(5)))
s.add(op('near',''.join(g(an('ringo',C(0,0,34,'none',stroke='#ffe08a',stroke_width=1.8),-i*.6),f'translate({ax:.0f} {ty+58:.0f})') for i in range(4)),.3))
s.add(IM('theremin-box',tx,ty,tw))
s.add(an('hover',IM('theremin-left',2,206,248*403/1501,248),0,'40px 420px'))
hw=292*528/1499
s.add(mv('hand',an('hover',IM('theremin-hand',112,150,hw,292),-.8,'150px 430px'),.35,'cubic-bezier(.3,1.2,.5,1)'))
s.add(R(18,16,322,54,'#150a06',18,opacity=.82),R(18,16,322,54,'none',18,stroke='#e9b95a',stroke_width=1.4,opacity=.8))
def wave(n):
    p=80/n; return 'M-84 43'+''.join(f'q{p/4:.3f} {-26 if k%2==0 else 26} {p/2:.3f} 0' for k in range(round(420/p*2)))
s.add(box(30,18,236,50,g(''.join(op(f'w{n}',an('wa8',S(wave(n+2),'#7af0d0',2.4),0),.18) for n in range(8)),'translate(30 0)')))
s.add(C(302,43,21,'#ffd15a'),txt(302,49.5,'{{ nt }}',18,'#2a1608',w=800))
s.add(''.join(g(an('note2',note(s,c,z,'#ffe2a0'),-i*.8),f'translate({x} {y})') for i,(x,y,c,z) in enumerate(((322,130,'♪',28),(336,180,'♫',24),(30,140,'♫',26)))))
A['theremin']=s.out()
# ---------------------------------------------------------------- uyuni
s=Scene('uy',35); r=random.Random(25); HZ=168
s.add(BG('uyuni-bg'),op('wet',BG('uyuni-wet'),.7),op('nig',BG('uyuni-night'),.7))
s.add(op('nig',''.join(an('twinkle',star(x,y,z,'#fff'),-r.uniform(0,3))+an('twinkle',star(x,2*HZ-y,z*.8,'#cfe0ff',opacity=.7),-r.uniform(0,3)) for x,y,z in ((r.uniform(10,348),r.uniform(8,140),r.uniform(2,4.6)) for _ in range(14)))+an('shoot',S('M0 0L-46 -18','#fff',2,opacity=.9)),.6))
jw=112; jh=hh('uyuni-jeep',jw); jx,jy=226,236; mw=150; mh=hh('uyuni-man',mw); mx,my=38,300
def thing(n,x,y,w):
    h=hh(n,w); both=lambda f:f(n)+op('nig',f(n+'n'),.6)
    s.add(op('mir',g(both(lambda q:IM(q,x,y-h,w)),f'translate(0 {2*y-1}) scale(1 -1)',opacity=.72),.6))
    s.add(op('dry',E(x+w/2,y-1,w*.42,5,'#26407a',opacity=.45,filter=s.blur(3)),.5),both(lambda q:IM(q,x,y-h,w)))
thing('uyuni-jeep',jx,jy,jw); thing('uyuni-man',mx,my,mw)
s.add(op('mir',''.join(g(an('ringo',E(0,0,z,z*.2,'none',stroke='#fff',stroke_width=1.2,opacity=.7),-d),f'translate({x} {y})') for x,y,z,d in ((mx+mw/2,my-3,34,0),(mx+mw/2,my-3,34,1.2),(jx+22,jy-2,16,.5),(jx+90,jy-2,16,1.4))),.5))
s.add(op('dry',''.join(an('twinkle',star(r.uniform(20,340),r.uniform(190,360),r.uniform(3,6),'#fff'),-r.uniform(0,3)) for _ in range(12)),.5))
s.add(op('nig',glow(s,jx+8,jy-24,30,'#ffdf8a',.8),.6))
A['uyuni']=s.out()
