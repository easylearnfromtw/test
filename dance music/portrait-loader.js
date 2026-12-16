(()=>{
'use strict';
let serial=0,scheduled=false;
const pending=new WeakMap();
function begin(el,sharp){
 let finished=false;
 const finish=()=>{
  if(finished||!el.isConnected)return;
  finished=true;el.classList.add('portrait-complete');
  const dance=el.closest('.arcade-product-art--dance');
  if(dance&&dance.contains(sharp))dance.classList.add('arcade-dance-ready');
 };
 sharp.addEventListener('animationend',e=>{if(e.target===sharp&&e.animationName==='portrait-center-reveal')finish()});
 requestAnimationFrame(()=>requestAnimationFrame(()=>{if(!el.isConnected)return;el.classList.add('portrait-reveal');setTimeout(finish,1050)}))
}
function decode(img){return typeof img.decode==='function'?img.decode():new Promise((ok,fail)=>{if(img.complete){img.naturalWidth?ok():fail();return}img.addEventListener('load',ok,{once:true});img.addEventListener('error',fail,{once:true})})}
const observer=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){observer.unobserve(e.target);const load=pending.get(e.target);pending.delete(e.target);load?.()}},{rootMargin:'100px'}):null;
function whenVisible(el,fn){if(observer){pending.set(el,fn);observer.observe(el)}else fn()}
function photo(el){
 if(el.dataset.portraitInit)return;const base=el.querySelector('img.costume-portrait');if(!base)return;
 el.dataset.portraitInit='1';
 decode(base).then(()=>el.classList.add('portrait-ready'),()=>{});
 whenVisible(el,async()=>{
  const sharp=new Image();sharp.className='costume-portrait portrait-sharp';sharp.alt='';sharp.setAttribute('aria-hidden','true');sharp.decoding='async';
  sharp.src=base.dataset.sharp||base.src;
  try{await decode(sharp);if(!el.isConnected)return;el.append(sharp);begin(el,sharp)}catch{/* Keep the visible low preview on failure. */}
 })
}
function svg(el){
 if(el.dataset.portraitInit)return;const original=Array.from(el.children).find(x=>x.tagName.toLowerCase()==='svg');if(!original)return;
 el.dataset.portraitInit='1';
 const id=el.closest('[data-outfit],[data-outfit-shop]')?.dataset;const tiny=window.orchidPortraitThumbs?.[id?.outfit||id?.outfitShop];
 if(tiny){const low=new Image();low.className='portrait-vector-low';low.alt='';low.src=tiny;el.append(low)}
 whenVisible(el,async()=>{
 const sharp=original.cloneNode(true),prefix='portrait-sharp-'+(++serial)+'-',ids=new Map();
 for(const node of sharp.querySelectorAll('[id]')){ids.set(node.id,prefix+node.id);node.id=prefix+node.id}
 for(const node of [sharp,...sharp.querySelectorAll('*')])for(const attr of Array.from(node.attributes)){
  let value=attr.value.replace(/url\(#([^)]+)\)/g,(m,id)=>ids.has(id)?'url(#'+ids.get(id)+')':m);
  if(value.startsWith('#')&&ids.has(value.slice(1)))value='#'+ids.get(value.slice(1));if(value!==attr.value)node.setAttribute(attr.name,value)
 }
 try{await Promise.all([...sharp.querySelectorAll('image')].map(node=>{const img=new Image();img.src=node.getAttribute('href')||node.getAttribute('xlink:href');return decode(img)}))}catch{return}
 if(!el.isConnected)return;
 sharp.classList.add('portrait-sharp');sharp.setAttribute('aria-hidden','true');el.append(sharp);begin(el,sharp)
 })
}
function scan(){scheduled=false;document.querySelectorAll('.costume-studio').forEach(photo);document.querySelectorAll('.wardrobe-art,.shop-art').forEach(svg)}
function schedule(){if(!scheduled){scheduled=true;requestAnimationFrame(scan)}}
new MutationObserver(records=>{if(records.some(r=>r.type==='childList'))schedule()}).observe(document.body,{subtree:true,childList:true});schedule()
})();