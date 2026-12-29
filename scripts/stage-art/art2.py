from art import *
# 11 Moon
b='<rect width="358" height="290" fill="#1b2350"/>'+stars(ST)+''.join(at(x,y,G('spinslow',f'<path d="M0 -9L2.4 -2.4L9 0L2.4 2.4L0 9L-2.4 2.4L-9 0L-2.4 -2.4Z" fill="#ffe07a"/>',-i)) for i,(x,y) in enumerate([(40,60),(128,24),(96,110),(334,206)]))
b+='<path d="M0 256Q50 236 110 250T230 246T358 252V290H0Z" fill="#0f1535"/>'
b+='<g transform="translate(236 128)"><circle r="104" fill="#ffe9b0" opacity=".14"/>'+G('{{ shake }}','<circle r="88" fill="#f3d98c"/><path d="M-60 -64A88 88 0 0 0 40 78A92 92 0 0 1 -60 -64Z" fill="#dcb964"/><circle cx="50" cy="-44" r="9" fill="#e6c877"/><circle cx="-48" cy="44" r="12" fill="#cfa953"/><circle cx="58" cy="26" r="7" fill="#e6c877"/><path d="M-6 -14Q-22 14 -4 20Q10 22 12 14" stroke="#a87f34" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M-48 -34Q-34 -46 -20 -36M16 -36Q32 -48 48 -32" stroke="#a87f34" stroke-width="6" stroke-linecap="round" fill="none"/><ellipse cx="32" cy="-14" rx="14" ry="11" fill="#fff"/><g class="look"><circle cx="30" cy="-13" r="6.5" fill="#1f2421"/></g>'
 +OP('m0','<ellipse cx="-34" cy="-14" rx="14" ry="11" fill="#fff"/><g class="look"><circle cx="-36" cy="-13" r="6.5" fill="#1f2421"/></g><path d="M-28 44Q4 62 34 40" stroke="#8a5a2a" stroke-width="6" stroke-linecap="round" fill="none"/>',.15)+OP('m1','<path d="M-26 54Q4 28 34 52Q6 44 -26 54Z" fill="#8a3a2a" stroke="#8a3a2a" stroke-width="5" stroke-linejoin="round"/><path d="M-54 -20Q-58 6 -46 10Q-48 34 -36 40Q-28 30 -30 10Q-12 4 -14 -18Z" fill="#fff6e0"/><path d="M36 2Q32 14 38 18Q44 14 40 2Z" fill="#6cbcff"/>',.15))+'</g>'
cap='<path d="M-34 -13H10Q34 -10 36 0Q34 10 10 13H-34Z" fill="#c9763f"/><path d="M-34 -13H-24V13H-34ZM-6 -13H0V13H-6Z" fill="#8f4a22"/><circle cx="12" cy="0" r="5" fill="#ffe07a"/><path d="M-28 -8H4" stroke="#f0a86c" stroke-width="4" stroke-linecap="round"/>'
b+=f'<g style="transform: {{{{ cap }}}}; opacity: {{{{ co }}}}; transition: transform 1.1s cubic-bezier(.45,0,.9,.6), opacity .2s">{cap}</g>'
b+='<g transform="translate(20 262) rotate(-38)"><path d="M-14 -22H92Q100 -22 100 -26V26Q100 22 92 22H-14Q-32 20 -32 0T-14 -22Z" fill="#5b6694"/><rect x="88" y="-27" width="13" height="54" rx="6" fill="#7c88ba"/><path d="M8 -22V22M44 -22V22" stroke="#7c88ba" stroke-width="7"/></g><circle cx="42" cy="272" r="26" fill="#8f4a22"/><circle cx="42" cy="272" r="8" fill="#ffb974"/><path d="M42 248V296M18 272H66" stroke="#6b3314" stroke-width="5"/>'
b+=OP('m1',''.join(at(x,y,G('puff',f'<circle r="{r}" fill="#dfe3f5"/>',i*.2)) for i,(x,y,r) in enumerate([(112,190,13),(132,176,9),(118,168,7)])))
art('moon-rocket-eye','Topla fırlatılan mermi biçimli kapsül ve yüzü olan Ay','#1b2350',b,('tap',['Topu ateşle','Baştan çek']),
 pick(["Altı gökbilimci mermi biçimli bir kapsüle bindi. Ay hiçbir şeyden habersiz.","Tam isabet! Sinemanın en ünlü karelerinden biri böyle doğdu."])+"return {say:S[v],m0:v?0:1,m1:v,co:1,shake:v?'ouch':'bob',cap:v?'translate(196px,108px) rotate(16deg)':'translate(86px,210px) rotate(-38deg)'};",1)

# 12 Emoji
px={'smile':["....####....","..########..",".##########.",".##o####o##.","###o####o###","############","############","##o######o##",".##o####o##.",".###oooo###.","..########..","....####...."],
'umb':[".....#......","...#####....",".#########..","###########.","#..#.#.#..#.",".....o......",".....o......",".....o......",".....o......",".....o..o...","......oo....","............"],
}
def pixels(kind,c1,c2,cls): 
    out=''
    for y,row in enumerate(px[kind]):
        for x,ch in enumerate(row):
            if ch!='.': out+=f'<rect class="{cls}" style="animation-delay: {(x+y)*.045:.2f}s" x="{95+x*14}" y="{54+y*14}" width="13" height="13" rx="2.5" fill="{c1 if ch=="#" else c2}"/>'
    return out
b='<rect width="358" height="290" fill="#1e6fd0"/>'+G('drift','<circle cx="30" cy="250" r="54" fill="#2b84ea"/><circle cx="338" cy="44" r="66" fill="#2b84ea"/>')
tile=lambda w,ch,s,c: f'<rect x="{-w/2}" y="-62" width="{w}" height="124" rx="28" fill="{c}"/><rect x="{-w/2}" y="-62" width="{w}" height="112" rx="28" fill="#fff"/>'+f'<text x="0" y="22" font-size="66" font-weight="700" fill="#1f2421" text-anchor="middle" font-family="Hiragino Sans, Noto Sans JP, sans-serif">{ch}</text>'
b+=OP('w0','<g transform="translate(179 122)">'+MV('ta',G('bob',tile(104,'絵','e','#ff9c8e')))+MV('tb',G('bob',tile(164,'文字','moji','#7fdccf'),-1.4))+'</g><g transform="translate(179 218)">'+MV('ta',T(0,0,'e',26)+T(0,24,'resim',17,'#cfe6ff',700))+MV('tb',T(0,0,'moji',26)+T(0,24,'karakter',17,'#cfe6ff',700))+'</g>')
b+=OP('w1','<rect x="83" y="42" width="192" height="192" rx="24" fill="#0f2f5c"/>'+''.join(f'<rect x="{95+x*14}" y="{54+y*14}" width="13" height="13" rx="2.5" fill="#1a4275"/>' for x in range(12) for y in range(12)))
b+='<sc-if value="{{ p1 }}" hint-placeholder-val="{{ false }}"><g>'+pixels('smile','#ffe04a','#1f2421','pix')+'</g></sc-if><sc-if value="{{ p2 }}" hint-placeholder-val="{{ false }}"><g>'+pixels('umb','#ff705d','#ffe07a','pix')+'</g></sc-if>'
b+=OP('w1',T(179,264,'12 × 12 piksel',18))
art('emoji-language','Japonca iki sözcük birleşip piksel piksel bir yüze dönüşüyor','#1e6fd0',b,('tap',['Birleştir','Piksellere dök','Bir tane daha','Baştan']),
 pick(['絵 "resim" demek, 文字 ise "karakter".','Yan yana gelince: e + moji = emoji.','İlk emojiler 12\'ye 12 kareye sığıyordu.','Hava durumu da emojiydi. Bu şemsiye bizim çizimimiz.'])+"const j=v>=1;return {say:S[v],ta:j?'translateX(-79px)':'translateX(-104px)',tb:j?'translateX(47px)':'translateX(76px)',w0:v<2?1:0,w1:v>=2?1:0,p1:v===2,p2:v===3};",2)

# 13 Carroll
b='<rect width="358" height="290" fill="{{ wall }}" style="transition: fill .5s"/><rect x="0" y="232" width="358" height="58" fill="#7a4a2a"/><path d="M0 232H358" stroke="#5e361c" stroke-width="6"/>'
b+='<rect x="22" y="28" width="72" height="96" rx="36" fill="{{ sky }}" style="transition: fill .5s"/>'+OP('day','<circle cx="58" cy="66" r="15" fill="#fff0a8"/>')+OP('ngt','<path d="M64 48A18 18 0 1 0 76 78A15 15 0 0 1 64 48Z" fill="#fff6d0"/><circle cx="40" cy="98" r="2" fill="#fff"/><circle cx="80" cy="102" r="1.6" fill="#fff"/>')+'<path d="M58 28V124M22 78H94" stroke="#f0e2c8" stroke-width="5"/><rect x="22" y="28" width="72" height="96" rx="36" fill="none" stroke="#f0e2c8" stroke-width="7"/>'
b+='<rect x="120" y="24" width="222" height="164" rx="12" fill="#a06a3c"/><rect x="130" y="34" width="202" height="144" rx="6" fill="#24553f"/>'
ch='stroke="#eaf6ee" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" fill="none"'
b+=OP('eq',T(231,72,'a² + b² = c²',25,'#eaf6ee',600)+f'<path d="M158 156L158 96L232 156Z" {ch}/><path d="M158 146h10v10" {ch}/><circle cx="286" cy="126" r="28" {ch}/><path d="M286 126L306 107" {ch}/>'+T(292,142,'r',16,'#eaf6ee',600))
rabbit=f'<path d="M-14 -44Q-30 -92 -14 -96Q-2 -92 -4 -48M4 -48Q6 -96 20 -92Q30 -84 14 -44" {ch}/><path d="M-22 -26Q-22 -50 0 -50T22 -26Q20 -6 0 -6T-22 -26Z" {ch}/><path d="M-22 26Q-24 -2 -8 -6M8 -6Q24 -2 22 26H-22" {ch}/><circle cx="-8" cy="-30" r="2.6" fill="#eaf6ee"/><circle cx="8" cy="-30" r="2.6" fill="#eaf6ee"/><path d="M-4 -20L0 -16L4 -20" {ch}/><path d="M20 6Q34 0 40 8" {ch}/><circle cx="46" cy="18" r="11" {ch}/><path d="M46 18V11M46 18L51 20" {ch}/>'
cat=f'<path d="M-32 0Q0 34 32 0Q0 14 -32 0Z" {ch}/><path d="M-20 7V13M-10 10V18M0 11V20M10 10V18M20 7V13" {ch}/><circle cx="-16" cy="-20" r="5" {ch}/><circle cx="16" cy="-20" r="5" {ch}/>'
b+=OP('ali',at(188,146,G('bob',rabbit))+at(284,104,G('grin',cat)))
b+=OP('ngt',''.join(at(x,y,G('float',f'<rect x="-13" y="-18" width="26" height="36" rx="5" fill="#fff"/>'+T(0,8,s,22,c),-i*.9)) for i,(x,y,s,c) in enumerate([(34,164,'♥','#e2453a'),(322,212,'♠','#1f2421'),(290,250,'♦','#e2453a')])))
b+=at(108,270,man(top='#2b2d3f',leg='#1f2030',hair='#5b3a24',arms='fwd',hat=''),1.42)+at(108,270,'<path d="M-4 -64L0 -58L4 -64V-54L0 -58L-4 -54Z" fill="#fff"/>',1.42)
b+='<path d="M155 188L163 183" stroke="#fff" stroke-width="6" stroke-linecap="round"/>'
b+=OP('ngt',at(108,270,G('hat','<path d="M-20 -90H20" stroke="#3b2358" stroke-width="7" stroke-linecap="round"/><path d="M-13 -92L-17 -126H17L13 -92Z" fill="#5b3a8e"/><path d="M-14 -99H14" stroke="#ff9c8e" stroke-width="7"/>'),1.42))
art('lewis-carroll-job','Gündüz formül, gece Alice çizen bir matematik hocası','#f0c98a',b,('slide','Saat',9,23,1,''),
 "const n=Math.min(1,Math.max(0,(v-15)/4));return {vLabel:String(v).padStart(2,'0')+':00',eq:(1-n).toFixed(2),ali:n.toFixed(2),day:v<18?1:0,ngt:v>=19?1:0,wall:v<16?'#f0c98a':v<19?'#d98a5c':'#4a3a78',sky:v<16?'#8fd3ff':v<19?'#ff9a5c':'#1b2350',say:v<16?'Gündüz: Charles Dodgson, Oxford\\'da matematik hocası.':v<19?'Akşam oluyor. Formüllerin arasından kulaklar çıkıyor.':'Gece: Lewis Carroll. Aynı kişi, başka bir ad.'};",21)

# 14 Anthem
b='<rect width="358" height="290" fill="#4aa8e8"/><path d="M0 96Q179 60 358 96V190H0Z" fill="#2d6fa8"/>'+''.join(f'<circle class="crowd" style="animation-delay: {-(i*7%11)*.17:.2f}s" cx="{(i*31)%350+6}" cy="{104+(i*17)%70}" r="6.5" fill="{["#ffd97a","#ff9c8e","#fff","#ebc1ff","#8ed462"][i%5]}"/>' for i in range(54))
b+='<path d="M0 184H358V290H0Z" fill="#5fc36a"/><path d="M0 184H60V290H0ZM120 184H180V290H120ZM240 184H300V290H240Z" fill="#54b35f"/><path d="M0 188H358" stroke="#fff" stroke-width="5"/>'
hr=['#1f1712','#7a4a2a','#2a1a14']; sk=['#c98a5e','#f0bd98','#e0a478']
for o,mo,top,leg,band in [('a0','open','#e2352b','#fff','#fff'),('a1','shut','#c8102e','#1c2f6b','#ffc400')]:
    b+=OP(o,''.join(at(x,276,G('sing' if o=='a0' else 'breath',man(skin=sk[i],top=top,leg=leg,hair=hr[i],mouth=mo,arms='down')+f'<path d="M-13 -44H13" stroke="{band}" stroke-width="6"/>',-i*.3),1.42) for i,x in enumerate([84,179,274])),.25)
for i,(x,y,c) in enumerate([(30,150,'#fff'),(332,140,'#ffe07a'),(130,120,'#ffe07a'),(228,124,'#fff')]): b+=at(x,y,G('rise',note(c),i*.7))
b+=OP('a0',at(179,48,G('sing','<path d="M-118 -26H118Q132 -26 132 -12V12Q132 26 118 26H14L0 42L-14 26H-118Q-132 26 -132 12V-12Q-132 -26 -118 -26Z" fill="#fff"/>'+T(0,7,'Korkma, sönmez…',22,'#c9341f'))))
b+=OP('a1',at(179,48,G('breath','<path d="M-46 -26H46Q60 -26 60 -12V12Q60 26 46 26H14L0 42L-14 26H-46Q-60 26 -60 12V-12Q-60 -26 -46 -26Z" fill="#fff"/>'+''.join(G('twinkle',f'<circle cx="{x}" cy="0" r="6" fill="#1c2f6b"/>',i*.3) for i,x in enumerate([-22,0,22])))))
art('anthem-without-words','Marş çalarken söyleyen Türk, susan İspanyol futbolcular','#4aa8e8',b,('steps',['Türkiye','İspanya']),
 pick(['İstiklal Marşı çalıyor, takım hep bir ağızdan söylüyor.','Marcha Real çalıyor. Kimse unutmadı: söylenecek söz yok.'])+"return {say:S[v],a0:v===0?1:0,a1:v===1?1:0};",1)

# 15 Everest: 0.0136 px/m
b='<rect width="358" height="290" fill="#a9e0ff"/><circle cx="318" cy="36" r="20" fill="#fff0a8"/>'+G('drift','<path d="M40 56h40a11 11 0 0 0 0 -22a17 17 0 0 0 -31 -4a13 13 0 0 0 -9 26Z" fill="#fff"/>')
b+='<path d="M0 132H358V290H0Z" fill="#2f9be0"/><path d="M0 178H358V290H0Z" fill="#1f6fb8"/><path d="M0 222H358V290H0Z" fill="#164a86"/><path d="M0 256H358V290H0Z" fill="#0e2f5c"/>'
b+=G('swim',at(48,160,'<path d="M-14 0Q0 -11 14 0Q0 11 -14 0ZM-12 0L-22 -8V8Z" fill="#ffb974"/><circle cx="7" cy="-2" r="1.8" fill="#1f2421"/>'))
b+='<g style="transform: {{ m }}; transition: transform .25s linear"><path d="M-78 0L-44 -52L-30 -44L-6 -96L4 -120L20 -88L34 -70L46 -46L80 0Z" fill="#8f7fa8"/><path d="M4 -120L20 -88L34 -70L46 -46L80 0H22L10 -44Z" fill="#6f5f8c"/><path d="M-16 -74L4 -120L25 -82L14 -74L6 -86L-3 -70Z" fill="#fff"/></g>'
b+='<rect y="132" width="358" height="158" fill="#1f6fb8" opacity=".38"/>'
b+='<path d="M0 214Q60 222 88 252L98 281H260L270 252Q300 220 358 212V290H0Z" fill="#0a1d3d"/>'
b+=at(38,196,G('swim2','<path d="M-10 0Q0 -8 10 0Q0 8 -10 0ZM-9 0L-16 -6V6Z" fill="#7fdccf"/>'))+at(70,240,G('bob','<ellipse rx="13" ry="10" fill="#3a5a8c"/><path d="M4 -9Q12 -24 22 -16" stroke="#3a5a8c" stroke-width="2.5" fill="none"/><path d="M8 3l3 5 3 -5" fill="#fff"/><circle cx="6" cy="-2" r="2" fill="#fff"/>')+G('twinkle','<circle cx="23" cy="-15" r="5" fill="#ffe07a"/>'))
b+=OP('bu',''.join(at(x,y,G('rise',f'<circle r="{r}" fill="none" stroke="#dff3ff" stroke-width="2"/>',i*.5)) for i,(x,y,r) in enumerate([(150,196,5),(204,204,4),(176,190,6)])))
b+='<g class="wavex"><path d="M-40 132'+''.join('q10 -7 20 0t20 0' for _ in range(12))+'" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/></g>'+at(62,130,G('rock','<path d="M-26 0H28L20 13H-18Z" fill="#e2453a"/><path d="M-10 0V-14H12V0Z" fill="#fff"/><path d="M4 -14V-24H11V-14Z" fill="#1f2421"/>'))
b+=OP('la','<path d="M282 134V158" stroke="#fff" stroke-width="3"/><path d="M276 134H288M276 159H288" stroke="#fff" stroke-width="3" stroke-linecap="round"/>'+T(293,152,'≈ 2 km',14,'#fff',800,'start')+'<path d="M196 160H274" stroke="#fff" stroke-width="2" stroke-dasharray="2 5"/>')
art('everest-in-trench','Mariana Çukuru\'na indirilen Everest','#a9e0ff',b,('slide','Dağı indir',0,10935,1,' m'),
 "const peak=8849-v,f=n=>Math.round(Math.abs(n)/10)*10;return {vLabel:v.toLocaleString('tr-TR')+' m',m:`translate(180px,${(132+v*.0136).toFixed(1)}px)`,bu:v>1500?1:0,la:v>10700?1:0,say:v<200?'Everest deniz kıyısında: 8.849 metre.':peak>150?'Suyun üstünde kalan: '+f(peak).toLocaleString('tr-TR')+' metre.':peak>-150?'Zirve tam su yüzeyinde. Daha dibe var!':v<10700?'Zirvenin üstünde '+f(peak).toLocaleString('tr-TR')+' metre su.':'Dibe oturdu. Zirvesi hâlâ 2 kilometre suyun altında.'};",10935)

# 16 Yol
b='<rect width="358" height="290" fill="#c9dcee"/><path d="M96 150L160 72L200 122L254 92L358 150V200H96Z" fill="#8fa8c8"/><path d="M254 92L236 102L248 101L256 108L264 101L276 104ZM160 72L142 94L156 92L166 98L178 90Z" fill="#fff"/><path d="M0 176Q180 150 358 172V290H0Z" fill="#eef5fb"/><path d="M78 250Q180 236 250 206T358 180V196Q300 208 262 226T140 290H60Z" fill="#cfdeec"/>'
b+=at(318,176,G('sway','<path d="M0 0V-34M0 -16L-11 -28M0 -20L10 -32" stroke="#6b5a50" stroke-width="5" stroke-linecap="round"/>'))
cl=['#c9584a','#3f6fa8','#7a8c3a','#8e5a8c','#d9963f']
for i in range(5): b+=f'<g style="transform: {{{{ p{i} }}}}; opacity: {{{{ po{i} }}}}; transition: transform .6s ease-in-out, opacity .3s">'+G('walk',man(top=cl[i],leg='#3a3f4a',hair='#2a1f1a',mouth='shut',arms='down',hat='<path d="M-14 -84Q0 -104 14 -84Z" fill="#4a4e58"/><path d="M8 -84H20" stroke="#4a4e58" stroke-width="5" stroke-linecap="round"/>'),-i*.22)+'</g>'
b+='<path d="M0 60H92V290H0Z" fill="#6d7480"/><path d="M0 60H92V76H0Z" fill="#565c68"/><path d="M0 108H92M0 150H28M0 192H28M0 234H28M46 76V108" stroke="#5f6672" stroke-width="4"/><rect x="28" y="142" width="54" height="116" rx="8" fill="{{ dr }}" style="transition: fill .5s"/><path d="M0 46Q12 38 24 46T48 46T72 46T92 46" stroke="#3a3f4a" stroke-width="3" fill="none"/>'
b+='<g style="transform: {{ gate }}; transition: transform .7s ease-in-out"><path d="M34 142V258M46 142V258M58 142V258M70 142V258M28 176H82M28 224H82" stroke="#2f333c" stroke-width="5"/></g><path d="M0 108H28V290H0Z" fill="#6d7480"/><path d="M0 150H28M0 192H28M0 234H28" stroke="#5f6672" stroke-width="4"/>'
b+=''.join(at((i*53)%350,(i*71)%280,G('snow',f'<circle r="{2+i%3}" fill="#fff"/>',-(i*.83)%6)) for i in range(18))
b+='<g transform="translate(300 40)"><rect x="-40" y="-26" width="80" height="58" rx="14" fill="#fff"/><path d="M-40 -8V-14Q-40 -26 -28 -26H28Q40 -26 40 -14V-8Z" fill="#ff705d"/><text x="0" y="22" font-size="24" font-weight="800" fill="#1f2421" text-anchor="middle" font-family="Onest, system-ui, sans-serif">{{ day }}</text></g>'
art('yol-palme-dor','Karlı yolda bir haftalık izne çıkan beş mahkûm','#c9dcee',b,('slide','İzin günleri',0,7,1,''),
 "const f=Math.sin(Math.PI*v/7),o={vLabel:v===0?'Kapı kapalı':v+'. gün',day:v===0?'—':v+'/7',dr:v===0||v===7?'#3a3f4a':'#ffd98a',gate:v===0||v===7?'translateX(0px)':'translateX(-58px)',say:v===0?'Beş mahkûm bir haftalık izin bekliyor.':v<3?'Kapı açıldı. Beşi de evin yolunu tutuyor.':v<5?'Her biri başka bir şehirde, ama dışarısı da özgür değil.':v<7?'Dönüş günü yaklaşıyor.':'İzin bitti. Yılmaz Güney bu öyküyü bir hücrede yazdı.'};for(let i=0;i<5;i++){const t=v===0||v===7?0:.12+i*.13+f*.3;const x=70+t*250,s=1.12-t*.55;o['p'+i]=`translate(${x.toFixed(0)}px,${(258-t*62).toFixed(0)}px) scale(${s.toFixed(2)})`;o['po'+i]=t?1:0}return o;",2)

# 17 Turkish March
b='<rect width="358" height="290" fill="#a8324a"/><path d="M0 0H358V20Q330 44 300 20Q270 44 240 20Q210 44 179 20Q150 44 120 20Q90 44 60 20Q30 44 0 20Z" fill="#ffc94a"/>'
bork='<path d="M-14 -88Q-16 -124 2 -126Q20 -126 18 -100L16 -64Q10 -82 14 -90Z" fill="#fff6e0"/><path d="M-14 -88H14" stroke="#ffc94a" stroke-width="7" stroke-linecap="round"/><path d="M-9 -73Q-4 -78 0 -74Q4 -78 9 -73" stroke="#3a2a22" stroke-width="3.5" stroke-linecap="round" fill="none"/>'
b+=at(84,186,OP('lo',G('{{ lc }}',man(top='#2f7f5f',leg='#ffc94a',arms='fwd',mouth='',hat=bork)+'<circle cx="20" cy="-38" r="25" fill="#7a3215"/><circle cx="20" cy="-38" r="19" fill="#ffedd0"/>')+G('{{ stick }}','<path d="M44 -66L26 -44" stroke="#3a2a22" stroke-width="5" stroke-linecap="round"/><circle cx="26" cy="-44" r="6" fill="#3a2a22"/>')),1.12)
b+=at(172,186,OP('lo',G('{{ lc }}',man(top='#e0662f',leg='#fff0c8',arms='fwd',mouth='',hat=bork),-.2)+at(26,-54,G('{{ cl }}','<ellipse cx="-6" cy="0" rx="6" ry="20" fill="#ffc94a"/>'))+at(36,-54,G('{{ cr }}','<ellipse cx="0" cy="0" rx="6" ry="20" fill="#ffe07a"/>'))),1.12)
b+=at(272,186,OP('ro',G('{{ rc }}',man(top='#6a4a9e',leg='#ffc94a',arms='fwd',mouth='',hat=bork)+'<path d="M6 -70L44 -50" stroke="#7a3f1c" stroke-width="6" stroke-linecap="round"/><path d="M40 -60L58 -52L50 -38L38 -50Z" fill="#ffc94a"/>')+OP('rn',''.join(at(x,y,G('rise',note(c),i*.5)) for i,(x,y,c) in enumerate([(52,-86,'#fff'),(30,-116,'#ffe07a')])))),1.12)
b+='<path d="M0 186H358V290H0Z" fill="#2a1a22"/><path d="M0 186H358V196H0Z" fill="#ffc94a"/>'
for i in range(12):
    hole='kl' if i<6 else 'kr'; b+=f'<g class="{{{{ {hole} }}}}" style="animation-delay: {(-(i*5%7)*.13):.2f}s"><rect x="{8+i*28.6:.1f}" y="200" width="26.6" height="84" rx="5" fill="#fff"/><rect x="{8+i*28.6:.1f}" y="276" width="26.6" height="8" rx="4" fill="#d9d2dc"/></g>'
for i in [0,1,3,4,5,7,8,10]: b+=f'<rect x="{27+i*28.6:.1f}" y="200" width="17" height="48" rx="4" fill="#1f1319"/>'
b+=OP('la',f'<rect x="8" y="200" width="169.6" height="84" rx="6" fill="none" stroke="#ff705d" stroke-width="5"/>')+OP('ra','<rect x="179.6" y="200" width="169.6" height="84" rx="6" fill="none" stroke="#6cbcff" stroke-width="5"/>')
art('mozart-turkish-march','Piyano tuşlarının üstünde çalan mehter takımı','#a8324a',b,('steps',['Sol el','Sağ el','İki el']),
 pick(['Sol el davul ve zil gibi vuruyor: güm, çın, güm, çın.','Sağ el tiz ezgiyi taşıyor, zurnanın yerinde.','İkisi birlikte: tek piyanodan koca bir bando.'])+"const l=v!==1,r=v!==0;return {say:S[v],lo:l?1:.35,ro:r?1:.35,lc:l?'bob':'still',rc:r?'bob':'still',stick:l?'beat':'still',cl:l?'clapl':'still',cr:l?'clapr':'still',kl:l?'key':'still',kr:r?'key':'still',la:l?1:0,ra:r?1:0,rn:r?1:0};",2)

# 18 Monte Cristo
b='<rect width="358" height="290" fill="#1d2a55"/>'+stars(ST)+'<circle cx="300" cy="54" r="24" fill="#fff0c8"/><circle cx="291" cy="48" r="20" fill="#1d2a55"/>'
b+='<path d="M296 196L312 172L330 180L344 166L358 184V200H296Z" fill="#16204a"/>'+OP('isl',G('twinkle','<path d="M326 146V164M317 155H335M320 149L332 161M332 149L320 161" stroke="#ffe07a" stroke-width="3" stroke-linecap="round"/>'))
b+='<path d="M8 96H26V84H42V96H60V84H76V96H100V70H112V58H124V70H140V58H152V70H168V58H180V70H192V96H214V84H230V96H240V214H8Z" fill="#8a7f94"/><path d="M8 118H240" stroke="#756a80" stroke-width="5"/><path d="M134 88h12v18h-12z" fill="#ffd98a"/>'
b+='<rect x="20" y="136" width="88" height="68" rx="8" fill="#3a3046"/><rect x="148" y="136" width="82" height="68" rx="8" fill="#3a3046"/><path d="M36 144V160M44 144V160M52 144V160" stroke="#8fa8e0" stroke-width="4"/>'
b+='<g><rect x="104" y="176" width="48" height="24" rx="6" fill="{{ tu }}" style="transition: fill .5s"/></g><path d="M112 140V170M122 140V170M132 140V170M142 140V170M108 154H148" stroke="#756a80" stroke-width="3"/>'
b+=''.join(f'<path d="M{66+(i%5)*7} {146+(i//5)*12}v8" stroke="#cfc6da" stroke-width="2.4" stroke-linecap="round"/>' for i in range(14) if True)
b+='<path d="M0 214L18 206H236L262 226L276 290H0Z" fill="#4a4058"/>'
D=dict(top='#c9a86a',leg='#8a6a3a',hair='#4a2f1c')
b+=OP('s0',at(56,203,G('breath',man(**D,mouth='shut')),.62))+OP('s1',at(122,200,G('dig','<g transform="rotate(78)">'+man(**D,mouth='')+'</g>'),.5)+at(186,203,G('bob',man(top='#e6dff0',leg='#b8aec8',hair='#e9e6f0',arms='wave',hat='<path d="M-12 -76Q-12 -48 0 -46T12 -76Q0 -68 -12 -76Z" fill="#fff"/>')),.62))
b+=OP('s2',at(252,176,G('plunge','<path d="M-14 -34Q-20 0 -12 26Q0 34 12 26Q20 0 14 -34Q0 -26 -14 -34Z" fill="#d9c49a"/><path d="M-12 -32Q0 -26 12 -32L8 -44H-8Z" fill="#c4ab7a"/><path d="M-13 -33H13" stroke="#8a6a3a" stroke-width="4"/>')))
sea=lambda y,c,cl:f'<g class="{cl}"><path d="M-60 {y}'+''.join('q12 -9 24 0t24 0' for _ in range(11))+f'V300H-60Z" fill="{c}"/></g>'
b+='<path d="M232 236L262 226L290 290H200Z" fill="#4a4058"/>'+f'<g transform="translate(300 0)">'+'</g>'+sea(236,'#2f6fb0','wavex')
b+=OP('s3','<g transform="translate(284 246)">'+G('swimm','<circle cx="0" cy="-12" r="11" fill="#eab48c"/><path d="M-11 -13Q-11 -26 0 -26T11 -13Q4 -20 -11 -13Z" fill="#4a2f1c"/><path d="M12 -2Q22 -22 32 -8" stroke="#c9a86a" stroke-width="7" stroke-linecap="round" fill="none"/>')+'</g>')+sea(254,'#24568f','wavex2')
art('monte-cristo-author','Ada kalesindeki hücre, tünel ve denize kaçış','#1d2a55',b,('steps',['Hücre','Tünel','Çuval','Deniz']),
 pick(['Edmond Dantès suçsuz yere If Kalesi\'nde. Duvarda 14 çentik, 14 yıl.','Yan hücredeki rahip Faria tünel kazarken onun hücresine çıkar.','Faria ölünce Dantès ceset çuvalına girer. Gardiyanlar onu denize atar.','Özgür! Şimdi sırada define ve sabırlı bir intikam var.'])+"const o={say:S[v],tu:v>=1?'#1a1424':'#8a7f94',isl:v===3?1:.25};for(let i=0;i<4;i++)o['s'+i]=v===i?1:0;return o;",1)

# 19 Troy
LY=[('IX','#e9c98a'),('VIII','#dcb06e'),('VII','#cf955a'),('VI','#bd7c4a'),('V','#aa673f'),('IV','#965537'),('III','#824730'),('II','#6f3b2a'),('I','#5a2f24')]
b='<rect width="358" height="290" fill="#9fdcff"/>'+G('drift','<path d="M30 40h36a10 10 0 0 0 0 -20a15 15 0 0 0 -28 -3a12 12 0 0 0 -8 23Z" fill="#fff"/>')+'<circle cx="320" cy="34" r="18" fill="#fff0a8"/>'
b+='<path d="M0 104Q90 84 179 86T358 102V290H0Z" fill="#8cc865"/>'
things=['<path d="M-26 9V-7H-20V9M-8 9V-7H-2V9M10 9V-7H16V9M-30 -8H22" stroke="#fff6e0" stroke-width="4" fill="none"/>','<path d="M-9 -8H9L6 8H-6ZM-9 -5H-14V2H-7M9 -5H14V2H7" stroke="#8f3a22" stroke-width="3" fill="#d9663f"/>','<path d="M-28 8L-14 -8L0 8L14 -8L28 8" stroke="#ff705d" stroke-width="4" fill="none"/>','<path d="M-34 8V-7H-14V8ZM-12 8V-7H10V8ZM12 8V-7H32V8Z" fill="#f0dcb8"/>','<ellipse rx="13" ry="8" fill="#e8b070"/>','<path d="M-12 8Q-12 -9 0 -9T12 8Z" fill="#d9a066"/>','<path d="M-20 8V-5H-6V8ZM-3 8V-5H12V8Z" fill="#c99868"/>','<path d="M-20 4Q0 -18 20 4" stroke="#ffd23f" stroke-width="5" fill="none"/><path d="M-14 1v7M-7 -3v9M0 -5v11M7 -3v9M14 1v7" stroke="#ffd23f" stroke-width="3" stroke-linecap="round"/>','<path d="M-30 8V-4H30V8Z" fill="#a8745a"/><path d="M-10 -4V8M10 -4V8" stroke="#6f3b2a" stroke-width="3"/>']
for i,(n,c) in enumerate(LY):
    y=104+i*20.6
    b+=f'<rect x="0" y="{y:.1f}" width="358" height="21.4" fill="{c}"/>'+OP(f'k{i}',f'<rect x="96" y="{y:.1f}" width="166" height="21.4" fill="#fff" opacity=".16"/>'+at(179,y+10.5,things[i]))+T(26,y+15.5,n,14,'#2a1510' if i<4 else '#ffe9c8')
b+='<path d="M0 104Q90 84 179 86T358 102V108H0Z" fill="#8cc865"/>'
b+=f'<g><rect x="96" y="82" width="166" height="{{{{ ph }}}}" fill="#9fdcff" opacity=".0"/></g>'
for i,(n,c) in enumerate(LY): b+=OP(f'h{i}',f'<rect x="96" y="{104+i*20.6:.1f}" width="166" height="21.6" fill="#3a2018" opacity=".42"/>',.3)
b+='<path d="M96 104V286M262 104V286" stroke="#3a2018" stroke-width="3" stroke-dasharray="2 7" opacity=".6"/>'
wh='<path d="M-24 0H24" stroke="#5e3a1c" stroke-width="5"/><circle cx="-18" cy="2" r="6" fill="#5e3a1c"/><circle cx="18" cy="2" r="6" fill="#5e3a1c"/><path d="M-20 -3V-28H-10V-3ZM10 -3V-28H20V-3Z" fill="#a86a34"/><path d="M-26 -48H18L26 -72L44 -62L42 -52L32 -54L24 -24H-26Z" fill="#c4823f" stroke="#c4823f" stroke-width="4" stroke-linejoin="round"/><path d="M-16 -46V-26M-2 -46V-26M12 -46V-26" stroke="#8f5626" stroke-width="3"/><path d="M-28 -46Q-38 -36 -34 -20" stroke="#8f5626" stroke-width="6" stroke-linecap="round" fill="none"/><circle cx="34" cy="-61" r="2" fill="#2a1510"/>'
b+=at(52,94,G('rock',wh),.95)
b+='<g style="transform: {{ dg }}; transition: transform .5s ease-in-out">'+man(top='#f5e211',leg='#7a5a34',arms='fwd',hat='<path d="M-22 -86H22" stroke="#d9b36a" stroke-width="6" stroke-linecap="round"/><path d="M-12 -88Q-10 -102 0 -102T12 -88Z" fill="#d9b36a"/>')+at(34,-58,G('dig','<path d="M-6 -14L10 20" stroke="#6b3f20" stroke-width="5" stroke-linecap="round"/><path d="M6 18L18 14L20 30L10 32Z" fill="#c9d3dd"/>'))+'</g>'
art('troy-today','Hisarlık tepesinde üst üste dokuz Troya katmanı','#9fdcff',b,('slide','Kazmaya başla',1,9,1,''),
 pick(['Troya IX: Roma dönemi. Turistler o zaman bile geliyordu.','Troya VIII: Yunan kenti. Büyük İskender burayı ziyaret etti.','Troya VII: yıkılmış bir kent. Savaş anlatısına en çok uyan katmanlardan.','Troya VI: yüksek surlu, zengin bir liman kenti.','Troya V: alttakinin üstüne kurulan yeni evler.','Troya IV: MÖ 2000 dolayları. Kubbeli fırınlar çıkıyor.','Troya III: yıkıntının üstünde küçük evler.','Troya II: altın takılar! Schliemann bunları Kral Priamos\'un sandı.','Troya I: en alttaki kent, MÖ 3000 dolayları.'])+"const N=['IX','VIII','VII','VI','V','IV','III','II','I'];const y=104+v*20.6;const o={vLabel:'Troya '+N[v-1],say:S[v-1],ph:0,dg:`translate(222px,${y.toFixed(0)}px) scale(.62)`};for(let i=0;i<9;i++){o['k'+i]=i<v?1:0;o['h'+i]=i<v-1?0:i===v-1?0:1}return o;",8)

# 20 Bones
bone='#fff3dc'
b='<rect width="358" height="290" fill="#1c5fa8"/><circle cx="120" cy="140" r="112" fill="#2470c2"/><circle cx="292" cy="150" r="62" fill="#2470c2"/>'
b+='<g transform="translate(120 146)"><g style="transform: {{ sk }}; transition: transform .4s"><ellipse rx="80" ry="98" fill="#e58a86"/>'
def plate(h,d,seam=''): return f'<g style="transform: {{{{ {h} }}}}; transition: transform .4s"><path d="{d}" fill="{bone}" stroke="{bone}" stroke-width="5" stroke-linejoin="round"/>{seam}</g>'
b+=plate('fl','M-2 -92Q-52 -90 -66 -40Q-34 -26 -2 -36Z')+plate('fr2','M2 -92Q52 -90 66 -40Q34 -26 2 -36Z')
b+=plate('pl','M-2 -30Q-34 -20 -68 -34Q-82 10 -58 52Q-28 44 -2 54Z','<path d="M-30 -8Q-48 8 -40 28" stroke="#ecd9b8" stroke-width="5" stroke-linecap="round" fill="none"/>')+plate('pr','M2 -30Q34 -20 68 -34Q82 10 58 52Q28 44 2 54Z','<path d="M30 -8Q48 8 40 28" stroke="#ecd9b8" stroke-width="5" stroke-linecap="round" fill="none"/>')
b+=plate('oc','M0 60Q-26 50 -54 58Q-34 92 0 92T54 58Q26 50 0 60Z')
b+=OP('ft',G('pulse2','<path d="M0 -60L20 -34L0 -4L-20 -34Z" fill="#ff9c8e"/>'))+'</g></g>'
sw=[38,33,28,22,15]
b+='<g transform="translate(292 98)">'+''.join(f'<g style="transform: {{{{ v{i} }}}}; transition: transform .4s"><path d="M-{w} 0H{w}L{w-4} 17H-{w-4}Z" fill="{bone}" stroke="{bone}" stroke-width="4" stroke-linejoin="round"/><circle cx="-{w*.45:.0f}" cy="9" r="3" fill="#e58a86"/><circle cx="{w*.45:.0f}" cy="9" r="3" fill="#e58a86"/></g>' for i,w in enumerate(sw))+'</g>'
b+=T(120,274,'Kafatası, üstten',14,'#cfe6ff',700)+T(292,258,'Kuyruk sokumu',14,'#cfe6ff',700)
b+='<g transform="translate(292 38)"><rect x="-54" y="-24" width="108" height="48" rx="24" fill="#ffe07a"/><text x="0" y="8" font-size="22" font-weight="800" fill="#1f2421" text-anchor="middle" font-family="Onest, system-ui, sans-serif">{{ cnt }}</text></g>'
art('babies-more-bones','Büyüdükçe birleşen kafatası ve kuyruk sokumu kemikleri','#1c5fa8',b,('slide','Yaş',0,25,1,''),
 "const g=Math.max(0,1-v/2)*7+(v<25?1.2:0),h=v<16?7:Math.max(0,7*(25-v)/9);const o={vLabel:v===0?'Yeni doğan':v+' yaş',cnt:v===0?'≈ 300':v===25?'206':'azalıyor',sk:`scale(${(.78+.22*Math.min(1,v/12)).toFixed(3)})`,fl:`translate(${-g}px,${-g*1.2}px)`,fr2:`translate(${g}px,${-g*1.2}px)`,pl:`translate(${-g}px,0px)`,pr:`translate(${g}px,0px)`,oc:`translate(0px,${g*1.1}px)`,ft:v<2?1:0,say:v===0?'Kafatası parça parça. Ortadaki yumuşak yer bıngıldak.':v<3?'Bıngıldak kapandı. Plakalar birbirine yaklaştı.':v<16?'Uzun kemiklerin uçları da gövdeye kaynıyor.':v<25?'Şimdi sıra kuyruk sokumunda: beş kemik tek kemik oluyor.':'Kaynaşma bitti: 206 kemik.'};for(let i=0;i<5;i++)o['v'+i]=`translate(0px,${(i*(19+h)-i*0).toFixed(1)}px)`;return o;",0)
