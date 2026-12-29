from lib import *
s=Scene('em',23); r=s.r; q=random.Random(12)
wash=s.tex(.03,.03,2,4,235,62,3); wd=s.tex(.01,.16,4,4,235,55,8)
# Tokyo at dusk
s.add(R(0,0,W,H,s.lin([(0,'#1c1650'),(.35,'#5a2f8a'),(.62,'#e0608a'),(.8,'#ffb878')])),''.join(C(r.uniform(0,W),r.uniform(0,110),r.uniform(.4,1.2),'#fff',opacity=round(r.uniform(.4,1),2)) for _ in range(50)))
s.add(C(76,78,54,s.rad([(0,'#fff0d8',.7),(1,'#fff0d8',0)]))+C(76,78,24,s.rad([(0,'#fffdf4'),(1,'#ffe0b0')],.4,.35,.7)))
s.add(g(P('M70 236L150 146C158 138 166 142 172 138C180 142 188 138 196 146L290 236Z',s.lin([(0,'#7a6ab8'),(1,'#4a3a8a')])),filter=s.tex(.04,.03,6,4,220,48,5))+P('M150 146C158 138 166 142 172 138C180 142 188 138 196 146L212 162L200 158L192 168L182 158L172 170L162 158L152 166L146 158L134 164Z','#fdf4ff'))
def bld(x,w,h,c,sd):
    qq=random.Random(sd); o=R(x,262-h,w,h+20,s.lin([(0,c[0]),(1,c[1])],0,0,1,0))+R(x,262-h,w,2.4,'#fff',opacity=.18)
    for yy in range(int(262-h+8),256,9):
        for xx in range(int(x+5),int(x+w-6),8):
            if qq.random()<.62: o+=R(xx,yy,4.4,5,qq.choice(['#ffe08a','#ffd05a','#8ae4ff','#fff4cc']),.6,opacity=round(qq.uniform(.55,1),2))
    return o
for x,w,h,sd in((-6,44,92,1),(36,30,66,2),(66,36,104,3),(228,32,74,4),(258,40,116,5),(296,30,82,6),(324,42,126,7)): s.add(bld(x,w,h,q.choice([('#3a2a6e','#1c1240'),('#4a2f7a','#22144a'),('#2f2a6a','#141038')]),sd))
s.add(g(S('M-14 0L-3 -72L0 -92L3 -72L14 0M-11 -18H11M-8 -38H8M-5 -56H5M-12 -10L8 -38M12 -10L-8 -38','#ff7a4a',2.4)+R(-7,-42,14,5,'#fff')+S('M0 -92V-104','#ff7a4a',1.6)+an('twinkle',C(0,-105,3,'#ffe08a')),'translate(212 262)'))
def sign(x,y,h,c,t): return R(x-9,y,18,h,'#140c30',4,stroke=c,stroke_width=2)+R(x-13,y-4,26,h+8,c,7,opacity=.22,filter=s.blur(4))+''.join(S(d,c,2.2) for d in t)
s.add(an('neon',sign(48,176,50,'#ff5ab0',['M43 186h10M48 182v14M44 196h8','M43 206h10v10h-10Z','M44 211h8'])),an('neon',sign(310,160,54,'#5af0ff',['M305 168h10M310 168v12M305 180h10','M305 190l10 10M315 190l-10 10','M305 206h10']),-1.6))
# lanterns
s.add(S('M-6 18C80 44 270 44 364 18','#2a1840',2),''.join(an('sway',g(S('M0 -10V0','#2a1840',1.4)+R(-5,-2,10,4,'#2a140c',1)+E(0,12,12,13,s.rad([(0,'#fff0b0'),(.5,'#ff8a4a'),(1,'#d92c2c')],.45,.45,.7))+''.join(S(f'M{f1(-12*math.cos(k))} {f1(12+13*math.sin(k))}H{f1(12*math.cos(k))}','#a81e1e',.8,opacity=.7) for k in(-.7,-.25,.25,.7))+R(-5,23,10,4,'#2a140c',1)+S('M0 27V34','#ffd05a',1.8)+C(0,12,24,s.rad([(0,'#ffb05a',.5),(1,'#ffb05a',0)])),f'translate({x} {y}) scale(.95)'),-i*.5) for i,(x,y) in enumerate(((30,34),(96,46),(262,46),(328,34)))))
# wooden desk
s.add(g(P('M-10 262H368V382H-10Z',s.lin([(0,'#c98a5a'),(.2,'#94552f'),(1,'#3f1e12')])),filter=wd),R(0,261,W,2.6,'#ffd9a0'))
s.add(g(E(2,6,24,6,'#1c0a06',opacity=.5)+P('M-24 -4H24C22 6 14 10 0 10C-14 10 -22 6 -24 -4Z',s.lin([(0,'#4a5a6e'),(1,'#141c28')]))+E(0,-4,24,6,'#5a6a80')+E(0,-3.4,19,4.4,'#0a0c14')+E(-6,-4.6,6,1.2,'#8a9ab0'),'translate(40 324)')+g(S('M0 0L56 -26',s.lin([(0,'#8a5a30'),(1,'#e8b878')]),6)+P('M2 -5L-20 6C-24 10 -20 12 -16 10L4 4Z','#1a1410')+R(-1,-5,7,9,'#c9ced4',2,transform='rotate(-24)'),'translate(74 344)'))
s.add(g(E(2,16,22,5,'#1c0a06',opacity=.5)+P('M-17 -12H17C17 6 10 16 0 16C-10 16 -17 6 -17 -12Z',s.lin([(0,'#5a9a8a'),(.4,'#a8dcc8'),(1,'#2f6a5e')],0,0,1,0))+E(0,-12,17,4.6,'#d4f0e4')+E(0,-11.6,14,3.4,'#7a9a3c')+an('rise',S('M-4 -18q4 -5 0 -10M5 -18q4 -5 0 -10','#fff',2,opacity=.7)),'translate(318 316)'))
# the two words on washi paper
pap=s.lin([(0,'#fffdf2'),(1,'#ecdcb8')])
def paper(t,sub,x): return g(R(-46,-62,92,122,pap,3),filter=wash)+R(-46,-62,92,122,'none',3,stroke='#c9b080',stroke_width=1)+R(-50,-67,100,8,s.lin([(0,'#d9583c'),(1,'#7a1e18')]),4)+R(-50,56,100,8,s.lin([(0,'#d9583c'),(1,'#7a1e18')]),4)+S('M-34 -67L0 -88L34 -67','#d9583c',1.8)
W0=paper('','',0)+g(S('M-20 -34C-26 -28 -28 -24 -32 -22M-20 -22C-26 -14 -30 -10 -33 -8L-14 -12M-22 -8V20M-32 6L-34 16M-13 4L-10 14','#1c1410',5.4)+S('M10 -36C4 -24 -2 -18 -8 -14M10 -36C18 -24 26 -18 34 -14M2 -14H20M-4 -2H28M10 -2C6 8 2 14 -2 18L26 14M20 6L30 20','#1c1410',5.4),'translate(1 4) scale(.98)')
W1=paper('','',0)+g(S('M-23 -36L-20 -28M-40 -24H-4M-30 -24C-26 -4 -14 10 -2 18M-14 -24C-18 -4 -30 10 -42 18','#1c1410',5.2)+S('M24 -38L25 -31M6 -18V-28H42V-18M14 -14H34L24 -4V12C24 20 20 20 15 17M6 0H42','#1c1410',5.2),'translate(1 4) scale(.92)')
lb=lambda t:R(-43,72,86,23,'#fffaf0',11.5)+txt(0,88,'{{ %s }}'%t,13,'#3a1a4a','middle',800)
s.add(op('w0',g(mv('ta',W0+lb('t0'),.7,'cubic-bezier(.3,1.3,.5,1)')+mv('tb',W1+lb('t1'),.7,'cubic-bezier(.3,1.3,.5,1)'),'translate(187 150)'),.35))
# an old flip phone
ph=s.lin([(0,'#8a94a8'),(.12,'#f8fbff'),(.5,'#c4ccda'),(.9,'#e8edf6'),(1,'#6e788c')],0,0,1,0)
f=E(182,352,84,10,'#1c0a06',opacity=.6,filter=s.blur(4))+R(96,50,166,176,ph,20)+R(97.5,51.5,163,173,'none',19,stroke='#fff',stroke_width=1.4,opacity=.8)+R(108,66,142,146,'#141a2a',10)+R(114,72,130,134,s.lin([(0,'#eafccf'),(1,'#a8d88a')]),4)
f+=R(154,56,50,5,'#3a4458',2.5)+R(222,34,11,24,s.lin([(0,'#8a94a8'),(.4,'#f8fbff'),(1,'#6e788c')],0,0,1,0),4)+R(114,226,130,14,s.lin([(0,'#4a5468'),(.5,'#dfe5ef'),(1,'#4a5468')]),6)+P('M96 240H262L272 344C272 354 266 358 256 358H102C92 358 86 354 86 344Z',ph)
f+=E(179,258,24,12,'#5a6478')+E(179,257,23,11,s.lin([(0,'#fff'),(1,'#a8b2c4')]))+E(179,257,9,5,'#e0607a')+''.join(R(x-15+ (j*0),y,30,14,s.lin([(0,'#ffffff'),(1,'#b4bece')]),5,stroke='#7a869a',stroke_width=.8)+R(x-5,y+5,10,3,'#4a566a',1.5,opacity=.8) for j,y in enumerate((276,294,312,330)) for x in(124-j*1.5,179,234+j*1.5))+R(110,250,28,11,'#7ad08a',5)+R(220,250,28,11,'#ff7a6a',5)
f+=S('M96 214C84 226 78 240 74 256','#ff5ab0',2.4)+an('sway2' if 0 else 'sway',g(C(0,8,10,s.rad([(0,'#ffe89a'),(1,'#f0a02c')],.4,.35,.8))+C(-3.4,6.4,1.4,'#4a2410')+C(3.4,6.4,1.4,'#4a2410')+S('M-3 11Q0 13.6 3 11','#4a2410',1.4),'translate(74 254)'))
f+=''.join(S(f'M{114+k*130/12:.1f} 72V206','#5a8a4a',.4,opacity=.35) for k in range(1,12))
def pix(rows,cols):
    n=len(rows[0]); a=9.6; x0=179-n*a/2; y0=136-len(rows)*a/2+3; o=''
    for j,row in enumerate(rows):
        o+=an('popin',''.join(R(x0+i*a+.35,y0+j*a+.35,a-.7,a-.7,cols[ch],1) for i,ch in enumerate(row) if ch!='.'),j*.055)
    return o
heart=['....KKKK....','..KKYYYYKK..','.KYYYYYYYYK.','.KYYYYYYYYK.','KYYKYYYYKYYK','KYYKYYYYKYYK','KYYYYYYYYYYK','KYPKYYYYKPYK','.KYYKKKKYYK.','.KYYYYYYYYK.','..KKYYYYKK..','....KKKK....']
umb=['.....KK.....','...KKRRKK...','..KRRWWRRK..','.KRRWWRRRRK.','KRRWWRRRRRRK','KRRRRRRRRRRK','KKRKKKRKKRKK','.....KB.....','.B...KB...B.','.....KB.....','..B.KKB..B..','.....KK.....']
f+=iff('p1',pix(heart,{'K':'#24401c','Y':'#f7b91c','P':'#ff7a7a'}))+iff('p2',pix(umb,{'K':'#24401c','R':'#e2483c','W':'#ffb0a0','B':'#3a8ae0'}))
f+=P('M114 72H190L150 206H114Z','#fff',opacity=.13)
s.add(op('w1',f+R(132,14,96,23,'#fffaf0',11.5,opacity=.96)+txt(180,30,'{{ t2 }}',11.5,'#3a1a4a','middle',800),.35))
s.add(''.join(an('petal',g(P('M0 0C-5 -3 -5 -9 0 -11C5 -9 5 -3 0 0Z','#ffc4dc' if i%2 else '#ff9ac4'),f'translate({x} {y}) rotate({i*50}) scale({z})'),-i*.9) for i,(x,y,z) in enumerate(((60,60,.9),(120,40,.8),(200,30,1),(270,70,.9),(330,50,1.1),(350,130,.8),(160,120,.7),(300,150,.9)))))
s.add(S('M364 -6C330 6 318 26 292 30M340 6C334 22 340 34 330 44','#4a2418',5)+''.join(g(''.join(E(0,-4,3,4.4,c,transform=f'rotate({k*72})') for k in range(5))+C(0,0,1.8,'#ffe08a'),f'translate({x} {y}) scale({z})') for x,y,z,c in((292,30,1.2,'#ffb0d0'),(306,22,1.3,'#ffc8de'),(320,12,1.4,'#ff9ac4'),(330,44,1.2,'#ffb0d0'),(338,28,1.3,'#ffc8de'),(350,14,1.5,'#ffb0d0'),(300,36,1,'#ff9ac4'))),vig(s,'#140830',.5))
js="""return {t0:'resim',t1:'karakter',t2:'12 × 12 piksel',ta:v?'translateX(-56px)':'translateX(-98px)',tb:v?'translateX(40px)':'translateX(82px)',p1:v===2,p2:v===3,w0:v<2?1:0,w1:v>=2?1:0,say:''}"""
META=dict(slug='emoji-language',js=js,lo=0,hi=3,v0=2,body=s.out(),bg='#5a2f8a')
