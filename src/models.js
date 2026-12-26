import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const mats = {},
  geo = {};
export function group(parent, x = 0, y = 0, z = 0) {
  let o = new T.Group();
  o.position.set(x, y, z);
  parent.add(o);
  return o;
}
export function shape(g, c, p, x, y, z, w, h, d) {
  const mesh = new T.Mesh(
    g,
    typeof c === "string"
      ? (mats[c] ??= new T.MeshStandardMaterial({
          color: c,
          roughness: 0.88,
          flatShading: true,
        }))
      : c,
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.castShadow = mesh.receiveShadow = true;
  p.add(mesh);
  return mesh;
}
export const box = (p, c, x, y, z, w, h, d, r = 0) =>
  shape(
    (geo[r] ??= r
      ? new RoundedBoxGeometry(1, 1, 1, 2, r)
      : new T.BoxGeometry()),
    c,
    p,
    x,
    y,
    z,
    w,
    h,
    d,
  );
const sphere = new T.IcosahedronGeometry(1, 1),
  tube = new T.CylinderGeometry(1, 1, 1, 12);
export const orb = (p, c, x, y, z, w, h, d) =>
  shape(sphere, c, p, x, y, z, w, h, d);
export const rod = (p, c, x, y, z, w, h) => shape(tube, c, p, x, y, z, w, h, w);
const ink = "#233139",
  leather = "#623628",
  skin = "#cb774c",
  red = "#ec421d",
  sun = "#ff9e16",
  green = "#148182",
  sock = "#ffebbe";
// A sewn skyline patch on the pocket, small enough to sit under its zipper.
function skylinePatch(bag) {
  const canvas = document.createElement("canvas");
  canvas.width = 384;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#153c40";
  ctx.beginPath();
  ctx.roundRect(5, 5, 374, 246, 46);
  ctx.fill();
  ctx.strokeStyle = "#ffedbb";
  ctx.lineWidth = 10;
  ctx.stroke();
  ctx.setLineDash([7, 6]);
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(19, 19, 346, 218, 32);
  ctx.stroke();
  ctx.fillStyle = "#f5b443";
  ctx.beginPath();
  ctx.arc(236, 102, 58, 0, 2 * Math.PI);
  ctx.fill();
  ctx.fillStyle = "#f9edcb";
  ctx.fill(
    new Path2D(
      "M35 161 L94 123 119 132 209 65 236 70 288 120 312 112 350 161Z",
    ),
  );
  ctx.fillStyle = "#458880";
  ctx.fill(
    new Path2D(
      "M35 161 L115 134 135 142 212 78 193 118 234 97 267 133 290 130 350 161Z",
    ),
  );
  ctx.fillStyle = "#153c40";
  for (const [x, y, w] of [
    [147, 121, 25],
    [176, 134, 20],
    [201, 109, 22],
    [230, 126, 17],
    [253, 100, 22],
    [281, 132, 27],
  ])
    ctx.fillRect(x, y, w, 40 + (134 - y));
  ctx.fillStyle = "#ffedbb";
  ctx.fill(
    new Path2D(
      "M36 158H90L104 76 78 65 103 56 110 32 116 56 141 65 116 76 127 158H348V165H36Z",
    ),
  );
  ctx.fillStyle = "#153c40";
  ctx.fill(new Path2D("M101 158L110 103 117 158Z"));
  ctx.fillStyle = "#ffedbb";
  ctx.font = "bold 51px sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("SEATTLE", 192, 219);
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  const badge = new T.Mesh(
    new T.PlaneGeometry(0.196, 0.131),
    new T.MeshLambertMaterial({ map: tex, alphaTest: 0.5 }),
  );
  badge.position.set(0, -0.092, 0.259);
  bag.add(badge);
}
export function hiker(scene, local = false) {
  const root = group(scene),
    hip = group(root, 0, 0.89),
    chest = group(hip),
    head = group(chest, 0, 0.77),
    arms = [],
    legs = [],
    shoes = [];
  box(chest, green, 0, 0.34, 0, 0.51, 0.68, 0.36, 0.25);
  box(chest, "#115662", 0, 0.08, 0, 0.54, 0.11, 0.38, 0.18);
  orb(chest, green, 0, 0.64, 0.1, 0.326, 0.14, 0.26);
  rod(chest, skin, 0, 0.695, 0, 0.11, 0.18);
  orb(head, skin, 0, 0.122, -0.035, 0.218, 0.25, 0.204);
  orb(head, "#472828", 0, 0.145, 0.043, 0.228, 0.212, 0.191);
  for (let i = -2; i <= 2; i++)
    orb(
      head,
      "#46272a",
      i * 0.078,
      0.056,
      0.166 - Math.abs(i) * 0.026,
      0.069,
      0.083,
      0.056,
    );
  for (let i of [-1, 1]) {
    orb(head, skin, i * 0.208, 0.095, 0, 0.045, 0.061, 0.044);
    orb(head, ink, i * 0.09, 0.13, -0.231, 0.016, 0.028, 0.016);
    box(chest, ink, i * 0.188, 0.456, -0.087, 0.08, 0.5, 0.25, 0.22);
    let arm = group(chest, i * 0.298, 0.545);
    arms.push(arm);
    arm.rotation.z = i * 0.106;
    box(arm, green, 0, -0.118, 0, 0.185, 0.39, 0.214, 0.42);
    let elbow = group(arm, 0, -0.277, 0);
    elbow.rotation.x = 0.37;
    box(elbow, "#147479", 0, -0.119, 0, 0.162, 0.3, 0.168, 0.35);
    rod(elbow, ink, 0, -0.253, 0, 0.079, 0.05);
    orb(elbow, skin, 0, -0.349, 0, 0.075, 0.1, 0.08);
    orb(elbow, skin, -i * 0.045, -0.315, -0.058, 0.035, 0.055, 0.035);
    let leg = group(hip, i * 0.139, 0, 0),
      shin = group(leg, 0, -0.388, 0);
    legs.push({ leg, shin });
    box(leg, "#274159", 0, -0.139, 0, 0.239, 0.491, 0.292, 0.28);
    box(leg, "#375369", i * 0.112, -0.207, 0.006, 0.054, 0.15, 0.179, 0.13);
    rod(shin, skin, 0, -0.124, 0, 0.091, 0.342);
    rod(shin, sock, 0, -0.275, 0, 0.099, 0.204);
    rod(shin, "#cd532a", 0, -0.202, 0, 0.1, 0.024);
    shoes.push(box(shin, leather, 0, -0.398, -0.045, 0.23, 0.172, 0.35, 0.26));
    box(shin, ink, 0, -0.47, -0.046, 0.239, 0.06, 0.355, 0.17);
    box(shin, "#e77239", 0, -0.385, 0.127, 0.079, 0.057, 0.02);
  }
  orb(head, red, 0, 0.271, 0.017, 0.253, 0.165, 0.255);
  rod(head, red, 0, 0.246, 0.015, 0.251, 0.079);
  orb(head, red, 0, 0.218, -0.237, 0.235, 0.033, 0.197);
  box(head, "#9b2722", 0, 0.23, 0.262, 0.174, 0.044, 0.02, 0.22);
  rod(head, red, 0, 0.434, 0.013, 0.033, 0.023);
  let bag = group(chest, 0, 0.352, 0.269);
  box(bag, "#864120", 0, -0.018, 0, 0.545, 0.68, 0.335, 0.26);
  box(bag, "#eb7414", 0, 0.033, 0.024, 0.552, 0.625, 0.36, 0.23);
  box(bag, sun, 0, 0.217, 0.053, 0.604, 0.208, 0.37, 0.31);
  box(bag, leather, 0, -0.253, 0.096, 0.566, 0.137, 0.275, 0.19);
  box(bag, "#ff941b", 0, -0.084, 0.202, 0.391, 0.244, 0.109, 0.17);
  box(bag, leather, 0, 0.011, 0.254, 0.349, 0.017, 0.017);
  if (local) skylinePatch(bag);
  else {
    box(bag, sock, 0, -0.092, 0.259, 0.092, 0.092, 0.015).rotation.z = 0.785;
    box(bag, red, 0, -0.092, 0.271, 0.049, 0.049, 0.01).rotation.z = 0.785;
  }
  for (let i of [-1, 1]) {
    box(bag, leather, i * 0.158, 0.189, 0.239, 0.044, 0.226, 0.024);
    box(bag, ink, i * 0.158, 0.136, 0.255, 0.064, 0.06, 0.02);
    box(bag, sock, i * 0.158, 0.145, 0.27, 0.034, 0.013, 0.013);
    rod(
      bag,
      i < 0 ? "#32989b" : "#ffdb73",
      i * 0.302,
      -0.073,
      0.067,
      0.068,
      0.262,
    );
    rod(bag, ink, i * 0.302, 0.077, 0.067, 0.049, 0.047);
    box(bag, "#b95517", i * 0.292, -0.16, 0.06, 0.149, 0.16, 0.172, 0.21);
  }
  let roll = group(bag, 0, 0.372, 0.032);
  roll.rotation.z = Math.PI / 2;
  rod(roll, "#699a85", 0, 0, 0, 0.107, 0.735);
  for (let i of [-1, 1]) {
    rod(roll, ink, 0, i * 0.188, 0, 0.111, 0.042);
    rod(roll, "#274e52", 0, i * 0.37, 0, 0.071, 0.01);
  }
  return {
    root,
    gear(i) {
      shoes.forEach(
        (s) =>
          (s.material = new T.MeshStandardMaterial({
            color: ["#16ada2", leather, "#ffcc00"][i],
          })),
      );
    },
    pose(t, phase, weight, urgent, gesture, left) {
      hip.position.y = 0.89 + Math.abs(Math.sin(phase)) * 0.055 * weight;
      hip.rotation.z =
        0.037 * Math.cos(phase) * weight +
        (urgent ? 0.084 * Math.sin(t * 16) : 0);
      chest.rotation.y = -Math.sin(phase) * 0.102 * weight;
      chest.rotation.x = -0.067 - 0.11 * weight + 0.018 * Math.sin(t * 2.2);
      head.rotation.y =
        0.24 * Math.sin(t * 1.23) * (1 - weight) + 0.07 * Math.cos(phase);
      for (let i = 0; i < 2; i++) {
        let a = phase + i * Math.PI,
          sw = Math.sin(a) * weight;
        let { leg, shin } = legs[i];
        leg.rotation.x = 0.57 * sw + 0.155 * weight;
        shin.rotation.x = -weight * (0.12 + 0.81 * Math.max(0, Math.cos(a)));
        let reach = left && i === 1 ? Math.sin(Math.PI * left) : 0;
        arms[i].rotation.x =
          -0.49 * sw - 0.15 + 0.033 * Math.sin(t * 2 + i) + reach * 1.22;
        arms[i].children[1].rotation.x = 0.37 + reach * 1.52;
        leg.rotation.z = urgent ? (i === 1 ? 1 : -1) * -0.116 : 0;
      }
    },
  };
}
export function animal(scene, bear) {
  const root = group(scene),
    torso = group(root),
    fur = bear ? "#322d32" : "#9c6a46",
    black = "#1c1720",
    tan = bear ? "#b4815c" : "#ffda91",
    paws = [];
  let head = group(torso, 0, bear ? 1.06 : 0.78, bear ? 0.951 : 0.069);
  if (bear) {
    orb(torso, fur, 0, 0.91, 0, 0.552, 0.609, 1.14);
    orb(torso, fur, 0, 1.051, 0.511, 0.524, 0.562, 0.611);
    orb(torso, fur, 0, 0.955, -0.92, 0.17, 0.174, 0.265);
    for (let i of [-1, 1])
      for (let j of [-1, 1]) {
        let paw = group(root, i * 0.295, 0.777, j * 0.595);
        paws.push(paw);
        orb(paw, fur, 0, -0.198, 0, 0.218, 0.537, 0.241);
        orb(paw, black, 0, -0.638, 0.059, 0.189, 0.148, 0.291);
      }
  } else {
    orb(torso, fur, 0, 0.388, 0, 0.325, 0.489, 0.297);
    orb(torso, "#deae75", 0, 0.377, 0.093, 0.263, 0.39, 0.24);
    orb(root, "#674536", 0.136, 0.123, -0.366, 0.141, 0.137, 0.433).rotation.y =
      -0.34;
    for (let i of [-1, 1]) {
      orb(root, "#49312c", i * 0.161, 0.069, 0.124, 0.112, 0.068, 0.208);
      orb(
        torso,
        "#654031",
        i * 0.204,
        0.442,
        0.213,
        0.078,
        0.159,
        0.078,
      ).rotation.z = i * -0.54;
    }
    head.scale.setScalar(0.696);
  }
  orb(head, fur, 0, 0, 0, 0.418, 0.382, 0.411);
  for (let i of [-1, 1]) {
    orb(head, fur, i * 0.276, 0.289, 0.002, 0.123, 0.145, 0.096);
    orb(head, "#603c33", i * 0.276, 0.306, 0.061, 0.078, 0.092, 0.05);
    orb(head, black, i * 0.181, 0.055, 0.353, 0.055, 0.058, 0.04);
    orb(head, "#ffffff", i * 0.186, 0.074, 0.388, 0.015, 0.016, 0.014);
  }
  orb(head, tan, 0, -0.11, 0.359, 0.221, 0.16, 0.191);
  orb(head, black, 0, -0.036, 0.527, 0.086, 0.062, 0.051);
  return {
    root,
    animate(t) {
      let up = Math.sin(t * 1.67) > 0.07;
      torso.rotation.x = bear ? 0 : up ? 0 : 0.74;
      head.rotation.y = 0.34 * Math.sin(t * 1.91);
      head.rotation.x = bear ? 0.304 * Math.sin(t * 1.7) : up ? 0 : -0.365;
      paws.forEach(
        (p, i) =>
          (p.rotation.x =
            Math.sin(t * 3.6) * 0.235 * ([0, 3].includes(i) ? 1 : -1)),
      );
      return up;
    },
  };
}
