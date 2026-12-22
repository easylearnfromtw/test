/* FLYER satellite navigation: illustrative orbital constellation and NASA GIBS imagery. */
export function createSatelliteNavigation(canvas){
 const D=Math.PI/180,R=6371000,A=26560000,period=43182,day=86164,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),wrap=x=>(x+540)%360-180;
 const vec=(lat,lon,r)=>[r*Math.cos(lat*D)*Math.cos(lon*D),r*Math.cos(lat*D)*Math.sin(lon*D),r*Math.sin(lat*D)];
 const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
 const ctx=canvas.getContext('2d'),button=document.createElement('button');button.type='button';button.textContent='MAP';button.setAttribute('aria-label','切換航線、衛星影像、GPS 衛星定位');button.style.cssText='min-width:38px;padding:2px 5px;font:700 10px monospace;color:#9fe3bc';
 canvas.parentElement.querySelector('header').append(button);
 let mode=0,img=null,status='IDLE',last=null,lastSec=-1,clock=0,sats=[];
 const names=['MAP','SAT','GPS'];button.onclick=()=>{mode=(mode+1)%3;button.textContent=names[mode];if(mode===1)load();if(last&&mode===2)draw(last)};
 function load(){if(status!=='IDLE'&&status!=='ERROR')return;status='LOADING';const image=new Image();image.onload=()=>{img=image;status='READY'};image.onerror=()=>{status='ERROR'};image.src='https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg&SRS=EPSG:4326&BBOX=-180,-90,180,90&WIDTH=2048&HEIGHT=1024';}
 function constellation(p,t){const a=p.lat*D,l=p.lon*D,up=vec(p.lat,p.lon,1),east=[-Math.sin(l),Math.cos(l),0],north=[-Math.sin(a)*Math.cos(l),-Math.sin(a)*Math.sin(l),Math.cos(a)],receiver=vec(p.lat,p.lon,R+Math.max(0,p.alt||0)),res=[];
 for(let plane=0;plane<6;plane++){const O=plane*Math.PI/3-2*Math.PI*t/day;for(let k=0;k<4;k++){const u=2*Math.PI*t/period+k*Math.PI/2+plane*Math.PI/12,inc=55*D;const x=A*(Math.cos(O)*Math.cos(u)-Math.sin(O)*Math.sin(u)*Math.cos(inc)),y=A*(Math.sin(O)*Math.cos(u)+Math.cos(O)*Math.sin(u)*Math.cos(inc)),z=A*Math.sin(u)*Math.sin(inc),delta=[x-receiver[0],y-receiver[1],z-receiver[2]],range=Math.hypot(...delta),el=Math.asin(cl(dot(delta,up)/range,-1,1))/D,az=(Math.atan2(dot(delta,east),dot(delta,north))/D+360)%360;
 res.push({id:plane*4+k+1,lat:Math.asin(z/A)/D,lon:Math.atan2(y,x)/D,el,az,range:range/1000,visible:el>=5,cn:cl(27+17*Math.sin(Math.max(0,el)*D),0,50)})}}
 return res.sort((a,b)=>b.el-a.el)}
 function txt(s,x,y,color='#d6e9e8',size=14,align='left'){ctx.fillStyle=color;ctx.font='600 '+size+'px monospace';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillText(String(s),x,y)}
 function line(a,b,c,d,col='#435e68'){ctx.strokeStyle=col;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.stroke()}
 function ring(x,y,r,color){ctx.strokeStyle=color;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()}
 function draw(p){last=p;const sec=Math.floor(p.elapsed||0);if(sec!==lastSec||!sats.length){lastSec=sec;sats=constellation(p,sec)}const visible=sats.filter(s=>s.visible),fix=visible.length>=4;ctx.fillStyle='#07151d';ctx.fillRect(0,0,600,390);ctx.fillStyle='#1b3039';ctx.fillRect(0,0,600,28);txt('GPS / GNSS · SIMULATED',10,14,'#98e4bb',15);txt(fix?'3D FIX':'ACQUIRING',590,14,fix?'#98e4bb':'#f8c678',14,'right');
 const cx=160,cy=154,rad=105;for(const r of [rad,rad*2/3,rad/3])ring(cx,cy,r,'#37515c');line(cx-rad,cy,cx+rad,cy);line(cx,cy-rad,cx,cy+rad);for(const [s,x,y] of [['N',cx,cy-rad-12],['E',cx+rad+12,cy],['S',cx,cy+rad+12],['W',cx-rad-12,cy]])txt(s,x,y,'#c0d7db',12,'center');
 for(const sat of visible){const r=rad*(90-sat.el)/90,x=cx+r*Math.sin(sat.az*D),y=cy-r*Math.cos(sat.az*D);ctx.fillStyle='#7be1a3';ctx.beginPath();ctx.arc(x,y,9,0,Math.PI*2);ctx.fill();txt(sat.id,x,y,'#082027',10,'center')}
 txt('PRN   EL    AZ    C/N₀',306,43,'#9bc4cf',13);visible.slice(0,9).forEach((s,i)=>{const y=67+i*23;txt(String(s.id).padStart(2,'0')+'   '+String(Math.round(s.el)).padStart(2,' ')+'°   '+String(Math.round(s.az)%360).padStart(3,'0')+'°',306,y,'#e1eeed',13);ctx.fillStyle='#2c424b';ctx.fillRect(496,y-5,85,10);ctx.fillStyle='#7ee1a1';ctx.fillRect(496,y-5,85*s.cn/50,10);txt(Math.round(s.cn),589,y,'#a9dcbf',10,'right')});
 line(10,287,590,287);txt('LAT '+Math.abs(p.lat).toFixed(5)+'° '+(p.lat>=0?'N':'S'),10,306,'#e0f0f0',15);txt('LON '+Math.abs(p.lon).toFixed(5)+'° '+(p.lon>=0?'E':'W'),590,306,'#e0f0f0',15,'right');txt('ALT '+Math.round(p.alt*3.28084)+' FT',10,332,'#a2dce8',15);txt('GS '+Math.round(p.speed*1.943844)+' KT',590,332,'#a2dce8',15,'right');txt('TRK '+String(Math.round((p.heading%360+360)%360)%360).padStart(3,'0')+'°',10,357,'#a2dce8',15);txt(visible.length+' / 24 SAT · MODEL',590,357,'#9ce3ad',15,'right');txt('NOT REAL SATELLITE EPHEMERIS',300,380,'#879da7',11,'center')}
 function update(p){last=p;if(mode===2)draw(p)}
 function mapSource(fallback){return mode===1&&img?img:fallback}
 function label(){return mode!==1?'':status==='READY'?'NASA GIBS · BLUE MARBLE':status==='LOADING'?'SAT IMAGE LOADING · MAP BACKUP':'SAT UNAVAILABLE · MAP BACKUP'}
 return {update,mapSource,label,get mode(){return mode},constellation};
}
