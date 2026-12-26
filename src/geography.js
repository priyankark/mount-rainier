import { skyline, glacier, gate } from "./track.js";
import { clamp, smooth } from "./route.js";

// Sampled twice per gameplay unit. X points east, Z south, all values in metres.
export function position(s, d = s.d) {
  const n = clamp(2 * d, 0, 744),
    i = Math.floor(n),
    f = n - i;
  const spur = s.routes[49] === -1,
    shortcut = s.routes[211] === 1;
  function at(j) {
    const point =
      spur && j >= 98 && j <= 160
        ? glacier[j - 98]
        : shortcut && j >= 422 && j <= 620
          ? gate[j - 422]
          : skyline[j];
    const correction =
      (spur && j > 160 ? glacier.at(-1)[3] - skyline[160][3] : 0) +
      (shortcut && j > 620 ? gate.at(-1)[3] - skyline[620][3] : 0);
    return [point[0], point[1], point[2], point[3] + correction];
  }
  const a = at(i),
    b = at(Math.min(i + 1, 744));
  const [x, z, y, distance] = a.map((v, k) => v + (b[k] - v) * f);
  return { x, z, y, miles: distance / 1609.344, ft: Math.round(y * 3.28084) };
}
export function outlook(s) {
  const { x, z, y } = position(s);
  const peak = Math.atan2(-1946 - x, z + 3210);
  // The compressed walk needs long, smooth turns instead of GPS jitter.
  const turns = [
    [0, peak],
    [24, peak + 0.12],
    [55, peak - 0.14],
    [72, peak - 0.05],
    [96, 0.32],
    [114, peak + 0.25],
    [126, peak],
    [146, peak + 0.13],
    [158, peak],
    [185, 1.78],
    [201, 2.84],
    [224, 3.14],
    [244, 3.55],
    [263, peak + 2 * Math.PI],
    [289, 4.65],
    [310, 3.65],
    [342, peak + 2 * Math.PI],
    [372, 4.52],
  ];
  const i = turns.findIndex((p) => p[0] >= s.d),
    [d, b] = turns[i],
    [prev, a] = turns[Math.max(0, i - 1)];
  return {
    x,
    z,
    y,
    peak,
    heading: a + (b - a) * smooth((s.d - prev) / (d - prev || 1)),
    pitch: Math.atan2(4392 - y - 32, Math.hypot(1946 + x, z + 3210)),
  };
}
