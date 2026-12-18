// Distances are along the route, with signed offsets from its centreline.
// Render and collide with a single closed mesh, including the underside.
const {sin,cos,PI,abs,hypot,ceil,min,max}=Math;
const slab=0xadb7b7,steel=0x657988,cable=0xc8d1d2,ivory=0xf6f1dc;
const linear=v=>v>10?((v/255+.055)/1.055)**2.4:v/3294.6;
export function structure(name,x0,y0,z0){
  const vertices=[],colors=[],indices=[];
  function quad(a,b,c,d,color){
    const k=vertices.length/3;
    const r=linear(color>>16),g=linear(color>>8&255),blue=linear(color&255);
    for(const [x,y,z] of [a,b,c,d]){
      vertices.push(x-x0,y-y0,z-z0);colors.push(r,g,blue);
    }
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function join(a,b,color){
    for(let i=0;i<4;i++)quad(a[i],b[i],b[(i+1)%4],a[(i+1)%4],color);
    quad(a[3],a[2],a[1],a[0],color);quad(...b,color);
  }
  function beam(a,b,w,h,color){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
    const flat=hypot(dx,dz),length=hypot(flat,dy);
    if(length<.0001)return;
    const ux=flat?dz/flat:1,uz=flat?-dx/flat:0;
    const vx=uz*dy/length,vy=flat/length,vz=-ux*dy/length;
    function section([x,y,z]){
      return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>
        [x+(i*w*ux+j*h*vx)/2,y+j*h*vy/2,z+(i*w*uz+j*h*vz)/2]);
    }
    join(section(a),section(b),color);
  }
  function finish(){
    return {name,position:new Float32Array(vertices),color:new Float32Array(colors),
      index:vertices.length>196605?new Uint32Array(indices):new Uint16Array(indices)};
  }
  return {finish,join,beam,quad};
}

export function bridgeRise(h){
  if(h.name.endsWith('青馬大橋'))return 27;
  if(h.name.endsWith('昂船洲大橋西')||h.name.startsWith('昂船洲大橋西'))return 60;
  if(h.name.endsWith('汲水門大橋'))return 23;
  return h.name.endsWith('澎湖跨海大橋')?6:3.5;
}

export function makeBridge(h){
  const {length:L,tee:[x0,z0],name}=h;
  const {join,beam,finish}=structure(name,x0,0,z0);
  const tsing=name.endsWith('青馬大橋'),penghu=name.endsWith('澎湖跨海大橋');
  const stone=name.startsWith('昂船洲大橋西'),kap=name.endsWith('汲水門大橋');
  const stayed=stone||kap,span=tsing?1377:stone?1018:kap?430:0;
  const left=(L-span)/2,right=L-left;
  function section(s){
    const [x,z]=h.at(s),[a,b]=h.at(s-9),[u,v]=h.at(s+9);
    const d=hypot(u-a,v-b),y=h.grade(s)+.052;
    return (lateral,rise=0)=>[x+lateral*(v-b)/d,y+rise,z-lateral*(u-a)/d];
  }
  const at=(s,d,y)=>section(s)(d,y);
  // The deck is inset into a short approach at either end, clear of the cup.
  const n=ceil((L-39)/10),thick=tsing?5.8:stayed?3:1.5;
  const sections=Array.from({length:n+1},(_,i)=>section(19.5+(L-39)*i/n));
  for(let i=0;i<n;i++){
    const a=sections[i],b=sections[i+1];
    const strip=(x,y,w,d,color)=>{
      const ring=p=>[p(x,y),p(x+w,y),p(x+w,y-d),p(x,y-d)];
      join(ring(a),ring(b),color);
    };
    strip(-10,-.16,20,thick,slab);
    // Inlaid paint and kerbs share edges with the asphalt.
    strip(-9,0,18,.16,0x4c5157);
    for(const side of [-1,1]){
      strip(side*9.56-.49,.21,.98,.43,slab);
      strip(side*9.67-.115,1.13,.23,.19,steel);
      strip(side*9.60-.065,.69,.13,.12,steel);
      beam(a(side*9.67,.15),a(side*9.67,1.1),.17,.19,steel);
      strip(side*8.59-.08,.012,.16,.022,ivory);
      if(i%2===0)strip(side*3.5-.095,.012,.19,.022,0xdfb658);
      if(tsing){
        beam(a(side*10,-.25),b(side*10,-thick),.39,.45,steel);
        beam(a(side*10,-thick),b(side*10,-.25),.39,.45,steel);
      }
    }
  }
  for(let s=51;s<L-32;s+=tsing?86:42){
    if(span&&s>left-30&&s<right+30)continue;
    const p=section(s);
    for(const d of [-6,6])beam(p(d,-h.grade(s)-3),p(d,-thick),2.4,3.6,slab);
    beam(p(-10,-thick-.7),p(10,-thick-.7),4,1.6,slab);
  }
  if(span){
    const towerY=tsing?206:stone?293:132;
    for(const s of [left,right]){
      const p=section(s),top=towerY-h.grade(s);
      for(const side of [-1,1]){
        const d=side*11.75;
        beam(p(d,-h.grade(s)-6),p(d,top),4.7,6.4,slab);
        beam(p(d,-h.grade(s)-4),p(d,4-h.grade(s)),12,16,steel);
        beam(p(d,top-3.5),p(d,top+.25),5.4,7,ivory);
        beam(p(d,top),p(d,top+.76),.68,.68,0xdd423b);
      }
      for(const rise of tsing?[top-7,top*.53,-8]:[-5,top-8]){
        beam(p(-11.8,rise),p(11.8,rise),4,4.2,slab);
      }
    }
    for(const side of [-1,1]){
      const d=11.75*side;
      if(tsing){
        const y=s=>s<left?4+(towerY-5-4)*(s/left)**1.58:
          s>right?4+(towerY-5-4)*((L-s)/left)**1.58:
          75+(towerY-5-75)*((s-L*.5)/(span*.5))**2;
        for(const [a,b,m] of [[56,left,21],[left,right,76],[right,L-56,21]]){
          const wire=s=>at(s,d,max(2,y(s)-h.grade(s)));
          for(let i=0;i<m;i++){
            const s=a+i*(b-a)/m;
            beam(wire(s),wire(s+(b-a)/m),1.08,1.08,steel);
            if(i)beam(wire(s),at(s,side*9.9,-.26),.21,.21,cable);
          }
        }
      }else{
        for(const s of [left,right])for(const dir of [-1,1]){
          for(let i=1;i<=16;i++){
            const anchor=s+dir*i*min(span*.48,left-37)/16;
            beam(at(s,d,towerY-h.grade(s)-5-(16-i)*(stone?4.8:1.9)),
              at(anchor,side*9.9,-.2),.29,.29,cable);
          }
        }
      }
    }
  }
  if(penghu){
    // The pair of white arches at the Tongliang entrance.
    for(const s of [34,41]){
      const p=section(s);
      for(const side of [-1,1])beam(p(10.65*side,-3),p(10.65*side,8.1),1.4,1.4,ivory);
      const point=i=>p(10.65*cos(i*PI/28),8+10*sin(i*PI/28));
      for(let i=0;i<28;i++)beam(point(i),point(i+1),1.4,1.38,ivory);
    }
    for(const d of [-9,-6,0,6,9]){
      const y=8+10*Math.sqrt(1-(d/10.65)**2);
      beam(at(34,d,y),at(41,d,y),.86,.94,ivory);
    }
  }
  return finish();
}
