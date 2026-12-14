export const winds = "東南西北";
export function label(t) {
  return t < 27
    ? "一二三四五六七八九"[t % 9] + "萬筒條"[Math.floor(t / 9)]
    : "東南西北中發白春夏秋冬梅蘭竹菊"[t - 27];
}
export function shuffle(deck) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}
const sort = (a) => a.sort((a, b) => a - b);
const counts = (h) => {
  let c = Array(34).fill(0);
  for (let t of h) c[t]++;
  return c;
};
function groups(c) {
  const i = c.findIndex((n) => n > 0);
  if (i < 0) return true;
  if (c[i] >= 3) {
    c[i] -= 3;
    if (groups(c)) return true;
    c[i] += 3;
  }
  if (i < 27 && i % 9 < 7 && c[i + 1] && c[i + 2]) {
    c[i]--;
    c[i + 1]--;
    c[i + 2]--;
    if (groups(c)) return true;
    c[i]++;
    c[i + 1]++;
    c[i + 2]++;
  }
  return false;
}
export function win(h) {
  if (h.length % 3 !== 2) return false;
  const c = counts(h);
  return c.some((n, i) => {
    if (n < 2) return false;
    const a = c.slice();
    a[i] -= 2;
    return groups(a);
  });
}
export function options(h, t, next) {
  let a = [],
    n = h.filter((x) => x === t).length;
  if (win([...h, t])) a.push({ type: "胡", tiles: [t] });
  if (n >= 3) a.push({ type: "槓", tiles: [t, t, t] });
  if (n >= 2) a.push({ type: "碰", tiles: [t, t] });
  if (next && t < 27)
    for (let i = t - 2; i <= t; i++) {
      if (i < 0 || i % 9 > 6) continue;
      let tiles = [i, i + 1, i + 2].filter((v) => v !== t);
      if (tiles.every((v) => h.includes(v))) a.push({ type: "吃", tiles });
    }
  return a;
}
function remove(h, t) {
  const i = h.indexOf(t);
  if (i < 0) throw Error("missing tile");
  h.splice(i, 1);
}
export class Round {
  constructor() {
    this.wall = shuffle(
      Array.from({ length: 144 }, (_, i) => (i < 136 ? i >> 2 : i - 102)),
    );
    this.players = Array.from({ length: 4 }, () => ({
      h: [],
      flowers: [],
      open: [],
      river: [],
      aggression: 0.32 + Math.random() * 0.6,
      tempo: 0.65 + Math.random() * 0.75,
    }));
    this.kongs = 0;
    for (let p of this.players) {
      for (let i = 0; i < 16; i++) this.pick(p);
      sort(p.h);
    }
    this.draw(0);
  }
  get left() {
    return Math.max(0, this.wall.length - 16 - this.kongs);
  }
  get p() {
    return this.players[this.turn];
  }
  pick(p, back = false) {
    while (this.left > 0) {
      const t = back ? this.wall.pop() : this.wall.shift();
      if (t < 34) {
        p.h.push(t);
        return true;
      }
      p.flowers.push(t);
      back = true;
    }
    return false;
  }
  draw(i, back = false) {
    this.turn = i;
    if (!this.pick(this.p, back)) {
      this.phase = "end";
      this.result = { type: "流局" };
      return;
    }
    this.phase = "play";
    this.drawn = true;
  }
  own() {
    const { h, open } = this.p,
      a = [];
    if (win(h)) a.push({ type: "自摸", tiles: [] });
    if (this.left > 1)
      counts(h).forEach((n, t) => {
        if (n === 4) a.push({ type: "暗槓", tiles: Array(4).fill(t) });
        if (n && open.some((m) => m.type === "碰" && m.tiles[0] === t))
          a.push({ type: "加槓", tiles: [t] });
      });
    return a;
  }
  act(a) {
    let { h, open } = this.p;
    if (a.type === "自摸") return this.finish(this.turn, true);
    a.tiles.forEach((t) => remove(h, t));
    if (a.type === "加槓") {
      let m = open.find((m) => m.type === "碰" && m.tiles[0] === a.tiles[0]);
      m.type = a.type;
      m.tiles.push(...a.tiles);
    } else open.push(a);
    this.kongs++;
    sort(h);
    this.draw(this.turn, true);
  }
  discard(idx) {
    const { h, river } = this.p;
    const t = h.splice(idx, 1)[0];
    sort(h);
    river.push(t);
    this.last = { t, from: this.turn };
    this.phase = "claim";
    this.drawn = false;
    this.claims = [];
    for (let d = 1; d < 4; d++) {
      const seat = (this.turn + d) % 4,
        p = this.players[seat];
      let opts = options(p.h, t, d === 1).filter(
        (a) => a.type !== "槓" || this.left > 1,
      );
      if (seat) {
        const w = opts.find((a) => a.type === "胡");
        opts = w
          ? [w]
          : opts
              .filter(
                (a) =>
                  Math.random() < p.aggression * (a.type === "吃" ? 0.65 : 1),
              )
              .slice(0, 1);
      }
      for (let a of opts)
        this.claims.push({
          ...a,
          seat,
          rank: a.type === "胡" ? 3 : a.type === "吃" ? 1 : 2,
          d,
        });
    }
    this.claims.sort((a, b) => b.rank - a.rank || a.d - b.d);
  }
  choices() {
    const bot = this.claims.find((a) => a.seat);
    return this.claims.filter(
      (a) =>
        !a.seat && (!bot || this.claims.indexOf(a) < this.claims.indexOf(bot)),
    );
  }
  resolve(choice) {
    const a = choice || this.claims.find((x) => x.seat);
    const { from, t } = this.last;
    if (!a) {
      this.draw((from + 1) % 4);
      return;
    }
    this.players[from].river.pop();
    this.last = null;
    this.turn = a.seat;
    if (a.type === "胡") {
      this.p.h.push(t);
      this.finish(a.seat, false, from);
      return a;
    }
    a.tiles.forEach((v) => remove(this.p.h, v));
    this.p.open.push({ type: a.type, tiles: sort([...a.tiles, t]) });
    if (a.type === "槓") {
      this.kongs++;
      this.draw(a.seat, true);
    } else this.phase = "play";
    return a;
  }
  finish(i, self, from) {
    this.phase = "end";
    let p = this.players[i],
      items = ["底"],
      all = [...p.h, ...p.open.flatMap((m) => m.tiles)],
      c = counts(all);
    if (i === 0 || from === 0) items.push("莊家");
    if (self) items.push("自摸");
    if (!p.open.some((m) => m.type !== "暗槓")) items.push("門清");
    for (let f of p.flowers) if ((f - 34) % 4 === i) items.push(label(f));
    for (let t of [31, 32, 33, 27, i + 27])
      if (c[t] >= 3) items.push(label(t) + "刻");
    this.result = {
      type: self ? "自摸" : "胡",
      i,
      from,
      items,
      points: items.length * (self ? 3 : 1),
    };
  }
  botIndex() {
    let { h, aggression } = this.p,
      c = counts(h);
    let best = Infinity,
      index = 0;
    h.forEach((t, i) => {
      const near = (d) =>
        t < 27 && (t % 9) + d >= 0 && (t % 9) + d < 9 && c[t + d] ? 1 : 0;
      const visible = this.players.reduce(
        (n, p) => n + p.river.filter((v) => v === t).length,
        0,
      );
      let value =
        (c[t] - 1) * 2.4 +
        2 * (near(-1) + near(1)) +
        near(-2) +
        near(2) +
        Math.random() * 0.9;
      if (c[t] === 1) value -= visible * (1 - aggression);
      if (value < best) {
        best = value;
        index = i;
      }
    });
    return index;
  }
}
