import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
let p = await b.newPage({ viewport: { width: 1032, height: 668 } });
p.on("pageerror", console.log);
await p.route("**/src/main.js*", async (route) => {
  const r = await route.fetch();
  await route.fulfill({
    response: r,
    body: (await r.text()) + "\nwindow.test={s,change,act,frame,world};",
  });
});
await p.goto("http://localhost:5184");
await p.waitForFunction(() => window.test);
for (let d of [16, 20, 47, 60, 93, 126, 158, 198, 300, 310, 342, 368]) {
  await p.evaluate((d) => {
    let { s, change } = test;
    Object.assign(s, {
      d,
      routes: { 49: -1, 142: 1, 211: -1 },
      crossing: d > 93 ? 1 : 0,
    });
    change("walk");
    for (let n = 0; n < 5; n++) test.world.draw(s, 0, 0.13);
  }, d);
  await p.waitForTimeout(280);
  await p.screenshot({ path: "tests/d" + d + ".jpg" });
  if ([47, 310, 368].includes(d)) continue;
  await p.evaluate(() => test.act("camera"));
  await p.waitForTimeout(270);
  await p.screenshot({ path: "tests/p" + d + ".jpg" });
  await p.evaluate(() => test.act("back"));
}
await b.close();
