// Bowling adapter for the original Music Dance disc-detail animation and Citymus cover generator.
const css=`
#orchid-disc-detail{position:fixed;inset:0;margin:auto;padding:0;width:min(680px,calc(100% - 28px));max-width:none;max-height:calc(100dvh - 28px);border:1px solid #ffffffb0;border-radius:28px;color:#18334e;background:linear-gradient(155deg,#fffdfbfa,#e8eff7fa);box-shadow:0 24px 90px #132c5266;overflow:auto;overscroll-behavior:contain;font-family:system-ui,-apple-system,sans-serif;box-sizing:border-box}
#orchid-disc-detail::backdrop{background:#15263d88;backdrop-filter:blur(13px)}
#orchid-disc-detail *{box-sizing:border-box}#orchid-disc-detail button{font:inherit;cursor:pointer;color:inherit;border:0}
#orchid-disc-detail .od-shell{padding:clamp(17px,4vw,32px)}
#orchid-disc-detail .od-header{display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:700;letter-spacing:.2em;color:#6d8196}
#orchid-disc-detail .od-close{width:36px;height:36px;border-radius:50%;background:#fff9;border:1px solid #d6e0e9;font-size:21px;line-height:1;display:grid;place-items:center}
#orchid-disc-detail .od-stage{--w:min(39vw,235px,30dvh);position:relative;width:calc(var(--w)*2.08);height:calc(var(--w)*1.08);margin:15px auto 14px;perspective:900px}
#orchid-disc-detail .od-pack{position:absolute;left:0;top:0;width:var(--w);height:var(--w);transform:translateX(calc(var(--w)*.54));isolation:isolate}
#orchid-disc-detail .od-tray{position:absolute;inset:0;z-index:0;border:2px solid #b6c5d6;border-radius:5px;background:radial-gradient(circle,#a2b4c6 0 5%,transparent 6% 45%,#fff9 46% 48%,#92a8bc70 49% 52%,transparent 53%),linear-gradient(135deg,#e5edf4,#a4b9ce);box-shadow:0 12px 28px #233e5f25,inset 0 0 0 2px #fff9}
#orchid-disc-detail .od-lid{position:absolute;inset:0;z-index:3;transform-origin:left center;backface-visibility:hidden;border-radius:5px;box-shadow:0 9px 25px #18344e30;overflow:hidden;background:#173553}
#orchid-disc-detail .od-lid img{display:block;width:100%;height:100%;object-fit:contain}
#orchid-disc-detail .od-disc{position:absolute;z-index:2;width:93%;aspect-ratio:1;left:50%;top:50%;border-radius:50%;transform:translate(-50%,-50%);filter:drop-shadow(0 7px 12px #142e4c35)}
#orchid-disc-detail .od-print{width:100%;height:100%;border-radius:50%;position:relative;overflow:hidden;background:radial-gradient(circle,#9fb7ce,#1b4164 36%,#112c49 72%,#8eaec7);border:2px solid #c8d9ea;transform:rotate(-12deg);display:flex;align-items:center;flex-direction:column}
#orchid-disc-detail .od-print:before{content:"";position:absolute;inset:0;background:repeating-radial-gradient(circle,transparent 0 4px,#bfdaf31e 4px 5px),conic-gradient(from 35deg,transparent,#d8ebfd55 13deg,transparent 32deg,transparent 195deg,#e5effa44 213deg,transparent 245deg)}
#orchid-disc-detail .od-print:after{content:"";position:absolute;left:50%;top:50%;width:12%;height:12%;transform:translate(-50%,-50%);border-radius:50%;background:#e8eef5;border:1px solid #8da4b9;box-shadow:0 0 0 8px #a8bdd0a0,0 0 0 9px #dbe8f2b0}
#orchid-disc-detail .od-disc-brand{position:absolute;top:23%;color:#f1f7ff;letter-spacing:.23em;font-weight:350;font-size:clamp(9px,2vw,17px)}
#orchid-disc-detail .od-disc-song{position:absolute;bottom:20%;width:78%;text-align:center;color:#f4f8fc;font-size:clamp(8px,1.8vw,13px);font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#orchid-disc-detail .od-info{opacity:0;transform:translateY(10px)}
#orchid-disc-detail .od-tag{font-size:10px;letter-spacing:.18em;color:#688099;margin:0 0 4px}
#orchid-disc-detail .od-title{color:#18334e;font-size:clamp(25px,5vw,39px);font-weight:740;line-height:1.12;letter-spacing:-.045em;margin:0;overflow-wrap:anywhere}
#orchid-disc-detail .od-artist{margin:5px 0 14px;color:#57718a;font-size:13px;overflow-wrap:anywhere}
#orchid-disc-detail .od-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:0 0 17px}
#orchid-disc-detail .od-meta div{padding:10px 6px;border-top:1px solid #a8bbce75}
#orchid-disc-detail .od-meta dt{font-size:10px;color:#6c8298;margin-bottom:3px}
#orchid-disc-detail .od-meta dd{margin:0;font-size:14px;font-weight:650;overflow-wrap:anywhere}
#orchid-disc-detail .od-label{font-size:11px;color:#647e96;margin:0 0 7px}
#orchid-disc-detail .od-levels{display:grid;grid-template-columns:repeat(3,1fr);gap:7px}
#orchid-disc-detail .od-levels button{min-height:42px;background:#fff8;border:1px solid #b0c1d37a;border-radius:13px;font-size:13px;font-weight:650}
#orchid-disc-detail .od-levels button[aria-pressed=true]{background:#2e5278;color:white;border-color:#2e5278}
#orchid-disc-detail .od-actions{display:grid;grid-template-columns:1fr 1.6fr;gap:8px;margin-top:14px}
#orchid-disc-detail .od-actions button{border-radius:14px;padding:12px 8px;font-size:13px;font-weight:700;background:#fff9;border:1px solid #b0c1d37a;min-height:44px}
#orchid-disc-detail .od-actions .od-start{background:#193b5c;color:white;border-color:#193b5c}
#orchid-disc-detail.od-play .od-pack{animation:od-position 1.15s .15s cubic-bezier(.22,.75,.25,1) both}
#orchid-disc-detail.od-play .od-lid{animation:od-lid 1.65s both}
#orchid-disc-detail.od-play .od-disc{animation:od-eject 1.65s both}
#orchid-disc-detail.od-play .od-print{animation:od-rotate 1.85s both}
#orchid-disc-detail.od-play .od-info{animation:od-reveal .5s 1.35s both}
@keyframes od-position{from{transform:translateX(calc(var(--w)*.54))}to{transform:translateX(0)}}
@keyframes od-lid{0%,12%{transform:perspective(900px) rotateY(0)}34%,100%{transform:perspective(900px) rotateY(-24deg)}}
@keyframes od-eject{0%,31%{transform:translate(-50%,-50%)}100%{transform:translate(calc(-50% + var(--w)*1.06),-50%)}}
@keyframes od-rotate{0%,32%{transform:rotate(-12deg)}100%{transform:rotate(348deg)}}
@keyframes od-reveal{to{opacity:1;transform:translateY(0)}}
@media(max-height:520px) and (orientation:landscape){#orchid-disc-detail .od-shell{display:grid;grid-template-columns:1fr 1fr;gap:10px 20px}#orchid-disc-detail .od-header{grid-column:1/-1}#orchid-disc-detail .od-stage{--w:min(19vw,39dvh);align-self:center}#orchid-disc-detail .od-meta{margin-bottom:8px}#orchid-disc-detail .od-actions{margin-top:8px}}
@media(prefers-reduced-motion:reduce){#orchid-disc-detail.od-play .od-pack,#orchid-disc-detail.od-play .od-lid,#orchid-disc-detail.od-play .od-disc,#orchid-disc-detail.od-play .od-print,#orchid-disc-detail.od-play .od-info{animation-duration:.01s;animation-delay:0s}}
`;

function cityCover(i){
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

export function mountBowlingDisc(api){
 const style=document.createElement('style');style.textContent=css+`
 #orchid-disc-detail{touch-action:pan-y;max-height:calc(100dvh - 24px);max-width:calc(100vw - 24px);-webkit-overflow-scrolling:touch}
 #orchid-disc-detail .od-stage{margin-top:12px}
 #orchid-disc-detail .od-close{padding:0;color:#18334e}
 #orchid-disc-detail .od-player{display:grid;grid-template-columns:1fr 1.25fr 1fr;gap:8px;margin-top:12px}
 #orchid-disc-detail .od-player button{min-height:44px;border:1px solid #b0c1d37a;border-radius:14px;background:#fff9;color:#193b5c;padding:8px;font-weight:700;font-size:13px}
 #orchid-disc-detail .od-player .od-toggle{color:#fff;background:#193b5c;border-color:#193b5c}
 #orchid-disc-detail .od-timeline{display:grid;grid-template-columns:42px 1fr 42px;align-items:center;gap:7px;font-size:10px;color:#57718a;font-variant-numeric:tabular-nums}
 #orchid-disc-detail .od-timeline input{width:100%;accent-color:#315e87;touch-action:none;margin:0}
 #orchid-disc-detail .od-queue{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:12px;font-size:11px;color:#647e96}
 #orchid-disc-detail .od-queue select{max-width:70%;background:#ffffff99;border:1px solid #b0c1d37a;border-radius:10px;color:#18334e;padding:8px;font-size:12px;min-height:36px}
 #orchid-disc-detail .od-meta div{min-width:0}
 @media(max-height:520px) and (orientation:landscape){#orchid-disc-detail .od-stage{--w:min(17vw,33dvh)}#orchid-disc-detail .od-shell{padding:13px 20px}#orchid-disc-detail .od-artist{margin-bottom:8px}#orchid-disc-detail .od-meta div{padding:6px}#orchid-disc-detail .od-player{margin-top:6px}#orchid-disc-detail .od-queue{margin-top:6px}}
 `;document.head.append(style);
 const d=document.createElement('dialog');d.id='orchid-disc-detail';d.setAttribute('aria-labelledby','od-title');
 d.innerHTML='<div class="od-shell"><div class="od-header"><span>ORCHID / DISC INFORMATION</span><button type="button" class="od-close" aria-label="返回比賽">×</button></div><div class="od-stage" aria-hidden="true"><div class="od-pack"><div class="od-tray"></div><div class="od-disc"><div class="od-print"><span class="od-disc-brand">ORCHID</span><span class="od-disc-song"></span></div></div><div class="od-lid"><img alt=""></div></div></div><section class="od-info"><p class="od-tag">CITYMUS · OR-SPORT SOUNDTRACK</p><h2 class="od-title" id="od-title"></h2><p class="od-artist"></p><dl class="od-meta"><div><dt>曲風</dt><dd data-field="genre"></dd></div><div><dt>節拍</dt><dd data-field="bpm"></dd></div><div><dt>音樂長度</dt><dd data-field="duration"></dd></div></dl><div class="od-timeline"><span class="od-elapsed">0:00</span><input type="range" min="0" max="1000" value="0" aria-label="播放進度"><span class="od-duration">—</span></div><div class="od-player"><button type="button" class="od-prev">‹ 上一首</button><button type="button" class="od-toggle">播放</button><button type="button" class="od-next">下一首 ›</button></div><label class="od-queue">播放清單<select aria-label="選擇音樂"></select></label></section></div>';
 document.body.append(d);const q=s=>d.querySelector(s),seek=q('.od-timeline input'),queue=q('.od-queue select');let lastId=null,focusBefore=null;
 for(const t of api.tracks()){const option=document.createElement('option');option.value=String(t.id);option.textContent=t.title+' · '+t.artist;queue.append(option);}
 function stamp(n){if(!Number.isFinite(n)||n<0)return '—';return Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');}
 function animate(){d.classList.remove('od-play');void d.offsetWidth;d.classList.add('od-play');}
 function sync(){const t=api.current(),m=api.audio;if(!t)return;const changed=lastId!==t.id;if(changed){lastId=t.id;q('.od-title').textContent=t.title;q('.od-disc-song').textContent=t.title;q('.od-artist').textContent=t.artist;q('[data-field="genre"]').textContent=t.genre||'—';q('[data-field="bpm"]').textContent=t.bpm?t.bpm+' BPM':'—';const cover=cityCover(t.id).src;q('.od-lid img').src=cover;queue.value=String(t.id);if(d.open)animate();}
 const duration=Number.isFinite(m.duration)?m.duration:0;q('[data-field="duration"]').textContent=duration?stamp(duration):'—';q('.od-elapsed').textContent=stamp(m.currentTime);q('.od-duration').textContent=duration?stamp(duration):'—';seek.disabled=!duration;if(document.activeElement!==seek)seek.value=duration?String(Math.round(m.currentTime/duration*1000)):'0';q('.od-toggle').textContent=api.enabled()&&!m.paused?'Ⅱ 暫停':'▶ 播放';}
 q('.od-close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d)d.close();});d.addEventListener('close',()=>{d.classList.remove('od-play');api.onClose();if(focusBefore?.isConnected)focusBefore.focus({preventScroll:true});});
 q('.od-toggle').onclick=()=>{api.toggle();sync();};q('.od-prev').onclick=()=>{api.step(-1);sync();};q('.od-next').onclick=()=>{api.step(1);sync();};queue.onchange=()=>{api.select(Number(queue.value));sync();};
 seek.oninput=()=>{if(Number.isFinite(api.audio.duration))api.audio.currentTime=Number(seek.value)/1000*api.audio.duration;sync();};
 for(const event of ['timeupdate','loadedmetadata','playing','pause','durationchange','ended'])api.audio.addEventListener(event,()=>{if(d.open)sync();});
 return {open(){if(d.open)return;focusBefore=document.activeElement;lastId=null;sync();d.showModal();animate();q('.od-close').focus({preventScroll:true});},sync(){if(d.open)sync();},close(){if(d.open)d.close();}};
}
