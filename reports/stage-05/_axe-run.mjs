import { chromium } from 'playwright-core';
import { readFileSync } from 'node:fs';
const BASE = process.env.BASE_URL;
const axeSource = readFileSync('/home/you/dev/studio-design-system/node_modules/axe-core/axe.min.js', 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--no-sandbox'] });
const pages = ['/dashboard/default', '/dashboard/customers', '/dashboard/gallery', '/dashboard/theme-studio'];
const results = [];
for (const route of pages) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 45000 });
  await page.waitForTimeout(2600);
  await page.addStyleTag({ content: '*animation:none!important;transition:none!important' }).catch(function () {});
  await page.waitForTimeout(400);
  await page.evaluate(axeSource);
  const res = await page.evaluate(async function () { return await window.axe.run(document, { resultTypes: ['violations'] }); });
  results.push({ route: route, violations: res.violations.map(function (v) { return { id: v.id, impact: v.impact, nodes: v.nodes.length }; }) });
  await page.close();
}
await browser.close();
console.log(JSON.stringify(results));