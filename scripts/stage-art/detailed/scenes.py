"""The twenty scenes: Codex pictures (img/), everything that moves, points or measures is ours."""
from lib import *
A={}
# ---------------------------------------------------------------- violin
s=Scene('vi',5); r=random.Random(1)
s.add(BG('violin-bg'),glow(s,331,216,70,'#ffb24a',.55),motes(r,16,60,60,300,280))
s.add(op('pl',''.join(g(an('ringo',C(0,0,76,'none',stroke='#ffd98a',stroke_width=1.6),-i*.6),'translate(178 215)') for i in range(4))))
s.add(E(178,331,62,9,'#0e0502',opacity=.6,filter=s.blur(4)))
vw=124; vh=hh('violin-front',vw); y0=332-vh
strings=lambda c,xs:an('{{ %s }}'%c,''.join(S(f'M{178+x*.8} {y0+70}L{178+x*1.25} {y0+210}','#fff3cf',.7,opacity=.75) for x in xs))
front=IM('violin-front',178-vw/2,y0,vw)+op('pl',strings('sa',(-4,2))+strings('sb',(-1,5)),.2)
back=IM('violin-back',178-vw*612/603/2,y0,vw*612/603)
turn=lambda h,o,x:op(o,f'<g style="transform-origin: 178px 180px; transform: {{{{ {h} }}}}; transition: transform .45s cubic-bezier(.4,0,.2,1)">{x}</g>',.25)
s.add(an('{{ sw }}',turn('bs','bo',back)+turn('fs','fo',front),0,'178px 332px'))
s.add(op('pl',g(an('{{ bw }}',IM('violin-bow',-130,-8,260)),f'translate(178 {y0+158:.0f}) rotate(-14)'),.3))
s.add(op('pl',''.join(g(an('note2',note(s,c,z,'#ffe2a0'),-i*.8),f'translate({x} {y})') for i,(x,y,c,z) in enumerate(((268,150,'♪',30),(92,140,'♫',26),(292,90,'♫',24),(72,80,'♪',28))))))
s.add(op('l0',S('M214 214L262 150','#fff3d0',1.6)+C(214,214,3,'#fff3d0')+pill(284,142,'{{ w0 }}',82)),op('l1',S('M212 214L262 150','#fff3d0',1.6)+C(212,214,3,'#fff3d0')+pill(284,142,'{{ w1 }}',98)))
A['violin']=s.out()
# ---------------------------------------------------------------- mercury
s=Scene('me',6); r=random.Random(2)
s.add(BG('mercury-bg'),op('cold',BG('mercury-winter'),.8))
s.add(op('hot',an('shimw',P('M118 0L260 0L330 372H40Z',s.lin([(0,'#ffe2a0',.22),(1,'#ffe2a0',0)])))),op('hot',motes(r,12,110,120,330,300)))
s.add(op('snow',box(122,12,104,196,''.join(an('flake',C(r.uniform(118,226),r.uniform(6,110),r.uniform(1,2.2),'#fff'),-r.uniform(0,5)) for _ in range(16)))))
B=310; by=26; bw=B*522/2141; bx=16; cx=bx+bw*.497
s.add(g(IM('mercury-board',bx,by,bw),filter=s.shadow(5,5,6,'#000',.6)))
mer=s.lin([(0,'#8d98a6'),(.4,'#ffffff'),(1,'#7a8594')],0,0,1,0)
s.add(box(cx-2.6,by+B*.052,5.2,B*.83,mv('ty',R(cx-2.4,0,4.8,340,mer),.25)),C(cx,by+B*.888,6.6,s.rad([(0,'#fff'),(.5,'#b9c3cf'),(1,'#5c6773')],.35,.3,.8)))
yy=lambda v:284-(v+60)/90*238
for v in range(-60,31,5): L=v%20==0; s.add(S(f'M{cx+7} {yy(v):.1f}h{6 if L else 4}','#ffe3b0',1.5 if L else .9)); s.add(txt(cx+15,f'{yy(v)+3.3:.1f}',str(v),9,'#ffe9c4','start') if L else '')
s.add(S(f'M{cx-22} {yy(-39):.1f}H{cx-5}','#9be0ff',2),txt(cx-15,f'{yy(-39)-4:.1f}','-39',10,'#bfeaff'))
dw=218; dx,dy=124,222
s.add(E(dx+dw/2,dy+hh('mercury-liquid',dw)-7,dw*.4,9,'#000',opacity=.5,filter=s.blur(5)))
s.add(op('li',IM('mercury-liquid',dx,dy,dw)+''.join(an('twinkle',star(x,y,z),-i*.5) for i,(x,y,z) in enumerate(((172,268,7),(275,268,6),(246,310,8),(303,288,5)))),.5),op('so',IM('mercury-frozen',dx,dy,dw)+''.join(an('twinkle',star(x,y,z,'#dff4ff'),-i*.6) for i,(x,y,z) in enumerate(((190,262,5),(236,300,6),(284,264,4)))),.5))
A['mercury']=s.out()
# ---------------------------------------------------------------- moon
s=Scene('mo',7); r=random.Random(3)
s.add(BG('moon-bg'),''.join(an('twinkle',star(r.uniform(90,350),r.uniform(6,190),r.uniform(3,6),'#fff3cf'),-r.uniform(0,3)) for _ in range(12)))
halo=C(0,0,170,s.rad([(0,'#fff0bd',.75),(.6,'#ffe6a8',.45),(.72,'#ffdf9a',.18),(1,'#ffdf9a',0)]))
s.add(mv('mt',an('glow2',halo)+an('{{ mcls }}',op('calm',CI('moon-calm',208),.12)+op('ouch',CI('moon-ouch',208),.12)),.55))
s.add(mv('cap',op('co',an('plume',P('M-34 0C-60 -14 -92 -7 -128 0C-92 7 -60 14 -34 0Z',s.lin([(0,'#ffb24a',0),(1,'#fff2b8')],0,0,1,0)))+CI('moon-capsule',69),.08),1,'cubic-bezier(.25,.6,.45,1)'))
cw=172; ch=hh('moon-cannon',cw)
s.add(mv('fg',mv('rec',E(66,360,80,9,'#0a0614',opacity=.6,filter=s.blur(5))+IM('moon-cannon',-14,366-ch,cw),.16),.6))
sm=s.rad([(0,'#fff6e0',.95),(.6,'#f0c8b0',.6),(1,'#c98fa8',0)])
s.add(iff('boom',g(an('flash',C(0,0,34,s.rad([(0,'#fff'),(.35,'#ffe58a'),(1,'#ff8a2c',0)])))+''.join(an(f'blast{i}',C(0,0,17,sm)) for i in range(1,7)),f'translate(146 {372-ch+14:.0f})')))
s.add(iff('ouch',''.join(g(an('note2',star(0,0,9,'#ffe58a'),-i*.9),f'translate({x} {y})') for i,(x,y) in enumerate(((70,110),(40,170),(96,60))))))
A['moonshot']=s.out()
# ---------------------------------------------------------------- trench
s=Scene('tr',8); r=random.Random(4); PM=.031
wh=450; top=-wh*.178
sky=IM('trench-sky',-6,-306,370,296)
mask=f'<mask id="trm"><rect x="-10" y="{top:.0f}" width="380" height="470" fill="{s.lin([(0,"#000"),(.1,"#fff")])}"/></mask>'; s.defs.append(mask)
sea=g(IM('trench-bg',-4,top,366,wh),mask='url(#trm)')
rays=''.join(an('shaft',P(f'M{x} 4L{x+26} 4L{x+66+i*8} 190H{x-14+i*8}Z',s.lin([(0,'#fff7c8',.3),(1,'#fff7c8',0)])),-i*1.1) for i,x in enumerate((58,128,206)))
whale=an('cruise',CI('trench-sheet0',92)); 
jel=lambda x,y,w,d:g(an('pump',CI('trench-sheet2',w),d),f'translate({x} {y})')
sub=g(an('bob3',P('M20 2L120 -20V44L20 14Z',s.lin([(0,'#fff0a8',.55),(1,'#fff0a8',0)],0,0,1,0))+CI('trench-sheet1',58)),'translate(66 236)')
ang=g(an('bob3',glow(s,-34,-12,22,'#ffe28a',.8,'glow3')+CI('trench-sheet3',66),-1.2),'translate(290 286)')
pw=336; pk=IM('trench-peak',-pw/2,-8849*PM,pw,8849*PM+2)
wave=an('surf',S('M-20 2q14 -5 28 0'+'t28 0'*14,'#fff3d0',2,opacity=.75))+an('surf',S('M-34 9q14 -5 28 0'+'t28 0'*14,'#bff0e8',1.4,opacity=.55),-1.4)
rule=S(f'M340 0V{10935*PM:.0f}','#fff',1.2,opacity=.7)+''.join(S(f'M332 {n*2000*PM:.0f}H340','#fff',1.6)+txt(328,f'{n*2000*PM+4:.0f}','{{ d%d }}'%n,11,'#fff','end') for n in range(1,6))
tint=g(R(-10,0,380,10935*PM+30,s.lin([(0,'#17a3b4',.14),(.4,'#0a4f7a',.34),(1,'#02101f',.62)])))
bub=op('bu',''.join(an('rise2',C(x,y,z,'none',stroke='#dffcff',stroke_width=1,opacity=.8),-i*.5) for i,(x,y,z) in enumerate(((120,60,3),(150,100,2),(214,80,3.4),(236,130,2.4),(170,40,2.2),(196,150,3)))))
gap=(10935-8849)*PM
la=op('la',S(f'M179 {gap:.0f}H252M252 4V{gap-2:.0f}','#ffe58a',1.6)+P(f'M248 9L252 2L256 9ZM248 {gap-8:.0f}L252 {gap-1:.0f}L256 {gap-8:.0f}Z','#ffe58a')+pill(286,gap/2+2,'≈ 2 km',58,12,'#ffe58a'))
ship=g(an('rock2',BI('trench-ship',84)),'translate(54 7)')
s.add(mv('cam',sky+sea+rays+whale+jel(66,130,26,0)+jel(300,170,20,-.7)+jel(92,176,16,-.3)+mv('m',pk,.25)+box(-10,1,380,360,mv('m',P(f'M0 {-8849*PM:.0f}L{pw/2} 0H{-pw/2}Z','none'),.25)+tint)+ship+wave+bub+sub+ang+''.join(an('sink',C(r.uniform(20,330),r.uniform(120,320),r.uniform(.7,1.4),'#e8f8ff',opacity=.7),-r.uniform(0,9)) for _ in range(18))+rule+la,.25))
A['trench']=s.out()
# ---------------------------------------------------------------- troy
s=Scene('ty',9); r=random.Random(5); T0,TS=73.4,31.9; ROM=['IX','VIII','VII','VI','V','IV','III','II','I']
s.add(BG('troy-bg'))
for i in range(9): y=T0+i*TS; s.add(op(f'h{i}',box(0,round(y,1),358,TS+(8 if i==8 else .6),BG('troy-soil')+R(0,0,358,372,'#1a0c04',opacity=round(.12+i*.03,2))),.45))
for i in range(9): y=T0+(i+.5)*TS; s.add(op(f'k{i}',pill(23,y,ROM[i],38,12)))
s.add(mv('dg',E(0,-1,20,3,'#000',opacity=.45)+an('dig2',BI('troy-digger',40))+''.join(an('fallbit',C(x,y,1.5,'#e0b480'),-i*.24) for i,(x,y) in enumerate(((-20,-6),(-24,-10),(-16,-14)))),.45,'ease-in-out'))
s.add(op('k7',''.join(an('twinkle',star(x,T0+7*TS+y,5,'#fff3b0'),-i*.5) for i,(x,y) in enumerate(((44,12),(96,18),(130,10),(160,16),(284,12),(326,16))))))
A['troy']=s.out()
# ---------------------------------------------------------------- abba
s=Scene('ab',3); r=random.Random(6); X=[50,136,222,308]
dark=s.filt('<feColorMatrix type="matrix" values=".10 .06 .06 0 .07  .05 .05 .04 0 .02  .10 .08 .12 0 .13  0 0 0 1 0"/>',.02)
s.add(BG('abba-bg'),''.join(g(an('twinkle',star(x,y,z,'#fff'),d)) for x,y,z,d in((170,52,9,0),(188,68,6,-.7),(196,46,5,-1.2))))
s.add(''.join(an('shimw',E(r.uniform(40,320),r.uniform(80,240),r.uniform(2,4),2,r.choice(['#ffd9f4','#fff0b0','#d9c0ff']),opacity=.5),-r.uniform(0,3)) for _ in range(18)))
for i,x in enumerate(X):
    n='abba-letterA' if i in(0,3) else 'abba-letterB'; w=74 if i in(0,3) else 60; L=op(f'd{i}',g(CI(n,w),filter=dark),.25)+op(f'l{i}',an('glow3',C(0,0,52,s.rad([(0,'#ffb43c',.75),(1,'#ff8a2c',0)])))+CI(n,w),.25)
    s.add(g(mv('flip',L,.7) if i==1 else L,f'translate({x} 142)'))
SW=[46,45,38,48]
for i,x in enumerate(X):
    b=f'abba-sheet{i}'; w=SW[i]*1.24
    s.add(E(x,347,30,5,'#0a0220',opacity=.6),op(f'd{i}',g(g(BI(b,w),filter=dark),f'translate({x} 348)'),.25),op(f'l{i}',C(x,330,58,s.rad([(0,'#fff0c0',.55),(1,'#ffb0e0',0)]))+g(an('sing',BI(b,w),-i*.35),f'translate({x} 348)'),.25))
q=random.Random(8); s.add(iff('cf',''.join(an('conf',R(q.uniform(10,348),q.uniform(60,200),5,8,q.choice(['#ffd35c','#ff7ad0','#8fe4ff','#fff','#b98fff']),1),-q.uniform(0,3)) for _ in range(34))))
A['abba']=s.out()
# ---------------------------------------------------------------- memed
s=Scene('mm',10); r=random.Random(7)
s.add(BG('memed-bg'),glow(s,38,66,66,'#ffe28a',.6),an('soar2',CI('memed-sheet1',64)))
s.add(op('fi',glow(s,200,300,130,'#ff8a2c',.5,'glow3')+g(an('flame',BI('memed-fire',300)),'translate(196 366)')+g(an('flame',BI('memed-fire',150),-.3),'translate(110 262)')+''.join(an('rise2',C(x,y,1.8,'#ffc85a'),-i*.35) for i,(x,y) in enumerate(((190,300),(220,290),(250,300),(280,296),(310,310),(140,240),(165,236),(330,300)))),.6))
s.add(mv('m',E(4,-3,62,6,'#1c0a10',opacity=.45)+an('gallop',BI('memed-sheet0',150))+''.join(an('puff',C(x,-6,z,'#ffd9a8',opacity=.6),-i*.45) for i,(x,z) in enumerate(((-52,7),(-64,5),(-44,5),(-74,4)))),1.5,'ease-in-out'))
s.add(g(an('sway',BI('memed-sheet2',74)),'translate(326 380)'),g(an('sway',BI('memed-sheet2',56),-1.1),'translate(22 384)'))
A['memed']=s.out()
# ---------------------------------------------------------------- rain
s=Scene('ra',11); r=random.Random(9)
s.add(BG('rain-bg'),op('eve',BG('rain-night'),.6),mv('sun',an('glow2',C(0,0,52,s.rad([(0,'#fff3b0',.8),(1,'#ffd35c',0)])))+C(0,0,15,s.rad([(0,'#fffef0'),(.7,'#ffe88a'),(1,'#ffc94a')])),.3,'linear'))
gh=232; gw=gh*460/1367; gx=179-gw/2; gy=22; x0,x1=gx+gw*.215,gx+gw*.795; yb=gy+gh*.862
s.add(E(179,gy+gh-2,48,7,'#1c0e06',opacity=.5,filter=s.blur(3)))
wa=s.lin([(0,'#7fe0ff',.92),(1,'#1f7fc4',.88)])
s.add(R(x0,gy+8,x1-x0,yb-gy-8,'#dff4ff',opacity=.13),box(round(x0,1),gy+6,round(x1-x0,1),round(yb-gy-1,1),mv('wy',R(x0,yb,x1-x0,220,wa)+E(179,yb,(x1-x0)/2,3.2,'#d6f7ff'),.3,'linear')))
s.add(IM('rain-glass',gx,gy,gw,gh),op('heat',''.join(an('rise',S(f'M{x} {y}q5 -7 0 -14t0 -14','#fff',2,opacity=.28),-i*.7) for i,(x,y) in enumerate(((44,250),(96,232),(272,238),(318,256))))))
for mm in(10,20,30,40): y=yb-mm*4.6; s.add(S(f'M{x1-12:.0f} {y:.1f}H{x1:.0f}','#fff',2),pill(x1+34,y,f'{mm} mm',56,11.5))
A['rain']=s.out()
# ---------------------------------------------------------------- didgeridoo
s=Scene('di',12); r=random.Random(10); ly,lh=222,104
s.add(BG('didge-bg'),E(179,ly+lh-4,166,12,'#2a0a04',opacity=.55,filter=s.blur(5)))
s.add(IM('didge-hollow',6,ly,346,lh),box(0,ly-6,358,lh+12,mv('hx',box(0,ly-6,400,lh+12,mv('hy',IM('didge-solid',6,ly,346,lh),.12,'linear')),.12,'linear')))
s.add(op('ta',mv('tx',''.join(g(an('crawl',CI('didge-termite',w),-i*.13),f'translate({x} {ly+y})') for i,(x,y,w) in enumerate(((-6,34,30),(-16,52,34),(-4,70,30),(-34,42,26),(-38,64,28))))+''.join(an('fallbit',C(x,ly+y,1.7,'#ffe0a8'),-i*.2) for i,(x,y) in enumerate(((4,36),(6,52),(4,68),(2,44)))),.12,'linear'),.3))
s.add(op('wa',''.join(g(an('ringo',C(0,0,34,'none',stroke='#ffe6a8',stroke_width=2.4),-i*.6),f'translate(336 {ly+lh/2:.0f})') for i in range(4))+''.join(g(an('note2',note(s,c,z,'#fff0c0'),-i*.8),f'translate({x} {y})') for i,(x,y,c,z) in enumerate(((60,206,'♪',28),(140,190,'♫',32),(230,204,'♪',26),(290,180,'♫',28)))),.4))
A['didgeridoo']=s.out()
# ---------------------------------------------------------------- dictator
s=Scene('gd',13); r=random.Random(11)
s.add(BG('dictator-bg'),an('shimw',P('M128 60L232 60L320 372H40Z',s.lin([(0,'#fff',.2),(1,'#fff',0)]))))
mh=168; mw=mh*331/705
s.add(g(mv('hop',E(0,0,36,5,'#000',opacity=.5,filter=s.blur(2.5))+an('hop4',BI('dictator-sheet0',mw)),.6),'translate(178 356)'))
s.add(op('ga',g(mv('gy',an('float2',CI('dictator-sheet1',124)),.8,'cubic-bezier(.3,1.3,.5,1)'),'translate(178 116)'),.1))
s.add(op('pa',g(mv('ps',CI('dictator-pop',196),.35,'cubic-bezier(.2,1.5,.4,1)')+txt(0,10,'{{ w0 }}',34,'#111',w=800,stroke='#111',stroke_width=7)+txt(0,10,'{{ w0 }}',34,'#fff',w=800),'translate(178 116)'),.1))
s.add(an('scr',S('M120 0V372','#fff',.8,opacity=.4)),an('scr',S('M262 0V372','#000',.9,opacity=.4),-.6),R(0,0,W,H,s.rad([(0,'#000',0),(.65,'#000',0),(1,'#000',.55)],.5,.48,.72)))
A['balloon']=s.out()
# ---------------------------------------------------------------- carroll
s=Scene('lc',14); r=random.Random(12)
s.add(BG('carroll-bg'),op('dim',BG('carroll-night'),.7))
ck='#f2efe6'; bx=184
s.add(op('eq',txt(bx,56,'x² + y² = r²',21,ck,w=500,opacity=.92)+txt(bx-36,92,'a : b = c : d',14,ck,w=500,opacity=.8)+C(bx+46,108,20,'none',stroke=ck,stroke_width=1.6,opacity=.85)+S(f'M{bx+46} 108L{bx+60} 94M{bx+26} 108H{bx+66}',ck,1.3,opacity=.8)+S(f'M{bx-62} 140L{bx-20} 140L{bx-20} 108Z',ck,1.6,opacity=.85)+S(f'M{bx+27} 141q2 -2.4 5 -2h12M{bx+33} 139.4l-1.6 10.6M{bx+40} 139.4l.6 8.4q.4 2 2.6 1.6',ck,1.6,opacity=.85)+txt(bx+60,150,'r²',15,ck,w=500,opacity=.85),.4))
s.add(op('ali',g(an('float2',CI('carroll-sheet2',124)),f'translate({bx} 92)')+g(an('tumble',CI('carroll-cards',150)),'translate(180 178)')+''.join(an('twinkle',star(x,y,z,'#ffe9a0'),-i*.5) for i,(x,y,z) in enumerate(((112,40,7),(258,50,8),(120,150,6),(262,140,7),(50,60,4),(36,96,3)))),.4))
s.add(op('eve',glow(s,40,196,74,'#ffc45a',.6)))
s.add(mv('rb',an('hop4',BI('carroll-sheet1',96)),.8,'cubic-bezier(.3,1.3,.5,1)'))
s.add(g(an('breath',BI('carroll-sheet0',150)),'translate(172 380)'))
A['carroll']=s.out()
# ---------------------------------------------------------------- castle
s=Scene('ca',15); r=random.Random(13)
mk=''.join(S(f'M{250+(i%5)*9 if i%5<4 else 246} {(46+(i//5)*28) if i%5<4 else (62+(i//5)*28)}'+('v18' if i%5<4 else 'l40 -14'),'#f3e3c0',2.2,opacity=.85) for i in range(14))
s.add(BG('castle-p0'),op('s1',BG('castle-p1'),.5),op('ce',mk+motes(r,18,60,90,230,320)),op('s1',glow(s,176,186,46,'#ffc45a',.6,'glow3')))
s.add(op('s2',an('kb',BG('castle-p2'))+g(''.join(an('rain2',''.join(S(f'M{r.uniform(-10,400):.0f} {r.uniform(-40,340):.0f}l-6 22','#cfe0f0',1,opacity=.45) for _ in range(16)),-i*.3) for i in range(3)))+glow(s,74,34,40,'#ffc45a',.55,'glow3'),.5))
s.add(op('s3',an('kb',BG('castle-p3'))+''.join(an('twinkle',star(r.uniform(20,340),r.uniform(120,360),r.uniform(3,6),'#fff3c0'),-r.uniform(0,3)) for _ in range(16)),.5))
A['castle']=s.out()
# ---------------------------------------------------------------- crusoe
s=Scene('cr',16); r=random.Random(14)
s.add(BG('crusoe-bg'),mv('sun',an('glow2',C(0,0,54,s.rad([(0,'#fff3b0',.85),(1,'#ffd35c',0)])))+C(0,0,15,s.rad([(0,'#fffef0'),(.7,'#ffe88a'),(1,'#ffc94a')])),1))
s.add(op('dusk',R(0,0,W,H,s.lin([(0,'#ff7a4a',.34),(.5,'#d9508a',.2),(1,'#4a1c5a',.3)])),.8))
s.add(''.join(an('twinkle',star(r.uniform(20,330),r.uniform(116,144),r.uniform(2,4),'#fff'),-r.uniform(0,3)) for _ in range(12)))
ph=262; pw=ph*674/1498; px=92-pw/2; py=338-ph
s.add(E(92,337,34,6,'#3a1c08',opacity=.45,filter=s.blur(2)),IM('crusoe-post',px,py,pw),txt(92,py+ph*.375,'1659',20,'#3a1c08','middle',800))
kx=px+pw*.352
for i in range(5):
    y=py+ph*(.475+i*.096); s.add(op(f'n{i}',P(f'M{kx-1:.1f} {y-4:.1f}L{kx+19:.1f} {y:.1f}L{kx-1:.1f} {y+4:.1f}Z','#1c0c04')+S(f'M{kx:.1f} {y+4.4:.1f}L{kx+19:.1f} {y+.6:.1f}','#ffd9a0',1.1)+R(kx-47,y-11,42,22,'#fffaf0',11)+txt(kx-26,round(y+4.2,1),'{{ w%d }}'%i,12,'#2a1a10')))
s.add(g(E(0,-2,40,6,'#3a1c08',opacity=.45,filter=s.blur(2))+an('breath',BI('crusoe-sheet0',116)),'translate(210 338)'))
s.add(g(E(0,-1,18,4,'#3a1c08',opacity=.4,filter=s.blur(1.5))+an('hop3',BI('crusoe-sheet2',52)),'translate(172 366)'))
s.add(op('fa',mv('fx',g(E(0,-2,26,5,'#3a1c08',opacity=.45,filter=s.blur(2))+an('breath',BI('crusoe-sheet1',66)),'translate(304 344)'),1.1),.6))
A['crusoe']=s.out()
# ---------------------------------------------------------------- wilhelm
s=Scene('wh',17); r=random.Random(15)
for i in range(3): s.add(op(f'a{i}',an('kb',BG(f'wilhelm-p{i}')),.4))
s.add(op('a0',''.join(an('hop5',C(x,y,z,'#ffe9b0',opacity=.8),-i*.2) for i,(x,y,z) in enumerate(((60,214,2.4),(90,222,2),(150,216,2.6),(200,220,2),(250,218,2.4),(120,226,1.8))))))
s.add(op('a2',''.join(an('twinkle',C(r.uniform(10,350),r.uniform(20,250),r.uniform(1,2.2),'#9fe4ff'),-r.uniform(0,3)) for _ in range(20))))
dw=346; dh=dw*350/1100; dx,dy=6,368-dh; sx,sy,sw,sh=dx+dw*.212,dy+dh*.355,dw*.738,dh*.42
s.add(R(0,250,W,122,s.lin([(0,'#0a0604',0),(1,'#0a0604',.75)])),E(179,366,160,6,'#000',opacity=.6,filter=s.blur(3)),IM('wilhelm-desk',dx,dy,dw))
wv=[.1,.16,.14,.2,.5,.8,.35,.6,.95,.7,.62,.8,1,.66,.9,.55,.75,.5,.85,.95,.6,.4,.7,.5,.32,.55,.42,.28,.36,.2,.3,.16,.22,.12,.16,.1]
s.add(''.join(an('wave',R(sx+6+i*(sw-12)/36,sy+sh/2-v*sh*.44,3.6,v*sh*.88,s.lin([(0,'#d8ffe8'),(1,'#4fe0a0')]) if i==0 else '#8af5c4',1.8),-i*.07) for i,v in enumerate(wv)))
s.add(an('glow3',C(dx+dw*.117,dy+dh*.565,26,s.rad([(0,'#ffd98a',.5),(1,'#ffd98a',0)]))))
A['wilhelm']=s.out()
# ---------------------------------------------------------------- capitals
import capitals as cp
s=Scene('cq',18); cl=s.clip(P(cp.sa,'#fff')); X_,Y_=cp.X,cp.Y
nb=line(cp.I_[::-1])+f'L{f1(X_(16.45))} {f1(Y_(-28.6))}L8 150L4 -10H368V{f1(Y_(-26.4))}L{f1(X_(32.85))} {f1(Y_(-26.85))}Z'; cn=s.clip(P(nb,'#fff'))
gr=s.filt('<feColorMatrix type="matrix" values=".42 .32 .14 0 .22  .36 .34 .14 0 .19  .28 .28 .16 0 .13  0 0 0 1 0"/>',.02)
s.add(BG('capitals-sea'),''.join(P(line(cp.C_),'none',stroke='#bff2f4',stroke_width=w,stroke_linejoin='round',opacity=o,filter=s.blur(b)) for w,o,b in((34,.25,5),(16,.4,3),(7,.75,1.2))))
s.add(g(g(BG('capitals-land'),filter=gr),clip_path=cn),P(cp.sa,'#04162e',transform='translate(5 8)',opacity=.6,filter=s.blur(3)),P(cp.sa,'#6e3f1c',transform='translate(1.6 4.4)'),g(BG('capitals-land'),clip_path=cl),P(cp.sa,'none',stroke='#fff2cc',stroke_width=1.6,opacity=.95))
cl2=s.clip(P(cp.lp,'#fff')); s.add(g(g(BG('capitals-land'),filter=gr),clip_path=cl2),P(cp.lp,'none',stroke='#fff2cc',stroke_width=1.3,opacity=.9))
s.add(g(an('breath',BI('capitals-animals0',44)),'translate(318 118)'),g(an('hop3',BI('capitals-animals1',34)),'translate(112 206)'),g(an('rock2',BI('capitals-animals2',62)),'translate(38 236)'),g(an('bob3',BI('capitals-animals3',52)),'translate(306 334)'))
CT=[('Pretoria',28.2,-25.75,124,0,82),('Cape Town',18.45,-33.9,118,24,88),('Bloemfontein',26.2,-29.1,104,0,106)]
pt=[(X_(a)+dx,Y_(b)) for _,a,b,_,dx,_ in CT]
s.add(S(f'M{pt[0][0]:.0f} {pt[0][1]:.0f}L{pt[2][0]:.0f} {pt[2][1]:.0f}L{pt[1][0]:.0f} {pt[1][1]:.0f}','#fff8e0',2.6,stroke_dasharray='.1 7',opacity=.95))
for i,(n,a,b,w,_,lw) in enumerate(CT):
    x,y=pt[i]; s.add(g(an('bob',P('M0 0C-3 -9 -11 -13 -11 -22A11 11 0 1 1 11 -22C11 -13 3 -9 0 0Z','#e8402c',stroke='#7a1410',stroke_width=1)+C(0,-22,4.4,'#fff')),f'translate({x:.0f} {y:.0f})'))
for i,(n,a,b,w,_,lw) in enumerate(CT):
    x,y=pt[i]; s.add(g(op(f'a{i}',C(0,-24,72,s.rad([(0,'#fff2b8',.8),(1,'#fff2b8',0)])),.3)+f'<g style="transform-origin: 0px 0px; transform: {{{{ b{i} }}}}; transition: transform .45s cubic-bezier(.3,1.4,.5,1)">'+g(BI(f'capitals-sheet{i}',w),filter=s.shadow(3,4,3,'#1a0c04',.6))+'</g>',f'translate({x:.0f} {y:.0f})'))
s.add(''.join(pill(round(x),round(y)+16,c[0],c[5]) for c,(x,y) in zip(CT,pt)))
A['capitals']=s.out()
# ---------------------------------------------------------------- emoji
import emoji as em
s=Scene('eo',19); r=random.Random(16)
s.add(BG('emoji-bg'),an('glow2',C(222,68,46,s.rad([(0,'#fff0d8',.6),(1,'#fff0d8',0)]))),''.join(glow(s,x,y,26,'#ffb05a',.5,'glow3',-i*.4) for i,(x,y) in enumerate(((28,40),(85,40),(144,32),(192,18)))))
g0=em.W0[len(em.paper('','',0)):]; g1=em.W1[len(em.paper('','',0)):]
sc=lambda gl,t:g(IM('emoji-scroll',-58,-68,116),filter=s.shadow(3,6,5,'#0a0414',.55))+g(gl,'translate(0 6) scale(.92)')+pill(0,74,'{{ %s }}'%t,86)
s.add(op('w0',g(mv('ta',sc(g0,'t0'),.7,'cubic-bezier(.3,1.3,.5,1)')+mv('tb',sc(g1,'t1'),.7,'cubic-bezier(.3,1.3,.5,1)'),'translate(187 176)'),.35))
def pix(rows,cols,x0,y0,a):
    return ''.join(an('popin',''.join(R(x0+i*a+.3,y0+j*a+.3,a-.6,a-.6,cols[ch],.8) for i,ch in enumerate(row) if ch!='.'),j*.055) for j,row in enumerate(rows))
PW=220; PX,PY=98,4; ph=hh('emoji-phone',PW); SS=.2265*ph; SX=PX+PW*.3665-SS/2; SY=PY+.18*ph
a=SS/13; X0=SX+a/2; Y0=SY+a/2
f=E(PX+PW/2,PY+hh('emoji-phone',PW)-2,60,8,'#000',opacity=.6,filter=s.blur(4))+IM('emoji-phone',PX,PY,PW)
f+=iff('p1',pix(em.heart,{'K':'#24401c','Y':'#f7b91c','P':'#ff7a7a'},X0,Y0,a))+iff('p2',pix([q.replace('KB','KK') for q in em.umb],{'K':'#24401c','R':'#e2483c','W':'#ffb0a0','B':'#3a8ae0'},X0,Y0,a))+pill(179,340,'{{ t2 }}',112,12.5)
s.add(op('w1',f,.35))
s.add(''.join(an('petal',g(P('M0 0C-5 -3 -5 -9 0 -11C5 -9 5 -3 0 0Z','#ffc4dc' if i%2 else '#ff9ac4'),f'translate({x} {y}) rotate({i*50}) scale({z})'),-i*.9) for i,(x,y,z) in enumerate(((60,60,.9),(120,40,.8),(200,30,1),(270,70,.9),(330,50,1.1),(350,130,.8),(160,120,.7),(300,150,.9)))))
A['emoji']=s.out()
# ---------------------------------------------------------------- anthem
import anthem as aa
s=Scene('an',20); r=random.Random(17)
fl=lambda f:g(g(f,'translate(-179 -84)'),'translate(180.5 85) scale(1.4)')
shine=P('M85 46H190L130 124H85Z','#fff',opacity=.08)
s.add(op('a0',an('kb',BG('anthem-p0')+fl(aa.trf)+shine),.45),op('a1',an('kb',BG('anthem-p1')+fl(aa.esf)+shine),.45))
s.add(glow(s,36,28,60,'#fff3d0',.5,'shimw'),glow(s,322,28,60,'#fff3d0',.5,'shimw',-1.2))
s.add(op('a0',''.join(g(an('note2',note(s,c,z,'#ffe9a8'),-i*.6),f'translate({x} {y})') for i,(x,y,c,z) in enumerate(((44,168,'♪',26),(112,160,'♫',28),(186,152,'♪',28),(256,162,'♫',26),(322,170,'♪',26)))),.3))
q=random.Random(5); s.add(op('a0',''.join(an('conf',R(q.uniform(6,350),q.uniform(60,200),4,7,q.choice(['#fff','#e0222c','#ffd35c']),1),-q.uniform(0,3)) for _ in range(20)),.3))
A['anthem']=s.out()
# ---------------------------------------------------------------- leave
s=Scene('lv',21); r=random.Random(18)
s.add(BG('leave-bg'),glow(s,290,110,60,'#ffd08a',.6))
gdh=122; gdw=gdh*899/1512
s.add(op('gate',IM('leave-door',62-gdw/2,300-gdh,gdw),.35))
for n in range(4,-1,-1): b=f'leave-sheet{n}'; s.add(op(f'po{n}',mv(f'p{n}',E(0,-1,16,3,'#1a1428',opacity=.45)+an('walk',BI(b,92*SZ[b][0]/SZ[b][1]),-n*.17),.6,'ease-out'),.3))
s.add(g(R(-23,-26,46,54,'#1a1020',6,opacity=.4,transform='translate(2 3)')+R(-23,-26,46,54,'#fffaf0',6)+P('M-23 -12V-20Q-23 -26 -17 -26H17Q23 -26 23 -20V-12Z','#d4342c')+C(-11,-26,2.4,'#5a4a4a')+C(11,-26,2.4,'#5a4a4a')+txt(0,14,'{{ day }}',20,'#21170f','middle',800),'translate(322 40)'))
s.add(''.join(an('flake',C(r.uniform(0,350),r.uniform(0,290),r.uniform(1,2.6),'#fff',opacity=.9),-r.uniform(0,5)) for _ in range(34)))
A['leave']=s.out()
# ---------------------------------------------------------------- mehter
s=Scene('mh',22); r=random.Random(19); KY=302
s.add(BG('mehter-bg'),glow(s,107,140,50,'#ffd98a',.5))
s.add(op('la',C(92,232,100,s.rad([(0,'#ffdf9a',.45),(1,'#ffdf9a',0)]))),op('ra',C(266,232,100,s.rad([(0,'#ffdf9a',.45),(1,'#ffdf9a',0)]))))
def man(i,x,c,d): b=f'mehter-sheet{i}'; return g(E(0,-2,24,4,'#000',opacity=.55,filter=s.blur(1.5))+an('{{ %s }}'%c,BI(b,142*SZ[b][0]/SZ[b][1]),d),f'translate({x} 296)')
s.add(op('lo',man(0,54,'lc',0)+man(1,130,'lc',-.8),.4),op('ro',man(2,222,'rc',-.4)+man(3,300,'rc',-1.1),.4))
iv=s.lin([(0,'#d9cdb4'),(.12,'#fffdf4'),(.85,'#f4ead4'),(1,'#b8a888')]); eb=s.lin([(0,'#4a3f44'),(.12,'#17110f'),(.86,'#2a211f'),(1,'#5a4d4d')]); gd=s.lin([(0,'#ffe9a8'),(1,'#ff9a3c')]); kw=W/8
s.add(R(0,KY-7,W,8,s.lin([(0,'#7a1c1c'),(1,'#3a0808')])),S(f'M0 {KY-7}H{W}','#e8b84a',1.6),R(0,KY,W,80,'#0c0605'))
wk=lambda i,f=None:R(i*kw+.9,KY+1,kw-1.8,74,f or iv,3)
s.add(''.join(wk(i) for i in range(8)))
L,Rr=(0,2),(4,5,7)
s.add(op('la',''.join(an('{{ kl }}',wk(i,gd),-j*.45) for j,i in enumerate(L)),.25),op('ra',''.join(an('{{ kr }}',wk(i,gd),-j*.3) for j,i in enumerate(Rr)),.25))
s.add(''.join(R((i+1)*kw-12.5,KY+1,25,43,'#000',3,opacity=.4,transform='translate(2 2)')+R((i+1)*kw-12.5,KY,25,43,eb,3)+R((i+1)*kw-8.5,KY+2,17,33,'#fff',2,opacity=.09) for i in(0,1,3,4,5)))
s.add(op('rn',''.join(g(an('note2',note(s,c,z,'#fff3cf'),-i*.7),f'translate({x} {y})') for i,(x,y,c,z) in enumerate(((228,150,'♪',26),(262,138,'♫',28),(306,150,'♪',26)))),.3),op('la',''.join(g(an('ringo',C(0,0,18,'none',stroke='#ffe08a',stroke_width=2.4),d),f'translate({x} {y})') for x,y,d in((62,232,0),(130,216,-.9)))+''.join(an('twinkle',star(x,y,z,'#fff6c0'),-i*.3) for i,(x,y,z) in enumerate(((106,206,7),(152,204,7)))),.3))
A['mehter']=s.out()
# ---------------------------------------------------------------- bones
import bones as bo
s=Scene('bo',23); r=random.Random(20)
s.add(BG('bones-bg'),C(122,146,104,s.rad([(0,'#ffd8a0',.3),(1,'#ffd8a0',0)])))
tone=s.rad([(0,'#fff8e0',.5),(.45,'#fff8e0',0),(.8,'#6a3c14',.35),(1,'#3a1c08',.75)],-22,-30,120,True); sh=s.shadow(2,4,3,'#1c0208',.7)
def bone(d): c=s.clip(P(d,'#fff')); return g(g(IM('bones-tex',-92,-104,184,212)+R(-92,-104,184,212,tone),clip_path=c),filter=sh)+P(d,'none',stroke='#5e3a18',stroke_width=1.1,opacity=.75,stroke_linejoin='round')
sk=op('mem',bo.mem,.4)+mv('oc',bone(bo.OC),.35)+mv('pl',bone(bo.PL),.35)+mv('pr',bone(bo.PR),.35)+mv('fl',bone(bo.FL),.35)+mv('fr2',bone(bo.FR),.35)+op('cl',g(IM('bones-tex',-30,-60,60,69),clip_path=s.clip(P('M0 -39L10 -26L9 -18L0 -9L-9 -18L-10 -26Z','#fff'))),.4)+op('ft',an('pump',P('M0 -40L11 -23L0 -6L-11 -23Z','#ff9a8a',stroke='#fff',stroke_width=1.6))+an('ringo',C(0,-23,13,'none',stroke='#ffe08a',stroke_width=2)),.4)
s.add(g(mv('sk',sk,.4),'translate(122 142)'))
VW=[72,59,48,39,31]
s.add(g(''.join(mv(f'v{i}',g(IM(f'bones-sheet{i}',-VW[i]/2,0,VW[i]),filter=s.shadow(1,3,2,'#1c0208',.7)),.4) for i in range(4,-1,-1)),'translate(290 62)'))
br=s.lin([(0,'#fff0b8'),(.5,'#e8b84a'),(1,'#a8701c')]); plate=lambda x,y,w:R(x-w/2+1,y+2,w,22,'#02080c',4,opacity=.5)+R(x-w/2,y,w,22,br,4,stroke='#7a4a10',stroke_width=1)
s.add(plate(122,246,146)+txt(122,261.4,'{{ w0 }}',11.5,'#3a1c08','middle',800),plate(290,246,100)+txt(290,261.2,'{{ w1 }}',10.6,'#3a1c08','middle',800))
s.add(g(E(2,17,60,6,'#000',opacity=.5,filter=s.blur(2))+R(-58,-20,116,38,br,7,stroke='#7a4a10',stroke_width=1.4)+R(-52,-14,104,26,'#2a0c14',4),'translate(179 346)')+txt(179,351.4,'{{ cnt }}',18,'#ffe8a8','middle',800),motes(r,12,20,80,340,300))
A['bones']=s.out()
# the scenes made later
import scenes2,scenes3
A.update(scenes2.A); A.update(scenes3.A)
