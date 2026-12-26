import { chromium } from "playwright";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: { width: 1050, height: 710 },
  offline: true,
});
let errors = [];
p.on("pageerror", (e) => errors.push(e));
const btn = (k) => p.locator("[data-act=" + k + "]").first();
try {
  await p.goto(pathToFileURL("dist/index.html").href);
  await btn("help").click();
  await btn("back").last().click();
  await btn("gear").click();
  await btn("gear0").click();
  await btn("start").click();
  await btn("auto").click();
  await p.waitForFunction(
    () =>
      document
        .querySelector('[data-act="auto"]')
        ?.textContent.includes("Hike") &&
      document.querySelector(".hint")?.textContent.includes("marmot"),
  );
  await btn("camera").click();
  await btn("center").click();
  await btn("in").click();
  await btn("snap").click();
  const fact = await p.locator(".fieldCard .fieldText").textContent();
  assert.match(fact, /whistle pig/);
  await btn("album").click();
  await p.waitForSelector(".album img");
  assert.equal(await p.locator(".journalEntry .fieldText").textContent(), fact);
  let data = await p
    .locator(".album img")
    .first()
    .evaluate((el) => [el.naturalWidth, el.naturalHeight, el.src.slice(0, 21)]);
  assert.ok(
    data[0] > 500 && data[1] > 400 && data[2].startsWith("data:image/jpeg"),
  );
  const dl = p.waitForEvent("download");
  await p.locator(".album a").first().click();
  assert.equal((await dl).suggestedFilename(), "Hoary marmot.jpg");
  await btn("back").click();
  await btn("pause").click();
  await btn("reset").click();
  await btn("title").click();
  assert.ok(await btn("gear").isVisible());
  assert.deepEqual(errors, []);
  console.log(
    "Offline game, shoe selection, auto-hike, camera, photo download, pause and reset passed.",
  );
} finally {
  await b.close();
}
