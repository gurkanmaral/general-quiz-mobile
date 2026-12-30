import sys; from pathlib import Path; sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from gen_anim import CSS,ANI,ORIG
CSS+='''
@keyframes glow2{from{transform:scale(.97);opacity:.8}to{transform:scale(1.05);opacity:1}}
@keyframes blink{0%,91%{transform:scaleY(0)}94%,96%{transform:scaleY(1)}100%{transform:scaleY(0)}}
@keyframes tear{0%{transform:translateY(-4px) scale(.3);opacity:0}25%{transform:translateY(0) scale(1);opacity:1}80%{transform:translateY(46px) scale(1);opacity:1}100%{transform:translateY(62px) scale(.7);opacity:0}}
@keyframes drip{from{transform:scaleY(.75)}to{transform:scaleY(1.25)}}
@keyframes smoke{0%{transform:translate(0,4px) scale(.4);opacity:0}25%{opacity:1}100%{transform:translate(14px,-34px) scale(1.9);opacity:0}}
@keyframes wave2{from{transform:rotate(-14deg)}to{transform:rotate(22deg)}}
@keyframes hop2{0%,60%{transform:translateY(0)}80%{transform:translateY(-3px)}100%{transform:translateY(0)}}
@keyframes flash{0%{transform:scale(.2);opacity:1}35%{transform:scale(1.25);opacity:1}100%{transform:scale(1.5);opacity:0}}
'''.strip()+'\n'+'\n'.join('@keyframes blast%d{0%%{transform:translate(0,0) scale(.2);opacity:1}100%%{transform:translate(%dpx,%dpx) scale(%s);opacity:0}}'%a for a in [(1,46,-52,2.1),(2,18,-66,2.3),(3,70,-22,1.8),(4,-22,-40,2.2),(5,60,14,1.9),(6,-8,-12,2.4)])
ANI.update({'glow2':'glow2 3s ease-in-out infinite alternate','blink':'blink 5s ease-in-out infinite','tear':'tear 2.4s ease-in infinite','drip':'drip 1.6s ease-in-out infinite alternate','smoke':'smoke 3.3s ease-out infinite','wave2':'wave2 .5s ease-in-out infinite alternate','hop2':'hop2 1.4s ease-in-out infinite','flash':'flash .5s ease-out both',**{f'blast{i}':f'blast{i} 1.3s ease-out both' for i in range(1,7)}})
ORIG.update({'blink':'50% 0%','drip':'50% 0%'})
CSS2=CSS+'\n'.join('.'+n+'{animation:'+a+(';transform-box:fill-box;transform-origin:'+ORIG.get(n,'50% 50%') if n!='beam' else '')+'}' for n,a in ANI.items())
X={'plume':('0%{transform:scaleX(.8);opacity:.6}100%{transform:scaleX(1.12);opacity:1}','2.2s ease-in-out infinite alternate','0% 50%'),
'wave3':('from{transform:rotate(-6deg) scaleX(1)}to{transform:rotate(6deg) scaleX(.86)}','.5s ease-in-out infinite alternate','0% 50%'),
'spin3':('to{transform:rotate(360deg)}','90s linear infinite',''),'drift2':('from{transform:translateX(-16px)}to{transform:translateX(26px)}','11s ease-in-out infinite alternate','50% 50%'),
'shaft':('from{transform:translateX(-8px);opacity:.35}to{transform:translateX(14px);opacity:1}','4.2s ease-in-out infinite alternate','50% 50%'),
'cruise':('from{transform:translate(430px,66px)}to{transform:translate(-80px,52px)}','26s linear infinite',''),'school':('from{transform:translate(420px,30px)}to{transform:translate(-70px,40px)}','17s linear infinite',''),
'bob3':('from{transform:translateY(-4px) rotate(-2deg)}to{transform:translateY(5px) rotate(2deg)}','2.8s ease-in-out infinite alternate','50% 50%'),
'smoke2':('0%{transform:translate(0,0) scale(.4);opacity:0}20%{opacity:1}100%{transform:translate(9px,-52px) scale(2.2);opacity:0}','4s linear infinite','50% 50%'),
'tent':('from{transform:rotate(-5deg)}to{transform:rotate(5deg)}','1.7s ease-in-out infinite alternate','50% 0%'),'pump':('from{transform:scale(1.08,.9)}to{transform:scale(.92,1.1)}','1.1s ease-in-out infinite alternate','50% 100%'),
'prop':('from{transform:scaleY(1)}to{transform:scaleY(-1)}','.18s linear infinite alternate','50% 50%'),
'sink':('0%{transform:translate(0,-24px);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translate(9px,30px);opacity:0}','9s linear infinite','50% 50%'),
'rise2':('0%{transform:translateY(20px) scale(.5);opacity:0}25%{opacity:1}100%{transform:translate(5px,-54px) scale(1.2);opacity:0}','3s ease-in infinite','50% 50%'),
'wa1':('from{transform:translateX(0)}to{transform:translateX(-40px)}','3.6s linear infinite',''),'wa2':('from{transform:translateX(-48px)}to{transform:translateX(0)}','3s linear infinite',''),
'rock2':('from{transform:translateY(1px) rotate(-2.4deg)}to{transform:translateY(-2px) rotate(2.4deg)}','2.1s ease-in-out infinite alternate','50% 100%'),
'shim':('from{opacity:0}to{opacity:1}','2.6s ease-in-out infinite alternate','50% 50%'),
'gleam':('0%,20%{transform:translate(-120px,0)}75%,100%{transform:translate(170px,0)}','5s ease-in-out infinite','50% 50%'),
'mote':('0%{transform:translate(0,0);opacity:0}30%{opacity:1}70%{opacity:1}100%{transform:translate(16px,-38px);opacity:0}','7s linear infinite','50% 50%'),
'flame':('0%{transform:scale(1,.94) rotate(-2deg)}50%{transform:scale(.92,1.1) rotate(2deg)}100%{transform:scale(1.03,.98) rotate(-1deg)}','.7s ease-in-out infinite','50% 100%'),
'st1':('from{transform:translateX(-1px)}to{transform:translateX(1px)}','.06s linear infinite alternate','50% 50%'),'st2':('from{transform:translateX(1.3px)}to{transform:translateX(-1.3px)}','.08s linear infinite alternate','50% 50%'),
'bow2':('from{transform:translate(-62px,16px)}to{transform:translate(58px,-15px)}','1.25s ease-in-out infinite alternate',''),
'ringo':('0%{transform:scale(.45);opacity:0}25%{opacity:.8}100%{transform:scale(1.9);opacity:0}','2.4s ease-out infinite','50% 50%'),
'rosin':('0%{transform:translate(0,0);opacity:1}100%{transform:translate(4px,26px);opacity:0}','1.3s ease-in infinite','50% 50%'),
'note2':('0%{transform:translate(0,14px) rotate(-12deg) scale(.6);opacity:0}25%{opacity:1}100%{transform:translate(12px,-62px) rotate(14deg) scale(1.1);opacity:0}','3.2s ease-out infinite','50% 50%'),
'sway2':('from{transform:rotate(-1.4deg)}to{transform:rotate(1.6deg)}','1.25s ease-in-out infinite alternate','')}
Y={'glow3':('from{opacity:.65}to{opacity:1}','.9s ease-in-out infinite alternate','50% 50%'),
'conf':('0%{transform:translateY(-60px) rotate(0deg);opacity:0}15%{opacity:1}85%{opacity:1}100%{transform:translateY(230px) rotate(300deg);opacity:0}','3s linear infinite','50% 50%'),
'fallbit':('0%{transform:translate(0,0);opacity:1}100%{transform:translate(-22px,18px);opacity:0}','.9s ease-in infinite','50% 50%'),
'lookup':('0%,60%{transform:translate(0,0)}75%,100%{transform:translate(0,-1px)}','2s ease-in-out infinite','50% 50%'),
'float2':('from{transform:translateY(4px) rotate(-5deg)}to{transform:translateY(-5px) rotate(6deg)}','2.2s ease-in-out infinite alternate','50% 50%'),
'scr':('0%,18%{transform:translateX(0);opacity:1}20%,48%{transform:translateX(37px);opacity:.2}50%,72%{transform:translateX(-22px);opacity:.9}74%,100%{transform:translateX(11px);opacity:0}','1.3s linear infinite','50% 50%')}
X.update(Y)
Z={'soar2':('0%{transform:translate(236px,44px) rotate(-6deg)}50%{transform:translate(300px,66px) rotate(8deg)}100%{transform:translate(236px,44px) rotate(-6deg)}','8s ease-in-out infinite',''),'drift3':('from{transform:translateX(-14px)}to{transform:translateX(24px)}','9s ease-in-out infinite alternate','50% 50%'),
'flag2':('from{transform:rotate(-5deg) scaleX(1)}to{transform:rotate(6deg) scaleX(.9)}','.4s ease-in-out infinite alternate','100% 30%'),
'flake':('0%{transform:translate(0,-14px);opacity:0}10%{opacity:1}90%{opacity:1}100%{transform:translate(14px,120px);opacity:0}','5s linear infinite','50% 50%'),
'blob2':('from{transform:scale(1,1)}to{transform:scale(1.05,.9)}','1.5s ease-in-out infinite alternate','50% 60%'),
'ringo2':('0%{transform:scale(.4);opacity:0}25%{opacity:.8}100%{transform:scale(2.8);opacity:0}','1.6s ease-out infinite','50% 50%'),
'surf':('from{transform:translate(-14px,-3px)}to{transform:translate(12px,9px)}','2.8s ease-in-out infinite alternate','50% 50%'),
'carve':('0%{transform:translate(0,0)}50%{transform:translate(-7px,1px)}100%{transform:translate(0,0)}','.7s ease-in-out infinite','50% 50%'),
'hop3':('0%,70%{transform:translateY(0) rotate(0deg)}80%{transform:translateY(-5px) rotate(-8deg)}100%{transform:translateY(0) rotate(0deg)}','2.4s ease-in-out infinite','50% 100%'),
'nod':('0%,50%{transform:rotate(0deg)}75%{transform:rotate(16deg)}100%{transform:rotate(0deg)}','2.6s ease-in-out infinite','0% 80%')}
X.update(Z)
Q={'tumble':('from{transform:translate(0,-6px) rotate(-14deg)}to{transform:translate(6px,8px) rotate(18deg)}','2.6s ease-in-out infinite alternate','50% 50%'),
'write':('0%{transform:rotate(-4deg)}50%{transform:rotate(5deg)}100%{transform:rotate(-4deg)}','.5s ease-in-out infinite','0% 100%'),
'ear':('0%,70%{transform:rotate(0deg)}82%{transform:rotate(-9deg)}100%{transform:rotate(0deg)}','2.6s ease-in-out infinite','50% 100%'),
'hop4':('from{transform:translateY(3px) rotate(-2deg)}to{transform:translateY(-3px) rotate(2deg)}','.9s ease-in-out infinite alternate','50% 100%'),
'shimw':('from{opacity:.6}to{opacity:1}','2.8s ease-in-out infinite alternate','50% 50%'),
'scur':('0%,40%{transform:translateX(0)}55%{transform:translateX(-26px)}75%{transform:translateX(-20px)}100%{transform:translateX(0)}','5s ease-in-out infinite','50% 50%'),
'chip':('0%,55%{transform:rotate(0deg)}75%{transform:rotate(-16deg)}100%{transform:rotate(0deg)}','1s ease-in infinite','0% 100%'),
'plunge2':('0%{transform:translate(118px,56px) rotate(-10deg);opacity:1}12%{transform:translate(118px,56px) rotate(-10deg);opacity:1}62%{transform:translate(206px,318px) rotate(150deg);opacity:1}66%,100%{transform:translate(208px,340px) rotate(160deg);opacity:0}','3s ease-in infinite',''),
'splash':('0%,60%{transform:scale(.4,0);opacity:0}70%{transform:scale(1,1.1);opacity:1}92%,100%{transform:scale(1.4,.2);opacity:0}','3s ease-out infinite','50% 100%'),
'flapy':('from{transform:scaleY(1)}to{transform:scaleY(-.35)}','.5s ease-in-out infinite alternate','50% 100%'),
'stroke':('0%{transform:rotate(-22deg)}50%{transform:rotate(16deg)}100%{transform:rotate(-22deg)}','1.6s ease-in-out infinite','0% 100%'),
'hop5':('0%{transform:translateY(4px);opacity:0}40%{transform:translateY(-10px);opacity:1}100%{transform:translateY(6px);opacity:0}','1.1s ease-in-out infinite','50% 50%'),
'dig2':('0%{transform:rotate(-34deg)}55%{transform:rotate(12deg)}100%{transform:rotate(-34deg)}','.9s ease-in infinite','0% 40%')}
X.update(Q)
V={'popin':('from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}','.34s ease-out both','50% 50%'),
'bar':('from{transform:scaleY(.72)}to{transform:scaleY(1.16)}','.24s ease-in-out infinite alternate','50% 50%'),
'jaw':('0%,40%{transform:rotate(0deg)}60%{transform:rotate(-15deg)}75%,100%{transform:rotate(0deg)}','1.4s ease-in-out infinite','0% 100%'),
'thrash':('from{transform:translate(-2px,2px) rotate(-5deg)}to{transform:translate(2px,-3px) rotate(6deg)}','.3s ease-in-out infinite alternate','50% 100%'),
'arrow':('0%{transform:translate(-150px,-26px);opacity:0}10%{opacity:1}24%,86%{transform:translate(0,0);opacity:1}94%,100%{transform:translate(0,0);opacity:0}','2.6s ease-in infinite','50% 50%'),
'reel':('0%,22%{transform:rotate(0deg)}34%,86%{transform:rotate(-15deg)}100%{transform:rotate(0deg)}','2.6s ease-in-out infinite','50% 100%'),
'plummet':('0%{transform:translate(-26px,-104px) rotate(-30deg) scale(1.15);opacity:0}8%{opacity:1}85%{opacity:1}100%{transform:translate(24px,150px) rotate(300deg) scale(.3);opacity:0}','2.6s ease-in infinite','50% 50%'),
'bolt':('0%{transform:translateX(-190px);opacity:0}10%{opacity:1}50%{opacity:1}60%,100%{transform:translateX(200px);opacity:0}','1.3s linear infinite','50% 50%'),
'neon':('0%,46%{opacity:1}48%{opacity:.35}52%{opacity:1}54%{opacity:.5}58%,100%{opacity:1}','4.4s linear infinite','50% 50%'),
'petal':('0%{transform:translate(20px,-30px) rotate(0deg);opacity:0}12%{opacity:1}85%{opacity:1}100%{transform:translate(-70px,150px) rotate(260deg);opacity:0}','7s linear infinite','50% 50%'),
'snow':('0%{transform:translate(8px,-30px);opacity:0}12%{opacity:1}85%{opacity:1}100%{transform:translate(-22px,130px);opacity:0}','6s linear infinite','50% 50%'),
'trudge':('from{transform:translateY(0) rotate(-2.5deg)}to{transform:translateY(-1.6px) rotate(2.5deg)}','.42s ease-in-out infinite alternate','50% 100%'),
'sweep':('from{transform:rotate(-9deg)}to{transform:rotate(9deg)}','4s ease-in-out infinite alternate','50% 0%'),
'whale':('0%,30%{transform:translateY(16px) rotate(8deg);opacity:0}45%{opacity:1}60%{transform:translateY(-3px) rotate(-6deg);opacity:1}85%,100%{transform:translateY(18px) rotate(10deg);opacity:0}','6s ease-in-out infinite','50% 100%'),
'scan':('0%{transform:translateY(-10px);opacity:0}15%{opacity:.8}85%{opacity:.8}100%{transform:translateY(230px);opacity:0}','4.5s linear infinite','50% 50%')}
X.update(V)
N={'kb':('from{transform:scale(1.004)}to{transform:scale(1.05)}','9s ease-in-out infinite alternate','50% 50%'),
'rain2':('0%{transform:translate(20px,-120px)}100%{transform:translate(-50px,300px)}','.9s linear infinite',''),
'crawl':('0%{transform:translate(0,0) rotate(-3deg)}50%{transform:translate(4px,-1px) rotate(3deg)}100%{transform:translate(0,0) rotate(-3deg)}','.45s linear infinite','50% 100%'),
'swing3':('from{transform:rotate(-7deg)}to{transform:rotate(7deg)}','1.6s ease-in-out infinite alternate','50% 0%')}
X.update(N)
V5={'wa8':('from{transform:translateX(0)}to{transform:translateX(80px)}','1.8s linear infinite',''),'swimin':('0%{transform:translate(46px,14px);opacity:0}18%{opacity:1}80%{opacity:1}100%{transform:translate(-34px,-24px) scale(.55);opacity:0}','3.6s linear infinite','50% 50%'),
'flapb':('from{transform:scale(1,1)}to{transform:scale(.8,.62)}','.2s ease-in-out infinite alternate','50% 50%'),
'batfly':('0%{transform:translate(-20px,14px)}50%{transform:translate(38px,-16px)}100%{transform:translate(-20px,14px)}','7s ease-in-out infinite','50% 50%'),
'fog':('from{transform:translateX(-36px)}to{transform:translateX(36px)}','9s ease-in-out infinite alternate','50% 50%'),
'hover':('from{transform:rotate(-1.1deg)}to{transform:rotate(1.1deg)}','.5s ease-in-out infinite alternate','50% 100%'),
'shoot':('0%,70%{transform:translate(90px,20px);opacity:0}73%{opacity:1}84%,100%{transform:translate(290px,96px);opacity:0}','6s linear infinite','')}
X.update(V5)
V3={'gf1':('0%,33%{opacity:1}33.4%,100%{opacity:0}','.66s linear infinite','50% 50%'),'gf2':('0%,33%{opacity:0}33.4%,66.6%{opacity:1}67%,100%{opacity:0}','.66s linear infinite','50% 50%'),'gf3':('0%,66.6%{opacity:0}67%,100%{opacity:1}','.66s linear infinite','50% 50%'),
'mf1':('0%,33%{opacity:1}33.4%,100%{opacity:0}','1.5s linear infinite','50% 50%'),'mf2':('0%,33%{opacity:0}33.4%,66.6%{opacity:1}67%,100%{opacity:0}','1.5s linear infinite','50% 50%'),'mf3':('0%,66.6%{opacity:0}67%,100%{opacity:1}','1.5s linear infinite','50% 50%'),
'jpulse':('from{transform:scale(1.05,.95)}to{transform:scale(.93,1.06)}','1.15s ease-in-out infinite alternate','50% 18%'),
'jrise':('0%{transform:translate(0,6px) scale(.35);opacity:0}12%{opacity:1}80%{opacity:1}100%{transform:translate(18px,-190px) scale(1);opacity:0}','7s linear infinite','50% 50%'),
'jrise2':('0%{transform:translate(0,6px) scale(.35);opacity:0}12%{opacity:1}80%{opacity:1}100%{transform:translate(-26px,-170px) scale(1);opacity:0}','8s linear infinite','50% 50%'),
'bubl':('0%{transform:translate(0,0) scale(.5);opacity:0}15%{opacity:.9}85%{opacity:.7}100%{transform:translate(7px,-150px) scale(1.15);opacity:0}','6s ease-in infinite','50% 50%'),
'ooze':('from{transform:scale(1.07,.93)}to{transform:scale(.95,1.05)}','1.7s ease-in-out infinite alternate','50% 100%'),
'sail':('from{transform:translate(-92px,0)}to{transform:translate(214px,0)}','30s linear infinite',''),
'sail2':('from{transform:translate(-80px,0)}to{transform:translate(380px,0)}','38s linear infinite',''),
'gull':('0%{transform:translate(380px,20px)}50%{transform:translate(150px,-14px)}100%{transform:translate(-60px,26px)}','13s linear infinite',''),
'gull2':('0%{transform:translate(-50px,30px)}50%{transform:translate(120px,0)}100%{transform:translate(400px,-30px)}','17s linear infinite',''),
'quake':('0%,62%{transform:translate(0,0)}66%{transform:translate(-2.5px,1.5px)}70%{transform:translate(2.5px,-1px)}74%{transform:translate(-2px,-1.5px)}78%{transform:translate(2px,1px)}82%{transform:translate(-1px,1px)}88%,100%{transform:translate(0,0)}','3.4s linear infinite','50% 50%'),
'tumb':('0%,58%{transform:translate(0,0) rotate(0deg);opacity:0}62%{opacity:1}92%{opacity:1}100%{transform:translate(-16px,86px) rotate(-150deg);opacity:0}','3.4s ease-in infinite','50% 50%'),
'tumb2':('0%,58%{transform:translate(0,0) rotate(0deg);opacity:0}62%{opacity:1}92%{opacity:1}100%{transform:translate(22px,74px) rotate(170deg);opacity:0}','3.4s ease-in infinite','50% 50%'),
'dust':('0%,56%{transform:scale(.3);opacity:0}70%{opacity:.85}100%{transform:translate(-10px,-22px) scale(1.5);opacity:0}','3.4s ease-out infinite','50% 100%'),
'fr1':('0%,33%{opacity:1}33.4%,100%{opacity:0}','.3s linear infinite','50% 50%'),
'fr2':('0%,33%{opacity:0}33.4%,66.6%{opacity:1}67%,100%{opacity:0}','.3s linear infinite','50% 50%'),
'fr3':('0%,66.6%{opacity:0}67%,100%{opacity:1}','.3s linear infinite','50% 50%'),
'lope':('from{transform:translateY(1.5px) rotate(1.5deg)}to{transform:translateY(-2.5px) rotate(-2deg)}','.15s ease-in-out infinite alternate','50% 100%'),
'fleeR':('0%{transform:translate(-30px,0);opacity:0}12%{opacity:1}85%{opacity:1}100%{transform:translate(250px,-6px);opacity:0}','2.6s linear infinite',''),
'fleeL':('0%{transform:translate(30px,0);opacity:0}12%{opacity:1}85%{opacity:1}100%{transform:translate(-250px,-6px);opacity:0}','2.9s linear infinite',''),
'muzz':('0%,45%{transform:scale(.3);opacity:0}55%{transform:scale(1.15);opacity:1}75%,100%{transform:scale(.6);opacity:0}','.16s linear infinite','0% 50%'),
'shell':('0%{transform:translate(0,0) rotate(0deg);opacity:1}100%{transform:translate(-26px,30px) rotate(-300deg);opacity:0}','.5s ease-in infinite','50% 50%'),
'spurt':('0%,20%{transform:scale(.2,0);opacity:0}35%{transform:scale(1,1);opacity:.9}100%{transform:scale(1.6,1.5);opacity:0}','.9s ease-out infinite','50% 100%'),
'streak':('0%{transform:translateX(40px);opacity:0}20%{opacity:.9}100%{transform:translateX(-150px);opacity:0}','.7s linear infinite','50% 50%'),
'jolt':('0%{transform:translateY(0) rotate(-1.2deg)}25%{transform:translateY(-4px) rotate(1.4deg)}50%{transform:translateY(1px) rotate(-.6deg)}75%{transform:translateY(-2.5px) rotate(1.8deg)}100%{transform:translateY(0) rotate(-1.2deg)}','.46s linear infinite','50% 100%'),
'gain':('from{transform:translateX(-10px)}to{transform:translateX(22px)}','2.3s ease-in-out infinite alternate','50% 50%'),
'peck':('0%,45%{transform:rotate(0deg)}60%{transform:rotate(5deg)}72%{transform:rotate(1deg)}84%{transform:rotate(5deg)}100%{transform:rotate(0deg)}','2.2s ease-in-out infinite','60% 100%'),
'wsway':('from{transform:rotate(-1.2deg)}to{transform:rotate(1.4deg)}','2.4s ease-in-out infinite alternate','50% 100%')}
X.update(V3)
for n,(k,a,o) in X.items():
    CSS+=('' if CSS.endswith('\n') else '\n')+'@keyframes %s{%s}'%(n,k); ANI[n]=n+' '+a
    if o: ORIG[n]=o
NOBOX={'sail','sail2','gull','gull2','fleeR','fleeL','wa8','shoot','beam','cruise','school','spin3','wa1','wa2','bow2','sway2','soar2','plunge2'}
CSS2=CSS+'\n'+'\n'.join('.'+n+'{animation:'+a+(';transform-box:fill-box;transform-origin:'+ORIG.get(n,'50% 50%') if n not in NOBOX else '')+'}' for n,a in ANI.items())
