import * as T from 'three';

// Manhattan and the Detroit waterfront extend past the detailed street
// tiles. Match the mapped outlines and heights, without sub-pixel windows.
// Exactly one representation per cell, including during a survey or replay.
export function skyline(stage,course,field){
  if(!course.usCity&&!course.voyage)return null;
  const tiles=new Map(),mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const w=course.width*.5,d=course.depth*.5;
  for(const lot of field.blocks.range(-w,-d,w,d)){
    if(lot.rounded||lot.top-lot.base<15||lot.sign!=null)continue;
    const a=Math.floor(lot.x0/320),b=Math.floor(lot.z0/320),id=a+':'+b;
    if(!tiles.has(id))tiles.set(id,{id,a,b,lots:[]});
    tiles.get(id).lots.push(lot);
  }
  function shell(lots){
    const vertices=[],colors=[],indices=[],tone=new T.Color();
    for(const {p,top,base,wallColor,color} of lots){
      const offset=vertices.length/3,ring=[];
      tone.setHex(color??wallColor??0x808993);
      for(let j=0;j<p.length;j+=2){
        const x=p[j],z=p[j+1],k=offset+j,l=offset+(j+2)%p.length;
        vertices.push(x,base,z,x,top,z);ring.push(new T.Vector2(x,z));
        colors.push(tone.r*.21,tone.g*.21,tone.b*.21,tone.r*.59,tone.g*.59,tone.b*.59);
        indices.push(k,l,l+1,k,l+1,k+1);
      }
      for(const tri of T.ShapeUtils.triangulateShape(ring,[]))for(const i of tri)indices.push(offset+2*i+1);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);g.computeVertexNormals();
    const m=new T.Mesh(g,mat);m.name='OSM · '+course.name;stage.add(m);return m;
  }
  return {focus(x,z,near){
    for(const tile of tiles.values()){
      const visible=!near.has(tile.id)&&Math.hypot(x-tile.a*320-160,z-tile.b*320-160)<3200;
      if(visible&&!tile.mesh)tile.mesh=shell(tile.lots);
      if(tile.mesh)tile.mesh.visible=visible;
    }
  },dispose(){
    for(const {mesh} of tiles.values())if(mesh){mesh.removeFromParent();mesh.geometry.dispose()}
    mat.dispose();tiles.clear();
  }};
}
