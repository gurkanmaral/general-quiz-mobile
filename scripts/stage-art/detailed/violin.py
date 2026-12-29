from lib import *
s=Scene('vi',5); r=s.r
# --- workshop
wall=s.lin([(0,'#3a2016'),(.6,'#5a3322'),(1,'#2b160f')]); s.add(R(0,0,W,H,wall))
for x in range(0,360,40):
    s.add(R(x,0,39,318,r.choice(['#4a2a1c','#50301f','#462718']),opacity=.7),S(f'M{x} 0V318','#1f0f09',1.4))
    for _ in range(4): y=r.uniform(0,300); a=x+r.uniform(5,30); s.add(S(f'M{f1(a)} {f1(y)}c2 14 -3 26 1 {f1(r.uniform(30,60))}','#6e432b',.7,opacity=.5))
# window
wg=s.lin([(0,'#fff3c4'),(.5,'#ffd58a'),(1,'#f0a35e')]); fr='#2a140c'
win=R(-6,24,92,132,fr,4)+R(0,30,80,120,wg)+P('M0 118C16 108 26 114 40 108C54 102 66 110 80 104V150H0Z','#c98a5a')+P('M8 112V92L14 86L20 92V110ZM52 106V80H60V104ZM52 80L56 70L60 80Z','#a86a48')+S('M40 30V150M0 70H80M0 110H80',fr,4)+S('M41.6 30V150M0 71.6H80M0 111.6H80','#8a5636',1)+R(-10,152,102,8,'#6e4028',2)+R(-10,152,102,2.4,'#b87a4c',1)
s.add(win)
bm=s.lin([(0,'#ffe2a0',.5),(1,'#ffe2a0',0)],0,40,330,300,True)
# shelf with varnish bottles
sh=R(258,92,104,7,'#7a4a2c',1)+R(258,92,104,2,'#c08a58',1)+R(258,99,104,5,'#1c0d08',opacity=.45)
for x,h,w,c,c2 in [(266,30,14,'#d9822a','#7a3208'),(285,22,17,'#a8321c','#4e0f08'),(307,34,11,'#e6b23c','#8a5a10'),(323,25,16,'#6a8a4a','#26401c'),(343,30,12,'#c9602c','#5e1f08')]:
    gg=s.lin([(0,c2),(.3,c),(.55,c),(1,c2)],0,0,1,0); sh+=P(f'M{x} 92V{92-h+6}Q{x} {92-h} {f1(x+w/2-2.6)} {92-h-2}V{92-h-7}H{f1(x+w/2+2.6)}V{92-h-2}Q{x+w} {92-h} {x+w} {92-h+6}V92Z',gg)+R(x+w/2-3,92-h-11,6,5,'#d9b98a',1)+S(f'M{f1(x+w*.27)} {92-h+7}V86','#fff',1.3,opacity=.65)
s.add(sh)
# violin geometry: y 0 top of body, 200 end
half=[(0,0),('C',9,0,14,1.5,21,3),('C',40,6.5,49,24,48,42),('C',47.5,54,43.5,60,44,66),('C',44,69,46,71,48.6,72.4),('C',41,75,33,83,32,96),('C',31.4,108,40,117,53.4,120.6),('C',50,123,51,126,54,132),('C',60.5,144,61.5,152,60,163),('C',57,188,33,200,0,200)]
def outline(k=1.0,cy=102):
    q=lambda x,y,sg:(f1(sg*x*k),f1(cy+(y-cy)*k)); d='M%s %s'%q(0,0,1)
    for c in half[1:]: d+='C'+' '.join('%s %s'%q(c[i],c[i+1],1) for i in (1,3,5))
    pts=[(0,0)]+[(c[5],c[6]) for c in half[1:]]
    for i in range(len(half)-1,0,-1): c=half[i]; e=pts[i-1]; d+='C%s %s %s %s %s %s'%(q(c[3],c[4],-1)+q(c[1],c[2],-1)+q(e[0],e[1],-1))
    return d+'Z'
bc=s.clip(P(outline(),'#fff'))
def hang(x,y,z,c1,c2,op_=1):
    gg=s.lin([(0,c1),(1,c2)],0,0,1,1); return g(S('M0 -128V-150','#1c0d08',1)+P(outline(),gg)+S('M-21 82C-28 92 -20 108 -27 118M21 82C28 92 20 108 27 118','#2a140c',3)+R(-4,-110,8,112,'#2a140c')+E(0,-118,8,11,c2)+S('M-40 30C-38 14 -24 8 -10 7','#fff',2,opacity=.35),f'translate({x} {y}) scale({z})',opacity=op_)
s.add(R(96,14,150,4,'#2a140c',2),hang(118,66,.36,'#e8c48a','#a8743c'),hang(232,64,.34,'#c9803c','#6e2f12'))
s.add(P('M0 30L80 30L370 330V390H190L0 150Z',bm))
# bench
be=s.lin([(0,'#a8683c'),(.12,'#7e4a28'),(1,'#3a1d10')]); s.add(R(0,318,W,80,be),R(0,318,W,2.4,'#dba06a'))
for _ in range(26): y=r.uniform(324,388); x=r.uniform(-20,330); s.add(S(f'M{f1(x)} {f1(y)}q{f1(r.uniform(10,30))} {f1(r.uniform(-2,2))} {f1(r.uniform(30,80))} 0','#4f2a16',.8,opacity=.7))
def curl(x,y,z,a): return g(P('M0 0C-2 -12 14 -14 14 -4C14 3 4 3 5 -3C6 -7 10 -6 9 -3C12 -8 2 -10 2 -2C3 6 18 7 19 -4C20 -20 -8 -18 -6 2Z','#f0cf98')+S('M-5 0C-6 -16 18 -17 18 -4','#fff2d2',1),f'translate({x} {y}) rotate({a}) scale({z})')
for a in [(24,352,1,0),(62,372,.8,40),(300,350,.9,-20),(330,374,1.1,15),(268,378,.7,60),(96,356,.6,-30),(14,382,.8,80)]: s.add(curl(*a))
# candle
fg=s.rad([(0,'#fff2b0',.75),(.3,'#ffb24a',.32),(1,'#ffb24a',0)]); wx=s.lin([(0,'#cdb58a'),(.4,'#fff6df'),(1,'#a88c5e')],0,0,1,0)
s.add(g(an('glow2',C(0,-46,66,fg))+E(0,2,20,5,'#8a5a1c')+E(0,0,20,5,'#e6b64c')+R(-7,-32,14,32,wx,2)+P('M-7 -30C-9 -20 -5 -18 -6 -8C-3 -12 -4 -24 -3 -31Z','#fffbef')+E(0,-32,7,2.4,'#fff3cf')+S('M0 -32V-37','#2a140c',1.4)+an('flame',P('M0 -60C7 -48 8 -42 0 -35C-8 -42 -6 -48 0 -60Z','#ff9a2c')+P('M0 -52C4 -45 4 -40 0 -36C-4 -40 -4 -45 0 -52Z','#fff6c0')),'translate(326 336)'))
# chisel
st=s.lin([(0,'#f2f6fb'),(.5,'#9fb0c2'),(1,'#5a6b7e')]); hd=s.lin([(0,'#e2a45e'),(1,'#7a3f1c')])
s.add(g(R(0,-3,40,6,st,1)+P('M40 -3L50 -1V3H40Z',st)+R(-34,-5,35,10,hd,5)+R(-3,-5,5,10,'#d9a13c',1),'translate(66 345) rotate(-8)'))
# sound rings behind the violin
rings=''.join(g(an('ringo',C(0,0,70,'none',stroke='#ffd98a',stroke_width=1.6),-i*.6),'translate(178 226)') for i in range(4)); s.add(op('pl',rings))
s.add(E(182,346,92,11,'#160a05',opacity=.5))
# --- front
va=s.rad([(0,'#ffb347'),(.4,'#ee8426'),(.75,'#bf4d12'),(1,'#6e2208')],.42,.52,.62); side='#3a1206'
edge=lambda: g(P(outline(1.045),side),'translate(2.6 2.4)')+P(outline(1.03),'#7a2a0c')+P(outline(1.03),'none',stroke='#f0a35a',stroke_width=.8,opacity=.7)
def grain(col,n,wob,op_): 
    q=random.Random(3); o=''
    for i in range(n):
        x=-60+120*i/(n-1)+q.uniform(-.5,.5); o+=f'M{f1(x)} -2C{f1(x+q.uniform(-wob,wob))} 60 {f1(x+q.uniform(-wob,wob))} 130 {f1(x+q.uniform(-1,1))} 202'
    return S(o,col,.55,opacity=op_)
shade=s.lin([(0,'#2a0a02',.5),(.16,'#2a0a02',0),(.8,'#2a0a02',0),(1,'#2a0a02',.6)],0,0,1,0); belly=s.rad([(0,'#fff0b8',.5),(1,'#fff0b8',0)]); gl=s.lin([(0,'#fff',0),(.5,'#fff',.42),(1,'#fff',0)],0,0,1,0)
gleam=an('shim',P('M-2 -10H26L-4 214H-32Z',gl))
purf=P(outline(.93),'none',stroke='#2a0f06',stroke_width=1.5)+P(outline(.93),'none',stroke='#f3cf95',stroke_width=.5)
F='M17.6 84.5C18 78 26 78 26.4 85C26.8 94 19 104 21 114C22 121 30 121 30.6 114.5'
fh=lambda: P('M15 86.5a4 4 0 1 1 8 0a4 4 0 1 1 -8 0Z','#180603')+S(F,'#180603',3.6)+P('M26.6 113a4.4 4.4 0 1 1 8.8 0a4.4 4.4 0 1 1 -8.8 0Z','#180603')+S('M19.4 99.5l6 1.4','#180603',1.4)+S('M18.6 82.5C20 79 25 79 26.8 83','#ffcf90',.9,opacity=.8)
eb=s.lin([(0,'#0e0a0c'),(.3,'#54464a'),(.5,'#2a2024'),(1,'#080506')],0,0,1,0); mp=s.lin([(0,'#7a2a0c'),(.35,'#e08a3c'),(1,'#5e1c08')],0,0,1,0)
def neck(front):
    o=P('M-9.5 4C-8 -20 -6.4 -80 -6 -106H6C6.4 -80 8 -20 9.5 4Z',mp)
    if front: o+=P('M-10.6 62L-6 -104H6L10.6 62C6 66 -6 66 -10.6 62Z',eb)+S('M-4 -98L-7.4 58','#fff',.8,opacity=.35)+R(-6.4,-108,12.8,4,'#f3e6cc',1)
    # peg box and scroll
    o+=P('M-6.6 -108C-9 -124 -8.6 -140 -7 -150H7C8.6 -140 9 -124 6.6 -108Z',mp)
    if front: o+=P('M-3.6 -111C-4.6 -124 -4.4 -138 -3.6 -146H3.6C4.4 -138 4.6 -124 3.6 -111Z','#220a04')
    else: o+=S('M0 -108V-148','#4e1606',1.4)+S('M-3.4 -110C-4 -126 -4 -138 -3 -148M3.4 -110C4 -126 4 -138 3 -148','#f0a35a',.7,opacity=.7)
    o+=P('M-8 -148C-16 -150 -17 -166 -8 -170C-4 -176 4 -176 8 -170C17 -166 16 -150 8 -148Z',mp)+''.join(g(C(0,0,5.6,'#6e2208')+S('M4.4 0C4.4 -5.4 -4.6 -5 -4.4 .4C-4.2 4.4 2 4 1.9 .4C1.7 -1.8 -1 -1.6 -.8 .2','#ffc07a',1.1),f'translate({x} -159) scale({z} 1)') for x,z in [(-10,1),(10,-1)])+S('M-4 -171C-2 -164 -2 -156 -3 -150M4 -171C2 -164 2 -156 3 -150','#4e1606',1)
    pg=s.lin([(0,'#6a5558'),(.5,'#1c1214'),(1,'#080405')])
    for i,(x,y) in enumerate([(-1,-116),(1,-122),(-1,-132),(1,-139)]): o+=g(R(5,-1.7,9,3.4,pg)+E(19.5,0,7,4.6,pg)+E(18,-1.6,3,1,'#fff',opacity=.5)+C(27,0,1.4,'#e6c98a'),f'translate(0 {y}) scale({x} 1)')
    return o
sil=['#f7f2e4','#e9eef5','#d9e0ea','#ffe9a0']
strs=''.join(g(an(f'{{{{ {("sa","sb")[i%2]} }}}}',S(f'M{f1(x0)} -146L{f1(x0*1.02)} -106L{f1(x1)} 117L{f1(x1*.86)} 142',sil[i],w_)),'') for i,(x0,x1,w_) in enumerate([(-3.6,-7.6,1.25),(-1.2,-2.6,1.05),(1.2,2.6,.9),(3.6,7.6,.7)]))
bri=s.lin([(0,'#fbe3b0'),(1,'#c08a48')]); bridge=E(2,122,18,3,'#2a0a02',opacity=.45)+P('M-15 121C-15 116 -11 116 -10.6 112C-12 108 -11 104 -7 103C-3 101.4 3 101.4 7 103C11 104 12 108 10.6 112C11 116 15 116 15 121H8.6C8 116 5 114.6 0 114.6C-5 114.6 -8 116 -8.6 121Z',bri)+C(-6,109.4,1.9,'#8a4a1c')+C(6,109.4,1.9,'#8a4a1c')+P('M0 106.4L2.2 109.6L0 112L-2.2 109.6Z','#8a4a1c')
bridge=g(bridge,'translate(0 13) scale(1 1)')
tail=P('M-9.6 141C-6 138.6 6 138.6 9.6 141L5.8 194C4 198 -4 198 -5.8 194Z',eb)+S('M-6 144L-3.6 190','#fff',1,opacity=.4)+S('M-8.6 146.5C-4 144.6 4 144.6 8.6 146.5','#e6c98a',1.2)+''.join(C(x,150.5,1.3,'#0a0506')+R(x-.9,152,1.8,5,'#d9b45a',.8)+C(x,158,1.7,'#ffe9a0') for x in (-6,-2.1,2.1,6))+S('M0 196V203','#1c1214',2.4)+C(0,204,3,'#1c1214')
chin=P('M-46 186C-54 170 -48 156 -34 156C-20 156 -14 166 -12 178C-11 190 -14 197 -22 199C-32 200 -41 195 -46 186Z',s.rad([(0,'#5e4e52'),(.6,'#1e1518'),(1,'#080506')],.4,.3,.8))+S('M-44 172C-42 163 -36 160 -29 160','#fff',1.6,opacity=.45)
front=edge()+P(outline(),va)+g(grain('#7a2a08',48,1.2,.5)+grain('#ffd08a',20,2,.35)+E(-6,62,34,44,belly)+E(-6,152,42,40,belly)+R(-64,-4,128,210,shade)+gleam,clip_path=bc)+purf+fh()+g(fh(),'scale(-1 1)')+S('M-42 38C-41 20 -30 10 -16 8M-53 152C-56 140 -51 134 -47 128','#ffe2b0',2.6,opacity=.75)+neck(True)+chin+tail+strs+bridge
# --- back: flamed maple
vb=s.rad([(0,'#f59a3c'),(.45,'#d2661c'),(.8,'#9c370c'),(1,'#561805')],.46,.5,.62)
def flames(seed,col,o_):
    q=random.Random(seed); o=''
    for i in range(46):
        y=-6+i*4.7+q.uniform(-.8,.8)
        for sg in (-1,1):
            w=q.uniform(1,2.5); d=q.uniform(5,9); p=[(0,y+d),(16,y+d*.55+q.uniform(-1.6,1.6)),(34,y+d*.2+q.uniform(-1.8,1.8)),(64,y-3)]
            top='C'.join(['']); a=f'M0 {f1(p[0][1]-w)}C{f1(sg*14)} {f1(p[1][1]-w)} {f1(sg*30)} {f1(p[2][1]-w*1.3)} {f1(sg*64)} {f1(p[3][1])}C{f1(sg*32)} {f1(p[2][1]+w)} {f1(sg*15)} {f1(p[1][1]+w*1.2)} 0 {f1(p[0][1]+w)}Z'; o+=a
    return P(o,col,opacity=o_)
back=edge()+P(outline(),vb)+g(flames(2,'#ffc46a',.5)+flames(5,'#5e1c06',.3)+an('shim',flames(9,'#ffe2a0',.55))+grain('#5e1c06',30,1.4,.3)+S('M0 -2V204','#3a1004',1.6)+S('M1.2 -2V204','#ffb866',.5)+E(-8,58,30,40,belly,opacity=.7)+E(-8,152,38,38,belly,opacity=.7)+R(-64,-4,128,210,shade)+gleam,clip_path=bc)+purf+P('M-9 3C-9 10 -5 13 0 13C5 13 9 10 9 3Z',mp)+neck(False)+S('M-42 38C-41 20 -30 10 -16 8M-53 152C-56 140 -51 134 -47 128','#ffe2b0',2.6,opacity=.75)
body=op('fo',mv('fs',front,.38,'ease-in-out'),.12)+op('bo',mv('bs',back,.38,'ease-in-out'),.12)
s.add(g(f'<g class="{{{{ sw }}}}">{body}</g>','translate(170 168) rotate(9) scale(.93)'))
# --- bow
stick=s.lin([(0,'#e08a3c'),(.5,'#8a3a12'),(1,'#3a1206')]); hair=s.lin([(0,'#fffdf4'),(1,'#d9cfb4')])
bow=E(0,20,150,3.4,'#1c0a04',opacity=.28)+P('M-162 -3.4C-60 4 60 4 158 -6L159 -3C60 7.6 -60 7.6 -162 .4Z',stick)+P('M150 -6.4L166 -9L170 -2L160 12L155 11L157 -1Z',stick)+P('M156.6 9.4L159.6 11.4L-126 11.6V7.8Z',hair)+S('M-126 9H156M-126 10.4H157','#b5a888',.35)+P('M-150 1H-122L-124 13C-132 15 -146 14 -150 11Z',s.lin([(0,'#4a3a3e'),(1,'#0c0709')]))+C(-137,7,3.4,'#f3f6fb')+C(-137.6,6.2,1.2,'#bfe0ff')+R(-172,-4.4,11,6.4,'#d9b45a',2)+R(-118,1.4,16,4.4,'#d9dfe8',1)+''.join(S(f'M{x} 1.6v4','#8a94a4',.6) for x in range(-116,-103,2))
hand=''
s.add(op('pl',g(an('bow2',bow,0),'translate(157 258) rotate(-16)').replace('class="bow2"','class="{{ bw }}"')+''.join(g(an('rosin',C(0,0,r.uniform(.5,1.1),'#fff6dc'),-i*.11),f'translate({f1(150+r.uniform(-12,22))} {f1(262+r.uniform(-4,4))})') for i in range(8))))
nt=lambda c,z: g(P('M-7 0C-7 -5 1 -7 4 -4V-28L24 -33V-9C24 -3 14 0 12 -4C11 -9 18 -12 21 -10V-25L7 -21.5V-1C7 5 -7 6 -7 0Z',c),f'scale({z})')
s.add(op('pl',''.join(g(an('note2',nt(c,z),-i*.55),f'translate({x} {y})') for i,(x,y,c,z) in enumerate([(58,214,'#ffe07a',.8),(276,170,'#ffb974',.9),(300,240,'#fff3cf',.65),(84,132,'#fff3cf',.6),(250,104,'#ffe07a',.7),(36,288,'#ffb974',.7)]))))
# dust in the light
s.add(''.join(an('mote',C(r.uniform(60,330),r.uniform(80,320),r.uniform(.5,1.5),'#ffe9b0',opacity=round(r.uniform(.4,.95),2)),-r.uniform(0,7)) for _ in range(18)))
lab=lambda h,x,y,t,d: op(h,S(d,'#ffe9b0',1.4)+C(*map(float,d.split('L')[-1].split()),2.6,'#ffe9b0')+R(x-38,y-15,76,24,'#fff3cf',12)+txt(x,y+1.6,t,13,'#3a1a0c','middle',800))
s.add(lab('l0',300,196,'{{ w0 }}','M264 196L188 216'),lab('l1',300,196,'{{ w1 }}','M264 196L188 216'))
s.add(R(0,0,W,H,s.rad([(0,'#120603',0),(.62,'#120603',0),(1,'#120603',.62)],.5,.48,.74)))
js="""const S=["Önü ladin: hafif ve esnek, sesi o büyütür. Çoğu yüksek dağ ormanlarından.","Arkası akçaağaç. Alev gibi çizgiler boya değil, ağacın kendi deseni.","Yaklaşık 500 kemanı bugüne ulaştı. Bazıları hâlâ konserde."];const b=v===1,p=v===2;return {say:S[v],w0:'Ladin',w1:'Akçaağaç',fo:b?0:1,bo:b?1:0,fs:b?'scaleX(0.02)':'scaleX(1)',bs:b?'scaleX(1)':'scaleX(0.02)',pl:p?1:0,l0:v===0?1:0,l1:b?1:0,sa:p?'st1':'still',sb:p?'st2':'still',bw:p?'bow2':'still',sw:p?'sway2':'still'};"""
META=dict(slug='stradivari-instrument',label='Cremona\'da bir atölyede, önü, arkası ve çalınışıyla bir keman',ctl=('steps',['Ön yüz','Arka yüz','Çal']),js=js,v0=0,body=s.out(),bg='#3a2016')
