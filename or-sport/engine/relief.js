// Local rule for casual play. A lateral drop cannot improve distance to the
// pin, land on a roof or leave the player on an unplayable slope.
export function findRelief(env,reference,water=false){
  if(!reference||!Number.isFinite(reference.x+reference.z))return null;
  const {x,z}=reference,dist=(a,b)=>Math.hypot(env.cup.x-a,env.cup.z-b);
  const limit=dist(x,z);
  for(const radius of [2,4,7,11,16,23,32,45,60,80,110,150,200,250,300]){
    for(let i=0;i<48;i++){
      const a=x+Math.cos(i*Math.PI/24)*radius,b=z+Math.sin(i*Math.PI/24)*radius;
      if(env.out(a,b)||dist(a,b)<limit)continue;
      const kind=env.surface(a,b);
      if(!['tee','fairway','deck'].includes(kind)&&!(water&&['rough','street'].includes(kind)))continue;
      const y=env.height(a,b);
      if(!Number.isFinite(y)||[[1,0],[-1,0],[0,1],[0,-1]].some(([u,v])=>
        env.out(a+u,b+v)||Math.abs(env.height(a+u,b+v)-y)>.23||env.surface(a+u,b+v)==='water'))continue;
      return {x:a,y:y+.115,z:b,distance:Math.round(dist(a,b)),penalty:water?1:2};
    }
  }
  return null;
}
