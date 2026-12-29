from lib import *
s=Scene('wh',21); r=s.r; q=random.Random(4)
rock=s.tex(.03,.05,7,5,225,46,5); bark=s.tex(.09,.012,4,4,220,52,6); grain=s.tex(.05,.07,3,4,240,58,9)
T=286 # the picture ends here, the sound desk begins
sk=s.lin([(0,'#f4c49c'),(1,'#b97850')])
def scream(x,y,z,hair,dirt=1): # a head seen from the front, mouth wide open
    h=P('M-12 -12C-13 -30 13 -30 12 -12C12 2 6 10 0 10C-6 10 -12 2 -12 -12Z',sk)+E(-12.4,-8,2.4,4,'#d99a70')+E(12.4,-8,2.4,4,'#d99a70')
    h+=''.join(E(a,-11,3.6,3.8,'#fff')+C(a,-10.6,1.5,'#1c1410')+S(f'M{a-4} {-17.5+b}L{a+4} {-17.5-b}',hair,2) for a,b in((-5,-1.4),(5,1.4)))+S('M0 -10C1.6 -6 2 -5 0 -4.4','#a8633c',1.2)
    h+=an('mouth',E(0,3,4.6,5.2,'#4a1014')+E(0,6,3,2,'#e0606a')+R(-3.4,-1.4,6.8,1.8,'#fff',.8))
    return g(h,f'translate({x} {y}) scale({z})')
# ---- 1951: a swamp and an alligator
a=R(0,0,W,T,s.lin([(0,'#f7c56a'),(.45,'#d98a4a'),(1,'#4a5a30')]))+C(256,74,90,s.rad([(0,'#fff6c8',.95),(.3,'#ffe08a',.5),(1,'#ffc05a',0)]))+C(256,74,20,'#fffbe2')
def cypress(x,w,y,c0,c1,sd):
    qq=random.Random(sd); o=g(P(f'M{x-w*.5} -10L{x-w*.55} {y-60}C{x-w*.7} {y-24} {x-w*1.5} {y-8} {x-w*2.1} {y}H{x+w*2.1}C{x+w*1.4} {y-8} {x+w*.7} {y-24} {x+w*.5} {y-60}L{x+w*.42} -10Z',s.lin([(0,c1),(.35,c0),(1,c1)],0,0,1,0)),filter=bark)
    for i in range(7): bx=x+qq.uniform(-1,1)*w*2.6; by=qq.uniform(2,36); L=qq.uniform(26,70); o+=''.join(S(f'M{f1(bx+k*3)} {f1(by)}q{f1(qq.uniform(-4,4))} {f1(L*.5)} {f1(qq.uniform(-3,3))} {f1(L*qq.uniform(.6,1))}',qq.choice(['#7a8a5a','#5a6a40','#98a670']),1.6,opacity=.8) for k in range(-3,4))
    return o
a+=g(''.join(cypress(x,7,186,'#b98a52','#8a6238',x) for x in(40,96,150,204,318)),opacity=.6)+cypress(18,17,214,'#6e4a2c','#2f1c10',1)+cypress(338,20,220,'#6e4a2c','#2a180e',2)
a+=R(0,184,W,T-184,s.lin([(0,'#c9a050'),(.3,'#5a7038'),(1,'#16261a')]))+''.join(S(f'M{f1(256+r.gauss(0,8+(y-184)*.5)-10)} {y}h{f1(r.uniform(10,34))}','#fff0b0',1.6,opacity=round(r.uniform(.3,.8),2)) for y in range(188,284,5))
a+=''.join(E(x,y,z*9,z*2.6,'#1c3a1c',opacity=.6)+E(x,y-1.4,z*9,z*2.6,s.lin([(0,'#9ac45a'),(1,'#3f6a2c')]))+P(f'M{x} {y-1.4}l{z*8} -1.4v2.4Z','#5a7038') for x,y,z in((52,236,1),(86,262,1.5),(20,270,1.3),(318,252,1.4),(290,276,1.7),(226,206,.7)))
gt=s.tex(.14,.11,4,3,230,50,3); gr=s.lin([(0,'#8aa04e'),(.6,'#4f6a30'),(1,'#25381c')])
low=g(P('M150 250C180 238 220 240 262 246C300 250 330 240 356 246L366 262C330 268 250 272 206 266L132 262L128 254Z',gr),filter=gt)+''.join(P(f'M{x} {247-abs(x-270)*.02}l5 -9l6 9Z','#3f5626') for x in range(214,350,11))+''.join(P(f'M{x} 253l3 -6l3 6Z','#fffbe6') for x in range(134,186,7))
top=g(P('M190 246C176 240 160 236 136 228C126 224 118 228 122 236C140 244 164 250 190 252Z',gr),filter=gt)+''.join(P(f'M{x} {f1(238+(x-128)*.2)}l3 6l3 -5Z','#fffbe6') for x in range(130,184,7))+C(181,234,6,'#8aa04e')+C(180,233,3.4,'#ffe05a')+E(180,233,1,3,'#1c1408')+C(127,229,1.6,'#1c2a10')
sol=P('M-24 46C-24 18 -20 10 -10 8H10C20 10 24 18 24 46Z',s.lin([(0,'#4a6aa0'),(1,'#1c2c50')]))+S('M-14 10L16 44','#f4ead0',4)+''.join(C(0,y,1.6,'#ffd76a') for y in(16,24,32))+R(-5,0,10,10,sk)+an('thrash',S('M-20 16C-34 4 -34 -14 -28 -26',s.lin([(0,'#3a5488'),(1,'#4a6aa0')]),9)+C(-28,-30,5,sk)+S('M20 16C34 4 36 -12 30 -26',s.lin([(0,'#3a5488'),(1,'#4a6aa0')]),9)+C(30,-30,5,sk))+scream(0,-4,1.05,'#4a2814')+P('M-14 -22C-12 -40 12 -40 14 -22Z','#24365e')+P('M-15 -22H15L17 -18H-17Z','#141c34')+C(0,-29,3,'#ffd76a')
a+=an('thrash',g(sol,'translate(104 214) scale(1.08)'))+an('jaw',top)+low+E(104,262,46,8,'#22381f')+''.join(an('hop5',C(x,y,z,'#fff6d0',opacity=.9),-i*.17) for i,(x,y,z) in enumerate(((70,254,2.6),(82,248,2),(126,250,2.6),(140,256,1.8),(94,258,2.2),(116,246,1.6))))+an('surf',S('M50 268q14 -5 28 0t28 0t28 0','#e8dca0',1.8,opacity=.7))
# ---- 1953: the frontier
b=R(0,0,W,T,s.lin([(0,'#3f8fd4'),(.6,'#bfe4f4'),(.75,'#ffe9c0')]))+an('drift3',''.join(E(x+i,y+j,m,n,'#fff',opacity=.95,filter=s.blur(3)) for x,y in((74,44),(250,30)) for i,j,m,n in((-22,3,20,6),(0,-3,22,10),(22,3,20,6))))
mes=s.lin([(0,'#e88a54'),(.4,'#c05a34'),(1,'#7a3024')])
b+=g(P('M-10 190L6 120L22 112L70 110L84 124L104 190Z',mes)+P('M196 190L206 96L216 88H252L262 98L270 150L290 190Z',mes)+P('M296 190L306 136H346L370 190Z',mes)+P('M134 190L140 142L150 138H164L172 190Z',mes),filter=rock)+''.join(S(d,'#ffc08a',1.2,opacity=.55) for d in('M8 134H86','M206 112H262','M204 130H266','M306 150H352'))
b+=g(P(f'M-10 184C60 176 120 192 190 182C260 174 320 186 370 180V{T+10}H-10Z',s.lin([(0,'#e8b46a'),(1,'#a8683a')])),filter=grain)
def cact(x,y,z): 
    c=s.lin([(0,'#3f7a3c'),(.4,'#7ab45a'),(1,'#1f4a2c')],0,0,1,0); return g(E(6,2,18,4,'#5a3018',opacity=.4)+S('M-14 -34V-22C-14 -14 -8 -14 0 -14',c if 0 else '#4a8a44',7)+S('M14 -44V-32C14 -24 8 -24 0 -24','#3f7a3c',7)+R(-6,-64,12,66,c,6)+''.join(S(f'M{x} -58V-2','#24502c',.8,opacity=.7) for x in(-3,0,3)),f'translate({x} {y}) scale({z})')
b+=cact(38,226,.95)+cact(330,214,.7)
# horse and rider
ho=s.lin([(0,'#b8703c'),(.6,'#7a4020'),(1,'#4a2410')])
leg=lambda x,d:S(f'M{x} 26C{x+d} 36 {x-d} 44 {x+d*.6} 56','#6e381c',7)+P(f'M{x+d*.6-5} 55h10l1 6h-12Z','#24120c')
hs=E(0,62,58,6,'#5a2c14',opacity=.45)+leg(-34,5)+leg(-24,-4)+leg(24,5)+leg(34,-4)+S('M-46 0C-60 4 -62 22 -56 38','#2a140c',7)+P('M-46 -6C-40 -18 -16 -14 4 -12C22 -12 30 -18 36 -26L48 -46C54 -56 62 -56 68 -50L82 -36C86 -30 80 -24 74 -26L62 -30C56 -10 50 14 38 26C20 34 -20 34 -36 28C-50 22 -50 6 -46 -6Z',ho)+P('M34 -24C36 -40 46 -56 58 -58C50 -44 48 -30 40 -14Z','#2a140c')+P('M56 -52L60 -66L67 -52Z','#7a4020')+C(67,-43,2,'#140a06')+C(80,-31,1.2,'#140a06')+S('M62 -34L74 -44M74 -44L80 -34M62 -34C40 -20 20 -24 8 -26','#2a140c',1.8)+S('M-30 -8C-10 -4 10 -6 26 -10','#e8a870',2,opacity=.5)
hs+=P('M-20 -16C-8 -20 8 -20 18 -14L20 8H-22Z','#2f5aa0')+S('M-22 6H20','#ffd76a',2)
bl=s.lin([(0,'#3f66b0'),(1,'#1a2c5e')])
rd=S('M0 -14C10 -6 14 6 12 22','#6a86b8',11)+P('M7 18h11l5 9H6Z','#1c1410')+an('reel',P('M-13 -14C-16 -36 -12 -52 0 -54C14 -52 16 -34 13 -14Z',bl)+S('M-12 -20H13','#ffd76a',3)+S('M-9 -50L10 -20','#f4ead0',2.6)+S('M-8 -46C-24 -50 -34 -62 -34 -76',bl if 0 else '#35589c',8)+C(-34,-80,4.6,'#f4e4b8')+S('M10 -46C24 -44 32 -52 36 -62','#2a4680',8)+C(37,-66,4.6,'#f4e4b8')+scream(0,-64,.95,'#7a4a20')+an('hop2',P('M-19 -83C-10 -79 10 -79 19 -83C16 -88 11 -88 10 -90C9 -101 -9 -101 -10 -90C-11 -88 -16 -88 -19 -83Z','#24365e')+S('M-10 -89H10','#ffd76a',2))+an('arrow',S('M-46 -46L-2 -38','#8a5a30',2.8)+P('M-46 -46l-10 -7l3 6l-5 4Z','#e8453c')+P('M-50 -47l-9 3l6 1l1 5Z','#fff'))),
rd=rd[0] if isinstance(rd,tuple) else rd
b+=g(hs+rd,'translate(172 206) scale(1.12)')+''.join(an('rise',E(x,268,9,5,'#f4d8a8',opacity=.7),-i*.7) for i,x in enumerate((112,146,214,240)))+''.join(S(f'M{x} {y}l-4 -9M{x} {y}v-11M{x} {y}l4 -9','#7a8a3c',1.6) for x,y in((20,268),(76,276),(290,262),(322,278),(258,280)))
# ---- 1977: a chasm in a space station
c=R(0,0,W,T,s.lin([(0,'#0c1428'),(1,'#05070f')]))+E(180,170,120,130,s.rad([(0,'#3f9ae8',.75),(.45,'#1c4a9a',.4),(1,'#1c4a9a',0)]))
def wall(sg): # one side of the shaft in perspective
    o=''; e=lambda t:(lerp(-4,118,t),lerp(-20,118,t),lerp(T+20,206,t)); X=(lambda x:x) if sg<0 else (lambda x:W-x)
    ts=[0,.26,.46,.62,.74,.84,.92,1]
    for i,(a,bb) in enumerate(zip(ts,ts[1:])):
        x0,y0,z0=e(a); x1,y1,z1=e(bb); n=7
        for k in range(n):
            f0,f1_=k/n,(k+1)/n; p=[(X(x0+1),lerp(y0,z0,f0)+1),(X(x1-1),lerp(y1,z1,f0)+1),(X(x1-1),lerp(y1,z1,f1_)-1),(X(x0+1),lerp(y0,z0,f1_)-1)]
            col=q.choice(['#5a6880','#4a5870','#667690']); o+=P(line(p)+'Z',col,opacity=round(1-.55*a,2))
            if q.random()<.45: cx,cy=(p[0][0]+p[1][0])/2,(p[0][1]+p[2][1])/2; w=abs(x1-x0)*.5; o+=R(cx-w/2,cy-1.6,w,3*(1-a*.6),q.choice(['#7ae0ff','#ffd76a','#ff6a5a','#dff6ff']),1)
    return o
c+=g(wall(-1)+wall(1),filter=grain)+R(118,118,122,88,'#0a1226')+''.join(R(122+k*17,122,13,80,s.lin([(0,'#2a4a8a'),(1,'#101c3c')]),1) for k in range(7))+E(180,162,70,60,s.rad([(0,'#8ad4ff',.55),(1,'#8ad4ff',0)]))
c+=''.join(an('bolt',R(150,y,46,3.6,cl,2)+R(146,y-3,54,9.6,cl,5,opacity=.35),-d) for y,cl,d in((66,'#ff4a4a',0),(96,'#5aff8a',.7),(46,'#ff4a4a',.95)))
br=s.lin([(0,'#a8b4c8'),(1,'#3a465c')])
c+=g(P('M-6 60H118L128 74H-6Z',br)+P('M364 60H250L238 74H364Z',br),filter=grain)+''.join(S(f'M{x} 60V38','#7a889e',2.4) for x in(8,40,72,104,262,294,326,352))+S('M0 38H112M254 38H362','#c4d0e0',3)+''.join(R(x,64,12,4,'#ffc83c' if (x//14)%2 else '#24201c') for x in list(range(-4,112,14))+list(range(252,360,14)))
wt=s.lin([(0,'#ffffff'),(.6,'#d4deea'),(1,'#7f8ea4')],0,0,1,1)
def trooper(): # our own helmet
    t=S('M-12 -8C-28 -14 -32 -28 -26 -38',wt,9)+C(-26,-41,5,'#24282f')+S('M12 -8C28 -12 34 -24 36 -34',wt,9)+C(37,-37,5,'#24282f')+S('M-7 22C-16 32 -20 40 -30 42',wt,11)+S('M7 22C18 28 20 40 26 50',wt,11)+R(-39,37,12,11,'#eef3f8',4)+R(21,48,13,10,'#eef3f8',4)
    t+=P('M-15 -10C-15 -16 15 -16 15 -10L12 24H-12Z',wt)+S('M-13 2H13M-12 14H12','#4a566a',1.8)+R(-6,5,12,6,'#5a6880',2)+C(-2,8,1.4,'#ff5a4a')+C(3,8,1.4,'#7ae0ff')
    return t+P('M-14 -22C-16 -46 16 -46 14 -22C14 -14 8 -12 0 -12C-8 -12 -14 -14 -14 -22Z',wt)+P('M-11 -30C-6 -34 6 -34 11 -30L9 -23C4 -21 -4 -21 -9 -23Z','#141a26')+P('M-9 -29C-6 -31 -2 -31.6 0 -31.6L-3 -25H-7Z','#6ac8ff',opacity=.8)+P('M-3 -44H3L2 -33H-2Z','#e8743c')+''.join(S(f'M{x} -19V-15','#4a566a',1.4) for x in(-4,0,4))
c+=an('plummet',g(trooper(),'translate(180 134) scale(1.25)'))+an('twinkle',C(180,240,24,s.rad([(0,'#bfe8ff',.7),(1,'#bfe8ff',0)])))+R(0,0,W,T,s.rad([(0,'#02040a',0),(.6,'#02040a',0),(1,'#02040a',.75)],.5,.5,.72))
s.add(op('a0',a,.35),op('a1',b,.35),op('a2',c,.35),R(0,0,W,T,s.rad([(0,'#120a06',0),(.68,'#120a06',0),(1,'#120a06',.5)],.5,.48,.74)))
# the sound desk: always the same wave
s.add(g(R(-6,T-6,370,98,s.lin([(0,'#7a4a2c'),(.12,'#54301c'),(1,'#24120a')])),filter=bark),R(0,T-6,W,2,'#e0a468'),g(R(62,T+6,282,70,'#0c1a16',7,stroke='#c99a5a',stroke_width=2.4),filter=s.shadow(0,2,2,'#000',.6)),R(66,T+10,274,62,s.rad([(0,'#1c4a3a'),(1,'#081410')],.5,.5,.7),5),''.join(S(f'M66 {y}H340','#3f8a6a',.6,opacity=.4) for y in(T+25,T+41,T+57))+''.join(S(f'M{x} {T+10}V{T+72}','#3f8a6a',.6,opacity=.4) for x in range(90,340,25)))
amp=[max(.05,abs(math.sin(i*.9))*.35+.65*math.exp(-((i-17)/11)**2)*(.6+.4*math.sin(i*2.3)))*(1 if 4<i<48 else .25) for i in range(54)]
for k in range(6): s.add(an('bar',''.join(S(f'M{f1(74+i*4.9)} {f1(T+41-25*amp[i])}V{f1(T+41+25*amp[i])}','#8affc4',2.6) for i in range(k,54,6)),-k*.09))
s.add(R(66,T+10,274,24,'#fff',5,opacity=.07))
def reel(x): return g(C(1,2,21,'#000',opacity=.45)+C(0,0,21,s.rad([(0,'#6a4a38'),(.55,'#2a1810'),(.8,'#4a3024'),(1,'#1c0e08')]))+an('spinslow',C(0,0,12,s.lin([(0,'#f4f6fa'),(1,'#8a94a4')],0,0,1,1))+''.join(C(7*math.cos(k*2.094),7*math.sin(k*2.094),3,'#2a1810') for k in range(3)))+C(0,0,2.4,'#24140c'),f'translate({x} {T+41})')
s.add(reel(31))
js="""const o={say:''};for(let i=0;i<3;i++)o['a'+i]=v===i?1:0;return o"""
META=dict(slug='wilhelm-scream',js=js,lo=0,hi=2,v0=0,body=s.out(),bg='#24120a')
