(()=>{
'use strict';
let serial=0,scheduled=false;
function begin(el,sharp){
 const finish=()=>{if(el.isConnected)el.classList.add('portrait-complete')};
 sharp.addEventListener('animationend',finish,{once:true});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!el.isConnected)return;el.classList.add('portrait-reveal');setTimeout(finish,1000)}))
}
function photo(el){
 if(el.dataset.portraitInit)return;el.dataset.portraitInit='1';
 const img=el.querySelector('img.costume-portrait');if(!img)return;
 const loaded=()=>{if(!img.naturalWidth||!el.isConnected||el.dataset.portraitReady)return;
  el.dataset.portraitReady='1';img.classList.add('portrait-base');el.classList.add('portrait-ready');
  const sharp=img.cloneNode(false);sharp.className='costume-portrait portrait-sharp';sharp.alt='';sharp.setAttribute('aria-hidden','true');
  el.append(sharp);const ready=()=>{if(sharp.naturalWidth)begin(el,sharp)};
  sharp.addEventListener('load',ready,{once:true});if(sharp.complete)ready()
 };
 const ready=()=>img.decode?img.decode().then(loaded,loaded):loaded();
 img.addEventListener('load',ready,{once:true});if(img.complete&&img.naturalWidth)ready();
}
function svg(el){
 if(el.dataset.portraitInit)return;const original=Array.from(el.children).find(x=>x.tagName.toLowerCase()==='svg');if(!original)return;
 el.dataset.portraitInit='1';const sharp=original.cloneNode(true),prefix='portrait-sharp-'+(++serial)+'-',ids=new Map();
 for(const node of sharp.querySelectorAll('[id]')){ids.set(node.id,prefix+node.id);node.id=prefix+node.id}
 for(const node of [sharp,...sharp.querySelectorAll('*')])for(const attr of Array.from(node.attributes)){
  let value=attr.value.replace(/url\(#([^)]+)\)/g,(m,id)=>ids.has(id)?'url(#'+ids.get(id)+')':m);
  if(value.startsWith('#')&&ids.has(value.slice(1)))value='#'+ids.get(value.slice(1));if(value!==attr.value)node.setAttribute(attr.name,value)
 }
 sharp.classList.add('portrait-sharp');sharp.setAttribute('aria-hidden','true');el.append(sharp);begin(el,sharp)
}
function scan(){scheduled=false;document.querySelectorAll('.costume-studio').forEach(photo);document.querySelectorAll('.wardrobe-art,.shop-art').forEach(svg)}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))schedule()}).observe(document.body,{subtree:true,childList:true});schedule()
})();