
import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
const BASE = process.env.BASE_URL;
const ROUTES = (process.env.AXE_ROUTES || "/dashboard/customers,/dashboard/gallery,/dashboard/theme-studio").split(",");
const axeSource = readFileSync("/home/you/dev/studio-design-system/node_modules/axe-core/axe.min.js", "utf8");
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ["--no-sandbox"] });
for (const route of ROUTES) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(1800);
  await page.evaluate(axeSource);
  const res = await page.evaluate(async function () { return await window.axe.run(document, { resultTypes: ["violations"] }); });
  console.log("PAGE " + route);
  for (const v of res.violations) {
    if (v.impact !== "critical" && v.impact !== "serious") continue;
    console.log(" " + v.id + " (" + v.impact + ") x" + v.nodes.length);
    for (const n of v.nodes.slice(0, 6)) console.log("   - " + JSON.stringify(n.target) + " :: " + String(n.html).slice(0, 420));
  }
  await page.close();
}
await browser.close();
