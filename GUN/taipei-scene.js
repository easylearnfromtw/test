// @ts-check
// WebGL scenery for the long route. Mesh buffers live in a bounded neighbourhood.
'use strict';
class TaipeiScene {
  constructor(map){
    this.map=map;
    this.tiles=new Map();
    this.iron=color('344144');this.porcelain=color('d3ccae');
    this.jade=color('287664');this.ember=color('ff6326');
    this.palette=['9c877a','d5c9ae','b2b5ab','aa7261','aa9983','758b8a','baaf9d','b7a487'].map(color);
    this.shadowActive=false;
    this.origin=[0,0];
  }
  free(b){
    if(!b)return;
    gl.deleteBuffer(b.buf);gl.deleteVertexArray(b.vao);
  }
  clear(){
    for(const b of this.tiles.values())this.free(b);
    this.tiles.clear();
    if(this.shadow){
      gl.deleteTexture(this.shadow);gl.deleteFramebuffer(this.fbo);
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,shadowTexture);gl.activeTexture(gl.TEXTURE0);
    }
  }
  plane(x,y,z,w,d,a,c,m){
    const s=Math.sin(a),t=Math.cos(a);
    const p=(u,v)=>[x+u*w*t+v*d*s,y,z-u*w*s+v*d*t];
    quad(p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),[0,1,0],c,m);
  }
  bed(x,z,size){
    const distance=this.map.shore(x,z);
    if(Math.abs(distance)<size*.72&&size>1){
      for(const i of [-1,1])for(const j of [-1,1])this.bed(x+i*size/4,z+j*size/4,size/2);
    }else if(distance<0){
      this.plane(x,-.46,z,size,size,0,trees,4);
      this.plane(x,-7,z,size,size,0,this.palette[0],30);
    }else if(distance<1.6&&size<=2)box(x,-3.5,z,size,6.95,size,concrete,30);
    else this.plane(x,-.026,z,size,size,0,distance<20?trees:concrete,distance<20?16:28);
  }
  road(l,level){
    const x=l.x+l.ux*l.len/2,z=l.z+l.uz*l.len/2,a=Math.atan2(l.ux,l.uz);
    const lane=(dx,dz,w,d,y,c,m=25)=>this.plane(x+l.uz*dx+l.ux*dz,y,z-l.ux*dx+l.uz*dz,w,d,a,c,m);
    const y=.014+l.w*.001;
    lane(0,0,l.w,l.len+Math.min(3,l.w*.46),y,asphalt,2);
    if(l.w>=6){
      lane(-.066,0,.105,l.len,.042,yellow);lane(.121,0,.09,l.len,.042,yellow);
      for(const side of [-1,1]){
        lane(side*(l.w*.5-.18),0,.118,l.len,.045,red);
        if(l.w>8)for(let j=1;j<l.len-1;j+=6)
          lane(side*l.w*.305,j-l.len*.5,.11,2.65,.044,white);
      }
    }
    if(level<2&&l.len>22&&l.w>=8&&this.map.hash(x,z)>.69){
      for(let j=-4;j<=4;j++)lane(j*(l.w-.5)/9,l.len/2-2,.44,2.74,.048,white);
    }
    if(l.bridge){
      box(x,-.29,z,l.w,.58,l.len,concrete,30,a);
      for(const side of [-1,1])box(x+l.uz*l.w*.5*side,.38,z-l.ux*l.w*.5*side,.14,.72,l.len,metal,9,a);
    }
  }
  building(b,level,game,models){
    const {x,z,w,d,a,seed,h}=b;
    const id=Math.floor(seed*12),base=this.palette[(id+Math.floor(h))%8],pane=color('314044');
    const f=d*.5,ruined=game.broken.has(b.id)||game.nests.has(b.id);
    const part=(u,y,v,W,H,D,col,m=0)=>worldPart(b,u,y,v,W,H,D,col,m);
    if(level===2){
      box(x,h/2,z,w,h,d,base,1,a);
      return;
    }
    // The street floor and its collision shape share a 2.44 m clear doorway.
    const edge=(w-2.44)/2;
    part(0,1.76,-f+.075,w,3.52,.15,base,26);
    for(const side of [-1,1]){
      part((w/2-.075)*side,1.76,0,.15,3.52,d,base,26);
      part((1.22+edge/2)*side,1.73,f-.075,edge,3.46,.15,id%2?metal:pane,id%2?29:27);
    }
    part(0,3.25,f,2.44,.62,.19,this.iron);
    part(0,3.49,0,w+.2,.23,d+.34,concrete,30);
    const ext=Math.min(1.16,d*.1);
    const deck=ruined?Math.min(h,10):3.6;
    if(ruined){
      part(0,6.74,-.65,w,6.26,d-1.6,color('3d3636'),30);
      for(let k=0;k<14;k++){
        const t=k/13,p=this.map.at(b,(t-.5)*(w-1),f-.33);
        const fall=1.21*this.map.hash(k,z);
        box(p.x,9.83-fall*.4,p.z,w/12,.38+fall,.94,base,30,b.a);
        tube(p.x,9.04-fall,p.z,.026,.024,1.17+fall*.47,metal,'y',5);
        box(p.x,.08,p.z,.27+fall*.5,.14,.58,base,30,b.a+t);
      }
      part(0,6.56,f-1.35,w*.72,5.8,.4,color('140f13'));
      for(let k=-1;k<=1;k+=2){
        for(let j=0;j<6;j++){
          const q=this.map.hash(j,x+k);
          part(k*w*(.48-j*.026),4.3+.48*j,f-.15,w*(.092+q*.076),1.7,.75,base,30);
          const p=this.map.at(b,k*(1.6+q*(w*.46-1.6)),f+q*.5);
          box(p.x,.18,p.z,.42+q,.28+q*.4,.5,base,30,q*6);
          tube(p.x,7+q,p.z,.024,.021,2+q,metal,'y',5);
        }
      }
    }
    if(h>deck)part(0,(h+deck)/2,ext*.5,w,h-deck,d+ext,base,1);
    part(0,h+.07,.52*ext,w+.27,.2,d+ext+.3,concrete,30);
    const board=(u,y,v,W,H,id,A=a,vertical=false)=>{
      const p=this.map.at(b,u,v);district.board(p.x,y,p.z,W,H,id,A,vertical);
    };
    part(0,3.42,f+ext+.05,w,.98,.24,this.iron);
    board(0,3.42,f+ext+.185,Math.min(8.8,w-.24),.86,id);
    if(level>0)return;
    // Continuous sill bands break up wide procedural apartment blocks.
    for(let y=ruined?10.1:4.13;y<h-1;y+=3.1){
      part(0,y,0,w+.14,.105,d+.22,concrete,30);
    }
    part(0,.036,0,w,.08,d,this.palette[1],28);
    // Furniture leaves a continuous path down the middle.
    for(const side of [-1,1]){
      part(side*1.24,1.52,f+.067,.09,3,.14,this.iron,9);
      part(side*w*.24,3.25,.24*f,.098,.091,Math.min(3,d*.6),white,5);
      part(side*(w/2-.59),.42,0,.88,.84,d*.56,metal,30);
      for(let j=0;j<4;j++){
        const u=side*(w/2-.62),y=.93+j*.43;
        part(u,y,0,.86,.064,d*.56,this.porcelain);
        for(let k=-2;k<=2;k++)part(u,y+.15,k*.095*d,.34,.27,.24,this.palette[(j+id+k+2)%8]);
      }
      part(side*(w*.5-.19),1.72,f+ext*.8,.35,3.45,.35,base,26);
    }
    if(seed>=.34)board(0,1.95,-f+.16,Math.min(w*.78,5),1.23,id);
    const face=f+ext;
    if(id%3!==1){
      const dx=w*.42;
      part(dx,6.4,face+.63,.24,4,1.28,this.iron);
      for(const k of [-1,1])board(dx+k*.13,6.4,face+.63,1.21,3.89,id,a+k*Math.PI/2,true);
    }
    const n=Math.min(7,Math.max(1,Math.round(w/4.3))),span=w/n;
    for(let k=0;k<n;k++){
      const u=(k+.5)*span-w/2;
      if(id%2===0){
        for(let j=0;j<6;j++)part(u,2.91-.063*j,face+j*.154,span+.01,.089,.176,id%4?this.jade:red);
        part(u,2.5,face+.78,span,.11,.058,this.porcelain);
      }
      for(let y=ruined?11.95:5.75;y<Math.min(h-.76,21);y+=3.1){
        const lit=this.map.hash(k+x,y+z);
        part(u,y,face+.03,span*.81,1.89,.11,this.iron);
        part(u,y,face+.105,span*.75,1.69,.055,lit>.86?color('bf8449'):pane,lit>.86?5:27);
        part(u,y,face+.155,.076,1.71,.039,metal,9);
        part(u,y+.44,face+.16,span*.78,.064,.039,metal);
        part(u,y-.98,face+.19,span*.87,.13,.54,base,30);
        if(lit<.36){
          part(u,y-.34,face+.46,span*.86,.048,.055,metal,9);
          for(let j=-4;j<=4;j++)part(u+span*j*.1,y-.65,face+.46,.038,.66,.044,metal);
        }else if(lit<.68){
          const p=this.map.at(b,u+.5,face+.59);
          part(u+.5,y-.61,face+.35,1.1,.68,.52,this.porcelain,30);
          tube(p.x,y-.61,p.z,.27,.27,.061,dark,'z',10,a);
          for(let j=-2;j<=2;j++)part(u+.5,y-.61+j*.089,face+.65,.49,.02,.022,metal);
        }
      }
    }
    if(seed<.42){
      const p=this.map.at(b,0,-f*.35);
      tube(p.x,h+1.1,p.z,.93,.92,2.05,metal,'y',16);
      for(let j=0;j<4;j++)tube(p.x,h+.23+j*.48,p.z,.96,.96,.045,this.porcelain,'y',16);
    }
    const p=this.map.at(b,-w*.36,f+.69);
    if(id%3===0)models.push({...p,y:.02,width:.7,height:.9,depth:.76,url:'taipei/trashbag.glb',turn:a});
    if(id%4===1)models.push({...p,y:.02,width:2.5,height:7.9,depth:2.5,url:'taipei/street_lamp_02.glb',turn:a});
    // Opposite edge of the frontage, leaving the central doorway clear.
    if(w>5.5 && id%3!==0){
      const items=[
        ['utility_box_01',.62,1.25,.52],['hand_truck',.63,1.45,.74],
        ['barrel_03',.68,.95,.68],['painted_wooden_bench',1.46,1.04,.64],
        ['cardboard_box_01',.52,.47,.64],['plastic_crate_01',.46,.38,.56]
      ];
      const [file,width,height,depth]=items[Math.floor(seed*600)%items.length];
      const q=this.map.at(b,w*.32,f+.46);
      models.push({...q,y:.025,width,height,depth,url:'taipei/'+file+'.glb',turn:a,cull:2});
    }
    if(id%5===2){
      const pot={...p,a};
      tube(p.x,.27,p.z,.28,.36,.54,color('935637'));
      for(let j=0;j<9;j++){
        const t=j*2.4;
        jointSegment(pot,[0,.46,0],[.53*Math.cos(t),.85+(j%4)*.2,.52*Math.sin(t)],.096,.011,trees);
      }
    }
  }
  landmark(){
    const {x,z}=this.map.tower;
    const glass=color('366461');
    box(x,29,z,44,58,44,glass,1);
    for(let i=0;i<8;i++){
      const y=58+i*43;
      for(let j=0;j<7;j++){
        const w=39+j*1.72;
        box(x,y+3.1+j*6.12,z,w,6.25,w,glass,27);
        box(x,y+6.1+j*6.12,z,w+.8,.3,w+.8,metal);
      }
      box(x,y+42.95,z,51,.75,51,this.iron);
    }
    box(x,421,z,21,38,21,glass,1);
    tube(x,474,z,3,.7,68,metal);
    box(x,508,z,.9,1,.9,this.ember,5);
  }
  terminal(){
    for(const k of [-1,1])for(let j=1;j<5;j++){
      box(k*j*6,3,6,.31,6,.38,metal,9);
      box(k*j*6,5.95,5,.18,.25,12,white,5);
    }
    box(0,6.25,5,52,.24,12,concrete,30);
    box(0,7.63,-.93,52,2.53,.46,dark);
    district.board(0,7.65,-1.18,18,2.24,14,Math.PI);
    district.board(0,7.65,-.68,18,2.24,14,0);
    for(let j=-3;j<=3;j++)this.plane(j*1.1,.06,-4,.72,2,0,white,25);
    box(0,3.37,9,9,1.26,.21,dark);district.board(0,3.4,8.87,8,1.21,15,Math.PI);
  }
  tile(i,j,level,game){
    const id=i*1000+j,map=this.map,x=i*64+32,z=j*64+32,models=[];
    beginStream();
    this.bed(x,z,64);
    for(const l of map.index.get(id)?.roads||[])this.road(l,level);
    for(const b of map.homes(i,j))this.building(b,level,game,models);
    if(id===0)this.terminal();
    if(id===map.key(map.tower.x,map.tower.z))this.landmark();
    finishStream();
    const b=makeBuf();
    upload(b,G,gl.STATIC_DRAW);
    return Object.assign(b,{id,x,z,level,models});
  }
  stream(game){
    const {x,z}=camera,high=renderTier===0,flight=player.y>12;
    const range=flight?384:high?240:renderTier===1?195:153;
    const wanted=[];
    for(const [id,b] of this.tiles)if(hypot(b.x-x,b.z-z)>range+105||game.invalid.has(id)){
      this.free(b);this.tiles.delete(id);
    }
    game.invalid.clear();
    for(let i=Math.floor((x-range)/64);i<=Math.floor((x+range)/64);i++){
      for(let j=Math.floor((z-range)/64);j<=Math.floor((z+range)/64);j++){
        const id=i*1000+j,X=i*64+32,Z=j*64+32;
        const dist=hypot(X-x,Z-z);
        if(dist>range)continue;
        const level=flight?2:dist<(high?96:76)?0:dist<145?1:2;
        const current=this.tiles.get(id);
        if(current&&(current.level===level||current.level<level&&dist<135&&!flight))continue;
        wanted.push({i,j,id,level,dist,priority:dist+(entityVisible(X,9,Z,54,range)?0:60)});
      }
    }
    let budget=this.tiles.size?3:12;
    for(const task of wanted.sort((a,b)=>a.priority-b.priority)){
      if(task.dist>72&&--budget<0)continue;
      this.free(this.tiles.get(task.id));
      this.tiles.set(task.id,this.tile(task.i,task.j,task.level,game));
    }
  }
  shadows(game){
    this.shadowActive=false;
    if(!shadowReady||game.trip||game.under||renderTier===2||/** @type {HTMLSelectElement} */($('shadows')).value!=='on')return;
    if(!this.shadow){
      this.shadow=gl.createTexture();this.fbo=gl.createFramebuffer();
      gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.shadow);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,shadowSize,shadowSize,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
      for(const t of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,t,gl.NEAREST);
      for(const t of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,t,gl.CLAMP_TO_EDGE);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,this.shadow,0);
      gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
      this.ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    }
    if(!this.ready)return;
    this.shadowActive=true;
    if(this.shadowAt>elapsed&&hypot(player.x-this.origin[0],player.z-this.origin[1])<45)return;
    this.shadowAt=elapsed+.23;
    gl.bindFramebuffer(gl.FRAMEBUFFER,this.fbo);
    gl.viewport(0,0,shadowSize,shadowSize);gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.useProgram(shadowProgram);
    this.origin=[player.x,player.z];
    gl.uniform2f(gl.getUniformLocation(shadowProgram,'anchor'),...this.origin);
    for(const tile of this.tiles.values())if(hypot(tile.x-player.x,tile.z-player.z)<126)draw(tile);
    draw(dynBuf);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.useProgram(pr);
    gl.viewport(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight);
  }
  draw(){
    for(const b of this.tiles.values()){
      if(!entityVisible(b.x,22,b.z,72,450))continue;
      draw(b);
      for(const it of b.models)if(hypot(camera.x-it.x,camera.z-it.z)<56)sceneryVehicles.push(it);
    }
  }
}

class TaipeiActors {
  constructor(){
    this.spirits=new Apparitions();
    this.skin=color('843b40');this.vein=color('512338');this.bone=color('c98664');
    this.eye=color('ff9028');this.ink=color('100b13');this.cyan=color('4aa599');
  }
  nest(b,game){
    const origin=game.map.at(b,0,b.d/2+.49),o={...origin,a:b.a};
    const y=6.04+Math.sin(elapsed*1.56)*.08;
    const close=game.distance(o)<35,segments=close?18:8;
    const wide=Math.min(b.w*.43,6.1),phase=elapsed*1.34;
    const flesh=(x,Y,z,rx,ry,rz,c,m=31)=>ellipsoid(o,x,Y,z,rx,ry,rz,c,m,close?18:10,close?10:6);
    flesh(0,y,-.72,2.58,2.44,1.89,this.vein);
    for(let k=0;k<8;k++){
      const a=k*.785398+phase*.017;
      flesh(Math.cos(a)*1.66,y+Math.sin(a)*1.59,.19,.73,.73,.86,k%2?this.skin:this.vein);
      // Ring samples keep a continuous surface as the arm curls and flexes.
      const curve=t=>{
        const sw=Math.sin(3*t+phase+k*8),bend=Math.sin(t*6+phase*.83+k);
        const radius=1.16+t*(wide-1.16);
        return [Math.cos(a)*radius+t*(sw*.91+.55*bend),
          Math.max(.19,y+Math.sin(a)*radius*.75-2.52*t*t+(.75*bend+.66*sw)*t),
          .56+Math.sin(t*Math.PI)*1.56+t*.61+sw*.59+t*Math.sin(t*6+k+phase)];
      };
      const thickness=t=>.05+.638*Math.pow(1-t,1.09);
      const ring=t=>{
        const p=curve(t),a=curve(t-.01),b=curve(t+.01),r=thickness(t);
        const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2];
        const n=hypot(dx,dy)||1,mag=hypot(dx,dy,dz)||1;
        const turn=v=>[v[0]*bCos+v[2]*bSin,v[1],v[2]*bCos-v[0]*bSin];
        return Array.from({length:close?10:6},(_,j)=>{
          const ang=j*Math.PI*2/(close?10:6);
          const sn=Math.sin(ang),cs=Math.cos(ang);
          const N=[-dy/n*cs-dx*dz/(n*mag)*sn,dx/n*cs-dy*dz/(n*mag)*sn,n/mag*sn];
          const v=turn(p.map((c,i)=>c+N[i]*r));
          return [[o.x+v[0],v[1],o.z+v[2]],turn(N)];
        });
      };
      const bSin=b.s,bCos=b.c;
      let start=ring(0);
      for(let j=1;j<=segments;j++){
        const t=j/segments,end=ring(t);
        for(let l=0;l<end.length;l++){
          const m=(l+1)%end.length;
          const [A,B,C,D]=[start[l],start[m],end[m],end[l]],skin=l<end.length*.4?this.skin:this.vein;
          meshTri(A[0],B[0],C[0],A[1],B[1],C[1],skin,31);
          meshTri(A[0],C[0],D[0],A[1],C[1],D[1],skin,31);
        }
        if(close&&j%2===1){
          const [u,v,w]=curve(t),r=thickness(t);
          ellipsoid(o,u,v,w+r*.88,r*.37,r*.36,r*.22,this.bone,31,8,4);
          ellipsoid(o,u,v,w+r*1.06,r*.2,r*.21,r*.07,this.vein,31,7,3);
        }
        start=end;
      }
    }
    const [u,v]=game.map.local(b,player.x,player.z);
    const dx=u,dz=v-b.d*.5,dy=player.y-y,len=hypot(dx,dy,dz)||1;
    const blink=1-.94*Math.pow(Math.max(0,Math.cos(phase*.77)),92);
    const X=dx/len*.61,Y=dy/len*.43*blink,Z=1.99-(X*X+Y*Y)*.42;
    flesh(0,y,1,1.5,1.43,1.02,this.ink);
    flesh(0,y,1.33,1.35,blink*1.13,.81,color('b4784a'),32);
    flesh(X,y+Y,Z,.67,blink*.73,.36,this.eye,5);
    flesh(X,y+Y,Z+.257,.224,blink*.64,.167,this.ink,0);
    flesh(X-.105,y+Y+.26*blink,Z+.414,.089,.096*blink,.05,white,5);
    this.gaze={x:X,y:Y};
  }
  creature(e){
    const d=hypot(e.x-player.x,e.z-player.z);
    if(!entityVisible(e.x,1,e.z,2,92))return;
    const skin=this.skin,step=Math.sin(e.gait+e.phase);
    if(d<42&&['jiangshi','shrine','lantern','pilgrim'].includes(e.type))return this.spirits.wanderer(e,d);
    if(d<42&&e.type==='lizard')return this.spirits.lizard(e,d);
    if(e.type==='spider'||e.type==='crawler'){
      const h=e.type==='spider'?.86:.56,n=e.type==='spider'?4:2;
      ellipsoid(e,0,h,0,.48,.36,.71,this.vein,31);
      ellipsoid(e,0,h+.1,.47,.39,.27,.37,skin,31);
      for(const side of [-1,1]){
        for(let j=0;j<n;j++){
          const z=(j-(n-1)*.5)*.47;
          const s=Math.sin(e.gait+j*Math.PI+side*1.57);
          const knee=[side*(.83+.13*s),h+.42+.12*s,z+.22*s];
          const foot=[side*1.09,.035+.24*Math.max(0,s),z*1.75-.28*s];
          jointSegment(e,[0,h,z],knee,.126,.081,skin,31);
          jointSegment(e,knee,foot,.083,.015,this.bone,31);
        }
        ellipsoid(e,side*.143,h+.16,.793,.063,.07,.079,this.eye,5);
      }
    }else{
      enemy(e);
      if(e.type==='infected'||e.type==='skeleton'||e.type==='robot')return;
      const large=e.type==='husk',count=large?9:e.type==='runner'?3:5;
      const y=1.35+.04*Math.abs(step),skin=large?this.skin:this.vein;
      ellipsoid(e,0,y,-.11,large?.59:.31,large?.64:.43,.35,skin,31);
      for(let j=0;j<count;j++){
        const u=j/(count-1)*2-1;
        jointSegment(e,[u*.25,y+.15,-.12],[u*(large?.95:.52),y+1.19-.51*Math.abs(u)+step*.14,-.56+.13*step],.126,.009,this.bone,31);
      }
      for(const side of [-1,1]){
        ellipsoid(e,side*.086,1.79,.183,.046,.04,.031,e.type==='runner'?this.eye:this.cyan,5);
        if(large||e.type==='stalker'){
          const p=[side*.74,1.22,.55+step*.16*side];
          jointSegment(e,[side*.29,1.44,-.17],p,.19,.11,skin,31);
          jointSegment(e,p,[side*.46,.27,.81],.11,.025,this.bone,31);
        }
      }
    }
  }
  aquatic(game){
    const x=Math.floor(player.x/20)*20,z=Math.floor(player.z/20)*20;
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
      const X=x+i*20,Z=z+j*20;
      for(let k=0;k<9;k++){
        const t=game.map.hash(X+k,Z+k),d=t*6.28;
        const o={x:X+18*t,z:Z+10+9*Math.sin(k*13),a:d};
        if(game.map.shore(o.x,o.z)>-2)continue;
        ellipsoid(o,0,-6.84,0,1.12,.28+t,.89,concrete,30);
        for(let q=-1;q<=1;q++)jointSegment(o,[q*.15,-6.55,0],[q*.48+t*.26,-4.33-t,.41*Math.sin(elapsed+t*6)],.1,.015,trees,6);
        if(t>.7)continue;
        const fish={x:o.x+3*Math.sin(elapsed*.38+k),z:o.z+3*Math.cos(elapsed*.38+k),a:elapsed*.38+k+1.57};
        const y=-1.5-t*6+Math.sin(elapsed+qSeed(k))*.21;
        ellipsoid(fish,0,y,0,.12,.186,.46,this.cyan,9);
        jointSegment(fish,[0,y,-.26],[.13*Math.sin(elapsed*9+k),y,-.62],.052,.133,this.cyan);
        ellipsoid(fish,.091,y+.04,.19,.031,.031,.031,this.eye,5);
      }
    }
    function qSeed(k){return k*7.75}
  }
  transport(s){
    const o={...s,a:s.yaw||0},at=(x,y,z,w,h,d,c,m)=>worldPart(o,x,y,z,w,h,d,c,m);
    const off=elapsed*.31;
    if(s.kind==='metro'){
      // The entrance belongs to the evacuation network, not the exact station footprint.
      const p=(x,z)=>({x:s.x+x*Math.cos(o.a)+z*Math.sin(o.a),z:s.z-x*Math.sin(o.a)+z*Math.cos(o.a)});
      at(0,1.65,0,.117,3.3,.13,metal,9);
      at(0,2.93,0,1.25,.84,.18,dark);
      for(const k of [-1,1]){
        const face=p(0,k*.104);
        district.board(face.x,2.93,face.z,1.2,.75,18,o.a+(k>0?0:Math.PI));
        at(k*.33,.55,.03,.077,1.1,.105,metal,9);
      }
      at(0,.55,0,.75,.86,.184,metal);
      at(0,.68,0,.58,.12,.23,this.cyan,5);
      for(let i=-1;i<=1;i++)at(.67*i,.057,.48,.44,.012,.125,this.cyan,5);
    }else if(s.kind==='heli'){
      const h=6.8+.23*Math.sin(off*3);
      ellipsoid(o,0,h,0,1.36,1.26,2.77,color('505952'),9,18,8);
      ellipsoid(o,0,h+.3,1.27,1.28,.9,1.71,dark,27,16,8);
      jointSegment(o,[0,h,-1],[0,h+.68,-6.74],.75,.17,metal,9);
      at(0,h+1.46,-6.6,.146,1.85,.77,red);
      at(0,h+1.42,0,.18,.67,.18,metal);
      for(let k=0;k<2;k++)box(s.x,h+1.76,s.z,12,.06,.29,dark,9,elapsed*19+k*1.57);
      for(const side of [-1,1]){
        at(side,h-1.46,0,.12,.1,4.69,metal);
        at(side,h-1.09,0,.09,.8,.13,metal);
      }
    }else{
      const h=26+Math.sin(off);
      ellipsoid(o,0,h,0,6,5.8,16,color('beaa83'),30,24,12);
      at(0,h-6.3,.62,3.5,2.7,7,this.cyan,9);
      at(0,h-6.24,.6,3.59,1.1,7.05,dark,27);
      at(0,h,-13,.36,13,4.8,red);
      at(0,h,-13,14,.43,5.4,red);
    }
    if(s.kind!=='metro'){
      const index=s.kind==='heli'?19:20;
      at(0,1.69,0,1.4,.58,.12,dark);
      for(const k of [-1,1]){
        const a=o.a+(k>0?0:Math.PI);
        district.board(s.x+Math.sin(a)*.07,1.69,s.z+Math.cos(a)*.07,1.36,.55,index,a);
      }
      tube(s.x,1.2,s.z,.026,.026,2.4,metal);
      box(s.x,2.4,s.z,.46,.31,.46,this.cyan,5);
    }
  }
  tunnel(trip){
    // The train uses an isolated underground carriage to avoid surface clipping
    // on the simplified inter-station alignment.
    const o={x:player.x,z:player.z,a:player.yaw},h=player.y;
    const rail=(x,y,z,w,H,d,c,m=0)=>worldPart(o,x,h+y,z,w,H,d,c,m);
    rail(0,-2.4,48,8,.34,108,concrete,30);
    rail(0,3.18,48,8,.34,108,metal,30);
    rail(0,0,99,8,6,1,dark);
    for(const side of [-1,1]){
      rail(3.76*side,.36,48,.18,6,108,this.ink);
      rail(.83*side,-2.11,48,.12,.21,108,metal,9);
      rail(3.6*side,.51,48,.11,.103,108,metal,9);
    }
    const scroll=(trip.track||0)%7;
    for(let j=0;j<15;j++){
      const z=j*7-scroll;
      for(const side of [-1,1]){
        rail(3.54*side,0,z,.27,5.1,.32,metal,9);
        rail(3.39*side,1.5,z,.09,.13,2.73,this.cyan,5);
        rail(3.39*side,-.42,z,.12,.34,.19,this.eye,5);
      }
      for(let k=0;k<6;k++)rail(0,-2.21,z+k*1.16,2.46,.13,.28,metal);
      rail(0,2.7,z,7.5,.34,.36,this.ink);
    }
  }
  cockpit(trip){
    const rail=trip.kind==='metro',bar=rail?metal:dark;
    for(const k of [-1,1]){
      box(k*.73,.04,.81,.083,1.51,.12,bar,9);
      box(k*.73,-.47,.81,.12,.016,.14,this.cyan,5);
    }
    box(0,.54,.82,2,.17,.12,bar);
    box(0,-.61,.87,2,.35,.26,bar);
    if(!rail)for(let i=-3;i<=3;i++){
      box(i*.13,-.437,.734,.114,.106,.027,dark);
      box(i*.13,-.427,.714,.071,.028,.016,i===2?this.eye:this.cyan,5);
    }
  }
  draw(game){
    for(const e of enemies)if(!e.dead)this.creature(e);
    for(const b of game.map.close)if(game.nests.has(b.id)&&entityVisible(b.x,6,b.z,12,80))this.nest(b,game);
    for(const p of game.pieces)if(entityVisible(p.x,p.y,p.z,1,90))
      box(p.x,p.y,p.z,p.r*1.83,p.r*.76,p.r*1.3,p.hot&&elapsed-game.event.start<1.8?this.eye:dark,p.hot&&elapsed-game.event.start<1.8?5:30,p.a);
    for(const s of game.stops)if(game.distance(s)<130&&(!game.trip||game.distance(s)>36))this.transport(s);
    if(game.giant&&entityVisible(game.giant.x,10,game.giant.z,14,149))this.spirits.giant(game.giant,game.giant.kind);
    if(game.waterSpirit&&game.distance(game.waterSpirit)<62)this.spirits.river(game.waterSpirit);
    if(game.room&&game.room.seed<.34)this.spirits.grin(game.room);
    if(game.under)this.aquatic(game);
    if(game.room){
      const b=game.room,p=game.map.at(b,Math.sin(elapsed*1.2)*(b.w*.5-1.41),-.22*b.d);
      sceneryVehicles.push({...p,y:.087,width:.31,height:.19,depth:.54,url:'taipei/street_rat.glb',turn:Math.cos(elapsed*1.2)>0?1.57:-1.57});
    }
    for(const t of traffic){
      if(game.distance(t)>92)continue;
      if(t.charred)car({...t,col:color('272323')});
      else{
        const url='taipei/covered_car.glb';
        sceneryVehicles.push({x:t.x,y:.03,z:t.z,width:2.21,height:1.74,depth:4.7,url,turn:t.a});
        if(!sceneryModels.get(url)?.gpu)car(t);
      }
    }
  }
}
