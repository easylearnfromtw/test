const districts={
  giza:['stone','cobble'],
  colosseum:['ancient','cobble'],etoile:['stone','plaza'],pyramid:['stone','cobble'],
  forbidden:['brick','plaza'],mutianyu:['ancient','cobble'],
  iceland:['lava','lava'],newyork:['brick','plaza'],detroit:['brick','plaza']
};
export function fieldManifest(course){
  const pair=districts[course.id];
  if(!pair)return null;
  const [wall,paving]=pair,city=course.heritageCity||course.usCity;
  const textures=new Set(['day','dusk','overcast']);
  if(course.id==='iceland'||course.weather.includes('night'))textures.add('night');
  for(const name of ['turf',wall,paving,...(course.rampart?[]:['asphalt'])]){
    textures.add(name);textures.add(name+'-n');
  }
  if(course.desert)textures.add('lava');
  if(course.id==='forbidden')textures.add('roof');
  if(city)textures.add('broadleaf');
  if(course.rampart)textures.add('fir');
  const models=course.desert?[]:city?['bench','lantern','shrub']:['grass','shrub'];
  if(course.usCity)models.push('hydrant');
  if(course.id==='iceland')models.push('cliff');
  return {textures:[...textures],models,wall,paving,desert:!!course.desert};
}
