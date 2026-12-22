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
 ['fishBelt','皮帶',['無','黑色金扣']]
];
export const fishDefaults=Object.freeze({species:'fish',name:'路人魚',fishShape:0,fishSkin:0,fishWidth:1,fishHeight:1,fishEyes:0,fishEyeSize:1,fishEyeGap:1,fishGaze:0,fishBrow:0,fishMouth:0,fishLip:0,fishMouthWidth:1,fishLipSize:1,fishFin:1,fishFinColor:0,fishSpots:0,fishShirt:0,fishTop:0,fishBottom:0,fishPants:0,fishBelt:0});
export const fishPresets=[
 {name:'傻笑路人魚',fishShape:0,fishSkin:0,fishEyes:0,fishMouth:0,fishFin:1,fishTop:0},
 {name:'厭世社畜魚',fishShape:1,fishSkin:1,fishEyes:1,fishBrow:1,fishMouth:2,fishLip:1,fishFin:2,fishFinColor:1,fishSpots:1,fishShirt:1,fishTop:1,fishPants:3},
 {name:'苦瓜路人魚',fishShape:2,fishSkin:2,fishEyes:2,fishGaze:.4,fishMouth:2,fishLip:2,fishFin:0,fishFinColor:2,fishSpots:2,fishShirt:4,fishPants:1,fishBelt:1},
 {name:'金黃叉腰魚',fishShape:2,fishSkin:3,fishEyes:0,fishGaze:.45,fishMouth:1,fishLip:4,fishFin:0,fishSpots:2,fishShirt:4,fishPants:1,fishBelt:1}
];
export const fishColor=(p,k)=>fishFields.find(f=>f[0]===k)[2][p[k]];
export function fishPortrait(p){
 const sk=fishColor(p,'fishSkin'),fin=fishColor(p,'fishFinColor'),lip=fishColor(p,'fishLip'),top=fishColor(p,'fishTop'),pants=fishColor(p,'fishPants'),w=[42,30,33,45][p.fishShape]*p.fishWidth,h=[42,51,54,39][p.fishShape]*p.fishHeight,cy=56,ex=15*p.fishEyeGap,ey=cy-12,r=15*p.fishEyeSize,px=p.fishGaze*r*.55,mw=29*p.fishMouthWidth,my=cy+19,bend=[10,0,-9,0][p.fishMouth],outline='#34413f';
 const eyes=[-1,1].map(s=>{let x=64+s*ex;return '<ellipse cx="'+x+'" cy="'+ey+'" rx="'+r+'" ry="'+r*1.06+'" fill="#fff8e7" stroke="'+outline+'" stroke-width="2"/><circle cx="'+(x+px)+'" cy="'+(ey+(p.fishEyes===1?-3:2))+'" r="'+r*.37+'" fill="#21282a"/>'+(p.fishEyes===1?'<path d="M'+(x-r)+' '+ey+'a'+r+' '+r+' 0 0 1 '+2*r+' 0Z" fill="'+sk+'" stroke="'+outline+'" stroke-width="2"/>':'')+(p.fishBrow?'<path d="M'+(x-r)+' '+(ey-r-3)+'q'+r+' '+(p.fishBrow===2?7:-3)+' '+2*r+' 0" stroke="'+outline+'" stroke-width="4" fill="none" stroke-linecap="round"/>':'')}).join('');
 const mouth='M'+(64-mw)+' '+my+'Q64 '+(my+bend)+' '+(64+mw)+' '+my;
 const body='M25 128L30 95Q64 84 98 95L103 128Z';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" rx="18" fill="#dcecf0"/>'+(p.fishFin===3?'':'<path d="M64 17Q110 26 112 83L86 91Z" fill="'+fin+'" stroke="'+outline+'" stroke-width="2"/>')+'<path d="'+body+'" fill="'+(p.fishShirt===4?sk:top)+'" stroke="'+outline+'" stroke-width="2"/><path d="M28 116H100V128H28Z" fill="'+pants+'"/><ellipse cx="64" cy="'+cy+'" rx="'+w+'" ry="'+h+'" fill="'+sk+'" stroke="'+outline+'" stroke-width="2"/>'+eyes+'<circle cx="61" cy="'+(ey+20)+'" r="1.5" fill="'+outline+'"/><circle cx="67" cy="'+(ey+20)+'" r="1.5" fill="'+outline+'"/>'+(p.fishSpots===1?'<g fill="#926c96"><circle cx="92" cy="61" r="4"/><circle cx="97" cy="71" r="3"/><circle cx="90" cy="79" r="2"/></g>':'')+'<path d="'+mouth+'" stroke="'+outline+'" stroke-width="'+(11*p.fishLipSize+3)+'" stroke-linecap="round" fill="none"/><path d="'+mouth+'" stroke="'+lip+'" stroke-width="'+11*p.fishLipSize+'" stroke-linecap="round" fill="none"/><path d="'+mouth+'" stroke="'+outline+'" stroke-width="1.3" stroke-linecap="round" fill="none"/></svg>';
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
