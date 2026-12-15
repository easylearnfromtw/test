const $ = s => document.querySelector(s)
const games = [
  ['極速喵喵賽車','連點亮起的箭頭，幫喵喵加速！'],
  ['天際之境','記住閃過的路線，依序點回來。'],
  ['節奏派對','跟著節拍，每拍點一次亮起的格子。'],
  ['森日小屋','翻出四對相同的蔬果。'],
  ['星際漂移','點選星星，避開隕石。'],
  ['壽司疊疊樂','點選指定的食物，完成訂單。']
]
const rail = $('#rail'), modal = $('dialog'), panel = $('#panel')
let data = {}
try { data = JSON.parse(localStorage.getItem('switchtest.v1')) || {} } catch {}
const save = () => { try { localStorage.setItem('switchtest.v1', JSON.stringify(data)) } catch {} }
const player = () => data.profile || 0
const favorites = () => data['favorites'+player()] ||= []
const best = () => data['best'+player()] ||= {}
let selected = 0, timer, context
function tone(freq=650) {
  if(data.mute || !window.AudioContext) return
  context ||= new AudioContext()
  const osc = context.createOscillator(), gain = context.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  gain.gain.value = .065
  gain.gain.exponentialRampToValueAtTime(.0001,context.currentTime+.11)
  osc.connect(gain).connect(context.destination)
  osc.start()
  osc.stop(context.currentTime+.12)
}
function clock(){
  const now = new Date()
  $('time').textContent = now.getHours()+':'+String(now.getMinutes()).padStart(2,'0')
  $('#wifi').style.opacity = navigator.onLine ? 1 : .3
}
clock()
setInterval(clock,5000)
navigator.getBattery?.().then(b=>{
  const update = () => $('#charge').setAttribute('width',25*b.level)
  b.onlevelchange = update
  update()
}).catch(()=>{})
function theme(){
  document.documentElement.classList.toggle('dark',!!data.dark)
  $('meta[name=theme-color]').content = data.dark ? '#2d2d2d' : '#eeeeee'
}
theme()
const cover = i => '<i class="cover" style="--pos:'+ (i%3)*50 +'% '+Math.floor(i/3)*100+'%"></i>'
rail.innerHTML = games.map(([name],i)=>'<button class="tile" tabindex="-1" aria-label="'+name+'">'+cover(i)+'<span>'+name+'</span></button>').join('')
const tiles = [...rail.children]
function position(){
  const gap = tiles[1].offsetLeft - tiles[0].offsetLeft
  const end = tiles.at(-1).offsetLeft + tiles[0].offsetWidth + tiles[0].offsetLeft - innerWidth
  rail.style.translate = -Math.min(Math.max(0,end), selected*gap)+'px 0'
}
function select(i){
  selected = Math.min(Math.max(i,0),tiles.length-1)
  tiles.forEach((tile,j)=>{
    tile.setAttribute('aria-pressed',j===selected)
    tile.tabIndex = j===selected ? 0 : -1
  })
  position()
}
select(0)
window.addEventListener('resize', position)
let startX, swiped = false
rail.onpointerdown = e => {
  startX = e.clientX
  swiped = false
  if(e.pointerType === 'mouse') e.target.setPointerCapture(e.pointerId)
}
rail.onpointerup = e => {
  const distance = startX - e.clientX
  if(Math.abs(distance)>30){
    swiped = true
    tone()
    select(selected+Math.sign(distance))
  }
}
tiles.forEach((tile,i)=>tile.onclick=e=>{
  if(swiped && e.detail) return
  if(i===selected) play()
  else {tone(); select(i)}
})
function closePanel(){
  clearTimeout(timer)
  modal.close()
  modal.className = ''
}
modal.oncancel = e=>{e.preventDefault();closePanel()}
$('#back').onclick = closePanel
function show(title,message='',actions=[],cls=''){
  clearTimeout(timer)
  modal.className = cls
  panel.innerHTML = '<h2>'+title+'</h2>'+(message?'<p>'+message+'</p>':'')
  for(const [label,fn] of actions){
    const btn = document.createElement('button')
    btn.textContent = label
    btn.onclick = fn
    panel.append(btn)
  }
  if(!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function library(onlyFav=false){
  const list = onlyFav ? favorites() : games.map((_,i)=>i)
  show(onlyFav?'我的收藏':'所有遊戲',list.length?'':'選取遊戲後，按「＋ 選項」加入收藏。')
  const grid = document.createElement('div')
  grid.className='grid'
  for(const i of list){
    const btn = document.createElement('button')
    btn.innerHTML=cover(i)
    btn.setAttribute('aria-label',games[i][0])
    btn.onclick=()=>{closePanel();select(i)}
    grid.append(btn)
  }
  panel.append(grid)
}
function settings(){
  show('設定','',[
    ['外觀　'+(data.dark?'深色':'淺色'),()=>{data.dark=!data.dark;save();theme();settings()}],
    ['音效　'+(data.mute?'關閉':'開啟'),()=>{data.mute=!data.mute;save();tone();settings()}]
  ])
}
const profiles = [...$('#profiles').children]
function updateProfiles(){
  profiles.forEach((btn,i)=>btn.classList.toggle('active',i===player()))
}
updateProfiles()
profiles.forEach((btn,i)=>btn.onclick=()=>{
  const active = i===player()
  show(['喵喵','小企鵝'][i],active?'使用中 · 已收藏 '+favorites().length+' 款遊戲':'每位玩家各自保存收藏和最高分。',active?
    [['我的收藏',()=>library(true)]]:[['切換玩家',()=>{data.profile=i;save();updateProfiles();closePanel()}]])
})
const tools = [
  ()=>show('最新消息','六款小遊戲開放試玩！<br>選取遊戲後，按「A 開始」挑戰最高分。'),
  ()=>library(true),()=>library(),
  ()=>show('操作說明','左右滑動或點選封面切換遊戲。<br>再點一次封面或按 A 開始。<br>＋ 開啟選項，B 返回。<br>鍵盤可用方向鍵、Enter 和 Esc。'),
  settings,
  ()=>{show('','',[['點一下喚醒',closePanel]],'sleep');$('#panel button').id='wake'}
]
;[...$('nav').children].forEach((btn,i)=>btn.onclick=()=>{tone(); tools[i]()})
$('#display').onclick = async()=>{
  try{
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  }catch{show('全螢幕','目前瀏覽器不支援全螢幕，可將手機橫放遊玩。')}
}
function options(){
  const fav = favorites(), idx = fav.indexOf(selected)
  show(games[selected][0],'最高分　'+(best()[selected]||0),[
    [idx<0?'☆ 加入收藏':'★ 取消收藏',()=>{
      if(idx<0) fav.push(selected)
      else fav.splice(idx,1)
      save();options()
    }],['開始遊戲',play]
  ])
}
$('#options').onclick=options
$('#start').onclick=play
document.addEventListener('keydown',e=>{
  if(modal.open){
    if(e.key.toLowerCase()==='b') closePanel()
    return
  }
  if(['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault()
    select(selected+(e.key==='ArrowRight'?1:-1))
    tiles[selected].focus({preventScroll:true})
    tone()
  } else if(e.key==='+' || e.key==='=') options()
  else if(e.key.toLowerCase()==='a'||(e.key==='Enter' && e.target===document.body)) play()
})

async function play(){
  if(window.orchidIntro?.active) return
  await window.orchidIntro?.play({muted:!!data.mute})
  tone(840)
  const [name,hint] = games[selected]
  show(name,hint,[['開始挑戰',challenge]])
}
function challenge(){
  const mode = selected
  let score=0, locked=false, target, round=0
  show(games[mode][0],games[mode][1],[],'game')
  panel.insertAdjacentHTML('beforeend','<strong></strong><div id="board">'+Array(9).fill('<button></button>').join('')+'</div>')
  const cells = [...$('#board').children], label = $('#panel strong')
  const random = n=>Math.floor(Math.random()*n)
  function point(n=1){
    score+=n
    label.textContent='得分　'+score
    if(n) tone(720+score*15)
  }
  function finish(){
    const record = best()
    record[mode] = Math.max(score,record[mode]||0)
    save()
    show('挑戰結束','得分　'+score+'　／　最高分　'+record[mode],[['再玩一次',challenge]])
  }
  function light(i){
    cells.forEach((cell,j)=>cell.className=i===j?'lit':'')
  }
  point(0)
  if(mode===1){
    const path=[]
    let step
    function demo(){
      locked=true
      path.push(random(9))
      step=0
      function flash(){
        if(step===path.length){
          locked=false;step=0;label.textContent='換你了！';return
        }
        light(path[step++]);tone(500)
        timer=setTimeout(()=>{light(-1);timer=setTimeout(flash,170)},420)
      }
      label.textContent='記住順序 · 第 '+path.length+' 關'
      timer=setTimeout(flash,550)
    }
    cells.forEach((c,i)=>c.onclick=()=>{
      if(locked)return
      if(i!==path[step++])return finish()
      point()
      light(i)
      clearTimeout(timer)
      timer=setTimeout(()=>light(-1),140)
      if(step===path.length){clearTimeout(timer);light(-1);demo()}
    })
    demo()
  } else if(mode===3){
    const deck = ['🍓','🥕','🌽','🍇','🍓','🥕','🌽','🍇']
    for(let i=7;i>0;i--){const j=random(i+1);[deck[i],deck[j]]=[deck[j],deck[i]]}
    cells[8].disabled=true
    cells[8].textContent='🐰'
    let first=null,turns=0
    cells.slice(0,8).forEach((cell,i)=>{
      cell.textContent='?'
      cell.onclick=()=>{
        if(locked||cell.textContent!=='?')return
        cell.textContent=deck[i]
        if(!first){first=cell;return}
        turns++
        if(cell.textContent===first.textContent){
          point(Math.max(1,12-turns));first=null
          if(cells.every(c=>c.textContent!=='?'))timer=setTimeout(finish,450)
        }else{
          locked=true
          timer=setTimeout(()=>{first.textContent=cell.textContent='?';first=null;locked=false},600)
        }
      }
    })
  } else {
    const food=['🍣','🍤','🍙','🍥','🥟','🍜','🥚','🍡','🍵']
    function next(){
      if(++round> (mode===2?16:10))return finish()
      locked=false
      target=(target===undefined?random(9):(target+1+random(8))%9)
      const offset=random(9)
      cells.forEach((c,i)=>{
        if(mode===5)c.textContent=food[(i+offset)%9]
        else if(mode===4)c.textContent=i===target?'⭐':'🪨'
        else c.textContent=i===target?(mode===2?'♫':'➜'):''
      })
      if(mode===5)label.textContent='訂單　'+cells[target].textContent+'　得分 '+score
      if(mode===0||mode===2)light(target)
      if(mode===2)tone(450)
      timer=setTimeout(next,[1100,0,750,0,1000,2500][mode])
    }
    cells.forEach((cell,i)=>cell.onclick=()=>{
      if(locked)return
      if(i===target)point()
      if(mode===2){locked=true;light(-1);cells[target].textContent=''}
      else{clearTimeout(timer);next()}
    })
    next()
  }
}
