from lib import *
s=Scene('lv',25); r=s.r; q=random.Random(6)
sn=s.tex(.018,.04,5,4,225,54,5,0,.55); rk=s.tex(.03,.045,8,5,222,46,9); wl=s.tex(.06,.09,4,4,225,52,7); bark=s.tex(.12,.03,3,3)
s.add(R(0,0,W,240,s.lin([(0,'#4a5a8e'),(.5,'#a88aa8'),(.8,'#f4b88a'),(1,'#ffe0b0')])),C(270,150,110,s.rad([(0,'#fff6d8',.95),(.25,'#ffe0a0',.55),(1,'#ffc08a',0)]))+C(270,150,17,'#fffdf0'),an('drift3',''.join(E(x,y,w,5,c,opacity=.75,filter=s.blur(3)) for x,y,w,c in((60,40,70,'#e8c4d0'),(230,64,80,'#ffd4c0'),(330,34,50,'#c4b4d4'),(130,92,60,'#ffd8b8')))))
def peaks(seed,y,h,cs,snow):
    qq=random.Random(seed); pts=[]; x=-20; up=True
    while x<390: pts.append((x,y-(h*qq.uniform(.7,1) if up else h*qq.uniform(.1,.35)))); up=not up; x+=qq.uniform(30,50)
    l=[]
    for a,b in zip(pts,pts[1:]): l+=ridge(qq,*a,*b,5,4)[:-1]
    l.append(pts[-1]); o=g(P(line(l)+f'L390 {y+60}L-20 {y+60}Z',s.lin([(0,cs[0]),(1,cs[1])])),filter=rk)
    for (x0,y0) in pts[::2]: 
        d=h*.34; o+=P(f'M{f1(x0)} {f1(y0)}L{f1(x0+d*.7)} {f1(y0+d)}L{f1(x0+d*.35)} {f1(y0+d*.8)}L{f1(x0+d*.1)} {f1(y0+d*1.25)}L{f1(x0-d*.2)} {f1(y0+d*.8)}L{f1(x0-d*.7)} {f1(y0+d*1.05)}Z','#c4cee8',opacity=.5)
    return o
s.add(peaks(3,190,96,('#f0eef8','#8a90b8'),1),R(0,150,W,70,s.lin([(0,'#ffe4c8',0),(1,'#ffe4c8',.7)])),peaks(8,214,58,('#dfe4f4','#6e78a4'),1))
# village with lit windows in the distance
def hs(x,y,z): return g(R(-11,-10,22,12,s.lin([(0,'#a88a78'),(1,'#5e4a4a')]))+P('M-14 -10L0 -21L14 -10Z','#f8faff')+R(-7,-6,4.4,5,'#ffd05a')+R(3,-6,4.4,5,'#ffd05a')+S('M6 -18V-24','#5e4a4a',2.4)+an('smoke2',E(6,-27,4,3,'#fff',opacity=.7),-x*.02),f'translate({x} {y}) scale({z})')
s.add(g(P('M-10 214C60 200 140 214 210 206C280 198 330 208 370 202V382H-10Z',s.lin([(0,'#fffaf4'),(.3,'#e4eafa'),(1,'#a8b4dc')])),filter=sn),hs(262,206,.8),hs(286,210,1),hs(312,206,.9),hs(338,211,1.05),g(R(-3,-22,6,24,'#e8e0d8')+P('M-4 -22L0 -34L4 -22Z','#6a7494'),'translate(300 200) scale(.8)'))
# road
s.add(P('M44 372C70 330 96 306 150 286C210 264 196 246 240 234C262 226 268 220 270 212H282C284 222 280 232 264 242C226 262 250 280 214 304C170 332 164 350 158 372Z',s.lin([(0,'#a89aa8'),(1,'#7a7088')]),filter=sn)+''.join(S(d,'#5a5270',1.4,opacity=.45,stroke_dasharray='6 3') for d in('M74 372C96 332 130 312 170 292C222 268 210 252 248 238','M130 372C140 338 160 324 196 302C236 276 214 258 254 240')))
def pine(x,y,z,sd): 
    o=E(4,2,14,3.4,'#5a6490',opacity=.5)+R(-2,-6,4,8,'#4a3428')
    for k in range(4): w=16-k*3.4; yy=-4-k*11; o+=P(f'M{-w} {yy}Q{-w*.5} {yy-2} 0 {yy-19}Q{w*.5} {yy-2} {w} {yy}Q{w*.5} {yy+3} 0 {yy+2}Q{-w*.5} {yy+3} {-w} {yy}Z',s.lin([(0,'#3f6a6a'),(1,'#1c3a44')]))+P(f'M{f1(-w*.8)} {yy-1}Q{f1(-w*.4)} {yy-3} 0 {yy-19}Q{f1(w*.3)} {yy-6} {f1(w*.5)} {yy-3}Q{f1(w*.1)} {yy-7} {f1(-w*.1)} {yy-4}Q{f1(-w*.4)} {yy-5} {f1(-w*.8)} {yy-1}Z','#fff',opacity=.95)
    return g(o,f'translate({x} {y}) scale({z})')
s.add(*[pine(x,y,z,i) for i,(x,y,z) in enumerate(((168,232,.6),(186,226,.5),(210,224,.45),(330,240,.8),(350,248,1),(300,268,.9),(338,300,1.35),(270,330,1.3)))])
# telegraph poles
s.add(''.join(S(f'M{x} {y}V{y-h}M{x-h*.14} {f1(y-h*.86)}H{x+h*.14}','#5a4038',w) for x,y,h,w in((248,300,74,3),(276,262,46,2.2),(292,238,30,1.6)))+S('M238 236Q262 242 270 222M270 222Q284 226 289 212','#5a4a58',.9))
# walkers: drawn behind the wall so that they come out of the gate
def man(i):
    ct=[('#6e4a34','#3a2418'),('#4a5a6e','#1f2a3a'),('#7a6a3a','#3f3418'),('#5a3a4a','#2a1822'),('#3f5a4a','#1a2a20')][i]; c=s.lin([(0,ct[0]),(1,ct[1])],0,0,1,.4); sk='#e0a87c'
    o=E(3,34,16,3.6,'#5a6490',opacity=.55)+S('M-4 14L-6 31','#2a2430',6.4)+S('M4 14L7 30','#2a2430',6.4)+R(-11,30,9,4.4,'#140e12',2)+R(3,29,9,4.4,'#140e12',2)
    o+=P('M-12 -12C-8 -16 8 -16 12 -12L14 18H-14Z',c)+S('M0 -13V17','#000',1,opacity=.35)+P('M-8 -14L0 -4L8 -14L10 -10L0 2L-10 -10Z',ct[1])+S('M-12 -9C-18 0 -18 8 -15 15',ct[0],6.4)+S('M12 -9C18 0 18 6 16 13',ct[1],6.4)+C(-15,16,3,sk)+C(16,14,3,sk)
    o+=[g(R(-6,0,12,10,'#8a5a34',1.6)+S('M-3 0v-3h6v3','#4a2c18',1.4),'translate(17 17)'),P('M-19 15h9l2 14h-13Z','#c9b48a'),g(R(-7,0,14,10,'#5a3a28',1.6)+S('M-3 0v-3h6v3','#2a180e',1.4),'translate(-16 18)'),'',P('M12 12h9l1 12h-11Z','#a83a3a')][i]
    h=P('M-7.6 -24C-8 -36 8 -36 7.6 -24C7.4 -17 4 -13 0 -13C-4 -13 -7.4 -17 -7.6 -24Z',sk)+S('M-4.6 -18.2Q0 -20.6 4.6 -18.2','#24140e',2.6)+C(-3,-24,1,'#1c120c')+C(3,-24,1,'#1c120c')+S('M-5 -27h4M1 -27h4','#24140e',1.4)
    h+=[P('M-10 -28C-9 -38 9 -38 10 -28L13 -26H-10Z','#4a4a54'),P('M-8.6 -26C-9 -39 9 -39 8.6 -26Z','#a83a34')+R(-9,-28,18,3.6,'#d9c4a0',1.8),P('M-8.4 -26C-10 -37 10 -37 8.4 -26C4 -31 -4 -31 -8.4 -26Z','#24140e'),P('M-10 -28C-9 -38 9 -38 10 -28L13 -26H-10Z','#6e5a3a'),P('M-8.4 -25C-10 -37 10 -37 8.4 -25C5 -32 -4 -30 -8.4 -25Z','#4a2c18')][i]
    h+=P('M-8 -14C-4 -10 4 -10 8 -14L9 -9C4 -6 -4 -6 -9 -9Z',['#d9c49a','#2f5a8a','#a83a34','#d9b04a','#c4ccd8'][i])
    br=an('smoke2',E(10,-20,3.4,2.4,'#fff',opacity=.7),-i*.8)
    return an('trudge',o+h,-i*.11)+br
s.add(''.join(op(f'po{i}',mv(f'p{i}',man(i),.8,'ease-in-out'),.4) for i in(4,3,2,1,0)))
# the prison wall
w=s.lin([(0,'#b8a89a'),(.6,'#8a7a78'),(1,'#544a58')])
def stones(x0,y0,x1,y1,h=13):
    o=R(x0,y0,x1-x0,y1-y0,'#3f3844'); y=y0; k=0
    while y<y1-1:
        x=x0-(k%2)*13
        while x<x1: ww=q.uniform(20,30); a,b=max(x,x0),min(x+ww,x1); o+=R(a+.6,y+.6,max(.5,b-a-1.2),min(h,y1-y)-1.2,q.choice(['#a89a92','#94867f','#b8aaa0','#887a78']),1.6) if b-a>2 else ''; x+=ww
        y+=h; k+=1
    return o
s.add(P('M-10 372H176L128 320H-10Z','#6a74a4',opacity=.5,filter=s.blur(4)))
s.add(g(stones(-8,196,34,352)+stones(98,196,136,352)+stones(34,196,98,232),filter=wl))
# open gateway: dark or lit
s.add(P('M34 352V250C34 226 98 226 98 250V352Z','#24202c')+op('lit',P('M34 352V250C34 226 98 226 98 250V352Z',s.lin([(0,'#ffe8b0'),(.7,'#ffd08a'),(1,'#f4dcc8')]))+P('M34 352L98 352L150 372H10Z','#ffe8b0',opacity=.45),.5))
gt=''.join(S(f'M{x} {f1(232+abs(x-66)**2*.017)}V352','#1c1a24',4)+S(f'M{x-1} {f1(233+abs(x-66)**2*.017)}V352','#8a8ca0',1) for x in range(39,96,9))+S('M34 262H98M34 300H98M34 340H98','#1c1a24',5)+S('M34 260.6H98M34 298.6H98','#8a8ca0',1)+R(82,292,10,16,'#c9a24a',2)+C(87,299,2,'#24140c')
s.add(box(34,226,64,126,mv('gate',gt,1,'ease-in-out')))
s.add(P('M32 224H100V250C100 220 32 220 32 250Z','#7f7478')+P('M30 352V250C30 220 102 220 102 250V352H98V250C98 226 34 226 34 250V352Z','#6e6468')+''.join(P(f'M{f1(66+36*math.cos(a))} {f1(250-26*math.sin(a))}L{f1(66+46*math.cos(a))} {f1(250-37*math.sin(a))}','none',stroke='#4a424e',stroke_width=1.2) for a in[pi*k/8 for k in range(9)]))
# snow on the wall, tower, wire
s.add(P('M-10 200V188C20 184 60 192 100 186C118 184 130 188 140 190V200C126 204 118 198 104 202C80 206 60 198 40 203C20 206 4 200 -10 200Z','#fff')+P('M-10 200C20 206 60 198 100 202L136 199V204C100 208 40 204 -10 207Z','#a8b4d8',opacity=.7))
s.add(S('M-4 180'+''.join(f'q4 -9 8 0t0 0' if 0 else f'a5 6 0 1 1 7 1' for _ in range(19)),'#4a4658',1.3)+''.join(S(f'M{x} 190V168','#4a4658',2) for x in(4,50,96,132)))
s.add(g(stones(-10,112,30,198),filter=wl)+R(-14,104,50,10,'#6e6468',2)+R(-8,76,38,30,s.lin([(0,'#ffe8a8'),(1,'#d9a05a')]))+S('M-8 90H30M2 76V106M16 76V106','#3a3440',2.6)+P('M-18 78L10 54L40 78Z',s.lin([(0,'#fff'),(1,'#c4cee8')]))+P('M-18 78H40V82H-18Z','#5a5068')+C(12,91,4,'#3a2a24')+P('M6 106C6 96 18 96 18 106Z','#2f3a50')+P('M7 88C8 84 16 84 17 88Z','#2f3a50'),an('sweep',P('M34 88L250 40L250 130Z',s.lin([(0,'#fff6c8',.5),(1,'#fff6c8',0)],0,0,1,0)),0,'34px 88px') if 0 else an('shimw',P('M32 90L214 122L196 190Z',s.lin([(0,'#fff6c8',.42),(1,'#fff6c8',0)],0,0,1,0))))
# calendar page on the wall
s.add(g(R(-15,-17,32,37,'#3a2c30',2,opacity=.45)+R(-17,-19,32,37,'#fffaf0',2)+R(-17,-19,32,9,'#d9342c',2)+C(-8,-19,1.6,'#3a3440')+C(6,-19,1.6,'#3a3440'),'translate(119 262)')+txt(118,274,'{{ day }}',14,'#24160e','middle',800))
# drifts and falling snow
s.add(g(P('M-10 356C20 344 60 350 96 352C130 352 160 362 190 366C250 372 310 352 368 350V384H-10Z',s.lin([(0,'#ffffff'),(1,'#b8c4e8')])),filter=sn),g(S('M286 372C284 350 290 334 296 320M290 346L304 336M288 356L276 344','#4a3428',3)+S('M289 346L303 335M287 355L276 343.4','#fff',1.2),''))
s.add(''.join(an('snow',C(r.uniform(0,W),r.uniform(20,290),z,'#fff',opacity=.95),-r.uniform(0,6)) for z in [r.uniform(1,2.6) for _ in range(26)]),vig(s,'#24204a',.45))
js="""const inside=v===0||v===7,far=Math.sin(Math.PI*v/7),reach=n=>inside?0:.1+n*.12+far*.34;const o={say:'',day:v?v+'/7':'–',lit:inside?0:1,gate:inside?'translateX(0px)':'translateX(-62px)'};
for(let n=0;n<5;n++){const q=reach(n),x=q<.5?70+q*2*110:180+(q-.5)*2*88+Math.sin((q-.5)*2*Math.PI)*10,y=q<.5?322-q*2*38:284-(q-.5)*2*62;o['p'+n]=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${(1.12-q*.82).toFixed(2)})`;o['po'+n]=inside?0:1}return o"""
META=dict(slug='yol-palme-dor',js=js,lo=0,hi=7,v0=2,body=s.out(),bg='#a88aa8')
