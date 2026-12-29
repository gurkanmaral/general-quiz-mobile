from lib import *
s=Scene('mn',7); r=s.r
sky=s.lin([(0,'#0b1236'),(.45,'#1d2a63'),(.78,'#5b4a86'),(1,'#d98a72')])
s.add(R(0,0,W,H,sky))
neb=s.rad([(0,'#7c8be0',.42),(1,'#7c8be0',0)]); neb2=s.rad([(0,'#e59ac0',.3),(1,'#e59ac0',0)])
s.add(E(60,90,130,80,neb),E(320,250,130,70,neb2),E(300,30,110,60,neb))
for i in range(110):
    x,y=r.uniform(0,W),r.uniform(0,300)**1; q=r.choice([.5,.6,.7,.9,1.2]); st=C(x,y,q,r.choice(['#fff','#ffe9b8','#cfdcff']),opacity=round(r.uniform(.45,1),2))
    s.add(an('twinkle',st,-r.uniform(0,3)) if i%9==0 else st)
for x,y,z,d in [(36,46,1,0),(118,96,.7,.8),(330,300,.8,1.5),(26,190,.6,2)]:
    s.add(g(an('twinkle',P('M0 -10C.8 -2 2 -.8 10 0C2 .8 .8 2 0 10C-.8 2 -2 .8 -10 0C-2 -.8 -.8 -2 0 -10Z','#fff3cf')+C(0,0,4,'#fff',opacity=.35),d),f'translate({x} {y}) scale({z})'))
# --- moon, local coordinates, radius 104
halo=s.rad([(0,'#fff0bd',.0),(.58,'#fff0bd',.5),(.7,'#ffe3a0',.2),(1,'#ffe3a0',0)])
disc=s.rad([(0,'#fffbe6'),(.4,'#f8e6b2'),(.75,'#e2c27a'),(1,'#a87f40')],.36,.32,.76)
limb=s.rad([(0,'#5a3a1c',0),(.74,'#5a3a1c',0),(1,'#4a2c18',.62)],.4,.36,.68)
dc=s.clip(C(0,0,104,'#fff'))
moon=an('glow2',C(0,0,182,halo))+C(0,0,104,disc)
tex=''
for i in range(95):
    a,q=r.uniform(0,6.28),104*math.sqrt(r.random()); w=r.uniform(3,17)
    tex+=g(E(0,0,w,w*r.uniform(.35,.8),r.choice(['#c79f58','#b98f4a','#fff6d2','#d8b56c']),opacity=round(r.uniform(.07,.2),2)),f'translate({f1(q*math.cos(a))} {f1(q*math.sin(a))}) rotate({r.randint(0,180)})')
cr=s.rad([(0,'#c9a55e'),(.7,'#b48c48'),(1,'#8f6930')],.62,.66,.62)
def crater(x,y,q,k=.86):
    ang=math.degrees(math.atan2(y,x)); d=math.hypot(x,y)/104; sq=max(.35,math.sqrt(max(.1,1-d*d)))
    return g(E(0,0,q*1.22,q*1.22,'#fff3c4',opacity=.35)+C(0,0,q,cr)+S(f'M{f1(-q*.95)} {f1(q*.2)}A{f1(q)} {f1(q)} 0 0 1 {f1(q*.3)} {f1(-q*.95)}','#7d5a28',f1(max(.8,q*.16)),opacity=.7)+S(f'M{f1(q*.98)} {f1(-q*.2)}A{f1(q)} {f1(q)} 0 0 1 {f1(-q*.2)} {f1(q*.98)}','#fff7d8',f1(max(.8,q*.18)),opacity=.9)+(E(q*.12,q*.15,q*.2,q*.16,'#e6c886') if q>7 else ''),f'translate({f1(x)} {f1(y)}) rotate({f1(ang)}) scale({f1(sq)} 1) rotate({f1(-ang)})')
for x,y,q in [(-70,-52,9),(-48,-76,6),(-22,-86,9),(8,-70,5),(30,-84,7),(60,-64,10),(84,-34,7),(88,4,8),(74,34,11),(82,58,5),(-88,-12,6),(-84,22,10),(-66,56,8),(-42,78,7),(-14,90,6),(20,84,9),(48,72,6),(-4,-54,3),(18,-52,2.4),(-62,-26,3),(60,4,3),(-58,38,3),(54,46,3.4),(-92,-34,4),(40,-58,3),(-34,-62,3.4),(66,-14,2.6),(-72,4,2.4)]: tex+=crater(x,y,q)
moon+=g(tex,clip_path=dc)
sock=s.rad([(0,'#7a4d24',.62),(.6,'#8f6230',.35),(1,'#8f6230',0)]); cheek=s.rad([(0,'#e88f62',.5),(1,'#e88f62',0)]); lite=s.rad([(0,'#fffbe2',.95),(1,'#fffbe2',0)])
face=E(-56,22,24,18,cheek)+E(54,22,24,18,cheek)+E(-2,-44,44,20,lite,opacity=.55)+E(-54,14,17,11,lite,opacity=.55)+E(52,14,17,11,lite,opacity=.55)
nose=s.lin([(0,'#f6e0a4'),(.5,'#fff3c8'),(1,'#c99a52')],0,0,1,0)
face+=P('M8 -24C10 -6 18 8 22 18C25 27 18 33 11 30C14 22 9 8 4 -4Z','#9a6d34',opacity=.5)
face+=P('M-9 -28C-7 -8 -15 8 -19 19C-22 30 -12 34 -6 30C-2 35 8 35 11 30C18 32 21 25 18 18C12 7 8 -8 9 -28C4 -34 -4 -34 -9 -28Z',nose)
face+=E(0,-28,15,12,lite,opacity=.9)+E(-10,26,3.6,2.2,'#6b431d',opacity=.75)+E(9,26,3.6,2.2,'#6b431d',opacity=.75)+S('M-18 20C-22 29 -14 33 -9 30M17 19C21 28 15 32 11 30','#8a5c28',1.4,opacity=.8)+E(-1,15,5,9,'#fffdf0',opacity=.8)
eyew=s.rad([(0,'#ffffff'),(.65,'#f7f0dc'),(1,'#c9b48a')],.45,.4,.62); iris=s.rad([(0,'#9fd8ef'),(.55,'#3f86b5'),(1,'#173f63')]); lidg=s.lin([(0,'#e9cc8c'),(1,'#c79c55')])
def eye(x,dirx,sq=False):
    al='M-21 1C-13 -13 12 -14 21 0C13 11 -12 12 -21 1Z'; c=s.clip(P(al,'#fff'))
    o=E(0,0,31,22,sock)+P(al,eyew)
    ir=C(dirx,-1,8.6,iris)+''.join(S(f'M{f1(dirx+3.6*math.cos(a))} {f1(-1+3.6*math.sin(a))}L{f1(dirx+7.8*math.cos(a))} {f1(-1+7.8*math.sin(a))}','#cdeefb',.5,opacity=.6) for a in [i*.42 for i in range(15)])+C(dirx,-1,3.9,'#0c1420')+C(dirx-2.8,-4,2.1,'#fff')+C(dirx+2.6,2.2,1,'#fff',opacity=.8)
    o+=g((an('look',ir) if not sq else ir)+P('M-23 -2C-13 -15 12 -16 23 -2L23 -6C12 -13 -12 -12 -23 2Z','#4a2f18',opacity=.35),clip_path=c)
    o+=(g(an('blink',P('M-22 1C-14 -16 13 -17 22 0C13 12 -12 13 -22 1Z',lidg)+S('M-20 3C-12 11 12 11 20 2','#6b431d',1.6)),'')) if not sq else ''
    o+=S('M-22 2C-13 -13 12 -14 22 0','#4a2b14',2.6)+S('M-20 3C-12 12 12 12 20 1','#8a5c28',1.2)+S('M-20 -8C-10 -19 11 -20 20 -9','#8a5c28',1.3,opacity=.8)+S('M-15 14C-6 19 7 19 15 13','#8a5c28',1,opacity=.6)
    if sq: o+=P('M-23 -1C-12 -15 12 -16 23 -2L22 -1C12 -7 -10 -7 -22 2Z',lidg)+S('M-22 1C-10 -7 12 -7 22 -1','#4a2b14',2.4)+P('M-21 4C-10 8 10 8 21 3C12 15 -12 15 -21 4Z',lidg)+S('M-20 4C-10 8 10 8 20 3','#6b431d',1.4)
    return g(o,f'translate({x} -12)')
brow=lambda x,t: g(P('M-26 5C-16 -9 8 -12 25 -2C10 -5 -10 -2 -26 5Z','#7a4a20')+''.join(S(f'M{i} {f1(-1-4*math.cos(i/17))}l3 -4','#5e3514',1) for i in range(-20,22,4)),f'translate({x} -36) '+t)
calm=brow(-38,'scale(-1 1)')+brow(35,'')+eye(-38,1)+eye(35,-1)
lip=s.lin([(0,'#c9674a'),(1,'#8f3b2a')]); lip2=s.lin([(0,'#e39272'),(1,'#b4573c')])
calm+=P('M-33 46C-20 47 -9 42 0 45C9 42 20 47 34 44C22 54 -20 57 -33 46Z',lip)+P('M-31 47C-16 54 18 54 32 45C24 65 -20 67 -31 47Z',lip2)+S('M-33 46C-16 54 18 54 34 44','#5e2216',1.8)+E(-2,57,13,2.6,'#ffd9c0',opacity=.55)+S('M-38 42C-39 46 -38 49 -35 50M39 40C40 44 39 47 36 48','#8a5c28',1.6)+S('M-28 22C-38 30 -42 36 -42 44M27 22C37 29 42 35 43 42','#a8783a',1.4,opacity=.7)+S('M-13 71C-5 75 8 75 15 70','#8a5c28',1.4,opacity=.7)
ouch=brow(35,'rotate(14)')+eye(35,-8,True)
tooth=s.lin([(0,'#fffdf2'),(1,'#dccfa8')])
ouch+=P('M-36 60C-30 40 -8 36 4 38C20 38 34 44 38 58C24 52 -18 52 -36 60Z',lip)+P('M-30 55C-20 44 18 43 32 53C24 64 -20 68 -30 55Z','#4a1410')+P('M-25 51C-14 45 16 44 27 50L25 54C12 50 -12 51 -23 55Z',tooth)+''.join(S(f'M{x} 47v5','#b5a67c',.7) for x in range(-16,24,7))+P('M-36 60C-20 62 20 61 38 58C28 76 -22 79 -36 60Z',lip2)+E(-2,69,11,2,'#ffd9c0',opacity=.5)
ouch+=S('M-28 22C-42 30 -46 42 -44 54M27 22C42 28 48 42 46 54','#8a5c28',2)+S('M-12 -46C-8 -40 -8 -36 -10 -30M6 -46C4 -40 5 -36 7 -30','#8a5c28',1.8)+''.join(S(f'M57 {y}l12 {d}','#8a5c28',1.3) for y,d in [(-17,-5),(-11,0),(-5,5)])
tear=s.lin([(0,'#e8f8ff',.95),(1,'#6cbcff',.95)])
ouch+=S('M44 2C48 16 45 30 48 46','#bfe6ff',2.4,opacity=.7)+g(an('tear',P('M0 -7C5 0 6 4 0 7C-6 4 -5 0 0 -7Z',tear)+C(-1.6,2,1.2,'#fff')),'translate(46 8)')
# capsule: nose to the right
br=s.lin([(0,'#7a3d1a'),(.22,'#ffd7a0'),(.45,'#d88a45'),(.8,'#8f4a22'),(1,'#4f2410')]); gold=s.lin([(0,'#8a5a1c'),(.25,'#fff0b8'),(.55,'#e6b64c'),(1,'#7a4a14')]); glass=s.rad([(0,'#fff8d6'),(.5,'#ffd76a'),(1,'#c07a1c')],.38,.35,.7)
cap=P('M-34 -11H-44L-50 -14V14L-44 11H-34Z',br)+E(-50,0,3.4,14,'#2c130a')+E(-50,0,2,9.5,'#5e2f16')+P('M-36 -14H6C24 -13 36 -6 40 0C36 6 24 13 6 14H-36Z',br)
for x in (-38,-16,6): cap+=R(x,-15.5,6,31,gold,1.5)+''.join(C(x+3,y,1,'#6b3d12') for y in (-11,-5.5,0,5.5,11))
cap+=C(-5.5,0,6.2,gold)+C(-5.5,0,4.3,glass)+S('M-5.5 -4.3V4.3M-9.8 0H-1.2','#7a4a14',.9)+P('M14 -12.6C26 -10 34 -5 38 -1C30 -5 22 -8 14 -9Z','#fff',opacity=.35)+S('M22 -10C24 -4 24 4 22 10','#6b3314',1.2)
cream=s.rad([(0,'#fffef6'),(.7,'#f6e9c4'),(1,'#cfae6c')],.4,.35,.7)
sp='M-30 -20C-36 -32 -22 -36 -18 -28C-14 -44 0 -42 0 -28C8 -40 20 -30 14 -20C28 -24 32 -10 20 -6C34 0 26 14 16 10C22 26 6 30 2 16C-2 34 -18 30 -16 14C-26 26 -38 14 -28 6C-42 4 -42 -12 -30 -20Z'
hit=''.join(S(d,'#7d5a28',1.5) for d in ['M-20 -26L-27 -38L-24 -47','M22 -14L36 -22L40 -34'])+E(-6,0,33,29,'#8a5c28',opacity=.45)+P(sp,cream)+S('M-26 -18C-28 -26 -22 -30 -18 -24M-2 -28C2 -34 8 -30 6 -24','#fff',2.2)+E(-6,-2,19,16,'#6b431d',opacity=.8)
hit+=g(g(cap,'scale(1.12)'),'translate(-27 17) rotate(-38)')+P('M-22 -14C-14 -24 6 -26 14 -14C22 -2 14 12 2 14C8 4 6 -6 -2 -10C-10 -14 -16 -14 -22 -14Z',cream)+S('M-12 -19C-4 -22 6 -20 11 -13','#fff',2,opacity=.9)
hit+=''.join(an('drip',P(f'M{x-3} {y}C{x-3} {y+l} {x-4} {y+l+5} {x} {y+l+6}C{x+4} {y+l+5} {x+3} {y+l} {x+3} {y}Z',cream),d) for x,y,l,d in [(10,2,15,0),(-1,12,12,.6),(17,-4,8,1.1)])
moon+=face+op('calm',calm,.12)+op('ouch',ouch+g(hit,'translate(-38 -12)'),.12)+C(0,0,104,limb)
s.add(mv('mt','{MOON}',1.1))
moon=f'<g class="{{{{ mcls }}}}">'+moon+'</g>'
s.b[-1]=s.b[-1].replace('{MOON}',moon)
# clouds: painted theatre scenery
def cloud(cx,cy,w,pal,seed):
    q=random.Random(seed); n=max(5,int(w/22)); tops=[(cx-w/2+w*i/(n-1),cy-q.uniform(.4,1)*22*math.sin(math.pi*(i+.6)/(n+.2))) for i in range(n)]
    gr=s.lin([(0,pal[0]),(.55,pal[1]),(1,pal[2])]); bs=s.lin([(0,pal[1]),(.45,pal[2],.9),(1,pal[2],0)]); o=''
    for x,y in tops: o+=C(x,y,q.uniform(12,20),gr)
    o=P(f'M{f1(cx-w/2-14)} {f1(cy+4)}Q{f1(cx-w/2-10)} {f1(cy-10)} {f1(cx-w/2)} {f1(cy-8)}H{f1(cx+w/2)}Q{f1(cx+w/2+12)} {f1(cy-10)} {f1(cx+w/2+16)} {f1(cy+4)}Q{cx} {f1(cy+46)} {f1(cx-w/2-14)} {f1(cy+4)}Z',bs)+o
    for x,y in tops: a=q.uniform(8,13); o+=S(f'M{f1(x-a)} {f1(y-2)}A{f1(a)} {f1(a)} 0 0 1 {f1(x+a*.7)} {f1(y-a*.7)}',pal[3],1.6,opacity=.75)+S(f'M{f1(x-a*.5)} {f1(y+3)}A{f1(a*.6)} {f1(a*.6)} 0 0 1 {f1(x+a*.5)} {f1(y+1)}',pal[3],1,opacity=.4)
    return o
far=('#8f8cc9','#6d6bb0','#565596','#c9c6f2'); near=('#ffd9c4','#d79ab0','#8a6aa0','#fff3e4')
s.add(mv('cl',an('drift',cloud(52,246,120,far,1),-1)+an('drift',cloud(40,272,110,near,3),-3),1.3),mv('cr',an('drift',cloud(318,262,130,far,2),-4)+an('drift',cloud(330,284,110,near,5),-2),1.3))
# flying capsule
trail=s.lin([(0,'#fff3cf',0),(1,'#fff3cf',.9)],0,0,1,0)
s.add(f'<g style="transform: {{{{ cap }}}}; opacity: {{{{ co }}}}; transition: transform {{{{ cd }}}}s cubic-bezier(.3,.1,.7,1), opacity .1s">'+op('tr',P('M-150 0L-44 -9V9Z',trail),.2)+g(cap,'scale(.72)')+'</g>')
# town
fg=''
h1=s.lin([(0,'#3a3566'),(1,'#191733')]); h2=s.lin([(0,'#2a2650'),(1,'#100f26')]); win=s.rad([(0,'#fff6c8'),(.6,'#ffc95c'),(1,'#e08a2c')])
glowg=s.rad([(0,'#ffcf6a',.55),(1,'#ffcf6a',0)])
def house(x,w,top,roof,fill,seed,ch=True):
    q=random.Random(seed); o=''
    if ch:
        cx=x+w*q.uniform(.2,.75); o+=R(cx,top-roof-8,9,roof+10,fill)+R(cx-2,top-roof-11,13,4,'#4a4478',1)+''.join(g(an('smoke',C(0,0,5,'#cfc8ee',opacity=.5),-i*1.1),f'translate({f1(cx+4)} {f1(top-roof-16)})') for i in range(3))
    o+=P(f'M{x-4} {top}L{f1(x+w/2)} {top-roof}L{x+w+4} {top}Z','#4b4582')+''.join(S(f'M{f1(x-2+k*(w/2)/5)} {f1(top-k*roof/5+1)}H{f1(x+w+2-k*(w/2)/5)}','#2c2856',1) for k in range(1,5))+S(f'M{x-4} {top}L{f1(x+w/2)} {top-roof}','#a59adf',1.6)
    o+=R(x,top,w,H+40-top,fill)
    for yy in range(int(top)+12,H-6,24):
        for xx in range(int(x)+7,int(x+w)-10,17):
            if q.random()<.62:
                lit=q.random()<.6
                if lit: o+=C(xx+4.5,yy+6,13,glowg)
                o+=R(xx,yy,9,12,win if lit else '#3f3a70',1.5)+S(f'M{xx+4.5} {yy}v12M{xx} {yy+6}h9','#1a1736',1)+R(xx-1.5,yy+12,12,2,'#5a5394')
    return o
for a in [(118,40,338,20,h1,1),(166,34,322,26,h1,2),(204,46,342,18,h1,3),(256,36,318,30,h1,4),(296,60,334,24,h1,5)]: fg+=house(*a)
fg+=g(R(0,-46,20,90,h2)+P('M-3 -46L10 -84L23 -46Z','#4b4582')+S('M-3 -46L10 -84','#a59adf',1.6)+C(10,-30,7.5,'#fff1c0')+C(10,-30,7.5,'none',stroke='#d9a13c',stroke_width=1.6)+S('M10 -30V-35M10 -30L13.5 -28','#3a2a14',1.3)+S('M10 -84V-94','#d9a13c',1.4)+C(10,-95,1.8,'#ffd76a'),'translate(146 356)')
fg+=R(0,372,W,30,'#0d0c20')
# platform and astronomers
wood=s.lin([(0,'#a8703c'),(1,'#5a3418')])
fg+=R(226,352,128,8,wood,1)+''.join(R(x,360,5,34,wood) for x in (232,272,312,344))+S('M234 390L272 362M274 390L312 362M314 390L346 362','#4a2a12',2.6)
def astro(x,robe,dark,d,act):
    rg=s.lin([(0,robe),(1,dark)],0,0,1,1); skin='#f0be96'
    o=P('M-9 0C-10 -16 -8 -26 -5 -29H5C8 -26 10 -16 10 0Z',rg)+S('M0 -26V-1','#ffd76a',1)+''.join(P('M0 -2.4L.7 -.7L2.4 0L.7 .7L0 2.4L-.7 .7L-2.4 0L-.7 -.7Z','#ffe9a0',transform=f'translate({a} {b})') for a,b in [(-5,-8),(5,-14),(-4,-19),(6,-5)])
    o+=C(0,-34,5.4,skin)+P('M-5.2 -33C-6 -24 -2 -19 1 -18C5 -20 6 -27 5.3 -33C3 -30 -3 -30 -5.2 -33Z','#f6f2ea')+C(-2,-35,.8,'#22160e')+C(2.2,-35,.8,'#22160e')+P('M-8 -37C-3 -40 3 -40 8 -37L2 -58C0 -60 -1 -59 -1.6 -57Z',rg)+S('M-8 -37C-3 -40 3 -40 8 -37','#ffd76a',1.8)+C(1,-59,1.6,'#ffd76a')
    if act=='tel': o+=S('M5 -25L13 -29','#0000' if 0 else dark,4.4)+g(R(0,-2.4,13,4.8,gold,1)+R(12,-3.2,9,6.4,gold,1),'translate(7 -35) rotate(-34)')
    else: o+=an('wave2',S('M6 -25L15 -38',robe,4.4)+C(15.6,-39.5,2.4,skin),-d,'6px -25px')
    return g(an('hop2',o,-d),f'translate({x} 352) scale(1.05)')
fg+=astro(252,'#6a4ab0','#2f1f66',.2,'wave')+astro(288,'#b0444e','#541a2c',.7,'tel')+astro(324,'#2f8a80','#123f46',1.1,'wave')
# cannon
bz=s.lin([(0,'#4a5a78'),(.16,'#dfeaff'),(.36,'#93a6cc'),(.7,'#47587f'),(1,'#1c2440')]); bnd=s.lin([(0,'#7a5a24'),(.2,'#fff2c0'),(.5,'#d9a13c'),(1,'#5e3a10')])
can=P('M-22 -20C-34 -14 -34 14 -22 20Z',bz)+C(-34,0,5,bnd)+P('M-22 -22L132 -17V17L-22 22Z',bz)+R(126,-21,12,42,bnd,3)+E(138,0,4,16,'#0b0f1e')
for x,h in [(-20,24),(22,22.5),(64,21),(102,19.5)]: can+=R(x,-h,8,2*h,bnd,2)+''.join(C(x+4,y,1.1,'#5e3a10') for y in range(int(-h)+5,int(h)-2,7))
can+=S('M-10 -13L124 -10','#fff',2,opacity=.5)
wheel=C(0,0,34,'none',stroke='#5e3418',stroke_width=9)+C(0,0,34,'none',stroke='#a5683a',stroke_width=4)+C(0,0,38.5,'none',stroke='#2f1a0c',stroke_width=1.6)+''.join(S(f'M0 0L{f1(31*math.cos(i*math.pi/5))} {f1(31*math.sin(i*math.pi/5))}','#8a5230',5)+S(f'M0 0L{f1(31*math.cos(i*math.pi/5))} {f1(31*math.sin(i*math.pi/5))}','#c98a54',1.4) for i in range(10))+C(0,0,9,bnd)+C(0,0,3.6,'#5e3a10')
fg+=mv('rec',g(can,'translate(34 344) rotate(-42)'),.18)+g(wheel,'translate(38 358)')
fl=s.rad([(0,'#ffffff'),(.25,'#fff3a8'),(.6,'#ff9a3c',.85),(1,'#ff6a2c',0)]); sm=s.rad([(0,'#fffaf0',.98),(.6,'#cfc6e6',.85),(1,'#8f86c0',.0)],.4,.36,.62)
fg+='<sc-if value="{{ boom }}" hint-placeholder-val="{{ false }}"><g transform="translate(138 250)">'+an('flash',P('M0 0L10 -46L18 -14L50 -44L32 -6L66 -4L32 8L44 30L14 14L6 40Z',fl)+C(8,-8,46,fl))+''.join(an('blast',C(0,0,q,sm),d,'0px 0px').replace('class="blast"',f'class="blast{k}"') for k,q,d in [(1,22,0),(2,26,.04),(3,18,.08),(4,24,.02),(5,16,.1),(6,20,.06)])+'</g></sc-if>'
s.add(mv('fg',fg,1.1))
vg=s.rad([(0,'#05081c',0),(.68,'#05081c',0),(1,'#05081c',.55)],.5,.46,.72); s.add(R(0,0,W,H,vg))
body=s.out()
js="""const S=["Bir top, bir mermi, altı gökbilimci. Ay hiçbir şeyden habersiz.","Ateş! Kapsül göğe fırladı.","Tam isabet! Sinemanın en ünlü karelerinden biri böyle doğdu."];const h=v===2;return {say:S[v],calm:h?0:1,ouch:h?1:0,mt:h?'translate(182px,196px) scale(1.42)':v===1?'translate(212px,142px) scale(1.03)':'translate(214px,138px) scale(1)',mcls:h?'ouch':'bob',cl:h?'translate(-70px,60px)':'translate(0px,0px)',cr:h?'translate(80px,60px)':'translate(0px,0px)',cap:v===0?'translate(120px,267px) rotate(-42deg) scale(.6)':'translate(170px,140px) rotate(-38deg) scale(.9)',cd:v===0?0:.95,co:v===1?1:0,tr:v===1?1:0,boom:v===1,rec:v===1?'translate(-9px,8px)':'translate(0px,0px)',fg:h?'translate(0px,175px)':'translate(0px,0px)'};"""
META=dict(slug='moon-rocket-eye',label='Topla fırlatılan kapsül, yüzü olan Ay ve çatıda izleyen gökbilimciler',ctl=('auto',['Topu ateşle','…','Baştan çek']),js=js,v0=0,body=body,bg='#0b1236')
