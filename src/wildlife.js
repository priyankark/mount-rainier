import * as T from "three";
import { orb, group, shape } from "./models";
const dark = "#30252b",
  ivory = "#fff3d6";
const horn = new T.CylinderGeometry(0.23, 1, 1, 8),
  ear = new T.ConeGeometry(1, 1, 6);
function branch(g, a, b, w, c) {
  const start = new T.Vector3(...a),
    end = new T.Vector3(...b);
  const mid = start.clone().lerp(end, 0.5),
    axis = end.sub(start);
  const mesh = shape(horn, c, g, ...mid, w, axis.length(), w);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), axis.normalize());
}
function antlers(g, i) {
  let color = "#e5c391";
  let stem = [
    [0.105, 0.13, -0.025],
    [0.31, 0.41, -0.14],
    [0.52, 0.64, -0.35],
    [0.6, 0.89, -0.64],
    [0.57, 1.04, -0.95],
  ];
  for (let j = 0; j < stem.length - 1; j++) {
    let [x, y, z] = stem[j],
      [x2, y2, z2] = stem[j + 1];
    branch(g, [i * x, y, z], [i * x2, y2, z2], 0.057 - j * 0.009, color);
    branch(
      g,
      [i * x, y, z],
      [i * (x + 0.11), y + 0.405, z + 0.19],
      0.041 - j * 0.006,
      color,
    );
  }
}
function pika(root) {
  const fur = "#b48a62",
    body = group(root, 0, 0.094, 0);
  orb(body, fur, 0, 0.18, 0, 0.22, 0.257, 0.249);
  orb(body, "#f7d9a5", 0, 0.142, 0.09, 0.19, 0.195, 0.202);
  const head = group(body, 0, 0.4, 0.134);
  orb(head, fur, 0, 0, 0, 0.209, 0.198, 0.188);
  for (let i of [-1, 1]) {
    orb(root, dark, i * 0.12, 0.044, 0.116, 0.067, 0.05, 0.14);
    orb(body, "#936748", i * 0.135, 0.17, 0.222, 0.051, 0.09, 0.055);
    orb(head, "#efd4a1", i * 0.15, 0.143, 0, 0.084, 0.102, 0.044);
    orb(head, "#624339", i * 0.151, 0.149, 0.026, 0.061, 0.077, 0.03);
    orb(head, dark, i * 0.093, 0.009, 0.164, 0.034, 0.038, 0.027);
    orb(head, "#ffffff", i * 0.093, 0.024, 0.186, 0.01, 0.011, 0.01);
    orb(head, "#efd4a1", i * 0.038, -0.063, 0.155, 0.069, 0.06, 0.059);
    for (let j of [-1, 1])
      branch(
        head,
        [i * 0.06, -0.062, 0.201],
        [i * 0.197, -0.05 + j * 0.026, 0.215],
        0.003,
        dark,
      );
  }
  orb(head, dark, 0, -0.033, 0.204, 0.028, 0.019, 0.021);
  return (t) => {
    let lift = T.MathUtils.smoothstep(Math.sin(t * 2), -0.66, 0.55);
    body.rotation.x = (1 - lift) * 0.95;
    head.rotation.x = -(1 - lift) * 0.56;
    head.rotation.y = 0.25 * Math.sin(t * 3.1);
    return lift > 0.91;
  };
}
export function rareModel(scene, o) {
  const root = group(scene);
  if (o.type === "pika") return { root, animate: pika(root) };
  const goat = o.type === "goat",
    elk = o.type === "elk",
    fox = o.type === "fox",
    lion = o.type === "lion",
    hoof = goat || elk;
  const fur = goat ? "#fff8da" : elk ? "#b58050" : fox ? "#dd5715" : "#c39154";
  const mane = elk ? "#68412e" : fur;
  const torso = group(root, 0, 0.84, 0);
  orb(torso, fur, 0, 0, 0, 0.32, 0.369, 0.817);
  orb(torso, fur, 0, 0.032, -0.54, 0.323, 0.367, 0.366);
  orb(torso, mane, 0, 0, 0.483, 0.341, 0.427, 0.401);
  if (fox) orb(torso, ivory, 0, -0.095, 0.59, 0.281, 0.345, 0.316);
  if (goat) orb(torso, fur, 0, 0.181, 0.333, 0.349, 0.359, 0.445);
  const neck = group(torso, 0, 0.09, 0.506);
  let rise = elk ? 0.588 : goat ? 0.345 : 0.217;
  orb(
    neck,
    mane,
    0,
    rise * 0.48,
    0.16,
    0.245,
    0.321 + rise * 0.42,
    0.257,
  ).rotation.x = 0.57;
  const head = group(neck, 0, rise, 0.362);
  orb(head, mane, 0, 0, 0, 0.246, 0.236, 0.244);
  const nose = lion ? 0.224 : fox ? 0.358 : 0.402;
  orb(
    head,
    elk ? "#936446" : goat ? fur : ivory,
    0,
    -0.066,
    0.195,
    0.15,
    0.127,
    nose - 0.142,
  );
  orb(head, dark, 0, -0.031, nose + 0.032, 0.092, 0.063, 0.063);
  if (goat)
    branch(head, [0, -0.12, 0.206], [0, -0.428, 0.15], 0.083, "#efdba7");
  for (const i of [-1, 1]) {
    for (let j of [-1, 1]) {
      const leg = group(root, i * 0.18, 0, 0.5 * j + 0.054 * i * j);
      orb(leg, fur, 0, 0.588, 0, 0.141, 0.361, 0.179);
      orb(leg, fox ? dark : fur, 0, 0.249, 0, 0.083, 0.258, 0.085);
      orb(
        leg,
        hoof || fox ? dark : "#daae79",
        0,
        0.069,
        0.038,
        0.095,
        0.075,
        0.129,
      );
    }
    if (fox) {
      shape(
        ear,
        dark,
        head,
        i * 0.164,
        0.236,
        0,
        0.145,
        0.39,
        0.105,
      ).rotation.z = -i * 0.19;
      shape(
        ear,
        "#ffb681",
        head,
        i * 0.164,
        0.23,
        0.046,
        0.101,
        0.256,
        0.083,
      ).rotation.z = -i * 0.19;
      orb(head, ivory, i * 0.131, -0.086, 0.111, 0.127, 0.089, 0.151);
    } else {
      const e = orb(
        head,
        lion ? "#6e4530" : mane,
        i * 0.216,
        0.165,
        -0.044,
        0.088,
        lion ? 0.114 : 0.183,
        0.065,
      );
      e.rotation.z = -i * (lion ? 0.36 : 1.02);
      orb(
        head,
        "#cf9773",
        i * 0.222,
        0.18,
        0.002,
        0.057,
        lion ? 0.073 : 0.119,
        0.033,
      ).rotation.z = e.rotation.z;
    }
    orb(head, dark, i * 0.152, 0.041, 0.177, 0.037, 0.042, 0.038);
    orb(head, "#fffdea", i * 0.15, 0.053, 0.21, 0.01, 0.012, 0.01);
    if (goat)
      branch(
        head,
        [i * 0.102, 0.15, -0.016],
        [i * 0.164, 0.578, -0.18],
        0.063,
        dark,
      );
    if (elk) antlers(head, i);
    if (lion) orb(head, ivory, i * 0.056, -0.085, 0.236, 0.096, 0.083, 0.078);
  }
  const tail = group(torso, 0, 0.063, -0.785);
  if (fox) {
    orb(tail, fur, 0, 0, -0.419, 0.203, 0.223, 0.544);
    orb(tail, ivory, 0, 0.055, -0.853, 0.154, 0.174, 0.26);
  } else if (lion) {
    orb(tail, fur, 0, -0.087, -0.432, 0.067, 0.081, 0.527).rotation.x = -0.27;
    orb(tail, dark, 0, -0.143, -0.95, 0.068, 0.073, 0.178).rotation.x = 0.47;
  } else orb(tail, ivory, 0, 0.046, -0.1, 0.105, 0.136, 0.17);
  const scale = elk ? 1.18 : fox ? 0.71 : lion ? 0.925 : 1;
  root.scale.setScalar(scale);
  return {
    root,
    animate(t) {
      let pose = T.MathUtils.smoothstep(Math.sin(t * 1.65), -0.77, 0.7);
      neck.rotation.x = hoof ? (1 - pose) * 1.45 : (1 - pose) * 0.26;
      head.rotation.x = hoof ? -0.19 * (1 - pose) : 0.03;
      head.rotation.y =
        o.side * (pose * 1.04 - 0.12) + Math.sin(t * 2.71) * 0.067;
      head.rotation.z = fox ? 0.125 * Math.sin(t * 2.14) : 0;
      tail.rotation.y = 0.27 * Math.sin(t * 2.4);
      tail.rotation.x = fox ? -0.39 : lion ? -0.11 : 0;
      return pose > 0.87;
    },
  };
}
