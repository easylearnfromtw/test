// @ts-check
// Taipei in metres. Only the numeric map index persists for the session.
// The active tiles own render resources. Collision never waits for a GPU upload.
'use strict';
class TaipeiWorld {
  static async load(){
    const response=await fetch('./assets/taipei/streets.bin');
    if(!response.ok)throw Error('地圖下載失敗');
    const stream=response.body.pipeThrough(new DecompressionStream('gzip'));
    return new TaipeiWorld(await new Response(stream).json());
  }
  constructor(data){
    this.index=new Map();
    this.border=data.border;
    this.names=data.names;
    this.metro=data.metro.map(([name,x,z])=>({name,x,z}));
    this.gate=this.metro.findIndex(m=>m.name==='松山機場');
    this.metro[this.gate]={name:'松山機場',x:0,z:0};
    this.tower={x:1283,z:-3244};
    this.proposals=new Map();
    this.lots=new Map();
    const add=(i,j,key,it)=>{
      const id=i*1000+j;
      if(!this.index.has(id))this.index.set(id,{roads:[],homes:[],water:[]});
      this.index.get(id)[key].push(it);
    };
    const lines=(records,water)=>{
      for(const row of records){
        const w=row[0],pad=water?w/2+2:2;
        for(let k=water?2:3;k+3<row.length;k+=2){
          const x=row[k],z=row[k+1],dx=row[k+2]-x,dz=row[k+3]-z,len=Math.hypot(dx,dz);
          if(!len)continue;
          const splits=Math.ceil(len/54);
          for(let m=0;m<splits;m++){
            const X=x+dx*m/splits,Z=z+dz*m/splits;
            const line={x:X,z:Z,ux:dx/len,uz:dz/len,len:len/splits,w,
              bridge:!water&&!!row[1],name:water?row[1]:this.names[row[2]]};
            const midX=X+.5*dx/splits,midZ=Z+.5*dz/splits;
            line.id=Math.floor(midX/64)*1000+Math.floor(midZ/64);
            if(!water){add(Math.floor(midX/64),Math.floor(midZ/64),'roads',line);continue}
            const span=pad+line.len/2;
            for(let i=Math.floor((midX-span)/64);i<=Math.floor((midX+span)/64);i++)
              for(let j=Math.floor((midZ-span)/64);j<=Math.floor((midZ+span)/64);j++)add(i,j,'water',line);
          }
        }
      }
    };
    lines(data.roads,false);lines(data.rivers,true);
    for(const home of data.houses)add(Math.floor(home[0]/64),Math.floor(home[1]/64),'homes',home);
    this.spawns=this.metro.map((stop,i)=>this.pickSpawn(stop,i)).filter(Boolean);
    if(!this.spawns.length)throw Error('找不到安全起點');
  }
  key(x,z){return Math.floor(x/64)*1000+Math.floor(z/64)}
  nearby(x,z,r,key){
    const out=[];
    for(let i=Math.floor((x-r)/64);i<=Math.floor((x+r)/64);i++)
      for(let j=Math.floor((z-r)/64);j<=Math.floor((z+r)/64);j++){
        const v=this.index.get(i*1000+j);
        if(v)out.push(...v[key]);
      }
    return out;
  }
  inside(x,z){
    let hit=false;
    for(let i=0,j=this.border.length-1;i<this.border.length;j=i++){
      const [X,Z]=this.border[i],[u,v]=this.border[j];
      if((Z>z)!==(v>z)&&x<(u-X)*(z-Z)/(v-Z)+X)hit=!hit;
    }
    return hit;
  }
  project(x,z,l){
    const d=Math.max(0,Math.min(l.len,(x-l.x)*l.ux+(z-l.z)*l.uz));
    const X=l.x+l.ux*d,Z=l.z+l.uz*d;
    return {x:X,z:Z,d:Math.hypot(X-x,Z-z),line:l};
  }
  nearestRoad(x,z,roads=this.nearby(x,z,68,'roads')){
    let best;
    for(const l of roads){
      const p=this.project(x,z,l);
      if(!best||p.d<best.d)best=p;
    }
    return best;
  }
  shore(x,z){
    let dist=Infinity;
    const lines=this.index.get(this.key(x,z))?.water;
    if(lines)for(const l of lines)dist=Math.min(dist,this.project(x,z,l).d-l.w/2);
    return dist;
  }
  wet(x,z){
    return this.shore(x,z)<0&&!this.nearby(x,z,38,'roads').some(l=>l.bridge&&this.project(x,z,l).d<=l.w*.5);
  }
  pickSpawn(stop,i){
    if(Math.hypot(stop.x,stop.z)<3200)return null;
    let best,score=Infinity;
    for(const l of this.nearby(stop.x,stop.z,110,'roads')){
      if(l.w<6||l.len<18||l.bridge)continue;
      const x=l.x+l.ux*l.len*.5,z=l.z+l.uz*l.len*.5;
      const cost=Math.hypot(x-stop.x,z-stop.z)-l.w*2-l.len*.18;
      if(cost>=score||!this.inside(x,z)||this.shore(x,z)<18||Math.hypot(x,z)<3150)continue;
      const direction=x*l.ux+z*l.uz<0?1:-1;
      best={x,z,i,name:stop.name,road:l.name,yaw:Math.atan2(l.ux*direction,l.uz*direction)};
      score=cost;
    }
    return best;
  }
  // A stable local random sequence based on position, independent of visit order.
  hash(x,z){
    let v=Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663);
    v=Math.imul(v^(v>>>16),0x7feb352d);
    v=Math.imul(v^(v>>>15),0x846ca68b);
    return ((v^(v>>>16))>>>0)/4294967296;
  }
  // Turn the nearest side toward the street. Preserve a clear entrance and road.
  lot(x,z,w,d,a,floors,roads){
    if(Math.hypot(x,z)<47||Math.hypot(x-this.tower.x,z-this.tower.z)<46||this.shore(x,z)<4)return;
    const road=this.nearestRoad(x,z,roads);
    let c=Math.cos(a),s=Math.sin(a);
    if(road){
      const dx=road.x-x,dz=road.z-z;
      const u=dx*c-dz*s,v=dx*s+dz*c;
      if(Math.abs(u)/w>Math.abs(v)/d){
        a+=Math.sign(u)*Math.PI/2;[w,d]=[d,w];
      }else if(v<0)a+=Math.PI;
      c=Math.cos(a);s=Math.sin(a);
      // Reserve the street even where two directional carriageways converge.
      for(const l of roads){
        const p=this.project(x,z,l);
        if(p.d>(w+d)*.5+7)continue;
        const lateral=Math.abs((p.x-x)*c-(p.z-z)*s);
        const front=Math.abs((p.x-x)*s+(p.z-z)*c);
        const room=l.w*.5+.85;
        if(lateral>=w*.5+room||front>=d*.5+room)continue;
        if(front/d>lateral/w)d=Math.min(d,2*(front-room));
        else w=Math.min(w,2*(lateral-room));
        if(w<4||d<4)return;
      }
    }
    const seed=this.hash(x,z);
    const h=Math.min(178,3.1*(floors||2+Math.floor(seed*seed*(w>16?14:6)))+1.2);
    return {x,z,w,d,a,h,c,s,seed,id:x+'_'+z};
  }
  candidates(i,j){
    const id=i*1000+j;
    if(this.proposals.has(id))return this.proposals.get(id);
    const cell=this.index.get(id),out=[];
    if(cell){
      const X=i*64+32,Z=j*64+32,roads=this.nearby(X,Z,105,'roads');
      for(const [x,z,w,d,a,h] of cell.homes){
        const b=this.lot(x,z,w/10,d/10,a/1000,h,roads);
        if(b)out.push(b);
      }
      // Fill unmapped gaps along wide streets. Never infill a river, park interior or bridge.
      const nearby=this.nearby(X,Z,84,'homes');
      for(const l of roads){
        if(l.len<15||l.bridge||l.w<6)continue;
        for(const k of [-1,1])for(let t=8;t<l.len;t+=16){
          const side=(l.w*.5+10.6)*k;
          const x=Math.round(l.x+l.ux*t+l.uz*side),z=Math.round(l.z+l.uz*t-l.ux*side);
          if(this.key(x,z)!==id||nearby.some(([u,v,w,d])=>Math.hypot(x-u,z-v)<10+Math.max(w,d)/20)||
             out.some(b=>Math.hypot(x-b.x,z-b.z)<15)||!this.inside(x,z))continue;
          const b=this.lot(x,z,10+this.hash(z,x)*3,13,Math.atan2(-l.uz*k,l.ux*k),0,roads);
          if(b)out.push(b);
        }
      }
    }
    this.proposals.set(id,out);
    return out;
  }
  // Pair each solid prop with its model before the tile is streamed.
  frontage(b,near){
    if(b.w<7 || Math.floor(b.seed*12)%3===0)return;
    const items=[
      ['utility_box_01',.62,1.25,.52],['hand_truck',.63,1.45,.74],
      ['barrel_03',.68,.95,.68],['painted_wooden_bench',1.46,1.04,.64],
      ['cardboard_box_01',.52,.47,.64],['plastic_crate_01',.46,.38,.56]
    ];
    const [file,width,height,depth]=items[Math.floor(b.seed*600)%items.length];
    const u=b.w*.32,v=b.d*.5+.12+Number(depth)*.5;
    const q=this.at(b,u,v),pad=.15+Math.hypot(Number(width),Number(depth))*.5;
    const road=this.nearestRoad(q.x,q.z);
    if(road && road.d<road.line.w*.5+pad+.72)return;
    for(const other of near){
      const [x,z]=this.local(other,q.x,q.z);
      if(Math.abs(x)<other.w*.5+pad+1.65&&Math.abs(z)<other.d*.5+pad+1.65)return;
    }
    return {...q,u,v,y:.025,width:Number(width),height:Number(height),depth:Number(depth),
      url:'taipei/'+file+'.glb',turn:b.a,cull:2};
  }
  // Keep a clear swept passage through the shop wall on both sides of a tile seam.
  // Test the original proposals, including neighbours not yet rendered. The result
  // must not depend on camera direction or load order.
  homes(i,j){
    const id=i*1000+j;
    if(this.lots.has(id))return this.lots.get(id);
    const src=this.candidates(i,j);
    if(!src.length)return src;
    const neighbours=[],out=[];
    for(let x=i-2;x<=i+2;x++)for(let z=j-2;z<=j+2;z++)neighbours.push(...this.candidates(x,z));
    for(const b of src){
      if(out.some(v=>v.id===b.id))continue;
      const near=neighbours.filter(v=>v!==b&&v.id!==b.id&&
        Math.hypot(v.x-b.x,v.z-b.z)<.71*(Math.max(b.w,b.d)+Math.max(v.w,v.d))+3);
      for(const quarter of [0,1,-1,2]){
        const a=b.a+quarter*Math.PI/2,s=Math.sin(a),c=Math.cos(a);
        const [w,d]=quarter%2?[b.d,b.w]:[b.w,b.d];
        const x=b.x+d*.5*s,z=b.z+d*.5*c;
        if(Math.hypot(x-this.tower.x,z-this.tower.z)<27||this.shore(x,z)<2)continue;
        const overlaps=near.some(v=>{
          const [u,r]=this.local(v,x,z);
          const du=Math.abs(s*v.c-c*v.s),dv=Math.abs(s*v.s+c*v.c);
          return Math.abs(u)<v.w/2+.68+1.6*du&&Math.abs(r)<v.d/2+.68+1.6*dv;
        });
        if(!overlaps){
          const lot={...b,a,w,d,s,c};
          out.push({...lot,prop:this.frontage(lot,near)});
          break;
        }
      }
    }
    this.lots.set(id,out);
    return out;
  }
  local(b,x,z){
    const dx=x-b.x,dz=z-b.z;
    return [dx*b.c-dz*b.s,dx*b.s+dz*b.c];
  }
  at(b,u,v){return {x:b.x+u*b.c+v*b.s,z:b.z-u*b.s+v*b.c}}
  area(x,z){
    const id=this.key(x,z);
    if(id===this.center)return;
    this.center=id;
    const i=Math.floor(x/64),j=Math.floor(z/64);
    this.close=[];
    for(let u=i-2;u<=i+2;u++)for(let v=j-2;v<=j+2;v++)this.close.push(...this.homes(u,v));
    this.roads=this.nearby(x,z,188,'roads');
    for(const cache of [this.lots,this.proposals])for(const key of cache.keys()){
      const dx=Math.round((id-key)/1000),dz=id-key-dx*1000;
      if(Math.abs(dx)>7||Math.abs(dz)>7)cache.delete(key);
    }
  }
  room(x,z){
    return this.close.find(b=>{
      const [u,v]=this.local(b,x,z);
      return Math.abs(u)<b.w/2&&Math.abs(v)<b.d/2;
    });
  }
  blocked(x,z,r){
    if(Math.hypot(x-this.tower.x,z-this.tower.z)<24+r)return true;
    for(const b of this.close){
      if(Math.abs(b.x-x)>41+r||Math.abs(b.z-z)>41+r)continue;
      const [u,v]=this.local(b,x,z),w=b.w/2,d=b.d/2;
      const prop=b.prop;
      if(prop && Math.abs(u-prop.u)<prop.width*.5+r && Math.abs(v-prop.v)<prop.depth*.5+r)return true;
      if(Math.abs(u)>w+r||Math.abs(v)>d+r)continue;
      if(r>.49||Math.abs(u)>w-r-.16||v< -d+r+.16)return true;
      if(v>d-r-.16&&Math.abs(u)>1.22-r)return true;
      if(Math.abs(u)>w-1.08-r&&Math.abs(v)<d*.56+r)return true;
    }
    return false;
  }
}
