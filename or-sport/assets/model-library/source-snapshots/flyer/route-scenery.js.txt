/* FLYER great-circle route guide and streaming procedural aerial terrain.
 * Coastline mask from OR-Sport; relief, cloud cover and land use are illustrative.
 */
export function createRouteScenery(T,{scene,R,geo,earthCanvas,noise}){
 const D=Math.PI/180,cl=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,v)=>{let t=cl((v-a)/(b-a),0,1);return t*t*(3-2*t)};
 const stops=[
 [0,'KEL','基隆海岸','KEELUNG COAST','harbor'],[.035,'ECS','東海','EAST CHINA SEA','ocean'],[.10,'KOR','朝鮮半島','KOREAN PENINSULA','temperate'],[.155,'JPN','日本海北部','SEA OF JAPAN','ocean'],[.25,'SAK','薩哈林島一帶','SAKHALIN REGION','boreal'],[.30,'OKH','鄂霍次克海','SEA OF OKHOTSK','ocean'],[.35,'KAM','堪察加半島北部','KAMCHATKA REGION','mountain'],[.42,'BER','白令海峽一帶','BERING REGION','tundra'],[.50,'AK','阿拉斯加西北部','NORTHWEST ALASKA','tundra'],[.57,'YUK','育空北部','NORTHERN YUKON','mountain'],[.65,'NWT','加拿大西北地區','NORTHWEST TERRITORIES','boreal'],[.75,'PRA','加拿大草原','CANADIAN PRAIRIES','prairie'],[.83,'MW','美國中西部','US MIDWEST','farmland'],[.91,'SE','美國東南部','SOUTHEAST USA','temperate'],[.97,'FL','佛羅里達','FLORIDA','coast'],[1,'MIA','邁阿密','MIAMI','coast']
 ].map(([f,id,zh,en,biome])=>({f,id,zh,en,biome,...geo(f)}));
 const current=f=>{let i=0;while(i<stops.length-1&&f>=(stops[i].f+stops[i+1].f)/2)i++;return stops[i]};
 const next=f=>stops.find(s=>s.f>f+.0002)||stops.at(-1);
 function basis(p){const a=p.lat*D,l=p.lon*D;return {up:new T.Vector3(Math.cos(a)*Math.cos(l),Math.sin(a),-Math.cos(a)*Math.sin(l)),north:new T.Vector3(-Math.sin(a)*Math.cos(l),Math.cos(a),Math.sin(a)*Math.sin(l)),east:new T.Vector3(-Math.sin(l),0,-Math.cos(l))}}
 const mask=earthCanvas.getContext('2d').getImageData(0,0,earthCanvas.width,earthCanvas.height),mw=mask.width,mh=mask.height,data=mask.data;
 function sample(lat,lon){let x=Math.floor(((lon+180)%360+360)%360/360*mw),y=cl(Math.floor((90-lat)/180*mh),0,mh-1),k=(y*mw+x)*4;return data[k+1]>data[k+2]}
 const terrain=new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));terrain.frustumCulled=false;scene.add(terrain);
 const clouds=new T.Group();scene.add(clouds);const cg=new T.SphereGeometry(1,12,8),cm=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{},vertexShader:`varying vec3 vN;varying vec3 vP;void main(){vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 vN;varying vec3 vP;void main(){float top=smoothstep(-.65,.65,vP.y);float edge=pow(max(.1,1.-abs(vN.y)*.25),.7);vec3 col=mix(vec3(.55,.66,.76),vec3(.99,1.,1.),top);gl_FragColor=vec4(col,.68*edge);}`});const cloudMesh=new T.InstancedMesh(cg,cm,180);cloudMesh.frustumCulled=false;clouds.add(cloudMesh);
 const color=new T.Color(),sea=new T.Color(0x3e7996),land=new T.Color(0x78926d),snow=new T.Color(0xdce5e8),rock=new T.Color(0x858a84),forest=new T.Color(0x496f52),grass=new T.Color(0xa6ab72),farm=new T.Color(0xb9b784),sand=new T.Color(0xb7bc99);let center=null;
 const span=440000,N=matchMedia('(any-pointer:coarse)').matches?82:124,half=span/2,grid=span/N;
 function regenerate(p,f){center={...p};const {up,north,east}=basis(p),region=current(f),v=new T.Vector3(),pos=[],cols=[],idx=[],a=new T.Vector3(),b=new T.Vector3();const obj=new T.Object3D();
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){const x=i*grid-half,z=j*grid-half;v.copy(up).addScaledVector(east,x/R).addScaledVector(north,-z/R).normalize();const lat=Math.asin(v.y)/D,lon=Math.atan2(-v.z,v.x)/D,isLand=sample(lat,lon);
 const edge=sm(0,grid*5,Math.min(i*grid,j*grid,(N-i)*grid,(N-j)*grid));const wx=lon*700,wz=lat*700;
 const broad=noise(wx*.005,wz*.005),ridge=1-Math.abs(noise(wx*.019,wz*.019)*2-1),detail=noise(wx*.09,wz*.09);
 let h=0;const relief={mountain:2650,boreal:620,tundra:950,temperate:900,prairie:180,farmland:130,coast:65,harbor:400,ocean:250}[region.biome]||350;
 if(isLand){h=35+relief*(.10+.75*Math.pow(cl(broad*.64+ridge*.36,0,1),2.1)+.15*detail);color.copy(land).lerp(region.biome==='prairie'||region.biome==='farmland'?farm:forest,.5+detail*.35);if(region.biome==='coast')color.lerp(sand,.25);if(region.biome==='tundra')color.lerp(grass,.5).lerp(snow,sm(.35,.78,broad)*.75);if(region.biome==='mountain')color.lerp(rock,sm(.35,.78,broad)).lerp(snow,sm(1000,2200,h));if(region.biome==='farmland'||region.biome==='prairie')color.lerp(grass,(Math.floor(wx/6)+Math.floor(wz/8))%3===0?.55:.12);color.multiplyScalar(.88+detail*.23);color.lerp(land,1-edge)}
 else{color.copy(sea).lerp(new T.Color(0x548b9e),detail*.21*edge)}
 v.multiplyScalar(R+Math.max(90,90+h*edge));pos.push(v.x,v.y,v.z);cols.push(color.r,color.g,color.b);if(i<N&&j<N){const k=j*(N+1)+i;idx.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.setIndex(idx);g.computeVertexNormals();const normals=g.attributes.normal,cs=g.attributes.color,ps=g.attributes.position,nn=new T.Vector3(),upv=new T.Vector3(),light=new T.Vector3(-.42,.65,.48).normalize();for(let i=0;i<ps.count;i++){nn.fromBufferAttribute(normals,i);upv.fromBufferAttribute(ps,i).normalize();if(nn.dot(upv)<0)nn.negate();const terrainLight=.88+.20*cl(nn.dot(light)-upv.dot(light)+.45,0,1);cs.setXYZ(i,cs.getX(i)*terrainLight,cs.getY(i)*terrainLight,cs.getZ(i)*terrainLight)}g.computeBoundingSphere();terrain.geometry.dispose();terrain.geometry=g;
 let seed=Math.floor((p.lat+90)*1000)^Math.floor((p.lon+180)*10000);const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 for(let i=0;i<36;i++){const x=(rnd()-.5)*span*.90,z=(rnd()-.5)*span*.90,h=1700+rnd()*4300;for(let j=0;j<5;j++){const xx=x+(j-2)*2900+rnd()*1600,zz=z+(rnd()-.5)*6500;v.copy(up).addScaledVector(east,xx/R).addScaledVector(north,zz/R).normalize();obj.position.copy(v).multiplyScalar(R+h+rnd()*800);obj.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v);obj.scale.set(3300+rnd()*5600,550+rnd()*1200,2600+rnd()*4900);obj.updateMatrix();cloudMesh.setMatrixAt(i*5+j,obj.matrix)}}cloudMesh.instanceMatrix.needsUpdate=true;
 }
 function update(p,f,alt){const region=current(f);const delta=center?Math.hypot(p.lat-center.lat,(((p.lon-center.lon+540)%360)-180)*Math.cos(p.lat*D)):999;if(delta>.64)regenerate(p,f);clouds.visible=alt>800;return region}
 function reset(){center=null}
 return {stops,current,next,basis,update,reset};
}
