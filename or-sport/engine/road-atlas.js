import * as T from 'three';

// Pack only world cells that contain roads. Their position and coverage
// never depend on the current hole, ball position, or camera mode.
export function bakeRoadAtlas(course,field,mobile,paint){
  const x0=-course.width/2,z0=-course.depth/2,margin=18;
  const roads=[...field.roads.range(x0,z0,-x0,-z0)];
  for(const h of course.holes)if(h.roadPlay||course.rampart)roads.push({p:[h.width*2,...h.path.flat()]});
  let size=960,nx,nz,tiles;
  do{
    nx=Math.ceil(course.width/size);nz=Math.ceil(course.depth/size);
    tiles=new Set();
    const index=(p,origin,limit)=>Math.max(0,Math.min(limit-1,Math.floor((p-origin)/size)));
    for(const {p} of roads)for(let i=3;i<p.length;i+=2){
      const left=index(Math.min(p[i-2],p[i])-margin,x0,nx);
      const right=index(Math.max(p[i-2],p[i])+margin,x0,nx);
      const top=index(Math.min(p[i-1],p[i+1])-margin,z0,nz);
      const bottom=index(Math.max(p[i-1],p[i+1])+margin,z0,nz);
      for(let j=top;j<=bottom;j++)for(let k=left;k<=right;k++)tiles.add(j*nx+k);
    }
    if(tiles.size<=152)break;
    size=Math.ceil(size*1.34);
  }while(true);

  const cols=Math.max(1,Math.ceil(Math.sqrt(tiles.size))),rows=Math.max(1,Math.ceil(tiles.size/cols));
  const limit=mobile?2048:4096,pad=8;
  const stride=Math.min(mobile?384:512,Math.floor(limit/Math.max(cols,rows)/8)*8);
  const core=stride-2*pad,unit=core/size,gutter=pad/unit;
  const canvas=document.createElement('canvas');canvas.width=cols*stride;canvas.height=rows*stride;
  const ctx=canvas.getContext('2d'),lookup=new Uint8Array(nx*nz*4);
  let slot=0;
  for(const id of tiles){
    const x=x0+(id%nx)*size,z=z0+Math.floor(id/nx)*size;
    const a=slot%cols,b=Math.floor(slot/cols);
    ctx.save();ctx.beginPath();ctx.rect(a*stride,b*stride,stride,stride);ctx.clip();
    ctx.setTransform(unit,0,0,unit,a*stride+pad-x*unit,b*stride+pad-z*unit);
    paint(ctx,[x-gutter,z-gutter,x+size+gutter,z+size+gutter]);
    ctx.restore();
    lookup.set([a,b,255,255],id*4);slot++;
  }
  const road=new T.CanvasTexture(canvas);road.colorSpace=T.SRGBColorSpace;road.anisotropy=4;
  const cells=new T.DataTexture(lookup,nx,nz);
  cells.magFilter=cells.minFilter=T.NearestFilter;cells.needsUpdate=true;
  return {road,cells,origin:new T.Vector3(x0,z0,size),
    atlas:new T.Vector4(canvas.width,canvas.height,stride,pad),grid:new T.Vector2(nx,nz)};
}
