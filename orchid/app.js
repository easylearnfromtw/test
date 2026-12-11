'use strict';
const games=[{id:'stephen-racing',name:'STEPHEN RACING·初代',title:'STEPHEN<br>RACING',sub:'THE FIRST CHAPTER',type:'競速冒險',desc:'沿著風的方向，跑出自己的故事。',art:'racing',icon:'〰'},{id:'hantaiwan',name:'閒台文',title:'閒台文',sub:'TAIWANESE EVERYDAY',type:'語言・生活',desc:'把台語放進日常，越玩越有話聊。',art:'town',icon:'⌂'},{id:'mymic',name:'MYMIC 台灣記者會模擬器',title:'MYMIC',sub:'TAIWAN PRESS SIMULATOR',type:'角色模擬',desc:'麥克風交給你，今天換你來發問。',art:'mymic',icon:'♟'},{id:'amity',name:'AMITY 聊落去',title:'AMITY',sub:'LET’S TALK A LITTLE MORE',type:'社交互動',desc:'不用急著說再見，讓話題繼續發芽。',art:'amity',icon:'❧'}];
const news=[{type:'公告',date:'2026.12.11',title:'故事的第一頁：歡迎來到 ORCHID 蘭亭',body:'這裡是四個遊戲世界的共同入口。蘭小黑會陪你探索遊戲、收藏喜歡的故事，也替你保管每一份小禮物。此頁為互動預覽，遊戲啟動與正式共用帳號將於後續串接。'},{type:'活動',date:'2026.12.11',title:'蘭小黑的見面禮，等你來拆開',body:'在預覽版登入試玩帳號後，到「禮物兌換」輸入 ORCHID2026，即可領取 300 枚示範蘭葉。每個瀏覽器帳號限兌換一次，蘭葉可在小黑雜貨鋪換取紀念品。'},{type:'公告',date:'2026.12.10',title:'四個世界，一張通往蘭亭的通行證',body:'STEPHEN RACING·初代、閒台文、MYMIC 台灣記者會模擬器、AMITY 聊落去，將使用相同的蘭亭入口。正式版需透過伺服器的 OpenID Connect 驗證與各遊戲授權，才能安全同步帳號與物品。'}];
const products=[{id:'badge',name:'蘭小黑・初見徽章',price:100,icon:'✳',desc:'把初次見面的溫柔，別在冒險背包上。'},{id:'letter',name:'森林來信・個人名片',price:180,icon:'✉',desc:'用一張來自森林的名片，介紹自己。'},{id:'hat',name:'蘭小黑・月光尖帽',price:250,icon:'☾',desc:'一頂盛著星光的小帽子，預覽限定收藏。'}];
function load(){try{return JSON.parse(localStorage.getItem('orchid.preview.v1'))||{profiles:{},active:null}}catch{return{profiles:{},active:null}}}let state=load();const user=()=>state.profiles[state.active]||null;function save(){localStorage.setItem('orchid.preview.v1',JSON.stringify(state));renderAccountButton()}function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}function toast(s){const e=document.querySelector('#toast');e.textContent=s;e.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>e.classList.remove('show'),3200)}
const page = document.body.dataset.page;
const rootUrl = new URL('./', document.currentScript.src);
const params = new URLSearchParams(location.search);
const routeContent = document.querySelector('#route-content');

function pageUrl(name, query = {}) {
  const url = new URL(name ? name + '/' : './', rootUrl);
  for (const [key, value] of Object.entries(query)) url.searchParams.set(key, value);
  return url.href;
}

function mountPage(html, view) {
  routeContent.dataset.view = view;
  routeContent.hidden = false;
  routeContent.innerHTML = html;
}

function readingPage(section, label, title) {
  document.querySelector('#' + section).hidden = true;
  routeContent.insertAdjacentHTML('afterbegin',
    `<a class="reading-back" href="${pageUrl(section)}">← ${label}</a>`);
  document.title = title + '｜ORCHID 蘭亭';
}

function renderAccountButton(){document.querySelector('.login').textContent=user()?`${user().name} 的蘭亭 ↗`:'登入蘭亭 ↗'}
let selectedWorld=0,worldPosition=0;
function changeWorld(index){const raw=index-selectedWorld;let delta=((raw%games.length)+games.length)%games.length;if(delta>games.length/2)delta-=games.length;if(raw===-1)delta=-1;worldPosition+=delta;selectedWorld=(index+games.length)%games.length;renderGames();}
function paintWorldCards(drag=0){document.querySelectorAll('.orbit-card').forEach(card=>{const slot=Number(card.dataset.worldPosition)-worldPosition+drag;card.style.setProperty('--slot',slot);card.style.setProperty('--depth',Math.abs(slot));card.style.opacity=Math.abs(slot)>3.5?'0':String(Math.max(.45,1-Math.abs(slot)*.12));});}
function updateWorlds(){const grid=document.querySelector('#game-grid'),g=games[selectedWorld];grid.querySelectorAll('.orbit-card').forEach(card=>{let position=Number(card.dataset.worldPosition),recycled=false;while(position-worldPosition < -4){position+=9;recycled=true;}while(position-worldPosition > 4){position-=9;recycled=true;}if(recycled){card.style.transition='none';card.dataset.worldPosition=position;const index=((position%games.length)+games.length)%games.length,item=games[index];card.className=`orbit-card game-art ${item.art}`;card.querySelector('.orbit-number').textContent=`0${index+1} / ORCHID ORIGINAL`;card.querySelector('.art-icon').textContent=item.icon;card.querySelector('.art-title strong').innerHTML=item.title;card.querySelector('.art-title small').textContent=item.sub;card.querySelector('.orbit-category').textContent=item.type;card.style.setProperty('--slot',position-worldPosition);card.style.setProperty('--depth',Math.abs(position-worldPosition));void card.offsetWidth;card.style.transition='';}const index=((position%games.length)+games.length)%games.length,item=games[index],current=position===worldPosition;card.classList.toggle('is-current',current);delete card.dataset.game;delete card.dataset.worldIndex;if(current)card.dataset.game=item.id;else card.dataset.worldIndex=index;card.tabIndex=current?0:-1;card.inert=Math.abs(position-worldPosition)>3;card.setAttribute('aria-hidden',String(Math.abs(position-worldPosition)>3));card.setAttribute('aria-label',`${current?'開啟':'切換至'} ${item.name}${current?'介紹':''}`);});paintWorldCards();grid.querySelector('.world-selection-heading .eyebrow').textContent=`0${selectedWorld+1} / 04 · ${g.type}`;const favorite=grid.querySelector('.favorite');favorite.dataset.favorite=g.id;favorite.setAttribute('aria-label',`收藏 ${g.name}`);favorite.setAttribute('aria-pressed',String(!!user()?.favorites.includes(g.id)));favorite.textContent=user()?.favorites.includes(g.id)?'♥':'♡';grid.querySelector('.world-copy h3').textContent=g.name;grid.querySelector('.world-copy p').textContent=g.desc;grid.querySelector('.world-enter').href=pageUrl('games',{game:g.id});grid.querySelectorAll('.world-dots button').forEach((button,i)=>{button.classList.toggle('active',i===selectedWorld);button.setAttribute('aria-current',String(i===selectedWorld));});}
function renderGames(){if(document.querySelector('.world-orbit')){updateWorlds();return;}const g=games[selectedWorld];document.querySelector('#game-grid').innerHTML=`<div class="world-orbit" tabindex="0" role="group" aria-roledescription="輪播" aria-label="遊戲世界，使用左右方向鍵切換"><div class="world-orbit-stage">${[-4,-3,-2,-1,0,1,2,3,4].map(offset=>{const index=(selectedWorld+offset+games.length*2)%games.length,item=games[index];return `<button class="orbit-card game-art ${item.art} ${offset===0?'is-current':''}" data-world-position="${offset}" style="--slot:${offset};--depth:${Math.abs(offset)}" ${offset===0?`data-game="${item.id}" aria-label="開啟 ${item.name}介紹"`:`data-world-index="${index}" aria-label="切換至 ${item.name}" tabindex="-1"`}><span class="orbit-number">0${index+1} / ORCHID ORIGINAL</span><span class="art-icon">${item.icon}</span><span class="art-title"><strong>${item.title}</strong><small>${item.sub}</small></span><span class="orbit-category">${item.type} ${offset===0?'↗':''}</span></button>`}).join('')}</div></div><div class="world-selection"><div class="world-selection-heading"><span class="eyebrow">0${selectedWorld+1} / 04 · ${g.type}</span><button class="favorite" data-favorite="${g.id}" aria-label="收藏 ${g.name}" aria-pressed="${!!user()?.favorites.includes(g.id)}">${user()?.favorites.includes(g.id)?'♥':'♡'}</button></div><div class="world-copy" aria-live="polite" aria-atomic="true"><h3>${g.name}</h3><p>${g.desc}</p></div><a class="world-enter" href="${pageUrl('games',{game:g.id})}">走進這個世界 ↗</a></div><div class="world-controls"><button data-world-step="-1" aria-label="上一個遊戲">←</button><div class="world-dots" role="group" aria-label="選擇遊戲">${games.map((item,i)=>`<button data-world-index="${i}" aria-label="${item.name}" aria-current="${i===selectedWorld?'true':'false'}" class="${i===selectedWorld?'active':''}"><span>0${i+1}</span></button>`).join('')}</div><button data-world-step="1" aria-label="下一個遊戲">→</button></div><p class="world-help">左右滑動，找到今天想去的地方。</p>`;}

function renderNews(filter='all'){document.querySelector('#news-list').innerHTML=news.map((n,i)=>filter==='all'||n.type===filter?`<a class="news-row news-card" href="${pageUrl('news',{letter:i+1})}" aria-label="閱讀 ${n.title}"><div class="news-cover ${['welcome-art','gift-art','world-art amity'][i]}">${i===0?'<img src="../assets/orchid-hero.webp" alt="" loading="lazy">':i===1?`<span class="letter-illustration" aria-hidden="true">${itemArt('letter')}</span>`:''}<span class="news-read">閱讀手札 ↗</span></div><div class="news-card-body"><div class="news-card-meta"><span class="tag">${n.type}</span><time>${n.date}</time></div><h3>${n.title}</h3><p>${['寫給每一位剛推開蘭亭大門的旅人。','一份小小心意，藏在蘭小黑的信箱裡。','四段不同的故事，從同一個地方出發。'][i]}</p><span class="news-card-arrow" aria-hidden="true">↗</span></div></a>`:'').join('')}
function catPortrait(){return '<img class="portrait-cat" src="../assets/orchid-coast-mobile.webp" alt="蘭小黑坐在海邊屋頂">';}
function account(){const u=user();if(!u){mountPage(`<div class="entry-layout"><aside class="entry-visual world-art amity"><span class="small-label">YOUR NEXT CHAPTER</span><div><h3>每一段故事，<br>都值得被記得。</h3><p>一張蘭亭通行證，收藏你喜歡的世界。</p></div></aside><div class="entry-form"><div class="eyebrow">THE ORCHID PASSPORT</div><h1>歡迎回到蘭亭。</h1><p>先留下你的名字，讓旅程從這裡開始。</p><form id="login-form"><label for="nickname">旅人的名字</label><input id="nickname" name="nickname" required maxlength="20" autocomplete="nickname" placeholder="蘭亭旅人"><label for="email">電子郵件</label><input id="email" name="email" type="email" required maxlength="120" autocomplete="email" placeholder="hello@example.com"><p id="form-error" class="form-error" role="alert"></p><button class="primary" type="submit">領取試玩通行證 <span>↗</span></button><p class="hint">本機體驗帳號，沒有密碼驗證，也不會寄送郵件。請勿保存重要資料。</p></form></div></div>`,'entry');document.querySelector('#login-form').onsubmit=e=>{e.preventDefault();const data=new FormData(e.target),name=data.get('nickname').trim(),email=data.get('email').trim().toLowerCase();if(!name)return document.querySelector('#form-error').textContent='請輸入旅人的名字';if(!state.profiles[email])state.profiles[email]={name,balance:200,favorites:[],items:[],codes:[]};state.active=email;save();
    const returnPage = params.get('return');
    if (['games','shop','redeem'].includes(returnPage)) {
      const game = params.get('game');
      const query = returnPage === 'games' && games.some(item => item.id === game) ? { game } : {};
      location.replace(pageUrl(returnPage, query));
      return;
    }
    account();
    routeContent.querySelector('h1').setAttribute('tabindex', '-1');
    routeContent.querySelector('h1').focus();
    toast('歡迎回到蘭亭，' + user().name + '！');};return}mountPage(`<div class="account-header"><span class="avatar-medallion">${catPortrait()}</span><div><div class="eyebrow">A CORNER OF YOUR OWN</div><h1>${esc(u.name)} 的蘭亭</h1><p>旅程不必趕路，喜歡的風景慢慢收。</p></div></div><div class="account-stats"><div class="wallet-card"><span>口袋裡的蘭葉</span><strong>${u.balance}<small> ✦</small></strong><a href="../redeem/">拆開一份禮物 ↗</a></div><div class="collection-card"><span class="eyebrow">MY COLLECTION</span><h3>我喜歡的世界</h3><div class="collection-chips">${u.favorites.length?u.favorites.map(id=>`<a href="${pageUrl('games',{game:id})}">${esc(games.find(g=>g.id===id).name)} ↗</a>`).join(''):'<p>還沒有收藏。<a href="../games/">逛逛遊戲之森 ↗</a></p>'}</div></div></div><div class="inventory"><h3>旅行紀念品 <small>${u.items.length} 件</small></h3><p>${u.items.map(id=>esc(products.find(p=>p.id===id).name)).join(' · ')||'等待你的第一份紀念品。'}</p></div><div class="account-footer"><p class="hint">本機試玩資料 · 已領取 ${u.codes.length} 份代碼禮物</p><button class="soft-button" data-action="logout">登出</button></div>`,'account')}
function requireUser() {
  if (user()) return true;
  const query = { return: page };
  const game = params.get('game');
  if (page === 'games' && games.some(item => item.id === game)) query.game = game;
  location.assign(pageUrl('account', query));
  return false;
}
function itemArt(id){const paths={badge:'<circle cx="90" cy="83" r="48"/><path d="m60 123-8 37 28-15 20 18 14-40M62 65 72 40 88 59 109 40 120 79Q119 112 88 112 58 109 62 65Z"/><path d="m73 81 12 7m15 0 11-7"/>',letter:'<rect x="28" y="50" width="124" height="91" rx="8"/><path d="m29 59 61 49 61-49M29 137l43-44m79 44-43-44"/><circle cx="90" cy="108" r="14"/><path d="m90 97 3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/>',hat:'<path d="m35 132 52-105 30 63 28 42Q91 155 35 132Z"/><path d="m29 134q60 28 121 0M65 98q24 12 49 1m-34-19 8-14 7 14-8 5Z"/><path d="m132 27 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z"/>'};return `<svg viewBox="0 0 180 180" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${paths[id]}</svg>`;}
function shop(){mountPage(`<div class="shop-heading"><div><div class="eyebrow">KEEPSAKES & LITTLE TREASURES</div><h1>小黑雜貨鋪</h1><p>把喜歡的小事，帶回你的口袋。</p></div><span class="balance-pill" tabindex="-1">✦ ${user()?user().balance+' 蘭葉':'登入領 200 蘭葉'}</span></div><div class="shop-grid">${products.map((p,i)=>`<article class="shop-row product-card"><div class="product-display product-${i}"><span class="product-edition">ORCHID / No. 0${i+1}</span><span class="item-icon">${itemArt(p.id)}</span><span class="product-stamp">LAN’S COLLECTION</span></div><div class="product-description"><h3>${p.name}</h3><p>${p.desc}</p><div class="product-bottom"><strong>${p.price} <small>蘭葉</small></strong><button data-buy="${p.id}" ${user()?.items.includes(p.id)?'disabled':''}>${user()?.items.includes(p.id)?'已收藏 ✓':'兌換 ↗'}</button></div></div></article>`).join('')}</div><p class="hint shop-note">旅行紀念品以示範蘭葉兌換 · 無金流與實際商品配送</p>`,'shop')}
function redeem(){mountPage(`<div class="entry-layout redeem-layout"><aside class="gift-visual"><span class="small-label">A LETTER JUST FOR YOU</span><div class="gift-envelope">${itemArt('letter')}</div><span class="gift-handwriting">a little gift,<br>with a lot of love.</span></aside><div class="entry-form"><div class="eyebrow">THE LITTLE GIFT BOX</div><h1>有一份禮物，<br>正在等你。</h1><p>每一串代碼，都藏著一份心意。</p><form id="redeem-form"><label for="code">禮物代碼</label><input id="code" name="code" required maxlength="40" placeholder="輸入你的禮物代碼" autocomplete="off"><div class="sample-code"><span>蘭小黑的見面禮</span><strong>ORCHID2026</strong><small>300 蘭葉 · 每個試玩帳號限領一次</small></div><p id="form-error" class="form-error" role="alert"></p><button type="submit" class="primary">拆開禮物 <span>↗</span></button><p id="redeem-result" class="redeem-result" role="status"></p></form></div></div>`,'entry');document.querySelector('#redeem-form').onsubmit=e=>{e.preventDefault();const code=new FormData(e.target).get('code').trim().toUpperCase();if(!requireUser())return;const error=document.querySelector('#form-error');if(code!=='ORCHID2026'){error.textContent='找不到這份禮物，請確認代碼是否正確。';return}if(user().codes.includes(code)){error.textContent='這份見面禮已領取過囉，每個帳號限領一次。';return}user().codes.push(code);user().balance+=300;save();
    e.target.reset();
    error.textContent = '';
    const result = document.querySelector('#redeem-result');
    result.textContent = `已領取 300 枚蘭葉，目前餘額 ${user().balance} 枚。`;
    toast('禮物拆開了！獲得 300 枚蘭葉 ✦');}}
function showGame(id){const i=games.findIndex(g=>g.id===id),g=games[i];mountPage(`<div class="dossier-layout"><div class="dossier-page illustrated-page"><div class="dossier-topline"><span>ORCHID FIELD NOTES</span><span>No. 0${i+1}</span></div><div class="paper-clip" aria-hidden="true"></div><figure class="dossier-art world-art ${g.art}"><figcaption>WORLD 0${i+1} — ${g.sub}</figcaption></figure><div class="handwritten-note">${['follow the coast,<br>find your own way.','a familiar street,<br>a new little story.','your voice,<br>your point of view.','stay a little longer,<br>talk a little more.'][i]}</div><span class="dossier-stamp">ORCHID<br>ORIGINAL</span></div><div class="dossier-page written-page"><span class="eyebrow">WORLD DOSSIER / ${g.type}</span><h1>${g.name}</h1><span class="dossier-rule"></span><p class="dossier-lead">${g.desc}</p><p>這是一段從蘭亭出發的故事。先把這個世界收進口袋，等下一次好奇心敲門，再回來走走。</p><div class="dossier-facts"><div><span>旅程類型</span><strong>${g.type}</strong></div><div><span>所屬世界</span><strong>ORCHID 蘭亭</strong></div></div><button class="primary" data-favorite="${g.id}" aria-pressed="${!!user()?.favorites.includes(g.id)}">${user()?.favorites.includes(g.id)?'取消收藏':'收藏這個世界'} <span>♡</span></button><p class="hint">概念視覺與遊戲入口介紹。實際遊戲網址尚未設定。</p><div class="dossier-pagination"><a href="${pageUrl('games',{game:games[(i+3)%4].id})}" aria-label="上一個遊戲檔案">←</a><span>0${i+1} / 04</span><a href="${pageUrl('games',{game:games[(i+1)%4].id})}" aria-label="下一個遊戲檔案">→</a></div></div></div>`,'dossier')}
function aboutCat(){mountPage(`<div class="dossier-layout"><div class="dossier-page illustrated-page character-page"><div class="dossier-topline"><span>THE ORCHID COMPANION</span><span>No. 00</span></div><div class="paper-clip" aria-hidden="true"></div><figure class="cat-sketch">${catPortrait()}<figcaption>蘭小黑 / LAN XIAO HEI</figcaption></figure><div class="handwritten-note">keeper of stories,<br>collector of little wonders.</div><span class="dossier-stamp">WELCOME<br>HOME</span></div><div class="dossier-page written-page"><span class="eyebrow">CHARACTER DOSSIER / 蘭亭守門貓</span><h1>有點慵懶，<br>也有點溫柔。</h1><span class="dossier-rule"></span><p class="dossier-lead">我是蘭小黑。<br>你來得剛剛好。</p><p>住在遊戲森林入口的黑貓。金色眼睛總像沒睡醒，卻不會錯過你的到來。喜歡收集故事、戴著尖帽散步，也會把禮物悄悄放進你的口袋。</p><div class="dossier-facts"><div><span>最喜歡的事</span><strong>收藏故事</strong></div><div><span>今天的小任務</span><strong>陪你逛逛</strong></div></div><a class="primary" href="../lobby/#cat-greeting">跟小黑打招呼 <span>♡</span></a></div></div>`,'dossier')}
function wave(){const cat=document.querySelector('#cat');cat.classList.remove('waving');void cat.getBoundingClientRect();cat.classList.add('waving');toast('喵，今天也一起發現一點美好吧。')}
function showNews(i){const n=news[i];mountPage(`<div class="letter-page"><div class="letter-masthead"><span>LETTERS FROM ORCHID</span><span>蘭亭手札 / No. 0${i+1}</span></div><div class="letter-meta"><span class="tag">${n.type}</span><time>${n.date}</time></div><h1>${n.title}</h1><p class="letter-salutation">親愛的蘭亭旅人：</p><p>${n.body}</p><div class="letter-signature">和你一起，收藏一點美好。<br><strong>蘭小黑 ＆ ORCHID 蘭亭</strong></div><div class="letter-footer"><span>✳︎</span><div><a href="${pageUrl('news',{letter:(i+2)%3+1})}">← 上一封</a><a href="${pageUrl('news',{letter:(i+1)%3+1})}">下一封 →</a></div></div></div>`,'letter')}

document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action, game, favorite, buy, filter } = button.dataset;

  if (action === 'wave') wave();
  if (action === 'logout') {
    state.active = null;
    save();
    account();
    document.querySelector('#nickname').focus();
    toast('已登出，下次見。');
  }
  if (game) location.assign(pageUrl('games', { game }));
  if (favorite) {
    if (!requireUser()) return;
    const profile = user();
    const wasFavorite = profile.favorites.includes(favorite);
    profile.favorites = wasFavorite
      ? profile.favorites.filter(id => id !== favorite)
      : [...profile.favorites, favorite];
    save();
    if (worldGrid) renderGames();
    else {
      button.setAttribute('aria-pressed', String(!wasFavorite));
      button.textContent = wasFavorite ? '收藏這個世界 ♡' : '取消收藏 ♡';
    }
    toast(wasFavorite ? '已移除收藏' : '已收藏這個世界 ♡');
  }
  if (buy) {
    if (!requireUser()) return;
    const product = products.find(item => item.id === buy);
    const profile = user();
    if (!product || profile.items.includes(buy)) return;
    if (profile.balance < product.price) {
      toast('蘭葉還不夠，去禮物信箱找找見面禮吧');
      return;
    }
    profile.balance -= product.price;
    profile.items.push(buy);
    save();
    shop();
    document.querySelector('.balance-pill').focus();
    toast('已收藏 ' + product.name);
  }
  if (filter) {
    document.querySelectorAll('[data-filter]').forEach(item => {
      item.classList.toggle('active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    renderNews(filter);
  }
});

const sceneElement = document.querySelector('.scene');
if (sceneElement) {
  const pupils = document.querySelector('#pupils');
  sceneElement.addEventListener('pointermove', event => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const bounds = sceneElement.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    pupils.style.transform = `translate(${x*9}px,${y*5}px)`;
  });
  sceneElement.addEventListener('pointerleave', () => { pupils.style.transform = ''; });
  if (location.hash === '#cat-greeting') requestAnimationFrame(wave);
}

// Persistent cards interpolate between positions; horizontal dragging follows the finger.
const worldGrid = games.some(item => item.id === params.get('game')) ? null : document.querySelector('#game-grid');let worldGesture=null,suppressWorldClickUntil=0,worldDragFrame=0;
const worldOrbit=()=>document.querySelector('.world-orbit');
function finishWorldDrag(e,cancelled=false){if(!worldGesture)return;const gesture=worldGesture;worldGesture=null;cancelAnimationFrame(worldDragFrame);worldOrbit().classList.remove('is-dragging');if(gesture.dragging){suppressWorldClickUntil=performance.now()+450;const dx=e.clientX-gesture.x,velocity=(e.clientX-gesture.recentX)/Math.max(16,performance.now()-gesture.recentTime);if(!cancelled&&(Math.abs(dx)>gesture.pitch*.2||Math.abs(velocity)>.45)){changeWorld(selectedWorld+(dx<0?1:-1));}else paintWorldCards();}if(worldOrbit().hasPointerCapture(e.pointerId))worldOrbit().releasePointerCapture(e.pointerId);}
worldGrid?.addEventListener('pointerdown',e=>{if(!e.isPrimary||e.button!==0||!e.target.closest('.world-orbit'))return;const orbit=worldOrbit();worldGesture={x:e.clientX,y:e.clientY,recentX:e.clientX,recentTime:performance.now(),dragging:false,pitch:orbit.clientWidth<700?Math.min(210,Math.max(154,innerWidth*.5)):230};});
worldGrid?.addEventListener('pointermove',e=>{const gesture=worldGesture;if(!gesture)return;const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(!gesture.dragging){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>10){worldGesture=null;return;}if(Math.abs(dx)<8)return;gesture.dragging=true;worldOrbit().classList.add('is-dragging');worldOrbit().setPointerCapture(e.pointerId);}if(performance.now()-gesture.recentTime>90){gesture.recentX=e.clientX;gesture.recentTime=performance.now();}cancelAnimationFrame(worldDragFrame);worldDragFrame=requestAnimationFrame(()=>paintWorldCards(Math.max(-1.2,Math.min(1.2,dx/gesture.pitch))));});
worldGrid?.addEventListener('pointerup',e=>finishWorldDrag(e));worldGrid?.addEventListener('pointercancel',e=>finishWorldDrag(e,true));
worldGrid?.addEventListener('click',e=>{if(performance.now()<suppressWorldClickUntil){e.stopImmediatePropagation();e.preventDefault();return;}const button=e.target.closest('button');if(!button)return;if(button.dataset.worldIndex!==undefined){const index=Number(button.dataset.worldIndex);e.stopPropagation();changeWorld(index);}if(button.dataset.worldStep)changeWorld(selectedWorld+Number(button.dataset.worldStep));},true);
worldGrid?.addEventListener('keydown',e=>{if(!e.target.closest('.world-orbit'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();changeWorld(selectedWorld+(e.key==='ArrowRight'?1:-1));worldOrbit().focus({preventScroll:true});}});

function initializePage() {
  renderAccountButton();
  if (page === 'home' && ['#lobby', '#games', '#news'].includes(location.hash)) {
    location.replace(pageUrl(location.hash.slice(1)));
  }
  if (page === 'games') {
    const game = games.find(item => item.id === params.get('game'));
    if (game) {
      showGame(game.id);
      readingPage('games', '遊戲之森', game.name);
    } else {
      renderGames();
      updateWorlds();
    }
  }
  if (page === 'news') {
    const index = news.findIndex((_, i) => String(i + 1) === params.get('letter'));
    if (index >= 0) {
      showNews(index);
      readingPage('news', '蘭亭手札', news[index].title);
    } else renderNews();
  }
  if (page === 'account') account();
  if (page === 'shop') shop();
  if (page === 'redeem') redeem();
  if (page === 'character') aboutCat();
}

window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  state = load();
  renderAccountButton();
  if (page === 'account') account();
  if (page === 'shop') shop();
  if (worldGrid) updateWorlds();
  if (page === 'games' && routeContent.dataset.view === 'dossier') {
    const button = routeContent.querySelector('[data-favorite]');
    const isSaved = !!user()?.favorites.includes(button.dataset.favorite);
    button.textContent = isSaved ? '取消收藏 ♡' : '收藏這個世界 ♡';
    button.setAttribute('aria-pressed', String(isSaved));
  }
});
initializePage();
