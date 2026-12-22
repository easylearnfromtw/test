// OR-SPORT FISH LAB: original cartoon fish, stored alongside human athletes.
export const fishFields=[
 ['fishShape','魚頭輪廓',['寬水滴','長橢圓','尖水滴','圓胖']],
 ['fishSkin','魚皮顏色',['#a59b55','#54bcb8','#8caa91','#d3b65c','#7895c9','#d6a0ab','#b78b72','#b2b5a0']],
 ['fishWidth','魚頭寬度',.78,1.2],['fishHeight','魚頭長度',.85,1.2],
 ['fishEyes','眼型',['大凸眼','半瞇厭世','驚訝眼','下垂眼']],
 ['fishEyeSize','眼球大小',.7,1.25],['fishEyeGap','眼距',.8,1.2],['fishGaze','瞳孔左右',-.65,.65],
 ['fishBrow','眉毛',['無','粗平眉','八字眉','挑眉']],
 ['fishMouth','嘴型',['厚唇傻笑','厭世平嘴','苦瓜嘴','張嘴']],
 ['fishLip','嘴唇顏色',['#e9d9a1','#e69c96','#91a58a','#bc7887','#d6b47a']],
 ['fishMouthWidth','嘴巴寬度',.7,1.15],['fishLipSize','嘴唇厚度',.65,1.4],
 ['fishFin','背鰭',['扇形','鋸齒','長垂鰭','無']],
 ['fishFinColor','魚鰭顏色',['#e6d56a','#3885a9','#c7d0aa','#779e8e','#a96b92','#eeb68c']],
 ['fishSpots','魚皮花紋',['無','側臉斑點','下巴皺褶','魚鰓紋']],
 ['fishShirt','上衣款式',['Polo衫','素T','短袖襯衫','背心','無上衣']],
 ['fishTop','上衣顏色',['#8e85ad','#f5f1e8','#5e97b5','#d7a45b','#7b927c','#3f596b','#df8583']],
 ['fishBottom','下身款式',['長褲','短褲']],['fishPants','褲子顏色',['#5b88a1','#895334','#a36d43','#b55045','#3b4654','#d5c69e']],
 ['fishBelt','皮帶',['無','黑色金扣']],
 ['fishPupil','瞳孔大小',.55,1.45],['fishEyeLevel','眼睛高低',-.09,.09],['fishMouthLevel','嘴巴高低',-.09,.09],['fishFinSize','背鰭大小',.6,1.4],
 ['fishTail','尾鰭',['無','扇形尾','雙叉尾','圓葉尾']],['fishCheeks','臉頰',['無','腮紅','雀斑','兩側深色斑']],['fishTeeth','牙齒',['無','小門牙','整排牙']],['fishGlasses','眼鏡',['無','圓框','方框','墨鏡']],['fishHat','頭飾',['無','棒球帽','毛帽','運動頭帶']],['fishPattern','衣服圖案',['素色','橫條紋','胸前號碼','領口滾邊']],['fishNumber','球衣號碼',0,99],['fishBuild','身材輪廓',['標準','纖瘦','圓肚','寬肩']]
];
export const fishDefaults=Object.freeze({species:'fish',name:'路人魚',fishShape:0,fishSkin:0,fishWidth:1,fishHeight:1,fishEyes:0,fishEyeSize:1,fishEyeGap:1,fishGaze:0,fishBrow:0,fishMouth:0,fishLip:0,fishMouthWidth:1,fishLipSize:1,fishFin:1,fishFinColor:0,fishSpots:0,fishShirt:0,fishTop:0,fishBottom:0,fishPants:0,fishBelt:0,fishPupil:1,fishEyeLevel:0,fishMouthLevel:0,fishFinSize:1,fishTail:0,fishCheeks:0,fishTeeth:0,fishGlasses:0,fishHat:0,fishPattern:0,fishNumber:7,fishBuild:0});
export const fishPresets=[
 {name:'傻笑路人魚',fishShape:0,fishSkin:0,fishEyes:0,fishMouth:0,fishFin:1,fishTop:0},
 {name:'厭世社畜魚',fishShape:1,fishSkin:1,fishEyes:1,fishBrow:1,fishMouth:2,fishLip:1,fishFin:2,fishFinColor:1,fishSpots:1,fishShirt:1,fishTop:1,fishPants:3},
 {name:'苦瓜路人魚',fishShape:2,fishSkin:2,fishEyes:2,fishGaze:.4,fishMouth:2,fishLip:2,fishFin:0,fishFinColor:2,fishSpots:2,fishShirt:4,fishPants:1,fishBelt:1},
 {name:'金黃叉腰魚',fishShape:2,fishSkin:3,fishEyes:0,fishGaze:.45,fishMouth:1,fishLip:4,fishFin:0,fishSpots:2,fishShirt:4,fishPants:1,fishBelt:1},
 {name:'海底球星',fishSkin:4,fishEyes:2,fishMouth:0,fishShirt:3,fishTop:2,fishPattern:2,fishNumber:23,fishHat:3,fishBuild:3,fishTail:2},
 {name:'退休老魚',fishSkin:7,fishShape:2,fishEyes:3,fishMouth:2,fishGlasses:1,fishSpots:2,fishShirt:2,fishTop:4,fishBelt:1},
 {name:'粉紅甜心',fishSkin:5,fishShape:3,fishEyes:0,fishCheeks:1,fishLip:3,fishFinColor:4,fishTail:3,fishTop:6,fishMouth:0},
 {name:'海灘度假魚',fishSkin:3,fishGlasses:3,fishHat:1,fishShirt:1,fishPattern:1,fishTop:2,fishBottom:1,fishTail:1}
];
export const fishColor=(p,k)=>fishFields.find(f=>f[0]===k)[2][p[k]];
export function fishPortrait(input,focus=''){
 const p={...fishDefaults,...input},sk=fishColor(p,'fishSkin'),fin=fishColor(p,'fishFinColor'),lip=fishColor(p,'fishLip'),top=fishColor(p,'fishTop'),pants=fishColor(p,'fishPants'),w=[38,30,32,42][p.fishShape]*p.fishWidth,h=[36,43,45,34][p.fishShape]*p.fishHeight,cy=51,ex=14*p.fishEyeGap,ey=cy-11-p.fishEyeLevel*90,r=14*p.fishEyeSize,px=p.fishGaze*r*.55,mw=w*.7*p.fishMouthWidth,my=cy+18-p.fishMouthLevel*90,bend=[12,0,-11,0][p.fishMouth],ink='#34413f';
 const E=(x,y,a,b,c,stroke='none',sw=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke="'+stroke+'" stroke-width="'+sw+'"/>';
 const P=(d,f='none',s=ink,sw=1.5)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+sw+'" stroke-linecap="round" stroke-linejoin="round"/>';
 let face='';
 for(const s of [-1,1]){const x=64+s*ex,eh=r*(p.fishEyes===2?1.17:1.03);face+=E(x,ey,r,eh,'#fff9e9',ink,1.6)+E(x+px,ey+(p.fishEyes===1?2:3),r*.34*p.fishPupil,r*.39*p.fishPupil,'#23282a');if(p.fishEyes===1||p.fishEyes===3)face+=P('M'+(x-r)+' '+(ey+(p.fishEyes===3?-4*s:0))+'Q'+x+' '+(ey-eh*2)+' '+(x+r)+' '+(ey+(p.fishEyes===3?4*s:0))+'Z',sk);if(p.fishBrow)face+=P('M'+(x-r*.8)+' '+(ey-eh-3+(p.fishBrow===2?s*3:0))+'q'+r*.8+' '+(p.fishBrow===3?-7:-2)+' '+r*1.6+' '+(p.fishBrow===2?-s*6:0),'none',ink,p.fishBrow===1?4:2)}
 const head=p.fishShape===0?P('M64 '+(cy-h)+'C'+(64+w*.65)+' '+(cy-h)+' '+(64+w*1.23)+' '+cy+' '+(64+w)+' '+(cy+h*.45)+'Q64 '+(cy+h*1.5)+' '+(64-w)+' '+(cy+h*.45)+'C'+(64-w*1.23)+' '+cy+' '+(64-w*.65)+' '+(cy-h)+' 64 '+(cy-h)+'Z',sk,ink,1.7):p.fishShape===2?P('M64 '+(cy-h)+'Q'+(64+w)+' '+(cy-h*.5)+' '+(64+w)+' '+cy+'Q'+(64+w)+' '+(cy+h)+' 64 '+(cy+h)+'Q'+(64-w)+' '+(cy+h)+' '+(64-w)+' '+cy+'Q'+(64-w)+' '+(cy-h*.5)+' 64 '+(cy-h)+'Z',sk,ink,1.7):E(64,cy,w,h,sk,ink,1.7);
 const finPaths=['M82 18Q118 23 111 71L85 79Z','M82 18L114 27L98 36L120 43L102 50L118 61L86 79Z','M82 22Q122 36 119 92Q109 99 85 72Z',''],tailPaths=['','M88 105Q121 91 119 119L95 130Z','M88 113L122 94L116 115L124 135L90 124Z','M88 112Q128 92 122 126Q112 145 88 122Z'];
 const bw=[29,23,34,34][p.fishBuild],body='M'+(64-bw)+' 89Q64 82 '+(64+bw)+' 89L'+(64+bw)+' 122Q64 130 '+(64-bw)+' 122Z',mouth='M'+(64-mw)+' '+my+'Q64 '+(my+bend)+' '+(64+mw)+' '+my;
 face+=E(61,ey+18,1.4,2.1,ink)+E(67,ey+18,1.4,2.1,ink);
 for(const s of [-1,1]){const x=64+s*w*.73;if(p.fishCheeks===1)face+=E(x,my-8,7,4,'#e5a0a2');if(p.fishCheeks===2)for(let i=0;i<4;i++)face+=E(x+(i%2)*3,my-10+Math.floor(i/2)*4,1,1,'#785e53');if(p.fishCheeks===3)face+=E(x,my-8,6,9,fin);if(p.fishSpots===1)for(let i=0;i<3;i++)face+=E(x,my-10+i*6,3-i*.5,3,'#926c96');if(p.fishSpots===3)for(let i=0;i<3;i++)face+=P('M'+(x+i*s*3)+' '+(my-2)+'q'+s*4+' 5 0 10','none',ink,1)}
 if(p.fishSpots===2)for(let i=-1;i<=1;i++)face+=P('M'+(64+i*8)+' '+(my+7)+'q3 8 -1 13','none',ink,1.3);
 face+=(p.fishMouth===3?E(64,my,mw,8,ink):'')+P(mouth,'none',ink,11*p.fishLipSize+2)+P(mouth,'none',lip,11*p.fishLipSize)+P(mouth,'none',ink,1.2);
 if(p.fishTeeth===1)face+=P('M59 '+my+'h10v6h-10Z','#fff9e9',ink,.8);if(p.fishTeeth===2)face+=P('M'+(64-mw*.65)+' '+my+'h'+mw*1.3+'v4h-'+mw*1.3+'Z','#fff9e9',ink,.7);
 if(p.fishGlasses){for(const s of [-1,1]){const x=64+s*ex;if(p.fishGlasses===1)face+=E(x,ey,r*1.08,r*1.05,'none',ink,2.4);else face+='<rect x="'+(x-r)+'" y="'+(ey-r*.8)+'" width="'+r*2+'" height="'+r*1.6+'" rx="3" fill="'+(p.fishGlasses===3?'#263640':'none')+'" stroke="'+ink+'" stroke-width="2.3"/>'}face+=P('M'+(64-ex+r)+' '+ey+'H'+(64+ex-r),'none',ink,2)}
 const hy=cy-h+5;let hat='';if(p.fishHat===1)hat=P('M'+(64-w*.85)+' '+hy+'Q64 '+(hy-20)+' '+(64+w*.85)+' '+hy+'L'+(64+w*.75)+' '+(hy+6)+'H'+(64-w*.75)+'Z',top)+P('M48 '+(hy+3)+'Q86 '+(hy-2)+' 107 '+(hy+12)+'Q72 '+(hy+15)+' 48 '+(hy+8)+'Z',top);if(p.fishHat===2)hat=P('M'+(64-w*.9)+' '+hy+'Q64 '+(hy-28)+' '+(64+w*.9)+' '+hy+'L'+(64+w*.9)+' '+(hy+8)+'H'+(64-w*.9)+'Z',top)+E(64,hy-17,5,5,top,ink);if(p.fishHat===3)hat=P('M'+(64-w*.82)+' '+(hy+7)+'Q64 '+(hy-1)+' '+(64+w*.82)+' '+(hy+7)+'v6Q64 '+(hy+6)+' '+(64-w*.82)+' '+(hy+13)+'Z',top);
 let clothes=P(body,p.fishShirt===4?sk:top);if([0,2].includes(p.fishShirt))clothes+=P('M45 89L64 104L83 89L74 107L64 101L54 107Z',top)+P('M64 103V116');if(p.fishShirt===2)clothes+=E(64,109,1.5,1.5,ink)+E(64,115,1.5,1.5,ink);
 if(p.fishShirt!==4){if(p.fishPattern===1)for(let i=0;i<3;i++)clothes+=P('M'+(64-bw+2)+' '+(104+i*6)+'H'+(64+bw-2),'none','#f6e8c6',2);if(p.fishPattern===2)clothes+='<text x="64" y="116" text-anchor="middle" font-size="13" font-weight="bold" fill="#fff5d6">'+Math.round(p.fishNumber)+'</text>';if(p.fishPattern===3)clothes+=P('M51 92Q64 104 77 92','none','#f6e8c6',3)}
 const limbs=[-1,1].map(s=>P('M'+(64+s*(bw-2))+' 96Q'+(64+s*(bw+12))+' 111 '+(64+s*(bw+7))+' 125Q'+(64+s*(bw+2))+' 130 '+(64+s*bw)+' 119L'+(64+s*(bw-5))+' 101Z',fin)+P('M'+(64+s*6)+' 122L'+(64+s*7)+' 149L'+(64+s*19)+' 149L'+(64+s*23)+' 122Z',pants)+E(64+s*15,152,11,4,fin,ink)).join('');
 const shorts=p.fishBottom?[-1,1].map(s=>P('M'+(64+s*8)+' 137L'+(64+s*8)+' 149L'+(64+s*18)+' 149L'+(64+s*20)+' 137Z',fin)).join(''):'';
 const dorsal=p.fishFin===3?'':'<g transform="translate(82 51) scale('+p.fishFinSize+') translate(-82 -51)">'+P(finPaths[p.fishFin],fin)+'</g>';
 const vb=/fish(Shirt|Top|Bottom|Pants|Belt|Pattern|Number|Build|Tail)/.test(focus)?'0 0 128 160':focus?'0 -12 128 116':'0 -12 128 172';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+vb+'"><rect y="-12" width="128" height="172" rx="15" fill="#e4eef1"/>'+E(64,155,35,3,'#bdcfd3')+(p.fishTail?P(tailPaths[p.fishTail],fin):'')+dorsal+limbs+shorts+clothes+(p.fishBelt?P('M38 122H90','none',ink,5)+P('M59 119H69V125H59Z','#e5c26a'):'')+head+face+hat+'</svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
