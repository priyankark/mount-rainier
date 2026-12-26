import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({
  viewport: {
    width: Number(process.env.W) || 1340,
    height: Number(process.env.H) || 800,
  },
});
p.on("pageerror", console.log);
p.on("console", (m) => {
  if (m.type() === "error" || m.type() === "warning")
    console.log(m.text().slice(0, 400));
});
await p.goto("http://localhost:5184");
for (let [i, cmd] of process.argv.slice(2).entries()) {
  if (cmd !== "-") await p.evaluate(cmd);
  await p.waitForTimeout(i ? 1000 : 1950);
  await p.screenshot({
    path: "tests/" + (process.env.P || "view") + i + ".jpg",
    quality: 89,
  });
}
await b.close();
