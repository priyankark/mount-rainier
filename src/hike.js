import { pass } from "./events.js";
import {
  width,
  alpine,
  forks,
  finish,
  spots,
  forkAt,
  privies,
  clamp,
  mud,
} from "./route.js";
export const shoes = ["Trail runners", "Hiking boots", "Garden clogs"];
export const blank = () => ({
  mode: "title",
  gear: 1,
  d: 0,
  lane: 0,
  speed: 0,
  stride: 0,
  auto: false,
  first: false,
  look: 0,
  tilt: 0,
  stumble: 0,
  polite: 0,
  energy: 100,
  water: 87,
  bladder: 0,
  snacks: 4,
  drinks: 5,
  score: 0,
  clean: 0,
  penalty: 0,
  routes: {},
  photos: [],
  sightings: [],
  seen: {},
  bear: null,
  minutes: 0,
  breaks: 0,
  onTime: 0,
  urgent: 0,
  WC: 0,
  far: 0,
});
export const privacyMinimum = 10;
export const nearWC = (s) => privies.some((d) => Math.abs(s.d - d) < 7);
export const timed = (s) =>
  Math.round(s.energy) >= 12 && Math.round(s.energy) <= 40;
export const clock = (s) => {
  let m = 15 * 60 + Math.floor(s.minutes);
  return Math.floor(m / 60) % 12 || 12;
};
export function spotAt(s) {
  const rare = s.sightings.find((o) => s.d >= o.at - 3.6 && s.d <= o.at + 2.35);
  if (rare) return rare;
  let f = forkAt(s.d);
  if (f && s.routes[f.at] === -f.safe && Math.abs(s.d - f.at - 16) < 5)
    return {
      name: f.bonus,
      at: f.at + 16,
      type: "peak",
      cue: "Frame the high country",
    };
  return spots.find(
    (o) =>
      !(o.type === "bear" && s.bear) &&
      s.d >= o.at - (o.type === "bear" ? 4 : 5) &&
      s.d <= o.at + (o.type === "bear" ? 0 : o.type === "marmot" ? 2.8 : 5),
  );
}
// Only charge points already earned. The server subtracts this same total.
function deduct(s, cost) {
  const paid = Math.min(s.score, cost);
  s.score -= paid;
  s.penalty += paid;
  return paid ? "−" + paid + " pts" : "0 pts";
}
export function consume(s, act) {
  if (act === "snack") {
    if (!s.snacks) return "The last crumb is gone.";
    if (s.energy > 92) return "Still full. Save the trail mix.";
    let good = timed(s),
      n = Math.min(100 - s.energy, good ? 46 : 34);
    s.energy += n;
    s.snacks--;
    if (good) {
      s.score += 100;
      s.onTime++;
    }
    return (
      (good ? "Perfect timing! +100 pts  ·  " : "Trail mix  ·  ") +
      "+" +
      Math.round(n) +
      " energy"
    );
  }
  if (act === "drink") {
    if (!s.drinks) return "Empty bottle. Take a rest if you need one.";
    if (s.bladder >= 98) return "No more water until you pee!";
    let n = Math.min(35, 100 - s.water);
    s.bladder = clamp(s.bladder + 26 + (35 - n) * 0.49, 0, 100);
    s.drinks--;
    s.water += n;
    return s.bladder >= 98
      ? "Gotta pee NOW! Find a WC or take a break."
      : n < 17
        ? "Big gulp! Bladder filling fast."
        : "Water  ·  +" + Math.round(n) + " hydration";
  }
  if (act === "pee") {
    const wc = nearWC(s);
    // Walking refills a fraction each frame. Ignore taps until the gauge refills.
    if (s.bladder < (wc ? 1 : privacyMinimum))
      return wc
        ? "Nothing in the tank."
        : `Below ${privacyMinimum}%  ·  No break needed  ·  No charge`;
    s.bladder = 0;
    s.urgent = 0;
    s.WC++;
    s.minutes += wc ? 2 : 12;
    return wc
      ? "Restroom stop  ·  What a relief!"
      : "Privacy break  ·  " + deduct(s, 75) + "  ·  +12 min";
  }
  if (act === "rest") {
    if (s.energy >= 85) return "You’re ready to hike.";
    s.energy = Math.min(100, s.energy + 28);
    s.minutes += 20;
    s.breaks++;
    return "Socks off. Feet up.  ·  +28 energy  ·  " + deduct(s, 65);
  }
}
export function choose(s, i) {
  let f = s.fork;
  s.routes[f.at] = i;
  s.mode = "walk";
  s.fork = null;
  if (i === f.safe) {
    s.score += 125;
    return "On route  ·  +125 pts";
  }
  return f.extra + "  ·  Bonus photo ahead";
}
export function travel(s, dt, input) {
  if (s.passing) return pass(s, dt);
  s.stumble = Math.max(0, s.stumble - dt);
  let move = input.forward || s.auto ? 1 : input.back ? -1 : 0;
  if (!move || (s.d <= 0 && move < 0)) {
    s.speed = 0;
    return;
  }
  let f = forkAt(s.d),
    rough = s.d > 84 && s.d < 191,
    hard = f && s.routes[f.at] === -f.safe,
    boot = s.gear === 1;
  let cost =
    (rough ? [0.76, 0.47, 0.94] : [0.406, 0.48, 0.62])[s.gear] +
    (hard ? (boot ? 0.43 : 0.79) : 0);
  const limit = Math.min(0.91, width(s.d) * 0.8);
  s.lane = clamp(s.lane + input.side * dt * 2, -limit, limit);
  let sprint = input.run && s.energy > 8;
  s.speed =
    move *
    (sprint ? 5.28 : 3.12) *
    (s.gear === 0 ? 1.15 : s.gear === 2 ? 0.89 : 1) *
    (s.bladder >= 98 ? 0.5 : 1) *
    (s.water < 12 ? 0.66 : 1) *
    (rough && !boot ? 0.83 : 1) *
    (1 - 0.32 * alpine(s.d)) *
    (s.stumble ? 0.33 : 1) *
    (s.d > 211 && s.d < 310 && s.routes[211] === 1 ? 1.34 : 1);
  let before = s.d;
  s.d = clamp(before + s.speed * dt, 0, finish);
  let event = forks.find((o) => !s.routes[o.at] && s.d >= o.at - 2);
  if (event) {
    s.d = event.at - 2;
    s.mode = "fork";
    s.fork = event;
  }
  if (!s.bear && s.d >= 93) {
    s.d = 93;
    s.mode = "bear";
  }
  if (s.d >= finish) {
    s.d = finish;
    s.mode = "done";
  }
  let result;
  for (let m of mud) {
    if (before < m.at && s.d >= m.at && !s.seen[m.at]) {
      s.seen[m.at] = true;
      if (s.lane * m.side < -Math.min(0.37, width(m.at) * 0.54)) {
        s.score += 75;
        s.clean++;
        result = "Clean boots!  ·  +75 pts";
      } else {
        s.stumble = 0.72;
        let loss = [9, 3, 14][s.gear] + (sprint ? 5 : 0);
        s.energy -= loss;
        result =
          (m.kind ? "Slipped!" : "Squelch!") + "  ·  −" + loss + " energy";
      }
    }
  }
  let delta = Math.abs(s.d - before);
  s.water = Math.max(0, s.water - delta * (sprint ? 0.68 : 0.48));
  s.bladder = Math.min(100, s.bladder + delta * 0.057);
  s.energy = Math.max(
    0,
    s.energy - delta * cost * (sprint ? 1.22 : 1) * (s.water < 12 ? 1.62 : 1),
  );
  s.minutes +=
    delta *
    (sprint ? 0.401 : 0.66) *
    (hard ? 1.9 : 1) *
    (s.d > 211 && s.d < 310 && s.routes[211] === 1 ? 0.68 : 1) *
    (1 + alpine(s.d) * 0.34);
  if (s.d > s.far) {
    s.score += 2 * (Math.floor(s.d) - Math.floor(s.far));
    s.far = s.d;
  }
  if (s.mode === "done") {
    s.timeBonus = Math.max(0, Math.min(261, Math.round(410 - s.minutes)));
    s.score += 500 + s.timeBonus + (s.gear === 2 ? 600 : 0);
  } else if (s.mode === "walk" && s.energy <= 0) {
    s.mode = "tired";
  }
  if (s.mode !== "walk") s.speed = 0;
  if (s.bladder >= 98) {
    s.urgent += delta;
    if (s.urgent > 18 && s.mode === "walk") {
      s.urgent = 0;
      s.bladder = 0;
      s.minutes += 18;
      s.WC++;
      return "Emergency pee stop!  ·  " + deduct(s, 180);
    }
  }
  return result;
}
