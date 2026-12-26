import { chromium } from "playwright";
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
await mkdir("masters", { recursive: true });
const b = await chromium.launch({ channel: "chrome" });
try {
  const p = await b.newPage({ viewport: { width: 870, height: 540 } });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.text().includes("audio unavailable")) errors.push(m.text());
  });
  await p.addInitScript(() => {
    window.treads = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      if (Math.abs(this.buffer.duration - 4) < 0.01)
        treads.push([this.context.currentTime, args[1]]);
      return start.apply(this, args);
    };
  });
  await p.route("**/src/main.js*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()) + "\nwindow.runState=s;",
    });
  });
  await p.route("**/src/sound.js*", async (route) => {
    const response = await route.fetch();
    await route.fulfill({
      response,
      body: (await response.text()).replace(
        "ctx = new AudioContext();",
        `
ctx=new AudioContext();
const dest=ctx.createMediaStreamDestination();
const connect=AudioNode.prototype.connect;
AudioNode.prototype.connect=function(d,...rest){
 if(d===ctx.destination)connect.call(this,dest);
 return connect.call(this,d,...rest);
};
songs.forEach(el=>ctx.createMediaElementSource(el).connect(ctx.destination));
const rec=new MediaRecorder(dest.stream);
window.take=new Promise(ok=>rec.ondataavailable=async ev=>ok(Array.from(new Uint8Array(await ev.data.arrayBuffer()))));
window.record=()=>rec.start();window.finishTake=()=>rec.stop();`,
      ),
    });
  });
  await p.goto("http://127.0.0.1:5184");
  await p.locator("[data-act=gear]").click();
  await p.locator("[data-act=start]").click();
  await p.evaluate(() => {
    Object.assign(runState, {
      d: 104,
      bear: "cross",
      routes: { 49: 1 },
      energy: 80,
      sightings: [],
      crossing: 1,
    });
  });
  await p.waitForTimeout(500);
  await p.evaluate(() => record());
  await p.keyboard.down("w");
  await p.waitForFunction(() => treads.length >= 9);
  await p.keyboard.up("w");
  await p.waitForTimeout(620);
  const times = await p.evaluate(() => {
    finishTake();
    return treads;
  });
  for (let i = 0; i < times.length; i++)
    assert.ok(
      !times.slice(Math.max(0, i - 4), i).some((t) => t[1] === times[i][1]),
    );
  await writeFile(
    "tests/boots.webm",
    Buffer.from(await p.evaluate(() => take)),
  );
  await p.keyboard.down("Shift");
  await p.keyboard.down("w");
  await p.waitForFunction((n) => treads.length >= n + 4, times.length);
  await p.keyboard.up("w");
  await p.keyboard.up("Shift");
  await p.waitForTimeout(250);
  const n = await p.evaluate(() => treads.length);
  await p.waitForTimeout(500);
  assert.equal(await p.evaluate(() => treads.length), n);
  assert.deepEqual(errors, []);
  console.log(
    "Passed varied walking, running and stopping on stone.",
    times.map((t) => t[0].toFixed(2)),
  );
} finally {
  await b.close();
}
