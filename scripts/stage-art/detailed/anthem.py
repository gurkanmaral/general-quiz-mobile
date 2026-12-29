from lib import *
s=Scene('an',24); r=s.r; q=random.Random(15)
gt=s.tex(.09,.03,3,4,235,58,6)
# night stadium
s.add(R(0,0,W,H,s.lin([(0,'#07123a'),(.5,'#1f4a94'),(1,'#3f8ad0')])),''.join(C(r.uniform(0,W),r.uniform(0,50),r.uniform(.4,1),'#fff',opacity=.7) for _ in range(30)))
s.add(P('M-10 74C80 50 278 50 368 74V214H-10Z',s.lin([(0,'#2a3a6a'),(1,'#101a38')])))
def crowd(y0,y1,n,sd):
    qq=random.Random(sd); o=''
    for i in range(n):
        t=i/n; y=lerp(y0,y1,t); z=lerp(1.5,2.9,t); x=qq.uniform(-4,362); y+=((x-179)/179)**2*8*(1-t)
        o+=C(x,y-z*1.5,z*.8,qq.choice(['#f0c49c','#c98a5a','#e8b48a','#a8683c']))+E(x,y+z*.6,z*1.15,z*1.3,qq.choice(['#e0342c','#f4f0ea','#d92c3c','#ffc83c','#c42430','#2f4a8a','#f8e8d0']),opacity=.95)
    return o
s.add(crowd(76,122,560,1),R(-10,122,380,6,'#c4d0e4')+R(-10,127,380,3,'#4a5a80'),crowd(136,196,460,2))
s.add(P('M-10 74C80 50 278 50 368 74V60C278 34 80 34 -10 60Z',s.lin([(0,'#e8eef8'),(1,'#7a8ab0')]))+''.join(S(f'M{x} {f1(58-14*(1-((x-179)/179)**2)*1.2)}V{f1(80-12*(1-((x-179)/179)**2))}','#5a6a94',1.4) for x in range(-1,362,20)))
def flood(x,sg): return S(f'M{x} 92V22','#4a5a80',5)+R(x-22,6,44,26,'#2a3658',3)+''.join(C(x-15+i*10,12.5+j*13,4.4,'#fffef0') for i in range(4) for j in range(2))+C(x,19,56,s.rad([(0,'#fff8d0',.85),(.4,'#ffedb0',.3),(1,'#ffedb0',0)]))
s.add(flood(36,1),flood(322,-1),an('shaft',P('M20 24L52 24L190 300L60 300Z',s.lin([(0,'#fff6d0',.3),(1,'#fff6d0',0)]))),an('shaft',P('M306 24L338 24L300 300L170 300Z',s.lin([(0,'#fff6d0',.3),(1,'#fff6d0',0)])),-2))
# scoreboard frame, one flag for each step
s.add(R(116,50,126,68,'#0c1226',6,stroke='#8a9ac4',stroke_width=2.4)+S('M140 118V136M218 118V136','#5a6a94',4))
trf=R(121,55,116,58,'#e0222c',3)+C(166,84,17,'#fff')+C(171,84,13.6,'#e0222c')+P('M'+'L'.join(f'{f1(193+(8.6 if k%2==0 else 3.4)*math.cos(pi+k*pi/5))} {f1(84+(8.6 if k%2==0 else 3.4)*math.sin(pi+k*pi/5))}' for k in range(10))+'Z','#fff')
esf=R(121,55,116,58,'#c41e2c',3)+R(121,69.5,116,29,'#ffc72c')+P('M146 74h16v11c0 6 -8 9 -8 9s-8 -3 -8 -9Z','#c41e2c')+P('M147.5 75.5h6.5v7h-6.5Z','#ffe08a')+P('M154 82.5h6.5v3c0 4 -6.5 7 -6.5 7Z','#ffe08a')+P('M146 73l1.6 -5l3 3l3.4 -4l3.4 4l3 -3l1.6 5Z','#ffe08a')
s.add(op('a0',trf,.4),op('a1',esf,.4),P('M121 55H190L150 113H121Z','#fff',opacity=.1))
# pitch
s.add(g(R(-10,206,380,176,s.lin([(0,'#4aa84a'),(1,'#1a6a34')])),filter=gt),''.join(P(f'M{179+(k-4)*42} 206L{179+(k-4)*92} 380H{179+(k-3.0)*92}L{179+(k-3)*42} 206Z','#8ae07a',opacity=.16) for k in range(0,8,2)),S('M-10 214H368','#f4fff0',2,opacity=.85),E(179,372,170,30,'none',stroke='#f4fff0',stroke_width=3,opacity=.6))
s.add(''.join(R(x,198,58,15,c,1.5)+R(x+8,204,42,3,'#fff',1.5,opacity=.85) for x,c in((-8,'#1c3a8a'),(52,'#d92c3c'),(112,'#141a2e'),(172,'#1f8a6a'),(232,'#e8743c'),(292,'#1c3a8a'),(350,'#d92c3c'))))
SK=[('#f8d4b0','#c98e64'),('#e8b48a','#a8683e'),('#f0c49c','#b87a50'),('#c98a5c','#7a4628'),('#f4ccA8'.lower(),'#c08458')]
def hair(k,c):
    d=['M-13.4 -14C-17 -38 17 -39 13.4 -14C11 -22 8 -25 0 -25C-8 -25 -11 -22 -13.4 -14Z','M-13 -12C-18 -30 -8 -36 0 -34C10 -38 18 -28 13 -12C12 -20 6 -20 2 -23C-4 -19 -10 -22 -13 -12Z','M-13.2 -15C-15 -37 15 -37 13.2 -15C10 -25 -10 -25 -13.2 -15Z','M-13 -10C-16 -30 -10 -30 -8 -34C-4 -30 0 -37 4 -32C8 -36 12 -30 13 -26C16 -20 14 -14 13 -10C12 -18 8 -22 0 -21C-8 -22 -11 -18 -13 -10Z','M-14 -2C-21 -41 21 -41 14 -2C12 -12 12 -21 0 -25C-12 -21 -12 -12 -14 -2Z'][k]
    return P(d,c)+S('M-6 -27C-2 -29 4 -29 7 -26','#fff',1.2,opacity=.25)
def player(x,y,z,i,home,num):
    sk,sd=SK[i%5]; skn=s.lin([(0,sk),(1,sd)]); jer=s.lin([(0,'#f43c3c'),(.5,'#d41e2a'),(1,'#7a0c1c')] if home else [(0,'#d8283c'),(.5,'#b01228'),(1,'#5e0818')],0,0,1,.4); sh=s.lin([(0,'#ffffff'),(1,'#c4ccd8')] if home else [(0,'#2f4a9a'),(1,'#101c4a')])
    o=E(0,88,24,4.4,'#0c3a1c',opacity=.55)+''.join(R(a-5.4,46,10.8,26,skn,4)+R(a-5.8,62,11.6,22,'#f43c3c' if home else '#14225a',4)+R(a-5.8,63,11.6,3,'#fff' if home else '#ffc72c')+P(f'M{a-7} 83h14l2 6h-17Z','#ffd23c' if i%2 else '#f4f6fa') for a in(-8,8))
    o+=P('M-18 30L-20 54H-1L0 42L1 54H20L18 30Z',sh)+P('M-20 -2C-12 -7 12 -7 20 -2L19 36H-19Z',jer)+P('M-7 -5L0 4L7 -5L4 -7H-4Z','#fff' if home else '#ffc72c')
    o+=(P('M-19 10H19V18H-19Z','#fff',opacity=.92) if home else S('M-18.6 -1L-17.6 34M18.6 -1L17.6 34','#ffc72c',2.2))+C(9,4,2.7,'#fff' if home else '#ffe08a')
    o+=f'<path d="" fill="none"/>' if 0 else ''
    # arms round the shoulders of the next player, or a hand on the heart
    arm=s.lin([(0,'#e42c34'),(1,'#a0141f')] if home else [(0,'#c01c30'),(1,'#7a0c1e')])
    if home: o+=S('M18 2C25 8 24 18 14 17',arm,9)+S('M15 17L4 13',sk,6.4)+C(3,12.4,4,sk)+S('M-18 2C-24 10 -25 20 -24 30',arm,9)+S('M-24 27L-23 40',sk,6.4)
    else: o+=S('M-18 2C-25 10 -26 20 -25 28M18 2C25 10 26 20 25 28',arm,9)+S('M-25 26L-23 42M25 26L23 42',sk,6.4)+C(-23,43,3.8,sk)+C(23,43,3.8,sk)
    hd=R(-5,-10,10,9,sd,2)+P('M-12.6 -18C-13 -34 13 -34 12.6 -18C12 -8 6 -3 0 -3C-6 -3 -12 -8 -12.6 -18Z',skn)+E(-13,-17,2.2,3.4,sd)+E(13,-17,2.2,3.4,sd)+hair(i%5,['#24160e','#4a2814','#140c0a','#3a2010','#6e4420'][i%5])
    if i%5 in(2,3): hd+=P('M-12 -14C-11 -2 -4 1 0 1C4 1 11 -2 12 -14C8 -9 5 -10 0 -10C-5 -10 -8 -9 -12 -14Z',['#24160e','#140c0a'][i%2],opacity=.85)
    br='#24160e'
    if home: hd+=''.join(S(f'M{a-3} -17.6Q{a} -20 {a+3} -17.6','#1c120c',1.5)+S(f'M{a-3.6} -22.4Q{a} -24.6 {a+3.6} -22',br,1.5) for a in(-5,5))+an('mouth',E(0,-8.6,4.2,3.8,'#4a0c14')+E(0,-6.4,2.6,1.3,'#e8606a')+R(-3,-11.6,6,1.7,'#fff',.7),-i*.13)
    else: hd+=''.join(E(a,-17.4,2.7,2.2,'#fff')+C(a+(-.7 if i<2 else .7 if i>2 else 0),-17.2,1.3,'#1c120c')+S(f'M{a-3.6} -21.4H{a+3.6}',br,1.5) for a in(-5,5))+S('M-3.6 -8.6H3.6','#8a3a34',1.7)
    hd+=S('M0 -16C1.2 -13 1.6 -12.4 0 -11.8',sd,1.2)
    return g(an('sing' if home else 'breath',o+hd,-i*.37),f'translate({x} {y}) scale({z})')
pos=[(42,268,1.0),(112,276,1.04),(180,280,1.06),(248,276,1.04),(317,268,1.0)]
note=lambda x,y,c,d:an('note2',g(E(0,0,4.6,3.4,c,transform='rotate(-20)')+S('M4 -1.6V-18C8 -16 12 -14 11 -8',c,2),f'translate({x} {y})'),d)
s.add(op('a0',''.join(player(x,y,z,i,1,i+7) for i,(x,y,z) in enumerate(pos))+''.join(note(x,y,c,-i*.55) for i,(x,y,c) in enumerate(((68,226,'#fff'),(96,214,'#ffe08a'),(146,222,'#fff'),(206,214,'#ffe08a'),(232,226,'#fff'),(286,216,'#ffe08a'))))+''.join(an('conf',R(q.uniform(6,350),q.uniform(120,170),5,3.4,q.choice(['#fff','#ff5a5a']),1),-q.uniform(0,3)) for _ in range(12)),.35))
bub=R(-24,-14,48,23,'#fffaf0',11.5,opacity=.97)+P('M-5 7L0 16L6 7Z','#fffaf0')+''.join(an('twinkle',C(k*10,-2.6,3,'#5a4a5e'),-abs(k-1)*.35) for k in(-1,0,1))
s.add(op('a1',''.join(player(x,y,z,i,0,i+3) for i,(x,y,z) in enumerate([(p[0],p[1],p[2]) for p in pos]))+g(bub,'translate(112 214)')+g(bub,'translate(252 214)'),.35))
# front row microphone
s.add(E(179,376,22,5,'#0c3a1c',opacity=.5) if 0 else '',vig(s,'#050c28',.5))
js="""return {a0:v===0?1:0,a1:v===1?1:0,say:''}"""
META=dict(slug='anthem-without-words',js=js,lo=0,hi=1,v0=0,body=s.out(),bg='#1f4a94')
