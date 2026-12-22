import { label } from "./engine.js";
const cache = [];
export function face(t) {
  if (cache[t]) return cache[t];
  const el = document.createElement("canvas");
  el.width = 128;
  el.height = 168;
  const c = el.getContext("2d"),
    red = "#c32520",
    green = "#047655",
    blue = "#122c54";
  c.fillStyle = "#fffae9";
  c.fillRect(0, 0, 128, 168);
  c.textAlign = "center";
  c.textBaseline = "middle";
  function text(s, y, size, color) {
    c.fillStyle = color;
    c.font = size + "px brush,serif";
    c.fillText(s, 64, y);
  }
  if (t < 9) {
    text(label(t)[0], 47, 78, blue);
    text("萬", 123, 84, red);
  } else if (t === 32 || t === 31 || (t >= 27 && t <= 30))
    text(label(t), 91, 112, t === 32 ? green : t === 31 ? red : blue);
  else if (t === 33) {
    c.lineWidth = 7;
    c.strokeStyle = blue;
    c.strokeRect(19, 21, 90, 126);
    c.lineWidth = 2;
    c.strokeRect(28, 30, 72, 108);
  } else if (t >= 34) {
    text(label(t), 95, 100, t < 38 ? red : green);
  } else {
    const n = (t % 9) + 1;
    const dots = [
      [],
      [4],
      [1, 7],
      [0, 4, 8],
      [0, 2, 6, 8],
      [0, 2, 4, 6, 8],
      [0, 2, 3, 5, 6, 8],
      [0, 1, 2, 3, 5, 6, 8],
      [0, 1, 2, 3, 5, 6, 7, 8],
      [0, 1, 2, 3, 4, 5, 6, 7, 8],
    ][n];
    for (let [i, k] of dots.entries()) {
      const x = 64 + ((k % 3) - 1) * (n >= 7 ? 38 : n === 3 ? 30 : 31),
        y = 84 + (Math.floor(k / 3) - 1) * (n === 2 || n === 4 ? 33 : 49);
      const color =
        n === 1
          ? green
          : (n === 5 && k === 4) ||
              (n === 6 && i > 1) ||
              (n === 9 && i >= 3 && i <= 5) ||
              (n === 2 && !i) ||
              (n === 3 && !i)
            ? red
            : (n === 4 && i % 3 === 0) ||
                (n === 3 && i === 2) ||
                (n === 9 && i > 5) ||
                t >= 18
              ? green
              : blue;
      c.fillStyle = c.strokeStyle = color;
      if (t < 18) {
        const r = n === 1 ? 48 : n === 2 ? 27 : n === 4 ? 25 : n >= 7 ? 17 : 20;
        for (let j = 0; j < 3; j++) {
          c.beginPath();
          c.arc(x, y, r * (0.88 - 0.27 * j), 0, 7);
          c.lineWidth = r * 0.2;
          j === 2 ? c.fill() : c.stroke();
        }
        if (n === 1) text("●", 84, 35, red);
      } else if (n === 1) {
        text("竹", 85, 112, green);
      } else {
        c.lineWidth = 6;
        c.lineCap = "round";
        for (let d of [-5, 5]) {
          c.beginPath();
          c.moveTo(x + d, y - 17);
          c.lineTo(x + d, y + 17);
          c.stroke();
        }
        for (let d of [-16, 0, 16]) {
          c.beginPath();
          c.moveTo(x - 9, y + d);
          c.lineTo(x + 9, y + d);
          c.stroke();
        }
      }
    }
  }
  cache[t] = el;
  return el;
}
export function tile(t) {
  const el = document.createElement("img");
  el.src = face(t).toDataURL();
  el.alt = label(t);
  el.title = label(t);
  el.draggable = false;
  return el;
}
