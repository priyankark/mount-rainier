export const hikers = [
  { at: 56, name: "Mia" },
  { at: 194, name: "Dev" },
  { at: 277, name: "Jo" },
];
export const passing = (s) =>
  hikers.find((h) => s.d >= h.at - 7 && s.d < h.at && !s.seen[h.name]);
export function startYield(s) {
  const other = passing(s);
  if (!other || s.passing) return;
  s.passing = { other, elapsed: 0, lane: s.lane };
  s.speed = 0;
}
export function pass(s, dt) {
  const p = s.passing;
  p.elapsed += dt;
  const u = Math.min(1, p.elapsed * 2.6);
  s.lane = p.lane + (0.76 - p.lane) * u;
  s.speed = 0;
  if (p.elapsed >= 2.35) {
    s.seen[p.other.name] = true;
    s.polite++;
    s.score += 30;
    s.passing = null;
    return p.other.name + " waves back!  ·  +30 trail kindness";
  }
}
// The renderer and camera use the same lateral drift in angular space.
export const drift = (t, d) => 0.48 * Math.sin(t * 0.57 + d * 0.092);
export const clearPeak = (t, d) => Math.abs(drift(t, d)) > 0.295;
