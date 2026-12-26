import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1120, height: 700 } });
  p.on("pageerror", console.error);
  await p.route("**/src/main.js*", async (route) => {
    let r = await route.fetch();
    await route.fulfill({
      response: r,
      body: (await r.text()) + "\nwindow.test={s,change,act,world,wildlife};",
    });
  });
  await p.goto("http://127.0.0.1:5184/");
  await p.waitForFunction(() => window.test);
  for (let i = 0; i < 5; i++) {
    await p.evaluate((i) => {
      let { s, change, world, wildlife } = test;
      let o = wildlife[i];
      Object.assign(s, {
        d: o.at,
        sightings: [o],
        routes: { 49: 1, 142: -1, 211: 1 },
        bear: "cross",
        crossing: 1,
      });
      change("walk");
      for (let j = 0; j < 4; j++) world.draw(s, 0.7, 0.24);
    }, i);
    await p.waitForTimeout(280);
    await p.screenshot({ path: "tests/rareWalk" + i + ".jpg" });
    for (let key of ["c", "f", "="]) await p.keyboard.press(key);
    await p.waitForFunction(() =>
      document.querySelector("#feedback")?.textContent.includes("+100 pose"),
    );
    await p.screenshot({ path: "tests/rareLens" + i + ".jpg" });
    await p.keyboard.press("Space");
    let earned = await p.evaluate(() => test.s.score);
    assert.ok(earned >= (i + 1) * 475);
    await p.keyboard.press("c");
    await p.keyboard.press("Space");
    assert.equal(await p.evaluate(() => test.s.score), earned);
  }
  await p.locator(".galleryBtn").click();
  await p.waitForSelector(".album img");
  assert.equal(await p.locator(".album img").count(), 5);
  await p.reload();
  await p.locator("[data-act=album]").click();
  assert.equal(await p.locator(".album img").count(), 5);
  await p.screenshot({ path: "tests/rareBest.jpg" });
  await p.evaluate(() => test.change("done"));
  await p.screenshot({ path: "tests/rareEnd.jpg" });
  console.log(
    "All five rare species, pose bonuses, duplicate prevention and gallery persistence checked.",
  );
} finally {
  await b.close();
}
