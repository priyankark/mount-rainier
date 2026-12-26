import { wildlife } from "./sightings.js";
import { spots, forks } from "./route.js";
const subjects = [
  ...spots.map((o) => o.name),
  ...forks.map((f) => f.bonus),
  ...wildlife.map((o) => o.name),
];
const key = (name) => "rainier.journal." + name;
export const saved = Object.create(null);
export let persistent = true;
for (const name of subjects) {
  try {
    const p = JSON.parse(localStorage.getItem(key(name)));
    if (
      p &&
      Number.isInteger(p.pts) &&
      /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(p.img)
    )
      saved[name] = {
        name,
        pts: p.pts,
        img: p.img,
        ft: Number.isInteger(p.ft) ? p.ft : undefined,
      };
  } catch {
    persistent = false;
  }
}
export function remember(photo, source) {
  if (saved[photo.name]?.pts >= photo.pts) return;
  // Keep one compact copy per subject, and the full-size original for this hike.
  let c = document.createElement("canvas"),
    k = Math.min(1, 880 / Math.max(source.width, source.height));
  c.width = Math.round(source.width * k);
  c.height = Math.round(source.height * k);
  c.getContext("2d").drawImage(source, 0, 0, c.width, c.height);
  const entry = { ...photo, img: c.toDataURL("image/jpeg", 0.83) };
  saved[photo.name] = entry;
  try {
    localStorage.setItem(key(photo.name), JSON.stringify(entry));
  } catch {
    persistent = false;
  }
}
