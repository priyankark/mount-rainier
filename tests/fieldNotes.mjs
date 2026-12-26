import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spots, forks } from "../src/route.js";
import { wildlife } from "../src/sightings.js";
import { fieldNotes } from "../src/fieldNotes.js";
const subjects = [
  ...spots,
  ...forks.map((f) => ({ name: f.bonus, at: f.at + 16 })),
  ...wildlife,
];
assert.deepEqual(
  Object.keys(fieldNotes).sort(),
  subjects.map((o) => o.name).sort(),
);
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    viewport: { width: 1180, height: 750 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route("**/src/main.js*", async (r) => {
    const response = await r.fetch();
    await r.fulfill({
      response,
      body: (await response.text()) + "\nwindow.play={s,change,act,wildlife};",
    });
  });
  await page.goto("http://127.0.0.1:5184/");
  await page.waitForFunction(() => window.play);
  const photo = async (o) => {
    await page.evaluate(({ at, name, type }) => {
      const { s, act, change, wildlife } = play;
      Object.assign(s, {
        d: at,
        sightings: wildlife.filter((w) => w.name === name),
        routes: { 49: -1, 142: 1, 211: -1 },
        bear: type === "bear" ? null : "cross",
      });
      change(type === "bear" ? "bear" : "walk");
      act("camera");
      act("center");
      act("in");
    }, o);
    await page.waitForTimeout(220);
    await page.keyboard.press("Space");
    assert.equal(
      await page.locator(".fieldText").innerText(),
      fieldNotes[o.name].fact,
    );
  };
  const shot = async (name) =>
    page.screenshot({ path: "tests/notes-" + name + ".jpg", quality: 89 });
  for (const [i, o] of subjects.entries()) {
    await photo(o);
    if (i === 1 || i === 2) await shot("spot" + i);
  }
  await page.keyboard.press("g");
  assert.equal(await page.locator(".journalEntry").count(), 14);
  assert.equal(await page.locator(".journalEntry small").count(), 14);
  assert.equal(
    await page
      .locator('.journalEntry .source[href^="https://www.nps.gov/"]')
      .count(),
    14,
  );
  await shot("album");
  await page.keyboard.press("Escape");
  for (const [width, height] of [
    [390, 844],
    [320, 568],
    [844, 390],
    [667, 375],
  ]) {
    await page.setViewportSize({ width, height });
    await photo(subjects[9]);
    await page.waitForTimeout(310);
    await shot(width + "pika");
    assert.ok(
      await page
        .locator(".fieldCard")
        .evaluate(
          (el) =>
            el.getBoundingClientRect().bottom <
            document.querySelector(".dock").getBoundingClientRect().top,
        ),
    );
    await page.locator("[data-act=dismissNote]").click();
    assert.equal(await page.locator(".fieldCard").count(), 0);
    await photo(spots[1]);
    await page.waitForTimeout(310);
    await shot(width + "bear");
    await page.locator("[data-act=cross]").click();
  }
  await page.reload();
  await page.locator("[data-act=album]").click();
  assert.equal(await page.locator(".journalEntry").count(), 14);
  await page.setViewportSize({ width: 390, height: 844 });
  await shot("saved");
  assert.deepEqual(errors, []);
  console.log(
    "All 14 field notes matched after shooting. Verified sources, elevation, dismissal, bear crossing and persisted journal.",
  );
} finally {
  await browser.close();
}
