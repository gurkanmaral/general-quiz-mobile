from lib import *
s=Scene('mh',26); r=s.r; q=random.Random(10)
st=s.tex(.05,.07,3,4,228,56,5); vel=s.tex(.03,.02,3,3,230,60,6)
# palace garden at golden hour
s.add(R(0,0,W,230,s.lin([(0,'#2a3a8a'),(.4,'#c45a7a'),(.75,'#ffa85a'),(1,'#ffe0a0')])),C(179,140,130,s.rad([(0,'#fff4c8',.9),(.3,'#ffd88a',.5),(1,'#ffb05a',0)]))+C(179,140,22,'#fffbe8'),an('drift3',''.join(E(x,y,w,5,c,opacity=.8,filter=s.blur(3)) for x,y,w,c in((70,44,66,'#ffb8b0'),(280,60,70,'#ffc8a0'),(190,30,50,'#d890b0')))))
def mosque(x,y,z,c0,c1):
    c=s.lin([(0,c0),(1,c1)],0,0,1,0); mi=lambda a,h:R(a-2.4,-h,4.8,h,c)+R(a-4.4,-h*.72,8.8,3,c1)+R(a-3.8,-h*.5,7.6,2.6,c1)+P(f'M{a-3.2} {-h}L{a} {-h-20}L{a+3.2} {-h}Z','#5a6a94')+S(f'M{a} {-h-20}v-5','#ffd76a',1.2)
    return g(mi(-62,84)+mi(62,84)+mi(-44,66)+mi(44,66)+R(-50,-24,100,26,c)+P('M-34 -24C-34 -60 34 -60 34 -24Z',s.lin([(0,'#a8b0c8'),(.4,'#7a86a8'),(1,'#3f4a70')],0,0,1,0))+P('M-50 -22C-50 -40 -26 -40 -26 -22ZM26 -22C26 -40 50 -40 50 -22Z','#6a76a0')+S('M0 -51v-10','#ffd76a',1.6)+C(0,-63,2,'#ffd76a')+''.join(P(f'M{a-3} -4V-13C{a-3} -18 {a+3} -18 {a+3} -13V-4Z','#ffcf7a') for a in range(-42,45,12)),f'translate({x} {y}) scale({z})')
s.add(mosque(86,196,.95,'#b88aa0','#6a4a7a'),mosque(292,196,.72,'#a87a98','#5e4474'))
def cyp(x,y,z): return P(f'M{x} {y-46*z}C{x+9*z} {y-24*z} {x+8*z} {y-6*z} {x+3*z} {y}H{x-3*z}C{x-8*z} {y-6*z} {x-9*z} {y-24*z} {x} {y-46*z}Z',s.lin([(0,'#4a6a4a'),(1,'#1c2f34')],0,0,1,0))
s.add(''.join(cyp(*a) for a in((10,204,1.2),(30,204,.9),(168,204,.8),(186,204,1),(204,204,.75),(346,204,1.2),(232,204,.7))))
s.add(g(R(-10,200,380,60,s.lin([(0,'#8a5a5a'),(1,'#4a2a3a')])),filter=st))
# curtain like a tent
cv=s.lin([(0,'#e0344a'),(.5,'#b01a30'),(1,'#5e0a1c')])
s.add(g(P('M-10 -10H368V26C330 48 300 40 270 26C240 48 210 48 179 28C148 48 118 48 88 26C58 40 28 48 -10 26Z',cv)+P('M-10 -10H22C30 60 20 120 -10 160ZM368 -10H336C328 60 338 120 368 160Z',cv),filter=vel)+S('M-10 26C28 48 58 40 88 26C118 48 148 48 179 28C210 48 240 48 270 26C300 40 330 48 368 26','#ffd76a',3)+''.join(S(f'M{x} {y}v9','#ffc83c',3)+C(x,y+11,2.6,'#ffe08a') for x,y in((88,28),(179,30),(270,28)))+''.join(P(f'M{x} 6C{x-8} 0 {x-8} -8 {x} -14' if 0 else f'M{x-5} 14A7 7 0 1 0 {x+5} 14A8 8 0 0 1 {x-5} 14Z','#ffd76a') for x in(44,134,224,314)))
# grand piano: gold leaf, ivory keys
KY=296
s.add(g(P('M-10 254C60 244 300 244 368 254V300H-10Z',s.lin([(0,'#4a2030'),(.3,'#24101c'),(1,'#0c060a')])),filter=s.shadow(0,-3,4,'#1c0810',.5)),S('M-10 256C60 246 300 246 368 256','#ff9a8a',1.4,opacity=.6),P('M-10 272C60 264 300 264 368 272V276C300 268 60 268 -10 276Z','#ffd05a'))
s.add(''.join(P(f'M{x} 288c-6 -10 6 -14 9 -6c3 -8 15 -4 9 6Z','none',stroke='#ffd05a',stroke_width=1.4,opacity=.9) for x in range(14,350,46)),R(-10,290,380,8,s.lin([(0,'#a81e34'),(1,'#5e0a1c')])))
iv=s.lin([(0,'#d9ccb4'),(.12,'#fffdf4'),(.86,'#fff8e6'),(1,'#c4b494')]); n=14; kw=W/n
act={1:'kl',3:'kl',5:'kl',8:'kr',10:'kr',12:'kr'}
for i in range(n):
    x=i*kw; k=R(x+.7,KY,kw-1.4,84,iv,3)+S(f'M{f1(x+2.2)} {KY+4}V376','#fff',1.4,opacity=.9)
    if i in act: h='l' if act[i]=='kl' else 'r'; s.add(R(x+.7,KY,kw-1.4,84,'#3a2418'),an('{{ k%s }}'%h,k+op(h+'a',R(x+.7,KY,kw-1.4,84,s.lin([(0,'#ffb84a',.95),(1,'#ff6a5a',.75)]),3),.3),-(i%3)*.28))
    else: s.add(k)
bk=s.lin([(0,'#5a5460'),(.12,'#24202a'),(1,'#050408')])
for i in range(n-1):
    if i%7 in(0,1,3,4,5): x=(i+1)*kw; s.add(R(x-7,KY-1,16,48,'#000',3,opacity=.35)+R(x-8,KY-2,16,46,bk,3)+R(x-5.6,KY,11,34,'#6a6472',2,opacity=.55))
# the band
def bandsman(robe,trim,turban,arms,front='',mous=1,sk='#e8b48a',lift=''):
    rb=s.lin([(0,robe[0]),(.5,robe[1]),(1,robe[2])],0,0,1,.3); o=E(3,56,28,6,'#0c0408',opacity=.55)+P('M-8 44H-1L-2 56H-14C-14 51 -9 51 -8 44ZM8 44H1L2 56H14C14 51 9 51 8 44Z','#ffc83c')
    o+=P('M-15 -10C-8 -15 8 -15 15 -10L24 48C10 54 -10 54 -24 48Z',rb)+P('M-4 -13H4L7 51H-7Z',trim)+S('M-4.6 -12L-7.6 50M4.6 -12L7.6 50','#ffe08a',1.4)+''.join(C(0,y,1.6,'#8a5a14') for y in(-4,3,26,33,40))+P('M-18 11C-8 15 8 15 18 11L19.4 20C8 24 -8 24 -19.4 20Z',s.lin([(0,'#fff0c0'),(1,'#d99a34')]))+S('M-17 15C-8 18 8 18 18 15','#b0342c',1.6)
    o+=R(-5,-19,10,9,sk,2)+P('M-11 -30C-11 -44 11 -44 11 -30C11 -20 6 -14 0 -14C-6 -14 -11 -20 -11 -30Z',s.lin([(0,sk),(1,'#b8784c')]))+''.join(E(a,-31,2.6,2.2,'#fff')+C(a,-30.8,1.3,'#1c100a')+S(f'M{a-3.4} -35Q{a} -37.4 {a+3.4} -34.8','#24140c',1.9) for a in(-4.6,4.6))+S('M0 -30C1.4 -26 1.6 -25.6 0 -25','#a86238',1.2)
    if mous: o+=P('M0 -23.4C-4 -26 -9 -22 -13 -26C-11 -18 -4 -18 0 -21.6C4 -18 11 -18 13 -26C9 -22 4 -26 0 -23.4Z','#24140c')+S('M-3 -18.4Q0 -16.8 3 -18.4','#8a3a34',1.4)
    o+=P('M-14 -36C-17 -52 17 -52 14 -36C8 -40 -8 -40 -14 -36Z',s.lin([(0,'#fff'),(1,'#c4b8a8')]))+P('M-8 -46C-8 -60 8 -60 8 -46Z',turban)+S('M-13 -39C-4 -46 6 -46 13 -39M-13 -43C-4 -50 6 -50 13 -43','#b8ac9c',1.3)+C(0,-43,2.6,'#ffd05a')+C(0,-43,1.2,'#d9344a')+an('sway',S('M0 -46C-2 -56 2 -62 6 -66','#fff',2.6))
    return o+front+arms
red=('#f4524a','#c41e2c','#7a0c1c'); blu=('#4a7ae0','#2348a8','#101f5e'); grn=('#3fb07a','#1a7a4e','#0a3f2c'); pur=('#a85ad0','#6e2a9a','#34104e')
arm=lambda d,c:S(d,c,8.6)
drum=g(P('M-19 -17H19V17H-19Z' if 0 else 'M-17 -20C-4 -24 8 -24 19 -20V20C8 24 -4 24 -17 20Z',s.lin([(0,'#e8a45a'),(.4,'#c42c34'),(1,'#5e0c1c')]))+''.join(S(f'M{-14+k*7} -21L{-10.5+k*7} 21L{-7+k*7} -21','#ffe08a',1.2) for k in range(4))+E(-17,0,7,20,s.rad([(0,'#fffaf0'),(1,'#d9c4a0')]))+E(-17,0,7,20,'none',stroke='#8a5a24',stroke_width=2.2),'translate(3 25) scale(1.1)')
dav=bandsman(red,'#1c2f6e','#c41e2c',arm('M14 -6C24 2 24 12 18 16','#a81824')+C(17,17,4,'#e8b48a')+an('{{ stick }}',arm('M-14 -6C-28 -8 -34 0 -38 6','#d92c34')+C(-39,8,4.2,'#e8b48a')+S('M-39 8L-24 27','#8a5a2c',3.2)+C(-23,28,4.4,'#fff0d0'),0),drum+S('M-12 -11L16 8','#4a2410',2.6))
cy=s.rad([(0,'#fffbe0'),(.3,'#ffd84a'),(.8,'#d9942c'),(1,'#8a5414')])
zil=bandsman(blu,'#c42c34','#2348a8',an('{{ cl }}',arm('M-14 -6C-24 2 -22 10 -14 10','#3560c8')+C(-12,10,4.2,'#e8b48a')+E(-6,8,4.6,17,cy)+E(-6.6,8,1.6,5,'#8a5414'))+an('{{ cr }}',arm('M14 -6C24 2 22 10 14 10','#1c3a8c')+C(12,10,4.2,'#e8b48a')+E(6,8,4.6,17,cy)+E(6.6,8,1.6,5,'#8a5414')))
zur=bandsman(grn,'#ffc83c','#1a7a4e',arm('M-14 -6C-22 4 -18 4 -9 -4','#23905c')+arm('M14 -6C24 6 14 14 6 6','#14663f')+g(P('M-2 0L-2.6 24C-3 30 -8 34 -9 38H9C8 34 3 30 2.6 24L2 0Z',s.lin([(0,'#e8a45a'),(.5,'#a85a24'),(1,'#5a2a10')],0,0,1,0))+S('M-2.6 12H2.6M-3 22H3','#ffe08a',1.4)+''.join(C(0,y,1,'#2a1008') for y in(6,10,15,19))+S('M0 0V-5','#f4e8d0',2),'translate(0 -16) rotate(-14)')+C(-6,-2,4,'#e8b48a')+C(5,7,4,'#e8b48a'),mous=0)
nak=bandsman(pur,'#ffd05a','#6e2a9a',an('{{ rs }}' if 0 else 'bob',arm('M-14 -6C-26 0 -22 10 -14 12','#8a3ab0')+S('M-14 12L-6 24','#8a5a2c',2.6)+C(-14,12,4,'#e8b48a')+C(-6,25,2.6,'#fff0d0'))+arm('M14 -6C26 0 22 10 14 12','#5a2080')+S('M14 12L7 22','#8a5a2c',2.6)+C(14,12,4,'#e8b48a')+C(6,23,2.6,'#fff0d0'),''.join(P(f'M{x-13} 28H{x+13}C{x+13} 44 {x+6} 48 {x} 48C{x-6} 48 {x-13} 44 {x-13} 28Z',s.lin([(0,'#ffd05a'),(.4,'#c98424'),(1,'#5e3410')]))+E(x,28,13,4.4,'#fffaf0')+S(f'M{x-12} 34L{x-6} 44L{x} 34L{x+6} 44L{x+12} 34','#7a1420',1.4) for x in(-13,13)))
s.add(op('lo',an('{{ lc }}',g(dav,'translate(54 208) scale(1.12)'))+an('{{ lc }}',g(zil,'translate(134 206) scale(1.12)'),-.8),.4),op('ro',an('{{ rc }}',g(zur,'translate(222 206) scale(1.12)'),-.4)+an('{{ rc }}',g(nak,'translate(304 208) scale(1.12)'),-1.1),.4))
note=lambda x,y,c,d:an('note2',g(E(0,0,5,3.6,c,transform='rotate(-20)')+E(12,-3,5,3.6,c,transform='rotate(-20 12 -3)')+S('M4.4 -1.6V-20L16.4 -23V-4.6',c,2.2)+S('M4.4 -19L16.4 -22',c,4),f'translate({x} {y})'),d)
s.add(op('rn',''.join(note(x,y,c,-i*.7) for i,(x,y,c) in enumerate(((236,146,'#fff'),(262,134,'#ffe08a'),(286,150,'#fff'),(326,140,'#ffe08a')))),.3),op('la',''.join(an('ringo',C(x,y,16,'none',stroke=c,stroke_width=2.6),d) for x,y,c,d in((38,236,'#ffe08a',0),(134,214,'#fff',-.9)))+''.join(an('twinkle',star(x,y,z,'#fff6c0'),-i*.3) for i,(x,y,z) in enumerate(((112,196,7),(158,200,6),(134,184,5)))),.3),vig(s,'#24081c',.45))
js="""const L=v!==1,Q=v!==0,p=(a,m)=>a?m:'still';return {lo:L?1:.4,ro:Q?1:.4,lc:p(L,'bob'),rc:p(Q,'bob'),stick:p(L,'beat'),cl:p(L,'clapl'),cr:p(L,'clapr'),kl:p(L,'key'),kr:p(Q,'key'),la:L?1:0,ra:Q?1:0,rn:Q?1:0,say:''}"""
META=dict(slug='mozart-turkish-march',js=js,lo=0,hi=2,v0=2,body=s.out(),bg='#5e0a1c')
