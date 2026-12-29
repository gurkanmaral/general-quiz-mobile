CSS='''@keyframes bob{from{transform:translateY(2px)}to{transform:translateY(-4px)}}
@keyframes sway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes beam{from{transform:rotate(-7deg)}to{transform:rotate(7deg)}}
@keyframes twinkle{from{opacity:1}to{opacity:.3}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes drift{from{transform:translateX(-14px)}to{transform:translateX(22px)}}
@keyframes jit{0%{transform:translate(0,0)}25%{transform:translate(2px,-1.5px)}50%{transform:translate(4px,1px)}75%{transform:translate(1px,2px)}100%{transform:translate(0,0)}}
@keyframes ring{0%{opacity:0;transform:translateX(-8px)}40%{opacity:1}100%{opacity:0;transform:translateX(14px)}}
@keyframes rise{0%{opacity:0;transform:translateY(16px)}30%{opacity:1}100%{opacity:0;transform:translateY(-30px)}}
@keyframes shake{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(2px,-2px) rotate(2deg)}50%{transform:translate(-2px,1px) rotate(-2deg)}75%{transform:translate(1px,2px) rotate(1deg)}100%{transform:translate(0,0) rotate(0)}}
@keyframes mouth{from{transform:scaleY(.65)}to{transform:scaleY(1.25)}}
@keyframes chomp{0%,60%{transform:rotate(0)}80%{transform:rotate(-13deg)}100%{transform:rotate(0)}}
@keyframes fall{0%{transform:translateY(-150px) rotate(-14deg)}100%{transform:translateY(190px) rotate(26deg)}}
@keyframes wave{from{transform:scaleY(.45)}to{transform:scaleY(1.1)}}
@keyframes arrow{0%{transform:translate(90px,-19px);opacity:0}12%{opacity:1}22%,100%{transform:translate(0,0);opacity:1}}
@keyframes march{to{stroke-dashoffset:-44}}
@keyframes pulse{0%{transform:scale(.6);opacity:1}100%{transform:scale(1.7);opacity:0}}
@keyframes pulse2{from{transform:scale(.88)}to{transform:scale(1.08)}}
@keyframes blob{from{transform:scale(1,1)}to{transform:scale(1.02,1.35)}}
@keyframes drop{0%{transform:translateY(-190px) scale(.9,1.15)}62%{transform:translateY(58px) scale(.92,1.12);opacity:1}70%,100%{transform:translateY(66px) scale(1.7,.2);opacity:0}}
@keyframes vib{from{transform:translateX(-1.2px)}to{transform:translateX(1.2px)}}
@keyframes bow{from{transform:translate(-26px,14px)}to{transform:translate(28px,-15px)}}
@keyframes look{0%,40%{transform:translate(0,0)}50%,90%{transform:translate(-6px,3px)}100%{transform:translate(0,0)}}
@keyframes ouch{0%{transform:translate(0,0)}8%{transform:translate(9px,-5px) rotate(5deg)}16%{transform:translate(-6px,3px) rotate(-3deg)}26%{transform:translate(3px,-1px)}36%,100%{transform:translate(0,0)}}
@keyframes puff{from{transform:scale(1);opacity:.9}to{transform:translate(-16px,-24px) scale(1.7);opacity:0}}
@keyframes pix{from{transform:scale(0);opacity:0}to{transform:scale(1);opacity:1}}
@keyframes float{from{transform:translateY(8px) rotate(-14deg)}to{transform:translateY(-14px) rotate(16deg)}}
@keyframes sing{from{transform:translateY(0) rotate(-1.5deg)}to{transform:translateY(-5px) rotate(1.5deg)}}
@keyframes breath{from{transform:scaleY(1)}to{transform:scaleY(1.018)}}
@keyframes swim{0%{transform:translateX(-80px)}100%{transform:translateX(330px)}}
@keyframes swim2{0%{transform:translateX(330px) scaleX(-1)}100%{transform:translateX(-60px) scaleX(-1)}}
@keyframes wavex{from{transform:translateX(0)}to{transform:translateX(40px)}}
@keyframes wavey{from{transform:translateX(48px)}to{transform:translateX(0)}}
@keyframes rock{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
@keyframes walk{from{transform:translateY(0) rotate(-3deg)}to{transform:translateY(-3px) rotate(3deg)}}
@keyframes snow{from{transform:translate(0,-290px)}to{transform:translate(18px,290px)}}
@keyframes beat{0%,55%{transform:rotate(-26deg)}75%{transform:rotate(6deg)}100%{transform:rotate(-26deg)}}
@keyframes clapl{0%,55%{transform:translateX(-9px)}75%{transform:translateX(3px)}100%{transform:translateX(-9px)}}
@keyframes clapr{0%,55%{transform:translateX(9px)}75%{transform:translateX(-3px)}100%{transform:translateX(9px)}}
@keyframes key{0%,60%{transform:translateY(0)}78%{transform:translateY(6px)}100%{transform:translateY(0)}}
@keyframes dig{0%{transform:rotate(-14deg)}50%{transform:rotate(14deg)}100%{transform:rotate(-14deg)}}
@keyframes plunge{0%,15%{transform:translate(0,-24px) rotate(0)}70%{transform:translate(26px,76px) rotate(96deg);opacity:1}85%,100%{transform:translate(28px,98px) rotate(110deg);opacity:0}}
@keyframes swimm{0%{transform:translate(-6px,2px)}50%{transform:translate(8px,-4px)}100%{transform:translate(-6px,2px)}}
@keyframes soar{0%{transform:translate(70px,74px)}50%{transform:translate(180px,34px) scale(1.15)}100%{transform:translate(70px,74px)}}
@keyframes gallop{0%{transform:translateY(0) rotate(-3deg)}50%{transform:translateY(-6px) rotate(4deg)}100%{transform:translateY(0) rotate(-3deg)}}
@keyframes crowd{from{transform:translateY(0)}to{transform:translateY(-5px)}}
@keyframes glow{from{transform:scale(.94)}to{transform:scale(1.06)}}
@keyframes hat{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}'''
ANI={'bob':'bob 1.6s ease-in-out infinite alternate','sway':'sway 2.6s ease-in-out infinite alternate','beam':'beam 3.2s ease-in-out infinite alternate','twinkle':'twinkle 1.3s ease-in-out infinite alternate','spinslow':'spin 16s linear infinite','drift':'drift 5s ease-in-out infinite alternate','jit':'jit .5s linear infinite','ring':'ring 1.1s ease-out infinite','rise':'rise 2.6s ease-out infinite','shake':'shake .28s linear infinite','mouth':'mouth .22s ease-in-out infinite alternate','chomp':'chomp 1.3s ease-in infinite','fall':'fall 2.4s cubic-bezier(.4,0,.9,.7) infinite','wave':'wave .5s ease-in-out infinite alternate','arrow':'arrow 2.4s ease-in infinite','march':'march 1.6s linear infinite','pulse':'pulse 1.5s ease-out infinite','pulse2':'pulse2 .8s ease-in-out infinite alternate','blob':'blob 1.7s ease-in-out infinite alternate','drop':'drop 2.6s ease-in infinite','vib':'vib .07s linear infinite alternate','bow':'bow 1.1s ease-in-out infinite alternate','look':'look 4s ease-in-out infinite','ouch':'ouch 3s 1s ease-out infinite both','puff':'puff 1.8s ease-out infinite','pix':'pix .35s cubic-bezier(.3,1.6,.5,1) both','float':'float 2.8s ease-in-out infinite alternate','sing':'sing .7s ease-in-out infinite alternate','breath':'breath 1.8s ease-in-out infinite alternate','swim':'swim 14s linear infinite','swim2':'swim2 18s linear infinite','wavex':'wavex 2.4s linear infinite','wavex2':'wavey 3s linear infinite','rock':'rock 2s ease-in-out infinite alternate','walk':'walk .45s ease-in-out infinite alternate','snow':'snow 9s linear infinite','beat':'beat .6s ease-in infinite','clapl':'clapl .6s ease-in infinite','clapr':'clapr .6s ease-in infinite','key':'key .9s ease-in infinite','dig':'dig .9s ease-in-out infinite','plunge':'plunge 2.4s ease-in infinite','swimm':'swimm 1.6s ease-in-out infinite','soar':'soar 9s ease-in-out infinite','gallop':'gallop .55s ease-in-out infinite','crowd':'crowd .6s ease-in-out infinite alternate','glow':'glow 2.4s ease-in-out infinite alternate','hat':'hat 1.8s ease-in-out infinite alternate'}
ORIG={'sway':'50% 100%','breath':'50% 100%','sing':'50% 100%','walk':'50% 100%','rock':'50% 100%','chomp':'0% 100%','dig':'50% 60%','beat':'100% 0%','hat':'50% 100%','blob':'50% 100%'}
