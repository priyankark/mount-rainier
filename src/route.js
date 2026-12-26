export const finish = 372;
export const forks = [
  {
    at: 49,
    names: ["Glacier spur", "Skyline"],
    goal: "Pick the route to Panorama Point. The glacier spur adds a steep climb.",
    safe: 1,
    extra: "Glacier spur · Long climb, big view",
    bonus: "Nisqually ice",
  },
  {
    at: 142,
    names: ["High Skyline", "Rock ledges"],
    goal: "Follow the cairns on High Skyline or scramble over the ledges for a bonus photo.",
    safe: -1,
    extra: "Rock ledges · Watch your footing",
    bonus: "Ridgeline",
  },
  {
    at: 211,
    names: ["Skyline loop", "Golden Gate"],
    goal: "Golden Gate is quicker. Stay on Skyline for a bonus photo if you have energy.",
    safe: 1,
    extra: "Skyline loop · The scenic way home",
    bonus: "Valley view",
  },
];
export const spots = [
  {
    at: 21,
    name: "Hoary marmot",
    side: 1,
    type: "marmot",
    cue: "Catch it standing tall",
  },
  {
    at: 93,
    name: "Black bear",
    side: -1,
    type: "bear",
    cue: "Stay back and frame the bear",
  },
  {
    at: 126,
    name: "Panorama Point",
    type: "peak",
    cue: "Center the snowy summit",
  },
  {
    at: 200,
    name: "Meadow lookout",
    side: -1,
    type: "marmot",
    cue: "Wait for the whistle",
  },
  {
    at: 300,
    name: "Myrtle Falls",
    side: 1,
    type: "falls",
    cue: "Frame the cascade",
  },
  { at: 342, name: "Last light", type: "peak", cue: "Frame Rainier at sunset" },
];
export const privies = [0, 130, 368];
export const clamp = (x, l = 0, h = 1) => Math.max(l, Math.min(x, h));
export const smooth = (t) => ((t = clamp(t)), t * t * (3 - 2 * t));
const ridge = (d) => smooth((d - 55) / 45) * (1 - smooth((d - 174) / 44));
const bend = (d) =>
  2.35 * Math.sin(d * 0.105) +
  1.7 * Math.sin(d * 0.041) -
  1.1 * Math.sin(d * 0.17) +
  ridge(d) * 2.68 * Math.sin((d - 126) * 0.305);
export const path = (d) =>
  bend(d) + (bend(310) - bend(d)) * smooth((10 - Math.abs(d - 310)) / 4);
export const split = (d) => {
  for (const f of forks)
    if (d > f.at && d < f.at + 31)
      return 4.4 * Math.sin((Math.PI * (d - f.at)) / 31) ** 1.45;
  return 0;
};
export const forkAt = (d) => forks.find((f) => d >= f.at && d < f.at + 31);
// Local slopes operate at walking scale. Survey coordinates drive the distant relief.
const incline = (d, start, end) => clamp(d - start, 0, end - start);
export const level = (d) =>
  0.088 * incline(d, -20, 64) -
  1.76 +
  0.147 * incline(d, 64, 96) +
  0.307 * incline(d, 96, 122) +
  0.237 * incline(d, 131, 152) -
  0.195 * incline(d, 155, 205) -
  0.115 * incline(d, 205, 292) -
  0.051 * incline(d, 292, 304) -
  0.074 * incline(d, 318, 375) +
  0.19 * Math.sin(d * 0.24) * (1 - smooth((11 - Math.abs(d - 310)) / 5)) +
  ridge(d) * (0.09 * Math.sin(d * 0.98) + 0.048 * Math.sin(d * 2.55));
export const width = (d) =>
  1.21 -
  0.53 * ridge(d) -
  0.17 * smooth((d - 18) / 42) * (1 - smooth((d - 220) / 56)) +
  0.082 * Math.sin(d * 1.29) +
  0.046 * Math.cos(d * 2.16);
export const alpine = (d) =>
  smooth((d - 66) / 44) * (1 - smooth((d - 172) / 39));
export const bridge = (d) => d >= 304 && d <= 316;
export const dist = (x, d) => Math.abs(Math.abs(x - path(d)) - split(d));
export const terrain = (x, d) => {
  let k = x - path(d),
    a = Math.abs(k),
    m = dist(x, d);
  const high = alpine(d),
    side = Math.sign(k),
    rough = smooth((m - width(d) + 0.06) / 2);
  const relief =
    0.43 +
    0.49 * Math.sin(x * 0.53 + d * 0.31) +
    0.31 * Math.sin(d * 0.64) +
    Math.sin(0.135 * d + x * 0.25) * 0.71;
  const bank = high * side * (1 - 2 * smooth((d - 126) / 16));
  return (
    level(d) +
    rough *
      (relief * (0.78 + high * 0.68) + 0.12 * Math.sin(x * 4.5 + d * 2.4)) +
    smooth((a - 2 - split(d)) / 10) * bank * 5.4 +
    smooth((a - 8) / 24) * (4.1 * Math.cos(d * 0.07 + k * 0.16) - 3.4) -
    smooth((7 - Math.abs(310 - d)) / 2) * 4
  );
};
export const segment = (d, routes = {}) =>
  d < 48
    ? "Paradise Meadows"
    : d < 89
      ? "Glacier Vista"
      : d < 113
        ? "The Switchbacks"
        : d < 142
          ? "Panorama Point"
          : d < 181
            ? "High Skyline"
            : d < 211
              ? "East Ridge"
              : d < 286
                ? routes[211] === 1
                  ? "Golden Gate"
                  : "Paradise Valley"
                : d < 325
                  ? "Myrtle Falls"
                  : "Return to Paradise";
export const mud = [
  { at: 37, side: 1 },
  { at: 112, side: -1, kind: "Loose scree" },
  { at: 187, side: 1, kind: "Slush" },
  { at: 248, side: -1, kind: "Wet stones" },
  { at: 286, side: 1 },
  { at: 358, side: -1 },
];
export const muddy = (s) =>
  mud.find((m) => m.at >= s.d && m.at < s.d + 10 && !s.seen[m.at]);
