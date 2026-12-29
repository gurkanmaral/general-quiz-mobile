from lib import *
s=Scene('lc',11); r=s.r
wt=s.tex(.02,.14,3,4,240,56,3)
# panelled study
s.add(R(0,0,W,280,s.lin([(0,'#c98a4a'),(1,'#e8b878')])))
q=random.Random(2)
for x in range(-10,370,34):
    for y in range(6,190,34): s.add(P(f'M{x+17} {y}C{x+23} {y+7} {x+23} {y+12} {x+17} {y+18}C{x+11} {y+12} {x+11} {y+7} {x+17} {y}Z','#a8662e',opacity=.35)+C(x+17,y+24,1.6,'#a8662e',opacity=.4))
s.add(g(R(0,196,W,86,s.lin([(0,'#8a5230'),(1,'#5a3018')]))+''.join(R(x,208,48,62,'#6e3f22',3,stroke='#a86a40',stroke_width=1) for x in range(6,358,58)),filter=wt),R(0,192,W,7,'#b87a48'))
# window: Oxford by day and by night
wx=16
s.add(R(wx-8,22,112,150,'#4a2814',56),R(wx-8,90,112,86,'#4a2814',3))
vc=s.clip(P(f'M{wx} 168V76C{wx} 20 {wx+96} 20 {wx+96} 76V168Z','#fff'))
def oxford(c,lit): 
    o=''.join(P(d,c) for d in [f'M{wx} 168V132H{wx+14}V122H{wx+18}V132H{wx+30}V168Z',f'M{wx+30} 168V112L{wx+33} 104L{wx+36} 112H{wx+42}L{wx+48} 62L{wx+54} 112H{wx+60}L{wx+63} 104L{wx+66} 112V168Z',f'M{wx+66} 168V128C{wx+68} 108 {wx+90} 108 {wx+92} 128V168Z',f'M{wx+76} 112V104H{wx+82}V112Z'])
    if lit: o+=''.join(R(x,y,3,5,'#ffd76a',1) for x,y in((wx+7,142),(wx+20,140),(wx+39,124),(wx+46,120),(wx+54,130),(wx+74,138),(wx+84,138),(wx+46,140)))
    return o
s.add(g(R(wx,20,96,150,s.lin([(0,'#5ab4ee'),(1,'#e8f8ff')]))+E(wx+30,60,18,6,'#fff',opacity=.9,filter=s.blur(2))+E(wx+70,46,14,5,'#fff',opacity=.9,filter=s.blur(2))+oxford('#d9b98a',0)+R(wx,152,96,18,'#6aa84a'),clip_path=vc))
s.add(op('eve',g(R(wx,20,96,150,s.lin([(0,'#7a4aa0'),(.5,'#f0785a'),(1,'#ffd98a')]))+C(wx+74,126,12,'#fff3c0')+oxford('#7a4a5a',1)+R(wx,152,96,18,'#4a5a3a'),clip_path=vc),.4))
s.add(op('ali',g(R(wx,20,96,150,s.lin([(0,'#0c1440'),(1,'#3a4a8e')]))+''.join(C(r.uniform(wx,wx+96),r.uniform(24,110),r.uniform(.4,1.1),'#fff') for _ in range(34))+C(wx+72,62,26,s.rad([(0,'#fff6d0',.6),(1,'#fff6d0',0)]))+C(wx+72,62,12,'#fff6d8')+C(wx+77,58,10,'#141e4e')+oxford('#1a1f4a',1)+R(wx,152,96,18,'#131a38'),clip_path=vc),.3))
s.add(S(f'M{wx+48} 26V168M{wx} 88H{wx+96}M{wx} 128H{wx+96}','#4a2814',4)+R(wx-12,168,120,8,'#b87a48',2))
# bookcase
s.add(g(R(278,14,96,268,s.lin([(0,'#7a4424'),(1,'#4a2410')]))+R(286,24,80,250,'#24100a'),filter=s.shadow(-4,4,6,'#1a0804',.5)))
for yy in (74,126,178,230,274):
    x=288
    while x<356:
        w=q.uniform(6,11); h=q.uniform(30,43); c=q.choice([('#b0342c','#5e1414'),('#2f6a5a','#12302a'),('#c98a2c','#6e4412'),('#34508a','#141f40'),('#7a4a8a','#341a40'),('#d9c49a','#8a7048')]); s.add(R(x,yy-h,w,h,s.lin([(0,c[1]),(.35,c[0]),(1,c[1])],0,0,1,0),1)+S(f'M{f1(x+1)} {f1(yy-h+6)}h{f1(w-2)}M{f1(x+1)} {f1(yy-7)}h{f1(w-2)}','#ffe0a0',1,opacity=.75)); x+=w+.6
    s.add(R(284,yy,84,6,'#8a5230')+R(284,yy,84,1.6,'#d99a60'))
# blackboard with the day's formulas
s.add(g(R(122,28,146,112,s.lin([(0,'#b87a48'),(1,'#6e4022')]),4)+R(129,35,132,98,s.lin([(0,'#2f5a4a'),(1,'#1c3a34')]),2),filter=s.shadow(3,5,5,'#2a1006',.5))+E(180,80,50,20,'#fff',opacity=.07,filter=s.blur(6)))
ck=dict(opacity=.92)
s.add(op('eq',txt(196,58,'a² + b² = c²',17,'#f4f8ee','middle',600,**ck)+S('M150 120L150 78L196 120Z','#f4f8ee',1.8,**ck)+S('M150 113h7v7','#f4f8ee',1.2,**ck)+C(230,98,20,'none',stroke='#ffe9a0',stroke_width=1.6)+S('M213 109L246 86M230 98L237 117','#ffe9a0',1.4)+S('M140 70H252','#f4f8ee',.8,opacity=.4),.3))
# at night the board becomes the cat's grin
cat=E(195,84,44,34,'#c45ab0',opacity=.35,filter=s.blur(8))+P('M158 74L160 50L178 62C188 58 202 58 212 62L230 50L232 74C238 96 222 118 195 118C168 118 152 96 158 74Z',s.rad([(0,'#f08ad0'),(.7,'#b0489e'),(1,'#5e2468')],.4,.3,.8))+''.join(S(d,'#5e2468',4,opacity=.7) for d in('M184 62L188 72M195 60V72M206 62L202 72','M158 88L170 90M160 98L171 97M232 88L220 90M230 98L219 97'))+E(180,82,8.6,9.6,'#f4ff9a')+E(210,82,8.6,9.6,'#f4ff9a')+E(181,83,2.6,7,'#1c1030')+E(211,83,2.6,7,'#1c1030')+C(178,79,1.8,'#fff')+C(208,79,1.8,'#fff')+P('M191 91H199L195 96Z','#ffb0d8')+P('M166 97C178 108 212 108 224 97C220 117 170 117 166 97Z','#fffdf0')+''.join(S(f'M{x} {f1(113-abs(x-195)*.16)}V{f1(104-abs(x-195)*.1)}','#5e2468',1) for x in range(172,222,7))+S('M166 97C178 108 212 108 224 97','#5e2468',1.6)
s.add(op('ali',an('float2',cat),.3))
s.add(op('dim',R(0,0,W,H,'#141040',opacity=.5),.4))
# lamp glow at night
s.add(op('ali',C(94,214,140,s.rad([(0,'#ffdc8a',.75),(.5,'#ffb45a',.25),(1,'#ffb45a',0)])),.3))
# playing cards tumbling
card=lambda t,c: R(-9,-13,18,26,'#fffaf0',2.4,stroke='#c9b48a',stroke_width=.6)+(P('M0 5C-10 -2 -5 -9 0 -4C5 -9 10 -2 0 5Z',c) if t else P('M0 -8C9 -1 5 4 1 2L2.6 7H-2.6L-1 2C-5 4 -9 -1 0 -8Z',c))
s.add(op('ali',''.join(an('tumble',g(card(i%2,'#d92c3c' if i%2 else '#1c1430'),f'translate({x} {y}) rotate({a})'),-i*.9) for i,(x,y,a) in enumerate([(128,176,-20),(160,152,14),(252,168,30),(222,150,-10),(268,204,-32),(24,196,18)])),.4))
# writer at the desk
sk=s.lin([(0,'#ffdcc0'),(1,'#d99a78')]); coat=s.lin([(0,'#4a4a62'),(.5,'#2a2a3e'),(1,'#14141f')],0,0,1,1)
m=P('M-44 78C-48 34 -34 12 -14 8H14C34 12 48 34 44 78Z',coat)+P('M-13 8L0 38L13 8L8 3H-8Z','#fffaf0')+P('M-10 7L0 14L10 7L11 17L0 14L-11 17Z','#1a1a26')+P('M-14 8L-20 24L-6 48L0 38ZM14 8L20 24L6 48L0 38Z','#3a3a52')+S('M-20 24L-6 48M20 24L6 48','#7a7a98',1,opacity=.8)
m+=R(-6,-6,12,14,sk,3)+P('M-18 -34C-18 -58 18 -58 18 -34C18 -14 9 -3 0 -3C-9 -3 -18 -14 -18 -34Z',sk)+E(-9,-21,4,2.6,'#e8806a',opacity=.35)+E(9,-21,4,2.6,'#e8806a',opacity=.35)
m+=''.join(E(x,-31,3.4,2.6,'#fff')+C(x+.6,-30.4,1.8,'#3f5a7a')+C(x+.6,-30.4,.9,'#0c1018')+S(f'M{x-4.4} -33Q{x} -36 {x+4.4} -32.6','#5a3420',1.4)+S(f'M{x-5} -38.6Q{x} -41.4 {x+5} -38.4','#5a3420',1.7) for x in(-8,8))+S('M0 -31C1 -26 3 -23 1 -21.6C0 -21 -2 -21.4 -3 -22','#b87456',1.4)+S('M-6 -14.4C-3 -12.4 3 -12.4 6 -14.8','#a84a3c',1.8)
hg=s.lin([(0,'#8a5a38'),(1,'#3f2415')]); m+=P('M-17 -22C-27 -28 -27 -56 -8 -61C8 -66 27 -56 24 -36C24 -28 21 -22 17 -22C19 -32 17 -42 10 -47C0 -44 -10 -46 -15 -42C-18 -36 -17 -28 -17 -22Z',hg)+S('M-20 -40C-18 -52 -6 -58 4 -57M12 -54C20 -48 21 -38 20 -30M-21 -32C-23 -28 -21 -25 -18 -24','#c98e60',1.4,opacity=.75)
s.add(g(m,'translate(178 212)'))
# white rabbit climbs out from behind the desk at night
rb=s.lin([(0,'#ffffff'),(.6,'#ece8f4'),(1,'#a8a0c4')])
rab=an('ear',P('M-10 -44C-20 -66 -20 -88 -12 -92C-3 -90 -2 -66 -3 -46Z',rb)+P('M-10 -50C-15 -66 -15 -80 -12 -84C-7 -80 -6 -64 -6 -50Z','#ffb8c8'),0)+an('ear',P('M3 -46C4 -68 10 -88 18 -88C24 -82 16 -60 10 -42Z',rb)+P('M7 -50C9 -66 13 -78 17 -80C19 -76 14 -60 10 -48Z','#ffb8c8'),-.9)
rab+=P('M-24 30C-28 2 -16 -14 0 -14C16 -14 28 2 24 30Z',s.lin([(0,'#d9344a'),(1,'#7a1230')]))+P('M-9 -12L0 20L9 -12Z','#ffe08a')+''.join(C(0,y,1.6,'#a8701c') for y in(-2,6,14))+P('M-9 -13L0 -7L9 -13L10 -3L0 -7L-10 -3Z','#3a5ab0')
rab+=P('M-20 -30C-20 -50 20 -50 20 -30C20 -16 11 -8 0 -8C-11 -8 -20 -16 -20 -30Z',rb)+''.join(E(x,-31,4.2,5.2,'#fff')+C(x+.8,-30.4,3.2,'#c42a4a')+C(x+.8,-30.4,1.7,'#1c0a14')+C(x-.4,-32.4,1.1,'#fff') for x in(-8,8))+E(-7,-19,7,5,'#fff')+E(7,-19,7,5,'#fff')+P('M-3 -24H3L0 -20Z','#ff8aa8')+S('M0 -20V-17M-5 -16Q-2 -14 0 -17Q2 -14 5 -16','#b8a8c8',1)+R(-2.6,-15,5.2,4.4,'#fff',1,stroke='#c4bcd8',stroke_width=.6)+S('M-12 -19L-27 -22M-12 -17L-27 -15M12 -19L27 -22M12 -17L27 -15','#fff',.9,opacity=.9)
rab+=S('M-20 6C-30 8 -32 -2 -28 -8',s.lin([(0,'#d9344a'),(1,'#a81e3c')]),9)+C(-28,-10,5,rb)+S('M20 4C26 12 24 18 16 20',s.lin([(0,'#d9344a'),(1,'#7a1230')]),9)
rab+=g(C(0,0,11.5,s.lin([(0,'#fff0b0'),(.5,'#e2aa34'),(1,'#8a5a14')],0,0,1,1))+C(0,0,9,'#fffdf4')+S('M0 0V-6.4M0 0L4.4 2','#2a1a3a',1.5)+''.join(C(7*math.sin(k*pi/6),-7*math.cos(k*pi/6),.6,'#2a1a3a') for k in range(12))+R(-2,-15,4,4,'#e2aa34',1)+S('M0 -15C6 -22 -2 -28 8 -34','#ffe08a',1.2),'translate(-34 -20)')
s.add(op('ali',mv('rb',an('hop4',g(rab,'scale(1.08)')),.8,'cubic-bezier(.3,1.2,.5,1)'),.3))
# desk
s.add(g(P('M-10 286H368V380H-10Z',s.lin([(0,'#c07a42'),(.14,'#8a4e28'),(1,'#3a1a0c')])),filter=wt),R(0,285,W,3,'#ffcf90',opacity=.85))
s.add(P('M118 300L232 296L246 326L112 332Z','#1c0a04',opacity=.45,filter=s.blur(3)),P('M116 292L232 288L246 318L110 324Z','#fffaf0')+''.join(S(f'M{126-k*1.4:.0f} {299+k*5}L{(228 if k<4 else 180)+k*2} {296+k*5}','#5a5a78',1,opacity=.7,stroke_dasharray='9 2 5 2 12 3') for k in range(5)))
s.add(S('M-0 0','#000',0) if False else '',S('M206 252C232 262 238 282 222 296',coat,17)+g(C(0,0,7.6,sk)+an('write',S('M2 -2L26 -40','#fffdf6',1.6)+P('M8 -12C8 -30 20 -44 34 -50C34 -34 26 -18 8 -12Z','#fffdf6')+S('M8 -12L32 -46','#b8b0a0',.8)+S('M12 -18l7 -1M15 -23l9 -2M18 -29l9 -3','#cfc6b4',.8)),'translate(216 298)')+S('M146 254C128 266 122 284 134 298',coat,17)+C(136,300,7.6,sk))
# lamp, ink, teacup, watch
s.add(g(E(0,2,20,5,'#5a3a14')+P('M-13 0C-13 -10 -4 -8 -4 -22H4C4 -8 13 -10 13 0Z',s.lin([(0,'#7a5414'),(.3,'#ffe9a0'),(.7,'#c98a24'),(1,'#5e3c0c')],0,0,1,0))+P('M-24 -28C-20 -48 -10 -56 -8 -58H8C10 -56 20 -48 24 -28Z',s.lin([(0,'#2f8a5a'),(1,'#124a34')]))+P('M-24 -28H24L22 -24H-22Z','#9ae0b4'),'translate(66 300)')+op('ali',g(P('M-24 -28C-20 -48 -10 -56 -8 -58H8C10 -56 20 -48 24 -28Z','#ffe98a',opacity=.6)+E(0,-25,22,4,'#fffbe0'),'translate(66 300)'),.3))
s.add(g(E(2,14,20,4,'#1c0a04',opacity=.5)+E(0,12,20,5,'#fff')+P('M-14 -8H14C14 6 8 12 0 12C-8 12 -14 6 -14 -8Z',s.lin([(0,'#fff'),(1,'#c4cfe4')],0,0,1,0))+E(0,-8,14,4,'#fff')+E(0,-7.6,12,3,'#a85a24')+S('M14 -5C23 -6 22 5 11 5','#fff',3)+P('M-10 0C-4 4 4 4 10 0L9 3.4C4 7 -4 7 -9 3.4Z','#4a7ac0')+an('rise',S('M-3 -14q4 -5 0 -10','#fff',1.8,opacity=.7)),'translate(284 318) scale(1.15)'))
s.add(op('ali',''.join(an('twinkle',star(x,y,z,'#fff3b0'),-i*.4) for i,(x,y,z) in enumerate([(150,44,6),(244,130,7),(270,44,5),(110,190,5),(330,300,6),(204,140,4)])),.3),vig(s,'#1a0810',.5))
js="""const n=Math.min(1,Math.max(0,(v-15)/4));return {eq:(1-n).toFixed(2),ali:n.toFixed(2),eve:v>=16?1:0,dim:v<16?0:v<19?.45:1,rb:v>=18?'translate(312px,268px)':'translate(312px,390px)',say:''}"""
META=dict(slug='lewis-carroll-job',js=js,lo=9,hi=23,v0=21,body=s.out(),bg='#c98a4a')
