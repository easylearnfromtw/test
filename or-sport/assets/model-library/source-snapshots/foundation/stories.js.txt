'use strict'
// Positions are metres along the original lap. Short drives share the same track and physics.
const tales=(()=>{
 const picture=src=>{const image=new Image();image.src=src;return image}
 const fox=picture('maw.webp'),atlas=picture('stories.webp'),masks=picture('masks.webp')
 const chapters=[
  {name:'聶小倩',label:'紅燈引路',from:230,to:1150},
  {key:'fox',hint:'穿過九尾狐的獠牙，沿狐火駛出幻境。',name:'青鳳',label:'穿越狐口',from:1340,to:2340},
  {name:'羅剎海市',label:'飛舟渡海',from:3490,to:4590},
  {name:'畫皮',label:'鬼街變臉',from:4810,to:5710},
  {key:'dao',hint:'取金符，穿過石牆時就能加速。',name:'勞山道士',label:'御符穿牆',from:5780,to:7090},
  {name:'蘭若歸途',label:'破曉還魂',from:7220,to:8400}
 ]
 const mouth=1656,exit=2184,walls=[6192,6528,6912],seals=[6030,6340,6750]
 const lines=[
  [365,535,'「公子，跟著我的燈走。」'],
  [760,950,'「過了山門，莫回頭。」'],
  [1340,1430,'遠處傳來一聲狐鳴'],
  [1430,1518,'「從狐口穿過去！」'],
  [1710,1860,'追著狐火，尋找出口'],
  [2090,2200,'前方透出了月光'],
  [2310,2490,'青鳳化作白狐，送你出山'],
  [3520,3710,'海上起霧，樓船離水而起'],
  [3860,4060,'帆影遮月，從船底穿過'],
  [4410,4600,'潮水漸退，鬼市將開'],
  [4840,5010,'「這張臉，你認得嗎？」'],
  [5110,5300,'畫皮剝落，群鬼現形'],
  [5780,5960,'道士傳法，沿路收取金符'],
  [5960,6120,'「只管向前，穿牆而過！」'],
  [6120,6192,'直行穿牆'],
  [6240,6420,'再取一道符，穿過第二重牆'],
  [6600,6780,'最後一符，破壁出山'],
  [6960,7090,'「切記，歸去勿炫術。」'],
  [7380,7570,'小倩的燈又亮了'],
  [7730,7960,'「天快亮了，送我回蘭若寺吧。」'],
  [8150,8370,'晨鐘響起，蘭若寺就在眼前']
 ]
 const smooth=v=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u)}
 const windowAt=(s,a,b,ramp)=>smooth((s-a)/ramp)*smooth((b-s)/ramp)
 const inside=s=>s>=mouth&&s<exit
 function area(s){
  if(inside(s))return '青鳳・狐腹幻境'
  if(s>=1340&&s<mouth)return '青鳳・九尾狐口'
  if(s>=4820&&s<5780)return '畫皮鬼街'
  if(s>=5780&&s<7090)return '勞山道士'
  if(s>=230&&s<1150)return '聶小倩・蘭若寺'
  return zones[zone(s)]
 }
 let charms=0,charged=false,notice='',until=0
 function reset(){charms=0;charged=false;notice='';until=0}
 function caption(){
  if(elapsed<until)return notice
  return lines.find(([a,b])=>pos>=a&&pos<b)?.[2]||''
 }
 function event(before,after){
  const cross=m=>before<m&&after>=m
  if(cross(1380)){chime(440,1.5);chime(554,1,.18);chime(330,1.1,.44)}
  if(cross(mouth)){chime(98,1.8);chime(146.83,1.4,.12)}
  if(cross(exit)){chime(523,1.2);chime(784,1,.16)}
  if(cross(3950))chime(110,2)
  if(cross(5020)){chime(123,1.2);chime(130,1.2)}
  for(const s of seals){
   if(cross(s)&&abs(offset-sealLane(s))<2.15){
    charms++;charged=true;notice='金符入手　'+charms+' / 3';until=elapsed+1.35
    chime(784);chime(1175,.8,.09)
   }
  }
  if(walls.some(cross)){
   chime(174,1);chime(349,.9,.1);chime(698,.8,.2)
   if(charged)boost=max(boost,2.7)
   notice=charged?'金符生效・破壁加速':'穿牆成功';until=elapsed+1.45
   charged=false
  }
 }
 function sealLane(m){return formula?line[m]:[0,-2.6,2.6][seals.indexOf(m)]}
 function backdrop(s){
  const warmth=windowAt(s,5780,7090,165)
  const dawn=smooth((s-7140)/1120)*smooth((8400-s)/200)
  if(warmth||dawn){
   let g=c.createLinearGradient(0,0,0,H*.46)
   g.addColorStop(0,'#5c244a');g.addColorStop(.66,'#ff8253');g.addColorStop(1,'#ffeca2')
   c.globalCompositeOperation='screen';c.globalAlpha=.36*warmth+.62*dawn
   c.fillStyle=g;c.fillRect(0,0,W,H)
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
  }
  if(s>3560&&s<4640){
   glow(cyan,W*.5,H*.42,W*.8,H*.25,.24*windowAt(s,3560,4640,260))
  }
  if(s>4860&&s<5760){
   c.fillStyle='rgba(45,0,20,'+windowAt(s,4860,5760,150)*.58+')'
   c.fillRect(0,0,W,H)
  }
 }
 // Road furniture gives way to the actors at each set piece.
 function clearing(m){
  return (m>1380&&m<2270)||(m>3620&&m<4530)||(m>5750&&m<7050)
 }
 const bounds=[[0,0,624,624],[630,76,624,458],[0,638,663,616],[666,582,588,672]]
 function preview(chapter){
  const cover=document.querySelector('#chapterIntro canvas')
  const intro=cover.getContext('2d'),pic=chapter.key==='fox'?fox:atlas
  const paint=()=>{
   intro.clearRect(0,0,600,330)
   if(pic===fox)intro.drawImage(pic,35,0,530,353)
   else intro.drawImage(pic,...bounds[0],98,0,404,404)
  }
  if(pic.naturalWidth)paint()
  else pic.addEventListener('load',paint,{once:true})
  document.querySelector('#chapterIntro p').textContent=chapter.hint
 }
 function draw(id,x,y,w,h,flip=false){
  if(!atlas.naturalWidth)return
  c.save();c.translate(x,y);if(flip)c.scale(-1,1)
  c.drawImage(atlas,...bounds[id],-w/2,-h,w,h)
  c.restore()
 }
 // Each cross-section is fixed to the road. The arch follows every bend and
 // clears the full track width, including both red and white kerbs.
 const arch=[[-9.6,-1]]
 for(let i=0;i<=18;i++)arch.push([-9.6*Math.cos(Math.PI*i/18),2.6+9.6*Math.sin(Math.PI*i/18)])
 arch.push([9.6,-1])
 const bands=Array.from({length:(exit-mouth)/6},(_,k)=>{
  let hue=348-168*smooth((k-4)/74)
  return {rim:'hsl('+hue+' 90% 66%)',panels:arch.map((_,i)=>{
   let n=10+6*Math.cos(i*2.75+k*.4)+5*Math.sin(k*.49+i*.93)
   return 'hsl('+hue+' 57% '+(n+5)+'%)'
  })}
 })
 // Only the inside of the opening is visible from the approach.
 function portal(view,station){
  const {idx,base,horizon,focus,cam}=view
  const distance=station-pos+base
  if(distance<.25||station-idx>360)return false
  const z=F/distance
  const x=focus+z*(station>=idx?centers[station-idx]:-offset),y=horizon+cam*z
  c.save();c.beginPath()
  if(station===mouth){
   c.rect(x-11.7*z,y-14.7*z,23.4*z,15.3*z)
  }else{
   for(const [a,b] of arch)c.lineTo(x+a*z,y-b*z)
  }
  c.clip()
  return true
 }
 function sightline(view){
  const station=pos-view.base<mouth?mouth:exit
  return portal(view,station)?station:-1
 }
 function tunnel(view){
  const {idx,frac,base,horizon,focus,cam}=view
  if(pos<mouth-360||pos>exit+base)return
  const cross=s=>{
   const u=s-idx,j=floor(u),z=F/max(.18,u-frac+base)
   const x=focus+z*(j>=0?centers[j]+(u-j)*(centers[j+1]-centers[j]):-offset)
   const y=horizon+cam*z
   return arch.map(([a,b])=>[x+a*z,y-b*z])
  }
  const clipped=portal(view,mouth)
  const end=min(exit,mouth+6*floor((idx+366-mouth)/6))
  let far=cross(end)
  if(end<exit){
   c.fillStyle='#13091e';c.beginPath()
   for(const p of far)c.lineTo(...p)
   c.fill()
  }
  for(let m=end-6;m>=mouth&&m+6>pos-base+.2;m-=6){
   let near=cross(max(m,pos-base+.2))
   const {panels,rim}=bands[(m-mouth)/6]
   for(let k=0;k<near.length-1;k++){
    let a=near[k],b=near[k+1],u=far[k+1],v=far[k]
    if(max(a[0],b[0],u[0],v[0])<0||min(a[0],b[0],u[0],v[0])>W||max(a[1],b[1],u[1],v[1])<0)continue
    c.fillStyle=panels[k];c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineTo(...u);c.lineTo(...v);c.closePath();c.fill()
    c.strokeStyle=panels[k];c.lineWidth=1;c.stroke()
    if(k===1||k===20||k===6||k===15){
     c.strokeStyle=rim;c.lineWidth=max(.5,(near[20][0]-near[0][0])*.002)
     c.beginPath();c.moveTo(...a);c.lineTo(...v);c.stroke()
    }
   }
   if(m%24===0&&m>pos-base+1){
    c.strokeStyle=rim;c.lineWidth=max(.7,(near[20][0]-near[0][0])*.005)
    c.beginPath();for(const a of near)c.lineTo(...a);c.stroke()
   }
   // Suspended gold charms along the vault.
   if(m%36===0&&m>pos+1){
    const size=(near[20][0]-near[0][0])/19.2
    for(const i of [4,10,16]){
     const [cx,cy]=near[i]
     if(cy+4*size<0||cx<0||cx>W)continue
     c.save();c.translate(cx,cy);c.scale(size,size)
     c.strokeStyle='#ffce79';c.lineWidth=.055
     c.beginPath();c.moveTo(0,0);c.lineTo(0,2.3);c.stroke()
     c.translate(0,1.13);c.rotate(PI/4)
     c.strokeRect(-.48,-.48,.96,.96)
     c.fillStyle='#f57840';c.fillRect(-.29,-.29,.58,.58)
     glow(gold,0,0,1.6,1.6,.8);c.restore()
    }
   }
   far=near
  }
  if(clipped)c.restore()
 }
 function mouthGate(x,y,z,t){
  glow(cyan,x,y-16*z,28*z,21*z,.32)
  if(fox.naturalWidth)c.drawImage(fox,x-24*z,y-31*z,48*z,32*z)
  for(let k of [-1,1]){
   glow(gold,x+5*k*z,y-16.7*z,2.7*z,1.3*z,.4+.22*sin(t*4))
   glow(red,x+k*7*z,y-z,4*z,2.1*z,.66)
  }
 }
 // A rotating seal opens a circular window in a solid wall without hiding the road beyond it.
 function wall(x,y,z,d,t){
  const open=smooth((113-d)/80),r=(2.8+7.8*open)*z
  const mid=y-4.35*z
  c.save()
  if(open>0){
   c.beginPath();c.rect(0,0,W,H);c.moveTo(x+r*open,mid);c.arc(x,mid,r*open,0,TAU)
   c.clip('evenodd')
  }
  draw(1,x,y+.35*z,27*z,18.4*z)
  c.restore()
  c.save();c.beginPath();c.rect(0,0,W,y);c.clip()
  c.translate(x,mid);c.rotate(.49*t)
  const ink=charged?'#fff2a6':'#ffc262'
  c.strokeStyle=ink;c.fillStyle=ink;c.lineWidth=.074*z
  for(let n of [.94,1,1.15]){
   c.beginPath();c.arc(0,0,r*n,0,TAU);c.stroke()
  }
  for(let i=0;i<48;i++){
   c.rotate(TAU/48)
   c.fillRect(-.038*r,r*1.04,.076*r,.045*r)
   if(i%6===0){
    c.fillRect(-.115*r,r*1.18,.23*r,.035*r)
    c.fillRect(-.11*r,r*1.24,.09*r,.035*r)
    c.fillRect(.02*r,r*1.24,.09*r,.035*r)
    glow(gold,0,r,.36*r,.36*r,.88)
   }
  }
  c.restore()
  if(open<.12)glow(gold,x,mid,r*1.8,r*1.8,.6)
  glow(gold,x,y,8*z,1.2*z,.48)
 }
 function talisman(x,y,z,t){
  glow(gold,x,y-1.6*z,2.2*z,2.7*z,.9)
  c.save();c.translate(x,y-z*(1.6+.18*sin(t*4)));c.rotate(.12*sin(t*4))
  c.fillStyle='#fff083';c.fillRect(-.47*z,-1.03*z,.94*z,2.06*z)
  c.strokeStyle='#c04414';c.lineWidth=.055*z;c.strokeRect(-.41*z,-.96*z,.82*z,1.92*z)
  c.textAlign='center';c.fillStyle='#b53010';c.font='bold '+(.7*z)+'px serif'
  c.fillText('穿',0,-z*.13);c.fillText('牆',0,z*.65)
  c.restore()
 }
 function streetMask(x,y,z,d,t,side){
  if(!masks.naturalWidth)return
  const change=smooth((110-d)/35),w=10*z,h=12*z
  y-=z*(1.7+sin(t*2+side))
  c.save();c.translate(x,y);c.rotate(side*.11*sin(t*2))
  glow(red,0,-h*.5,w,w,change*.75)
  c.drawImage(masks,0,0,576,730,-w/2,-h,w,h)
  if(change>0){
   c.beginPath();c.rect(-w/2,-h,w,h*change);c.clip()
   c.drawImage(masks,576,0,576,730,-w/2,-h,w,h)
   if(change<1)glow(red,0,h*(change-1),w*.75,h*.1,.92)
  }
  c.restore()
 }
 function prop(m,x,y,z,d,t){
  if(m===mouth)mouthGate(x,y,z,t)
  if(inside(m)&&m%24===0){
   for(const side of [-1,1]){
    const xx=x+side*7.3*z
    const color=m<1872?red:cyan
    glow(color,xx,y-1.8*z,3.5*z,5*z,.83)
    glow(color,xx,y+.3*z,3.5*z,1.2*z,.64)
    flame(xx,y-.8*z,1.4*z,t+m)
   }
  }
  if(m===exit){
   glow(cyan,x,y-4*z,13*z,10*z,.55)
   sprite(2,x,y+.09*z,z*24.7,z*15.9)
  }
  if(m>=3520&&m<=4650&&m%160===0){
   const side=m%320===0?-1:1
   const sx=x+side*32*z,sy=y-z*(1.5+sin(t+m))
   glow(gold,sx,sy,21*z,3*z,.3)
   draw(3,sx,sy,26*z,29*z,side>0)
  }
  if(m===4056){
   let u=clamp((d-40)/155,0,1)
   const sx=x+(u*60-19)*z,sy=y-(8+sin(t))*z
   glow(gold,sx,sy,23*z,6*z,.52)
   draw(3,sx,sy,48*z,52*z,true)
  }

  if(walls.includes(m))wall(x,y,z,d,t)
  if(seals.includes(m)&&d>0)talisman(x+sealLane(m)*z,y,z,t)
 }
 // Moving actors travel a short distance ahead of the player, then drift clear.
 function actors(t,cockpit){
  const scale=min(H,W*.94),baseline=H*(cockpit ? .54 : .6)
  function actor(id,from,to,side,size,flip){
   if(pos<=from||pos>=to)return
   let u=(pos-from)/(to-from)
   const visibility=windowAt(u,0,1,.18),w=scale*size*(.52+.48*visibility)
   const sx=W*.5+side*(min(W*.3,H*.48)+.08*scale*sin(u*TAU)+(1-visibility)*w)
   const sy=baseline+scale*(.028*sin(t*2)-.06)
   c.globalAlpha=visibility
   glow(id===0?gold:cyan,sx,sy-.45*w,w*.75,w*.66,.5)
   if(id===5)sprite(5,sx,sy,w,w*.96,flip)
   else draw(id,sx,sy,w,w,flip)
   c.globalAlpha=1
  }
  actor(2,350,945,-1,.31,false)
  actor(5,2240,2640,1,.245,false)
  // Painted faces travel alongside the driver and peel back at the eyes.
  for(const [mark,side] of [[5040,-1],[5300,1],[5550,-1]]){
   const u=(pos-mark)/162
   if(abs(u)>=1)continue
   const fade=smooth((1-abs(u))*3)
   const z=scale*(.012+.009*fade)
   const d=90-u*80
   const place=W*.5+side*min(W*.31,H*.53)
   c.globalAlpha=fade
   streetMask(place,baseline,z,d,t,side)
   c.globalAlpha=1
  }
  actor(0,5790,6200,-1,.37,false)
  actor(0,6570,6915,1,.31,true)
  actor(2,7350,7990,1,.33,true)
  if(pos>5750&&pos<7100){
   const dist=min(...walls.map(s=>abs(pos-s)))
   if(dist<34)glow(gold,W/2,H*.44,W,H,.78*(1-dist/34))
   for(let i=0;i<40;i++){
    const u=(i*.618+pos/134)%1
    const a=i*8.05+t*.28
    const x=W*(.5+cos(a)*u*.73),y=H*(.42+sin(a)*u*.56)
    glow(gold,x,y,scale*.009,scale*.009,sin(PI*u))
   }
  }
 }
 return {chapters,preview,area,inside,clearing,reset,event,caption,backdrop,tunnel,sightline,prop,actors,
  get charms(){return charms}}
})()
