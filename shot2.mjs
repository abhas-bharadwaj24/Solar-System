import { chromium } from "playwright";
import { pathToFileURL } from "url";

const targets = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 400)));

await page.goto(pathToFileURL(process.cwd() + "/dist/index.html").href, {
  waitUntil: "load",
});
await page.waitForTimeout(1500);
await page.getByRole("button", { name: /start exploring/i }).click();
await page.waitForTimeout(800);

for (const id of targets) {
  // hide the UI so the scene fills the frame
  await page.evaluate(() => {
    document.querySelectorAll("body *").forEach((el) => {
      const s = getComputedStyle(el);
      if (s.position === "fixed" || s.zIndex > 5) el.style.opacity = "0";
    });
  });
  // click the chip for this body
  const clicked = await page.evaluate((id) => {
    const btns = [...document.querySelectorAll("button")];
    const b = btns.find((x) => x.textContent?.trim().toLowerCase() === id);
    if (b) {
      b.click();
      return true;
    }
    return false;
  }, id);
  await page.waitForTimeout(3500);
  await page.screenshot({ path: `shots/t-${id}.png` });
  console.log(id, clicked ? "clicked" : "NOT FOUND");
  await page.evaluate(() => {
    document.querySelectorAll("body *").forEach((el) => {
      el.style.opacity = "";
    });
  });
}
await browser.close();
