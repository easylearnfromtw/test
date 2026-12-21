import {filterMappedSurface} from './surface-filter.js?v=204';
import * as T from 'three';

// Paint once at load time. Mipmaps carry the same surface from a low shot
// to a whole-lane view, with no extra geometry for grout, wear or inlays.
export function atlas(size,draw,grain=0){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=size;
  const g=canvas.getContext('2d');
  let state=14917;
  const rand=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  draw(g,rand);
  if(grain){
    const pixels=g.getImageData(0,0,size,size),data=pixels.data;
    for(let i=0;i<data.length;i+=4){
      const t=grain*(rand()+rand()-1);
      data[i]+=t;data[i+1]+=t;data[i+2]+=t;
    }
    g.putImageData(pixels,0,0);
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;
  return map;
}

function stroke(g,color,width,points){
  g.beginPath();g.strokeStyle=color;g.lineWidth=width;
  points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();
}

const courses={
  rome:{base:'#ba9368',grout:'#998265',edge:'#813626',gold:'#ffe5a4',nx:5,ny:8},
  arc:{base:'#637482',grout:'#263847',edge:'#1b364a',gold:'#fdd69c',nx:8,ny:12},
  wall:{base:'#92897a',grout:'#49443c',edge:'#565147',gold:'#d7c5a0',nx:5,ny:11},
  palace:{base:'#91402c',grout:'#593b2a',edge:'#10544d',gold:'#f5c86c',nx:4,ny:6},
  louvre:{base:'#59949b',grout:'#245564',edge:'#234255',gold:'#d8fcff',nx:3,ny:4}
};

function inlay(g,id,x,width,edge,gold){
  g.save();g.translate(x,0);
  g.fillStyle=edge;g.fillRect(0,0,width,768);
  g.fillStyle=gold;
  for(const i of [1,width-4])g.fillRect(i,0,3,768);
  const gap=id==='rome'?48:64;
  for(let y=0;y<768;y+=gap){
    const m=width/2;
    if(id==='rome'){
      stroke(g,gold,3,[[7,y],[7,y+38],[width-8,y+38],[width-8,y+10],[14,y+10],[14,y+28],[m+2,y+28],[m+2,y+19]]);
    }else if(id==='palace'){
      for(const v of [-1,1])stroke(g,gold,2,[[m,y],[m,y+9],[m+12*v,y+20],[m+12*v,y+44],[m,y+55],[m,y+64]]);
      stroke(g,gold,3,[[m,y+21],[m+6,y+32],[m,y+43],[m-6,y+32],[m,y+21]]);
    }else if(id==='arc'){
      stroke(g,gold,2,[[m,y+6],[m+9,y+32],[m,y+58],[m-9,y+32],[m,y+6]]);
    }else{
      g.fillRect(m-3,y+28,6,8);
    }
  }
  g.restore();
}

export function laneMaterial(id){
  const {base,grout,edge,gold,nx,ny}=courses[id];
  const map=atlas(768,(g,rand)=>{
    const w=768/nx,h=768/ny;
    g.fillStyle=grout;g.fillRect(0,0,768,768);
    for(let row=0;row<ny;row++)for(let col=-1;col<nx;col++){
      const y=row*h,stagger=id==='arc'||id==='wall'||id==='rome';
      const x=(col+(stagger&&row%2?.5:0))*w;
      const bevel=id==='wall'?3:1.8;
      g.fillStyle=base;g.fillRect(x,y,w-bevel,h-bevel);
      g.fillStyle='rgba(245,230,202,'+rand()*.14+')';g.fillRect(x,y,w-bevel,h-bevel);
      g.fillStyle='#ffffff48';g.fillRect(x,y,w-bevel,2);g.fillRect(x,y,1.6,h-bevel);
      g.fillStyle='#18122430';g.fillRect(x,y+h-bevel-3,w-bevel,3);
      if(id==='louvre'){
        const grad=g.createLinearGradient(x,y,x+w,y+h);
        grad.addColorStop(0,'#16445772');grad.addColorStop(.42,'#d4ffff55');
        grad.addColorStop(.45,'#d4ffff17');grad.addColorStop(1,'#22576b66');
        g.fillStyle=grad;g.fillRect(x,y,w-2,h-2);
        for(const sign of [-1,1])stroke(g,'#dcfffeb3',1.8,[[x+w*.5,y],[x+w*(1+sign)*.5,y+h*.5],[x+w*.5,y+h]]);
      }else if(id==='palace'){
        for(let i=0;i<14;i++){
          const u=x+rand()*w;
          stroke(g,'#ffe1a316',rand()*2+1,[[u,y],[u+rand()*5,y+h*.6],[u-1,y+h]]);
        }
      }else{
        for(let n=0;n<70;n++){
          g.fillStyle=rand()>.5?'#ffedcb23':'#2016091f';
          g.fillRect(x+rand()*w,y+rand()*h,rand()*5+1,rand()*2+1);
        }
        if(id==='wall'&&rand()<.55){
          const u=x+rand()*w;
          stroke(g,'#362f264c',1.5,[[u,y],[u+6,y+12],[u+4,y+17],[u+11,y+27]]);
        }
      }
    }
    const trim=id==='palace'?48:id==='wall'?23:34;
    for(const x of [0,768-trim])inlay(g,id,x,trim,edge,gold);
    const fade=g.createLinearGradient(0,0,768,0);
    for(const [t,c] of [[0,'#050c278a'],[.14,'#15151e05'],[.5,'#ffffff0d'],[.86,'#15151e05'],[1,'#050c278a']])fade.addColorStop(t,c);
    g.fillStyle=fade;g.fillRect(0,0,768,768);
  },id==='louvre'?5:id==='wall'?27:16);
  return filterMappedSurface(new T.MeshStandardMaterial({map,side:T.DoubleSide,roughness:id==='louvre'?.32:.82,
    metalness:id==='louvre'?.19:.04,bumpMap:map,bumpScale:id==='louvre'?.014:.045}));
}

// North is up in this plan. The three playable streets leave the roundabout
// at the same angles as their ramps. Sidewalks and markings share one plane.
export const avenues=[-4,31,61,91,121,151,181,211,241,271,301,329].map(deg=>deg*Math.PI/180);
export function parisPlan(){
  return atlas(2048,(g,rand)=>{
    g.translate(1024,1024);g.scale(8,8);
    g.fillStyle='#a9a59a';g.fillRect(-128,-128,256,256);
    const disk=(r,c)=>{g.fillStyle=c;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill()};
    for(const a of avenues){
      g.save();g.rotate(a);
      g.fillStyle='#cbbfa9';g.fillRect(-6.3,-190,12.6,170);
      g.fillStyle='#474e57';g.fillRect(-4.55,-190,9.1,178);
      for(const sign of [-1,1]){
        g.fillStyle='#e7dda9';g.fillRect(sign*4.32,-190,.1,170);
        for(let j=25;j<180;j+=4.5)g.fillRect(sign*2.45,-j,.11,1.9);
      }
      g.fillStyle='#ebebe0';
      for(let j=23;j<180;j+=3.5)g.fillRect(-.075,-j,.15,2);
      for(let i=-7;i<8;i++)g.fillRect(i*.57-.15,-22.5,.31,2.35);
      g.fillRect(0,-23.7,4.3,.22);
      g.restore();
    }
    disk(18.9,'#464c54');
    for(let r=12;r<=18;r+=2.6){
      g.strokeStyle='#d2cfc1';g.lineWidth=.12;g.setLineDash([1.65,1.55]);
      g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();
    }
    g.setLineDash([]);disk(10.2,'#eee0c5');disk(9.8,'#b8ab96');
    for(let i=0;i<52;i++){
      g.rotate(Math.PI/26);
      stroke(g,'#847e75',.08,[[0,5],[0,10]]);
    }
    for(let i=0;i<18000;i++){
      g.fillStyle=rand()>.5?'#ffffff11':'#00000012';
      g.fillRect(rand()*256-128,rand()*256-128,.18,.17);
    }
  },14);
}

export function courtyardPaving(){
  return atlas(512,(g,rand)=>{
    g.fillStyle='#938976';g.fillRect(0,0,512,512);
    for(let x=0;x<512;x+=64)for(let y=0;y<512;y+=64){
      const v=160+Math.floor(rand()*28);
      g.fillStyle='rgb('+v+','+(v-11)+','+(v-24)+')';g.fillRect(x,y,62,62);
      g.fillStyle='#fbf5e450';g.fillRect(x,y,62,2);
    }
    g.strokeStyle='#575966';g.lineWidth=9;g.strokeRect(4,4,504,504);
    stroke(g,'#817562',6,[[0,256],[256,0],[512,256],[256,512],[0,256]]);
  },14);
}

export function atriumMosaic(){
  return atlas(1024,(g,rand)=>{
    g.translate(512,512);
    const circle=(r,c)=>{
      g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill();
    };
    circle(510,'#3c5259');circle(501,'#f7de9b');circle(493,'#425962');circle(473,'#f6e0b2');
    for(let i=0;i<96;i++){
      g.rotate(Math.PI/48);
      g.fillStyle=i%2?'#5f8280':'#375160';
      g.fillRect(-11,421,22+rand()*3,44);
      stroke(g,'#937956',2,[[0,398],[0,473]]);
    }
    circle(410,'#333d48');circle(401,'#daa95f');circle(390,'#f6e0bb');
    for(let i=0;i<16;i++){
      g.rotate(Math.PI/8);
      const tip=i%2?370:285;
      for(const side of [-1,1]){
        g.beginPath();g.moveTo(0,0);g.lineTo(0,tip);g.lineTo(side*32,144);g.closePath();
        g.fillStyle=side>0?'#496976':'#27455a';g.fill();
      }
    }
    circle(124,'#c69c5f');circle(110,'#415d63');circle(82,'#efdfa9');
  },12);
}

export function pyramidGlass(){
  return atlas(512,g=>{
    const grad=g.createLinearGradient(0,510,246,20);
    for(const [p,c] of [[0,'#163958'],[.38,'#448094'],[.52,'#b7e4ee'],[.66,'#6298aa'],[1,'#376588']])grad.addColorStop(p,c);
    g.fillStyle=grad;g.fillRect(0,0,512,512);
    for(const sign of [-1,1]){
      for(let i=0;i<12;i++){
        const x=i*512/11;
        stroke(g,'#c5fcff99',2,[[x,512],[x+sign*256,0]]);
      }
    }
  });
}
