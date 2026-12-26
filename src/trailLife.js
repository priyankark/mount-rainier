import { hiker } from "./models.js";
import { hikers } from "./events.js";
import { level, split, path, forkAt, smooth, clamp } from "./route.js";
function center(s, d) {
  const fork = forkAt(d);
  return path(d) + split(d) * (fork ? s.routes[fork.at] || fork.safe : 0);
}
export function makeLife(scene) {
  const walkers = hikers.map((h, i) => {
    const person = hiker(scene);
    person.root.scale.setScalar([0.92, 1.03, 0.97][i]);
    person.root.traverse((m) => {
      if (!m.material) return;
      let hue = m.material.color.getHexString();
      if (["148182", "ec421d", "147479", "cb774c", "274159"].includes(hue)) {
        m.material = m.material.clone();
        m.material.color.set(
          hue === "cb774c"
            ? ["#ac6244", "#804127", "#d59563"][i]
            : hue === "ec421d"
              ? "#344252"
              : hue === "274159"
                ? "#47414b"
                : ["#b34b78", "#2f62af", "#c48829"][i],
        );
      }
    });
    return person;
  });
  return (s, t, photo) => {
    walkers.forEach((a, i) => {
      let other = hikers[i],
        gap = other.at - s.d,
        p = s.passing?.other === other ? s.passing : null;
      a.root.visible = !s.seen[other.name] && gap > 0 && gap < 14 && !photo;
      if (!a.root.visible) return;
      const approach = p ? smooth(p.elapsed / 2.35) : 0;
      const d = other.at + gap * 0.38 - approach * (gap * 1.38 + 3.3);
      const speed = p ? 1 : clamp(Math.abs(s.speed) / 3);
      a.root.position.set(center(s, d) - 0.52, level(d) + 0.013, -d);
      a.root.rotation.y =
        Math.PI - Math.atan(center(s, d + 0.5) - center(s, d - 0.5));
      a.pose(
        t,
        t * 7,
        speed,
        false,
        null,
        p ? Math.sin(approach * Math.PI) * 0.64 : 0,
      );
    });
  };
}
