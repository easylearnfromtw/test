// Shared read-only camera for real game scenes; regular game execution is unchanged.
export const previewEnabled=new URLSearchParams(location.search).get('preview')==='1';
const params=new URLSearchParams(location.search),token=params.get('previewToken')||'';
let first=true,view='wide',yaw=0,zoom=1,auto=true,started=0,base=null,ready=false;
const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
if(previewEnabled){document.documentElement.classList.add('actualScenePreview');const style=document.createElement('style');style.textContent='html.actualScenePreview,html.actualScenePreview body{margin:0!important;overflow:hidden!important;background:#152c37!important}html.actualScenePreview #world{position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;padding:0!important;overflow:hidden!important}html.actualScenePreview #world .scenePreviewCanvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;display:block!important}html.actualScenePreview.previewReady #world>:not(.scenePreviewCanvas){display:none!important}html.actualScenePreview.previewReady #game>:not(#world){display:none!important}html.actualScenePreview.previewReady #game:not([hidden]){position:fixed!important;inset:0!important;width:100vw!important;height:100dvh!important;display:block!important;padding:0!important}html.actualScenePreview.previewReady body>:not(#game):not(#world):not(script):not(style):not(link){display:none!important}html.actualScenePreview.previewReady .actualPreviewBack{display:block!important;position:fixed;top:12px;left:12px;z-index:99999;color:white;background:#19333eea;border-radius:10px;padding:10px;font:13px system-ui;text-decoration:none}';document.head.append(style);
 addEventListener('message',e=>{if(e.origin!==location.origin||e.source!==parent||e.data?.type!=='or-sport-preview-control'||e.data?.token!==token)return;const {command,value}=e.data;if(command==='view'){view=value==='close'?'close':'wide';zoom=1}else if(command==='rotate'){yaw=clamp(yaw+Number(value||0),-1.15,1.15);auto=false}else if(command==='zoom'){zoom=clamp(zoom*Number(value||1),.58,1.6)}else if(command==='auto'){auto=!!value}else if(command==='reset'){view='wide';yaw=0;zoom=1;auto=true}});
}
export function previewError(message){if(previewEnabled&&parent!==window)parent.postMessage({type:'or-sport-preview-error',token,message:String(message||'場景載入失敗')},location.origin)}
const layouts={
 bowling:{target:[0,1.2,-3.8],wide:[0,9.0,16.3],close:[0,3.05,15.15],fov:59,arc:.13,bounds:{min:[-12.6,1.7,-18.5],max:[12.6,11.55,16.5]}},
 basketball:{target:[0,1,-3.5],wide:[5,10.5,18],close:[3.5,5.5,10],fov:51},
 badminton:{target:[0,1,0],wide:[6,10,15],close:[3,4.2,9],fov:50},
 pickleball:{target:[0,.8,0],wide:[6,10,15],close:[3.5,4.2,9],fov:50},
 tabletennis:{target:[0,.85,0],wide:[3.4,3.8,5.6],close:[1.6,2.15,3.3],fov:48,arc:.22},
 fencing:{target:[0,1,0],wide:[5,9,19],close:[1,4,10],fov:49},
 rowing:{target:[0,.4,-12],wide:[13,19,17],close:[-3,6,12],fov:52},
 sky:{target:[0,0,-8],wide:[0,1,13],close:[0,1,8],fov:56,arc:.10},
 hunting:{target:[0,1,-5],wide:[3,9,18],close:[0,4,11],fov:51},
 football:{target:[0,1,-3],wide:[6,12,21],close:[0,6,17],fov:50},
 baseball:{target:[0,1,1],wide:[12,12,23],close:[7,5,15],fov:50},
 fishing:{target:[0,.5,1],wide:[11,12,20],close:[5,5.5,13],fov:50},
 skating:{target:[0,0,-12],wide:[5,13,19],close:[0,5,9],fov:52},
 tennis:{target:[0,1,-2],wide:[6,12,23],close:[0,6,16],fov:50},
 judo:{target:[0,1,0],wide:[9,9,17],close:[4,4,8],fov:49},
 curling:{target:[0,.2,-4],wide:[6,13,26],close:[2,6,16],fov:50},
 volley:{target:[0,1.5,0],wide:[7,13,23],close:[3,6,14],fov:52,arc:.25}
};
// Keep the camera orbit inside enclosed venues, including portrait zoom-out.
export function boundedEye(target,delta,bounds){if(!bounds)return target.map((v,i)=>v+delta[i]);let f=1;for(let i=0;i<3;i++){const d=delta[i];if(d>0)f=Math.min(f,(bounds.max[i]-target[i])/d);else if(d<0)f=Math.min(f,(bounds.min[i]-target[i])/d)}f=Math.max(0,f);return target.map((v,i)=>clamp(v+delta[i]*f,bounds.min[i],bounds.max[i]))}
// Use the original renderer, materials, meshes and animations; only camera and HUD differ.
export function previewRender(renderer,scene,camera,id,options={}){
 if(!previewEnabled){renderer.render(scene,camera);return}
 const now=performance.now()/1000;if(first){first=false;started=now;renderer.domElement.classList.add('scenePreviewCanvas');const dpr=Math.min(devicePixelRatio||1,2.5,Math.sqrt(4200000/Math.max(1,innerWidth*innerHeight)));renderer.setPixelRatio(dpr);renderer.setSize(innerWidth,innerHeight,false);base=layouts[id]||null}
 const p=options.layout||base;if(p){const target=p.target,eye=view==='close'?p.close:p.wide,aspect=innerWidth/Math.max(1,innerHeight),fov=p.fov||50;const angle=yaw+(auto&&!reduce?Math.sin((now-started)*.22)*(p.arc??.30):0),dx=eye[0]-target[0],dz=eye[2]-target[2],dy=eye[1]-target[1],k=zoom*Math.max(1,Math.min(1.65,.78/aspect));const delta=[(dx*Math.cos(angle)+dz*Math.sin(angle))*k,dy*k,(dz*Math.cos(angle)-dx*Math.sin(angle))*k];const pos=boundedEye(target,delta,p.bounds);let [x,y,z]=pos;if(options.ground)y=Math.max(y,options.ground(x,z)+2.8);camera.position.set(x,y,z);camera.aspect=aspect;camera.fov=Math.min(83,fov+(aspect<.85?(1-aspect/.85)*20:0));camera.updateProjectionMatrix();camera.lookAt(...target)}
 if(options.draw)options.draw();else renderer.render(scene,camera);
 if(!ready){ready=true;document.documentElement.classList.add('previewReady');if(parent!==window)parent.postMessage({type:'or-sport-preview-ready',token},location.origin);else{const a=document.createElement('a');a.className='actualPreviewBack';a.href=id==='volley'?'../or-sport/':'./';a.textContent='‹ 返回運動大廳';document.body.append(a)}}
}
