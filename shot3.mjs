import { chromium } from "playwright";
import { pathToFileURL } from "url";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 500)));
page.on("console", (m) => {
  if (m.type() === "error") console.log("[console.error]", m.text().slice(0, 400));
});

await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href, {
  waitUntil: "load",
});
await page.waitForTimeout(1500);

const dump = async (label) => {
  const state = await page.evaluate(() => {
    const w = window;
    const s = w.__solar;
    if (!s) return { err: "no __solar" };
    const cam = s.viewport.camera;
    const ctr = s.viewport.controls;
    const out = {
      selectedPanel: document.querySelector("h2")?.textContent ?? null,
      camera: cam ? cam.position.toArray().map((v) => +v.toFixed(1)) : null,
      target: ctr ? ctr.target.toArray().map((v) => +v.toFixed(1)) : null,
      controlsNull: !ctr,
      days: +s.sim.days.toFixed(1),
      positions: {},
    };
    for (const [k, v] of Object.entries(s.viewport.positions)) {
      out.positions[k] = v.toArray().map((n) => +n.toFixed(1));
    }
    return out;
  });
  console.log("\n--- " + label + " ---");
  console.log(JSON.stringify(state, null, 1).slice(0, 1400));
};

await page.getByRole("button", { name: /start exploring/i }).click();
await page.waitForTimeout(2600);
await dump("after start (earth)");

await page.evaluate(() => {
  const b = [...document.querySelectorAll("button")].find(
    (x) => x.textContent?.trim().toLowerCase() === "neptune",
  );
  b?.click();
});
await page.waitForTimeout(4000);
await dump("after neptune");
await page.screenshot({ path: "shots/x-neptune.png" });

await browser.close();
