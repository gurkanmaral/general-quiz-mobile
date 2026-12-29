from lib import *
s=Scene('ty',14); r=s.r; q=random.Random(5)
s.add(R(0,0,W,130,s.lin([(0,'#3f9ad8'),(1,'#ffe9c4')])),C(56,34,40,s.rad([(0,'#fffbe0',.95),(1,'#ffe89a',0)]))+C(56,34,11,'#fffdf0'),an('drift3',''.join(E(x+a,y+b,c,d,'#fff',opacity=.9,filter=s.blur(3)) for x,y in((130,30),(286,22)) for a,b,c,d in((-18,2,16,5),(0,-3,18,8),(18,2,16,5)))))
s.add(P('M-10 84C40 74 90 80 150 76C220 72 300 78 370 72V110H-10Z','#8ab8c8',opacity=.8)+R(-10,86,380,8,'#5ab0d0'))
# mound top y=100; strata 9 x 28.6
Y0=104; HH=29.6
grass=s.lin([(0,'#a8c85a'),(1,'#6a8a34')])
s.add(P('M-10 112C40 98 90 92 180 92C270 92 320 98 368 110V130H-10Z',grass))
def cyp(x,y,z): return g(E(4,1,8,2,'#3a4a20',opacity=.4)+P('M0 -38C7 -22 7 -6 3 0H-3C-7 -6 -7 -22 0 -38Z',s.lin([(0,'#5a8a4a'),(1,'#1c3f2c')],0,0,1,0)),f'translate({x} {y}) scale({z})')
s.add(*[cyp(*a) for a in((24,102,.7),(38,100,.95),(336,102,.9),(350,104,.65))])
# the wooden horse and a dig tent
wd=s.lin([(0,'#d99a5a'),(1,'#7a4422')]); s.add(g(R(-24,-4,48,4,wd)+C(-16,1,4,'#5a3018')+C(16,1,4,'#5a3018')+R(-17,-22,6,18,wd)+R(10,-22,6,18,wd)+P('M-20 -36H14L18 -22H-20Z',wd)+P('M8 -34L16 -56L30 -50L28 -44L21 -45L18 -26Z',wd)+P('M14 -56L18 -62L21 -54ZM10 -38L6 -52L15 -58Z','#7a4422')+S('M-20 -34L-27 -22','#7a4422',4)+''.join(S(f'M{x} -35V-23','#7a4422',.9,opacity=.7) for x in range(-15,14,6))+R(-9,-33,9,7,'#4a2412',1)+C(22,-51,1.1,'#2a120a'),'translate(292 95) scale(.8)'))
s.add(g(P('M-26 0L-14 -24H14L26 0Z',s.lin([(0,'#fff6e0'),(1,'#d9c29a')]))+P('M-14 -24L-6 0H-26Z','#e8d6b0')+P('M-5 0L0 -20L5 0Z','#6e5434')+S('M0 -24V-34','#7a5a34',1.4)+P('M0 -34L12 -31L0 -28Z','#e2483c'),'translate(98 95)'))
# strata
pal=[('#e8c890','#b88a50'),('#d9b07a','#a0744a'),('#c9785a','#7a3c2c'),('#d9c4a0','#94805e'),('#c79a6a','#86603c'),('#b88858','#704a2c'),('#a87850','#5e3c24'),('#94603c','#4a2a18'),('#7e5236','#341c10')]
tx=[s.tex(.035+.004*i,.06,4+i%3,4,220,50,i+3) for i in range(9)]
tex_wall=s.tex(.09,.12,3,3,225,50,4)
stl=['#f0e0c0','#d0b48c']
def wallr(x,y,w,h,c,bw=9,bh=5):
    o=R(x,y,w,h,'#4a3420'); yy=y; k=0
    while yy<y+h-.5:
        xx=x-(k%2)*bw/2
        while xx<x+w: a=max(xx,x); b=min(xx+bw,x+w); o+=R(a+.3,yy+.3,max(.4,b-a-.6),min(bh,y+h-yy)-.6,q.choice(c),.8) if b-a>1 else ''; xx+=bw
        yy+=bh; k+=1
    return o
def pot(x,y,z,c='#c9683c',d='#5e2a18',t=0):
    b=s.lin([(0,d),(.35,c),(1,d)],0,0,1,0); return g(P('M-4 -17H4L3 -14C10 -11 10 -3 4 0H-4C-10 -3 -10 -11 -3 -14Z',b)+S('M-4 -15C-10 -15 -10 -9 -7 -8M4 -15C10 -15 10 -9 7 -8',d,1.4)+(S('M-7.6 -8H7.6M-7 -5.6H7','#2a120a',1.2) if t==0 else P('M-7 -9l2.4 3l2.4 -3l2.4 3l2.4 -3l2.4 3','none',stroke='#2a120a',stroke_width=1)),f'translate({x} {y}) scale({z})')
def column(x,y,h,c='#fff6e4'): 
    b=s.lin([(0,'#b8a07a'),(.3,c),(1,'#a08860')],0,0,1,0); return R(x-4,y-h,8,h,b)+S(f'M{x-1.6} {y-h}V{y}M{x+1.4} {y-h}V{y}','#a08860',.6)+R(x-6,y-h-3,12,3,b)+R(x-6,y-3,12,3,b)
def house(x,y,w,h,c=('#d9a878','#c08a5c'),roof='#8a5a34'): return g(wallr(x,y-h,w,h,c,7,4),filter=tex_wall)+R(x+w*.38,y-h*.68,w*.24,h*.68,'#24120a')+R(x-2,y-h-3,w+4,3.4,roof)+S(f'M{x-1} {y-h-2.6}h{w+2}','#e8b880',.8,opacity=.7)
def items(i,y):  # y = floor of the layer
    if i==0: return column(46,y,20)+column(70,y,20)+column(94,y,20)+R(38,y-26,64,3.4,'#f4e6c8')+P(f'M38 {y-26}L70 {y-32+4}L102 {y-26}Z','#e0cda4')+column(286,y,13)+g(R(-4,-22,8,22,stl[1],1),f'translate(322 {y}) rotate(78)')+pot(130,y,.8)+g(C(0,-14,4,'#f4e6c8')+P('M-6 0C-7 -9 -4 -10 0 -10C4 -10 7 -9 6 0Z','#f4e6c8')+R(-8,0,16,3,'#c9b48a'),f'translate(180 {y-3})')
    if i==1: return P(f'M34 {y}V{y-4}H40V{y-8}H46V{y-12}H102V{y-8}H108V{y-4}H114V{y}Z','#f0dfba')+''.join(column(x,y-12,11) for x in(54,68,82,95))+pot(268,y,1,'#d9783c')+pot(290,y,.8,'#2a1a16','#c9683c',1)+pot(318,y,1.05,'#d9783c')+g(C(0,0,7,'#d9a13c')+C(0,0,4.6,'#fff0b0')+S('M-2 2L0 -3L3 2','#8a5a14',1),f'translate(168 {y-8})')
    if i==2: return g(wallr(30,y-18,96,18,('#b8806a','#8a5a4a'),11,6),filter=tex_wall)+P(f'M54 {y-19}L64 {y-6}L74 {y-19}ZM98 {y-19}L104 {y-10}L112 {y-19}Z',pal[2][1])+''.join(g(P('M0 -16L3 -9H-3Z','#c9ced4')+S('M0 -9V2','#5a3018',1.4),f'translate({x} {y-5}) rotate({a})') for x,a in((150,24),(164,-38),(288,62)))+R(262,y-7,60,6,'#24120c',2,opacity=.75)+''.join(C(x,y-4,1.8,'#ff8a3c',opacity=.9) for x in(270,284,300,312))+g(P('M-6 0C-8 -8 8 -8 6 0L3 3H-3Z','#f4ead4')+C(-2.4,-2,1.3,'#2a140c')+C(2.4,-2,1.3,'#2a140c'),f'translate(188 {y-5})')
    if i==3: return g(P(f'M26 {y}L32 {y-25}H132L138 {y}Z','#c9b088')+wallr(32,y-25,100,25,('#efe0bc','#d4bc90','#e4d0a4'),14,6.2),filter=tex_wall)+P(f'M70 {y}V{y-14}C70 {y-22} 90 {y-22} 90 {y-14}V{y}Z','#24160c')+g(wallr(276,y-27,34,27,('#efe0bc','#d4bc90'),11,6),filter=tex_wall)+''.join(R(x,y-29,6,4,'#efe0bc') for x in(276,287,299,))+g(S('M-10 3V-3M-5 3V-3M5 3V-3M10 3V-3','#5a3420',1.6)+P('M-13 -4C-8 -9 6 -9 10 -7L16 -13L20 -10L14 -2C10 1 -10 1 -13 -4Z','#7a4a2c'),f'translate(196 {y-4})')
    if i==4: return house(34,y,30,17)+house(70,y,38,20,('#e0b484','#c89664'))+house(276,y,44,18)+pot(128,y,.75)
    if i==5: return g(P(f'M40 {y}C40 {y-22} 78 {y-22} 78 {y}Z','#c9804e'),filter=tex_wall)+P(f'M52 {y}C52 {y-10} 66 {y-10} 66 {y}Z','#1c0c08')+an('flame',P(f'M59 {y}C53 {y-3} 56 {y-8} 59 {y-9}C62 {y-8} 65 {y-3} 59 {y}Z','#ffb03c'))+g(P(f'M280 {y}C280 {y-20} 314 {y-20} 314 {y}Z','#b87044'),filter=tex_wall)+P(f'M291 {y}C291 {y-9} 303 {y-9} 303 {y}Z','#1c0c08')+E(104,y-3,8,3,'#f0c884')+E(118,y-3,8,3,'#e0b06a')+house(134,y,24,15)
    if i==6: return house(36,y,24,14,('#c08a60','#a06c44'))+house(66,y,22,12,('#c08a60','#a06c44'))+house(94,y,26,15,('#b8805a','#986040'))+house(280,y,28,14,('#c08a60','#a06c44'))+pot(326,y,.7,'#a85a34')
    if i==7: 
        gd=s.lin([(0,'#fffbd8'),(.4,'#ffd24a'),(1,'#a8680c')]); 
        return g(wallr(26,y-16,54,16,('#a87a54','#8a6040'),10,5),filter=tex_wall)+C(128,y-12,30,s.rad([(0,'#ffe07a',.75),(1,'#ffe07a',0)]))+g(S('M-20 -9C-12 -17 12 -17 20 -9',gd,3)+''.join(S(f'M{x} {f1(-14+abs(x)*.22)}V{f1(-1+(abs(x)>12)*4)}',gd,1.5,stroke_dasharray='2.4 1') for x in range(-18,19,3)),f'translate(128 {y-3})')+g(P('M-8 -10H8C8 -2 4 0 0 0C-4 0 -8 -2 -8 -10Z',gd)+S('M-8 -8C-14 -8 -13 -2 -7 -3M8 -8C14 -8 13 -2 7 -3',gd,1.6),f'translate(168 {y-1})')+''.join(C(x,yy,2.6,gd) for x,yy in((96,y-3),(101,y-3),(98.5,y-7)))+an('twinkle',star(140,y-20,6)+star(112,y-12,4)+star(170,y-14,4.6))+pot(292,y,.9,'#b8683c')+g(P('M-3 0L-6 -14L0 -19L6 -14L3 0Z','#b8a88a')+C(-2,-13,1,'#2a180c')+C(2,-13,1,'#2a180c'),f'translate(318 {y})')
    return g(wallr(34,y-14,40,14,('#8a6a50','#70523a','#a08468'),12,7),filter=tex_wall)+house(84,y,30,13,('#94704e','#7a563a'))+P(f'M276 {y}L280 {y-13}L292 {y-15}L296 {y}Z','#a08a70')+P(f'M300 {y}L303 {y-10}L314 {y-12}L319 {y}Z','#8a745c')+pot(138,y,.7,'#6e4a34')+g(P('M0 -8L3 -2L0 2L-3 -2Z','#c4ccd4'),f'translate(166 {y-3}) rotate(40)')
NM=['IX','VIII','VII','VI','V','IV','III','II','I']
shg=s.lin([(0,'#1a0c06',.55),(.35,'#1a0c06',0)])
def edge(y,sd): qq=random.Random(sd); return ridge(qq,-10,y,368,y+qq.uniform(-2,2),2.6,6)
E_=[edge(Y0+i*HH,50+i) for i in range(10)]
for i in range(9):
    y=Y0+i*HH; a,b=E_[i],E_[i+1]; shp=P(line(a)+'L'+line(b[::-1])[1:]+'Z',s.lin([(0,pal[i][0]),(1,pal[i][1])]))
    peb=''.join(E(q.uniform(0,358),q.uniform(y+5,y+HH-3),q.uniform(1,3.4),q.uniform(.8,2),q.choice(['#fff0d0','#3a2214',pal[i][0]]),opacity=.5) for _ in range(26))
    s.add(g(shp,filter=tx[i])+peb+S(line(b),'#2a140a',1.6,opacity=.6)+S(line([(x,yy+1.6) for x,yy in a]),'#fff3d4',1,opacity=.5))
    s.add(op(f'k{i}',items(i,y+HH-3),.35))
    s.add(R(4,y+7,25,16,'#fff6de',8,opacity=.95)+txt(16.5,y+18.8,NM[i],10.5,'#4a2a14','middle',800) if i!=1 else R(3,y+7,29,16,'#fff6de',8,opacity=.95)+txt(17.5,y+18.8,NM[i],10.5,'#4a2a14','middle',800))
# earth still covering the lower layers
soil=s.tex(.05,.07,6,5,220,45,21)
for i in range(1,9):
    y=Y0+i*HH; a,b=E_[i],E_[i+1]; o=g(P(line([(x,yy-1) for x,yy in a])+'L'+line([(x,yy+1) for x,yy in b[::-1]])[1:]+'Z',s.lin([(0,'#7a5434'),(1,'#5a3a22')])),filter=soil)
    o+=''.join(E(q.uniform(0,358),q.uniform(y+4,y+HH-3),q.uniform(1.4,5),q.uniform(1,3),q.choice(['#a88460','#3f2614','#c4a078']),opacity=.75) for _ in range(30))+(''.join(S(f'M{f1(x)} {f1(y)}q{f1(q.uniform(-7,7))} 10 {f1(q.uniform(-6,6))} {f1(q.uniform(16,27))}','#c9a070',1,opacity=.6) for x in [q.uniform(20,340) for _ in range(9)]) if i<4 else '')
    s.add(op(f'h{i}',o,.35))
# trench sides and ladder
s.add(P('M208 100L214 372H258L262 100Z','#1a0c06',opacity=.24)+S('M226 96V372M244 96V372','#c9925a',3)+S('M226 96V372M244 96V372','#7a4a24',1)+''.join(S(f'M226 {y}H244','#d9a468',2.4) for y in range(106,372,11)))
sk=s.lin([(0,'#f4c49a'),(1,'#c4845a')]); kh=s.lin([(0,'#f0dcae'),(1,'#a88a54')])
dg=E(0,25,20,3.4,'#1a0c06',opacity=.55)+P('M-7 8L-9 24H-1L0 13L2 24H10L7 8Z','#6e5434')+P('M-10 23H-1V27H-12ZM2 23H10L13 27H2Z','#3a2414')+P('M-9 -8C-4 -11 4 -11 9 -8L9 10H-9Z',kh)+S('M-8 -7L7 9','#6e4424',2)+R(-9.4,8,19,3,'#5a3418')+an('dig2',S('M8 -6C15 -4 18 2 20 6',kh,5)+S('M10 12L30 2','#8a5a30',2.6)+P('M24 -7C32 -5 37 2 36 10C32 3 28 0 23 -1Z','#c9d2da')+C(20,7,2.8,sk))+S('M-8 -6C-14 0 -10 6 -2 6',kh,5)+C(0,6,2.6,sk)
dg+=R(-3,-14,6,6,sk)+E(0,-19,7,8,sk)+P('M-14 -21C-8 -25 8 -25 14 -21C10 -17 -10 -17 -14 -21Z','#d9b878')+P('M-8 -22C-8 -34 8 -34 8 -22Z','#e8cc94')+S('M-8 -23.4H8','#8a4a24',2)+C(3,-17,.95,'#1c100a')+S('M2 -13Q5 -12 6 -14','#8a3a24',1.1)+S('M6 -17l2 1.6','#b87450',1.2)
s.add(mv('dg',g(dg,'scale(.86)')+''.join(an('fallbit',C(x,y,1.5,'#c9a070'),-i*.24) for i,(x,y) in enumerate(((26,12),(30,8),(22,16)))),.45,'ease-in-out'),vig(s,'#1a0c06',.4))
js="""const o={say:'',dg:`translate(196px,${(104+v*29.6-27).toFixed(1)}px)`};for(let i=0;i<9;i++){o['k'+i]=i<v?1:0;o['h'+i]=i<v?0:1}return o"""
META=dict(slug='troy-today',js=js,lo=1,hi=9,v0=8,body=s.out(),bg='#7a5434')
