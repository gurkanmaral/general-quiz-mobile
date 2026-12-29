from lib import *
s=Scene('bn',27); r=s.r; q=random.Random(3)
bt=s.tex(.03,.035,2.2,3,228,58,6,0,.55); wall=s.tex(.02,.12,2,3,230,62,4); wd=s.tex(.012,.16,4,4,235,55,8)
# a natural history cabinet
s.add(g(R(-10,-10,W+20,H+20,s.lin([(0,'#1f5a6a'),(1,'#0f3444')])),filter=wall))
s.add(''.join(P(f'M{x} {y}C{x+7} {y+7} {x+7} {y+13} {x} {y+20}C{x-7} {y+13} {x-7} {y+7} {x} {y}Z','#3f8a94',opacity=.22) for x in range(6,360,29) for y in range(4,300,40)))
# velvet shadow box with gilt frame
fr=s.lin([(0,'#fff0b0'),(.25,'#d99a34'),(.5,'#ffe08a'),(.8,'#a8681c'),(1,'#5e380c')],0,0,1,1); vl=s.rad([(0,'#7a1c38'),(.7,'#4a0c22'),(1,'#24040e')],.45,.4,.75)
def frame(x,y,w,h): return g(R(x,y,w,h,fr,8),filter=s.shadow(3,6,6,'#02080c',.6))+R(x+4,y+4,w-8,h-8,'none',6,stroke='#7a4a10',stroke_width=1.2)+g(R(x+10,y+10,w-20,h-20,vl,4),filter=s.tex(.4,.4,1.2,2,235,64,3))+R(x+10,y+10,w-20,h-20,'none',4,stroke='#24040e',stroke_width=3,opacity=.7)+''.join(P(f'M{a} {b}m-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0',fr,stroke='#7a4a10',stroke_width=1) for a in(x+7,x+w-7) for b in(y+7,y+h-7))
s.add(frame(10,30,206,254),frame(226,30,122,254))
s.add(an('shimw',C(113,140,96,s.rad([(0,'#ffd8a0',.34),(1,'#ffd8a0',0)]))),C(287,146,70,s.rad([(0,'#ffd8a0',.28),(1,'#ffd8a0',0)])))
bo=s.rad([(0,'#fffdf0'),(.55,'#f0dfb8'),(1,'#a88a5c')],.42,.34,.8); bs=s.shadow(2,4,3,'#1c0208',.65)
def bone(d): return g(g(P(d,bo),filter=bt),filter=bs)+S(d,'#8a6a40',.9,opacity=.7)
# skull seen from above, brow at the top. the edges interlock like sutures
def zig(x0,y0,x1,y1,n,a,sd,mid=None):
    qq=random.Random(sd); o=[]
    for i in range(1,n):
        t=i/n; x,y=lerp(x0,x1,t),lerp(y0,y1,t)
        if mid: x+=mid[0]*4*t*(1-t); y+=mid[1]*4*t*(1-t)
        dx,dy=x1-x0,y1-y0; L=math.hypot(dx,dy); w=a*(1 if i%2 else -1)*qq.uniform(.6,1.2); o.append((x-dy/L*w,y+dx/L*w))
    return o
pt=lambda l:'L'.join(f'{f1(x)} {f1(y)}' for x,y in l)
cor_l=zig(-2,-24,-62,-14,13,1.8,1,(0,-6)); cor_r=zig(2,-24,62,-14,13,1.8,2,(0,-6)); sag=zig(0,-20,0,52,15,1.9,3); lam_l=zig(0,54,-52,66,12,2,4,(0,-5)); lam_r=zig(0,54,52,66,12,2,5,(0,-5)); met=zig(0,-92,0,-30,11,1.2,6)
FL=f'M0 -92C-34 -92 -60 -64 -63 -16L{pt(cor_l[::-1])}L-7 -26L0 -36L{pt(met[::-1])}Z'; FR=f'M0 -92C34 -92 60 -64 63 -16L{pt(cor_r[::-1])}L7 -26L0 -36L{pt(met[::-1])}Z'
PL=f'M-7 -22L{pt(cor_l)}L-64 -13C-70 16 -66 44 -53 66L{pt(lam_l[::-1])}L-1 53L{pt(sag[::-1])}L0 -12Z'; PR=f'M7 -22L{pt(cor_r)}L64 -13C70 16 66 44 53 66L{pt(lam_r[::-1])}L1 53L{pt(sag[::-1])}L0 -12Z'
OC=f'M0 56L{pt(lam_l)}L-52 68C-38 92 -18 100 0 100C18 100 38 92 52 68L{pt(lam_r[::-1])}Z'
mem=P('M0 -92C-40 -92 -72 -50 -70 6C-68 66 -36 101 0 101C36 101 68 66 70 6C72 -50 40 -92 0 -92Z',s.rad([(0,'#f4b8a0'),(.7,'#d98a80'),(1,'#8a3f4a')],.45,.4,.7),filter=bs)
gl=lambda x,y,a,b:E(x,y,a,b,'#fff',opacity=.35,filter=s.blur(4))
sku=g(E(6,10,80,104,'#120208',opacity=.55,filter=s.blur(8))+op('mem',mem,.4)+mv('oc',bone(OC),.35)+mv('pl',bone(PL)+gl(-34,14,14,20),.35)+mv('pr',bone(PR)+gl(26,8,9,14),.35)+mv('fl',bone(FL)+gl(-24,-58,14,13),.35)+mv('fr2',bone(FR),.35)+op('cl',g(P('M0 -39L10 -26L9 -18L0 -9L-9 -18L-10 -26Z','#fbf2d8'),filter=bt),.4)+op('ft',an('pump',g(P('M0 -40L11 -23L0 -6L-11 -23Z','#ff9a8a')+P('M0 -40L11 -23L0 -6L-11 -23Z','none',stroke='#fff',stroke_width=1.6),''))+an('ringo',C(0,-23,13,'none',stroke='#ffe08a',stroke_width=2)),.4),'')
s.add(g(mv('sk',sku,.4),'translate(113 146)'))

# sacrum: five vertebrae
def vert(i):
    w=39-i*6.2; h=16.4; ho=''
    d=f'M{f1(-w)} -9C{f1(-w-4)} -5 {f1(-w+2)} 5 {f1(-w+4)} 8C{f1(-w*.6)} {h-7} {f1(-w*.3)} 8 0 {h-6.6}C{f1(w*.3)} 8 {f1(w*.6)} {h-7} {f1(w-4)} 8C{f1(w-2)} 5 {f1(w+4)} -5 {f1(w)} -9C{f1(w*.6)} -5 {f1(w*.3)} -10 0 -9C{f1(-w*.3)} -10 {f1(-w*.6)} -5 {f1(-w)} -9Z'
    return bone(d)+(''.join(E(x,1,3.6-i*.3,3-i*.2,'#4a1420')+E(x-.6,.2,2.4,1.8,'#24040e') for x in(-w*.46,w*.46)) if i<4 else '')+S(f'M0 -6V6','#a88a5c',2.4,opacity=.6)+E(-w*.72,-3,4,2,'#fff',opacity=.4)
s.add(g(''.join(mv(f'v{i}',vert(i),.4) for i in range(5))+op('coc',bone('M-8 0C-6 8 -4 14 0 18C4 14 6 8 8 0C4 -3 -4 -3 -8 0Z'),.4) if 0 else ''.join(mv(f'v{i}',vert(i),.4) for i in range(4,-1,-1)),'translate(287 82)'))
# brass plates with the words
br=s.lin([(0,'#fff0b8'),(.5,'#e8b84a'),(1,'#a8701c')])
def plate(x,y,w,h=21): return R(x-w/2+1,y+2,w,h,'#02080c',4,opacity=.5)+R(x-w/2,y,w,h,br,4,stroke='#7a4a10',stroke_width=1)+C(x-w/2+5,y+h/2,1.4,'#7a4a10')+C(x+w/2-5,y+h/2,1.4,'#7a4a10')
s.add(plate(113,246,152)+txt(113,261,'{{ w0 }}',11.5,'#3a1c08','middle',800),plate(287,246,100)+txt(287,260.6,'{{ w1 }}',10.6,'#3a1c08','middle',800))
# desk with the count, calipers, magnifier, book
s.add(g(P('M-10 304H368V384H-10Z',s.lin([(0,'#a8683a'),(.2,'#7a4424'),(1,'#2f160c')])),filter=wd),R(0,303,W,2.6,'#ffcf90'))
s.add(g(E(2,14,60,7,'#1c0a04',opacity=.55)+R(-56,-28,112,40,br,7,stroke='#7a4a10',stroke_width=1.4)+R(-50,-22,100,28,'#2a0c14',4),'translate(179 344)')+txt(179,341,'{{ cnt }}',19,'#ffe8a8','middle',800))
s.add(g(E(4,22,34,6,'#1c0a04',opacity=.5)+S('M18 12L36 30','#4a2410',8)+S('M17 11L35 29','#c9803c',4)+C(0,-4,23,'#cfeef4',opacity=.32)+P('M-14 -14C-8 -22 4 -22 10 -16','none',stroke='#fff',stroke_width=3,opacity=.7,stroke_linecap='round')+C(0,-4,23,'none',stroke=fr,stroke_width=5),'translate(292 340)'))
s.add(g(E(4,22,40,6,'#1c0a04',opacity=.5)+R(-36,8,74,12,'#1f5a4a',2)+R(-32,9,70,9,'#fff4d8')+R(-38,-6,72,13,'#a8283a',2)+R(-34,-4.6,68,9,'#fff4d8')+R(-38,-6,8,13,'#7a1424',2)+S('M-20 -6V7M-12 -6V7','#ffd05a',1.4)+R(-30,-17,62,11,'#2f4a8a',2)+R(-26,-15.6,58,8,'#fff4d8'),'translate(60 346)'))
s.add(''.join(an('mote',C(r.uniform(20,340),r.uniform(80,300),r.uniform(.6,1.5),'#ffe8b0',opacity=.8),-r.uniform(0,7)) for _ in range(12)),P('M10 30H90L40 284H10Z','#fff',opacity=.06)+P('M226 30H270L240 284H226Z','#fff',opacity=.06),vig(s,'#02080c',.55))
js="""const gap=Math.max(0,1-v/2)*7+(v<25?1.2:0),sp=v<16?7:Math.max(0,7*(25-v)/9),t=(x,y)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;const o={say:'',w0:'Kafatası, üstten',w1:'Kuyruk sokumu',cnt:v===0?'≈ 300':v===25?'206':'azalıyor',sk:`scale(${(.72+.24*Math.min(1,v/12)).toFixed(3)})`,fl:t(-gap,-gap*1.2),fr2:t(gap,-gap*1.2),pl:t(-gap,0),pr:t(gap,0),oc:t(0,gap*1.1),ft:v<2?1:0,mem:v<3?1:0,cl:v>1?1:0};for(let n=0;n<5;n++)o['v'+n]=t(0,n*(19+sp));return o"""
META=dict(slug='babies-more-bones',js=js,lo=0,hi=25,v0=0,body=s.out(),bg='#0f3444')
