// Georeferenced course routes and pin layouts, independent of rendering.
export function project(c,lat,lon){return[(lon-c.lon)*111320*Math.cos(c.lat*Math.PI/180),-(lat-c.lat)*110540]}
export function unproject(c,x,z){return[c.lat-z/110540,c.lon+x/(111320*Math.cos(c.lat*Math.PI/180))]}
import {TOKYO} from './tokyo-routes.js?v=140';
export const WORLD_SITES={
 ginza:TOKYO,
 heping:{lat:25.1578,lon:121.7645,width:2100,depth:2400,zoom:14,datum:0,alt:20,en:'KEELUNG · HEPING ISLAND / ZHENGBIN',route:[[[25.16065,121.76415],[25.15420,121.763825],5,'和平島公園高地 → 正濱彩色屋'],[[25.1608,121.7670],[25.1570,121.7628],5,'東側高地 → 西岸'],[[25.1557,121.7642],[25.1600,121.7643],5,'漁港 → 公園']]},
 maldives:{lat:5.83102,lon:73.20935,width:1800,depth:1800,zoom:14,datum:0,alt:8,en:'VELAA · FULL ISLAND & LAGOON',route:[[[5.82975,73.2089],[5.8320,73.20955],4,'南側海灘 → 島中央'],[[5.8320,73.20955],[5.8310,73.2082],4,'島中央 → 西岸'],[[5.8310,73.2082],[5.8302,73.2104],4,'西岸 → 東側沙灘']]},
 central:{lat:24.135,lon:121.276,width:4200,depth:4200,zoom:12,datum:2900,alt:3275,en:'HEHUANSHAN · CENTRAL RANGE',route:[[[24.14263,121.2719],[24.1371,121.2761],5,'合歡主峰區 → 武嶺'],[[24.1371,121.2761],[24.1288,121.2738],5,'武嶺 → 南側山脊'],[[24.1288,121.2738],[24.12224,121.27279],5,'南側山脊 → 昆陽']]},
 alps:{lat:45.9885,lon:7.769,width:5200,depth:4400,zoom:12,datum:2300,alt:3089,en:'SWISS ALPS · GORNERGRAT / RIFFELBERG',route:[[[45.98333,7.78472],[45.989,7.774],5,'Gornergrat → 山脊'],[[45.989,7.774],[45.993,7.755],5,'山脊 → Riffelberg'],[[45.993,7.755],[45.987,7.764],5,'Riffelberg → 高山湖區']]}
};
export function expandCourse(original){const site=WORLD_SITES[original.id];if(!site)return original;const c={...original,...site,world:true,type:'geo',description:site.en+' · 公開地理資料／原創擊球路線',bounds:{x0:-site.width/2,x1:site.width/2,z0:-site.depth/2,z1:site.depth/2},landmarks:[]};c.holes=site.route.map(([a,b,par,name])=>({tee:project(c,...a),cup:project(c,...b),par,name}));c.roof=site.roof?{x:c.holes[0].tee[0],z:c.holes[0].tee[1],w:21,d:25,h:32}:null;const layout=golfLayout(c);c.greens=layout.greens;c.sand=layout.bunkers;c.waterAreas=original.id==='alps'?[[...project(c,45.9838,7.7623),70,43]]:[];c.waterLevel=original.id==='alps'?145:-.49;return c}
function golfLayout(c){const greens=[],bunkers=[];for(const h of c.holes){const [x,z]=h.cup,dx=x-h.tee[0],dz=z-h.tee[1],len=Math.hypot(dx,dz)||1,ux=dx/len,uz=dz/len;greens.push([x,z,c.id==='ginza'?12:18,c.id==='ginza'?10:15]);if(c.id!=='ginza')for(const [a,b,rx,rz] of [[-12,25,11,7],[-18,-25,10,6],[-52,20,13,8]])bunkers.push([x+ux*a-uz*b,z+uz*a+ux*b,rx,rz,.8])}return{greens,bunkers}}
