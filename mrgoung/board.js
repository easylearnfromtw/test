import * as T from "./three.js";
import { face } from "./tiles.js";
const host = document.querySelector("#world");
let renderer,
  scene,
  cam,
  hand,
  flat,
  span,
  depth,
  fullDepth,
  rows = [],
  batch = [],
  moving,
  shadow;
const mats = new Map();
const ivory = new T.MeshStandardMaterial({ color: 0xfff5d9, roughness: 0.36 });
const jade = new T.MeshStandardMaterial({ color: 0x087a67, roughness: 0.32 });
const box = new T.RoundedBoxGeometry(0.94, 0.57, 1.27, 1, 0.093);
const back = new T.RoundedBoxGeometry(0.94, 0.22, 1.27, 1, 0.08);
const plane = new T.PlaneGeometry(0.82, 1.115);
plane.rotateX(-Math.PI / 2);
function material(t) {
  if (!mats.has(t)) {
    const map = new T.CanvasTexture(face(t));
    map.colorSpace = T.SRGBColorSpace;
    mats.set(t, new T.MeshBasicMaterial({ map }));
  }
  return mats.get(t);
}
// Portrait sheet indices, independent of the seat picked during matchmaking.
const animalAvatars = new Map([
  [0, "shiba"],
  [4, "tabby"],
]);
const models = new Map();
function makePaw(kind) {
  const cat = kind === "tabby";
  // Roll the foreleg about its long axis, independently of seat direction.
  const model = new T.Group();
  const paw = new T.Group();
  model.add(paw);
  model.scale.set(1.44, 1.34, 1.2);
  const cream = cat ? "#fff5e4" : "#ffebc7";
  const coat = cat ? "#f09a42" : "#d77a32";
  const fur = document.createElement("canvas");
  fur.width = 256;
  fur.height = 1024;
  const c = fur.getContext("2d");
  const gradient = c.createLinearGradient(0, 0, 0, 1024);
  gradient.addColorStop(0, cream);
  gradient.addColorStop(cat ? 0.025 : 0.045, cream);
  gradient.addColorStop(cat ? 0.085 : 0.17, coat);
  gradient.addColorStop(1, cat ? "#e68a35" : "#ab4e22");
  c.fillStyle = gradient;
  c.fillRect(0, 0, 256, 1024);
  if (cat) {
    c.fillStyle = "#ae4a18";
    for (let y = 118; y < 1024; y += 126) {
      for (let x of [0, 128]) {
        c.beginPath();
        c.moveTo(x, y + 12);
        c.quadraticCurveTo(x + 68, y - 36, x + 128, y + 12);
        c.lineTo(x + 128, y + 45);
        c.quadraticCurveTo(x + 64, y + 1, x, y + 45);
        c.fill();
      }
    }
  }
  for (let i = 0; i < 7000; i++) {
    c.strokeStyle = i % 2 ? "#fff7dd26" : "#76360f13";
    const x = Math.random() * 256,
      y = Math.random() * 1024;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x + Math.sin(i) * 2, y + 8);
    c.stroke();
  }
  const map = new T.CanvasTexture(fur);
  map.flipY = false;
  map.colorSpace = T.SRGBColorSpace;
  const leg = new T.Mesh(
    new T.CylinderGeometry(cat ? 1.08 : 1.34, cat ? 0.8 : 0.95, 28, 32),
    new T.MeshStandardMaterial({ map, roughness: 1 }),
  );
  leg.rotation.x = Math.PI / 2;
  leg.position.set(0, 0.73, 15.55);
  paw.add(leg);
  const sphere = new T.SphereGeometry(1, 24, 16);
  const white = new T.MeshStandardMaterial({ color: cream, roughness: 1 });
  const nail = new T.MeshStandardMaterial({ color: 0x563421 });
  function oval(mat, x, y, z, w, h, l) {
    const mesh = new T.Mesh(sphere, mat);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, l);
    paw.add(mesh);
    return mesh;
  }
  oval(white, 0, 0.72, 1.4, cat ? 1.05 : 1.15, 0.71, 1.03);
  const padColor = cat ? "#f58d96" : "#763d36";
  const pad = new T.MeshStandardMaterial({ color: padColor, roughness: 0.68 });
  oval(pad, 0, 0.046, 1.26, 0.52, 0.14, 0.43);
  for (const side of [-1, 1])
    oval(pad, side * 0.35, 0.09, 1.49, 0.32, 0.14, 0.28);
  const toes = [];
  for (let n of [-1.5, -0.5, 0.5, 1.5]) {
    const x = n * (cat ? 0.49 : 0.55),
      z = Math.abs(n) > 0.6 ? 0.51 : 0.18;
    const toe = oval(
      white,
      x,
      0.65,
      z,
      cat ? 0.36 : 0.38,
      0.485,
      cat ? 0.51 : 0.61,
    );
    toe.rotation.y = -n * 0.12;
    if (!cat) oval(nail, x, 0.6, z - 0.51, 0.116, 0.14, 0.19);
    const bean = oval(pad, x, 0.181, z, 0.225, 0.116, 0.265);
    toes.push({ x, z, toe, bean });
  }
  for (const child of paw.children) child.position.y -= 0.73;
  paw.position.y = 0.73;
  model.userData = {
    arm: leg,
    cuff: 1.55,
    fur,
    cream,
    cat,
    toes,
    paw,
    padColor,
  };
  return model;
}
function drawPaw(c, model) {
  const { fur, cream, cat, toes, paw, padColor } = model.userData;
  c.save();
  c.translate(model.position.x, model.position.z);
  c.rotate(-model.rotation.y);
  c.scale(model.scale.x, model.scale.z);
  const radius = cat ? 0.85 : 1.02;
  c.drawImage(fur, -radius, 1.25, radius * 2, model.userData.arm.scale.y * 28);
  function oval(x, z, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, z, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  oval(0, 1.2, cat ? 1.04 : 1.17, 1.04, cream);
  for (const { x, z } of toes) {
    if (!cat) oval(x, z - 0.51, 0.1, 0.19, "#563421");
    oval(x, z, 0.38, 0.58, "#e5bd91");
    oval(x, z + 0.05, 0.36, 0.56, cream);
  }
  c.globalAlpha = Math.max(0, -Math.cos(paw.rotation.z));
  oval(0, 1.24, 0.57, 0.46, padColor);
  for (const { x, z } of toes) oval(x, z, 0.22, 0.26, padColor);
  c.restore();
}

function makeHand() {
  const group = new T.Group();
  const sphere = new T.SphereGeometry(1, 16, 12);
  const skin = new T.MeshStandardMaterial({ color: 0xf2b18b, roughness: 0.7 });
  const nail = new T.MeshStandardMaterial({ color: 0xffded1, roughness: 0.25 });
  const sleeve = new T.MeshStandardMaterial({ color: 0x16394c });
  const gold = new T.MeshStandardMaterial({ color: 0xf5b850, metalness: 0.25 });
  function shape(x, y, z, w, h, l, angle = 0, m = skin) {
    const mesh = new T.Mesh(sphere, m);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, l);
    mesh.rotation.y = angle;
    group.add(mesh);
    return mesh;
  }
  shape(0.04, 0.77, 2.48, 1.14, 0.49, 1.48);
  shape(0.24, 0.85, 5.8, 0.88, 0.69, 3.46, -0.04);
  const cloth = new T.Mesh(new T.CylinderGeometry(1.7, 1.04, 12, 32), sleeve);
  cloth.rotation.x = Math.PI / 2;
  cloth.position.set(0.23, 0.92, 10.35);
  group.add(cloth);
  for (let i = 0; i < 4; i++) {
    const x = -0.72 + i * 0.49,
      z = [0.12, 0, 0.25, 0.65][i];
    shape(x, 0.73, 1.44, 0.285, 0.32, 0.79);
    shape(x, 0.68, (z + 1.26) / 2, 0.23, 0.25, (1.58 - z) / 2).rotation.x =
      -0.22;
    shape(x, 0.47, z, 0.216, 0.265, 0.43);
    shape(x, 0.705, z - 0.07, 0.156, 0.056, 0.22, 0, nail).rotation.x = -0.16;
  }
  shape(-0.93, 0.55, 2, 0.44, 0.39, 1.05, 0.47);
  shape(-1.26, 0.37, 1.24, 0.3, 0.29, 0.62, -0.25);
  for (let z of [3.72, 3.96, 4.42, 4.67]) {
    let ring = new T.Mesh(
      new T.TorusGeometry(
        z === 3.96 ? 0.94 : z > 4 ? 1.065 : 0.91,
        z === 3.96 ? 0.135 : 0.05,
        12,
        36,
      ),
      z === 3.96 ? jade : gold,
    );
    ring.position.set(0.165, 0.85, z);
    ring.scale.y = z > 4 ? 1 : 0.8;
    group.add(ring);
  }
  group.scale.set(1.23, 1.17, 1.04);
  group.userData = { sleeve, arm: cloth, cuff: 4.35 };
  return group;
}
function init() {
  scene = new T.Scene();
  cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 120);
  cam.position.set(0, 51, 30);
  cam.lookAt(0, 0, 0);
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    host.append(renderer.domElement);
  } catch {
    flat = document.createElement("canvas");
    host.append(flat);
  }
  scene.add(new T.HemisphereLight(0xfffaf2, 0x8aabcb, 1.95));
  const sun = new T.DirectionalLight(0xfff0d9, 2.05);
  sun.position.set(-6, 12, 3);
  scene.add(sun);

  moving = new T.Group();
  moving.add(new T.Mesh(box, ivory), new T.Mesh(plane, material(0)));
  moving.children[1].position.y = 0.291;
  moving.visible = false;
  scene.add(moving);
  const s = document.createElement("canvas");
  s.width = s.height = 64;
  let c = s.getContext("2d"),
    g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#001317ee");
  g.addColorStop(1, "#00131700");
  c.fillStyle = g;
  c.fillRect(0, 0, 64, 64);
  shadow = new T.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    map: new T.CanvasTexture(s),
  });
  window.addEventListener("resize", resize);
  resize();
}
// Project each edge onto the tabletop. The lower edge also includes the rack.
function edgeDistance(seat) {
  if (seat % 2) return span / 2;
  const height = seat === 0 ? fullDepth - depth / 2 : depth / 2;
  return (height * Math.hypot(51, 30)) / 51;
}
function fitArm(model) {
  const { arm, cuff, seat } = model.userData;
  const base = arm.geometry.parameters.height;
  const length = Math.max(
    base,
    (edgeDistance(seat) + 5) / model.scale.z - cuff,
  );
  arm.scale.y = length / base;
  arm.position.z = cuff + length / 2;
}
let lastW, lastH;
function resize() {
  const w = host.clientWidth,
    h = host.clientHeight;
  if (!w || !h) return;
  lastW = w;
  lastH = h;
  // Keep the existing board framing while drawing limbs to the viewport edge.
  const fraction =
    Number(getComputedStyle(host).getPropertyValue("--table-height")) || 0.84;
  depth = Math.max(21, (28 * h * fraction) / w);
  fullDepth = depth / fraction;
  span = (fullDepth * w) / h;
  if (hand) fitArm(hand);
  if (flat) {
    flat.width = w * 2;
    flat.height = h * 2;
  } else {
    renderer.setSize(w, h);
    Object.assign(cam, {
      left: -span / 2,
      right: span / 2,
      top: depth / 2,
      bottom: depth / 2 - fullDepth,
    });
    cam.updateProjectionMatrix();
  }
  paint();
}
function paint() {
  if (!flat) {
    renderer.render(scene, cam);
    return;
  }
  let c = flat.getContext("2d");
  c.resetTransform();
  c.clearRect(0, 0, flat.width, flat.height);
  let u = flat.width / span;
  c.translate(flat.width / 2, (u * depth) / 2);
  c.scale(u, u * 0.86);
  function draw(x, z, r, t, s) {
    c.save();
    c.translate(x, z);
    c.rotate(-r);
    c.scale(s, s);
    c.fillStyle = "#031f29";
    c.fillRect(-0.48, -0.52, 0.96, 1.32);
    c.fillStyle = t < 0 ? "#128a79" : "#fff6e3";
    c.fillRect(-0.46, -0.64, 0.92, 1.26);
    if (t >= 0) c.drawImage(face(t), -0.41, -0.56, 0.82, 1.12);
    c.restore();
  }
  rows.forEach((o) => draw(o.x, o.z - o.y * 0.45, o.r, o.t, o.s));
  if (moving.visible)
    draw(
      moving.position.x,
      moving.position.z,
      moving.rotation.y,
      moving.tile,
      1,
    );
  if (hand?.visible && hand.userData.fur) drawPaw(c, hand);
}
function position(i, x, z) {
  let r = (i * Math.PI) / 2;
  return {
    x: x * Math.cos(r) + z * Math.sin(r),
    z: z * Math.cos(r) - x * Math.sin(r),
    r,
  };
}
function river(i, k) {
  return position(i, ((k % 7) - 1.15) * 0.99, 2.55 + Math.floor(k / 7) * 1.32);
}
const shadeGeo = new T.PlaneGeometry(1.98, 2.44);
shadeGeo.rotateX(-Math.PI / 2);
export function board(round, hide = false) {
  if (!scene) init();
  if (!host.clientWidth) return;
  if (host.clientWidth !== lastW || host.clientHeight !== lastH) resize();
  rows = [];
  function add(pos, t = -1, s = 1, y = 0.32) {
    rows.push({ ...pos, t, s, y });
  }
  round.players.forEach((p, i) => {
    p.river.forEach((t, k) => {
      if (!hide || i !== round.turn || k !== p.river.length - 1)
        add(river(i, k), t);
    });
    if (i) {
      let count = p.h.length;
      for (let k = 0; k < count; k++)
        add(
          position(i, (k - (count - 1) / 2) * 0.86, i === 2 ? 10.98 : 12.35),
          -1,
          0.85,
          0.48,
        );
    }
    let x = -7.65;
    for (let m of p.open) {
      for (let t of m.tiles) {
        add(position(i, x, i % 2 ? 10.83 : 9.58), t, 0.78);
        x += 0.77;
      }
      x += 0.2;
    }
    for (
      let k = 0;
      k < Math.min(18, Math.ceil(round.wall.length / 2) - 18 * i);
      k++
    ) {
      let pos = position(i, (k - 8.5) * 0.91, i % 2 ? 9.32 : 8.07);
      add(pos, -1, 0.9);
      if (2 * (i * 18 + k) + 1 < round.wall.length) add(pos, -1, 0.9, 0.86);
    }
  });
  if (flat) return paint();
  for (let m of batch) {
    scene.remove(m);
    m.dispose();
  }
  batch = [];
  const dummy = new T.Object3D();
  function layer(list, geo, mat, offset) {
    if (!list.length) return;
    const mesh = new T.InstancedMesh(geo, mat, list.length);
    list.forEach(({ x, z, y, r, s }, i) => {
      dummy.position.set(
        x + (mat === shadow ? 0.11 : 0),
        mat === shadow ? 0.01 : y + offset * s,
        z + (mat === shadow ? 0.22 : 0),
      );
      dummy.rotation.y = r;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    batch.push(mesh);
    scene.add(mesh);
  }
  layer(rows, shadeGeo, shadow, 0);
  layer(rows, box, ivory, 0);
  layer(
    rows.filter((o) => o.t < 0),
    back,
    jade,
    0.26,
  );
  for (let t of new Set(rows.map((o) => o.t)))
    if (t >= 0)
      layer(
        rows.filter((o) => o.t === t),
        plane,
        material(t),
        0.291,
      );
  paint();
}
export async function place(round, speed, withHand, portrait) {
  board(round, true);
  let i = round.turn,
    pos = river(i, round.p.river.length - 1),
    elapsed = 0,
    previous = performance.now();
  moving.visible = true;
  const animal = animalAvatars.get(portrait);
  const showPaw = animal && withHand;
  const duration = showPaw ? 1120 : 670;
  const key = animal || "human";
  if (!models.has(key)) {
    const model = animal ? makePaw(animal) : makeHand();
    models.set(key, model);
    scene.add(model);
  }
  hand = models.get(key);
  hand.userData.seat = i;
  fitArm(hand);
  hand.visible = withHand;
  moving.tile = round.last.t;
  moving.children[1].material = material(moving.tile);
  hand.rotation.y = moving.rotation.y = pos.r;
  hand.userData.sleeve?.color.setHex(
    [0x16394c, 0x652738, 0x234545, 0x333044][i],
  );
  await new Promise((done) => {
    function frame(now) {
      elapsed += Math.max(0, Math.min(120 / speed, now - previous));
      previous = now;
      const f = Math.min(1, (elapsed * speed) / duration);
      const a = Math.min(1, f / (showPaw ? 0.36 : 0.59));
      const b = showPaw
        ? Math.max(0, (f - 0.44) / 0.56)
        : Math.max(0, (f - 0.59) / 0.41);
      const roll = showPaw ? Math.min(1, b / 0.42) : 0;
      const travel = edgeDistance(i) + 3;
      let dist = travel * (1 - a) ** 2,
        lift = (1 - a) * 1.8 + Math.sin(a * Math.PI) * 1.5;
      let dx = Math.sin(pos.r),
        dz = Math.cos(pos.r);
      moving.position.set(pos.x + dx * dist, 0.32 + lift, pos.z + dz * dist);
      const reach =
        dist +
        (showPaw ? 1.05 + 1.75 * roll + travel * b ** 5 : travel * b * b);
      const side = animal ? 0.28 * Math.sin(b * Math.PI) : 0.48 + b;
      if (animal) {
        const press = Math.max(0, 1 - Math.abs(f - 0.395) * 9);
        hand.userData.paw.rotation.z =
          (Math.PI * 0.96 * (1 - Math.cos(roll * Math.PI))) / 2;
        for (const { toe, x, bean } of hand.userData.toes) {
          toe.position.x = x * (1 + 0.085 * press);
          bean.position.x = toe.position.x;
          toe.scale.y = 0.485 - 0.06 * press;
        }
      }
      hand.position.set(
        pos.x + dx * reach + dz * side,
        0.25 + lift + (showPaw ? roll * 1.75 : 3 * b),
        pos.z + dz * reach - dx * side,
      );
      paint();
      if (f < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });
  hand.visible = moving.visible = false;
  board(round);
}
