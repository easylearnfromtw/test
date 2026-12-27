import {solid} from './scenery-solid.js?v=210';
import {project} from './world-sites.js?v=210';

// The material index is per vertex, so a whole landmark (including lights
// and windows) uses one draw call and one set of collision triangles.
const glow=rgb=>({rgb,finish:1});
const glass=rgb=>({rgb,finish:2});

export function buildSites(course,ground,structures,register){
  const reserves=[];
  register((name,lat,lon,radius,draw,yaw=0,base)=>{
    const [x,z]=project(course,lat,lon);
    const finishes=[];
    function faceColor(color){
      const k=color.finish??0;
      finishes.push(k,k,k,k);
      return color.rgb??color;
    }
    const body=solid(name,x,base??ground(x,z),z,tools=>{
      function box(x,y,z,w,h,d,color){
        const corners=v=>[[x-w/2,v,z-d/2],[x+w/2,v,z-d/2],[x+w/2,v,z+d/2],[x-w/2,v,z+d/2]];
        tools.join(corners(y-h/2),corners(y+h/2),color);
      }
      draw({...tools,box,glass,glow});
    },Math.max(3,Math.min(16,radius/7)),{faceColor,yaw});
    body.mesh.finishIndex=new Uint8Array(finishes);
    structures.push(body);
    reserves.push({x,z,radius,name});
  });
  return reserves;
}
