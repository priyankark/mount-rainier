import assert from "node:assert/strict";
import {
  blank,
  consume,
  travel,
  choose,
  timed,
  spotAt,
  nearWC,
} from "../src/hike.js";
import { finish, forks, mud } from "../src/route.js";
import { encounters, photoScore, wildlife } from "../src/sightings.js";
import { total } from "../api/scores.js";
import { spots } from "../src/route.js";
const names = [
  ...spots.map((o) => o.name),
  ...forks.map((f) => f.bonus),
  ...wildlife.map((o) => o.name),
];
const saved = {};
for (let i = 0; i < 3; i++) {
  const selected = encounters(saved, () => 0);
  assert.equal(selected.length, 2);
  for (let spot of selected) {
    saved[spot.name] = true;
    const photo = {
      spot: { ...spot, up: true },
      pan: 0,
      tilt: 0,
      ideal: 20,
      zoom: 20,
    };
    assert.equal(photoScore(spot.at, photo), 575);
    assert.equal(photoScore(spot.at, { ...photo, pan: 0.3 }), 0);
  }
}
assert.equal(Object.keys(saved).length, 5);
// A paid break followed by rapid taps on the move must count only once.
{
  const h = {
    ...blank(),
    mode: "walk",
    score: 350,
    d: 12,
    far: 12,
    bladder: 9.99,
  };
  const before = structuredClone(h);
  assert.match(consume(h, "pee"), /No charge/);
  assert.deepEqual(h, before);
  h.bladder = 10;
  assert.match(consume(h, "pee"), /−75 pts/);
  assert.equal(h.minutes, 12);
  const control = structuredClone(h);
  for (let i = 0; i < 925; i++) {
    const motion = { forward: true, side: 0 };
    for (const state of [h, control]) travel(state, 1 / 120, motion);
    consume(h, "pee");
  }
  assert.deepEqual(h, control);
  assert.equal(h.WC, 1);
  assert.equal(h.penalty, 75);
  consume(h, "drink");
  assert.match(consume(h, "pee"), /−75 pts/);
  assert.equal(h.WC, 2);
  assert.equal(h.penalty, 150);
  const wc = { ...blank(), mode: "walk", score: 175, bladder: 1 };
  consume(wc, "pee");
  travel(wc, 1 / 60, { forward: true, side: 0 });
  const afterWC = structuredClone(wc);
  consume(wc, "pee");
  assert.deepEqual(wc, afterWC);
  assert.equal(wc.WC, 1);
  assert.ok(wc.minutes < 3);
  assert.equal(wc.score, 175);
  console.log("Verified 925 extra taps, refill threshold and free WC.");
}
let s = blank();
s.mode = "walk";
for (let i = 0; i < 3; i++) consume(s, "drink");
assert.equal(s.bladder, 100);
assert.match(consume(s, "drink"), /pee/);
assert.ok(nearWC(s));
consume(s, "pee");
assert.equal(s.bladder, 0);
assert.equal(s.score, 0);
s.d = 70;
s.routes[49] = 1;
s.bladder = 100;
consume(s, "pee");
assert.equal(s.score, 0);
assert.equal(s.penalty, 0);
s.score = 23;
s.energy = 30;
assert.match(consume(s, "rest"), /−23 pts/);
assert.equal(s.score, 0);
assert.equal(s.penalty, 23);
s.score = 81;
s.bladder = 100;
assert.match(consume(s, "pee"), /−75 pts/);
assert.equal(s.score, 6);
assert.equal(s.penalty, 98);
s.far = 100;
s.bladder = 100;
for (let i = 0; i < 128 && s.bladder >= 98; i++)
  travel(s, 0.1, { forward: true, side: 0 });
assert.equal(s.bladder, 0);
assert.equal(s.score, 0);
assert.equal(s.penalty, 104);
s.energy = 33;
assert.ok(timed(s));
consume(s, "snack");
assert.equal(s.energy, 79);
assert.equal(s.score, 100);
s.d = 21;
assert.equal(spotAt(s).type, "marmot");
globalThis.location = new URL("http://localhost:5184/");
const { summary } = await import("../src/board.js");
let trials = 0;
for (let gear = 0; gear < 3; gear++)
  for (let mask = 0; mask < 8; mask++)
    for (let run of [true, false]) {
      s = blank();
      Object.assign(s, {
        gear,
        mode: "walk",
        sightings: encounters({}, () => mask / 8),
      });
      let photos = new Set();
      for (let k = 0; k < 6000 && s.mode !== "done"; k++) {
        if (s.mode === "fork")
          choose(s, mask & (1 << forks.indexOf(s.fork)) ? 1 : -1);
        if (s.mode === "bear") {
          photos.add(spotAt(s).name);
          s.bear = "cross";
          s.score += 150;
          s.mode = "walk";
        }
        if (s.mode === "tired") {
          consume(s, "rest");
          s.mode = "walk";
        }
        if (timed(s) && s.snacks) consume(s, "snack");
        if (s.water < 25 && s.drinks) consume(s, "drink");
        if (nearWC(s) && s.bladder > 35) consume(s, "pee");
        startYield(s);
        let spot = spotAt(s);
        if (spot) photos.add(spot.name);
        let pond = mud.find((m) => m.at > s.d && m.at < s.d + 8);
        travel(s, 0.07, { forward: true, side: pond ? -pond.side : 0, run });
        assert.ok(s.energy >= 0 && s.water >= 0 && s.bladder <= 100);
      }
      assert.equal(s.mode, "done");
      assert.equal(s.d, finish);
      assert.equal(Object.keys(s.routes).length, 3);
      assert.equal(
        photos.size,
        8 + forks.filter((f) => s.routes[f.at] !== f.safe).length,
      );
      assert.ok(s.score > 1000);
      assert.equal(s.polite, 3);
      const report = {
        gear,
        polite: 3,
        safe: forks.filter((f) => s.routes[f.at] === f.safe).length,
        clean: s.clean,
        snacks: s.onTime,
        time: s.timeBonus,
        penalty: s.penalty,
        photos: [...photos].map((name) => [names.indexOf(name), 175]),
      };
      assert.equal(total(report), s.score + 175 * photos.size);
      assert.equal(
        total({
          ...report,
          photos: [
            [0, 290],
            [0, 275],
          ],
        }),
        undefined,
      );
      assert.equal(total({ ...report, photos: [[9, 600]] }), undefined);
      assert.equal(total({ ...report, time: 999 }), undefined);

      s.photos = [...photos].map((name) => ({
        name,
        pts: [2, 5, 6, 7, 8].includes(names.indexOf(name)) ? 285 : 175,
      }));
      s.score += s.photos.reduce((sum, p) => sum + p.pts, 0);
      assert.equal(total(summary(s)), s.score);
      trials++;
    }
console.log(
  "Passed",
  trials,
  "route, pace and footwear combinations plus snack and bladder checks",
);

import { position } from "../src/geography.js";
import { hikers, startYield, clearPeak } from "../src/events.js";
for (let spur of [1, -1])
  for (let shortcut of [1, -1]) {
    const s = blank();
    s.routes = { 49: spur, 142: -1, 211: shortcut };
    let previous = -1;
    for (let d = 0; d <= finish; d += 0.25) {
      const { ft, miles } = position(s, d);
      assert.ok(
        (miles >= previous && miles - previous < 0.01) || previous === -1,
      );
      assert.ok(ft > 5100 && ft < 7200);
      previous = miles;
    }
    assert.ok(shortcut === 1 ? previous < 4.8 : previous > 5.55);
  }
s = blank();
s.mode = "walk";
for (const h of hikers) {
  s.d = h.at - 4;
  for (let i = 0; i < 60; i++) {
    startYield(s);
    travel(s, 0.1, { forward: false, side: 0 });
  }
  assert.equal(s.d, h.at - 4);
}
assert.equal(s.score, 90);
const report = {
  gear: 2,
  polite: 3,
  clean: 6,
  time: 261,
  safe: 0,
  penalty: 0,
  snacks: 4,
  photos: [325, 225, 285, 325, 225, 285, 285, 285, 285, 575]
    .map((v, i) => [i, v])
    .concat([[11, 575]]),
};
assert.equal(total(report), 6870);
assert.equal(total({ ...report, penalty: 6870 }), 0);
assert.equal(total({ ...report, penalty: 74736 }), 0);
assert.equal(total({ ...report, penalty: 6869 }), 1);
assert.equal(total({ ...report, finds: 5 }), 6870);
assert.equal(total({ ...report, polite: 4 }), undefined);
const p = { spot: spots[2], zoom: 37, ideal: 37, pan: 0, tilt: 0 };
assert.equal(photoScore(126, p), 225);
assert.equal(photoScore(126, { ...p, clear: true }), 285);
assert.equal(photoScore(126, { ...p, clear: true, pan: 0.08 }), 150);
assert.ok(
  clearPeak(0, 126) !== clearPeak(2, 126) ||
    clearPeak(0, 126) !== clearPeak(4, 126),
);
console.log(
  "Verified trail mileage, hiker limits, clear-peak bonus, and scoreboard maximum.",
);
