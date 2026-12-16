/* ORCHID score card. Every field comes from a completed game, not sample artwork. */
(function(){
 'use strict';
 const W=1080,H=1350;
 // Standard QR, error correction M, canonical game URL.
 const GAME_QR=["111111100010000011011101001111111","100000100111100111001110101000001","101110101011101110001110001011101","101110101011100100110001101011101","101110101101001110110111101011101","100000101001010000001110001000001","111111101010101010101010101111111","000000001010000010110110000000000","101111100000010011000010101111100","111110011011110011011101001101101","110110100100011101001000011010100","110011010111010101111100111011111","010100101111101010010001110111011","111000011110100100111111001101011","001000100010000111001100011101010","100110011011011100000111111001100","000110100111001101110010010111001","010011010000100010111111001101101","000110110101110100100100010110110","101001000001001110010101100111110","011001111010100100100010110011001","100001011011010111011101001001101","101010101110010001001000110010110","100011000001111010110101010101110","100110111111100011001011111110010","000000001000101011111001100010101","111111100001101111000111101010110","100000101000001101111111100011101","101110101110001010001010111111011","101110101111000100111011110011111","101110101110001111001010101101100","100000100010101100001100000011100","111111101010011101000011110101010"];
 const colors={EASY:['#9bbdad','#cce8d5'],NORMAL:['#e7bf91','#fff0c8'],HARD:['#caa7df','#ffd3ec']};
 function drawScoreCard(canvas,data){
  canvas.width=W;canvas.height=H;
  const c=canvas.getContext('2d');if(!c)throw Error('Canvas unavailable');
  const accent=(colors[data.difficulty]||colors.HARD)[0],glow=(colors[data.difficulty]||colors.HARD)[1];
  const grad=(x,y,x2,y2,stops)=>{const g=c.createLinearGradient(x,y,x2,y2);stops.forEach(([p,v])=>g.addColorStop(p,v));return g};
  const radial=(x,y,r,stops)=>{const g=c.createRadialGradient(x,y,0,x,y,r);stops.forEach(([p,v])=>g.addColorStop(p,v));return g};
  const path=points=>{c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath()};
  const rr=(x,y,w,h,r)=>{c.beginPath();c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()};
  function text(s,x,y,size,fill='#fff9f5',weight='600',align='center',font='system-ui, sans-serif',maxWidth=990){
   c.fillStyle=fill;c.font=weight+' '+size+'px '+font;c.textAlign=align;c.textBaseline='middle';c.fillText(String(s),x,y,maxWidth);
  }
  function line(x,y,x2,y2,stroke='#e9d7f16b',width=2){c.strokeStyle=stroke;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
  function glass(x,y,w,h,r=32){
   rr(x,y,w,h,r);c.fillStyle=grad(x,y,x+w,y+h,[[0,'#e5d6f132'],[.5,'#e5d6f10f'],[1,'#fce5f52b']]);c.fill();
   c.strokeStyle=grad(x,y,x+w,y+h,[[0,'#fff1edbd'],[.5,'#cab9e45c'],[1,'#f2dcf0b9']]);c.lineWidth=2.5;c.stroke();
  }
  function ellipse(x,y,rx,ry,angle,fill){c.beginPath();c.ellipse(x,y,rx,ry,angle,0,Math.PI*2);c.fillStyle=fill;c.fill()}
  function spark(x,y,r){c.fillStyle=radial(x,y,r*4,[[0,'#fff5f6d9'],[1,'#fff5f600']]);c.fillRect(x-r*4,y-r*4,r*8,r*8);path([[x,y-r],[x+r*.18,y-r*.18],[x+r,y],[x+r*.18,y+r*.18],[x,y+r],[x-r*.18,y+r*.18],[x-r,y],[x-r*.18,y-r*.18]]);c.fillStyle='#fff9f4';c.fill()}
  function orchid(x,y,s){c.save();c.translate(x,y);c.scale(s,s);c.strokeStyle='#efe4fa';c.lineWidth=2.6;c.beginPath();c.moveTo(0,22);c.quadraticCurveTo(-28,10,-25,-10);c.quadraticCurveTo(-6,-10,0,16);c.quadraticCurveTo(6,-10,25,-10);c.quadraticCurveTo(28,10,0,22);c.moveTo(0,11);c.quadraticCurveTo(-15,-5,0,-30);c.quadraticCurveTo(15,-5,0,11);c.stroke();c.restore()}
  function dancer(x,y,s,flip,pose){
   c.save();c.translate(x,y);c.scale(s*flip,s);const ink='#28243f';
   c.shadowColor='#e1b9f7';c.shadowBlur=13;
   ellipse(0,-126,24,30,-.16,ink);ellipse(-19,-142,13,23,-.45,ink);
   c.beginPath();c.moveTo(-18,-145);c.bezierCurveTo(-63,-120,-41,-64,-71,-53);c.bezierCurveTo(-27,-68,-20,-103,0,-116);c.fillStyle=ink;c.fill();
   path([[-12,-102],[-32,-91],[-27,-29],[-56,35],[-8,48],[48,29],[22,-29],[28,-87],[13,-103]]);c.fillStyle=ink;c.fill();
   c.strokeStyle=ink;c.lineWidth=18;c.lineCap='round';c.lineJoin='round';
   c.beginPath();c.moveTo(-23,-88);c.lineTo(-65,-62);c.lineTo(-108,-83);c.stroke();
   c.beginPath();c.moveTo(22,-88);c.lineTo(63,pose?-139:-72);c.lineTo(90,pose?-188:-49);c.stroke();
   c.lineWidth=25;c.beginPath();c.moveTo(-20,36);c.lineTo(-35,98);c.lineTo(-45,158);c.stroke();
   c.beginPath();c.moveTo(17,36);c.lineTo(35,95);c.lineTo(67,148);c.stroke();c.shadowBlur=0;c.restore();
  }
  c.fillStyle=grad(0,0,W,H,[[0,'#39334f'],[.32,'#6d6188'],[.62,'#38364f'],[1,'#74607f']]);c.fillRect(0,0,W,H);
  c.fillStyle=radial(540,262,580,[[0,'#f7d7faac'],[.35,'#b9a8ef66'],[1,'#c9b5ef00']]);c.fillRect(0,0,W,820);
  // Backlit concert stage, LED rows and soft colored spotlights.
  c.save();c.globalAlpha=.27;
  for(let x=18;x<W;x+=22)for(let y=142;y<429;y+=22){c.fillStyle=(x+y)%3===0?'#f5dfed':'#ddd5fc';c.fillRect(x,y,7,7)}
  c.restore();
  for(const [x,tx,hex] of [[72,454,'#dfceff'],[302,570,'#ffd3eb'],[780,478,'#c9dcff'],[1018,650,'#f8c8ee']]){
   path([[x-8,0],[x+8,0],[tx+160,490],[tx-145,490]]);c.fillStyle=grad(x,0,tx,490,[[0,hex+'af'],[1,hex+'00']]);c.fill();
  }
  c.save();c.globalAlpha=.24;orchid(540,306,5.6);c.restore();
  dancer(305,348,.81,-1,false);dancer(775,348,.83,1,false);dancer(540,350,1.04,1,true);
  c.fillStyle=grad(0,330,0,536,[[0,'#40385000'],[1,'#403850']]);c.fillRect(0,330,W,206);
  // Ribbon waves and glass border.
  for(let i=0;i<5;i++){
   c.beginPath();c.moveTo(-70,1180+i*16);c.bezierCurveTo(238,1400-i*30,744,1210+i*20,1150,1290-i*8);
   c.strokeStyle=grad(0,1200,W,1350,[[0,'#f9d6eb20'],[.5,'#dcc4fa75'],[1,'#ffd6e638']]);c.lineWidth=2+i*2;c.stroke();
  }
  rr(12,12,W-24,H-24,34);c.strokeStyle='#d9c9f19c';c.lineWidth=2.5;c.stroke();
  [[38,38,80,38],[38,38,38,80],[W-38,38,W-80,38],[W-38,38,W-38,80]].forEach(p=>line(...p,'#e6d9f2b5',2));
  orchid(540,51,.76);
  c.shadowColor='#f1c9ff';c.shadowBlur=21;text('ORトウオン',540,114,82,'#fff6f4','700','center','Georgia, "Hiragino Kaku Gothic ProN", sans-serif');c.shadowBlur=0;
  text('O R C H I D',540,173,20,'#f0dff4','500');spark(835,55,19);spark(238,187,9);
  glass(228,415,624,72,20);text('››    分享成績    ‹‹',540,451,38,'#fff2f7','700');
  text(data.song,540,522,43,'#f9e7f8','600');text([data.artist,String(data.bpm)+' BPM',data.genre].filter(Boolean).join('  ·  '),540,562,22,'#ded1e9','500','center','system-ui, sans-serif',900);
  const scoreGrad=grad(0,595,0,735,[[0,'#fffaf2'],[.63,'#ffe8f5'],[1,glow]]);
  c.save();c.shadowColor='#f7c3ef';c.shadowBlur=30;text(Number(data.score).toLocaleString('en-US'),540,661,146,scoreGrad,'italic 700','center','Georgia, serif',940);c.restore();
  c.save();c.translate(540,662);c.rotate(-.10);c.strokeStyle='#f5d0ed8a';c.lineWidth=3;c.beginPath();c.ellipse(0,0,475,108,0,.05,2.85);c.stroke();c.restore();
  glass(220,749,640,58,18);text('D I F F I C U L T Y',414,779,23,'#e3d7ec','600');text(data.difficulty,706,779,31,glow,'800');line(600,762,600,795,'#d2bddb7d');
  glass(90,835,900,102,26);
  text('級分',180,860,18,'#e4d8ed','600');text(data.grade,180,901,56,glow,'800','center','system-ui, sans-serif');
  line(278,851,278,921,'#e5d6f16a');text('挑戰榜',525,863,26,'#f7e8f4','600');text('#'+data.placement+' / '+data.total,525,900,43,'#fff4f2','700','center','Georgia, serif');text('AI 對手',810,863,20,'#e4d8ed','500');text('MAX COMBO  '+data.combo,810,903,26,'#fff2f4','700');
  glass(90,961,900,150,30);
  const stats=[['UNPRECEDENTED',data.unprecedented??0,'#ffe39a'],['EXCELLENT',data.excellent,'#fff0cb'],['GOOD',data.good,'#d1e8ff'],['MISS',data.miss,'#ffcfdf']];
  stats.forEach(([label,value,col],i)=>{const x=202.5+225*i;text(label,x,997,i===0?19:23,i===0?'#ffe39a':'#eee4f3','700');text(value,x,1054,60,col,'italic 700','center','Georgia, serif');if(i<3)line(x+112.5,981,x+112.5,1093,'#e2d3f1a8',2)});
  text('命中率 '+data.hitRate+'%     ·     '+(data.zone?'ZONE '+data.zone:'NO ZONE')+'     ·     摔倒 '+data.falls+' 次',540,1134,25,'#f6e6f4','600');
  line(110,1195,255,1195);line(510,1195,688,1195);text(data.date,382,1195,30,'#f1e3ef','500');
  orchid(382,1250,.67);text('O R C H I D',382,1297,22,'#f5e5f2','600');
  // Integer module coordinates, including a four-module white quiet zone.
  text('掃我一起玩！',886,1158,23,'#fff2f7','800');
  c.save();c.fillStyle='#ffffff';c.fillRect(804,1173,164,164);
  c.fillStyle='#18151d';
  GAME_QR.forEach((row,y)=>{for(let x=0;x<row.length;x++)if(row[x]==='1')c.fillRect(820+x*4,1189+y*4,4,4)});
  c.restore();
  return canvas;
 }
 function create(data){return drawScoreCard(document.createElement('canvas'),data)}
 window.orchidScoreCard={create,draw:drawScoreCard};
})();
