
import {COURSES} from './golf-courses.js?v=132';
import {WORLD_SHAPES} from './golf-world-shapes.js?v=2';
const NS='http://www.w3.org/2000/svg';

const regions=[
 {id:'TWN',name:'台灣',en:'TAIWAN',lon:120.95,lat:23.7,ids:['central','heping']},
 {id:'JPN',name:'日本',en:'JAPAN',lon:138,lat:36,ids:['ginza']},
 {id:'CHE',name:'瑞士',en:'SWITZERLAND',lon:8.1,lat:46.8,ids:['alps']},
 {id:'MDV',name:'馬爾地夫',en:'MALDIVES',lon:73.2,lat:5.8,ids:['maldives']},
 {id:'CHN',name:'中國',en:'CHINA',lon:104,lat:35,ids:[]},
 {id:'HKG',name:'香港',en:'HONG KONG',lon:114.16,lat:22.32,ids:[]}
];
const byId=new Map(regions.map(r=>[r.id,r]));
const regionOf=c=>regions.find(r=>r.ids.includes(c.id));
const svgEl=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
const xy=(lon,lat)=>[(lon+180)*2.5,(85-lat)*2.5];
const counts=new Map(regions.map(r=>[r.id,COURSES.filter(c=>regionOf(c)===r).length]));
const root=document.getElementById('courses');
function mount(){
 if(!root||document.getElementById('golfWorldSelector'))return;
 const cards=[...root.querySelectorAll(':scope > .course')];
 if(cards.length!==COURSES.length)return;
 cards.forEach((card,i)=>card.dataset.golfRegion=regionOf(COURSES[i])?.id||'OTHER');
 const wrap=el('section','gm-wrap');wrap.id='golfWorldSelector';wrap.setAttribute('aria-label','世界球場地圖');
 const head=el('div','gm-head'),copy=el('div');copy.append(el('small','','WORLD MAP / SELECT REGION'),el('h2','','選擇球場所在地區'),el('p','','點擊發亮的區域，選擇當地球場。'));
 const tools=el('div','gm-tools'),worldBtn=el('button','','世界'),asiaBtn=el('button','','東亞放大');
 const modes=el('div','gm-modes'),mapBtn=el('button','','平面地圖'),globeBtn=el('button','','3D 地球');mapBtn.type=globeBtn.type='button';modes.append(mapBtn,globeBtn);
 worldBtn.type=asiaBtn.type='button';tools.append(worldBtn,asiaBtn);head.append(copy,modes);
 const frame=el('div','gm-frame'),map=svgEl('svg',{viewBox:'0 0 900 400',role:'group','aria-label':'世界地圖；亮色為開放區域'});
 const grid=svgEl('g',{'class':'gm-grid','aria-hidden':'true'});
 for(let lon=-150;lon<=150;lon+=30){const [x]=xy(lon,0);grid.append(svgEl('path',{d:'M'+x+' 0V400'}))}
 for(let lat=-60;lat<=60;lat+=30){const [,y]=xy(0,lat);grid.append(svgEl('path',{d:'M0 '+y+'H900'}))}
 map.append(grid);
 const land=svgEl('g',{'class':'gm-land'}),active=svgEl('g',{'class':'gm-land'}),markers=svgEl('g',{'class':'gm-markers'});
 const clickable=[];
 function bind(node,r){node.dataset.region=r.id;node.setAttribute('role','button');node.setAttribute('tabindex','0');node.setAttribute('aria-label',r.name+'，'+counts.get(r.id)+' 座球場');node.setAttribute('aria-pressed','false');node.addEventListener('click',()=>select(r.id));node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(r.id)}});clickable.push(node)}
 for(const [id,d] of WORLD_SHAPES){const r=byId.get(id),available=!!counts.get(id),path=svgEl('path',{d,'fill-rule':'evenodd','class':available?'gm-country open':'gm-country'});if(r){path.dataset.region=id;const title=svgEl('title');title.textContent=r.name+(available?' · '+counts.get(id)+' 座球場':' · 尚未開放');path.append(title)}if(available){bind(path,r);active.append(path)}else land.append(path)}
 map.append(land,active,markers);
 for(const r of regions){
  const [x,y]=xy(r.lon,r.lat),available=!!counts.get(r.id);
  const group=svgEl('g',{transform:'translate('+x+' '+y+')','class':'gm-pin '+(available?'open':'closed')});
  group.dataset.region=r.id;
  if(available){bind(group,r);group.append(svgEl('circle',{'class':'gm-hit',r:10}),svgEl('circle',{'class':'gm-halo',r:6}),svgEl('circle',{'class':'gm-dot',r:2.7}));}
  else{group.append(svgEl('circle',{'class':'gm-dot',r:2.1}));group.setAttribute('aria-hidden','true')}
  const title=svgEl('title');title.textContent=r.name+(available?' · '+counts.get(r.id)+' 座球場':' · 尚未開放');group.append(title);markers.append(group);
 }
 const zoomLabel=el('div','gm-mapcaption','Natural Earth · 地理區域示意');frame.append(map,zoomLabel);const globeHost=el('div','gm-globe');globeHost.hidden=true;const globeStatus=el('p','gm-globe-status','');globeStatus.setAttribute('role','status');globeStatus.hidden=true;
 const legend=el('div','gm-legend');legend.append(el('span','gm-on','● 已開放'),el('span','gm-off','● 尚未開放'));
 const chips=el('div','gm-chips'),buttons=new Map();
 for(const r of regions){const n=counts.get(r.id),b=el('button','gm-chip');b.type='button';b.disabled=!n;b.dataset.region=r.id;b.setAttribute('aria-pressed','false');b.append(el('strong','',r.name),el('small','',r.en),el('span','',n?n+' 座球場':'尚未開放'));if(n)b.addEventListener('click',()=>select(r.id));chips.append(b);buttons.set(r.id,b)}
 const detail=el('div','gm-detail'),detailCopy=el('div'),name=el('h3','','請選擇地區'),summary=el('p','','地圖上的亮色區域均可點選。'),reset=el('button','','返回世界地圖');reset.type='button';reset.hidden=true;reset.addEventListener('click',()=>{if(mode==='map')zoom(false);select(null)});detailCopy.append(name,summary);detail.append(detailCopy,reset);
 const other=cards.filter(c=>c.dataset.golfRegion==='OTHER');if(other.length){const b=el('button','gm-chip','其他地區 · '+other.length+' 座');b.type='button';b.addEventListener('click',()=>select('OTHER'));chips.append(b);buttons.set('OTHER',b)}
 wrap.append(head,tools,frame,globeHost,globeStatus,legend,chips,detail);root.before(wrap);
 root.classList.add('gm-courses');
 let mode='map',globe=null,chosen=null,pending=null;
 async function setMode(next){
  mode=next;mapBtn.setAttribute('aria-pressed',String(next==='map'));globeBtn.setAttribute('aria-pressed',String(next==='globe'));frame.hidden=tools.hidden=next!=='map';globeHost.hidden=next!=='globe';globeStatus.hidden=true;
  if(next==='map'){globe?.hide();return}
  if(!globe){globeStatus.textContent='載入 3D 地球…';globeStatus.hidden=false;try{if(!pending)pending=import('./golf-globe-selector.js?v=1').then(m=>m.createGolfGlobe(globeHost,{regions,counts,onSelect:select}));globe=await pending;}catch(e){console.warn('Globe unavailable',e);pending=null;globeHost.replaceChildren();if(mode==='globe'){await setMode('map');globeStatus.textContent='此裝置暫時無法顯示 3D 地球，已切回平面地圖。';globeStatus.hidden=false}return}}
  if(mode==='globe'){globeStatus.hidden=true;globe.show();globe.select(chosen);if(chosen)globe.focus(chosen)}
 }
 mapBtn.addEventListener('click',()=>setMode('map'));globeBtn.addEventListener('click',()=>setMode('globe'));
 function zoom(isAsia){map.setAttribute('viewBox',isAsia?'635 60 205 155':'0 0 900 400');frame.classList.toggle('gm-zoom',isAsia);worldBtn.setAttribute('aria-pressed',String(!isAsia));asiaBtn.setAttribute('aria-pressed',String(isAsia));}
 function select(id){
  if(id&&id!=='OTHER'&&!counts.get(id))return;
  chosen=id;globe?.select(id);const r=byId.get(id),n=id==='OTHER'?other.length:counts.get(id)||0;
  root.hidden=!id;root.classList.toggle('gm-single',n===1);
  for(const c of cards)c.hidden=c.dataset.golfRegion!==id;
  for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
  for(const node of clickable)node.setAttribute('aria-pressed',String(node.dataset.region===id));
  name.textContent=id?(r?.name||'其他地區')+' · '+n+' 座球場':'請選擇地區';
  summary.textContent=id?'選擇下方場地開始比賽。':'地圖上的亮色區域均可點選。';
  reset.hidden=!id;reset.textContent='清除地區選擇';
 }
 worldBtn.addEventListener('click',()=>zoom(false));asiaBtn.addEventListener('click',()=>zoom(true));
 zoom(false);select(null);setMode('map');
}
if(root){mount();if(!document.getElementById('golfWorldSelector')){const obs=new MutationObserver(()=>{mount();if(document.getElementById('golfWorldSelector'))obs.disconnect()});obs.observe(root,{childList:true});}}
