import { Round, label, shuffle, winds, win } from "./engine.js";
import { tile } from "./tiles.js";
const $ = (s) => document.querySelector(s);
const icons = {
  sound: "M11 4L5 9H2V15H5L11 20Z M15 8Q19 12 15 16 M18 5Q25 12 18 19",
  mute: "M11 4L5 9H2V15H5L11 20Z M16 9L22 15M16 15L22 9",
  gear: "M10 2H14L15 5L17 6L20 5L22 9L20 11V13L22 15L20 19L17 18L15 19L14 22H10L9 19L7 18L4 19L2 15L4 13V11L2 9L4 5L7 6L9 5Z M15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12",
  full: "M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15",
  close: "M6 6L18 18M6 18L18 6",
  pen: "M3 21L4 16L17 3Q21 2 21 7L8 20Z M14 6L18 10",
  pin: "M12 22Q4 14 4 10A8 8 0 1 1 20 10Q20 14 12 22Z M15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10",
  cup: "M6 3H18V8Q18 15 12 15Q6 15 6 8Z M6 5H2Q2 12 7 12M18 5H22Q22 12 17 12M12 15V19M7 21H17M10 19H14",
  book: "M12 6Q8 3 2 5V20Q8 18 12 21Q16 18 22 20V5Q16 3 12 6V21",
  next: "M8 5L15 12L8 19",
  back: "M10 5L3 12L10 19M3 12H21",
};
function icon(el, id) {
  el.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    icons[id] +
    '"/></svg>';
}
document
  .querySelectorAll("[data-icon]")
  .forEach((e) => icon(e, e.dataset.icon));
let prefs = {
  name: "海風旅人",
  sound: true,
  hand: true,
  speed: 1,
  single: false,
  log: [],
};
try {
  Object.assign(prefs, JSON.parse(localStorage.mrgoung || "{}"));
} catch {}
function save() {
  try {
    localStorage.mrgoung = JSON.stringify(prefs);
  } catch {}
  $("#nick").textContent = prefs.name;
  $("#rank").textContent =
    prefs.log.filter((r) => r.won).length >= 5 ? "海風雀士" : "初心雀士";
  icon($("#sound"), prefs.sound ? "sound" : "mute");
}
save();
const modal = $("dialog"),
  content = $("article"),
  delay = (ms) => new Promise((r) => setTimeout(r, ms));
let audio,
  round,
  people,
  board,
  attempt = 0,
  select = -1,
  ready = false,
  matching = false;
function tone(hz = 720) {
  if (!prefs.sound || !window.AudioContext) return;
  audio ??= new AudioContext();
  if (audio.state === "suspended") audio.resume();
  for (let k of [1, 1.68]) {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      t = audio.currentTime;
    o.frequency.value = hz * k;
    g.gain.setValueAtTime(0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.11);
    o.connect(g).connect(audio.destination);
    o.start();
    o.stop(t + 0.12);
  }
}
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("button")) tone();
  },
  true,
);
$("#sound").onclick = () => {
  prefs.sound = !prefs.sound;
  save();
  if (prefs.sound) tone();
};
$("#full").hidden = !document.fullscreenEnabled;
$("#full").onclick = () =>
  document.fullscreenElement
    ? document.exitFullscreen()
    : document.documentElement.requestFullscreen();
for (let i = 0; i < 13; i++) {
  let b = document.createElement("b");
  b.style.cssText =
    "left:" +
    Math.random() * 140 +
    "%;animation-duration:" +
    (8 + Math.random() * 10) +
    "s;animation-delay:-" +
    Math.random() * 15 +
    "s";
  $("#petals").append(b);
}
function show(title, html, closable = true) {
  content.innerHTML = "<h2>" + title + "</h2>" + html;
  $("#close").hidden = !closable;
  if (!modal.open) modal.showModal();
}
function close() {
  if (matching) {
    attempt++;
    matching = false;
  }
  modal.close();
}
$("#close").onclick = close;
modal.oncancel = (e) => {
  e.preventDefault();
  if (!$("#close").hidden) close();
};
function button(text, fn, primary = false, container = content) {
  const b = document.createElement("button");
  b.textContent = text;
  b.onclick = fn;
  if (primary) b.className = "primary";
  container.append(b);
  return b;
}
$("#profile").onclick = () => {
  show(
    "雀士名片",
    '<label>暱稱<input maxlength="8" autocomplete="off"></label><p>累積胡牌 5 次可獲得「海風雀士」稱號</p>',
  );
  $("input").value = prefs.name;
  button(
    "儲存",
    () => {
      prefs.name = $("input").value.trim() || "海風旅人";
      save();
      close();
    },
    true,
  );
};
$("#history").onclick = () => {
  let log = prefs.log,
    wins = log.filter((r) => r.won).length;
  show(
    "對局紀錄",
    "<p>最近 " +
      log.length +
      " 局　勝 " +
      wins +
      " 局　勝率 " +
      (log.length ? Math.round((100 * wins) / log.length) : 0) +
      "%</p>" +
      (log.length
        ? log
            .map(
              (r) =>
                '<div class="row"><small>' +
                r.date +
                "</small><b>" +
                r.text +
                "</b><span>" +
                r.score +
                " 點</span></div>",
            )
            .join("")
        : "<p>尚無紀錄，完成第一局後就會顯示在這裡。</p>"),
  );
};
function help() {
  show(
    "玩法說明",
    "<section><b>台灣十六張 ・ 單局制</b><p>你坐東家當莊，起手 17 張。點牌選取，再點同一張打出。依東南西北逆時針輪流摸打，花牌自動補牌。湊齊五組順子、刻子或槓子，加上一對眼即可胡牌。</p><b>吃、碰、槓</b><p>只能吃上家的牌，任何一家都可碰、槓或胡。優先順序為胡、碰槓、吃，同級由出牌者下家起算，僅一人胡牌。槓後補牌，留底 16 張，每槓多留一張。</p><b>本桌簡易計點</b><p>底 1 點。莊家胡或放槍、自摸、門清、每張正花、三元刻、圈風刻與門風刻各加 1 點。東風圈，雙東可疊加。自摸三家各付，放槍一家付。未列牌型、搶槓及連莊不計。</p><p>本機模擬配對，三位對手均為電腦。紀錄僅存此瀏覽器最近 50 局。</p></section>",
  );
  button("知道了", close, true);
}
$("#help").onclick = help;
function settings() {
  show("遊戲設定", "");
  for (let [k, name] of [
    ["sound", "遊戲音效"],
    ["hand", "3D 手部動畫"],
    ["single", "單點出牌"],
    ["speed", "對局速度"],
  ]) {
    button(
      name +
        "　" +
        (k === "speed" ? prefs.speed + "×" : prefs[k] ? "開啟" : "關閉"),
      () => {
        prefs[k] =
          k === "speed" ? { 1: 1.5, 1.5: 2, 2: 1 }[prefs.speed] : !prefs[k];
        save();
        settings();
      },
    );
  }
  button("玩法說明", help);
  button("完成", close, true);
}
$("#settings").onclick = settings;
function avatar(n) {
  return (
    '<span class="avatar" style="background-position:' +
    (n % 3) * 50 +
    "% " +
    Math.floor(n / 3) * 50 +
    '%"></span>'
  );
}
function lobby() {
  attempt++;
  matching = false;
  ready = false;
  modal.close();
  $("#game").hidden = true;
  $("#lobby").hidden = false;
  round = null;
}
$("#exit").onclick = () => {
  show("離開牌局？", "<p>這局進度將不會保留，也不列入戰績。</p>");
  button("繼續對局", close, true);
  button("返回大廳", lobby);
};
async function match() {
  const id = ++attempt;
  matching = true;
  show("匹配中", '<p>正在安排三位電腦對手…</p><div class="chairs"></div>');
  button("取消匹配", () => {
    close();
    lobby();
  });
  try {
    let [names, lib] = await Promise.all([
      fetch("./names.json").then((r) => r.json()),
      import("./board.js?v=paws4"),
      document.fonts.load("32px brush"),
    ]);
    if (id !== attempt) return;
    board = lib;
    const pics = shuffle([1, 2, 3, 4, 5, 6, 7, 8]);
    people = [
      prefs.name,
      ...shuffle(names.filter((s) => s !== prefs.name)).slice(0, 3),
    ].map((name, i) => ({ name, pic: i ? pics.pop() : 0 }));
    for (let n = 0; n <= 3; n++) {
      if (id !== attempt) return;
      $(".chairs").innerHTML = people
        .map(
          (p, i) =>
            '<div class="' +
            (i > n ? "searching" : "") +
            '">' +
            avatar(i > n ? 0 : p.pic) +
            "<span></span></div>",
        )
        .join("");
      document
        .querySelectorAll(".chairs div>span:last-child")
        .forEach(
          (el, i) => (el.textContent = i > n ? "搜尋中" : people[i].name),
        );
      if (n) tone(520 + n * 120);
      if (n === 3) $("article h2").textContent = "匹配完成";
      await delay(420 + Math.random() * 280);
    }
    if (id !== attempt) return;
    matching = false;
    modal.close();
    $("#lobby").hidden = true;
    $("#game").hidden = false;
    round = new Round();
    $("#call").textContent = "";
    loop(id);
  } catch (e) {
    console.error(e);
    lobby();
    show("無法開桌", "<p>請重新整理頁面再試一次。</p>");
  }
}
$("#match").onclick = match;
function seats() {
  $("#seats").innerHTML = people
    .map(
      ({ pic }, i) =>
        '<div class="seat s' +
        i +
        (round.turn === i ? " active" : "") +
        '">' +
        avatar(pic) +
        "<b></b><small></small></div>",
    )
    .join("");
  people.forEach(({ name }, i) => {
    $(".s" + i + " b").textContent = winds[i] + " ・ " + name;
    $(".s" + i + " small").textContent =
      (i ? "電腦" : "莊家") + "　花 " + round.players[i].flowers.length;
  });
  $("#center").innerHTML =
    "<span>東風局</span><b>餘 " +
    round.left +
    "</b>" +
    Array.from(
      winds,
      (w, i) =>
        '<i class="' +
        (round.turn === i ? "turn" : "") +
        '" style="--angle:' +
        -90 * i +
        'deg">' +
        w +
        "</i>",
    ).join("");
}
$("#center").onclick = () => {
  show("牌桌明細", '<section class="overview"></section>');
  for (let [i, p] of round.players.entries()) {
    let section = document.createElement("section");
    let head = document.createElement("b");
    head.textContent =
      winds[i] +
      "家 ・ " +
      people[i].name +
      "　花牌 " +
      (p.flowers.map(label).join("") || "無");
    section.append(head);
    for (let [name, tiles] of [
      ["副露", p.open.flatMap((m) => m.tiles)],
      ["牌河", p.river],
    ]) {
      let d = document.createElement("div");
      d.textContent = name + "　" + (tiles.length ? "" : "—");
      for (let t of tiles) d.append(tile(t));
      section.append(d);
    }
    $(".overview").append(section);
  }
  button("回到牌桌", close, true);
};
function rack() {
  const p = round.players[0];
  $("#rack").replaceChildren();
  p.h.forEach((t, i) => {
    let b = button("", () => pick(i), false, $("#rack"));
    b.append(tile(t));
    if (round.turn === 0 && round.drawn && i === p.h.length - 1)
      b.className = "drawn";
  });
}
function pick(i) {
  if (!ready) return;
  if (prefs.single || select === i) {
    ready = false;
    discard(attempt, i);
    return;
  }
  select = i;
  Array.from($("#rack").children).forEach((b, k) =>
    b.classList.toggle("selected", k === i),
  );
  const h = round.p.h.filter((_, k) => k !== i);
  let waits = Array.from({ length: 34 }, (_, k) => k).filter(
    (t) => h.filter((v) => v === t).length < 4 && win([...h, t]),
  );
  $("#status").textContent =
    "再點一次打出 " +
    label(round.p.h[i]) +
    (waits.length ? " ・ 聽 " + waits.map(label).join(" ") : "");
}
const actions = $("#actions");
function action(a, fn) {
  const b = button(a.type, fn, true, actions);
  if (a.type === "吃" || a.type.includes("槓"))
    for (let t of new Set(a.tiles)) b.append(tile(t));
}
async function announce(a, id) {
  if (!a || round.phase === "end") return;
  $("#call").textContent = a.type;
  tone(950);
  await delay(630 / prefs.speed);
  if (id === attempt) $("#call").textContent = "";
}
async function paused(id) {
  while (id === attempt && modal.open) await delay(100);
  return id !== attempt;
}
async function discard(id, i) {
  actions.replaceChildren();
  ready = false;
  round.discard(i);
  rack();
  $("#status").textContent =
    people[round.turn].name + " 打出 " + label(round.last.t);
  await board.place(round, prefs.speed, prefs.hand, people[round.turn].pic);
  if (await paused(id)) return;
  tone(360);
  const opts = round.choices();
  if (opts.length) {
    for (let a of opts) action(a, () => resolve(id, a));
    button("過", () => resolve(id), false, actions);
  } else {
    await delay(270 / prefs.speed);
    if (!(await paused(id))) resolve(id);
  }
}
async function resolve(id, a) {
  actions.replaceChildren();
  const call = round.resolve(a);
  await announce(call, id);
  if (id === attempt) loop(id);
}
async function own(id, a) {
  ready = false;
  actions.replaceChildren();
  round.act(a);
  await announce(a, id);
  if (id === attempt) loop(id);
}
async function loop(id) {
  select = -1;
  ready = false;
  actions.replaceChildren();
  seats();
  rack();
  board.board(round);
  if (round.phase === "end") {
    finish();
    return;
  }
  const moves = round.own();
  if (!round.turn) {
    ready = true;
    $("#status").textContent =
      moves[0]?.type === "自摸"
        ? "可以自摸！"
        : prefs.single
          ? "輪到你了 ・ 點牌打出"
          : "輪到你了 ・ 點兩次出牌";
    for (let a of moves) action(a, () => own(id, a));
    return;
  }
  $("#status").textContent = people[round.turn].name + " 思考中…";
  await delay(((550 + Math.random() * 1100) * round.p.tempo) / prefs.speed);
  if (await paused(id)) return;
  if (moves.length) own(id, moves[0]);
  else discard(id, round.botIndex());
}
function finish() {
  let { i, type, from, items, points } = round.result;
  let won = i === 0,
    score = won
      ? points
      : from === 0
        ? -points
        : type === "自摸"
          ? -points / 3
          : 0;
  let title = won
    ? type === "自摸"
      ? "自摸"
      : "胡牌"
    : from === 0
      ? "放槍"
      : i === undefined
        ? "流局"
        : winds[i] + "家" + type;
  prefs.log.unshift({
    won,
    text: title,
    score,
    date: new Date().toLocaleDateString("zh-TW"),
  });
  prefs.log.length = Math.min(50, prefs.log.length);
  save();
  show(
    title,
    '<p id="summary"></p><div class="result"></div><p>' +
      (items?.join(" ・ ") || "剩餘底牌，本局無人胡牌") +
      "</p><h2>本局 " +
      (score > 0 ? "+" : "") +
      score +
      " 點</h2>",
    false,
  );
  if (items) {
    $("#summary").textContent =
      people[i].name +
      (type === "自摸" ? " 自摸" : " 胡牌 ・ " + people[from].name + " 放槍");
    for (let t of [...round.p.open.flatMap((m) => m.tiles), ...round.p.h])
      $(".result").append(tile(t));
  }
  button(
    "再匹配一局",
    () => {
      lobby();
      match();
    },
    true,
  );
  button("返回大廳", lobby);
}
if ("serviceWorker" in navigator)
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => {});
