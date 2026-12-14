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
  group.visible = false;
  scene.add(group);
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
  hand = makeHand();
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
let lastW, lastH;
function resize() {
  const w = host.clientWidth,
    h = host.clientHeight;
  if (!w || !h) return;
  lastW = w;
  lastH = h;
  depth = Math.max(21, (28 * h) / w);
  span = (depth * w) / h;
  if (flat) {
    flat.width = w * 2;
    flat.height = h * 2;
  } else {
    renderer.setSize(w, h);
    Object.assign(cam, {
      left: -span / 2,
      right: span / 2,
      top: depth / 2,
      bottom: -depth / 2,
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
  c.translate(flat.width / 2, flat.height / 2);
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
export async function place(round, speed, withHand) {
  board(round, true);
  let i = round.turn,
    pos = river(i, round.p.river.length - 1),
    elapsed = 0,
    previous = performance.now();
  moving.visible = true;
  hand.visible = withHand;
  moving.tile = round.last.t;
  moving.children[1].material = material(moving.tile);
  hand.rotation.y = moving.rotation.y = pos.r;
  hand.children
    .find((m) => m.geometry.type === "CylinderGeometry")
    .material.color.setHex([0x16394c, 0x652738, 0x234545, 0x333044][i]);
  await new Promise((done) => {
    function frame(now) {
      elapsed += Math.max(0, Math.min(120 / speed, now - previous));
      previous = now;
      let f = Math.min(1, (elapsed * speed) / 670),
        a = Math.min(1, f / 0.59),
        b = Math.max(0, (f - 0.59) / 0.41);
      let dist = 13 * (1 - a) ** 2,
        lift = (1 - a) * 1.8 + Math.sin(a * Math.PI) * 1.5;
      let dx = Math.sin(pos.r),
        dz = Math.cos(pos.r);
      moving.position.set(pos.x + dx * dist, 0.32 + lift, pos.z + dz * dist);
      hand.position.set(
        pos.x + dx * (dist + 13 * b * b) + dz * (0.48 + b),
        0.25 + lift + 3 * b,
        pos.z + dz * (dist + 13 * b * b) - dx * (0.48 + b),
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
