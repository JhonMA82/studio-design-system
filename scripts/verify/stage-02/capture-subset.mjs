
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
const APP_DIR = process.env.APP_DIR;
const OUT = process.env.BASELINE_OUT;
const PORT = Number(process.env.PORT || 3102);
const BASE = "http://127.0.0.1:" + PORT;
const ROUTES = ["/dashboard/default", "/dashboard/crm", "/dashboard/finance", "/dashboard/analytics", "/dashboard/infrastructure", "/dashboard/users", "/dashboard/profile", "/auth/v1/login", "/"];
function slug(p) { return p === "/" ? "landing" : p.replace(/^\//, "").replaceAll("/", "-"); }
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function waitServer() {
  for (let i = 0; i < 90; i++) {
    try { const r = await fetch(BASE + "/dashboard/default"); if (r.status < 500) return true; } catch (e) {}
    await sleep(1000);
  }
  return false;
}
async function main() {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { cwd: APP_DIR, stdio: ["ignore", "pipe", "pipe"] });
  let browser = null;
  const captures = [];
  try {
    if (!(await waitServer())) throw new Error("server timeout");
    const exe = process.env.CHROME_BIN || "/home/you/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
    browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
    for (const preset of ["default", "brutalist"]) {
      for (const mode of ["light", "dark"]) {
        for (const route of ROUTES) {
          const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: mode });
          await ctx.addCookies([{ name: "theme_mode", value: mode, url: BASE }, { name: "theme_preset", value: preset, url: BASE }]);
          const page = await ctx.newPage();
          await page.goto(BASE + route, { waitUntil: "domcontentloaded", timeout: 45000 });
          await page.evaluate(function () { return document.fonts.ready; }).catch(function () {});
          await page.addStyleTag({ content: "*{animation:none!important;transition:none!important}" }).catch(function () {});
          await page.waitForTimeout(1500);
          const dir = path.join(OUT, "1920x1080");
          await mkdir(dir, { recursive: true });
          const file = preset + "-" + mode + "-" + slug(route) + ".png";
          await page.screenshot({ path: path.join(dir, file) });
          captures.push(file);
          await ctx.close();
        }
      }
    }
  } finally {
    if (browser) await browser.close().catch(function () {});
    server.kill("SIGTERM");
    await sleep(600);
    try { server.kill("SIGKILL"); } catch (e) {}
  }
  await writeFile(path.join(OUT, "manifest-subset.json"), JSON.stringify({ captures: captures }, null, 2));
  console.log("CAPTURED " + captures.length);
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
