const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const match=html.match(/handGrip:\{[^\n]*url:'([^']+)'/);
const raw=fs.readFileSync(path.join(root,'assets',match[1]));
assert.equal(raw.toString('ascii',0,4),'glTF');
const gltf=JSON.parse(raw.toString('utf8',20,20+raw.readUInt32LE(12)));
for(const node of ['HandGrip','HandOpen']){
 const mesh=gltf.meshes[gltf.nodes.find(n=>n.name===node).mesh];
 for(const p of mesh.primitives){
  const [r,g,b]=gltf.materials[p.material].pbrMetallicRoughness.baseColorFactor;
  assert.ok(r>=.68&&r>g&&g>b,'both hand poses must use a warm skin material');
 }
}
assert.match(html,/function drawWristSleeve\(/);
console.log('Both hand poses use skin material and a fitted wrist/sleeve path.');
