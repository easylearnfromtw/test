// OR-SPORT browser adapter for 00GameDevs VFX. Uses the local vendored files.
let catalogPromise;
export function getCatalog(){
  if(!catalogPromise) catalogPromise=fetch(new URL('./catalog.json',import.meta.url)).then(r=>{if(!r.ok)throw new Error('VFX catalog HTTP '+r.status);return r.json();}).catch(e=>{catalogPromise=undefined;throw e;});
  return catalogPromise;
}
export async function loadEffect(id){
  const catalog=await getCatalog();
  const entry=catalog.effects.find(e=>e.id===id);
  if(!entry)throw new Error('Unknown VFX: '+id);
  const THREE=await import('three');
  if(Number(THREE.REVISION)<186||!Number.isFinite(Number(THREE.REVISION)))throw new Error('00GameDevs VFX requires Three.js r186 or newer; r187 recommended. Current: '+THREE.REVISION);
  return import(new URL(entry.file,import.meta.url).href);
}
export async function createEffect(id,options={}){
  const mod=await loadEffect(id);
  return mod.default(options);
}
