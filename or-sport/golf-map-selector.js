
import {COURSES} from './golf-courses.js?v=210';
import {WORLD_SHAPES} from './golf-world-shapes.js?v=2';
const NS='http://www.w3.org/2000/svg';

const regions=[
 {id:'TWN',name:'台灣',en:'TAIWAN',lon:120.95,lat:23.7,ids:['tainan','kaohsiung','central','heping','taipei','taroko','penghu']},
 {id:'JPN',name:'日本',en:'JAPAN',lon:138,lat:36,ids:['ginza','kyoto']},
 {id:'CHE',name:'瑞士',en:'SWITZERLAND',lon:8.1,lat:46.8,ids:['alps']},
 {id:'MDV',name:'馬爾地夫',en:'MALDIVES',lon:73.2,lat:5.8,ids:['maldives']},
 {id:'CHN',name:'中國',en:'CHINA',lon:104,lat:35,ids:['chongqing','nanjing','shanghai','mutianyu','forbidden'],training:[['萬里長城','wall'],['北京故宮','palace']]},
 {id:'HKG',name:'香港',en:'HONG KONG',lon:114.16,lat:22.32,ids:['hongkong']},
 {id:'MAC',name:'澳門',en:'MACAU',lon:113.54,lat:22.19,ids:['macau']},
 {id:'FRA',name:'法國',en:'FRANCE',lon:2.35,lat:48.86,ids:['etoile','pyramid'],training:[['羅浮宮','louvre'],['巴黎凱旋門','arc']]},
 {id:'ITA',name:'義大利',en:'ITALY',lon:12.49,lat:41.89,ids:['colosseum'],training:[['羅馬競技場','rome']]},
 {id:'GBR',name:'英國',en:'UNITED KINGDOM',lon:-0.12,lat:51.5,ids:['london']},
 {id:'ZAF',name:'南非',en:'SOUTH AFRICA',lon:18.42,lat:-33.92,ids:['capetown']},
 {id:'ISL',name:'冰島',en:'ICELAND',lon:-19,lat:65,ids:['iceland']},
 {id:'USA',name:'美國',en:'UNITED STATES',lon:-97,lat:39,ids:['lasvegas','miami','newyork','detroit']},
 {id:'EGY',name:'埃及',en:'EGYPT',lon:31.13,lat:29.98,ids:['giza']},
 {id:'THA',name:'泰國',en:'THAILAND',lon:100.5,lat:13.75,ids:[],planned:[['曼谷','場地細節待定']]}
];
const byId=new Map(regions.map(r=>[r.id,r]));
const regionOf=c=>regions.find(r=>r.ids.includes(c.id));
const svgEl=(tag,attrs={})=>{const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el};
const el=(tag,cls,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt!=null)x.textContent=txt;return x};
const xy=(lon,lat)=>[(lon+180)*2.5,(85-lat)*2.5];
const counts=new Map(regions.map(r=>[r.id,COURSES.filter(c=>regionOf(c)===r).length]));
const state=id=>counts.get(id)>0||byId.get(id)?.training?.length?'open':byId.get(id)?.planned?.length?'planned':'closed';
const regionText=r=>[counts.get(r.id)?counts.get(r.id)+' 座已開放':'',r.training?.length?r.training.length+' 座推桿場':'',r.planned?.length?r.planned.length+' 座規劃中':''].filter(Boolean).join(' · ')||'尚未開放';
const root=document.getElementById('courses');
function mount(){
 if(!root||document.getElementById('golfWorldSelector'))return;
 const cards=[...root.querySelectorAll(':scope > .course')];
 if(cards.length!==COURSES.length)return;
 cards.forEach((card,i)=>card.dataset.golfRegion=regionOf(COURSES[i])?.id||'OTHER');
 const newCourses=COURSES.filter(c=>c.voyage);
 const shortcuts=el('section','gm-new'),gridNew=el('div','gm-new-grid');
 shortcuts.setAttribute('aria-label','新球場快速開球');
 shortcuts.append(el('h2','','新球場'),el('small','',newCourses.length+' 座 · 每座 18 洞'),gridNew);
 for(const c of newCourses){
  const card=cards.find(button=>button.dataset.course===c.id);
  const quick=el('button','gm-start');
  quick.type='button';quick.setAttribute('aria-label','前往'+c.name+'球場');
  quick.style.setProperty('--tone',card.style.getPropertyValue('--tone'));
  const photo=new Image();photo.alt='';photo.onerror=()=>photo.remove();
  photo.src=card.querySelector('img')?.src||'./assets/course-views/'+c.id+'.jpg?v=210';
  const label=el('span',''),[region,city]=c.name.split('・');
  if(city)label.append(el('small','',region));
  label.append(city||region);
  quick.append(photo,label);quick.addEventListener('click',()=>card.click());
  gridNew.append(quick);
 }
 root.before(shortcuts);
 const wrap=el('section','gm-wrap');wrap.id='golfWorldSelector';wrap.setAttribute('aria-label','世界球場地圖');
 const head=el('div','gm-head'),copy=el('div');copy.append(el('small','','WORLD MAP / SELECT REGION'),el('h2','','選擇球場所在地區'),el('p','','點擊綠色地區遊玩，或查看琥珀色規劃中場地。'));
 const tools=el('div','gm-tools'),worldBtn=el('button','','世界'),asiaBtn=el('button','','東亞放大');
 const modes=el('div','gm-modes'),mapBtn=el('button','','平面地圖'),globeBtn=el('button','','3D 地球');mapBtn.type=globeBtn.type='button';modes.append(mapBtn,globeBtn);
 worldBtn.type=asiaBtn.type='button';tools.append(worldBtn,asiaBtn);head.append(copy,modes);
 const frame=el('div','gm-frame'),map=svgEl('svg',{viewBox:'0 0 900 400',role:'group','aria-label':'世界地圖；綠色為已開放，琥珀色為規劃中'});
 const grid=svgEl('g',{'class':'gm-grid','aria-hidden':'true'});
 for(let lon=-150;lon<=150;lon+=30){const [x]=xy(lon,0);grid.append(svgEl('path',{d:'M'+x+' 0V400'}))}
 for(let lat=-60;lat<=60;lat+=30){const [,y]=xy(0,lat);grid.append(svgEl('path',{d:'M0 '+y+'H900'}))}
 map.append(grid);
 const land=svgEl('g',{'class':'gm-land'}),active=svgEl('g',{'class':'gm-land'}),markers=svgEl('g',{'class':'gm-markers'});
 const clickable=[];
 function bind(node,r){node.dataset.region=r.id;node.setAttribute('role','button');node.setAttribute('tabindex','0');node.setAttribute('aria-label',r.name+'，'+regionText(r));node.setAttribute('aria-pressed','false');node.addEventListener('click',()=>select(r.id));node.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(r.id)}});clickable.push(node)}
 for(const [id,d] of WORLD_SHAPES){const r=byId.get(id),available=state(id)!=='closed',path=svgEl('path',{d,'fill-rule':'evenodd','class':'gm-country '+state(id)});if(r){path.dataset.region=id;const title=svgEl('title');title.textContent=r.name+' · '+regionText(r);path.append(title)}if(available){bind(path,r);active.append(path)}else land.append(path)}
 map.append(land,active,markers);
 // Keep the point on its true coordinate and move only the touch target.
 const offsets={MAC:[-11,12],HKG:[9,10],TWN:[10,-6],FRA:[-10,8],GBR:[-8,-8],CHE:[4,-6],ITA:[6,6]};
 for(const r of regions){
  const [x,y]=xy(r.lon,r.lat),available=state(r.id)!=='closed';
  const [dx,dy]=offsets[r.id]||[0,0];
  const group=svgEl('g',{transform:'translate('+(x+dx)+' '+(y+dy)+')','class':'gm-pin '+state(r.id)});
  if(dx||dy)group.append(svgEl('line',{x1:-dx,y1:-dy,x2:0,y2:0,class:'gm-leader'}),svgEl('circle',{cx:-dx,cy:-dy,r:1.4,class:'gm-origin'}));
  group.dataset.region=r.id;
  if(available){bind(group,r);group.append(svgEl('circle',{'class':'gm-hit',r:10}),svgEl('circle',{'class':'gm-halo',r:6}),svgEl('circle',{'class':'gm-dot',r:2.7}));}
  else{group.append(svgEl('circle',{'class':'gm-dot',r:2.1}));group.setAttribute('aria-hidden','true')}
  const title=svgEl('title');title.textContent=r.name+' · '+regionText(r);group.append(title);markers.append(group);
 }
 const zoomLabel=el('div','gm-mapcaption','Natural Earth · 地理區域示意');frame.append(map,zoomLabel);const globeHost=el('div','gm-globe');globeHost.hidden=true;const globeStatus=el('p','gm-globe-status','');globeStatus.setAttribute('role','status');globeStatus.hidden=true;
 const legend=el('div','gm-legend');legend.append(el('span','gm-on','● 已開放'),el('span','gm-planned','● 規劃中'),el('span','gm-off','● 尚未開放'));
 const chips=el('div','gm-chips'),buttons=new Map();
 for(const r of regions){const n=counts.get(r.id),b=el('button','gm-chip');b.type='button';b.disabled=state(r.id)==='closed';b.classList.add(state(r.id));b.dataset.region=r.id;b.setAttribute('aria-pressed','false');b.append(el('strong','',r.name),el('small','',r.en),el('span','',regionText(r)));if(!b.disabled)b.addEventListener('click',()=>select(r.id));chips.append(b);buttons.set(r.id,b)}
 const detail=el('div','gm-detail'),detailCopy=el('div'),name=el('h3','','請選擇地區'),summary=el('p','','地圖上的亮色區域均可點選。'),reset=el('button','','返回世界地圖');reset.type='button';reset.hidden=true;reset.addEventListener('click',()=>{if(mode==='map')zoom(false);select(null)});detailCopy.append(name,summary);detail.append(detailCopy,reset);
 const plannedPanel=el('div','gm-planned-panel');plannedPanel.hidden=true;const other=cards.filter(c=>c.dataset.golfRegion==='OTHER');if(other.length){const b=el('button','gm-chip','其他地區 · '+other.length+' 座');b.type='button';b.addEventListener('click',()=>select('OTHER'));chips.append(b);buttons.set('OTHER',b)}
 wrap.append(head,tools,frame,globeHost,globeStatus,legend,chips,detail);root.before(wrap);root.after(plannedPanel);
 root.classList.add('gm-courses');
 let mode='map',globe=null,chosen=null,pending=null;
 async function setMode(next){
  mode=next;mapBtn.setAttribute('aria-pressed',String(next==='map'));globeBtn.setAttribute('aria-pressed',String(next==='globe'));frame.hidden=tools.hidden=next!=='map';globeHost.hidden=next!=='globe';globeStatus.hidden=true;
  if(next==='map'){globe?.hide();return}
  if(!globe){globeStatus.textContent='載入 3D 地球…';globeStatus.hidden=false;try{if(!pending)pending=import('./golf-globe-selector.js?v=210').then(m=>m.createGolfGlobe(globeHost,{regions,counts:new Map(regions.map(r=>[r.id,(counts.get(r.id)||0)+(r.training?.length||0)])),onSelect:select}));globe=await pending;}catch(e){console.warn('Globe unavailable',e);pending=null;globeHost.replaceChildren();if(mode==='globe'){await setMode('map');globeStatus.textContent='此裝置暫時無法顯示 3D 地球，已切回平面地圖。';globeStatus.hidden=false}return}}
  if(mode==='globe'){globeStatus.hidden=true;globe.select(chosen);if(chosen)globe.focus(chosen);globe.show()}
 }
 mapBtn.addEventListener('click',()=>setMode('map'));globeBtn.addEventListener('click',()=>setMode('globe'));
 function zoom(isAsia){map.setAttribute('viewBox',isAsia?'635 60 205 155':'0 0 900 400');frame.classList.toggle('gm-zoom',isAsia);worldBtn.setAttribute('aria-pressed',String(!isAsia));asiaBtn.setAttribute('aria-pressed',String(isAsia));}
 function select(id){
  if(id&&id!=='OTHER'&&state(id)==='closed')return;
  chosen=id;globe?.select(id);const r=byId.get(id),n=id==='OTHER'?other.length:counts.get(id)||0;
  root.hidden=!!id&&!n;root.classList.toggle('gm-single',n===1);
  for(const c of cards)c.hidden=!!id&&c.dataset.golfRegion!==id;
  for(const [key,b] of buttons)b.setAttribute('aria-pressed',String(key===id));
  for(const node of clickable)node.setAttribute('aria-pressed',String(node.dataset.region===id));
  const plans=r?.planned||[],drills=r?.training||[];name.textContent=id?(r?.name||'其他地區')+' · '+(r?regionText(r):n+' 座球場'):'請選擇地區';
  summary.textContent=id?(drills.length?'選擇球場或推桿訓練。':n?'選擇已開放場地開始比賽。':'這些場地尚在規劃中，未開放遊玩。'):'綠色地區已開放；琥珀色地區可查看未來場地。';
  plannedPanel.replaceChildren();plannedPanel.hidden=!plans.length&&!drills.length;
  if(drills.length){
    const list=el('div','gm-planned-list');
    for(const [name,id] of drills){
      const card=el('a','gm-planned-card gm-drill-card');card.href='./golf?training='+id+'&v=210';
      card.append(el('small','','推桿訓練'),el('strong','',name));list.append(card);
    }
    plannedPanel.append(list);
  }if(plans.length){plannedPanel.append(el('h3','','未來場地 / COMING SOON'));const list=el('div','gm-planned-list');for(const [city,route] of plans){const card=el('article','gm-planned-card');card.append(el('small','','規劃中 · NOT PLAYABLE'),el('strong','',city),el('p','',route));list.append(card)}plannedPanel.append(list)}
  reset.hidden=!id;reset.textContent='清除地區選擇';
 }
 worldBtn.addEventListener('click',()=>zoom(false));asiaBtn.addEventListener('click',()=>zoom(true));
 zoom(false);select(null);setMode('map');
}
if(root){mount();if(!document.getElementById('golfWorldSelector')){const obs=new MutationObserver(()=>{mount();if(document.getElementById('golfWorldSelector'))obs.disconnect()});obs.observe(root,{childList:true});}}
