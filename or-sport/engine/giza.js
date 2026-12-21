import {processionalCourts} from './giza-procession.js?v=207';
import {solid} from './scenery-solid.js?v=201';
import {polygonBounds,hash} from './tokyo-field.js?v=191';

// East, south, base side and surviving height in metres, then the number of rows.
// Khafre retains its pale limestone mantle. Menkaure has a granite skirt.
const pyramids=[
  ['古夫金字塔',0,0,230.4,138.5,203],
  ['卡夫拉金字塔',-334,358,215,136.4,184],
  ['孟卡拉金字塔',-572,743,103,63,88],
  ['王后塔 G1-a',194,40,44,25,36],
  ['王后塔 G1-b',194,98,43,23,31],
  ['王后塔 G1-c',194,150,42,21,29],
  ['卡夫拉衛星塔',-334,505,22,6,9],
  ['孟卡拉王后塔西',-607,826,31,12,18],
  ['孟卡拉王后塔中',-565,826,31,12,18],
  ['孟卡拉王后塔東',-523,826,35,19,25]
];
const limestone=[0xd7ac79,0xd8af7c,0xe0b787,0xd3a775,0xdab483];
const granite=[0xa96348,0xb6785c,0xb37253,0xa96a56];
const square=(a,h,x=0,z=0,b=a)=>[[x-a,h,z-b],[x+a,h,z-b],[x+a,h,z+b],[x-a,h,z+b]];

function pyramid(ground,[name,x,z,side,height,rows],index){
  return solid(name,x,ground(x,z),z,({loft,quad,beam})=>{
    const top=[6.3,1.35,2.6][index]??side*.09;
    const radius=t=>side*.5*(1-t)+top*t;
    const foundation=square(side*.5,0);
    loft([square(side*.5+1,-6),foundation],[0xb08a62],false);
    let previous=foundation;
    for(let j=1;j<=rows;j++){
      // Carve one continuous flight of steps, avoiding coplanar overlapping boxes.
      const t=j/rows,level=t+.055*t*(1-t)+.00065*Math.sin(j*2.83)*Math.sin(t*Math.PI);
      const h=height*level,r=radius(level),next=square(r,h);
      const casing=index===1&&t>.775;
      const palette=index===2&&j<17?granite:limestone;
      const stone=palette[Math.floor(hash(j*137,index*29)*palette.length)];
      if(casing){
        loft([previous,next],[j===Math.floor(.775*rows)+1?0xe2caa4:0xffecc7],false);
      }else{
        const edge=square(r+(previous[1][0]-r)*(.66+.24*hash(j*43,17)),h);
        loft([previous,edge,next],[stone],false);
      }
      previous=next;
    }
    quad(...previous.slice().reverse(),0xe4c393);
    if(index===0){
      // North entrance, offset to the east of the axis. Paired relieving chevrons.
      for(const side of [-1,1]){
        for(const h of [0,1.85])beam([7.3+side*6,16+h,-104+h*.8],[7.3,20+h,-101+h*.8],2.9,1.65,0xe8cba2);
        beam([7.3+side*3.1,13,-106],[7.3+side*3.1,16,-104],2,1.32,0xc69e75);
      }
      quad([4.8,13,-106.5],[4.8,16.5,-103.9],[9.8,16.5,-103.9],[9.8,13,-106.5],0x4c3222);
      quad([4.8,16.5,-103.9],[7.3,18.7,-102.2],[7.3,18.7,-102.2],[9.8,16.5,-103.9],0x704730);
    }
  },side>100?6:3);
}

// The lion looks east. Cross sections run from the tail through the shoulders
// to the paws, with a separate flared nemes, brow and eroded facial features.
function sphinx(ground){
  return solid('獅身人面像',327,ground(327,437),437,({ring,loft,beam})=>{
    const skin=[0xd0a16f,0xd6a773,0xd7aa78,0xd1a373];
    const body=rows=>loft(rows.map(([x,y,w,d])=>ring(x,y,0,w,d,22)),skin);
    body([[-8,-5,29,10],[-8,2,28,9.6],[-9,5,26,8.7],[-9,7.2,24,7.6],[-7,8.2,21,6.1],[-5,8.6,17,4.7]]);
    body([[11,2,8,8.8],[12,8,7.8,8.1],[13,11.3,6.5,5.9],[14,14.3,4.3,4.2]]);
    for(const s of [-1,1]){
      loft([[-24,-4,12,6],[-24,3.5,11,5.5],[-23,7,8,4.2],[-24,8.3,5,2]].map(
        ([x,y,a,b])=>ring(x,y,s*5.4,a,b,14)),skin);
      loft([[22,-4,14,2.85],[22,2.1,14.2,2.64],[19,3.2,11.9,2.45],[15,5,6,2.7]].map(
        ([x,y,a,b])=>ring(x,y,s*5.45,a,b,14)),skin);
      for(let toe=0;toe<4;toe++){
        const z=s*(3.55+toe*1.22);
        loft([ring(33,-1,z,3.4,.69),ring(33,2,z,3,.67),ring(32,2.48,z,2.4,.55)],skin);
      }
      loft([[13,8.2,6.8,4.1,1.2],[13,11,6,4.1,1.85],[13,15,5.25,4.1,2.25],
        [13.4,17.6,4.1,3.55,1.74],[13.5,19.5,2.5,3.12,1.4]].map(
        ([x,y,z,a,b])=>ring(x,y,s*z,a,b,10)),skin);
      loft([ring(15,14,s*3.5,.73,.47),ring(15,15.8,s*3.5,1,.6),ring(15,16.7,s*3.5,.7,.38)],skin);
    }
    body([[13,16,4,4.8],[13.4,18.4,4.5,5],[13.6,19.7,3.5,4],[13.6,20,2.9,3.2]]);
    body([[17,12.55,1.75,1.38],[16.8,13.4,2.48,2.16],[16.4,15.3,2.8,3.2],
      [16,17.5,2.76,3.42],[15,18.65,2.75,3.25]]);
    for(const s of [-1,1]){
      beam([19.12,16.33,s*.31],[18.64,16.3,s*2.1],.22,.32,0xae7548);
      beam([19.17,15.95,s*.56],[18.8,15.96,s*1.77],.14,.16,0x714427);
      beam([19.27,13.74,0],[19,13.8,s*1.28],.24,.12,0x885235);
    }
    body([[19,14.6,.65,.65],[19.1,15.1,.81,.58],[18.8,16.35,.46,.3]]);
    beam([21.5,0,0],[21.5,3.7,0],2.44,.5,0xa87556);
  },2);
}

function temple(ground,[name,x,z,w,d]){
  return solid(name,x,ground(x,z),z,({loft,ring,beam})=>{
    const stone=[0xc89b6c,0xc7a07a,0xd1aa7e];
    loft([square(w,-8,0,0,d),square(w,.6,0,0,d)],stone);
    for(const s of [-1,1]){
      const count=Math.floor(w/4);
      for(let j=0;j<count;j++){
        const u=8*j-w+4,v=s*(d-5),t=hash(j*421,x+s);
        const h=t<.25?2+8*t:8.1;
        loft([ring(u,.6,v,1.85,1.85),ring(u,1.2,v,1.7,1.7),
          ring(u,1.3,v,1.33,1.33),ring(u,h,v,1,1),ring(u,h+.77,v,1.52,1.52)],stone);
        if(j>0&&h>8&&hash((j-1)*421,x+s)>=.25)beam([u-8,9.45,v],[u,9.45,v],3.2,1.25,0xc39567);
      }
      const end=d*.44;
      loft([square(4,.6,w-5,s*(end+2),end),square(3,11,w-5,s*(end+2),end-1)],granite);
      loft([square(3.2,11,w-5,s*(end+2),end-.8),square(3.7,12,w-5,s*(end+2),end-.4)],stone);
    }
  });
}

export function gizaMonuments(ground,structures,blocks,ruins,holes){
  processionalCourts(holes,ground,structures);
  pyramids.forEach((spec,i)=>structures.push(pyramid(ground,spec,i)));
  structures.push(sphinx(ground));
  for(const plan of [
    ['卡夫拉祭殿',-160,359,50,21],['孟卡拉祭殿',-474,743,46,20],
    ['獅身人面像神殿',394,444,21,22],['卡夫拉河谷神殿',394,497,21,22],
    ['孟卡拉河谷神殿',209,743,23,23]
  ])structures.push(temple(ground,plan));
  // The local OSM extract excludes the playing corridors and reconstructed landmarks.
  for(const p of ruins){
    let lo=Infinity,hi=-Infinity;
    for(let i=0;i<p.length;i+=2){
      const y=ground(p[i],p[i+1]);
      lo=Math.min(lo,y);hi=Math.max(hi,y);
    }
    const t=hash(p[0]*113,p[1]*317);
    blocks.add({...polygonBounds(p),p,base:lo-1,top:hi+1.2+2.8*t,color:limestone[Math.floor(t*limestone.length)]});
  }
}

// Cache a small plan view of each collider, including projecting ledges.
// Survey, mini-map and gameplay all use the same world-space alignment.
const outlines=new WeakMap();
function footprint(mesh){
  if(outlines.has(mesh))return outlines.get(mesh);
  const points=[],p=mesh.position;
  for(let i=0;i<16;i++){
    const ux=Math.cos(i*Math.PI/8),uz=Math.sin(i*Math.PI/8);
    let best=-Infinity,index=0;
    for(let j=0;j<p.length;j+=3){
      const extent=p[j]*ux+p[j+2]*uz;
      if(extent>best){best=extent;index=j}
    }
    points.push([p[index],p[index+2]]);
  }
  outlines.set(mesh,points);
  return points;
}

export function drawGiza(ctx,field){
  for(const {x,z,mesh} of field.structures){
    const cliff=mesh.name==='赤砂岩峽谷';
    if(!cliff&&!mesh.ornament)continue;
    ctx.fillStyle=cliff?'#a95e36':'#71472d';
    ctx.beginPath();
    for(const [u,v] of footprint(mesh))ctx.lineTo(x+u,z+v);
    ctx.closePath();ctx.fill();
    if(cliff){
      ctx.fillStyle='#d99354';ctx.beginPath();
      for(const [u,v] of footprint(mesh))ctx.lineTo(x+u*.58,z+v*.58);
      ctx.closePath();ctx.fill();
    }
  }
  for(const [,x,z,w] of pyramids){
    const corners=square(w/2,0,x,z);
    for(const [i,color] of ['#945933','#c48144','#ffe7a9','#f0b966'].entries()){
      const [a,,b]=corners[i],[u,,v]=corners[(i+1)%4];
      ctx.beginPath();ctx.moveTo(x,z);ctx.lineTo(a,b);ctx.lineTo(u,v);ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
    }
  }
  ctx.fillStyle='#c88a51';ctx.fillRect(291,427,57,20);
  for(const z of [429,440])ctx.fillRect(345,z,18,5);
  ctx.fillStyle='#f5ce94';ctx.beginPath();ctx.arc(341,437,9,0,2*Math.PI);ctx.fill();
}

// Cast the silhouette from the same dimensions as the collision mesh.
// The mask extends beyond the small shadow camera that follows the golfer.
export function pyramidShadows(ctx,dx,dz){
  for(const [,x,z,w,h] of pyramids){
    const corners=square(w/2,0,x,z);
    for(let i=0;i<4;i++){
      const [a,,b]=corners[i],[u,,v]=corners[(i+1)%4];
      ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(u,v);ctx.lineTo(x+dx*h,z+dz*h);
      ctx.closePath();ctx.fill();
    }
  }
  ctx.beginPath();ctx.ellipse(320+dx*7,437+dz*7,29,9,0,0,2*Math.PI);ctx.fill();
  ctx.lineWidth=10;ctx.beginPath();ctx.moveTo(341,437);ctx.lineTo(341+dx*19,437+dz*19);ctx.stroke();
}
