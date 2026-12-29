from lib import *
s=Scene('tr',11); r=s.r; U=.026
class N:
    def __init__(n,seed): q=random.Random(seed); n.t={(i,j):q.random() for i in range(64) for j in range(64)}
    def v(n,x,y):
        i,j=math.floor(x),math.floor(y); a,b=x-i,y-j; a=a*a*(3-2*a); b=b*b*(3-2*b); t=lambda p,q:n.t[(p%64,q%64)]
        return (t(i,j)*(1-a)+t(i+1,j)*a)*(1-b)+(t(i,j+1)*(1-a)+t(i+1,j+1)*a)*b
    def f(n,x,y,o=4):
        v=0;a=.5
        for _ in range(o): v+=a*n.v(x,y); x*=2.03;y*=2.03;a*=.5
        return v
n1,n2=N(3),N(9)
hx=lambda c:tuple(int(c[i:i+2],16) for i in (1,3,5))
mix=lambda a,b,t:tuple(a[i]+(b[i]-a[i])*t for i in range(3))
def mesh(cells,color,shades=26):
    """triangles grouped by nearest colour"""
    out={}
    for tri in cells:
        c=color(tri); k=tuple(int(round(v/9)*9) for v in c); out.setdefault(k,[]).append(tri)
    return ''.join('<path stroke-linejoin="round" stroke-width=".5" stroke="{0}" fill="{0}" d="'.format('#%02x%02x%02x'%tuple(max(0,min(255,v)) for v in k))+''.join('M'+'L'.join(f'{f1(x)} {f1(y)}' for x,y in t)+'Z' for t in ts)+'"/>' for k,ts in out.items())
# --- Everest: peak at (0,-230), base y=0
top=[(-126,0),(-112,-30),(-96,-62),(-84,-78),(-70,-104),(-58,-112),(-46,-134),(-34,-152),(-22,-186),(-12,-206),(-4,-224),(0,-230),(5,-226),(14,-204),(24,-190),(34,-166),(46,-154),(56,-160),(64,-166),(72,-152),(82,-124),(94,-96),(104,-70),(116,-34),(128,0)]
def T(x):
    for (a,b),(c,d) in zip(top,top[1:]):
        if a<=x<=c: return b+(d-b)*(x-a)/(c-a)+(n2.f(x*.16+9,3,3)-.45)*9*(1 if abs(x)>5 else .2)
    return 0
def main(y): return (n1.f(3,y*.035,3)-.45)*46+ (y+230)*.09
def rel(x,y): # height map: big ridge + ribs running down
    d=x-main(y); ribs=abs(n1.f((x-main(y)*.4+(y+230)*(-.34 if d<0 else .30))*.052,y*.016,3)-.47)*2
    return -abs(d)*.62-ribs*46+n2.f(x*.05,y*.05,2)*16
def ecol(t):
    x=sum(p[0] for p in t)/3; y=sum(p[1] for p in t)/3; e=3.4
    gx=(rel(x+e,y)-rel(x-e,y))/(2*e); gy=(rel(x,y+e)-rel(x,y-e))/(2*e)
    l=1/math.sqrt(gx*gx+gy*gy+1); lit=max(0,min(1,(-gx*-.62+ -gy*-.45+.72)*l*.95)); lit=max(0,min(1,.5+(gx*.75+gy*.3)*l*.82+(n2.f(x*.3,y*.3,1)-.5)*.16))
    alt=(-y)/230; steep=1-l
    snow=alt*1.18+(n2.f(x*.05+4,y*.035,3)-.5)*1.5-steep*.3+(.12 if lit<.45 else 0)+.06
    rock=mix(hx('#2b2d50'),hx('#d3a58c'),lit); 
    if 150<-y<163: rock=mix(rock,hx('#e6b878'),.45)
    sn=mix(hx('#6f86c4'),hx('#ffffff'),min(1,lit*1.35)); k=max(0,min(1,(snow-.56)*7)); c=mix(rock,sn,k)
    return c
cells=[]; dx,dy=4.4,4.8
jit=lambda i,j:(n1.t[(i%64,j%64)]-.5,n2.t[(j%64,i%64)]-.5)
def pt(i,j):
    a,b=jit(i,j); x=-129+i*dx+a*2.9; y=-232+j*dy+b*2.9; return x,y
for i in range(60):
    for j in range(50):
        q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)]
        for t in ([q[0],q[1],q[2]],[q[0],q[2],q[3]]):
            tt=[(x,min(4,max(y,T(max(-126,min(128,x)))))) for x,y in t]
            if max(p[1] for p in tt)-min(p[1] for p in tt)<.25 or all(abs(p[1]-T(max(-126,min(128,p[0]))))<.01 for p in tt): continue
            if all(p[0]<-125 or p[0]>127 for p in t): continue
            cells.append(tt)
ever=mesh(cells,ecol)
q=random.Random(6); un=ridge(q,-122,2,124,2,9,5); ever=P('M-127 0'+'L'+line(un)[1:]+'L129 0Z','#2b2d50')+P('M-127 0'+'L'+line([(x,y*.5) for x,y in un])[1:]+'L129 0Z','#4d4660')+ever
rim=[(x,T(x)) for x in range(-126,6,3)]; ever+=S(line(rim),'#fff6e6',1.1,opacity=.7)
plume=s.lin([(0,'#fff',.85),(1,'#fff',0)],0,0,1,0)
ever+=an('plume',P('M2 -229C20 -240 46 -238 78 -248C60 -232 34 -222 8 -222Z',plume)+P('M4 -227C22 -232 40 -230 60 -234C44 -224 26 -218 9 -220Z',plume,opacity=.7),0)
# flag on the summit
ever+=S('M0 -230V-243','#5b3b22',1.3)+an('wave3',P('M0 -243C5 -246 8 -241 14 -244V-235C8 -232 5 -237 0 -234Z','#ff705d'),0)
# --- sky
sky=s.lin([(0,'#3f8fd8'),(.45,'#9fd6f5'),(.8,'#ffe9c9'),(1,'#ffd2a0')],0,-300,0,0,True); sun=s.rad([(0,'#fffbe0'),(.18,'#fff0b0',.9),(.4,'#ffe39a',.35),(1,'#ffe39a',0)])
w=R(-10,-320,378,330,sky)+an('glow2',C(292,-196,92,sun))+C(292,-196,17,'#fffdf0')
rg=s.rad([(0,'#fff6d0',.26),(1,'#fff6d0',0)],292,-196,190,True); rays=''.join(P(f'M292 -196L{f1(292+190*math.cos(a))} {f1(-196+190*math.sin(a))}L{f1(292+190*math.cos(a+.09))} {f1(-196+190*math.sin(a+.09))}Z',rg) for a in [i*.35 for i in range(18)]); w+=an('spin3',rays,0,'292px -196px')
cg=s.lin([(0,'#ffffff'),(.6,'#f4f7ff'),(1,'#b9cdea')])
def cloud(x,y,z,seed):
    q=random.Random(seed); o=E(0,4,44,8,'#aac3e6',opacity=.75); cs=[(-34,0,11),(-20,-9,15),(-2,-15,19),(17,-9,15),(33,0,11),(6,-2,14),(-12,0,13)]
    for a,b,c in cs: o+=C(a+q.uniform(-2,2),b,c,cg)
    for a,b,c in cs[:5]: o+=S(f'M{f1(a-c*.7)} {f1(b-c*.35)}A{f1(c*.8)} {f1(c*.8)} 0 0 1 {f1(a+c*.3)} {f1(b-c*.75)}','#fff',1.6,opacity=.95)
    return g(o,f'translate({x} {y}) scale({z})')
w+=an('drift2',cloud(66,-206,.85,1)+cloud(330,-130,.7,3),0)+an('drift2',cloud(20,-120,.62,2)+cloud(250,-238,.5,5),-5)
fr=s.lin([(0,'#a9b6dc'),(1,'#e6cfd0')]); q=random.Random(4)
for base,amp,op_ in [(-34,20,.75),(-16,14,1)]:
    p=ridge(q,-10,base,370,base+4,amp,6); w+=P(line(p)+'L370 2L-10 2Z',fr,opacity=op_)
    w+=S(line(p),'#fff',.8,opacity=.5)
# --- water behind
wat=s.lin([(0,'#35b6dc'),(.12,'#1c86c4'),(.32,'#125a9c'),(.58,'#0b2f66'),(.82,'#061a40'),(1,'#030d24')],0,0,0,340,True); w+=R(-10,0,378,350,wat)
sh=s.lin([(0,'#d8fbff',.42),(1,'#d8fbff',0)],0,0,0,150,True)
for i,(x,a,b) in enumerate([(30,24,70),(92,14,44),(150,30,78),(226,18,50),(292,26,72)]): w+=an('shaft',P(f'M{x} 0H{x+a}L{x+a-40} 150H{x-b}Z',sh),-i*1.3)
# far trench wall
def wall(side,seed,c0,c1,inner,ytop,op=1):
    m=N(seed); cs=[]; ds=6.4
    def edge(y): t=(y-ytop)/(290-ytop); t=max(0,min(1,t)); return inner(t)+(m.f(5,y*.06,4)-.47)*26
    for j in range(int((346-ytop)/ds)+1):
        for i in range(24):
            def p(a,b): 
                y=ytop+b*ds+(m.t[(a%64,b%64)]-.5)*3; e=edge(y); return min(e,-14+a*ds+(m.t[(b%64,a%64)]-.5)*3.6),y
            q=[p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)]
            for t in ([q[0],q[1],q[2]],[q[0],q[2],q[3]]):
                area=abs((t[1][0]-t[0][0])*(t[2][1]-t[0][1])-(t[2][0]-t[0][0])*(t[1][1]-t[0][1]))
                if area>.6: cs.append(t)
    def col(t):
        x=sum(p[0] for p in t)/3; y=sum(p[1] for p in t)/3; h=lambda a,b:abs(m.f(a*.06,b*.1,4)-.48)*60+(8*(((b+m.f(a*.03,3)*30)%17)/17))
        gx=(h(x+1.5,y)-h(x-1.5,y))/3; gy=(h(x,y+1.5)-h(x,y-1.5))/3; l=max(0,min(1,.45+gy*.22+gx*.16)); near=max(0,1-(edge(y)-x)/30)*.3
        k=(y-ytop)/(346-ytop); return mix(mix(hx(c0[0]),hx(c0[1]),min(1,l+near)),mix(hx(c1[0]),hx(c1[1]),min(1,l+near)),k)
    o=mesh(cs,col); return g(o,'translate(358 0) scale(-1 1)') if side else o
w+=g(wall(0,21,('#0e3f74','#2f7fae'),('#04122c','#123a66'),lambda t:8+70*t**1.1,70)+wall(1,23,('#0e3f74','#2f7fae'),('#04122c','#123a66'),lambda t:8+66*t**1.1,82),opacity=.8)
# animals behind the mountain
wh=s.lin([(0,'#6d8ba8'),(.55,'#3d5a7a'),(1,'#9db7c9')])
whale=P('M-58 -4C-56 -20 -30 -24 -6 -20C20 -17 44 -8 62 -2C68 -8 74 -14 84 -15C82 -7 78 -2 72 0C78 4 82 9 82 16C72 14 66 7 61 3C42 10 14 17 -14 17C-26 17 -34 14 -40 11L-56 9C-59 6 -59 0 -58 -4Z',wh)+S('M-56 6C-44 10 -36 8 -28 8','#20354d',1.3)+C(-26,2,1.7,'#0b1626')+C(-26.5,1.4,.6,'#fff')+P('M-12 12C-10 22 -2 28 6 28C6 20 4 14 0 11Z','#34506e')+''.join(S(f'M{x} {y}c6 -1.4 12 -1 18 .6','#a9c3d6',.7,opacity=.5) for x,y in [(-48,-10),(-34,-14),(-14,-13),(6,-9),(-20,-6),(14,-3),(28,-2)])+S('M34 -9L38 -13L43 -8','#34506e',2)
w+=an('cruise',an('bob3',g(whale,'scale(.62)')),0,'').replace('class="cruise"','class="cruise"')
fish=P('M-6 0C-3 -4 3 -4 6 0C3 4 -3 4 -6 0ZM6 0L10 -3.4V3.4Z','{c}')+C(-3.4,-.6,.8,'#10243c')+S('M-1 -2.2C0 -.8 0 .8 -1 2.2','#fff',.6,opacity=.6)
sch=''.join(g(fish.replace('{c}',r.choice(['#ffd76a','#ffb455','#ffe9a0'])),f'translate({f1(r.gauss(0,24))} {f1(r.gauss(0,9))}) scale({f1(r.uniform(.6,1.05))})') for _ in range(26)); w+=an('school',an('bob3',sch),-4)
# --- mountain, then water in front of it
w+='{EV}'
fw=s.lin([(0,'#2aa6d6',.3),(.2,'#1a72b4',.42),(.5,'#0c3a78',.55),(1,'#041536',.72)],0,0,0,340,True); w+=R(-10,0,378,350,fw)
# --- front walls, floor
w+=wall(0,31,('#0a2c58','#1f6a98'),('#020918','#0e2b52'),lambda t:-10+58*t**1.6,120)+wall(1,33,('#0a2c58','#1f6a98'),('#020918','#0e2b52'),lambda t:-10+60*t**1.5,134)
fl=s.lin([(0,'#3a4a6a'),(.3,'#1a2745'),(1,'#050c1e')],0,280,0,340,True); q=random.Random(8); p=ridge(q,-10,284,368,286,5,6); w+=P(line(p)+'L368 350L-10 350Z',fl)+S(line(p),'#7f93bd',.9,opacity=.6)
w+=''.join(E(q.uniform(0,358),q.uniform(292,334),q.uniform(2,8),q.uniform(.8,2.4),q.choice(['#4c5f86','#0a1430']),opacity=.6) for _ in range(46))
# hot vents
vent=s.lin([(0,'#6b5a5a'),(1,'#2a2030')]); vs=s.rad([(0,'#2a3350',.9),(1,'#2a3350',0)])
for x,h in [(44,24),(56,16)]: w+=P(f'M{x-6} 288L{x-3} {288-h}H{x+3}L{x+7} 288Z',vent)+E(x,288-h,3.2,1.2,'#ff9a5c')+''.join(g(an('smoke2',C(0,0,6,vs),-i*.8),f'translate({x} {284-h})') for i in range(5))
w+=''.join(S(f'M{x} 287C{x-2} 280 {x+2} 276 {x} {f1(287-l)}','#f3e2d8',1.8)+C(x,287-l,1.8,'#e2453a') for x,l in [(66,11),(70,15),(74,9),(36,12),(32,8)])
# jellyfish
def jelly(c1,c2):
    gl=s.rad([(0,c1,.55),(1,c1,0)]); b=s.rad([(0,'#fff',.95),(.5,c1,.85),(1,c2,.75)],.45,.3,.75)
    return C(0,0,30,gl)+''.join(an('tent',S(f'M{x} 3C{x-4} 13 {x+4} 20 {x-1} {f1(l)}',c1,1.1,opacity=.75),-i*.3) for i,(x,l) in enumerate([(-9,28),(-5,36),(-1,31),(3,38),(7,27),(10,22)]))+an('pump',P('M-13 4C-14 -14 14 -14 13 4C10 1 8 5 5 3C3 1 1 5 -2 3C-5 1 -7 5 -9 3C-11 2 -12 3 -13 4Z',b)+S('M-8 -4C-5 -9 2 -10 6 -8','#fff',1.4,opacity=.9)+C(-3,-2,1.6,'#fff',opacity=.6)+C(4,-3,1.2,'#fff',opacity=.6))
w+=g(an('bob3',jelly('#ff9ae0','#8a4ad0')),'translate(60 112)')+g(an('bob3',jelly('#7fe8ff','#2f7fd0'),-1.5),'translate(284 132) scale(.8)')+g(an('bob3',jelly('#c0a0ff','#5a4ad0'),-.8),'translate(88 146) scale(.5)')
# anglerfish
lg=s.rad([(0,'#f4ffd0',.95),(.25,'#c8ff8a',.6),(1,'#8affc0',0)]); ab=s.rad([(0,'#6a5570'),(1,'#1a1426')],.4,.35,.75)
ang=an('glow2',C(-30,-15,26,lg))+P('M22 0L38 -11C35 -3 35 4 38 11Z','#3a2c46')+P('M-22 2C-22 -17 4 -22 22 -4C27 1 25 5 21 6C8 20 -20 20 -22 2Z',ab)+P('M-23 0C-14 5 -8 6 0 4C-4 13 -18 14 -23 0Z','#0a0612')+''.join(P(f'M{x} {y}l1.5 {h}l1.7 {f1(-h*.9)}Z','#f3ecd8') for x,y,h in [(-20,2,5),(-16,3.6,6),(-12,4.6,5),(-8,5,6),(-4,4.6,4)])+''.join(P(f'M{x} {y}l1.4 -4.6l1.5 4.2Z','#f3ecd8') for x,y in [(-18,8.5),(-13,10.4),(-8,9.8)])+C(-8,-6,3.6,'#e9f7c0')+C(-8.8,-6,1.9,'#0c0a14')+S('M-6 -14C-14 -30 -26 -28 -30 -17','#6a5570',1.6)+C(-30,-15,3,'#fbffe0')+S('M2 -12C8 -20 14 -18 16 -10M4 2C9 0 12 3 12 7','#7d6684',1.3)
w+=g(an('bob3',ang,-1),'translate(276 212) scale(.95)')
# submersible with lamps
hl=s.lin([(0,'#fff8c8',.62),(1,'#fff8c8',0)],0,0,1,0); sb=s.lin([(0,'#ffe98a'),(.45,'#f5b921'),(1,'#a8640e')])
sub=P('M14 2L112 -20V34L14 8Z',hl)+P('M-24 -8C-24 -16 12 -16 18 -8C24 0 18 10 8 11H-14C-24 11 -28 0 -24 -8Z',sb)+R(-10,-21,14,9,sb,3)+C(8,-1,7.4,'#5a4a2a')+C(8,-1,5.8,'#bfeaff')+S('M4.6 -3.4C6 -6 9 -6.4 11 -5','#fff',1.3)+S('M-20 -4C-10 -8 0 -8 0 -8','#fff',1.6,opacity=.55)+C(-6,2,1,'#8a5a10')+C(-12,2,1,'#8a5a10')+C(-18,1,1,'#8a5a10')+R(-20,13,30,3,'#8a5a10',1.5)+S('M-14 11V14M4 11V14','#8a5a10',1.6)+g(an('prop',E(0,0,1.6,8,'#d9dfe8')),'translate(-28 1)')+S('M18 6L27 12L24 17','#d9dfe8',2)
w+=g(an('bob3',sub,-2),'translate(112 238) scale(.85)')
# plankton and snow of the deep
w+=''.join(an('sink',C(r.uniform(0,358),r.uniform(20,300),r.uniform(.4,1.2),'#dff4ff',opacity=round(r.uniform(.25,.8),2)),-r.uniform(0,9)) for _ in range(16))
w+=op('bu',''.join(an('rise2',C(x,y,q_,'none',stroke='#e6fbff',stroke_width=.9)+C(x-q_*.35,y-q_*.35,q_*.25,'#fff'),-i*.37) for i,(x,y,q_) in enumerate([(130,70,3),(150,96,2),(196,60,3.6),(214,110,2.4),(236,80,3),(170,54,2.2),(120,120,2.6),(250,130,2)])))
# --- surface
sf=s.lin([(0,'#ffffff',.95),(.2,'#9fe8f5',.85),(1,'#2aa6d6',.1)])
def wave(y,a,l,fill,h): return P(f'M-60 {y}'+''.join(f'q{l/4} {-a} {l/2} 0t{l/2} 0' for _ in range(int(480/l)+1))+f'V{y+h}H-60Z',fill)
w+=an('wa1',wave(0,4,40,'#1f8fc8',9),0).replace('<g','<g opacity=".55"',1)+'{SHIP}'+an('wa2',wave(3,4.4,48,sf,16),0)
# ship
hull=s.lin([(0,'#ffffff'),(.38,'#e9eef5'),(.4,'#d8433a'),(1,'#7a1c1c')]); cab=s.lin([(0,'#ffffff'),(1,'#c6d2e2')])
ship=P('M-34 -5H36L29 9H-27Z',hull)+S('M-34 -5H36','#a9b7c9',1)+R(-20,-15,34,10,cab,1.5)+R(-14,-23,20,8,cab,1.5)+''.join(R(x,-12,4,4,'#2f5f88',.8) for x in (-16,-9,-2,5))+''.join(R(x,-21,4,3.4,'#2f5f88',.8) for x in (-11,-5,1))+R(8,-28,7,13,'#e2604c',1)+R(8,-25,7,3,'#fff')+S('M-4 -23V-40M-4 -36L14 -26M-4 -36L-20 -15','#5a6b80',1)+P('M-4 -40L6 -37L-4 -34Z','#ff705d')+S('M20 -5V-24L33 -14','#e8a13a',2.2)+''.join(C(x,-1.6,.9,'#4a5a70') for x in range(-26,30,8))+''.join(g(an('smoke',C(0,0,4,'#e6ebf3',opacity=.8),-i*1.1),'translate(11 -30)') for i in range(3))
w=w.replace('{SHIP}',g(an('rock2',ship),'translate(48 -2) scale(1)')).replace('{EV}',f'<g style="transform: {{{{ m }}}}; transition: transform .3s linear">{ever}</g>')
# ruler (moves with the water)
rul=S('M351 0V285','#fff',1.2,opacity=.75)
for m in range(0,11000,500):
    y=m*U; big=m%2000==0; rul+=S(f'M{343 if big else 347} {f1(y)}H351','#fff',1.2 if big else .8,opacity=.85)
    if big and m: rul+=txt(339,f1(y+3.6),'{{ d'+str(m//2000)+' }}',10.5,'#fff','end',700,opacity=.92)
w+=rul+op('la',S('M196 54H262M262 3V51M258 6L262 2L266 6M258 48L262 52L266 48','#ffe07a',1.8)+R(268,18,54,20,'#ffe07a',10)+txt(295,32.4,'≈ 2 km',12,'#1f2421','middle',800))
s.add(f'<g style="transform: {{{{ cam }}}}; transition: transform .3s linear">{w}</g>')
s.add(R(0,0,W,H,s.rad([(0,'#020a1e',0),(.7,'#020a1e',0),(1,'#020a1e',.42)],.5,.46,.75)))
js="""const k=v/10935,nf=n=>n.toLocaleString('tr-TR'),peak=8849-v,f=n=>nf(Math.round(Math.abs(n)/10)*10);const o={cam:`translate(0px,${(262-k*k*(3-2*k)*200).toFixed(1)}px)`,m:`translate(186px,${(v*.026).toFixed(1)}px)`,bu:v>700?1:0,la:v>10700?1:0,vLabel:nf(v)+' m',say:v<200?'Everest deniz kıyısında: 8.849 metre.':peak>150?'Suyun üstünde kalan: '+f(peak)+' metre.':peak>-150?'Zirve tam su yüzeyinde. Daha dibe var!':v<10700?'Zirvenin üstünde '+f(peak)+' metre su.':'Dibe oturdu. Zirvesi hâlâ 2 kilometre suyun altında.'};for(let i=1;i<6;i++)o['d'+i]=nf(i*2000);return o;"""
META=dict(slug='everest-in-trench',label='Mariana Çukuru\'na indirilen Everest, derinlik cetveli ve derin deniz canlıları',ctl=('slide','Dağı indir',0,10935,1,' m'),js=js,v0=0,body=s.out(),bg='#0b2f66')
