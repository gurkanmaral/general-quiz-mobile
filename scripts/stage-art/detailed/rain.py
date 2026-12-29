from lib import *
s=Scene('at',6); r=s.r
s.add(R(0,0,W,240,s.lin([(0,'#1f6fc4'),(.5,'#6fb8ec'),(1,'#ffe6c0')])))
s.add(op('eve',R(0,0,W,240,s.lin([(0,'#4a3a8a'),(.45,'#d8688a'),(.8,'#ffb060'),(1,'#ffe0a0')])),.5))
s.add(mv('sun',C(0,0,70,s.rad([(0,'#fff8d8',.95),(.25,'#ffe89a',.5),(1,'#ffe08a',0)]))+C(0,0,17,s.rad([(0,'#fffef2'),(1,'#ffe48a')])),.35,'linear'))
cb=s.blur(4)
def cl(x,y,z): return g(''.join(E(a,b,c,d,'#fff',opacity=.75,filter=cb) for a,b,c,d in [(-22,2,20,6),(0,-3,22,9),(24,2,20,6)]),f'translate({x} {y}) scale({z})')
s.add(an('drift3',cl(70,60,1)+cl(300,88,.7)))
# volcanoes
def peak(cx,base,h,w,c0,c1,snow,seed):
    q=random.Random(seed); p=ridge(q,cx-w,base,cx-9,base-h,7,5)[:-1]+[(cx-9,base-h),(cx,base-h+4),(cx+9,base-h+1)]+ridge(q,cx+9,base-h+1,cx+w,base,7,5)[1:]
    o=P(line(p)+'Z',s.lin([(0,c0),(1,c1)],0,0,1,.5))
    if snow: 
        z=[(x,y) for x,y in p if y<base-h*.66]; o+=P(line(z)+'L'+'L'.join(f'{f1(x)} {f1(y)}' for x,y in [(z[-1][0]-8,base-h*.5),(cx+13,base-h*.68),(cx+5,base-h*.46),(cx-6,base-h*.66),(cx-16,base-h*.52),(z[0][0]+6,base-h*.62)])+'Z','#fff',opacity=.95)
    return o
t1=s.tex(.022,.03,6,5,215,45,3); s.add(g(peak(70,216,82,104,'#c99aa8','#8a6a96',1,2)+peak(196,216,60,90,'#c49a9e','#8a6a8e',0,4)+peak(300,216,98,112,'#d0a0a4','#7e5e8c',1,5),filter=t1,opacity=.95))
s.add(R(-10,186,380,34,s.lin([(0,'#ffe6c8',0),(1,'#ffe6c8',.75)])))
# dunes
t2=s.tex(.012,.12,3,4,250,55,5)
s.add(g(P('M-10 214C50 200 110 208 170 212C240 216 300 200 370 208V260H-10Z',s.lin([(0,'#f2bd86'),(1,'#c97f4e')]))+P('M-10 214C50 200 110 208 170 212C120 218 60 216 -10 236Z','#fff0cc',opacity=.3),filter=t2))
# cracked salt flat
s.add(g(P('M-10 236C90 228 260 230 370 236V380H-10Z',s.lin([(0,'#f0cda0'),(.3,'#d99a66'),(1,'#8a4a30')])),filter=s.tex(.05,.08,3,4,220,55,9)))
q=random.Random(12); ys=[238,246,257,272,292,318,350,390]
pts={}
for i,y in enumerate(ys):
    for j in range(-9,10): z=(y-190)/7.2*1.0; pts[i,j]=(179+(j+(i%2)*.5)*z*1.35+q.uniform(-.46,.46)*z,y+q.uniform(-.3,.3)*z*.6)
cr=''
for i in range(len(ys)-1):
    for j in range(-9,9):
        a,b=pts[i,j],pts[i,j+1]; c=pts[i+1,j+(i%2)] if (i+1,j+(i%2)) in pts else a; w=.5+i*.32
        for u,v in((a,b),(a,c)):
            m=((u[0]+v[0])/2+q.uniform(-2,2),(u[1]+v[1])/2+q.uniform(-1.4,1.4)); cr+=S(f'M{f1(u[0])} {f1(u[1])}L{f1(m[0])} {f1(m[1])}L{f1(v[0])} {f1(v[1])}','#5a2a1a',f1(w))+S(f'M{f1(u[0])} {f1(u[1]+w)}L{f1(m[0])} {f1(m[1]+w)}L{f1(v[0])} {f1(v[1]+w)}','#ffe6c0',f1(w*.6),opacity=.6)
s.add(cr)
def stone(x,y,z): return g(E(2,5,15,4,'#3a160e',opacity=.5,filter=s.blur(1.5))+g(P('M-13 4C-15 -5 -5 -11 3 -9C12 -8 15 0 12 5C4 8 -8 8 -13 4Z',s.lin([(0,'#f0b890'),(1,'#7a402c')])),filter=t1),f'translate({x} {y}) scale({z})')
s.add(stone(34,300,1.2),stone(56,308,.7),stone(318,330,1.4),stone(292,262,.6))
# cactus and a bleached skull
cg=s.lin([(0,'#7aa05a'),(.4,'#4a7a48'),(1,'#1f4034')],0,0,1,0)
s.add(g(E(6,2,26,5,'#3a160e',opacity=.5)+P('M-7 0V-66C-7 -76 7 -76 7 -66V0Z',cg)+P('M-7 -24H-18C-24 -24 -24 -30 -24 -34V-46C-24 -52 -15 -52 -15 -46V-34H-7Z',cg)+P('M7 -34H16C16 -34 16 -40 16 -56C16 -62 25 -62 25 -56V-34C25 -26 20 -24 16 -24H7Z',cg)+''.join(S(f'M{x} -68V-2','#a8c878',.7,opacity=.7) for x in(-3.6,0,3.6))+''.join(S(f'M{x} {y}l{d} -2','#fff6d8',.7) for y in range(-64,-2,7) for x,d in((-7,-3),(7,3),(0,2)))+E(0,-73,4,2.6,'#ff7ab0')+E(20.5,-61,3,2,'#ff7ab0'),'translate(44 268) scale(.9)'))
s.add(g(E(2,8,20,4,'#3a160e',opacity=.45)+S('M-12 -6C-24 -8 -26 -18 -22 -22M12 -6C24 -8 26 -18 22 -22','#f2e2c4',4)+P('M-12 -9C-10 -14 10 -14 12 -9C13 -3 8 0 6 7C5 12 -5 12 -6 7C-8 0 -13 -3 -12 -9Z',s.lin([(0,'#fffaf0'),(1,'#d0b48c')]))+E(-6,-4,2.8,3.2,'#4a2a1c')+E(6,-4,2.8,3.2,'#4a2a1c')+S('M-2 7v2.4M2 7v2.4','#4a2a1c',1.4),'translate(312 290) scale(1.05)'))
# the gauge: glass 40 mm tall on a scale of 4.6 px/mm; water height 0.76 mm a year
gx,gy,gh=179,338,196
s.add(E(gx+10,gy+8,66,10,'#2a0e08',opacity=.55,filter=s.blur(5)))
s.add(g(P(f'M{gx-52} {gy-4}H{gx+52}L{gx+58} {gy+12}H{gx-58}Z',s.lin([(0,'#c98a52'),(1,'#5e3218')])),filter=s.tex(.02,.2,3,3)),R(gx-52,gy-5,104,3,'#ffdca8'))
s.add(P(f'M{gx-34} {gy-gh}H{gx+34}V{gy-12}Q{gx+34} {gy-4} {gx+26} {gy-4}H{gx-26}Q{gx-34} {gy-4} {gx-34} {gy-12}Z','#dff4ff',opacity=.3))
wg=s.lin([(0,'#8fe4ff'),(.25,'#3fa8e8'),(1,'#1a62b8')],0,0,1,0)
s.add(box(gx-31,gy-gh,62,gh-7,mv('wy',P(f'M{gx-31} {gy-7}H{gx+31}V{gy+gh}H{gx-31}Z',wg)+E(gx,gy-7,31,3.4,'#c8f4ff')+S(f'M{gx-30} {gy-7}H{gx+30}','#fff',1.2,opacity=.8)+R(gx-25,gy-3,6,gh-14,'#fff',3,opacity=.35),.3,'linear')))
gls=s.lin([(0,'#fff',.75),(.1,'#fff',.15),(.5,'#fff',.02),(.88,'#bfe6ff',.25),(1,'#fff',.7)],0,0,1,0)
s.add(P(f'M{gx-34} {gy-gh}H{gx+34}V{gy-12}Q{gx+34} {gy-4} {gx+26} {gy-4}H{gx-26}Q{gx-34} {gy-4} {gx-34} {gy-12}Z',gls,stroke='#eafaff',stroke_width=2)+E(gx,gy-gh,35.5,6,'none',stroke='#fff',stroke_width=2.4)+S(f'M{gx-26} {gy-gh+14}V{gy-22}','#fff',3.4,opacity=.75)+S(f'M{gx-19} {gy-gh+14}V{gy-gh+70}','#fff',1.6,opacity=.6))
for mm in range(0,41,1):
    y=gy-7-mm*4.6; b=mm%10==0; s.add(S(f'M{gx+34} {f1(y)}h{-14 if b else -9 if mm%5==0 else -5}','#17425e',1.6 if b else .8))
    if b and mm: s.add(R(gx+40,y-9,26,17,'#fff',8,opacity=.92),txt(gx+53,f1(y+4),str(mm),11.5,'#17425e','middle',800))
s.add(R(gx+40,gy-16,30,17,'#fff',8,opacity=.92),txt(gx+55,f1(gy-3.4),'mm',11.5,'#17425e','middle',800))
# lizard on the stand
s.add(g(S('M-16 3C-26 6 -30 -2 -36 2','#7a8a3a',3)+S('M-8 2l-5 5M6 2l5 5M-6 0l-6 -3M8 0l5 -4','#5e6e2c',2)+E(0,0,14,5,s.lin([(0,'#c8d06a'),(1,'#5e6e2c')]))+E(15,-3,6.4,4.4,'#a8b450')+C(17,-4.6,1.3,'#1a1a10')+C(17.3,-5,.4,'#fff')+''.join(C(x,-1.6,1,'#5e6e2c') for x in(-8,-3,2,7)),'translate(108 334) scale(.8)'))
s.add(op('heat',''.join(an('shim',S(f'M{x} 232q4 -5 0 -10t0 -10','#fff6dc',1.6,opacity=.6),-i*.5) for i,x in enumerate((90,140,230,262))),.4),vig(s,'#3a1408',.42))
js="""const mm=v*.76,a=Math.PI*((v*7)%50)/50;return {wy:`translateY(${(-Math.max(1.4,mm*4.6)).toFixed(1)}px)`,sun:`translate(${(180-150*Math.cos(a)).toFixed(0)}px,${(150-112*Math.sin(a)).toFixed(0)}px)`,eve:v%6===5?1:0,heat:1,say:''}"""
META=dict(slug='driest-hot-desert',js=js,lo=1,hi=50,v0=18,body=s.out(),bg='#6fb8ec')
