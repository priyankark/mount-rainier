import { waterfall } from "./cascade.js";
import { makeLife } from "./trailLife.js";
import { wildlife } from "./sightings.js";
import { rareModel } from "./wildlife.js";
import * as T from "three";
import { group, box, orb, shape, hiker, animal } from "./models";
import {
  level,
  path,
  width,
  split,
  dist,
  terrain,
  alpine,
  clamp,
  smooth,
  spots,
  mud,
  bridge,
  forks,
  forkAt,
} from "./route";
import { makeRange } from "./range.js";
import { outlook } from "./geography.js";
import { ground as plain } from "./ground.js";
let seed = 2718;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const pick = (a) => a[Math.floor(rand() * a.length)];
const { sin, cos, PI, abs, max, min } = Math;
const pos = (x, y, d) => [x, y, -d];
const rockGeo = new T.DodecahedronGeometry(1, 0).attributes.position;
let points, colors, cover, layer;
const c = new T.Color();
function tri(a, b, e, color, bri = 1) {
  cover.push(layer, layer, layer);
  points.push(...a, ...b, ...e);
  c.set(color).multiplyScalar(bri);
  for (let i = 0; i < 3; i++) colors.push(c.r, c.g, c.b);
}
function rock(x, y, d, w, h, l, color) {
  const verts = [],
    a = rand() * 6;
  for (let i = 0; i < rockGeo.count; i++) {
    let X = rockGeo.getX(i),
      Y = rockGeo.getY(i),
      Z = rockGeo.getZ(i);
    verts.push(
      pos(
        x + (X * cos(a) + Z * sin(a)) * w,
        y + (Y + X * 0.26 + Z * 0.15 + 0.12 * sin(X * 14 + Z * 21 + a)) * h,
        d + (X * sin(a) - Z * cos(a)) * l,
      ),
    );
    if (i % 3 === 2)
      tri(verts[i - 2], verts[i - 1], verts[i], color, 0.88 + 0.19 * rand());
  }
}
function pine(x, y, d, h, far) {
  let radius = h * (0.091 + 0.072 * rand()),
    n = far ? 7 : 12,
    color = pick(["#214436", "#19392e", "#32543b", "#324f32", "#23452e"]),
    rings = far ? 6 : 11;
  for (let i = -1; i < rings; i++) {
    let f = i / rings,
      b = i < 0 ? -0.14 : 0.09 + f * 0.84,
      top = i < 0 ? 0.78 : min(1, b + 0.215),
      r = i < 0 ? h * 0.023 : radius * (1 - 0.74 * f);
    let last, first;
    for (let j = 0; j <= n; j++) {
      let a = (PI * 2 * j) / n + i * 2,
        k = r * (0.65 + 0.57 * rand()),
        next =
          j === n
            ? first
            : pos(
                x + cos(a) * k,
                y + h * b + rand() * 0.034 * h,
                d + sin(a) * k,
              );
      if (j) {
        let col = i < 0 ? "#594032" : color,
          bri = 0.72 + rand() * 0.28 + f * 0.42;
        tri(last, next, pos(x, y + h * top, d), col, bri);
        if (i >= 0 && (!far || j % 2)) {
          for (let q = 0; q < (far ? 1 : 4); q++) {
            let theta = a - ((q + rand()) * 1.57) / n,
              size = k * (0.82 + rand() * 0.45),
              low = y + h * (b - 0.058 * rand());
            let tip = pos(x + cos(theta) * size, low, d + sin(theta) * size);
            let base = pos(
              x + cos(theta) * k * 0.25,
              y + h * (b + 0.095),
              d + sin(theta) * k * 0.25,
            );
            for (let side of [-1, 1])
              tri(
                base,
                tip,
                pos(
                  x + cos(theta + side * 0.25) * size * 0.67,
                  low + h * 0.013,
                  d + sin(theta + side * 0.25) * size * 0.67,
                ),
                col,
                bri * (0.65 + rand() * 0.75),
              );
          }
        }
        if (!far && i >= 0) {
          let out = pos(
            x + cos(a - PI / n) * k * 1.22,
            y + h * b - h * 0.031 * rand(),
            d + sin(a - PI / n) * k * 1.22,
          );
          tri(
            last,
            out,
            pos(
              x + cos(a) * k * 0.38,
              y + h * (b + 0.13),
              d + sin(a) * k * 0.38,
            ),
            col,
            bri * 0.94,
          );
          tri(next, out, last, col, bri * 0.8);
        }
      } else first = next;
      last = next;
    }
  }
}
function bloom(x, y, d, h, col, kind) {
  let dx = rand() * 0.09 - 0.045;
  tri(
    pos(x - 0.014, y - 0.03, d),
    pos(x + 0.014, y - 0.03, d),
    pos(x + dx, y + h, d),
    "#537135",
  );
  let n = kind ? 4 : 1;
  for (let t = 0; t < n; t++) {
    let r = kind ? 0.068 - t * 0.009 : 0.071,
      u = y + h + t * 0.065,
      x1 = x + dx + t * dx * 0.4;
    for (let j = 0; j < 5; j++) {
      let a = j * 1.2566;
      tri(
        pos(x1, u, d),
        pos(x1 + r * cos(a), u + r * sin(a), d + 0.018),
        pos(x1 + r * cos(a + 1.32), u + r * sin(a + 1.32), d + 0.012),
        col,
        0.9 + 0.17 * t + 0.25 * rand(),
      );
    }
    if (!kind)
      tri(
        pos(x1 - 0.03, u - 0.014, d - 0.008),
        pos(x1 + 0.03, u - 0.014, d - 0.008),
        pos(x1, u + 0.037, d - 0.008),
        "#ffb417",
      );
  }
}
function chunk(scene, start) {
  points = [];
  cover = [];
  layer = 0;
  colors = [];
  seed = (start + 251) * 72931;
  let stop = start + 16;
  function row(d) {
    let p = path(d),
      side = split(d),
      w = width(d),
      edge = side + w,
      inner = max(0, side - w);
    let bank = Array.from(
      { length: 12 },
      (_, i) => edge + 0.45 + ((6.35 - edge) * (i + 1)) / 13,
    );
    let xx = [
      -40,
      -26,
      -18,
      -13,
      -10,
      -8,
      -6.8,
      ...bank.map((x) => -x).reverse(),
      -edge - 0.45,
      -edge,
      -edge + 0.22,
      -side,
      -inner,
      0,
      inner,
      side,
      edge - 0.22,
      edge,
      edge + 0.45,
      ...bank,
      6.8,
      8,
      10,
      13,
      18,
      26,
      40,
    ];
    return xx.map((k, i) => {
      let x = p + k;
      return pos(x, terrain(x, d), d);
    });
  }
  let last = row(start);
  for (let d = start + 0.5; d <= stop; d += 0.5) {
    let next = row(d);
    for (let j = 1; j < next.length; j++) {
      let k = Math.abs(j - 24.5);
      let sand = k < 4 && (k > 1 || split(d) <= width(d));
      let mid = (last[j][0] + last[j - 1][0]) / 2;
      let grasses =
        sin(mid * 0.65 + d * 0.48) + sin(mid * 1.2 - d * 0.16) + sin(d * 0.29);
      let summit = alpine(d);
      let snow =
        summit > 0.45 &&
        !sand &&
        grasses + summit > 2.14 &&
        Math.abs(mid - path(d)) > 1.7;
      layer = sand
        ? 1
        : snow
          ? 0
          : summit > 0.31 && grasses < 2 * summit
            ? 3
            : 2;
      let col = sand
        ? d < 14 || d > 333
          ? "#96928a"
          : summit > 0.55
            ? "#a69b8c"
            : "#b19778"
        : snow
          ? "#d2e4f2"
          : layer === 3
            ? "#89847d"
            : grasses > 1
              ? "#92a547"
              : grasses > -0.1
                ? "#819642"
                : grasses > -0.9
                  ? "#688442"
                  : "#4d713e";
      tri(last[j - 1], last[j], next[j], col, 0.9 + rand() * 0.16);
      tri(last[j - 1], next[j], next[j - 1], col, 0.9 + rand() * 0.16);
    }
    last = next;
  }
  layer = 0;
  let upper = start >= 80 && start <= 176;
  for (let i = 0; i < 99; i++) {
    let d = start + rand() * 16,
      x = path(d) + (rand() - 0.5) * 60,
      m = dist(x, d),
      h = 1.15 + rand() ** 1.6 * 8;
    if (
      (d < 47 && x > -3 - d * 0.19 && x < 6 + d * 0.58) ||
      (d > 109 && d < 196 && m < 16) ||
      (d > 323 && m < 14) ||
      m < 4.9 ||
      (d > 296 && d < 320) ||
      (d < 20 && x > -3 && x < 7) ||
      (abs(d - 100) < 7 && m < 11) ||
      (upper && rand() < 0.94)
    )
      continue;
    pine(x, terrain(x, d), d, h, m > 11);
  }
  layer = 3;
  for (let i = 0; i < (upper ? 520 : 220); i++) {
    let d = start + rand() * 16,
      x = path(d) + (rand() - 0.5) * 19,
      m = dist(x, d);
    if (bridge(d) || (m < 1.25 && d > 300)) continue;
    let k =
      m < width(d)
        ? (0.023 + rand() * 0.048) * (upper ? 2.65 : d < 15 ? 0.24 : 1)
        : m < 2
          ? 0.12 * rand()
          : 0.055 + rand() ** 4 * (upper ? 1.59 : 0.81);
    if (
      m > width(d) &&
      m < 4 &&
      (abs(d - 100) < 4 || abs(d - 131) < 4 || abs(d - 370) < 4)
    )
      continue;
    if (m > 0.52 && m < 5 && wildlife.some((o) => d >= o.at && d <= o.at + 9))
      k = min(0.16, k);
    if (m > width(d)) k = min(k, max(0.04, m - width(d) - 0.18));
    if (abs(d - 102) < 4 && m < 4) k = min(k, 0.18);
    rock(
      x,
      terrain(x, d) - (m > width(d) ? 0.04 : 0),
      d,
      k,
      k * (0.25 + rand() * 0.6),
      k * 0.93,
      pick(
        m < width(d)
          ? ["#928779", "#88745e", "#b4a18d"]
          : ["#656469", "#77756e", "#797470", "#9c9281"],
      ),
    );
  }
  if (upper) {
    for (let d = start + 0.4; d < stop; d += 0.45 + rand() * 0.92) {
      if (split(d) > 0.05 || alpine(d) < 0.63 || abs(d - 126) < 4) continue;
      let x = path(d) + (rand() - 0.5) * 0.47;
      rock(
        x,
        level(d) - 0.061,
        d,
        0.19 + rand() * 0.41,
        0.13 + rand() * 0.065,
        0.2 + rand() * 0.21,
        pick(["#78736c", "#8d8477", "#ada492"]),
      );
    }
  }
  layer = 0;
  for (let i = 0; i < (upper ? 450 : 3100); i++) {
    let d = start + rand() * 16,
      x = path(d) + (rand() - 0.5) * 15,
      m = dist(x, d);
    if (m < width(d) - 0.04 || bridge(d) || alpine(d) > 0.83) continue;
    let y = terrain(x, d) - 0.046,
      h = 0.077 + rand() ** 2 * 0.32;
    let col = pick([
      "#69902b",
      "#acb549",
      "#719529",
      "#699435",
      "#8fa342",
      "#bcb658",
    ]);
    for (let j = 0; j < 4; j++) {
      let a = x + rand() * 0.18 - 0.09;
      tri(
        pos(a - 0.028, y, d),
        pos(a + 0.03, y, d + 0.024),
        pos(a + rand() * 0.173 - 0.09, y + h * (1 + rand() * 0.35), d + 0.057),
        col,
        0.82 + rand() * 0.35,
      );
    }
  }
  for (let i = 0; i < (upper ? 7 : 115); i++) {
    let d = start + rand() * 16,
      x = path(d) + (rand() - 0.5) * 14,
      m = dist(x, d);
    if (m < width(d) + 0.31 || bridge(d) || alpine(d) > 0.8) continue;
    let col = pick([
        "#fc5143",
        "#ff7347",
        "#fff9bc",
        "#fff5dc",
        "#9574ff",
        "#7958fa",
        "#f893c9",
      ]),
      kind = col === "#9574ff" || col === "#7958fa";
    for (let j = 0; j < 8; j++) {
      let a = x + rand() * 0.58 - 0.29,
        b = d + rand() * 0.73 - 0.36;
      bloom(a, terrain(a, b), b, 0.21 + rand() * 0.29, col, kind);
    }
  }
  let g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setAttribute("cover", new T.Float32BufferAttribute(cover, 1));
  g.computeVertexNormals();
  const o = new T.Mesh(g, plain);
  o.castShadow = o.receiveShadow = true;
  scene.add(o);
  points = colors = null;
  return o;
}
const wood = "#875135";
function board(scene, x, y, d, label, angle = 0, w = 2.2) {
  let g = group(scene, x, y, -d);
  g.rotation.y = angle;
  box(g, "#593726", 0, 0.92, -0.136, 0.156, 2.1, 0.146);
  box(g, wood, 0, 1.51, 0, w, 0.529, 0.136, 0.05);
  let cv = document.createElement("canvas");
  cv.width = 768;
  cv.height = 184;
  let ctx = cv.getContext("2d");
  ctx.fillStyle = "#794225";
  ctx.fillRect(0, 0, 768, 184);
  for (let i = 0; i < 124; i++) {
    ctx.fillStyle = pick(["#431e131c", "#ffad5319"]);
    ctx.fillRect(rand() * 768, rand() * 184, rand() * 320, rand() * 5);
  }
  ctx.strokeStyle = "#e8af66";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 748, 164);
  ctx.font = "bold 81px Arial";
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffedb3";
  ctx.fillText(label, 384, 121, 666);
  let tex = new T.CanvasTexture(cv);
  tex.colorSpace = T.SRGBColorSpace;
  tex.anisotropy = 4;
  shapePlane(g, tex, w, 0.528, 0, 1.512, 0.071);
  for (let i of [-1, 1])
    orb(g, "#291e21", i * (w / 2 - 0.085), 1.52, 0.076, 0.022, 0.024, 0.012);
}
function shapePlane(g, tex, w, h, x, y, z) {
  let o = new T.Mesh(
    new T.PlaneGeometry(w, h),
    new T.MeshBasicMaterial({ map: tex }),
  );
  o.position.set(x, y, z);
  g.add(o);
  return o;
}
export function makeWorld(canvas) {
  let renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance",
    preserveDrawingBuffer: true,
  });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  let scene = new T.Scene(),
    camera = new T.PerspectiveCamera(53, 1, 0.07, 180);
  const range = makeRange(renderer);
  let sun = new T.DirectionalLight("#ffe1ad", 2.26);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 14,
    bottom: -14,
    near: 0.1,
    far: 65,
  });
  sun.shadow.bias = -0.00035;
  sun.shadow.normalBias = 0.027;
  const ambient = new T.HemisphereLight("#e3f4ff", "#f4cba4", 1.73);
  scene.add(sun, sun.target, ambient);
  scene.fog = new T.FogExp2("#afd4d9", 0.013);
  let chunks = [];
  function stream(d) {
    for (
      let index = Math.floor((d - 32) / 16);
      index <= (d + 49) / 16;
      index++
    ) {
      if (!chunks[index + 3]) chunks[index + 3] = chunk(scene, index * 16);
    }
    chunks.forEach((o, i) => {
      let ahead = (i - 3) * 16 - d;
      o.visible = ahead > -48 && ahead < 51;
      o.castShadow = ahead < 22;
      if (ahead < -69) {
        scene.remove(o);
        o.geometry.dispose();
        delete chunks[i];
      }
    });
  }
  stream(0);
  board(scene, 2.87, terrain(2.87, 3.9) - 0.14, 3.9, "SKYLINE  ↗", -0.33, 2.04);
  board(scene, path(372) + 2, level(372), 372, "PARADISE", -0.38);
  for (let f of forks)
    for (let i of [-1, 1]) {
      let d = f.at + 3;
      board(
        scene,
        path(d) + i * 2.71,
        level(d),
        d,
        (i < 0 ? "↖  " : "") +
          f.names[+(i > 0)].toUpperCase() +
          (i > 0 ? "  ↗" : ""),
        -i * 0.3,
        2.29,
      );
    }
  for (let d of [131, 370]) {
    let g = group(scene, path(d) - 6.39, terrain(path(d) - 6.39, d) - 0.22, -d);
    box(g, "#85533b", 0, 1.45, 0, 1.82, 2.9, 1.75);
    box(g, "#462e26", 0, 1.3, 0.89, 1.31, 2.61, 0.12);
    box(g, "#295653", 0, 2.98, 0, 2.12, 0.21, 2.08).rotation.x = 0.14;
    orb(g, "#ffd970", 0.436, 1.21, 1, 0.063, 0.066, 0.063);
    board(
      scene,
      path(d) - 4.5,
      terrain(path(d) - 4.5, d - 1.35),
      d - 1.35,
      "WC",
      0.37,
      0.82,
    );
  }
  for (let d = 304; d <= 316; d += 0.25) {
    let p = path(d),
      g = group(scene, p, level(d), -d);
    box(
      g,
      pick(["#916546", "#b17a55", "#9c6946"]),
      0,
      -0.102,
      0,
      2.89,
      0.203,
      0.244,
    );
    for (let i of [-1, 1]) {
      if (d % 1 === 0) box(g, wood, i * 1.34, 0.373, 0, 0.137, 1.18, 0.14);
      box(g, wood, i * 1.34, 0.89, 0, 0.119, 0.138, 0.315);
    }
  }
  for (let { at, side, kind } of mud) {
    let g = group(scene, path(at), level(at) + 0.026, -at);
    g.rotation.x = Math.atan(level(at + 0.5) - level(at - 0.5));
    g.rotation.y = -Math.atan(path(at + 0.5) - path(at - 0.5));
    for (let j = 0; j < 7; j++) {
      let dx = (rand() - 0.5) * 0.31,
        dz = (rand() - 0.5) * 1.49;
      if (kind) {
        let snow = kind === "Slush";
        orb(
          g,
          snow ? "#e0f3ff" : "#565053",
          side * width(at) * 0.49 + dx,
          0.04,
          dz,
          width(at) * 0.65,
          0.11,
          0.51,
        );
        for (let n = 0; n < 6; n++)
          orb(
            g,
            snow ? "#bbdbed" : "#867e74",
            side * width(at) * rand(),
            0.13,
            dz + rand() * 0.5,
            0.04 + rand() * 0.136,
            0.06,
            0.132,
          );
        continue;
      }
      orb(g, "#62412d", side * 0.42 + dx, 0.018, dz, 0.764, 0.044, 0.701);
      orb(g, "#8b5a38", side * 0.422 + dx, 0.051, dz, 0.66, 0.042, 0.589);
      orb(g, "#d2b184", side * 0.41 + dx, 0.093, dz, 0.29, 0.006, 0.052);
    }
  }
  const { river, update: flow } = waterfall(scene, rand);
  let animals = [];
  for (let spot of spots) {
    if (!["marmot", "bear"].includes(spot.type)) continue;
    let bear = spot.type === "bear",
      d = spot.at + (bear ? 9 : 4.95),
      x = path(d) + (bear ? -2.54 : spot.side * 2.29),
      y = terrain(x, d),
      a = animal(scene, bear);
    if (!bear) {
      orb(scene, "#737270", x, y, d * -1, 0.87, 0.69, 0.82);
      y += 0.64;
    }
    a.root.position.set(x, y, -d);
    a.root.rotation.y = -spot.side * 0.81;
    Object.assign(spot, { animal: a, x, y, d });
    animals.push(spot);
  }
  const rares = wildlife.map((o) => {
    const a = rareModel(scene, o);
    const d = o.at + 6.7,
      x = path(d) + o.side * 3.08,
      y = terrain(x, d);
    const perch = group(scene, x, y, -d);
    const h = o.type === "elk" ? 0.22 : o.type === "pika" ? 1.03 : 0.56;
    const r = o.type === "pika" ? 0.68 : 1.16;
    shape(
      new T.CylinderGeometry(r, r * 1.46, h + 1.2, 7),
      "#827f78",
      perch,
      0,
      (h - 1.2) / 2,
      0,
      1,
      1,
      1,
    );
    orb(perch, "#605f61", r * 0.81, h - 0.71, 0.51, 0.67, 0.53, 0.82);
    orb(perch, "#77736f", -0.51, h - 0.78, r * 0.94, 0.64, 0.57, 0.45);
    perch.add(a.root);
    a.root.position.set(0, h, 0);
    a.root.rotation.y = -o.side * (o.type === "pika" ? 0.86 : 1.54);
    return { o, a, perch, center: new T.Vector3(x, y + h + o.height, -d) };
  });
  // Three ravens ride a wide thermal over the ridge.
  let birds = [];
  for (let j = 0; j < 3; j++) {
    let bird = group(scene),
      wings = [];
    for (let side of [-1, 1]) {
      let pivot = group(bird);
      wings.push(pivot);
      orb(pivot, "#263739", side * 0.265, 0, 0, 0.306, 0.036, 0.126);
    }
    orb(bird, "#263739", 0, 0, 0, 0.08, 0.069, 0.23);
    birds.push({ bird, wings });
  }
  const props = scene.children.filter(
    (m) =>
      !m.isLight &&
      m !== sun.target &&
      m.material !== plain &&
      !birds.some((b) => b.bird === m),
  );
  const life = makeLife(scene);
  const player = hiker(scene, true);
  function resize() {
    let w = innerWidth,
      h = innerHeight;
    renderer.setPixelRatio(min(devicePixelRatio, 1.65, 1680 / w + 0.2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize);
  let lastX = 0,
    blend = 1,
    walk = 0;
  const particles = new Float32Array(3 * 141);
  for (let i = 0; i < particles.length; i++) particles[i] = rand() * 19 - 9.5;
  const dust = new T.Points(
    new T.BufferGeometry().setAttribute(
      "position",
      new T.BufferAttribute(particles, 3),
    ),
    new T.PointsMaterial({
      size: 0.025,
      color: "#fff7bb",
      transparent: true,
      opacity: 0.82,
    }),
  );
  scene.add(dust);
  function draw(s, t, dt, photo) {
    let d = s.d,
      f = forkAt(d),
      direction = f ? s.routes[f.at] || f.safe : 0;
    let X = path(d) + split(d) * direction,
      Y = level(d),
      x = X + s.lane;
    stream(d);
    for (const prop of props)
      prop.visible = abs(d + prop.position.z) < (prop === river ? 27 : 22);
    life(s, t, photo);
    let hero =
      s.mode === "title" || s.mode === "gear" || (s.mode === "help" && d === 0);
    blend += ((hero ? 1 : 0) - blend) * (1 - Math.exp(-4 * dt));
    let sunset = smooth((d - 280) / 90);
    sun.color.set("#ffe1ad").lerp(new T.Color("#ff9a56"), sunset);
    ambient.color.set("#e3f4ff").lerp(new T.Color("#ffd4d4"), sunset);
    sun.intensity = 2.36 - 0.63 * alpine(d);
    scene.fog.color.set("#afd4d9").lerp(new T.Color("#ecc2ae"), sunset);
    sun.target.position.set(x, Y, -d - 5);
    sun.position.set(x + 12 - 24 * sunset, Y + 13 - 7 * sunset, -d + 3);
    birds.forEach(({ bird, wings }, j) => {
      let a = t * 0.119 + j * 0.133;
      bird.position.set(
        x + sin(a) * 19 - 4,
        Y + 8.63 + 0.87 * sin(j * 3.8 + t * 0.7),
        -d - 32 + cos(a) * 7,
      );
      bird.rotation.z = -sin(a) * 0.38;
      wings.forEach(
        (w, i) =>
          (w.rotation.z =
            (i ? 1 : -1) *
            (0.26 + 0.43 * max(0, sin(t * 1.52 + j)) * sin(t * 7 + j))),
      );
    });
    dust.position.set(x + sin(t * 0.32) * 2, Y + sin(t * 0.64), -d - 5);
    dust.rotation.y = t * 0.03;
    for (const r of rares) {
      r.perch.visible = s.sightings.includes(r.o) && Math.abs(r.o.at - d) < 16;
      if (r.perch.visible) r.o.up = r.a.animate(t);
    }
    for (let o of animals) {
      let a = o.animal;
      let was = o.up;
      o.up = a.animate(t);
      if (!was && o.up && o.type === "marmot" && photo?.spot === o)
        photo.whistle = true;
      if (o.type === "bear") {
        let progress = smooth(s.crossing || 0);
        let u = o.x + 9 * progress + sin(t * 0.73) * 0.38;
        a.root.position.set(u, terrain(u, o.d), -o.d);
        a.root.rotation.y = 1.18 + 0.3 * cos(t * 0.73);
      }
    }
    flow(t);
    walk += ((s.speed ? 1 : 0) - walk) * min(1, dt * 12);
    const phase = s.stride * PI;
    player.root.position.set(x, Y + 0.023, -d);
    const first = s.first && !hero;
    player.root.visible = !photo && !first;
    const slip = Math.sin((s.stumble / 0.72) * PI);
    player.root.rotation.z = slip * 0.25;
    player.root.position.y -= slip * 0.17;
    const slope =
      path(d + 0.5) -
      path(d - 0.5) +
      (split(d + 0.5) - split(d - 0.5)) * direction;
    player.root.rotation.x = -(level(d + 0.5) - level(d - 0.5)) * 0.23 * walk;
    player.root.rotation.y = -Math.atan(slope) - 0.25 * blend - 0.12 * s.lane;
    player.pose(
      t,
      phase,
      walk,
      s.bladder >= 98,
      s.gesture,
      max(0, (s.gestureEnd || 0) - t),
    );
    let narrow = clamp((1.2 - camera.aspect) * 1.7),
      cx = blend * (1 - narrow);
    lastX += (X - lastX) * min(1, dt * 5);
    let yaw =
      Math.atan(
        (path(d + 3) -
          path(d - 3) +
          (split(d + 3) - split(d - 3)) * direction) /
          6,
      ) *
      0.47 *
      (1 - blend);
    const grade = (level(d + 3) - level(d - 2)) / 5;
    camera.fov = 58 - 11 * blend + 6 * narrow * blend;
    camera.position.set(
      lastX - sin(yaw) * 4 - 1.09 * cx + sin(t * 0.35) * blend * 0.058,
      Y + 2.29 - 0.56 * blend - grade * 2.15 * (1 - blend),
      -d + 5.08 - 0.28 * blend + 1.14 * narrow * blend,
    );
    camera.rotation.order = "YXZ";
    camera.rotation.set(
      -0.159 +
        0.273 * blend +
        0.062 * narrow * blend +
        grade * 0.39 * (1 - blend),
      -yaw,
      0,
    );
    if (first) {
      camera.position.set(
        x + sin(phase) * 0.023 * walk,
        Y + 1.68 + 0.026 * walk * sin(phase * 2) - slip * 0.18,
        -d,
      );
      camera.fov = 64;
      camera.rotation.set(
        -0.052 + grade * 0.67 + s.tilt,
        -yaw * 1.33 + s.look,
        slip * 0.105,
      );
    }
    if (photo) {
      let o = photo.spot;
      camera.position.set(x, Y + 1.6, -d);
      let target = o.rare
        ? rares.find((r) => r.o === o).center
        : o?.animal
          ? o.animal.root.position
              .clone()
              .add(new T.Vector3(0, o.type === "bear" ? 0.92 : 0.55, 0))
          : o?.type === "falls"
            ? new T.Vector3(path(310) + 5, level(310) + 0.94, -310)
            : new T.Vector3(x - 5, Y + 30 + 7 * blend, -d - 106);
      if (o.type === "falls")
        camera.position.set(path(310) - 3.1, level(310) + 1.4, -302.25);
      if (o?.type === "peak") camera.position.y += 1.75;
      camera.lookAt(target);
      if (o.type === "peak")
        camera.rotation.set(outlook(s).pitch - 0.069, 0, 0);
      camera.rotation.y += photo.pan;
      camera.rotation.x += photo.tilt;
      camera.fov = photo.zoom * (1 + 0.65 * narrow);
      photo.fov = camera.fov;
    }
    camera.updateProjectionMatrix();
    range(s, camera, t, cx, sunset, photo);
    renderer.render(scene, camera);
  }
  return { draw, gear: player.gear };
}
