from lib import *
s=Scene('cp',22); r=s.r; q=random.Random(8)
X=lambda l:20+(l-16)*18.6; Y=lambda l:58+(-l-22)*21.4
coast=[(16.45,-28.6),(17.05,-29.7),(17.3,-30.6),(18.2,-31.7),(18.3,-32.6),(17.9,-33.0),(18.4,-33.9),(18.45,-34.3),(18.8,-34.1),(19.3,-34.6),(20,-34.8),(21,-34.4),(22.1,-34.1),(23.4,-34.1),(24.8,-34.2),(25.7,-33.95),(26.4,-33.75),(27.5,-33.2),(28.4,-32.5),(29.3,-31.6),(30.4,-30.8),(31.05,-29.85),(31.8,-28.9),(32.4,-28.2),(32.85,-26.85)]
inland=[(32.1,-26.8),(31.9,-27.3),(31,-27.3),(30.8,-26.6),(31.2,-25.9),(31.95,-25.95),(31.9,-24.2),(31.3,-22.4),(29.9,-22.2),(29,-22.2),(28,-22.9),(26.9,-23.7),(26.4,-24.6),(25.7,-25.6),(24.7,-25.8),(23.5,-25.5),(22.9,-25.8),(22.6,-26.1),(21.6,-26.85),(20.7,-26.85),(20.8,-26.1),(20,-24.8),(20,-28.4),(19,-28.95),(18,-28.9),(17.3,-28.2),(16.45,-28.6)]
les=[(27,-29.6),(27.7,-28.9),(28.6,-28.6),(29.4,-29.3),(29.1,-29.9),(28.3,-30.4),(27.5,-30.6)]
def rough(p,k=1.5):
    o=[]
    for a,b in zip(p,p[1:]): o+=[a]+[(lerp(a[0],b[0],t),lerp(a[1],b[1],t)) for t in(.33,.66)]
    return [(X(a)+q.uniform(-k,k),Y(b)+q.uniform(-k,k)) for a,b in o]+[(X(p[-1][0]),Y(p[-1][1]))]
C_=rough(coast); I_=rough(inland,.7); L_=rough(les+les[:1],.8)
sa=line(C_)+'L'+line(I_)[1:]+'Z'; lp=line(L_)+'Z'
sea=s.tex(.012,.05,3,4,235,60,4); rel=s.tex(.035,.04,9,5,225,48,11)
s.add(g(R(-10,-10,W+20,H+20,s.lin([(0,'#3fb8dc'),(.5,'#1f8cc4'),(1,'#0f4f94')],0,0,1,1)),filter=sea))
s.add(''.join(P(line(C_),'none',stroke='#bff2f4',stroke_width=w,stroke_linejoin='round',opacity=o,filter=s.blur(b)) for w,o,b in((34,.22,5),(18,.35,3),(8,.7,1.2))))
# the neighbours, paler
s.add(g(P(line(I_[::-1])+f'L{f1(X(16.45))} {f1(Y(-28.6))}L8 150L4 -10H368V{f1(Y(-26.4))}L{f1(X(32.85))} {f1(Y(-26.85))}Z',s.lin([(0,'#d8c49a'),(1,'#c4ac80')])),filter=rel,opacity=.95))
s.add(P(sa,'#0a2a50',transform='translate(4 7)',opacity=.55,filter=s.blur(3)),P(sa,'#7a4a24',transform='translate(1.6 4)'))
land=s.lin([(0,'#e8a85a'),(.4,'#d9b45a'),(.75,'#8fb04a'),(1,'#4f9a4a')],0,0,1,.7)
s.add(g(P(sa,land),filter=rel)); cl=s.clip(P(sa,'#fff'))
s.add(g(E(X(20.8),Y(-27.4),40,30,'#f07a3c',opacity=.45,filter=s.blur(9))+E(X(30.8),Y(-29),26,40,'#3f8a3c',opacity=.55,filter=s.blur(9))+E(X(19),Y(-33.4),30,20,'#3f8a4a',opacity=.5,filter=s.blur(7)),clip_path=cl))
s.add(P(sa,'none',stroke='#fff2cc',stroke_width=1.4,opacity=.85))
s.add(g(P(lp,s.lin([(0,'#cfc0a0'),(1,'#9a8868')])),filter=rel),P(lp,'none',stroke='#fff2cc',stroke_width=1.2,opacity=.8))
def mt(x,y,z,sn=1): return g(P('M-16 6L-5 -13L0 -8L6 -18L18 6Z',s.lin([(0,'#a8886a'),(1,'#5e4a3c')]))+P('M6 -18L18 6H6L3 -4Z','#4a3a34',opacity=.6)+(P('M6 -18L1.6 -10L5 -11L7 -8L10 -10Z','#fff') if sn else ''),f'translate({x} {y}) scale({z})')
s.add(''.join(mt(X(a),Y(b),z,n) for a,b,z,n in((29.3,-28.9,.72,1),(29.6,-29.7,.6,1),(28.2,-31.2,.6,0),(20.4,-33.2,.6,0),(22,-33.4,.5,0),(24,-32,.45,0),(30.4,-25,.5,0))))
s.add(S(line([(X(a),Y(b)) for a,b in((28.6,-28.7),(27.2,-30.6),(25.6,-30.6),(24,-29.4),(22.4,-28.9),(20.2,-28.6),(18.2,-28.8),(16.6,-28.6))]),'#3fa0d8',2.2,opacity=.9))
def acacia(x,y,z): return g(E(3,1,11,2.4,'#3a2a14',opacity=.4)+S('M0 0C0 -8 -4 -10 -7 -14M0 -6C2 -10 5 -11 8 -15','#5a3a20',2.2)+E(0,-17,15,5,s.lin([(0,'#8ab04a'),(1,'#3f6a30')]))+E(-5,-20,8,3.4,'#9ac45a'),f'translate({x} {y}) scale({z})')
s.add(''.join(acacia(X(a),Y(b),z) for a,b,z in((22,-28.2,.75),(23.4,-27,.7),(29.2,-23.6,.7),(27.2,-25.2,.5),(21.4,-30.6,.75),(25.4,-32.4,.6))))
# springbok, elephant, whale, penguin, ship
s.add(an('hop3',g(E(0,15,14,2.4,'#5a3a1c',opacity=.4)+S('M-8 4V14M-5 4V14M7 4V14M10 3V14','#c9803c',2.2)+P('M-12 -2C-6 -7 6 -6 11 -4L15 -13L21 -11L20 -7L15 -6C14 4 8 7 -10 6C-13 4 -13 0 -12 -2Z','#d98a44')+P('M-9 6C-2 8 6 7 10 4L9 7C4 9 -6 9 -9 6Z','#fff')+S('M-10 3C-2 5 4 5 11 1','#5a2c14',2)+S('M16 -13C14 -18 15 -22 18 -24M18 -13C18 -18 20 -21 23 -22','#2a180e',1.4)+C(18.4,-10,.9,'#140a06'),f'translate({f1(X(19.6))} {f1(Y(-30.6))}) scale(.95)')))
el=s.lin([(0,'#a8acb8'),(1,'#62667a')])
s.add(an('breath',g(E(0,18,20,3,'#4a3a1c',opacity=.4)+R(-13,4,7,14,el,2)+R(5,4,7,14,el,2)+P('M-17 -4C-15 -16 8 -16 13 -10C24 -16 30 -4 25 4C27 12 24 18 20 18C22 12 20 8 18 5C14 9 -14 11 -17 -4Z',el)+E(12,-3,6,8,'#8a8ea0')+C(21,-4,1.1,'#14141c')+P('M20 4C24 8 27 8 29 6C27 5 24 3 23 2Z','#fff8e0')+S('M-17 -3C-21 2 -20 6 -19 9','#7a7e92',1.6),f'translate({f1(X(31))} {f1(Y(-23.6)+2)}) scale(.62)')))
s.add(an('whale',g(P('M0 0C-2 -12 -4 -16 -18 -22C-8 -26 0 -22 2 -16C6 -22 14 -24 22 -18C10 -14 8 -10 8 0Z',s.lin([(0,'#5a7a9a'),(1,'#24405e')])),'translate(300 320) scale(1.1)'))+S('M286 322q8 -4 16 0t16 0','#dffaff',2,opacity=.8))
s.add(an('rock2',g(P('M-22 0H22L16 10H-16Z',s.lin([(0,'#8a4a2c'),(1,'#3a1a10')]))+S('M-8 0V-28M8 0V-24','#4a2814',1.8)+P('M-8 -27C6 -22 6 -10 3 -5H-8ZM8 -23C18 -18 19 -10 17 -5H8Z','#fff8e6')+P('M-8 -28l-9 -2l9 -3Z','#e2483c')+S('M-26 12q7 -4 13 0t13 0t13 0','#dffaff',1.8),f'translate(34 226) scale(.9)')))
# buildings: drawn around (0,0), the ground
st=s.lin([(0,'#ffe2ac'),(.5,'#e8b878'),(1,'#a87444')],0,0,1,.4); rf=s.lin([(0,'#d9653c'),(1,'#8a3420')]); wtex=s.tex(.12,.12,2,3,230,58,5)
win=lambda x,y,w=3,h=6:R(x,y,w,h,'#4a3428',1)+R(x,y,w,1.2,'#fff2d0')
def tower(x): return R(x-6,-40,12,40,st)+R(x-7,-42,14,3,'#fff0cc')+R(x-4.6,-54,9.2,12,st)+''.join(S(f'M{x+d} -53V-43','#8a6238',1) for d in(-2.4,0,2.4))+P(f'M{x-6} -54C{x-5} -65 {x+5} -65 {x+6} -54Z',s.lin([(0,'#a8c4b4'),(1,'#4f7a70')]))+S(f'M{x} -62V-69','#4f7a70',1.4)+win(x-1.5,-34)+win(x-1.5,-22)
union=E(4,3,66,8,'#2a1a0c',opacity=.5,filter=s.blur(2))+P('M-64 4H64L58 -4H-58Z','#8ab04a')+''.join(R(-52+k*8,-3+k*-0,104-k*16,2.4,'#fff0cc') for k in range(2))
union+=g(R(-60,-24,24,22,st)+R(36,-24,24,22,st)+P('M-34 -2V-26C-20 -34 20 -34 34 -26V-2Z',st),filter=wtex)+P('M-62 -24L-56 -31H-38L-34 -24ZM62 -24L56 -31H38L34 -24Z',rf)+P('M-35 -26C-20 -36 20 -36 35 -26L31 -30C18 -40 -18 -40 -31 -30Z',rf)+''.join(R(x-1.2,-24+abs(x)*.05,2.4,21-abs(x)*.05,'#fff4d8') for x in range(-18,19,5))+S('M-20 -25C-8 -29 8 -29 20 -25','#fff4d8',2)+tower(-27)+tower(27)+''.join(win(x,-18) for x in(-57,-50,-43,40,47,54))+''.join(E(x,-1,5,3,'#5a9a3c') for x in(-44,-36,36,44))
parl=E(4,3,64,8,'#2a1a0c',opacity=.5,filter=s.blur(2))
rb=s.lin([(0,'#d9583c'),(1,'#8a2c20')],0,0,1,.3); parl+=g(R(-60,-26,120,26,rb),filter=wtex)+''.join(R(x,-27,3,27,'#fff6e6') for x in(-60,-46,-31,28,43,57))+R(-61,-29,122,3.6,'#fff6e6')+P('M-60 -29L-54 -36H54L60 -29Z','#6a7486')+''.join(win(x,-20,4,9)+R(x-1,-21.4,6,1.6,'#fff6e6') for x in(-55,-40,35,50))
parl+=R(-25,-30,50,30,'#fff6e6')+P('M-29 -30L0 -45L29 -30Z',s.lin([(0,'#ffffff'),(1,'#d4c8b4')]))+P('M-20 -31.6L0 -42L20 -31.6Z','#d9583c')+''.join(R(x-1.8,-29,3.6,28,s.lin([(0,'#fff'),(1,'#b8ac98')],0,0,1,0)) for x in(-21,-13,-5,5,13,21))+R(-4,-15,8,15,'#4a2814',1)+P('M-9 -45C-9 -56 9 -56 9 -45Z',s.lin([(0,'#9ab4c4'),(1,'#4a6a7e')]))+S('M0 -53V-66','#5a3a20',1.6)+an('flag2',P('M0 -66H14V-57H0Z','#fff')+P('M0 -66H14V-62.6H0Z','#e0392b')+P('M0 -60.4H14V-57H0Z','#1c3f94')+P('M0 -66L7 -61.5L0 -57Z','#1c1c1c')+P('M5 -62.4H14V-60.6H5Z','#1f8a4a'))
parl+=''.join(R(-27-k*2,-2+k*1.6,54+k*4,1.8,'#fff6e6') for k in range(3))
crt=E(4,3,60,8,'#2a1a0c',opacity=.5,filter=s.blur(2))+g(R(-54,-30,108,30,st)+R(-22,-38,44,38,st),filter=wtex)+R(-56,-33,34,4,'#fff0cc')+R(22,-33,34,4,'#fff0cc')+P('M-26 -38L0 -53L26 -38Z',s.lin([(0,'#fff4d8'),(1,'#d9a868')]))+''.join(R(x-1.8,-36,3.6,34,s.lin([(0,'#fffaf0'),(1,'#c49a68')],0,0,1,0)) for x in(-17,-8.5,8.5,17))+R(-4.6,-20,9.2,20,'#4a2814',4)+''.join(win(x,-22,4,9) for x in(-49,-40,-31,27,36,45))+R(-60,-1,120,3,'#fff0cc')
crt+=g(S('M0 -9V8M-9 -6H9','#7a5414',1.8)+S('M-9 -6l-4 7h8ZM9 -6l-4 7h8Z','#7a5414',1)+P('M-13.4 1H-4.6C-5 5 -13 5 -13.4 1ZM4.6 1H13.4C13 5 5 5 4.6 1Z','#ffc83c'),'translate(0 -61)')
def pin(x,y): return E(x+2,y+1,7,2.6,'#2a1a0c',opacity=.5)+P(f'M{x} {y}C{x-3} {y-9} {x-9} {y-12} {x-9} {y-19}C{x-9} {y-31} {x+9} {y-31} {x+9} {y-19}C{x+9} {y-12} {x+3} {y-9} {x} {y}Z',s.lin([(0,'#ff7a5a'),(1,'#c42c24')]))+C(x,y-19.5,4,'#fff')
def lab(x,y,t): w=len(t)*6.5+16; return R(x-w/2,y-9,w,19,'#fffaf0',9.5,opacity=.96)+txt(x,y+4.6,t,12,'#3a2414','middle',800)
P0=(X(28.2),Y(-25.75)); P1=(X(18.45),Y(-33.9)); P2=(X(26.2),Y(-29.1))
s.add(S(line([P0,P2,P1]),'#fff6de',2.4,stroke_dasharray='1 7',opacity=.95))
tm=g(P('M-62 4L-50 -24L-40 -42L36 -44L46 -26L56 -30L70 4Z',s.lin([(0,'#8a98a8'),(1,'#4a6a4a')])),filter=rel)+P('M-42 -42C-20 -50 20 -50 38 -44C30 -36 -30 -36 -42 -42Z','#fff',opacity=.75,filter=s.blur(2))
for i,(p,b,lx,ly,t) in enumerate(((P0,union,P0[0],P0[1]+16,'Pretoria'),(P1,tm+parl,P1[0]+30,P1[1]+17,'Cape Town'),(P2,crt,P2[0],P2[1]+17,'Bloemfontein'))):
    s.add(pin(*p)); ox,oy=(p[0]+26 if i==1 else p[0]),p[1]
    s.add(op(f'a{i}',C(ox,oy-26,70,s.rad([(0,'#fff6c8',.85),(1,'#fff6c8',0)])),.4)+g(mv(f'b{i}',b,.55,'cubic-bezier(.3,1.4,.5,1)'),f'translate({f1(ox)} {f1(oy)})')+lab(lx,ly,t))
s.add(g(C(0,0,17,'#fffaf0',opacity=.92)+P('M0 -14L4 0L0 3L-4 0Z','#e2483c')+P('M0 14L4 0L0 -3L-4 0Z','#4a5a72')+S('M-13 0h3M10 0h3','#4a5a72',1.4),'translate(330 352) scale(.8)') if 0 else '',vig(s,'#062a54',.45))
js="""const o={say:''};for(let i=0;i<3;i++){o['a'+i]=v===i?1:0;o['b'+i]=v===i?'scale(1)':'scale(0)'}return o"""
META=dict(slug='three-capitals',js=js,lo=0,hi=2,v0=0,body=s.out(),bg='#1f8cc4')
