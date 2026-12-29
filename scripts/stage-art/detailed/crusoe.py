from lib import *
s=Scene('cr',10); r=s.r
s.add(R(0,0,W,200,s.lin([(0,'#2f8fd8'),(.6,'#8fd8f4'),(1,'#fff0c8')])),op('dusk',R(0,0,W,200,s.lin([(0,'#5a4aa0'),(.5,'#f08a70'),(1,'#ffe09a')])),.7))
s.add(mv('sun',C(0,0,64,s.rad([(0,'#fffbe0',.95),(.3,'#ffe89a',.5),(1,'#ffe08a',0)]))+C(0,0,17,s.rad([(0,'#fffef4'),(1,'#ffe07a')])),1))
cb=s.blur(3); s.add(an('drift3',''.join(E(x+a,y+b,c,d,'#fff',opacity=.85,filter=cb) for x,y in((90,52),(266,74)) for a,b,c,d in((-20,3,18,6),(0,-3,20,10),(22,3,20,6)))))
s.add(g(P('M196 150C214 128 236 118 256 122C274 112 300 126 320 138C336 142 352 146 372 150Z',s.lin([(0,'#5aa07a'),(1,'#2a6a6a')])),filter=s.tex(.05,.06,5,4)))
# sea
s.add(R(-10,146,380,100,s.lin([(0,'#1f8ac0'),(.5,'#38c0cc'),(1,'#a8f0e0')])))
for i in range(40): y=r.uniform(150,214); w=(y-140)*.5; s.add(S(f'M{f1(r.uniform(0,350))} {f1(y)}q{f1(w*.25)} -2 {f1(w*.5)} 0t{f1(w*.5)} 0','#fff',1,opacity=round(r.uniform(.25,.6),2)))
s.add(an('rock2',g(P('M-22 0H20L13 9H-15Z','#4a2a1c')+S('M-6 0L-14 -26M6 0L9 -14','#4a2a1c',2)+P('M-14 -26L-30 -12L-8 -6Z','#d9cba8',opacity=.8),'translate(300 158) rotate(13) scale(.8)')))
foam=lambda y,c,o:P(f'M-40 {y}'+''.join(f'q14 {-6 if i%2 else -9} 28 0' for i in range(16))+f'V{y+26}H-40Z',c,opacity=o)
s.add(an('surf',foam(222,'#6fe0d8',.8)+foam(227,'#fff',.95)))
# beach
sa=s.lin([(0,'#ffe9b8'),(.35,'#f4cd8a'),(1,'#c98a4a')]); s.add(g(P('M-10 236C70 226 150 240 230 232C290 226 330 230 370 226V380H-10Z',sa),filter=s.tex(.05,.12,2.4,4,230,58,7)),S('M-10 237C70 227 150 241 230 233C290 227 330 231 370 227','#fff',2.4,opacity=.8))
# palms
bk=s.lin([(0,'#d9a868'),(.5,'#9a6a3a'),(1,'#4a2c18')],0,0,1,0); fg_=[s.lin([(0,'#a8e05a'),(1,'#2f8a3c')],0,0,1,1),s.lin([(0,'#5ab84a'),(1,'#14583a')],0,0,1,1)]
def palm(x,y,z,m,d):
    tr=P('M-8 0C-6 -50 4 -100 24 -140L32 -136C16 -98 8 -50 9 0Z',bk)+''.join(S(f'M{f1(-7+k*2.3-k*k*.0)} {-k*11}q7 4 14 0','#4a2c18',1.4,opacity=.7) for k in range(13)); lf=''
    for i,a in enumerate((-172,-140,-106,-70,-36,-6,22,196)):
        o=P('M0 0C22 -18 52 -16 74 10C52 -2 24 -2 0 0Z',fg_[i%2])+''.join(S(f'M{k*8+6} {f1(-3-6*math.sin(k/8*3))}l{-2+k*.6:.1f} {9+k*.6:.1f}','#14583a',2.6) for k in range(8))+S('M0 0C22 -12 52 -10 72 9','#e2ff9a',1,opacity=.7); lf+=g(o,f'rotate({a if abs(a)<100 else a})' if abs(a)<100 else f'scale(-1 1) rotate({180-a if a>0 else -180-a})')
    return g(tr+g(an('sway',lf,d)+C(-3,5,5.6,'#7a4a24')+C(6,6,5.6,'#5e3418')+C(1.4,3.4,1.4,'#e2b070'),'translate(28 -138)'),f'translate({x} {y}) scale({z*m} {z})')
s.add(E(330,322,46,7,'#6e3f1c',opacity=.45,filter=s.blur(3)),palm(332,320,1.35,-1,-1),E(26,262,30,4,'#6e3f1c',opacity=.4),palm(18,262,.82,1,0))
# hut fence and barrel
s.add(g(''.join(P(f'M{x} 0V{-34-(x*7)%9}L{x+4} {-41-(x*7)%9}L{x+8} {-34-(x*7)%9}V0Z',bk) for x in range(0,54,9))+R(-3,-26,60,4,'#6e4424')+R(-3,-12,60,4,'#6e4424'),'translate(252 268)'))
# post with notches
post=s.lin([(0,'#f0c88a'),(.35,'#b8803f'),(1,'#4a2a14')],0,0,1,0); s.add(E(104,336,40,7,'#6e3f1c',opacity=.55,filter=s.blur(3)))
s.add(g(P('M80 336L82 130L102 118L124 130L126 336Z',post),filter=s.tex(.03,.012,5,4,220,48,5)),P('M82 130L102 118L124 130L103 140Z','#ffe0a8'),E(103,129,9,4,'none',stroke='#b8803f',stroke_width=1.2)+E(103,129,4,1.8,'none',stroke='#b8803f',stroke_width=1))
s.add(g(R(-38,-12,76,24,s.lin([(0,'#d9a060'),(1,'#8a5628')]),3)+C(-32,0,1.6,'#3a2010')+C(32,0,1.6,'#3a2010'),'translate(103 160) rotate(-4)',filter=s.shadow(1,3,2,'#3a1c08',.5)))
s.add(txt(103,166,'1659',17,'#3a1c08','middle',800,transform='rotate(-4 103 166)'))
for i in range(5):
    y=192+i*28; s.add(S(f'M108 {y}h13','#5a3218',1,opacity=.4),op(f'n{i}',P(f'M126 {y-3}L104 {y-1}L103 {y+3}L126 {y+5}Z','#24100a')+S(f'M126 {y+6}L104 {y+4}','#ffdca0',1.6)+R(24,y-10,48,21,'#fff6de' if i<4 else '#ffd35c',10)+txt(48,y+5,'{{ w'+str(i)+' }}',13,'#3a1c08','middle',800),.3))
# Crusoe in goatskins with his umbrella
sk=s.lin([(0,'#f0b888'),(1,'#c07a4a')]); fur=s.lin([(0,'#c99a62'),(1,'#6e4526')]); q=random.Random(3)
hair=lambda x0,x1,y,l,n,c:''.join(S(f'M{f1(x0+(x1-x0)*k/n)} {f1(y+q.uniform(-1,1))}l{f1(q.uniform(-1.4,1.4))} {f1(l+q.uniform(-1,2))}',c,1.4) for k in range(n+1))
um=P('M-46 -72C-40 -98 40 -98 46 -72C38 -78 30 -78 23 -72C16 -78 8 -78 0 -72C-8 -78 -16 -78 -23 -72C-30 -78 -38 -78 -46 -72Z',fur)+hair(-44,44,-74,5,26,'#8a5c34')+S('M0 -92V-20','#4a2c18',2.4)+S('M-23 -72C-20 -84 -8 -92 0 -92C8 -92 20 -84 23 -72','#4a2c18',.9,opacity=.6)
cr=E(0,50,28,5,'#6e3f1c',opacity=.55)+g(um,'translate(18 0)')
cr+=P('M-11 22L-13 46H-4L-1 26L3 46H12L10 22Z',sk)+P('M-15 44H-3V50H-17ZM2 44H13L16 50H2Z',fur)+P('M-14 -16C-7 -20 7 -20 14 -16L17 26C8 31 -8 31 -17 26Z',fur)+hair(-16,16,24,7,14,'#a87848')+hair(-12,12,2,5,8,'#e0b880')+S('M-15 10H15','#3a2010',3)+R(-3,7,6,6,'#d9b45a',1)+S('M-9 -16L10 9','#3a2010',2)
cr+=S('M12 -13C20 -10 20 -8 18 -20',fur,7)+C(18,-22,3.4,sk)+an('carve',S('M-12 -13C-20 -8 -24 -8 -30 -12',fur,7)+C(-32,-13,3.4,sk)+P('M-34 -14L-50 -18L-49 -14.6L-34 -11Z','#e6edf4')+R(-37,-15,6,4,'#4a2c18',1))
cr+=R(-4,-24,8,8,sk)+E(0,-31,9.4,10.6,sk)+P('M-10 -32C-12 -14 -5 -10 0 -9C5 -10 12 -14 10 -32C7 -25 4 -25 0 -25C-4 -25 -7 -25 -10 -32Z','#8a4a20')+hair(-8,8,-20,8,9,'#b06a34')+S('M-3 -22.6Q0 -20.6 3 -22.6','#7a2c1c',1.4)+C(-3.6,-32,1.2,'#1c100a')+C(3.6,-32,1.2,'#1c100a')+S('M-6 -36l4 .6M6 -36l-4 .6','#6e3818',1.4)+P('M-11 -36L-7 -56H7L11 -36C4 -40 -4 -40 -11 -36Z',fur)+hair(-10,10,-39,4,9,'#e0b880')
s.add(g(cr,'translate(190 296) scale(1.14)'))
# parrot, goat
s.add(g(an('hop3',P('M-4 6C-10 14 -10 24 -8 30L-2 14Z','#2f6ad0')+P('M-7 -6C-7 -16 6 -17 7 -8C9 2 5 12 -2 13C-8 10 -8 0 -7 -6Z','#e2382c')+P('M-6 -2C-1 -2 1 6 -3 13C-8 10 -8 4 -6 -2Z','#ffc42c')+P('M-6 4C-2 5 -1 9 -3 13C-7 11 -7 8 -6 4Z','#2f8ae0')+E(3,-9,3.4,3,'#fff')+C(3.4,-9.4,1.1,'#1c100a')+P('M7 -10C13 -10 13 -4 9 -2C9 -5 8 -6 6 -6Z','#2a2420')+S('M-3 13v4M1 12v4','#5a4a40',1.4)),'translate(104 113) scale(.95)'))
s.add(g(E(0,20,24,4,'#6e3f1c',opacity=.5)+S('M-12 6V19M-7 8V19M8 8V19M13 6V19','#d9cbb8',3.4)+P('M-19 -4C-14 -12 10 -12 17 -6C21 2 18 9 12 10H-13C-20 9 -21 2 -19 -4Z',s.lin([(0,'#fffaf0'),(1,'#c4b09a')]))+S('M-19 -4C-24 -6 -24 -10 -22 -12','#fffaf0',3)+an('nod',P('M14 -4C14 -14 20 -18 26 -16C32 -14 34 -8 31 -6C26 -5 22 0 18 4Z','#fffaf0')+S('M22 -16C20 -24 15 -26 11 -24','#8a7a68',2.6)+P('M20 -14L12 -12L18 -9Z','#d9cbb8')+C(26,-12,1.3,'#1c100a')+S('M29 -5l1 6','#d9cbb8',2)),'translate(284 344) scale(.95)'))
# Friday arrives along a line of footprints
fs=s.lin([(0,'#a86a42'),(1,'#5e3420')])
fr=E(0,50,24,5,'#6e3f1c',opacity=.55)+P('M-9 18L-12 46H-4L0 26L5 46H13L9 18Z',fs)+E(-9,48,6.4,2.8,fs)+E(10,48,6.4,2.8,fs)+P('M-12 -14C-6 -18 6 -18 12 -14C14 0 12 10 10 18H-10C-12 10 -14 0 -12 -14Z',fs)+P('M-12 12H12L15 30C6 34 -6 34 -15 30Z',s.lin([(0,'#f0d8a0'),(1,'#b8844a')]))+S('M-12 13H12','#b0301c',3)+S('M-7 -14Q0 -4 7 -14','#ffe6b0',2,stroke_dasharray='0 3.4')+S('M-6 -4C-2 -1 2 -1 6 -4','#4a2818',1,opacity=.6)
fr+=S('M-11 -11C-18 -4 -18 6 -14 14',fs,6.4)+an('wave2',S('M11 -11C20 -14 22 -24 22 -34',fs,6.4)+C(22,-37,4,fs)+S('M19 -40l-1 -5M22 -41v-6M25 -40l1 -5',fs,2),0,'11px -11px')
fr+=R(-4,-22,8,8,fs)+E(0,-29,9,10.4,fs)+P('M-10 -28C-13 -46 13 -46 10 -28C8 -35 4 -37 0 -37C-4 -37 -8 -35 -10 -28Z','#17100e')+S('M-6 -39C-2 -42 4 -42 7 -39','#5a4a4a',1.2,opacity=.8)+C(-3.6,-30,1.4,'#140c0a')+C(3.6,-30,1.4,'#140c0a')+C(-3.2,-30.4,.45,'#fff')+C(4,-30.4,.45,'#fff')+S('M-6 -33.4Q-4 -35 -2 -33.6M2 -33.6Q4 -35 6 -33.4','#140c0a',1.2)+S('M-4 -24.6Q0 -21.4 4 -24.6','#2a120c',1.5)
s.add(op('fa',''.join(g(E(0,0,3,5,'#8a5628',opacity=.75)+C(0,-6,1,'#8a5628',opacity=.75),f'translate({x} {y}) rotate(-72)') for x,y in((352,324),(338,332),(326,322),(312,331))),.5),op('fa',mv('fx',g(fr,'translate(278 272) scale(1.04)'),.9),.4))
s.add(vig(s,'#3a1c08',.34))
js="""const D=['Pzt','Sal','Çar','Per','Cum'];const o={say:'',sun:`translate(${40+v*66}px,${[96,56,38,58,104][v]}px)`,dusk:v>=3?1:0,fa:v===4?1:0,fx:v===4?'translateX(0px)':'translateX(110px)'};for(let i=0;i<5;i++){o['n'+i]=v>=i?1:0;o['w'+i]=D[i]}return o"""
META=dict(slug='crusoe-friday',js=js,lo=0,hi=4,v0=3,body=s.out(),bg='#8fd8f4')
