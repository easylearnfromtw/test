import assert from "node:assert/strict";
import { Round, win, options } from "./engine.js";
import fs from "node:fs";
const names = JSON.parse(
  fs.readFileSync(new URL("./names.json", import.meta.url)),
);
assert.equal(new Set(names).size, 4000);
assert.equal(names.length, 4000);
assert(win([0, 0, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 27, 27, 27]));
assert(!win([0, 0, 7, 8, 9]));
assert(!win([0, 0, 27, 28, 29]));
assert.deepEqual(
  options([1, 2, 4, 5], 3, true).map((o) => o.type),
  ["吃", "吃", "吃"],
);
assert.equal(options([1, 2, 4, 5], 3, false).length, 0);
assert.equal(options([0, 0, 0, 1], 0, true)[0].type, "槓");
let stats = {};
function record(k) {
  stats[k] = (stats[k] || 0) + 1;
}
for (let i = 0; i < 1000; i++) {
  const r = new Round();
  let steps = 0;
  while (r.phase !== "end") {
    assert(++steps < 230);
    const p = r.p;
    assert.equal(p.h.length + p.open.length * 3, 17);
    const a = r.own()[0];
    if (a) {
      record(a.type);
      r.act(a);
      continue;
    }
    r.discard(r.botIndex());
    const m = r.resolve(r.choices()[0]);
    if (m) record(m.type);
  }
  if (!r.result.items) record("流局");
  let tiles = [
    ...r.wall,
    ...r.players.flatMap((p) => [
      ...p.h,
      ...p.river,
      ...p.flowers,
      ...p.open.flatMap((m) => m.tiles),
    ]),
  ];
  assert.equal(tiles.length, 144);
  for (let k = 0; k < 42; k++)
    assert.equal(tiles.filter((t) => t === k).length, k >= 34 ? 1 : 4);
}
console.log(stats);
