from lib import *
s=Scene('di',4); r=s.r
s.add(R(0,0,W,230,s.lin([(0,'#3b2a6e'),(.3,'#a4487c'),(.62,'#f0824c'),(1,'#ffd68a')])))
for i in range(30): s.add(C(r.uniform(0,W),r.uniform(0,60),r.uniform(.4,1),'#fff',opacity=round(r.uniform(.3,.9),2)))
s.add(C(262,142,90,s.rad([(0,'#fff3b8',.9),(.3,'#ffd06a',.5),(1,'#ff9a4c',0)])),C(262,142,24,s.rad([(0,'#fffdf0'),(1,'#ffe08a')])))
cb=s.blur(3.2)
for x,y,w,c,o in [(70,50,90,'#e8688a',.8),(120,60,70,'#ffb27a',.7),(290,74,100,'#ff9a72',.8),(230,86,60,'#ffd9a0',.7),(30,96,80,'#ffb98a',.6),(330,40,70,'#b8508a',.7)]: s.add(E(x,y,w,5,c,opacity=o,filter=cb),E(x+14,y-5,w*.5,4,c,opacity=o,filter=cb))
# red rock
rock=s.tex(.018,.05,7,5,205,40,4); rg=s.lin([(0,'#ff9a5c'),(.5,'#d2552c'),(1,'#7a2418')])
s.add(P('M-10 178C20 170 60 172 90 166L370 172V206H-10Z','#8a4a6a',opacity=.8))
s.add(g(P('M46 186C52 150 74 132 104 128C140 122 176 126 204 134C224 140 236 160 246 186Z',rg)+P('M46 186C52 150 74 132 104 128C96 146 92 168 92 186Z','#4a1420',opacity=.5)+''.join(S(f'M{x} {130+abs(x-140)*.1}C{x-5} 150 {x+3} 170 {x-6} 186','#5e1a18',2.4,opacity=.5) for x in range(110,222,13)),filter=rock))
gnd=s.lin([(0,'#e8743c'),(.3,'#c04c26'),(1,'#5e1c14')]); s.add(g(P('M-10 184C60 178 140 188 220 182C290 178 340 186 370 182V380H-10Z',gnd),filter=s.tex(.03,.09,4,4,220,55,8)))
# spinifex, gum tree
def tuft(x,y,z,c='#e6c65a'): return g(E(0,1,11,2.5,'#3a100c',opacity=.4)+''.join(S(f'M0 0Q{f1(a*.4)} {f1(-7)} {a} {f1(-13+abs(a)*.5)}',q_,1.1) for a,q_ in [(k,r.choice([c,'#b98f34','#fff0a0','#8a8a3a'])) for k in range(-11,12,2)]),f'translate({x} {y}) scale({z})')
for x,y,z in [(20,206,.7),(74,200,.5),(128,204,.6),(196,198,.5),(292,202,.7),(338,212,.9),(246,210,.8)]: s.add(tuft(x,y,z))
bark=s.lin([(0,'#fff3e0'),(.45,'#e6bfa4'),(1,'#7a4444')],0,0,1,0)
tr=P('M326 214C330 180 322 150 330 118C332 104 326 84 318 70L324 68C332 80 338 92 339 104C344 92 350 84 356 78L360 82C350 94 344 112 342 130C338 160 344 190 348 214Z',bark)
lf=''.join(E(cx+r.gauss(0,15),cy+r.gauss(0,8),r.uniform(4,8),r.uniform(2,3.6),r.choice(['#2f5a3c','#4a7a44','#7a9a4c','#1f3e34','#b8b85a']),transform='') for cx,cy in [(314,62),(346,66),(330,44),(300,74),(356,52)] for _ in range(34))
s.add(g(tr,filter=s.tex(.05,.02,2,3)),an('sway',lf,0,'334px 110px'))
# termite mound
s.add(g(P('M30 214C32 190 36 172 44 160C48 154 54 158 55 166C60 178 68 190 72 214Z',s.lin([(0,'#ff9a68'),(.5,'#c4522c'),(1,'#6e2018')],0,0,1,0)),filter=s.tex(.09,.05,6,4,215,45,2,4)))
# --- the log: x 16..342, axis y=272, cut open
LX,RX,Y=14,344,274
sh=s.blur(6); s.add(E(180,334,168,11,'#2a0a08',opacity=.65,filter=sh))
bk=s.lin([(0,'#f0c8a0'),(.16,'#c98a62'),(.5,'#8a4a34'),(1,'#381410')])
s.add(g(P(f'M{LX} 226C60 216 120 224 180 219C240 215 300 224 {RX} 220C352 250 352 300 {RX} 326C290 332 240 324 180 329C120 333 60 324 {LX} 328C6 296 6 252 {LX} 226Z',bk),filter=s.tex(.012,.12,7,5,230,45,6)))
for x,y in [(86,320),(214,322),(290,226)]: s.add(E(x,y,11,5,'#4a2016')+E(x,y,6,2.6,'#23100a')+S(f'M{x-13} {y}Q{x} {y-8} {x+13} {y}','#f0c8a0',1.2,opacity=.6))
# living shell rings then cavity
s.add(P(f'M{LX+6} 238C80 231 150 236 200 233C260 230 300 236 {RX-6} 234V313C290 317 240 312 180 315C120 318 60 312 {LX+6} 315Z',s.lin([(0,'#f6d29a'),(.5,'#dca25e'),(1,'#a8683a')])))
s.add(S(f'M{LX+6} 241C80 234 150 239 200 236C260 233 300 239 {RX-6} 237M{LX+6} 311C80 315 150 310 200 312C260 314 300 310 {RX-6} 312','#8a5028',1.2,opacity=.8))
cav=s.lin([(0,'#120604'),(.3,'#3a180e'),(.65,'#7a3c20'),(.9,'#4a2010'),(1,'#1e0a06')])
s.add(g(R(LX+8,246,RX-LX-16,60,cav,6),filter=s.tex(.02,.09,5,4,90,50,9)))
s.add(''.join(S(f'M{f1(r.uniform(24,300))} {f1(y)}h{f1(r.uniform(16,60))}','#c07a48',.9,opacity=.4) for y in [r.uniform(256,300) for _ in range(26)]))
s.add(op('wa',''.join(an('ring',S(f'M{x} 256C{x+14} 266 {x+14} 286 {x} 296','#ffe9a0',3),-i*.28) for i,x in enumerate(range(50,320,62))),.4))
# heartwood sliding away, cut to the pipe
hw=s.lin([(0,'#e8b878'),(.5,'#f2cc90'),(1,'#b87a44')]); ed='M0 246L9 252L2 258L12 264L4 271L14 277L5 283L11 290L2 296L8 302L0 306'
heart=P(ed+'H330V246Z',hw)+''.join(S(f'M{f1(4+r.uniform(0,14))} {f1(y)}C80 {f1(y+r.uniform(-3,3))} 180 {f1(y+r.uniform(-3,3))} 330 {f1(y)}',r.choice(['#a86a36','#c98e50','#fff0c8']),r.choice([.7,1,1.4]),opacity=.55) for y in range(249,305,3))+''.join(E(x,y,9,4,'#a8683a',opacity=.6)+E(x,y,5,2,'#7a4422') for x,y in [(90,262),(190,290),(260,268)])+S(ed,'#6e3818',2.4)+S(ed,'#fff0c8',.8)
s.add(box(LX+8,246,RX-LX-16,60,mv('hx',g(heart,filter=s.tex(.01,.14,3,3,230,58,5)),.25,'linear')))
# termites at the front
def term(): return S('M-3 2l-3 4M0 2.4v4M3 2l3 4M-3 -2l-3 -4M0 -2.4v-4M3 -2l3 -4','#8a5a34',.9)+E(-6,0,5.4,3.4,s.rad([(0,'#fffbe8'),(1,'#d9b27a')],.4,.3,.8))+S('M-9 -2.6v5.2M-6 -3.2v6.4M-3.6 -2.6v5.2','#b88a54',.6)+E(.6,0,2.8,2.4,'#f0cf98')+C(5,0,3,'#c9743c')+S('M7.4 -1.4l3 -1.6M7.4 1.4l3 1.6','#5e2a10',1)+C(4.2,-1.2,.7,'#fff')
ts=''.join(g(an('jit',term(),-i*.13),f'translate({x} {y}) rotate({a}) scale(1.15)') for i,(x,y,a) in enumerate([(-8,254,10),(-20,268,-6),(-5,281,-12),(-30,296,8),(-42,260,180),(-16,299,-20),(-54,284,175)]))+''.join(an('fallbit',C(x,y,q_,'#f2cc90'),-i*.21) for i,(x,y,q_) in enumerate([(0,262,1.6),(4,272,1.2),(-4,284,1.5),(2,292,1.1)]))
s.add(op('ta',mv('tx',ts,.25,'linear'),.3))
# ends of the log
for x in (LX+2,RX-2): s.add(E(x,274,7,50,s.lin([(0,'#e8b27a'),(1,'#7a3c20')]))+E(x,275,5,38,'#c98a54')+E(x,276,3.6,29,'#1e0a06'))
s.add(S(f'M{LX+4} 238C80 231 150 236 200 233C260 230 300 236 {RX-6} 234','#fff3d8',1.6,opacity=.7))
# ready: painted bands and beeswax mouthpiece
pb=''.join(f'<g transform="translate({x} 0)">'+P('M0 219H20V236H0ZM0 313H20V327H0Z',c)+''.join(C(a,y,1.5,'#fff6e0') for a in (4,10,16) for y in (223.5,231,317.5,323.5))+'</g>' for x,c in [(60,'#b0301c'),(84,'#f2b23c'),(108,'#2a1410'),(232,'#b0301c'),(256,'#f2b23c'),(280,'#2a1410')])
s.add(op('wa',pb+E(LX+1,274,9,34,'none',stroke='#d9962c',stroke_width=7)+E(LX-1,272,8,33,'none',stroke='#ffe08a',stroke_width=1.6),.5))
for x,y,z in [(24,352,1.3),(120,360,1),(304,356,1.5),(222,366,1.1)]: s.add(tuft(x,y,z))
s.add(vig(s,'#2a0818',.45))
js="""return {hx:`translateX(${(22+314*v/100).toFixed(1)}px)`,tx:`translateX(${(22+314*v/100).toFixed(1)}px)`,ta:v>=100?0:1,wa:v>=100?1:0,say:''}"""
META=dict(slug='didgeridoo-origin',js=js,lo=0,hi=100,v0=46,body=s.out(),bg='#c04c26')
