// @ts-check
// Simulation for the long evacuation. Coordinates and velocity are metres and m/s.
'use strict';
const serviceNames={metro:'文湖線救援列車',heli:'救援直升機',airship:'觀測飛行船'};
const species=['jiangshi','shrine','lantern','pilgrim','lizard','infected','runner','crawler','skeleton','husk','robot','stalker','spider'];
class TaipeiRun {
  constructor(map,saved){
    this.map=map;this.scene=new TaipeiScene(map);
    this.origin=saved?.origin||map.spawns[Math.floor(Math.random()*map.spawns.length)];
    const {x,z,yaw,i}=this.origin;
    if(!saved)Object.assign(player,{x,z,yaw,pitch:.045});
    map.area(player.x,player.z);
    this.broken=new Set(saved?.broken);
    this.nests=new Set(saved?.nests);
    this.invalid=new Set();
    this.o2=saved?.o2??100;this.trip=saved?.trip||null;
    this.event=saved?.event||null;this.next=saved?.next??6;
    this.nextHorde=saved?.nextHorde??3;
    this.giant=saved?.giant;this.waterSpirit=saved?.waterSpirit;this.swimming=false;this.under=false;this.pieces=[];
    this.cycle=saved?.cycle||0;
    this.stops=map.metro.map((station,i)=>{
      const loc=map.spawns.find(s=>s.i===i)||station;
      const yaw=loc.yaw||0;
      return {...this.offset(loc,yaw,-3.58,10.6),i,yaw,kind:'metro',name:station.name};
    }).filter(s=>s.i!==map.gate);
    this.stops.push({...this.offset(this.origin,yaw,-1.1,-10.7),yaw,kind:'heli',i},
                    {...this.offset(this.origin,yaw,2.79,13.6),yaw,kind:'airship',i});
    if(!saved){
      enemies=[];traffic=[];vehicles=[];loot=[];remaining=2700;
      for(const [id,type,u,v] of [[7,'moto',1.65,3],[8,'car',-1.65,-6]]){
        const pos=this.offset(this.origin,yaw,u,v);
        vehicles.push({...pos,id,type,a:yaw,speed:0,hp:100,fuel:100,col:color(id===7?'b0432a':'abb8b6')});
      }
      for(const b of map.close){
        if(b.seed<.72)continue;
        loot.push({...map.at(b,0,-b.d*.26),type:Math.floor(b.seed*22)%3,used:false});
      }
    }
    this.locate();
  }
  snapshot(){
    return {origin:this.origin,giant:this.giant,waterSpirit:this.waterSpirit,broken:[...this.broken],nests:[...this.nests],o2:this.o2,
      trip:this.trip,event:this.event,next:this.next,nextHorde:this.nextHorde,cycle:this.cycle};
  }
  offset(o,a,u,v){return {x:o.x+Math.cos(a)*u+Math.sin(a)*v,z:o.z-Math.sin(a)*u+Math.cos(a)*v}}
  distance(o){return hypot(o.x-player.x,o.z-player.z)}
  locate(){
    const {map}=this;
    map.area(player.x,player.z);
    this.swimming=!this.trip&&!riding&&map.wet(player.x,player.z);
    this.under=this.swimming&&player.y<waterWave(player.x,player.z)-.12;
    this.room=!this.trip&&map.room(player.x,player.z);
  }
  makeNest(first=false){
    let best,score=Infinity;
    for(const b of this.map.close){
      if(this.nests.has(b.id)||this.broken.has(b.id)||b.w<6||b.h<9)continue;
      const p=this.map.at(b,0,b.d*.5+1),d=this.distance(p);
      if(d<8||d>65)continue;
      const dx=(player.x-p.x)/d,dz=(player.z-p.z)/d;
      if(dx*b.s+dz*b.c<.09)continue;
      const facing=-dx*Math.sin(player.yaw)-dz*Math.cos(player.yaw);
      const s=Math.abs(d-15)+13*(1-facing)+(clearLine(player.x,player.z,p.x,p.z)?0:36);
      if(s<score){score=s;best=b}
    }
    if(best&&(first||score<40)){
      this.nests.add(best.id);this.invalid.add(this.map.key(best.x,best.z));
      if(first){
        const p=this.map.at(best,0,best.d*.5);
        const turn=Math.atan2(p.x-player.x,p.z-player.z)-player.yaw;
        player.yaw+=.61*Math.atan2(Math.sin(turn),Math.cos(turn));
        player.pitch=.135;
      }
    }
  }
  setGiant(){
    const at=this.offset(player,player.yaw,0,73);
    const road=this.map.nearestRoad(at.x,at.z);
    if(!road)return;
    this.giant={x:road.x,z:road.z,a:player.yaw+Math.PI,kind:['devourer','wire','horse'][(this.cycle+this.origin.i)%3]};
  }
  parkWreck(){
    const p=this.offset(player,this.origin.yaw,-2.42,16);
    if(this.map.blocked(p.x,p.z,1)||this.map.wet(p.x,p.z))return;
    traffic.push({...p,type:'wreck',a:this.origin.yaw+.09,hp:28,speed:0,col:color('9a8874')});
  }
  spawn(count,alarm){
    const roads=this.map.roads.filter(l=>l.len>6&&this.distance(l)<104);
    if(!roads.length)return;
    let n=0;
    for(let k=0;k<count*16&&n<count;k++){
      const l=roads[Math.floor(rnd()*roads.length)],t=l.len*rnd(),q=(rnd()-.5)*l.w*.61;
      const x=l.x+l.ux*t+l.uz*q,z=l.z+l.uz*t-l.ux*q,d=this.distance({x,z});
      if(d<(alarm?24:15)||d>(alarm?91:60)||this.map.wet(x,z)||this.map.blocked(x,z,.36))continue;
      if(enemies.some(e=>hypot(x-e.x,z-e.z)<1.65))continue;
      const type=species[(n+this.cycle)%species.length];
      enemies.push({x,z,type,hp:type==='husk'?104:48,a:Math.atan2(player.x-x,player.z-z),
        attack:elapsed+1,dead:false,phase:rnd()*6.28,gait:0,alert:alarm?elapsed+18:0});
      n++;
    }
  }
  blast(source,house=false){
    const p=house?this.map.at(source,0,source.d*.5+.2):source;
    const y=house?5.8:1,range=house?14:10;
    if(house){
      this.broken.add(source.id);this.invalid.add(this.map.key(source.x,source.z));
    }else{source.hp=0;source.charred=true;source.speed=0}
    this.event={x:p.x,z:p.z,y,start:elapsed,house};
    this.pieces=[];
    for(let i=0;i<72;i++){
      const a=rnd()*6.28,speed=2+rnd()*10;
      this.pieces.push({x:p.x,y,z:p.z,vx:Math.sin(a)*speed,vz:Math.cos(a)*speed,vy:3+rnd()*14,
        r:.025+rnd()**3*.28,a,spin:rnd()*9-4.5,hot:i%3===0});
    }
    const power=o=>{
      const d=hypot(p.x-o.x,p.z-o.z,y-(o.y||1));
      return d<range&&clearLine(p.x,p.z,o.x,o.z)?(1-d/range)**2:0;
    };
    const impact=power(player);
    if(impact&&!this.trip){
      hurt(impact*44);
      const d=this.distance(p)||1;
      if(!riding)move(player,(player.x-p.x)*impact*2/d,(player.z-p.z)*impact*2/d,.38);
    }
    for(const v of vehicles)if(v!==source)v.hp=Math.max(0,v.hp-power(v)*78);
    for(const e of enemies)if(!e.dead){
      e.alert=elapsed+20;e.hp-=power(e)*102;
      if(e.hp<=0)e.dead=true;
    }
    const loud=clamp(1-this.distance(p)/100,0,1);
    realmQuake=Math.max(realmQuake,loud*.56);
    sound(82,.88,'sawtooth',loud*.16,18);sound(45,1.75,'triangle',loud*.35,16);
  }
  hazards(dt){
    const age=this.event?elapsed-this.event.start:Infinity;
    if(age<5)for(const p of this.pieces){
      if(p.asleep)continue;
      p.vy-=9.81*dt;
      const x=p.x+p.vx*dt,z=p.z+p.vz*dt;
      if(this.map.blocked(x,z,p.r*.4)){p.vx*=-.27;p.vz*=-.27}
      else{p.x=x;p.z=z}
      p.y+=p.vy*dt;p.a+=p.spin*dt;
      if(p.y<p.r){
        p.y=p.r;p.vy*=-.29;p.vx*=.65;p.vz*=.65;
        if(p.vy<.38)p.asleep=true;
      }
    }
    if(age>=5)this.pieces.length=0;
    if(age>21)this.event=null;
    if(this.trip)return;
    const wreck=vehicles.find(v=>v.hp<=0&&!v.charred);
    if(wreck){this.blast(wreck);return}
    if(elapsed<this.next)return;
    this.next=elapsed+19+randomRange(0,16);this.cycle++;
    const valid=b=>this.distance(b)>10&&this.distance(b)<58;
    let candidate=traffic.find(t=>!t.charred&&valid(t));
    if(!candidate&&this.cycle%2===1){
      const l=this.map.roads.find(l=>valid(l)&&l.w>=7&&!l.bridge);
      if(l){
        candidate={x:l.x+2*l.uz,z:l.z-2*l.ux,a:Math.atan2(l.ux,l.uz),speed:0,hp:1,type:'wreck',col:metal};
        traffic.push(candidate);
      }
    }
    if(candidate)this.blast(candidate);
    else{
      const available=this.map.close.filter(b=>valid(b)&&!this.broken.has(b.id)&&!this.nests.has(b.id));
      if(available.length)this.blast(available[Math.floor(rnd()*available.length)],true);
    }
    this.makeNest();
    traffic=traffic.filter(t=>this.distance(t)<140).slice(-10);
  }
  chase(dt){
    const alarm=!!riding||elapsed-lastFire<4||this.event&&elapsed-this.event.start<7;
    if(elapsed>=this.nextHorde){
      enemies=enemies.filter(e=>!e.dead&&this.distance(e)<139);
      const limit=renderTier===2?14:28;
      this.spawn(Math.min(limit-enemies.length,alarm?9:3),alarm);
      this.nextHorde=elapsed+(alarm?3.2:7.5);
    }
    const speed={jiangshi:2.35,shrine:1.78,lantern:3.2,pilgrim:1.9,lizard:4.5,robot:2.8,infected:2.1,husk:1.9,runner:6.4,spider:5.3,crawler:3.7,stalker:4.7,skeleton:3};
    for(const e of enemies){
      if(e.dead)continue;
      const d=this.distance(e);
      if(d>128){encounters.cancel(e);continue;}
      const dx=player.x-e.x,dz=player.z-e.z;
      const sensed=d<(riding?65+Math.abs(riding.speed)*2:elapsed-lastFire<4?79:26);
      if(sensed&&player.realm.shadowUntil<elapsed)e.alert=elapsed+7;
      if(e.alert<elapsed||this.under||player.realm.shadowUntil>elapsed){encounters.cancel(e);continue;}
      let vx=dx/(d||1),vz=dz/(d||1);
      // Choose different flanking angles, separate neighbours and follow obstacle edges.
      if(d>6){
        const arc=.39*Math.sin(e.phase);
        [vx,vz]=[vx-arc*vz,vz+arc*vx];
      }
      for(const b of enemies){
        if(b===e||b.dead)continue;
        const u=e.x-b.x,v=e.z-b.z,rr=u*u+v*v;
        if(rr<1.96&&rr>.001){vx+=u*(1/rr-.5);vz+=v*(1/rr-.5)}
      }
      const run=speed[e.type]*dt/Math.max(.5,hypot(vx,vz));
      const ox=e.x,oz=e.z;
      if(!encounters.locked(e)&&d>1.03&&!move(e,vx*run,vz*run,.26)){
        const turn=e.phase>3?1:-1;
        move(e,turn*vz*run,-turn*vx*run,.26);
      }
      e.a=Math.atan2(dx,dz);
      const travel=hypot(ox-e.x,oz-e.z);
      e.gait+=travel*3.5;e.visualMotion=lerp(e.visualMotion||0,Math.min(1,travel/(dt*2+.001)),.23);
      if(d<1.85&&riding&&Math.abs(riding.speed)>5){
        e.hp-=Math.abs(riding.speed)*3.8;riding.speed*=.95;
        if(e.hp<=0){realmKill(e);continue}
      }
      if(encounters.attack(e,1.6,1.15)){
        if(riding)riding.hp=Math.max(0,riding.hp-3);
        else hurt(e.type==='husk'?11:5,e);
        if(state==='end')return;
      }
    }
    for(const b of this.map.close)if(this.nests.has(b.id)){
      const p=this.map.at(b,0,b.d*.5);
      if(this.distance(p)<4.3&&elapsed>(this.bite||0)&&!this.room){
        this.bite=elapsed+2.2;hurt(9,p);sound(156,.72,'sawtooth',.058,38);
      }
    }
  }
  water(dt){
    const dive=keys.x||keys.control,up=keys[' '];
    const target=dive?-2.5:up?3.1:.61;
    player.vy=lerp(player.vy,target,1-Math.exp(-dt*4));
    const crest=.19+Math.sin(elapsed*2)*.048;
    player.y=clamp(player.y+player.vy*dt,-6.16,crest);
    if(player.y>=crest)player.vy=Math.min(player.vy,0);
    if(player.y<-.51){
      this.o2=Math.max(0,this.o2-dt*(keys.shift?4:2.6));
      if(!this.o2)hurt(dt*8);
    }
  }
  tick(dt){
    this.locate();
    if(!this.swimming)this.o2=Math.min(100,this.o2+dt*16);
    if(!this.trip){
      const g=this.giant;
      if(!g||this.distance(g)>170)this.setGiant();
      else{
        g.a=Math.atan2(player.x-g.x,player.z-g.z);
        if(this.distance(g)>10)move(g,Math.sin(g.a)*dt,Math.cos(g.a)*dt,.4);
        if(this.distance(g)<10&&elapsed>(g.attack||0)&&!this.room&&!this.under){
          g.attack=elapsed+3;realmQuake=.6;hurt(11,g);
        }
      }
      if(this.swimming&&(!this.waterSpirit||this.distance(this.waterSpirit)>50)){
        const lines=this.map.index.get(this.map.key(player.x,player.z))?.water||[];
        const near=lines.map(l=>this.map.project(player.x,player.z,l)).sort((a,b)=>a.d-b.d)[0];
        if(near)this.waterSpirit={x:near.x+near.line.ux*12,z:near.z+near.line.uz*12,a:0};
      }
      if(this.waterSpirit){
        const o=this.waterSpirit;
        o.a=Math.atan2(player.x-o.x,player.z-o.z);
        if(this.swimming&&this.distance(o)<5&&elapsed>(o.attack||0)){
          o.attack=elapsed+2;this.o2=Math.max(0,this.o2-12);hurt(4,o);
        }
      }
      if(this.room&&this.room.seed<.34&&elapsed>(this.scare||0)){
        this.scare=elapsed+16;sound(69,1.38,'sawtooth',.047,21);realmQuake=.26;
      }
    }
    if(this.trip)this.travel(dt);
    else this.chase(dt);
    if(state!=='end')this.hazards(dt);
  }
  interaction(){
    if(this.trip)return this.trip.kind==='metro'?{type:'transit',label:'下一站下車'}:null;
    if(hypot(player.x,player.z)<10)return {type:'escape',label:'登上撤離航班'};
    const at=this.stops.find(s=>this.distance(s)<3.7);
    if(at)return {type:'board',at,label:'搭乘'+serviceNames[at.kind]+'　往松山機場'};
    return null;
  }
  board(at){
    const {kind,i}=at,route=[];
    if(kind==='metro'){
      const step=Math.sign(this.map.gate-i);
      for(let j=i+step;j!==this.map.gate;j+=step){
        const point=this.stops.find(s=>s.kind==='metro'&&s.i===j);
        if(point)route.push(point);
      }
    }
    route.push({x:0,z:-4,name:'松山機場'});
    this.trip={kind,route,speed:0,stop:false};this.event=null;this.pieces.length=0;
    clearAim(true);player.vy=0;player.pitch=kind==='metro'?-.17:-.39;
    this.swimming=this.under=false;this.o2=100;
    notify(serviceNames[kind]+'　｜　前往松山機場');
    sound(590,.54,'sine',.067,860);
  }
  travel(dt){
    const t=this.trip,p=t.route[0],metro=t.kind==='metro',heli=t.kind==='heli';
    const d=this.distance(p),last=t.route.length===1;
    const height=metro?10:heli?182:132;
    const max=metro?22:heli?58:32,accel=metro?2:heli?6:3;
    const bearing=Math.atan2(p.x-player.x,p.z-player.z);
    const delta=bearing-player.yaw;
    player.yaw+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*3));
    const landing=last||t.stop;
    const desired=Math.min(max,Math.sqrt(2*accel*d),!metro&&player.y<26&&d>300?0:max);
    t.speed+=clamp(desired-t.speed,-accel*dt,accel*dt);
    const travel=Math.min(t.speed*dt,d);t.track=(t.track||0)+travel;
    player.x+=Math.sin(bearing)*travel;player.z+=Math.cos(bearing)*travel;
    const altitude=landing?Math.min(height,1.72+d*(metro?.17:.54)):height;
    player.y=metro?1.72:player.y+clamp(altitude-player.y,-dt*13,dt*10);
    if(d>.45)return;
    if(!landing){t.route.shift();return}
    if(player.y>1.88)return;
    this.trip=null;
    Object.assign(player,{x:p.x,z:p.z,y:1.72,vy:0,pitch:0});
    this.locate();notify('已抵達 '+p.name+(last?'　｜　按 E 登機':''));
  }
}
function randomRange(low,high){return low+rnd()*(high-low)}

function longMap(run){
  const c=/** @type {HTMLCanvasElement} */($('map')).getContext('2d'),K=run.trip?0.24:.84;
  c.save();
  c.fillStyle='#112128';c.fillRect(0,0,180,180);
  c.translate(90,90);c.scale(K,-K);c.translate(-player.x,-player.z);
  c.lineCap='round';
  for(const line of [...new Set(run.map.nearby(player.x,player.z,150,'water')),...run.map.roads]){
    c.strokeStyle=line.bridge===undefined?'#216379':line.w>=8?'#718987':'#435b60';
    c.lineWidth=Math.max(2,line.w*.83);c.beginPath();c.moveTo(line.x,line.z);
    c.lineTo(line.x+line.ux*line.len,line.z+line.uz*line.len);c.stroke();
  }
  c.lineWidth=1.5/K;c.strokeStyle='#ffcd80';c.setLineDash([5/K,6/K]);
  c.beginPath();c.moveTo(player.x,player.z);c.lineTo(0,0);c.stroke();
  const dot=(o,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(o.x,o.z,r/K,0,Math.PI*2);c.fill()};
  for(const o of run.stops)if(run.distance(o)<160)dot(o,4,'#62ebea');
  for(const e of enemies)if(!e.dead&&run.distance(e)<50)dot(e,2.3,'#fa6239');
  for(const v of vehicles)if(v.hp>0&&v!==riding)dot(v,3,'#ffc462');
  dot(target,7,'#ffb868');
  c.translate(player.x,player.z);c.rotate(-player.yaw);c.scale(1/K,1/K);
  c.fillStyle='white';c.beginPath();c.moveTo(0,9);c.lineTo(-5,-6);c.lineTo(0,-4);c.lineTo(5,-6);c.fill();
  c.restore();
}
function longHUD(run){
  const s=run.trip,r=run.map.nearestRoad(player.x,player.z,run.map.roads);
  const danger=enemies.filter(e=>!e.dead&&e.alert>elapsed&&run.distance(e)<74).length;
  const label=s?serviceNames[s.kind]:run.under?'水下探索':run.swimming?'河川水域':run.room?'室內避難':r?.line.name||run.origin.name;
  document.body.classList.toggle('transit',!!s);
  $('maplabel').textContent='© OpenStreetMap contributors';
  document.querySelector('.mission .eyebrow').textContent='TAIPEI   /   '+label;
  document.querySelector('.mission b').textContent=s?'下一站　'+s.route[0].name:'松山機場　01 登機口';
  $('objective').textContent=s?Math.round(s.speed*3.6)+' km/h　·　'+(s.stop?'即將下車':'救援專線'):
    run.swimming?'X 下潛 · 空白上浮 · Shift 快游':run.room?'沿原路離開　·　搜查補給':danger?'附近有 '+danger+' 隻異常體正在追擊':'藍點搭乘救援交通　·　黃點取車';
  $('oxygen').hidden=!run.swimming;
  $('oxygen').textContent='O₂　'+Math.ceil(run.o2)+'%　/　'+Math.max(0,waterWave(player.x,player.z)-player.y).toFixed(1)+' m';
  $('oxygen').classList.toggle('low',run.o2<25);
  if(s)$('cross').style.display='none';
  $('way').textContent='松山機場　'+(hypot(player.x,player.z)/1000).toFixed(2)+' km';
  $('way').style.visibility=s?'hidden':'';
  if(!s&&hypot(player.x,player.z)<80)$('way').textContent='松山機場　'+Math.round(hypot(player.x,player.z))+' m';
}
