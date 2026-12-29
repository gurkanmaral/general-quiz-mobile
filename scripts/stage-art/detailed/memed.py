from lib import *
s=Scene('im',8); r=s.r
s.add(R(0,0,W,H,s.lin([(0,'#3a2466'),(.25,'#a83e6e'),(.5,'#f2744a'),(.75,'#ffc46a'),(1,'#ffe6a8')])))
s.add(C(96,118,110,s.rad([(0,'#fff3c0',.9),(.25,'#ffd87a',.55),(1,'#ff9a5c',0)])),C(96,118,27,s.rad([(0,'#fffdf0'),(1,'#ffe48a')])))
cb=s.blur(3)
for x,y,w,c in [(250,58,90,'#e8587a'),(290,70,60,'#ffb07a'),(60,66,80,'#c84a7a'),(180,92,70,'#ffc28a'),(320,110,60,'#ffd09a'),(20,150,60,'#ffe0a8')]: s.add(E(x,y,w,4.6,c,opacity=.75,filter=cb))
tx=[s.tex(.02,.035,k,5,200,42,sd) for k,sd in((5,2),(7,4),(9,6),(9,8))]
def rng(pts,c0,c1,seed,ro,t,snow=False,trees=0,tc=''):
    q=random.Random(seed); p=[]
    for a,b in zip(pts,pts[1:]): p+=ridge(q,*a,*b,ro,5)[:-1]
    p.append(pts[-1]); o=g(P(line(p)+f'L{p[-1][0]} 392L{p[0][0]} 392Z',s.lin([(0,c0),(1,c1)],0,min(y for _,y in p),0,380,True)),filter=t)
    if snow:
        for i,(x,y) in enumerate(p):
            if y<min(yy for _,yy in p)+16: o+=P(f'M{f1(x)} {f1(y)}l6 9l-4 -1l-2 7l-3 -6l-4 3Z','#fff',opacity=.85)
    o+=S(line(p),'#ffe0a8',1.1,opacity=.55)
    for _ in range(trees):
        i=q.randrange(len(p)); x,y=p[i]; y+=q.uniform(4,34); z=q.uniform(.6,1.25); o+=g(P('M0 -15L5 -5H2.6L7 3H-7L-2.6 -5H-5Z',tc)+P('M0 -15L-5 -5H-2.6L-7 3H-2Z','#ffd08a',opacity=.22),f'translate({f1(x)} {f1(y)}) scale({z:.2f})')
    return o
L=[rng([(-10,178),(48,120),(92,150),(148,84),(196,132),(252,96),(300,140),(368,108)],'#b0608a','#e89a86',3,8,tx[0],True),
   rng([(-10,214),(40,176),(110,206),(170,160),(230,200),(300,166),(368,196)],'#8a3e6e','#c4685e',5,8,tx[1],False,22,'#5a2a56'),
   rng([(-10,252),(60,226),(130,250),(210,206),(280,238),(368,214)],'#5e2a58','#8a3e4c',7,7,tx[2],False,34,'#3a1a44'),
   rng([(-10,290),(80,276),(150,262),(230,284),(368,254)],'#3a1a42','#2a1030',9,5,tx[3],False,20,'#1c0a28')]
hz=lambda y:E(179,y,230,16,'#ffb070',opacity=.3,filter=s.blur(9))
wg="M2 1C10 -10 24 -17 40 -15L47 -11L41 -11.5L46 -7.5L39 -9L43 -4.5L36 -6.5L38 -2C28 -5 16 0 8 6Z"
hawk=P(wg,'#3a1a2a')+P(wg,'#3a1a2a',transform='scale(-1 1)')+S('M4 0C12 -9 24 -14 39 -13M-4 0C-12 -9 -24 -14 -39 -13','#e8a068',1.4,opacity=.85)+P('M-5 -1C-5 -9 5 -9 5 -1L4 9L9 19L4 17.5L0 20L-4 17.5L-9 19L-4 9Z','#4a2230')+S('M-3 13L-5 17M0 13V18M3 13L5 17','#e8a068',.8,opacity=.7)+C(0,-6,3.6,'#5a2c34')+P('M-1.4 -8.6L0 -12L1.4 -8.6Z','#ffc46a')
s.add(an('soar2',g(hawk,'scale(.8)'),0))
s.add(mv('r0',L[0]+hz(196),1.1,'cubic-bezier(.2,.8,.3,1)'),mv('r1',L[1]+hz(232),1.1,'cubic-bezier(.2,.8,.3,1)'),mv('r2',L[2],1.1,'cubic-bezier(.2,.8,.3,1)'))
# burning thistles in the second book
fl=s.lin([(0,'#ffe97a',0),(.3,'#ffd23c'),(.7,'#ff7a1c'),(1,'#c42a10')]); fire=''
for i in range(11):
    x=18+i*33; z=r.uniform(.7,1.3); fire+=g(an('flame',P('M0 0C-11 -4 -10 -17 -4 -24C-4 -18 -1 -18 0 -36C8 -26 12 -14 9 -6C7 -1 4 0 0 0Z',fl),-i*.23)+C(0,-12,22,s.rad([(0,'#ff9a3c',.5),(1,'#ff9a3c',0)])),f'translate({x} {286+8*math.sin(i)}) scale({z:.2f})')
s.add(op('fi',E(179,280,200,34,'#ff8a3c',opacity=.6,filter=s.blur(14))+fire+''.join(an('rise',C(r.uniform(10,350),r.uniform(230,276),r.uniform(.8,1.8),'#ffe08a'),-r.uniform(0,2.6)) for _ in range(12)),.6))
s.add(mv('r3',L[3],1.1,'cubic-bezier(.2,.8,.3,1)'))
# rider
hc=s.lin([(0,'#8a4a2c'),(.5,'#5a2818'),(1,'#2a100c')]); 
horse=P('M-34 -6C-44 -10 -52 -2 -56 12C-50 8 -46 8 -42 6C-44 14 -48 22 -58 30L-54 34C-44 28 -36 20 -32 12L-28 14C-30 24 -34 32 -40 40L-35 43C-28 34 -22 24 -18 14C-6 18 8 17 18 12C24 20 32 24 44 26L45 21C36 18 30 14 27 8C32 14 40 18 52 16L51 11C42 11 36 8 32 2C36 -4 40 -10 44 -14L56 -10C60 -10 61 -15 58 -18L46 -30L45 -37L40 -31C30 -30 24 -20 16 -12C4 -14 -20 -13 -34 -6Z',hc)
horse+=P('M41 -33C30 -36 20 -24 12 -13C20 -14 32 -20 41 -29Z','#1a0a0c')+P('M-34 -6C-46 -16 -60 -8 -66 6C-58 0 -50 2 -42 6Z','#1a0a0c')+S('M-30 -7C-14 -13 4 -13 16 -11C24 -20 32 -28 40 -29','#ffb070',1.6,opacity=.85)+C(48,-23,1.3,'#ffe0a8')+S('M56 -14L46 -20L40 -28M50 -22L18 -14','#d98a4a',1.2)
horse+=P('M-14 -14H12L15 0C6 4 -8 4 -17 0Z','#b0301c')+S('M-16 -2C-8 1 6 1 14 -2','#ffd35c',1.4,stroke_dasharray='2 2.4')+S('M-13 -10H13','#ffd35c',1)
man=P('M-7 -12C-4 -6 6 -4 14 4L17 16L23 18L22 21L13 20L9 8C2 4 -8 0 -10 -8Z','#2f3a56')+P('M-10 -12C-12 -26 -8 -36 0 -37C8 -36 11 -28 9 -11Z',s.lin([(0,'#7a5a3c'),(1,'#3a2418')]))+P('M-4 -36L2 -24L7 -34Z','#f0e2c8')+S('M-9 -32L8 -14','#c9a04a',2.6,stroke_dasharray='1.6 1.6')+S('M-10 -13H9','#b0301c',3.4)+S('M4 -30C12 -28 16 -22 20 -16','#6e4e34',5)+C(21,-15,2.4,'#d9966a')+S('M-14 -8L-7 -50','#2a140c',2.8)+S('M-13 -14L-10 -30','#a8683a',3)
man+=R(-3,-42,6,8,'#c9845a',2)+E(1,-46,6.6,7.6,'#d9966a')+P('M-7 -48C-8 -56 9 -58 9 -49L17 -47C12 -44 2 -47 -7 -48Z','#4a4038')+S('M-6 -49C-2 -52 6 -52 9 -49','#8a7a68',1)+S('M3 -42.6C5 -41.4 7 -42 8 -43','#2a140c',2)+C(5,-47,.9,'#1a0c08')+an('flag2',P('M-8 -34C-22 -36 -30 -28 -40 -32C-36 -22 -26 -16 -10 -14Z',s.lin([(0,'#8a3040'),(1,'#4a1430')],0,0,1,0)),0)
rider=an('gallop',horse+g(man,'translate(0 -1)'))
s.add(mv('m',g(rider,'scale(.92)'),1.2,'cubic-bezier(.4,0,.3,1)'))
# thistles in front
def th(x,y,z,a): 
    o=S('M0 0C2 -20 -2 -34 0 -50M0 -18C-8 -20 -12 -28 -13 -34M0 -26C8 -28 12 -36 12 -42','#3a5a3c',2.2)+''.join(P(f'M0 {yy}L{d*13} {yy-9}L{d*6} {yy-3}L{d*15} {yy}L{d*5} {yy+2}Z','#4a6e48') for yy,d in[(-8,1),(-13,-1),(-24,1)])
    for hx,hy in((0,-52),(-13,-36),(12,-44)): o+=''.join(S(f'M{hx} {hy}L{f1(hx+9*math.sin(k))} {f1(hy-9*math.cos(k))}',c,1.5) for k,c in [(k_*.21-1.05,['#c45ae0','#f09aff','#8a3ab8'][k_%3]) for k_ in range(11)])+E(hx,hy+2,4.6,4.4,'#5a7a4a')+S(f'M{hx-4} {hy}l-2 3M{hx+4} {hy}l2 3','#a8c878',.8)
    return g(an('sway',o,-x*.01),f'translate({x} {y}) rotate({a}) scale({z})')
s.add(P('M-10 342C60 326 130 340 200 334C270 328 320 338 368 330V380H-10Z','#1a0820'),*[th(*a) for a in [(20,362,1.15,-6),(58,376,.8,5),(302,370,.95,-5),(338,366,1.25,7),(258,380,.6,0)]])
s.add(vig(s,'#1a0620',.5))
js="""const o={m:['translate(86px,286px) scale(.95)','translate(150px,262px) scale(.86)','translate(206px,212px) scale(.72)','translate(148px,82px) scale(.5)'][v],fi:v===1?1:0,say:''};for(let i=0;i<4;i++)o['r'+i]=(3-i)<=v?'translateY(0px)':'translateY(300px)';return o"""
META=dict(slug='ince-memed-author',js=js,lo=0,hi=3,v0=1,body=s.out(),bg='#f2744a')
