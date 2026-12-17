// Run at GUN: node tests/scenery-models.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=html.indexOf('const sceneRoot='),b=html.indexOf('function city()',a);
assert(a>0&&b>a);
const local=html.slice(html.indexOf('let colliders=[]'),html.indexOf('const world=205;'))+
  html.slice(html.indexOf('function blocked('),html.indexOf('function move(obj,'))+html.slice(a,b);
const gl=new Proxy({},{get:()=>()=>({})});
const sc=new Function('window','software','gl',local+`
sceneryLandmarks();
return {sceneryGLB,sceneryCPU,sceneryFit,sceneryMatrix,sceneryMultiply,
 all:[...scenerySites.map(o=>o.url),...houseSlots.map((_,i)=>conv+'homes/residential-'+String(i+1).padStart(3,'0')+'.glb'),...groveNames.map((n,i)=>(i===7?cc:auth)+n+'.glb'),vehicleScenery({style:'hyper',type:'car',x:0,z:0}).url]};
`)({},false,gl);
const urls=[...new Set(sc.all.filter(u=>u.endsWith('.glb')))];
assert(sc.all.includes('cc0-starter/fire_hydrant/fire_hydrant_4k.gltf'));
assert.equal(urls.length,33);
let triangles=0;
for(const u of urls){
 const buf=fs.readFileSync(path.join(root,'assets',u));
 const model=sc.sceneryCPU(sc.sceneryGLB(buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength)),/Bark_|Sonnerat|Mossy|Bottom_T|Walnut|pine-sapling/.test(u),u);
 assert(model.parts.length&&model.triangles>0,u);
 assert(model.size.every(x=>Number.isFinite(x)&&x>0),u);
 for(const part of model.parts){
  assert(part.a.every(Number.isFinite),u);
  assert(part.ix.every(n=>n*12<part.a.length),u);
 }
 assert(sc.sceneryFit(model,{width:5,height:5,depth:5})>0,u);
 if(/five-wheeler|neck-mech|shuttle/.test(u))assert(Math.max(...model.size)<95,u+' staging planes not removed');
 triangles+=model.triangles;
}
const m=sc.sceneryMultiply(sc.sceneryMatrix({translation:[1,2,3]}),sc.sceneryMatrix({translation:[4,5,6]}));
assert.deepEqual(m.slice(12,15),[5,7,9]);
assert.throws(()=>sc.sceneryGLB(new ArrayBuffer(24)));
console.log('Verified '+urls.length+' GLBs through the real loader, '+triangles.toLocaleString()+' source triangles');
