// Each animal uses a fixed perch so turning around can't reroll an encounter.
export const wildlife = [
  {
    type: "pika",
    name: "American pika",
    at: 82,
    side: -1,
    height: 0.34,
    span: 1.46,
    cue: "Wait for the pika to peek up",
  },
  {
    type: "goat",
    name: "Mountain goat",
    at: 174,
    side: 1,
    height: 0.88,
    span: 2.82,
    cue: "Wait for the goat to lift its head",
  },
  {
    type: "fox",
    name: "Cascade red fox",
    at: 262,
    side: 1,
    height: 0.55,
    span: 2.17,
    cue: "Catch the fox looking your way",
  },
  {
    type: "elk",
    name: "Bull elk",
    at: 262,
    side: 1,
    height: 1.51,
    span: 4.23,
    cue: "Wait for the antlers to rise",
  },
  {
    type: "lion",
    name: "Mountain lion",
    at: 326,
    side: -1,
    height: 0.79,
    span: 2.85,
    cue: "Catch the cat looking your way",
  },
].map((o) => ({ ...o, rare: true }));
export const rareBonus = 250;
export const poseBonus = 100;
export function encounters(saved = {}, random = Math.random) {
  const choose = (pool) => {
    const fresh = pool.filter((o) => !saved[o.name]);
    const candidates = fresh.length ? fresh : pool;
    return candidates[Math.floor(random() * candidates.length)];
  };
  return [choose(wildlife.slice(0, 2)), choose(wildlife.slice(2))];
}
export function photoScore(d, photo) {
  const { spot: o, zoom, ideal, pan, tilt } = photo;
  const off = Math.hypot(pan, tilt);
  if (off > Math.min(0.22, zoom * 0.007)) return 0;
  const focus = off < 0.049,
    sharp = Math.abs(zoom - ideal) <= 5;
  return (
    Math.max(25, Math.round(100 * (1 - Math.abs(d - o.at) / 10))) +
    (focus ? 75 : 0) +
    (sharp ? 50 : 0) +
    (o.type === "peak" && photo.clear && focus ? 60 : 0) +
    (o.type === "marmot" && o.up ? 100 : 0) +
    (o.rare ? rareBonus + (focus && sharp && o.up ? poseBonus : 0) : 0)
  );
}
