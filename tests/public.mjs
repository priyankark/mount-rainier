import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (let [width, height] of [
    [390, 844],
    [1024, 700],
    [1440, 880],
  ]) {
    let p = await b.newPage({ viewport: { width, height } });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    const go = (a) =>
      p
        .locator('[data-act="' + a + '"]')
        .first()
        .click();
    const res = await p.goto("https://rainier-hike.vercel.app/");
    assert.equal(res.status(), 200);
    await p.waitForSelector(".hero");
    await p.waitForTimeout(980);
    await p.screenshot({ path: "tests/menu" + width + ".jpg", quality: 90 });
    await go("leaders");
    await p.waitForFunction(
      () =>
        document.querySelector("#leaders")?.textContent &&
        !document.querySelector("#leaders")?.textContent.includes("Loading"),
    );
    assert.ok(!/Couldn/.test(await p.locator("#leaders").textContent()));
    await go("back");
    await go("gear");
    await go("start");
    await p.waitForTimeout(900);
    await p.screenshot({ path: "tests/ui" + width + ".jpg", quality: 90 });
    await go("map");
    assert.equal(await p.locator("h2").textContent(), "Trail map");
    const bounds = await p.locator(".terrainMap").boundingBox();
    assert.ok(bounds.width > 200 && bounds.height > 140);
    await go("back");
    await go("view");
    await go("forward");
    await go("view");
    await go("album");
    assert.equal(await p.locator("h2").textContent(), "Photos");
    await go("back");
    await go("pause");
    await go("album");
    await go("back");
    await go("back");
    assert.deepEqual(errors, []);
    console.log(
      width,
      "verified home, leaderboard, map, first person, Photos and pause.",
    );
    await p.close();
  }
} finally {
  await b.close();
}
