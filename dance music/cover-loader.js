(()=>{'use strict';
const fresh={"0":"UklGRrIAAABXRUJQVlA4IKYAAACQBQCdASoUABQAPu1wsFIppiSiqAgBMB2JagCdMoRwFfql2AFeRn23dJqwUrpBiHP0iZzZgADMEpeMn7HsJTJGAb68YkW1s3sIL+GeWY3OkZwXnVuTP00zI6VEvqIFMFkZgTJ4do2rCR56oiCdw8SNg/6doi1DNaQEh9MobgHc7XWyOS9BmWu5ISuKL/yQ9k8dAFfdXwmIjV5Gxt2t8Sq0UhXGAAAA","1":"UklGRq4AAABXRUJQVlA4IKIAAAAQBQCdASoUABQAPu1wsFKppiSiqAgBMB2JbACsL3+Avk8zpZkwzByrngSfCbcklGMAAP7MV4aNqIaeFSZ3GNBWdfDJzhC3cAQfdQ/PWAFyKdx1YZl7DriCYcZBvuqqgVseKfyW6Nbm73cggw7WWnxjPSFyhS6zyaVlY4yAAtBx9DFZJY0A+IWZNj+RbZW1xOTvulmuJQt0K7RQETSu5LXAAAA=","2":"UklGRqYAAABXRUJQVlA4IJoAAADQBACdASoUABQAPu1ur1IppiQiqAgBMB2JYgAAL6pVxYhCXOVKB0JttIhftyY0LAD+eBsvFPynnI4ssWYBS71mM8OeAkn2vg4RSUQ0Fr7tkHgvikerve7/+KH1P+LFPn9YvyZ//4N0WAjdqdBodQ7zoqm4EAhXzfUn5+1uaipX7DURFUU3+k4Ia6mzgFeyaIeuZE6CKLC7nWAA","3":"UklGRrwAAABXRUJQVlA4ILAAAADwBACdASoUABQAPu1ur1IppiQiqAgBMB2JZACdMoR4G8KURhIiCOvjF4etDkqliAAA9weKQeUTepH1uCxoPSkjQH2UPlh3MMhXPscKsSJorGZY7bmPzXw5RkXiB1OHT2k65+J2E1gasfdzHNPZazQh2qYaX8IgWLEC+OI4cnTCB13a6HqUCiFIPmuDOnX3OSMBk77jPEri4CMPdoB0J3Oh++/afARyl2HkxEmi8IIAAA==","4":"UklGRoAAAABXRUJQVlA4IHQAAACwBACdASoUABQAPu1orVCppaQiqAqpMB2JaACuHA8/9v669sBgP8v5sBg2/KNgAP0fuXgH7mXwzQGq0eJUjGX7cf6PeeJFXd2ThC2y/q16pDJrIqMFMKOdDKtvBAIdtdKZwUU09HQ1K7brvBx4E1pShUAAAA==","5":"UklGRrgAAABXRUJQVlA4IKwAAACwBACdASoUABQAPu1ur1IppiQiqAgBMB2Jag3ERMDTvj+AfwEwTK28kVe0+vkQAP7O7fv1AKRLzB/T/q1TfkoazLy6L9CfH5yJVz8WgaQK9m1wvgoIwJ7/ic1dqilldaMc1bcDsfbU+tRW+YlFj+5xPizIea1+Q6vSq2FPZDcSA+Gd3yxIjRHxtUuyNLGfa0Fv/Y86aropPC+CG+A1IF3YK94xe9oqGLyRAAAA","7":"UklGRt4AAABXRUJQVlA4INIAAABwBQCdASoUABQAPu1ur1IppiQiqAgBMB2JbAC7Mtvv/l2CL5CT4Y/6r7n30aISrXnlN3IAAPp5vv8JdkMnGCNSs+vsT+Ju4wk/gD+U1Pgheyta0Zh7M8Q4SD9d64nbv+eDX5yqPzMtjQi6NHs601g81sFV/eIWQtL5O7J4Rt2p8sXhdbkBNz2mnSjAhHdH+3DH7ABWxemNsk6H/ahzYCHcGMsirwz4l4ktXB3UU0rEcjLBCsMZndUZvDGhXlh85TG/cjjt5Dr2xKrKOS1VCsMwAAA=","8":"UklGRqgAAABXRUJQVlA4IJwAAAAQBQCdASoUABQAPu1sqlEppaOiqAqpMB2JbAC7L7EkGmAAvss7j6boiqkkrNvfXvlwAPAhRBal1HGwyE9VC4CVJgMrcx65IfYGfDiZ04FeDq8gTyvlsL/tTsfmrP2I0b1Q1bn6vSN/ScDCFQozw8TV7byl4WQ8TaALBAkBx1rERuIG88ULZMe0w7Vz3vhmKHjldDVDPOywWGOgAAA=","9":"UklGRsYAAABXRUJQVlA4ILoAAAAQBQCdASoUABQAPu1ur1IppiQiqAgBMB2JZgCxHxpYAAYM+NCCBr0CKELwOh6Aec2AAP6mV6M1+hfLDqlefqc5ggWybMa/jnkmSpJui5RWEUk9cZg86KEu2SrkD+dJOY2BxOl6Ei0uKQAFIeKTyvgWHNsQjrsPWItaxFonJoUwpRpgO8ECD8YAJkuShDLCM9eKqxM8NZW0ktEwmPwBauwA3MLXNZK/BwDepTvbhFM3nGOgFpQDTtVwAAA=","10":"UklGRsoAAABXRUJQVlA4IL4AAADwBQCdASoUABQAPu1ur1IppiQiqAgBMB2JbACdMoR/dui69GAAL9mH6qe1OjBKmb/3k6a976kAAADvo84vrJt9IycSIvnOD4Lz8FQcjqvYNtscY8Suw33oMIV8lhEEZC7tdSOW62IDslnZM5onVd1TOcoIwuZa6Z0r1VM1ePxmsyfBDvbL93SjbB19kSo8qtW+igEYcvi+RDT7G8QJjpFh+S5j15x4FJVSmFdVzdY8AFnOjX8fZm98jWigAAAA","11":"UklGRvAAAABXRUJQVlA4IOQAAABQBQCdASoUABQAPu1ur1IppiQiqAgBMB2JbACuNult8cWwwa9w7ii8XaVb+jpThEWn+UAA/oIGKTwhyZlrPfT9Ra7b1fYjh6dGB3F0gn3gstj8wmd4M+uWJcn1TWZgUaBeDpW3/pPPfa2dm/YSJQKJlqQg6rEw7urZO9KfWNGjgCylDC8gV870Fe2nM9VjsSQLGIsK/YEXu+f5O5lGyLUmuP+MZ1C0ZVi6dV1Fs8ODeDM2Jds+DCGGo6YUMROr/9xzGlb1lAbZ/f3VYc3y1PJcdgf38onCbV3nxBDdgAX6vdj5AAA=","12":"UklGRtQAAABXRUJQVlA4IMgAAACQBQCdASoUABQAPu1qq1EppaOiqAqpMB2JbACdMoSCyPZbMMf892MgN+7jhTO5/fnHs1IsWAD+6acCXy05HwhIPONA6d81RWimqluWjxQ/Ou2u359Xmup7HKJl09eCffEtnMMJ8yPYJ12AghH1VYAXx3vF8zwEhyxzeGxH/G2lb3vGPcUCPr3v0dH8xbjUtCi9MVhyjxfMditNonsuJbA724vg4ZCMU/KcTYkIhv8mUgbitcMxqrAb3scuh46d1tqDiF+NQeMAAA==","13":"UklGRt4AAABXRUJQVlA4INIAAAAQBQCdASoUABQAPu1qqlEppaOiqAqpMB2JbACxHoMqmBvuW3Abw7huC54rc702iIaAAM49TOhEhe+PeEpTZ1d8z/Wey5SetdFdVp5NQ4D6H59XX3dn7cTuysA9NbNsrxQCRRxKDa8VK56n/L6y5ZezWB7fKOZJEyo5zJj7IbVVboh+Y+qmturhWqB9l1d3X60PfO5g1xdCHEZ7it03KRTZVc6rqIe28Iea6PVPhvS/zt7n0pHnxEH4dakOf8DKyhP8H4vQrrbW6gX7AaQKxeAAAAA=","14":"UklGRrIAAABXRUJQVlA4IKYAAADwBACdASoUABQAPu1ur1IppiQiqAgBMB2JYwC06Yv+UA9226w24lHGRWB2y/oVQAAA/uNoTTumHRa8Hf1xlrfRQfJfs5iUv/psq36dmOAJD2LaHtrRyei7Co/E/aqlCeZcxqJEiL1tnD0sE3FnfRx+aLtKjGflyRanpNbIsby9hQ0siuipTBRUQGyXT9iCPO/kblOyZWvkcfZzSsUCaE2XSB6CAAAA","16":"UklGRr4AAABXRUJQVlA4ILIAAADwBACdASoUABQAPu1ur1IppiQiqAgBMB2JZACdG07tscAJT2zM9d23li2Kx5QNSoAA+jDGuDbdTY19z9ohZSa/JsnrBcy3GpSMc/deIYFyFQEqak22xA1uvgSZX4bqfFz03xtdfoUOhBB7tpqnTruWLQx8EtojVZwfw6DgcUJVeQoHFn/dkdeUzqmdV/voOa/wFuGFpj5rhTXTM1YVd5HCLpaYGoul89jQPRWJ/XTOaQAA","17":"UklGRrIAAABXRUJQVlA4IKYAAABQBQCdASoUABQAPu1ur1KppiQiqAgBMB2JagCxHzRA/tsBxEdutgOOx7AeyuINhz+zU4AA/kZhW9xlDxnmPHpwLXhCYRbagFPZrhRCDjbxjaEIsMc/tVXqKdZq2wwmi8b8lAkBtTf1mQjUmhA3o412v0/uwthJ18DwmTPJTiEwl+D2yylOB+K9W6/Z/wCWkdqujTtj0Vu0rtEbgVAB8QDjP8W2AAAA","18":"UklGRsQAAABXRUJQVlA4ILgAAAAQBQCdASoUABQAPu1urlIppiQiqAgBMB2JZgCxHzQ3ABS/XKhbdVYYcfe5iXyJnUYAAP7r6qV+pMXfJAKODfhE1ce5dejqldzGNw/jnBpm3OLOBEKH2sJEuX5rBYVJRLV9hKpF1ytAO4bIvXzRI1WP+GQYCoW+j47fBvt3Wi+rfwuHfDiEt9taHLYF/cLr2T9oLpLuHsbUALJDWHhDMKuPvGSNMgEgnIWazKIGNO7rX2jo5iL14AAA","20":"UklGRuIAAABXRUJQVlA4INYAAABQBQCdASoUABQAPu1qrFEppaQiqAqpMB2JbACxHyX4z3AB6Lhyi+uPSD4WUT0A/CUtY8AA/e00r7VUYf2i44fG40zHVV4EiEo2RUVFbwzmJbyxA7co/X/lpY7NVaOPrPOIfOTjyDpcq04lrOlzxsAoxoIN2mlZcdMxzvSPCc1qeWXgVqFrguyYdbzY6IYK0qSRTWp789Z94Roe+/ANGC1lR53jOPqTUkXp/x7XlTCd6313vG4/6Iaq2lk7j6VrrIk4Antpy159UNRs8AddfrrfHU4EViAA"};
const legacy=window.orchidLegacyPreview||{},thumbs=new Map(),cache=new Map(),queue=[];
let active=0,scheduled=false;
function legacyThumb(t){
 if(thumbs.has(t))return thumbs.get(t);
 const raw=atob(legacy[t]),parts=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12" shape-rendering="crispEdges">'];
 for(let i=0;i<144;i++){
  const color=[raw.charCodeAt(i*3),raw.charCodeAt(i*3+1),raw.charCodeAt(i*3+2)].map(x=>x.toString(16).padStart(2,'0')).join('');
  parts.push('<rect x="'+i%12+'" y="'+Math.floor(i/12)+'" width="1" height="1" fill="#'+color+'"/>');
 }
 parts.push('</svg>');const url='data:image/svg+xml,'+encodeURIComponent(parts.join(''));thumbs.set(t,url);return url;
}
function originalCover(i){
 const palettes=[["#1b2246","#e25d57","#ffb45b"],["#171c38","#7383ac","#edb184"],["#5d577d","#e3c2ad","#a6c2d0"]],p=palettes[i-30];if(!p)return null;
 const [a,b,c]=p,body=i===30?'<path d="M36 175L141 50L117 105L206 78L72 211L98 145Z" fill="'+c+'"/><circle cx="120" cy="120" r="94" fill="none" stroke="'+b+'" stroke-width="12" stroke-dasharray="8 10"/>':i===31?'<circle cx="120" cy="121" r="60" fill="'+c+'"/><path d="M0 139Q40 120 78 144T158 142T240 137V240H0Z" fill="'+a+'"/><path d="M0 159Q64 139 112 166T240 156" stroke="'+b+'" fill="none" stroke-width="6"/>':'<path d="M33 49Q84 28 119 65Q158 28 207 49V186Q161 169 119 204Q75 169 33 186Z" fill="'+c+'"/><path d="M119 65V204M50 85Q86 72 105 91M137 91Q169 72 193 84" stroke="'+a+'" stroke-width="4" fill="none"/><circle cx="185" cy="47" r="18" fill="'+b+'"/>';
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs><rect width="240" height="240" fill="url(#g)"/>'+body+'<circle cx="120" cy="120" r="113" stroke="#fff" stroke-opacity=".13" fill="none"/></svg>',url="data:image/svg+xml,"+encodeURIComponent(svg);return {src:url,thumb:url,filter:"none"}
}

function cityCover(i){
 const track=window.orchidCitymusExpansion?.tracks?.find(t=>t.id===i);if(!track)return null;
 let seed=(i*2654435761)>>>0;const rng=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const hue=Math.floor(rng()*360),h2=(hue+45+Math.floor(rng()*100))%360;
 const colors=['hsl('+hue+' 32% 20%)','hsl('+h2+' 43% 56%)','hsl('+((hue+170)%360)+' 58% 76%)'];
 const [a,b,c]=colors,parts=['<rect width="240" height="240" fill="url(#g)"/>'];
 const style=i%5;
 if(style===0){parts.push('<circle cx="'+(58+rng()*110).toFixed(1)+'" cy="79" r="46" fill="'+c+'"/>');for(let x=0;x<240;){const w=12+rng()*30,h=25+rng()*100;parts.push('<rect x="'+x.toFixed(1)+'" y="'+(205-h).toFixed(1)+'" width="'+w.toFixed(1)+'" height="'+(h+35).toFixed(1)+'" fill="'+a+'"/>');x+=w+3}}
 else if(style===1){for(let j=0;j<9;j++){const r=15+j*13;parts.push('<circle cx="120" cy="120" r="'+r+'" fill="none" stroke="'+(j%2?c:b)+'" stroke-width="'+(2+rng()*6).toFixed(1)+'" stroke-dasharray="'+(15+rng()*50).toFixed(1)+' 12" transform="rotate('+Math.floor(rng()*360)+' 120 120)"/>')}}
 else if(style===2){for(let j=0;j<8;j++){const y=20+j*29;parts.push('<path d="M-10 '+y+' Q55 '+(y-42*rng())+' 120 '+y+' T250 '+y+'" fill="none" stroke="'+(j%2?c:b)+'" stroke-width="'+(5+rng()*12).toFixed(1)+'" opacity=".72"/>')}}
 else if(style===3){for(let j=0;j<12;j++){const x=rng()*240,y=rng()*240,r=10+rng()*52;parts.push('<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+r.toFixed(1)+'" height="'+(r*.72).toFixed(1)+'" rx="5" transform="rotate('+Math.floor(rng()*140)+' '+x.toFixed(1)+' '+y.toFixed(1)+')" fill="'+(j%2?b:c)+'" opacity=".55"/>')}}
 else{for(let j=0;j<7;j++){let y=48+j*25;parts.push('<path d="M0 '+y+' L'+(70+rng()*80).toFixed(1)+' '+(y-40-rng()*35).toFixed(1)+' L240 '+y+' V240 H0Z" fill="'+(j%2?b:a)+'" opacity=".75"/>')}parts.push('<circle cx="172" cy="45" r="24" fill="'+c+'"/>')}
 const defs='<defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></linearGradient></defs>';
 const svg=(size,body)=>'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" viewBox="0 0 240 240">'+defs+body+'</svg>');
 return {src:svg(480,parts.join('')),thumb:svg(24,parts.slice(0,4).join('')),filter:'none'};
}
function source(i,t){
 if(i===100){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240"><rect width="240" height="240" fill="#b8c9c1"/><circle cx="174" cy="50" r="35" fill="#f7e1a0"/><path d="M0 165h240v75H0z" fill="#72808a"/><path d="M0 205h240" stroke="#efe9c7" stroke-width="4" stroke-dasharray="20 12"/><rect x="30" y="81" width="123" height="96" rx="14" fill="#e8bd51" stroke="#b48a35" stroke-width="3"/><path d="M148 112h42l23 35v30h-65z" fill="#eec765" stroke="#b48a35" stroke-width="3"/><path d="M158 120h28l14 23h-42z" fill="#b3d8df"/><rect x="39" y="92" width="103" height="12" rx="5" fill="#f9e4a3"/><path d="M61 116v42M88 116v42M115 116v42" stroke="#c59e40" stroke-width="3"/><circle cx="66" cy="178" r="18" fill="#343d45"/><circle cx="66" cy="178" r="7" fill="#cad0cf"/><circle cx="180" cy="178" r="18" fill="#343d45"/><circle cx="180" cy="178" r="7" fill="#cad0cf"/><path d="M158 30q20-15 40 0M164 42q14-10 28 0" fill="none" stroke="#637f80" stroke-width="4" stroke-linecap="round"/></svg>';
  const src='data:image/svg+xml,'+encodeURIComponent(svg);return {src,thumb:src,filter:'none'};
 }
 const city=cityCover(i);if(city)return city;
 const custom=originalCover(i);if(custom)return custom;
 const isNew=Object.hasOwn(fresh,i);
 return {src:isNew?'covers/'+String(i+1).padStart(2,'0')+'.webp':'covers/legacy-'+t+'.png',
  thumb:isNew?'data:image/webp;base64,'+fresh[i]:legacyThumb(t),
  filter:!isNew&&i>=10?'hue-rotate('+(i*37%180-90)+'deg) saturate(.88)':'none'};
}
window.orchidCoverArt=(i,e,t)=>{
 const a=source(i,t),cached=cache.get(a.src)?.state==='ready';
 return '<span class="art orchid-progressive '+e+(cached?' cover-cached':'')+'" style="background-image:url('+a.thumb+');filter:'+a.filter+'" data-orchid-cover="'+a.src+'"><img class="orchid-cover-full" alt="" aria-hidden="true" decoding="async" draggable="false"></span>';
};
function reveal(el,src){
 if(!el.isConnected||el.dataset.orchidRequested==='1')return;
 el.dataset.orchidRequested='1';
 const img=el.querySelector('img');if(!img)return;
 const done=()=>{if(img.naturalWidth>0)requestAnimationFrame(()=>requestAnimationFrame(()=>{if(el.isConnected)el.classList.add('is-loaded')}))};
 img.addEventListener('load',()=>{if(img.decode)img.decode().then(done,done);else done()},{once:true});
 img.addEventListener('error',()=>{el.classList.remove('is-loaded')},{once:true});
 img.src=src;if(img.complete&&img.naturalWidth>0){if(img.decode)img.decode().then(done,done);else done()}
}
function pump(){
 queue.sort((a,b)=>a.priority-b.priority);
 while(active<3&&queue.length){
  const task=queue.shift();if(task.state!=='queued')continue;
  task.state='loading';active++;
  const img=new Image();img.decoding='async';if('fetchPriority'in img)img.fetchPriority=task.priority===0?'high':task.priority<3?'auto':'low';
  let settled=false;
  const finish=ok=>{if(settled)return;settled=true;task.state=ok?'ready':'failed';active--;if(ok)for(const el of task.waiters)reveal(el,task.src);task.waiters.clear();pump()};
  img.onload=()=>{if(img.decode)img.decode().then(()=>finish(true),()=>finish(img.naturalWidth>0));else finish(true)};
  img.onerror=()=>finish(false);img.src=task.src;
 }
}
function enqueue(el,priority){
 const src=el.dataset.orchidCover;if(!src||el.dataset.orchidRequested==='1')return;
 let t=cache.get(src);if(t?.state==='ready'){reveal(el,src);return}
 if(t?.state==='failed')return;
 if(!t){t={src,state:'queued',priority,waiters:new Set()};cache.set(src,t);queue.push(t)}
 t.priority=Math.min(t.priority,priority);t.waiters.add(el);
}
function scan(){
 scheduled=false;
 const visible=[];
 for(const el of document.querySelectorAll('.orchid-progressive[data-orchid-cover]')){
  const card=el.closest('.card');let priority;
  if(card){
   if(card.style.visibility==='hidden')continue;
   priority=card.classList.contains('current')?0:Math.abs(Number(card.style.getPropertyValue('--d')))||2;
  }else{
   const r=el.getBoundingClientRect();if(!r.width||!r.height||r.bottom<-160||r.top>innerHeight+160||r.right<0||r.left>innerWidth)continue;
   priority=el.closest('#player,dialog,#tools')?2:4;
  }
  visible.push([el,priority]);
 }
 visible.sort((a,b)=>a[1]-b[1]);for(const [el,p] of visible)enqueue(el,p);pump();
}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.target.classList?.contains('card')))schedule()}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['class']});
window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});schedule();
})();