const factions = [
  { id: "north", name: "北城聯盟", school: "臺北市立大學", short: "北", color: "#6ee4ff", description: "用速度封鎖北線", home: "taipei" },
  { id: "central", name: "中原同盟", school: "國立中興大學", short: "中", color: "#ffb85c", description: "穩住山線，再向外推進", home: "taichung" },
  { id: "south", name: "南境前線", school: "國立成功大學", short: "南", color: "#ff6f91", description: "從港都一路反攻北上", home: "tainan" },
  { id: "east", name: "東岸守望", school: "國立東華大學", short: "東", color: "#bd92ff", description: "守住山海之間的要塞", home: "hualien" }
];

const nodeSeed = [
  { id: "keelung", name: "基隆港", short: "KEELUNG", x: 550, y: 144, owner: "north", hp: 100, type: "海線要塞", defenders: 12, icon: "⌁" },
  { id: "taipei", name: "臺北城", short: "TAIPEI", x: 506, y: 178, owner: "north", hp: 100, type: "主城", defenders: 28, icon: "◆", capital: true },
  { id: "taoyuan", name: "桃園站", short: "TAOYUAN", x: 450, y: 222, owner: "north", hp: 76, type: "交通樞紐", defenders: 9, icon: "◇" },
  { id: "yilan", name: "宜蘭線", short: "YILAN", x: 563, y: 264, owner: "east", hp: 90, type: "山海通道", defenders: 10, icon: "⌁" },
  { id: "hsinchu", name: "新竹科城", short: "HSINCHU", x: 403, y: 286, owner: "central", hp: 72, type: "科技據點", defenders: 11, icon: "▦" },
  { id: "miaoli", name: "苗栗山口", short: "MIAOLI", x: 388, y: 345, owner: "central", hp: 58, type: "山線據點", defenders: 7, icon: "△" },
  { id: "taichung", name: "臺中城", short: "TAICHUNG", x: 395, y: 414, owner: "central", hp: 100, type: "主城", defenders: 19, icon: "◆", capital: true },
  { id: "nantou", name: "南投關", short: "NANTOU", x: 478, y: 439, owner: "central", hp: 82, type: "山脈關卡", defenders: 13, icon: "△" },
  { id: "changhua", name: "彰化原", short: "CHANGHUA", x: 343, y: 462, owner: "south", hp: 66, type: "平原前線", defenders: 8, icon: "◇" },
  { id: "yunlin", name: "雲林線", short: "YUNLIN", x: 353, y: 525, owner: "south", hp: 63, type: "農業補給", defenders: 7, icon: "⌁" },
  { id: "chiayi", name: "嘉義門", short: "CHIAYI", x: 364, y: 588, owner: "south", hp: 76, type: "南北門戶", defenders: 10, icon: "◇" },
  { id: "tainan", name: "臺南府", short: "TAINAN", x: 369, y: 653, owner: "south", hp: 100, type: "主城", defenders: 22, icon: "◆", capital: true },
  { id: "kaohsiung", name: "高雄港", short: "KAOHSIUNG", x: 403, y: 735, owner: "south", hp: 88, type: "海港要塞", defenders: 16, icon: "⌁" },
  { id: "pingtung", name: "屏東線", short: "PINGTUNG", x: 438, y: 825, owner: "south", hp: 61, type: "邊境據點", defenders: 7, icon: "◇" },
  { id: "hualien", name: "花蓮谷", short: "HUALIEN", x: 572, y: 475, owner: "east", hp: 100, type: "主城", defenders: 18, icon: "◆", capital: true },
  { id: "taitung", name: "臺東灣", short: "TAITUNG", x: 544, y: 690, owner: "east", hp: 67, type: "海岸據點", defenders: 9, icon: "⌁" },
  { id: "penghu", name: "澎湖島", short: "PENGHU", x: 215, y: 583, owner: "neutral", hp: 45, type: "中立據點", defenders: 4, icon: "✦" }
];

const edges = [
  ["keelung", "taipei"], ["taipei", "taoyuan"], ["taipei", "yilan"], ["taoyuan", "hsinchu"], ["taoyuan", "miaoli"],
  ["yilan", "hualien"], ["hsinchu", "miaoli"], ["miaoli", "taichung"], ["miaoli", "nantou"], ["taichung", "nantou"],
  ["taichung", "changhua"], ["changhua", "yunlin"], ["nantou", "yunlin"], ["yunlin", "chiayi"], ["chiayi", "tainan"],
  ["tainan", "kaohsiung"], ["kaohsiung", "pingtung"], ["hualien", "nantou"], ["hualien", "taitung"], ["taitung", "pingtung"],
  ["penghu", "chiayi"]
];

const state = {
  factionId: localStorage.getItem("schoolwar-faction") || null,
  commander: localStorage.getItem("schoolwar-commander") || "未命名",
  energy: 78,
  renown: 1240,
  captures: 0,
  damage: 0,
  selectedId: null,
  zoom: 1,
  feed: [],
  nodes: nodeSeed.map(node => ({ ...node })),
  feedCounter: 0
};

const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const factionById = id => factions.find(faction => faction.id === id);
const nodeById = id => state.nodes.find(node => node.id === id);
const playerFaction = () => factionById(state.factionId);
const colorFor = id => factionById(id)?.color || "#ffb85c";
const formatNumber = value => Math.round(value).toLocaleString("en-US");

function edgeNodes(edge) { return [nodeById(edge[0]), nodeById(edge[1])]; }
function neighborsOf(id) {
  return edges.filter(edge => edge.includes(id)).map(edge => edge[0] === id ? edge[1] : edge[0]).map(nodeById);
}
function isConnectedToPlayer(node) {
  if (!state.factionId || node.owner === state.factionId) return false;
  return neighborsOf(node.id).some(neighbor => neighbor.owner === state.factionId);
}
function timeLabel() { return new Date().toLocaleTimeString("zh-TW", { hour: "2-digit", minute: "2-digit" }); }

function renderFactionChoices() {
  $("#factionGrid").innerHTML = factions.map(faction => `
    <button class="faction-choice" data-faction="${faction.id}" style="--faction:${faction.color}">
      <span class="choice-mark">${faction.short}</span>
      <strong>${faction.name}</strong>
      <small>${faction.school}<br>${faction.description}</small>
      <em>加入戰局 →</em>
    </button>`).join("");
  $$(".faction-choice").forEach(button => button.addEventListener("click", () => chooseFaction(button.dataset.faction)));
}

function chooseFaction(id) {
  state.factionId = id;
  localStorage.setItem("schoolwar-faction", id);
  const faction = playerFaction();
  document.documentElement.style.setProperty("--player-color", faction.color);
  $("#schoolModal").classList.add("hidden");
  updatePlayerCard();
  renderMap();
  addFeed("system", `${faction.name} 已加入戰局，主城位於${nodeById(faction.home).name}`, "現在");
  selectNode(faction.home);
  toast(`歡迎加入${faction.name}，先守住你的主城`);
}

function updatePlayerCard() {
  const faction = playerFaction();
  if (!faction) return;
  $("#factionEmblem").textContent = faction.short;
  $("#factionEmblem").style.color = faction.color;
  $("#factionEmblem").style.borderColor = faction.color;
  $("#factionEmblem").style.background = `${faction.color}18`;
  $("#playerSchool").textContent = faction.school;
  $("#playerFaction").textContent = faction.name;
  $("#playerFaction").style.color = faction.color;
  $("#commanderName").textContent = state.commander;
  $("#rankValue").textContent = `#${String(getFactionRank()).padStart(2, "0")}`;
}

function getFactionRank() {
  const scores = factions.map(faction => ({ id: faction.id, score: state.nodes.filter(node => node.owner === faction.id).length })).sort((a, b) => b.score - a.score);
  return Math.max(1, scores.findIndex(item => item.id === state.factionId) + 1);
}

function renderMap() {
  const roadLayer = $("#roadLayer");
  const territoryLayer = $("#territoryLayer");
  const nodeLayer = $("#nodeLayer");
  roadLayer.innerHTML = edges.map(([a, b]) => {
    const from = nodeById(a); const to = nodeById(b);
    const fromPlayer = from.owner === state.factionId; const toPlayer = to.owner === state.factionId;
    const canAttack = (fromPlayer && to.owner !== state.factionId) || (toPlayer && from.owner !== state.factionId);
    const bothPlayer = fromPlayer && toPlayer;
    const classes = ["road", bothPlayer ? "player-road" : "", canAttack ? "attack-road" : ""].filter(Boolean).join(" ");
    return `<line class="${classes}" x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" />`;
  }).join("");

  territoryLayer.innerHTML = state.nodes.map(node => {
    const color = colorFor(node.owner);
    const radius = node.capital ? 29 : 22;
    return `<circle class="territory-shape ${node.owner === state.factionId ? "player-territory" : ""}" cx="${node.x}" cy="${node.y}" r="${radius}" fill="${color}" style="color:${color}" />`;
  }).join("");

  nodeLayer.innerHTML = state.nodes.map(node => {
    const isPlayer = node.owner === state.factionId;
    const isNeutral = node.owner === "neutral";
    const connected = isConnectedToPlayer(node);
    const selected = node.id === state.selectedId;
    const color = colorFor(node.owner);
    const classes = ["node", isPlayer ? "player" : isNeutral ? "neutral" : "enemy", node.capital ? "capital" : "", connected ? "connected" : "", !isPlayer && !connected ? "locked" : "", selected ? "selected" : ""].filter(Boolean).join(" ");
    const nodeTitle = `${node.name}｜${ownerName(node.owner)}｜${node.hp}/${node.maxHp || 100}`;
    return `<g class="${classes}" data-node="${node.id}" tabindex="0" aria-label="${nodeTitle}">
      <circle class="node-pulse" cx="${node.x}" cy="${node.y}" r="${radiusFor(node) + 7}" />
      <circle class="node-halo" cx="${node.x}" cy="${node.y}" r="${radiusFor(node) + 8}" />
      <circle class="node-dot" cx="${node.x}" cy="${node.y}" r="${radiusFor(node)}" />
      <circle class="node-core" cx="${node.x}" cy="${node.y}" r="${Math.max(5, radiusFor(node) - 9)}" />
      <text class="node-icon" x="${node.x}" y="${node.y + 1}">${node.icon}</text>
      <text class="node-label" x="${node.x}" y="${node.y + radiusFor(node) + 21}">${node.name}</text>
      <text class="node-sub" x="${node.x}" y="${node.y + radiusFor(node) + 34}">${node.short}</text>
    </g>`;
  }).join("");

  $$(".node").forEach(nodeElement => {
    nodeElement.addEventListener("click", () => selectNode(nodeElement.dataset.node));
    nodeElement.addEventListener("keydown", event => { if (event.key === "Enter" || event.key === " ") selectNode(nodeElement.dataset.node); });
  });
  updateTerritoryProgress();
}

function radiusFor(node) { return node.capital ? 17 : 12; }
function ownerName(owner) { return owner === "neutral" ? "中立勢力" : factionById(owner)?.name || "未知勢力"; }

function selectNode(id) {
  state.selectedId = id;
  const node = nodeById(id);
  if (!node) return;
  renderMap();
  updateTargetCard(node);
  $("#mapTip").textContent = `${node.name}｜${ownerName(node.owner)}`;
}

function updateTargetCard(node) {
  $("#targetCard").classList.toggle("is-empty", !node);
  $("#emptyTarget").hidden = Boolean(node);
  $("#selectedTarget").hidden = !node;
  if (!node) return;
  const isPlayer = node.owner === state.factionId;
  const connected = isConnectedToPlayer(node);
  const attackable = !isPlayer && connected && state.energy >= 8;
  const ownerColor = colorFor(node.owner);
  $("#targetName").textContent = node.name;
  $("#targetOwner").textContent = ownerName(node.owner);
  $("#targetOwnerDot").style.background = ownerColor;
  $("#targetOwnerDot").style.color = ownerColor;
  $("#targetType").textContent = node.type;
  $("#targetHpValue").textContent = `${node.hp} / 100`;
  $("#targetHpBar").style.width = `${node.hp}%`;
  $("#targetHpBar").style.background = isPlayer ? "linear-gradient(90deg, var(--cyan), #b9f2ff)" : node.hp < 35 ? "linear-gradient(90deg, var(--orange), #fff0a2)" : "linear-gradient(90deg, var(--pink), #ffb1a0)";
  $("#targetDefenders").textContent = `守軍 ${node.defenders}`;
  $("#targetConnection").textContent = isPlayer ? "◉ 我方已控制" : connected ? "◉ 已連接我方領地" : "⊘ 尚未連接前線";
  $("#targetConnection").style.color = isPlayer ? "var(--cyan)" : connected ? "var(--orange)" : "var(--dim)";
  const status = $("#targetStatus");
  status.className = "target-status";
  if (isPlayer) { status.textContent = "我方控制"; }
  else if (!connected) { status.textContent = "距離過遠"; status.classList.add("locked"); }
  else if (state.energy < 8) { status.textContent = "行動力不足"; status.classList.add("enemy-status"); }
  else { status.textContent = "可進攻"; status.classList.add("enemy-status"); }
  const attackButton = $("#attackButton");
  attackButton.disabled = isPlayer || !connected || state.energy < 8;
  $("#supportButton").disabled = !isPlayer || state.energy < 4;
  $("#actionHint").textContent = isPlayer ? "我方據點可消耗 4 行動力進行修復" : !connected ? "先佔領相鄰據點，才能延伸攻擊範圍" : state.energy < 8 ? "行動力不足，等待恢復後再攻擊" : "連點攻擊，耐久歸零即可插旗";
}

function updateStats() {
  $("#energyValue").textContent = Math.floor(state.energy);
  $("#renownValue").textContent = formatNumber(state.renown);
  $("#missionCount").textContent = `${Math.min(state.captures, 3)} / 3`;
  $("#missionProgress").textContent = Math.min(state.captures, 3);
  $("#missionCheck1").classList.toggle("pending", state.captures < 3);
  $("#missionCheck1").textContent = state.captures >= 3 ? "✓" : "×";
  const capital = state.nodes.find(node => node.owner === state.factionId && node.capital);
  const capitalHealth = capital ? capital.hp : 0;
  $("#capitalHealth").textContent = `${capitalHealth}%`;
  $("#missionCheck2").classList.toggle("pending", capitalHealth < 50);
  $("#missionCheck2").textContent = capitalHealth >= 50 ? "✓" : "×";
}

function updateTerritoryProgress() {
  const total = state.nodes.length;
  const owned = state.nodes.filter(node => node.owner === state.factionId).length;
  const percent = Math.round(owned / total * 100);
  $("#territoryPercent").textContent = `${percent}%`;
  $("#territoryBar").style.width = `${percent}%`;
  updateStats();
}

function attackSelected() {
  const node = nodeById(state.selectedId);
  if (!node || node.owner === state.factionId || !isConnectedToPlayer(node) || state.energy < 8) return;
  state.energy -= 8;
  const damage = 17 + Math.floor(Math.random() * 12);
  node.hp = Math.max(0, node.hp - damage);
  state.damage += damage;
  state.renown += damage * 2;
  if (node.hp === 0) {
    const oldOwner = node.owner;
    node.owner = state.factionId;
    node.hp = 100;
    node.defenders = Math.max(4, Math.round(node.defenders * .7));
    state.captures += 1;
    state.renown += 180;
    addFeed("capture", `${factionById(state.factionId).name} 插旗佔領 ${node.name}`, "剛剛", state.factionId);
    toast(`成功佔領 ${node.name} ！+180 聲望`);
    if (oldOwner !== "neutral") {
      addFeed("battle", `${node.name} 從 ${ownerName(oldOwner)} 手中易主`, "剛剛", oldOwner);
    }
  } else {
    node.defenders = Math.max(1, node.defenders - 1);
    addFeed("hit", `對 ${node.name} 造成 ${damage} 點傷害`, "剛剛", state.factionId);
  }
  renderMap();
  updateTargetCard(nodeById(state.selectedId));
  updateStats();
}

function supportSelected() {
  const node = nodeById(state.selectedId);
  if (!node || node.owner !== state.factionId || state.energy < 4) return;
  state.energy -= 4;
  const healed = Math.min(100 - node.hp, 18);
  node.hp += healed;
  state.renown += healed;
  addFeed("support", `補給 ${node.name}，修復 ${healed} 點耐久`, "剛剛", state.factionId);
  toast(`${node.name} 已獲得補給`);
  renderMap();
  updateTargetCard(node);
  updateStats();
}

function simulateWorld() {
  if (!state.factionId) return;
  const activeEnemies = state.nodes.filter(node => node.owner !== state.factionId);
  const enemyNode = activeEnemies[Math.floor(Math.random() * activeEnemies.length)];
  if (!enemyNode) return;
  const neighbors = neighborsOf(enemyNode.id).filter(node => node.owner === state.factionId && !node.capital);
  if (!neighbors.length) return;
  const target = neighbors[Math.floor(Math.random() * neighbors.length)];
  const damage = 5 + Math.floor(Math.random() * 7);
  target.hp = Math.max(1, target.hp - damage);
  addFeed("enemy", `${ownerName(enemyNode.owner)} 正在進攻 ${target.name}`, "剛剛", enemyNode.owner);
  if (state.selectedId === target.id) toast(`${target.name} 遭到襲擊 -${damage} 耐久`);
  renderMap();
  if (state.selectedId) updateTargetCard(nodeById(state.selectedId));
  updateStats();
}

function addFeed(type, message, time = timeLabel(), factionId = null) {
  state.feed.unshift({ type, message, time, factionId, id: ++state.feedCounter });
  state.feed = state.feed.slice(0, 5);
  $("#feedList").innerHTML = state.feed.map(item => {
    const faction = factionById(item.factionId) || { short: "✦", color: "#6ee4ff", name: "系統" };
    const icon = item.type === "capture" ? "旗" : item.type === "support" ? "補" : item.type === "enemy" ? "戰" : item.type === "system" ? "訊" : faction.short;
    return `<div class="feed-item"><span class="feed-avatar" style="color:${faction.color}">${icon}</span><div class="feed-copy"><b>${faction.name}</b> ${item.message}</div><span class="feed-time">${item.time}</span></div>`;
  }).join("");
}

function renderLeaderboard() {
  const rows = factions.map(faction => {
    const owned = state.nodes.filter(node => node.owner === faction.id).length;
    const estimated = faction.id === state.factionId ? state.renown : 1120 + owned * 83 + Math.round(Math.random() * 50);
    return { faction, owned, score: estimated };
  }).sort((a, b) => b.owned - a.owned || b.score - a.score);
  $("#leaderboardList").innerHTML = rows.map((row, index) => `
    <div class="leader-row">
      <span class="leader-rank">0${index + 1}</span>
      <div class="leader-identity"><span class="leader-emblem" style="color:${row.faction.color}">${row.faction.short}</span><div><b>${row.faction.name}${row.faction.id === state.factionId ? " · 你" : ""}</b><small>${row.faction.school}</small></div></div>
      <span class="leader-count">${row.owned} 點</span><span class="leader-score">${formatNumber(row.score)} REP</span>
    </div>`).join("");
}

function toast(message) {
  const element = $("#toast");
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => element.classList.remove("show"), 2400);
}

function setupModals() {
  $("#leaderboardButton").addEventListener("click", () => { renderLeaderboard(); $("#leaderboardModal").classList.remove("hidden"); });
  $("#mobileRank").addEventListener("click", () => { renderLeaderboard(); $("#leaderboardModal").classList.remove("hidden"); });
  [$("#leaderboardClose"), $("#leaderboardBack")].forEach(button => button.addEventListener("click", () => $("#leaderboardModal").classList.add("hidden")));
  $("#mobileHelp").addEventListener("click", () => $("#helpModal").classList.remove("hidden"));
  [$("#helpClose"), $("#helpBack")].forEach(button => button.addEventListener("click", () => $("#helpModal").classList.add("hidden")));
  $("#mobileMission").addEventListener("click", () => { $("#missionCard")?.scrollIntoView({ behavior: "smooth" }); toast("任務面板位於右側指揮中心"); });
  $("#clearFeed").addEventListener("click", () => { state.feed = []; $("#feedList").innerHTML = `<div class="feed-copy" style="padding:20px 0;text-align:center;color:var(--dim)">戰報已清除</div>`; });
  $("#renameButton").addEventListener("click", () => { const name = prompt("輸入你的指揮官名稱（8 字內）", state.commander); if (name && name.trim()) { state.commander = name.trim().slice(0, 8); localStorage.setItem("schoolwar-commander", state.commander); updatePlayerCard(); toast(`指揮官名稱已更新為 ${state.commander}`); } });
}

function setupControls() {
  $("#attackButton").addEventListener("click", attackSelected);
  $("#supportButton").addEventListener("click", supportSelected);
  $("#zoomIn").addEventListener("click", () => changeZoom(.08));
  $("#zoomOut").addEventListener("click", () => changeZoom(-.08));
  $("#zoomReset").addEventListener("click", () => { state.zoom = 1; $("#territoryMap").style.transform = "scale(1)"; });
  document.addEventListener("keydown", event => { if (event.code === "Space" && !["INPUT", "TEXTAREA"].includes(document.activeElement.tagName)) { event.preventDefault(); attackSelected(); } });
}

function changeZoom(delta) {
  state.zoom = Math.min(1.18, Math.max(.9, state.zoom + delta));
  $("#territoryMap").style.transform = `scale(${state.zoom})`;
}

function startLoops() {
  setInterval(() => {
    if (!state.factionId) return;
    state.energy = Math.min(100, state.energy + 2);
    updateStats();
    if (state.selectedId) updateTargetCard(nodeById(state.selectedId));
  }, 3500);
  setInterval(simulateWorld, 7800);
  setInterval(() => {
    const online = 2400 + Math.floor(Math.random() * 170);
    $("#onlineValue").textContent = online.toLocaleString("en-US");
  }, 6200);
}

function initialize() {
  renderFactionChoices();
  renderMap();
  setupModals();
  setupControls();
  startLoops();
  if (state.factionId && factionById(state.factionId)) {
    chooseFaction(state.factionId);
  } else {
    $("#schoolModal").classList.remove("hidden");
    addFeed("system", "選擇一個學校勢力，開始你的第一場戰役", "現在");
  }
}

document.addEventListener("DOMContentLoaded", initialize);
