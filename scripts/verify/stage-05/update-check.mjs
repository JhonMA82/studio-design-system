
import { spawn } from "node:child_process";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { chromium } from "playwright-core";

const APP_DIR = process.env.APP_DIR || "/home/you/.cache/studio-clean-stage5/update-next";
const PORT = Number(process.env.PORT || 3105);
const BASE = "http://127.0.0.1:" + PORT;
const EXPORT_FILE = process.env.EXPORT_THEME || "/home/you/dev/studio-design-system/reports/stage-02/theme-export-next.json";
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function waitHttp(url) {
  for (let i = 0; i < 90; i++) {
    try { const r = await fetch(url); if (r.status < 500) return true; } catch (e) {}
    await sleep(1000);
  }
  return false;
}
async function main() {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { cwd: APP_DIR, stdio: ["ignore", "pipe", "pipe"] });
  const results = [];
  function record(name, ok, detail) { results.push({ name: name, ok: ok, detail: detail || "" }); console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " :: " + detail : "")); }
  let browser = null;
  try {
    if (!(await waitHttp(BASE + "/dashboard/default"))) throw new Error("update app server timeout");
    const exe = process.env.CHROME_BIN || "/home/you/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
    browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await ctx.newPage();
    const errors = [];
    page.on("pageerror", function (e) { errors.push(String(e)); });
    await page.goto(BASE + "/dashboard/invoices-lite", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1500);
    const domainText = await page.locator("body").innerText();
    record("domain-module-preserved", domainText.indexOf("Invoices Lite (domain module)") >= 0, "");
    record("custom-name-preserved", domainText.indexOf("Acme Admin") >= 0, "");
    const exported = JSON.parse(readFileSync(EXPORT_FILE, "utf8"));
    await page.goto(BASE + "/dashboard/default", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1200);
    await page.evaluate(function (themeJson) {
      window.localStorage.setItem("studio:themes", JSON.stringify([themeJson]));
    }, exported);
    await ctx.addCookies([{ name: "theme_preset", value: exported.id, url: BASE }]);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1800);
    const probe = await page.evaluate(function () {
      const el = document.documentElement;
      return { preset: el.getAttribute("data-theme-preset"), primary: el.style.getPropertyValue("--primary").trim(), layout: el.getAttribute("data-layout"), density: el.getAttribute("data-density") };
    });
    record("custom-theme-migrated", probe.preset === exported.id && probe.primary === "#ff0000", JSON.stringify(probe));
    record("new-prefs-defaulted", probe.layout === "classic" && probe.density === "normal", JSON.stringify(probe));
    await page.goto(BASE + "/dashboard/customers", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1500);
    record("stage4-module-present", await page.getByTestId("data-table").isVisible().catch(function () { return false; }), "");
    record("no-pageerrors", errors.length === 0, errors.join(" | ").slice(0, 300));
  } catch (e) {
    record("exception", false, String(e).slice(0, 600));
  } finally {
    if (browser) await browser.close().catch(function () {});
    server.kill("SIGTERM");
    await sleep(600);
    try { server.kill("SIGKILL"); } catch (e) {}
  }
  const passed = results.filter(function (r) { return r.ok; }).length;
  console.log("SUMMARY update " + passed + "/" + results.length);
  mkdirSync("/home/you/dev/studio-design-system/reports/stage-05", { recursive: true });
  writeFileSync("/home/you/dev/studio-design-system/reports/stage-05/update-check.json", JSON.stringify({ passed: passed, total: results.length, results: results }, null, 2) + "\n");
  if (passed !== results.length) process.exitCode = 2;
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
