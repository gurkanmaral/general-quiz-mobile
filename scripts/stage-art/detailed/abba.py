from lib import *
s=Scene('ab',3); r=s.r
s.add(R(0,0,W,H,s.rad([(0,'#a23fc4'),(.35,'#5a1f96'),(.75,'#260b56'),(1,'#120430')],.5,.34,.8)))
# curtain
cf=s.lin([(0,'#3a0d5e'),(.35,'#b02c8e'),(.55,'#e2559f'),(.8,'#7a1c78'),(1,'#2b0846')],0,0,1,0)
def fold(x,w,top,bot,sway): return P(f'M{x} {top}C{x+sway} {top+90} {x-sway} {bot-90} {x+sway*.6} {bot}H{x+w+sway*.6}C{x+w-sway} {bot-90} {x+w+sway} {top+90} {x+w} {top}Z',cf)
cur=''.join(fold(x,15,-4,282,3) for x in range(-10,62,13)); s.add(g(cur,filter=s.shadow(6,0,8,'#0a0220',.7)),g(cur,'translate(358 0) scale(-1 1)',filter=s.shadow(6,0,8,'#0a0220',.7)))
gold=s.lin([(0,'#fff6c9'),(.35,'#ffd35c'),(.7,'#d18a1e'),(1,'#7a4208')])
for x,y in [(26,190),(332,190)]: s.add(S(f'M{x-34} {y-4}Q{x} {y+12} {x+34} {y-4}','#d99a2c',6)+S(f'M{x-34} {y-6}Q{x} {y+10} {x+34} {y-6}','#ffe9a0',1.4)+P(f'M{x-3} {y+6}L{x-7} {y+34}H{x+7}L{x+3} {y+6}Z',gold))
val=''.join(P(f'M{x} -4H{x+52}C{x+50} 34 {x+30} 40 {x+26} 40C{x+20} 40 {x+2} 34 {x} -4Z',s.lin([(0,'#4a1070'),(.7,'#c2388f'),(1,'#7a1c78')]))+S(f'M{x+1} 6C{x+4} 32 {x+20} 39 {x+26} 39C{x+34} 39 {x+48} 32 {x+51} 6','#ffd35c',3,stroke_dasharray='1.5 3') for x in range(-4,360,51)); s.add(g(val,filter=s.shadow(0,5,5,'#0a0220',.6)))
# floor
s.add(P('M-10 282H368V380H-10Z',s.lin([(0,'#7a2fb0'),(.4,'#3a1270'),(1,'#1a0638')])))
q=random.Random(5)
for i in range(6):
    y0=282+[0,8,20,36,58,86][i]; y1=282+[8,20,36,58,86,120][i]
    for j in range(-9,10):
        f=lambda k,y:179+k*(17+(y-282)*.42); a=q.random(); c=q.choice(['#ff7ad0','#ffd35c','#8f6bff','#59d6ff'])
        s.add(P(f'M{f1(f(j,y0))} {y0}H{f1(f(j+1,y0))}L{f1(f(j+1,y1))} {y1}H{f1(f(j,y1))}Z',c,opacity=round(.06+a*a*.5,2),stroke='#1a0638',stroke_width=.8))
s.add(E(179,300,190,26,'#ffb8f0',opacity=.35,filter=s.blur(12)))
# beams
bm=lambda c:s.lin([(0,c,.62),(1,c,0)])
for x,a,c,d in [(60,22,'#ff9ae0',0),(130,8,'#ffe58a',-1.1),(228,-8,'#8fe4ff',-2),(298,-22,'#c9a0ff',-.6)]: s.add(g(an('beam',P('M-5 0H5L52 270H-52Z',bm(c)),d,'0px 0px'),f'translate({x} 24) rotate({a})')+g(R(-9,-12,18,20,'#1b0b30',4)+E(0,8,8,3.4,'#fffbe0'),f'translate({x} 24) rotate({a})'))
# mirror ball
bc=s.clip(C(0,0,25,'#fff')); ball=C(0,0,25,'#5a4a86')
for i in range(-6,7):
    ph=i/6.6*pi/2; w=25*math.cos(ph); y=25*math.sin(ph); n=max(3,int(w/2.1))
    for j in range(-n,n):
        x0=w*math.sin(j/n*pi/2); x1=w*math.sin((j+1)/n*pi/2); lx=(x0+9)/25; ly=(y+9)/25; l=max(0,1-(lx*lx+ly*ly)*.8)+q.uniform(-.25,.4); l=max(0,min(1,l)); c=[lerp(70,255,l),lerp(50,250,l),lerp(130,255,l)]
        if q.random()<.12: c=q.choice([[255,190,235],[255,232,150],[160,230,255]])
        ball+=R(x0,y-1.7,max(.4,x1-x0-.4),3.3,'#%02x%02x%02x'%tuple(int(v) for v in c))
s.add(S('M179 -4V54','#d9c9ff',1.4),an('glow2',C(179,80,58,s.rad([(0,'#fff',.55),(1,'#e0b0ff',0)]))),g(g(ball,clip_path=bc)+C(0,0,25,s.rad([(0,'#fff',.35),(.5,'#2a1050',0),(1,'#12042e',.65)],.35,.3,.75)),'translate(179 80)'))
for x,y,z,d in [(168,68,9,0),(193,88,6,-.7),(184,62,5,-1.2)]: s.add(an('twinkle',star(x,y,z),d))
for i in range(26): x,y=q.uniform(10,348),q.uniform(50,270); z=E(x,y,q.uniform(2,5),q.uniform(1.5,3),q.choice(['#fff','#ffd9f4','#fff0b0']),opacity=round(q.uniform(.15,.45),2)); s.add(z)
# letters
A='M-29 34L-9 -34H9L29 34H12.5L9 20H-9L-12.5 34ZM-5.4 7H5.4L0 -15Z'; B='M-23 -34H6C23 -34 25 -11 13 -2C30 4 27 34 7 34H-23ZM-8 -21V-8H3C11 -8 11 -21 3 -21ZM-8 5V21H4C14 21 14 5 4 5Z'
def letter(d,lit):
    f=dict(fill_rule='evenodd')
    if lit: return ''.join(g(P(d,'#7a3c06' if i>2 else '#b8741a',**f),f'translate({i*.9} {i*.9})') for i in range(7,0,-1))+P(d,gold,**f)+P(d,'none',stroke='#fff8dc',stroke_width=1.2,**f)+g(P(d,'none',stroke='#fffbe6',stroke_width=2.7,stroke_linecap='round',stroke_dasharray='0 6.4',**f),'scale(.93 .955)')
    return ''.join(g(P(d,'#170530',**f),f'translate({i*.9} {i*.9})') for i in range(7,0,-1))+P(d,s.lin([(0,'#5a3a90'),(1,'#321560')]),**f)+P(d,'none',stroke='#8a6ac0',stroke_width=1,**f)+g(P(d,'none',stroke='#1d0a3c',stroke_width=2.6,stroke_linecap='round',stroke_dasharray='0 6.4',**f),'scale(.93 .955)')
gb=s.blur(9); X=[50,136,222,308]
for i,x in enumerate(X):
    d=A if i in(0,3) else B; L=op(f'd{i}',letter(d,False),.25)+op(f'l{i}',an('glow3',P(d.split('Z')[0]+'Z','#ffb43c',opacity=.85,filter=gb))+letter(d,True),.25)
    s.add(g(mv('flip',L,.7) if i==1 else L,f'translate({x} 146)'))
# singers
sk=s.lin([(0,'#ffdcbf'),(1,'#e8a27c')]); sat=s.lin([(0,'#ffffff'),(.4,'#e8ecff'),(.7,'#b9bfea'),(1,'#8f8fce')],0,0,1,1); sat2=s.lin([(0,'#fff6fb'),(.5,'#ffc9e6'),(1,'#c46aa8')],0,0,1,1); blu=s.lin([(0,'#bfe8ff'),(.5,'#5aa0ea'),(1,'#2a4aa8')],0,0,1,1); gol=s.lin([(0,'#fff6c9'),(.5,'#f2c14a'),(1,'#a86414')],0,0,1,1)
def singer(kind,seed):
    q=random.Random(seed); fb=[sat,blu,gol,sat2][kind]; o=E(0,112,30,5,'#0a0220',opacity=.55)
    hair=[('#ffe9a0','#d9a63c'),('#b5763c','#6e3f18'),('#8a5428','#4a2810'),('#c9562c','#74260e')][kind]; hg=s.lin([(0,hair[0]),(1,hair[1])])
    # hair behind
    if kind==0: o+=P('M-15 -8C-19 -28 19 -28 15 -8C17 6 21 18 17 28C8 24 -8 24 -17 28C-21 18 -17 6 -15 -8Z',hg)
    if kind==3: o+=''.join(C(x,y,z,hg) for x,y,z in [(-13,-10,9),(13,-10,9),(-15,2,8),(15,2,8),(0,-18,11),(-11,11,7),(11,11,7)])
    # flared legs, boots
    o+=P('M-11 56C-12 74 -18 92 -21 108H-3C-3 92 -1 78 0 68C1 78 3 92 3 108H21C18 92 12 74 11 56Z',fb)+S('M-8 62C-9 80 -12 94 -14 106M8 62C9 80 12 94 14 106','#fff',1,opacity=.6)+P('M-22 106H-3V112H-24ZM3 106H22L24 112H3Z','#fff')+P('M-24 111H-3V115H-24ZM3 111H24V115H3Z',gol)
    # torso, belt
    o+=P('M-13 18C-6 13 6 13 13 18C18 24 14 38 11 46C12 52 13 56 13 60H-13C-13 56 -12 52 -11 46C-14 38 -18 24 -13 18Z',fb)+P('M-6 15L0 34L6 15Z',sk)+S('M-7 15L0 35L7 15',gol,1.6)+R(-12.5,46,25,5,gol,1.5)+star(0,48.5,5,'#fff')
    # arms
    mic=lambda x,y,a:g(R(-1.6,0,3.2,13,'#2a2433',1.4)+C(0,-2,3.6,s.rad([(0,'#fff'),(1,'#7a7a92')],.35,.3,.8)),f'translate({x} {y}) rotate({a})')
    if kind in(0,3): o+=S('M-13 21C-22 26 -25 36 -21 44',fb,8)+C(-21,46,3.6,sk)+an('sway',S('M13 21C22 18 26 6 27 -6',fb,8)+C(27.5,-10,3.8,sk)+S('M27 -12L25 -19M28.5 -12L29.5 -20',sk.replace('url','url'),2.2),-seed*.3,'13px 22px')
    if kind==1: # star guitar
        st='M'+'L'.join(f'{f1((15 if i%2==0 else 7)*math.sin(i*pi/5)-5)} {f1(-(15 if i%2==0 else 7)*math.cos(i*pi/5)+45)}' for i in range(10))+'Z'
        o+=S('M-13 21C-21 28 -21 36 -12 42',fb,8)+g(P(st,s.lin([(0,'#ffffff'),(.5,'#cfd6f2'),(1,'#7f86bd')]),stroke='#fff',stroke_width=1.4,stroke_linejoin='round')+C(-5,45,3,'#4a4a78')+P('M2 40L33 24L34.5 27L4 45Z','#6e3f18')+R(32,19,8,7,'#f2c14a',1.5)+S('M-7 47L36 24','#fff',.6),'')+C(-9,43,3.6,sk)+S('M13 21C22 24 26 28 24 31',fb,8)+C(22,31,3.6,sk)
    # neck, head
    o+=R(-3.6,6,7.2,10,sk,3)+P('M-10.5 -6C-10.5 -18 10.5 -18 10.5 -6C10.5 4 5 10.5 0 10.5C-5 10.5 -10.5 4 -10.5 -6Z',sk)+E(-5.4,2,2.6,1.6,'#f28a80',opacity=.5)+E(5.4,2,2.6,1.6,'#f28a80',opacity=.5)
    for x in(-4,4): o+=E(x,-3.4,1.9,2.1,'#fff')+C(x,-3.2,1.2,'#2a3a6a' if kind!=2 else '#3a2412')+C(x-.4,-3.7,.4,'#fff')+S(f'M{x-2.4} -5.2Q{x} -7 {x+2.4} -5.2','#3a2010',.9)+S(f'M{x-2.4} -8Q{x} -9.4 {x+2.4} -8',hair[1],1)
    o+=S('M-.6 -1.4Q1.4 1 -.4 1.4','#c97c5a',.9)
    if kind==2: o+=P('M-10.5 -3C-11 8 -5 14 0 14C5 14 11 8 10.5 -3C8 2 5 2.4 0 2.4C-5 2.4 -8 2 -10.5 -3Z',hg)
    o+=P('M-4 4.4C-2 3.6 2 3.6 4 4.4C3 8.4 -3 8.4 -4 4.4Z','#7a1c2c')+P('M-3.2 4.5H3.2L2.6 5.6H-2.6Z','#fff')
    # hair front
    if kind==0: o+=P('M-12 0C-16 -24 16 -24 12 0C11 -8 7 -13 -1 -14C-7 -12 -11 -8 -12 0Z',hg)+S('M-13 -2C-15 8 -16 16 -14 24M13 -2C15 8 16 16 14 24','#fff6d0',1.2,opacity=.7)
    if kind==1: o+=P('M-12.5 5C-17 -22 17 -23 12.5 5C11 0 11 -5 9 -9C3 -7 -4 -7 -9 -9C-11 -5 -11 0 -12.5 5Z',hg)+S('M-6 -16C-2 -18 4 -18 7 -15','#e2a868',1.4,opacity=.8)
    if kind==2: o+=P('M-12.5 4C-17 -23 17 -23 12.5 4C11 -4 9 -8 5 -11C-1 -8 -7 -8 -10 -6C-11 -3 -11 0 -12.5 4Z',hg)+S('M-7 -15C-2 -18 5 -17 8 -13','#c08a50',1.4,opacity=.8)
    if kind==3: o+=''.join(C(x,y,z,hg) for x,y,z in [(-9,-13,5.4),(-3,-16,5.8),(4,-16,5.8),(10,-12,5.2),(-12,-6,4),(12,-6,4)])+S('M-8 -17C-3 -21 4 -21 8 -17','#ff9a68',1.2,opacity=.7)
    if kind in(0,3): o+=S('M-21 44C-14 38 -9 24 -6 16','#0000',1)
    if kind==2: o+=S('M-13 21C-22 26 -23 38 -15 48M13 21C22 26 23 38 15 48',fb,8)+g(P('M-30 52H30L34 62H-34Z','#1c1430')+P('M-28 53H28L30 58H-30Z','#fff')+''.join(R(x,53,2.4,3.2,'#1c1430') for x in range(-25,26,5) if x%15)+S('M-22 62L22 104M22 62L-22 104','#4a3a6a',3),'')+C(-14,51,3.6,sk)+C(14,51,3.6,sk)
    for _ in range(26): x,y=q.uniform(-13,13),q.uniform(20,104); x=x if y<56 else x*1.2; o+=C(x,y,q.uniform(.5,1),'#fff',opacity=round(q.uniform(.5,1),2)) if kind!=2 or y<48 else ''
    if kind in(1,): o+=mic(-1,14,0).replace('rotate(0)','rotate(0) scale(0)')
    return o
sil=lambda: P('M-11 -8C-13 -24 13 -24 11 -8C12 2 8 8 5 11C16 14 20 26 18 44L12 50C13 70 18 92 21 110H3L0 70L-3 110H-21C-18 92 -13 70 -12 50L-18 44C-20 26 -16 14 -5 11C-8 8 -12 2 -11 -8Z','#1a0638',opacity=.75)
rb=s.blur(3)
for i,x in enumerate(X):
    k=i; z=1.02
    s.add(g(op(f'd{i}',sil(),.25)+op(f'l{i}',E(0,112,40,9,'#ffe9a0',opacity=.75,filter=rb)+an('sing',singer(k,i+2),-i*.35),.3),f'translate({x} 222) scale({z})'))
    s.add(op(f'l{i}',P(f'M{x-11} 60H{x+11}L{x+42} 338H{x-42}Z',s.lin([(0,'#fff6d0',0),(.3,'#fff6d0',.3),(1,'#fff6d0',.05)])),.3))
# confetti on the last step
conf=''.join(an('conf',g(R(-2.4,-1.4,4.8,2.8,q.choice(['#ffd35c','#ff7ad0','#59d6ff','#fff','#b08bff'])),f'translate({q.randint(8,350)} {q.randint(40,150)}) rotate({q.randint(0,180)})'),-q.uniform(0,3)) for _ in range(22)); s.add(iff('cf',conf))
# crowd
cr=''
for i in range(15):
    x=i*27-12+q.uniform(-5,5); y=360+q.uniform(-4,5); up=q.random()<.6; o=C(x,y,9.5,'#12042a')+P(f'M{f1(x-16)} 384C{f1(x-16)} {f1(y+10)} {f1(x+16)} {f1(y+10)} {f1(x+16)} 384Z','#12042a')+S(f'M{f1(x-8)} {f1(y-4)}A9 9 0 0 1 {f1(x+7)} {f1(y-6)}','#c86ad0',1.3,opacity=.7)
    if up: o+=S(f'M{f1(x+12)} {f1(y+14)}L{f1(x+15)} {f1(y-20)}','#12042a',6)+C(x+15,y-22,3.6,'#12042a')
    cr+=an('crowd',o,-q.uniform(0,1.2)) if i%2 else o
s.add(cr,vig(s,'#0a0220',.55))
js="""const S=["A: Agnetha Fältskog.","B: Björn Ulvaeus.","İkinci B: Benny Andersson.","Son A: Anni-Frid Lyngstad. Tamamlandı!","Logoda ilk B ters döndü. 1976'dan beri böyle."];const o={say:S[v],flip:v===4?'scaleX(-1)':'scaleX(1)',cf:v===4};for(let i=0;i<4;i++){o['l'+i]=v>=i?1:0;o['d'+i]=v>=i?0:1}return o;"""
META=dict(slug='abba-name',js=js,lo=0,hi=4,v0=0,body=s.out(),bg='#260b56')
