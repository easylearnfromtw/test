/* Native image sharing plus explicit social destinations. */
(function(){
 'use strict';
 const GAME='https://easylearnfromtw.github.io/test/dance%20music/';
 const TITLE='ORトウオン · 節奏舞台';
 function message(result){
  const level=({EASY:'簡單',NORMAL:'中等',HARD:'困難'})[result.difficulty]||result.difficulty;
  return '剛在 ORトウオン 挑戰了《'+result.song+'》'+(result.artist?' — '+result.artist:'')+'！\n'+level+'難度 · '+Number(result.score).toLocaleString('zh-TW')+' 分 · '+result.grade+' 級\n最大連擊 '+result.combo+'，命中率 '+result.hitRate+'%\n\n推薦你也來玩！100 首舞曲、三種難度，一起挑戰更高分！\n'+GAME;
 }
 function destinations(text){return {threads:'https://www.threads.com/intent/post?text='+encodeURIComponent(text),line:'https://line.me/R/share?text='+encodeURIComponent(text),lineWeb:'https://social-plugins.line.me/lineit/share?url='+encodeURIComponent(GAME)+'&text='+encodeURIComponent(text.replace(GAME,'').trim())}}
 function payload(result,file){const data={title:TITLE,text:message(result)};if(file)data.files=[file];return data}
 async function copy(value,root){
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return true}}catch{}
  const field=root.querySelector('textarea');
  if(!field)return false;
  const details=root.querySelector('details');if(details)details.open=true;
  field.focus();field.select();field.setSelectionRange?.(0,value.length);
  try{return !!document.execCommand?.('copy')}catch{return false}
 }
 function mount(root,result,{getFile,save,message:notify}){
  if(!root)return;
  const text=message(result),urls=destinations(text);
  root.querySelector('.score-social')?.remove();
  const panel=document.createElement('div');panel.className='score-social';
  panel.innerHTML='<div class="social-heading">分享到</div><div class="social-priority"><a class="social-tile threads" target="_blank" rel="noopener noreferrer"><span class="social-mark" aria-hidden="true">＠</span><span>Threads</span></a><button class="social-tile instagram" type="button"><span class="social-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg></span><span>Instagram</span></button><a class="social-tile line" target="_blank" rel="noopener noreferrer"><span class="social-mark" aria-hidden="true">LINE</span><span>LINE</span></a></div><details class="social-caption"><summary>分享文案與遊戲連結</summary><textarea readonly aria-label="分享文案" rows="5"></textarea><button type="button" class="social-copy">複製文案與連結</button><a class="social-fallback line-web" target="_blank" rel="noopener noreferrer">LINE 網頁分享</a><a class="social-fallback" href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer">開啟 Instagram（手動上傳）</a></details>';
  panel.querySelector('.threads').href=urls.threads;panel.querySelector('.line').href=urls.line;panel.querySelector('.line-web').href=urls.lineWeb;panel.querySelector('textarea').value=text;
  panel.querySelector('.social-copy').onclick=async()=>{const ok=await copy(text,panel);notify(ok?'已複製邀玩文案與遊戲連結':'請長按選取文案並複製')};
  panel.querySelector('.instagram').onclick=()=>{const file=getFile();if(!file){notify('成績圖片準備中，請稍後再點。');return}panel.querySelector('details').open=true;share(result,file,save,notify,true)};
  const actions=root.querySelector('.share-actions');if(actions)actions.before(panel);else root.append(panel);
 }
 async function share(result,file,save,notify,instagram=false){
  const data=payload(result,file);
  if(typeof navigator.share==='function'){
   try{
    if(file&&(!navigator.canShare||navigator.canShare({files:[file]}))){
     if(instagram)notify('請在系統分享選單選擇 Instagram；可另外複製文案。');
     await navigator.share(instagram?{files:[file]}:data);return;
    }
    if(!instagram&&(!navigator.canShare||navigator.canShare(payload(result)))){
     await navigator.share(payload(result));return;
    }
   }catch(error){if(error?.name==='AbortError')return}
  }
  if(file)save();
  const panel=document.querySelector('.score-social');
  if(panel){const details=panel.querySelector('details');if(details)details.open=true}
  notify(instagram?'請將圖片上傳至 Instagram，並複製邀玩文案與網址。':'可儲存成績圖片、複製邀玩文案與網址，再分享到社群。');
 }
 window.orchidSocial={message,destinations,payload,mount,share};
})();
