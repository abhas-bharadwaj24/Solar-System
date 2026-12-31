import { chromium } from "playwright";
import { pathToFileURL } from "url";

const browser = await chromium.launch({ args: ["--use-gl=angle"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
page.on("console", (m) => console.log("[console]", m.type(), m.text().slice(0, 300)));
page.on("pageerror", (e) => console.log("[pageerror]", e.message.slice(0, 600)));

const url = pathToFileURL(process.cwd() + "/dist/index.html").href;
await page.goto(url, { waitUntil: "load" });
await page.waitForTimeout(2500);
await page.screenshot({ path: "shots/01-overview.png" });

// dismiss welcome
await page.getByRole("button", { name: /start exploring/i }).click();
await page.waitForTimeout(4000);
await page.screenshot({ path: "shots/02-earth.png" });

// open search and pick Saturn
await page.mouse.click(180, 120);
await page.keyboard.type("saturn");
await page.waitForTimeout(700);
await page.keyboard.press("Enter");
await page.waitForTimeout(4500);
await page.screenshot({ path: "shots/03-saturn.png" });

// zoom out to overview via reset
await page.getByRole("button", { name: /reset to overview/i }).click();
await page.waitForTimeout(3500);
await page.screenshot({ path: "shots/04-reset.png" });

// speed up time
await page.mouse.click(200, 830);
await page.screenshot({ path: "shots/05-time.png" });

await browser.close();
console.log("done");
