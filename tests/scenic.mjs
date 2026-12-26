import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const p = await b.newPage({ viewport: { width: 1100, height: 720 } });
  let errors = [];
  p.on("pageerror", (e) => {
    console.error(e);
    errors.push(e.message);
  });
  p.on("console", (m) => {
    if (m.type() === "error") console.log(m.text().slice(0, 480));
  });
  await p.route("**/src/main.js*", async (r) => {
    const d = await r.fetch();
    await r.fulfill({
      response: d,
      body:
        (await d.text()) +
        "\nwindow.test={s,world,act,change,board,render,get photo(){return photo}};",
    });
  });
  await p.goto("http://localhost:5184/");
  await p.waitForFunction(() => window.test);
  const jump = async (d) =>
    p.evaluate((d) => {
      const { s, change, world } = test;
      Object.assign(s, {
        d,
        routes: { 49: 1, 142: -1, 211: 1 },
        crossing: 1,
        bear: "cross",
        lane: 0,
      });
      change("walk");
      for (let n = 0; n < 3; n++) world.draw(s, 0, 0.25);
    }, d);
  const key = (k) => p.keyboard.press(k);
  const shot = async (n) => {
    await p.waitForTimeout(300);
    await p.screenshot({ path: "tests/scene" + n + ".jpg", quality: 90 });
  };
  for (const d of [8, 41, 133, 215, 335]) {
    await jump(d);
    await shot("trail" + d);
    assert.equal(await p.locator('[data-act="find"]').count(), 0);
    await key("e");
    assert.equal(await p.evaluate(() => test.s.score), 0);
  }
  await jump(51);
  await shot("friend");
  await key("y");
  await p.waitForFunction(() => test.s.polite === 1);
  await key("y");
  assert.equal(await p.evaluate(() => test.s.score), 30);
  await jump(115);
  await key("m");
  await shot("map");
  await key("Escape");
  await key("v");
  await shot("rock");
  await p.mouse.move(488, 346);
  await p.mouse.down();
  await p.mouse.move(857, 396);
  await p.mouse.up();
  assert.ok(Math.abs(await p.evaluate(() => test.s.look)) > 1);
  await shot("side");
  await key("f");
  await key("v");
  await jump(126);
  await key("c");
  await key("f");
  await key("=");
  for (let clear of [false, true]) {
    await p.waitForFunction((c) => test.photo?.clear === c, clear, {
      timeout: 15000,
    });
    await shot(clear ? "clear" : "cloudy");
    await p.waitForFunction((c) => test.photo?.clear === c, clear, {
      timeout: 15000,
    });
    await p.evaluate(() => test.act("snap"));
    console.log(
      await p.evaluate(() => [
        test.s.score,
        test.s.photos.map((p) => [p.pts, p.clear]),
      ]),
    );
    if (!clear) {
      await key("c");
      await key("f");
      await key("=");
    }
  }
  assert.equal(await p.evaluate(() => test.s.photos.length), 1);
  assert.equal(await p.evaluate(() => test.s.score), 315);
  await jump(154);
  await shot("ridge");
  await key("v");
  await jump(304);
  await shot("bridge");
  await jump(342);
  await shot("sun");
  await p.setViewportSize({ width: 390, height: 844 });
  await jump(52);
  await shot("mobile");
  await key("m");
  await shot("mobileMap");
  assert.deepEqual(errors, []);
  console.log(
    "Passed unobstructed trail, hiker courtesy, map, first-person look, cloud timing and best photo scoring.",
  );
} finally {
  await b.close();
}
