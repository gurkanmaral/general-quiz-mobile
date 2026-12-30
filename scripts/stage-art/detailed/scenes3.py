from lib import *
import json as _json; from pathlib import Path
AN=_json.loads((Path(__file__).parent/'anchors.json').read_text())
A={}
def cyc(base,w,cls,flip=False,foot=False):
    """three painted poses shown in turn, held together at the body; w = width of pose 0"""
    fr=[f'{base}{i}' for i in range(3)]; k=w/SZ[fr[0]][0]; o=''
    for c,n in zip(cls,fr): p=IM(n,-AN[n][0]*SZ[n][0]*k,-AN[n][1]*SZ[n][1]*k,SZ[n][0]*k); o+=an(c,p) if len(cls)>1 else p # a single pose stands still
    if foot: o=g(o,f'translate(0 {-max((1-AN[n][1])*SZ[n][1]*k for n in fr):.1f})')
    return g(o,'scale(-1 1)') if flip else o
RUN=('fr1','fr2','fr3'); GUL=('gf1','gf2','gf3'); MED=('mf1','mf2','mf3')
# ---------------------------------------------------------------- jellyfish
s=Scene('jf',41); r=random.Random(31)
s.add(BG('jellyfish-bg'))
s.add(''.join(an('shaft',P(f'M{x} 0L{x+wd} 0L{x+wd+150} 330L{x+96} 330Z',s.lin([(0,'#d8fff0',.30),(.7,'#d8fff0',.06),(1,'#d8fff0',0)]),filter=s.blur(7)),d) for x,wd,d in ((24,36,0),(86,26,-1.5),(142,44,-2.9))))
s.add(g(an('school',''.join(IM('jellyfish-fish',x,y,w,opacity=.42) for x,y,w in ((0,0,17),(24,9,14),(13,22,15),(44,-4,12),(52,18,16),(76,6,13),(88,24,12))),-9),'translate(0 214)'))
s.add(motes(r,20,8,20,350,300,'#dffcff',.75,'sink',(.5,1.3),9))
bub=lambda x,y,z,d:g(an('bubl',C(0,0,z,'#cff6ff',opacity=.18)+C(0,0,z,'none',stroke='#eaffff',stroke_width=.7,opacity=.9)+C(-z*.35,-z*.35,z*.22,'#fff'),d),f'translate({x} {y})')
s.add(''.join(bub(x,y,z,d) for x,y,z,d in ((46,300,2.2,0),(52,312,1.4,-2.2),(40,306,1.7,-4.1),(318,304,2,-1.2),(326,292,1.3,-3.4),(312,310,1.6,-5))))
PX,PY=188,321
s.add(E(PX,PY-1,54,6,'#031c2c',opacity=.5,filter=s.blur(4)))
s.add(mv('pol',op('po',an('sway',BI('jellyfish-polyp',156)),.6),.9))
buds=((-48,-74),(-8,-112),(26,-98),(54,-74),(18,-52),(-30,-96))
s.add(op('yo',''.join(g(an('jrise' if i%2==0 else 'jrise2',cyc('jellyfish-young',36+5*(i%3),MED),-i*1.25),f'translate({PX+x} {PY+y})') for i,(x,y) in enumerate(buds))
 +g(an('bob3',C(0,4,46,s.rad([(0,'#c8fbff',.34),(.5,'#9fe8ff',.14),(1,'#9fe8ff',0)]))+cyc('jellyfish-young',74,MED)),'translate(104 128)'),.6))
mw=164; med=lambda n:IM(n,-mw/2,-mw*.265,mw)
halo=C(0,10,104,s.rad([(0,'#c8fbff',.30),(.5,'#9fe8ff',.12),(1,'#9fe8ff',0)]))
s.add(mv('pos',op('ad',an('bob3',halo+an('jpulse',med('jellyfish-medusa'))),.5)+op('hu',an('bob3',med('jellyfish-hurt')),.5)+op('ba',an('ooze',CI('jellyfish-ball',74)),.5),.9))
s.add(op('fo',mv('fi',an('swimm',CI('jellyfish-fish',92)),.7,'cubic-bezier(.2,.7,.3,1)'),.35))
bx,by,bh=190,96,47
s.add(op('ad',S(f'M{bx-bh} {by}H{bx+bh}M{bx-bh} {by-5}V{by+5}M{bx+bh} {by-5}V{by+5}','#fffaf0',1.6,opacity=.95)+pill(bx,by-20,'{{ mm }}',70,12),.4))
s.add(vig(s,'#01203a',.5),pill(80,26,'{{ nm }}',136))
A['jellyfish']=s.out()
# ---------------------------------------------------------------- lighthouse
s=Scene('lh',42); r=random.Random(32); LX,LY=270,64
s.add(BG('lighthouse-bg'),op('n',BG('lighthouse-night'),.8),op('r',an('quake',IM('lighthouse-ruin',-5,-5,W+10,H+10)),.8),op('f',BG('lighthouse-fort'),.8))
OUT='M270 8L263 30L258 46L256 78L248 84L250 130L232 132L234 142L226 240L312 240L304 142L306 132L288 130L290 84L284 78L282 46L277 30Z'
s.add(op('gh',P(OUT,'#fff',opacity=.10)+P(OUT,'none',stroke='#fff',stroke_width=1.5,stroke_dasharray='4 4',stroke_linejoin='round',opacity=.85),.8))
gull=lambda cls,y,w,d,flip=False:g(an(cls,cyc('lighthouse-gulls',w,GUL,flip),d),f'translate(0 {y})')
spark=lambda n,c='#fff':''.join(an('twinkle',star(r.uniform(6,350),r.uniform(292,366),r.uniform(2,4.2),c),-r.uniform(0,3)) for _ in range(n))
ship=lambda n,d,extra='',wk=.34:an('sail2',g(an('rock2',E(-4,-1,46,2.6,'#fff',opacity=wk)+BI(n,86)+extra),'translate(0 364)'),d)
# day
lab=lambda x,y,hole,tx,w=84:S(f'M{x+w/2} {y}H{tx}','#fffaf0',1.5,opacity=.95)+C(tx,y,2.6,'#fffaf0')+pill(x,y,hole,w,12)
s.add(op('d',spark(12)+glow(s,LX,LY,26,'#fff8d0',.9)+an('twinkle',star(LX,LY,13,'#fff'))+gull('gull',206,26,-3)+gull('gull2',34,22,-9,True)+ship('lighthouse-ship',-13)
 +lab(188,64,'{{ t3 }}',256)+lab(184,112,'{{ t2 }}',250)+lab(172,190,'{{ t1 }}',228)
 +S('M338 8V268M332 8H344M332 268H344','#fffaf0',1.6,opacity=.95)+pill(300,288,'{{ hm }}',104,12),.6))
# night
bl1=s.blur(1)
rays=''.join(P(f'M0 0L{170*math.cos(a-.07):.1f} {170*math.sin(a-.07):.1f}L{170*math.cos(a+.07):.1f} {170*math.sin(a+.07):.1f}Z',s.rad([(0,'#ffd27a',.42),(.6,'#ffd27a',.10),(1,'#ffd27a',0)],0,0,170,user=True)) for a in (i*2*pi/9 for i in range(9)))
flame=g(an('flame',P('M-6 6C-10 -3 -3 -7 0 -17C3 -7 10 -3 6 6Z','#ff8a1e')+P('M-3.6 6C-6 0 -1.5 -3 0 -10C1.5 -3 6 0 3.6 6Z','#ffd24a')+P('M-1.6 6C-3 2 -.6 0 0 -4C.6 0 3 2 1.6 6Z','#fffbe0')),f'translate({LX} {LY+6})')
s.add(op('n',''.join(an('twinkle',C(r.uniform(4,354),r.uniform(4,250),r.uniform(.6,1.4),'#fff'),-r.uniform(0,3)) for _ in range(30))
 +g(an('spin3',rays),f'translate({LX} {LY})',filter=s.blur(2.5))+glow(s,LX,LY,96,'#ffb040',.7)+glow(s,LX,LY,30,'#fff2c0',.95,'glow3')+flame
 +''.join(an('shim',E(LX-8+r.uniform(-16,16),y,r.uniform(12,28),1.3,'#ffd88a',opacity=.8,filter=bl1),-r.uniform(0,3)) for y in range(298,368,7))
 +''.join(an('twinkle',C(x,271.5,1.1,'#ffd27a'),-i*.5) for i,x in enumerate((8,22,31,47,60,78,95)))
 +ship('lighthouse-shipn',-13,glow(s,36,-20,13,'#ffd070',.95,'glow3')+C(36,-20,1.6,'#fff6d0'),.12),.8))
# earthquake
stone=lambda w,c:P(f'M{-w} {-w*.5}L{w*.7} {-w*.7}L{w} {w*.4}L{-w*.6} {w*.7}Z',c,stroke='#7a5630',stroke_width=.6,stroke_linejoin='round')+P(f'M{-w} {-w*.5}L{w*.7} {-w*.7}L{w*.3} {-w*.25}L{-w*.75} {-w*.1}Z','#eccf98')+P(f'M{w} {w*.4}L{-w*.6} {w*.7}L{-w*.3} {w*.3}L{w*.6} {w*.1}Z','#946a3c',opacity=.8)
s.add(op('r',''.join(g(an('tumb' if i%2==0 else 'tumb2',stone(z,c),-d),f'translate({x} {y})') for i,(x,y,z,c,d) in enumerate(((236,186,5,'#d9b077',0),(296,180,6,'#e0b980',.15),(262,196,4,'#cfa468',.3),(310,204,4.5,'#dcb47a',.1),(226,206,3.6,'#d2a86e',.4))))
 +''.join(g(an('dust',E(0,0,z,z*.5,s.rad([(0,'#f6e2ba',1),(.5,'#f0d8ac',.6),(1,'#f0d8ac',0)])),-d),f'translate({x} {y})') for x,y,z,d in ((230,244,30,0),(300,242,34,.2),(266,206,24,.1),(206,268,22,.3))),.8))
# today
s.add(op('f',spark(12)+gull('gull',96,28,-5)+gull('gull2',52,22,-12,True)+g(an('bob3',E(0,-1,48,4,'#fff',opacity=.4)+BI('lighthouse-boat',96)),'translate(104 352)')
 +''.join(g(an('ringo',E(0,0,26,4,'none',stroke='#fff',stroke_width=1,opacity=.7),-d),'translate(104 352)') for d in (0,1.2)),.8))
s.add(pill(66,26,'{{ yr }}',112))
A['lighthouse']=s.out()
# ---------------------------------------------------------------- emu
s=Scene('em',43); r=random.Random(33)
s.add(BG('emu-bg'),motes(r,10,10,90,350,280,'#fff6d0',.8))
def bird(i,x,y,h,flip=False,tuft=True):
    n=f'emu-stand{i}'; w=h*SZ[n][0]/646; b=BI(n,w,flip)
    far=h<30 # too small to see it move: part of the still picture
    if far: pass
    elif i==0: b=an('peck',b)
    elif i==1: b=an('hop3',b)
    o=g(b,f'translate({x} {y})')
    if tuft: tw=h*1.5; t=IM('emu-tuft',-tw/2,-tw*.2,tw); o+=g(t if far else an('wsway',t,-(x%7)*.3),f'translate({x} {y+h*.03:.1f})')
    return o
# the flock in the wheat (steps 0 and 3)
flock=[(0,118,118,17,0),(2,168,114,16,1),(1,238,120,18,0),(0,300,116,16,1),(1,86,146,27,1),(0,198,150,28,0),(2,286,146,26,0),(2,140,196,50,0),(0,236,202,52,1),(1,318,198,50,0)]
s.add(op('fl',''.join(bird(i,x,y,h,bool(f)) for i,x,y,h,f in flock),.5))
aw=178; ah=hh('emu-army',aw); ax,ay=4,358-ah; mz=(ax+aw*.995,ay+ah*.452)
shadow=lambda x,y,w:E(x,y,w,w*.13,'#3a1206',opacity=.4,filter=s.blur(3))
# 0 they arrive
s.add(op('s0',bird(0,236,264,84,False)+bird(2,316,258,80,True)+shadow(ax+aw*.47,357,aw*.44)+IM('emu-army',ax,ay,aw),.5))
# 1 fire: the flock splits and runs
flee1=lambda cls,x,y,w,d,flip:g(an(cls,E(0,0,w*.36,w*.05,'#3a1206',opacity=.3)+(an('lope',cyc('emu-run',w,RUN,flip,True),-d) if w>50 else cyc('emu-run',w,('fr1',),flip,True)),-d),f'translate({x} {y})')
flee=lambda cls,x,y,w,d,flip:flee1(cls,x,y,w,d,flip)+flee1(cls,x+(9 if flip else -9),y+w*.05,w*.94,d+(1.45 if flip else 1.3),flip)
dustp=lambda x,y,z,d,c='#e9b98a':g(an('spurt',E(0,0,z,z*.6,s.rad([(0,c,.95),(1,c,0)])),-d),f'translate({x} {y})')
s.add('<sc-if value="{{ s1 }}">'+g(flee('fleeL',196,130,15,.3,True)+flee('fleeR',170,142,19,1.4,False)+flee('fleeL',250,178,30,1.9,True)+flee('fleeR',110,190,34,.7,False)
 +''.join(dustp(x,y,z,d) for x,y,z,d in ((214,214,9,0),(268,236,11,.3),(176,244,10,.55),(300,196,7,.2),(240,268,12,.7)))
 +flee('fleeL',318,252,56,1.1,True)+flee('fleeR',150,270,64,2.2,False)
 +g(an('wsway',IM('emu-tuft',-30,226,230))+an('wsway',IM('emu-tuft',160,228,230),-1.2))
 +''.join(g(g(an('bolt',S('M0 0L26 0','#fff6c0',1.8,opacity=.9),-d),'translate(190 0)'),f'translate({mz[0]:.0f} {mz[1]:.0f}) rotate({a})') for a,d in ((-15,0),(-24,.45),(-19,.9)))
 +''.join(dustp(x,y,z,d,'#d98a5a') for x,y,z,d in ((232,318,9,.1),(292,304,8,.5),(330,326,10,.8)))
 +flee('fleeR',214,338,104,.9,False)
 +shadow(ax+aw*.47,357,aw*.44)+an('st1',IM('emu-army',ax,ay,aw))
 +g(an('muzz',star(9,0,13,'#fff3a0')+C(6,0,5,'#fff')),f'translate({mz[0]:.1f} {mz[1]:.1f})')
 +''.join(g(an('shell',R(-2.2,-1,4.4,2,'#e8b84a',1),-d),f'translate({ax+aw*.62:.0f} {ay+ah*.43:.0f})') for d in (0,.17,.34)))+'</sc-if>') # only there on its step: too much moves to keep it running unseen
# 2 the truck
tw=204; th=hh('emu-truck',tw); tx=9
streak=lambda y,d,c='#fff4d8':g(an('streak',S('M0 0H46',c,1.6,opacity=.7),-d),f'translate({r.uniform(120,330):.0f} {y})')
puff=lambda x,y,z,d:g(an('puff',E(0,0,z,z*.62,s.rad([(0,'#e6a877',.9),(1,'#e6a877',0)])),-d),f'translate({x} {y})')
runner=lambda x,y,w,d:g(an('gain',E(0,0,w*.36,w*.05,'#3a1206',opacity=.35)+puff(-w*.42,-4,w*.16,d)+puff(-w*.5,-2,w*.12,d+.9)+an('lope',cyc('emu-run',w,RUN,False,True),-d),-d*2),f'translate({x} {y})')
s.add('<sc-if value="{{ s2 }}">'+g(''.join(streak(y,d) for y,d in ((296,0),(312,.2),(330,.45),(346,.1),(362,.55),(304,.35)))
 +runner(334,306,54,.2)+runner(258,324,78,.4)
 +''.join(puff(x,y,z,d) for x,y,z,d in ((tx+30,352,15,0),(tx+10,348,12,.6),(tx+44,354,10,1.2),(tx+112,354,11,.9)))
 +shadow(tx+tw/2,357,88)+an('jolt',IM('emu-truck',tx,358-th,tw))+runner(290,362,108,.75))+'</sc-if>') # only there on its step: too much moves to keep it running unseen
# 3 the result
s.add(op('s3',bird(0,198,264,70,True)+shadow(ax+aw*.47,357,aw*.44)+IM('emu-lost',ax,ay,aw)
 +''.join(E(x,y,2.4,1.1,'#e8b84a',transform=f'rotate({a} {x} {y})')+E(x-.5,y-.4,1,.4,'#fff3c0',transform=f'rotate({a} {x} {y})') for x,y,a in ((r.uniform(118,206),r.uniform(352,367),r.uniform(-40,40)) for _ in range(22)))
 +shadow(296,358,44)+bird(1,296,360,150,False,False)+shadow(226,349,30)+bird(0,226,350,84,False,False),.5))
s.add(pill(179,26,'{{ tag }}',190))
A['emu']=s.out()
