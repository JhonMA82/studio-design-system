
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";

const UPSTREAM = process.env.UPSTREAM_DIR || "/tmp/opencode/upstream/next-shadcn-admin-dashboard-baseui";
const PORT = 3101;
const BASE = "http://127.0.0.1:" + PORT;
const OUT = process.env.BASELINE_OUT || "/home/you/dev/studio-design-system/tests/visual/baselines";
const LIMIT = Number(process.env.CAPTURE_LIMIT || 0);
const VIEWPORTS = [
  { name: "1920x1080", width: 1920, height: 1080 },
  { name: "1440x900", width: 1440, height: 900 },
  { name: "1024x768", width: 1024, height: 768 },
  { name: "768x1024", width: 768, height: 1024 },
  { name: "390x844", width: 390, height: 844 },
];
const PRESETS = ["default", "brutalist", "soft-pop", "tangerine"];
const MODES = ["light", "dark"];
const ROUTES = [
  { slug: "dashboard-default", path: "/dashboard/default" },
  { slug: "dashboard-crm", path: "/dashboard/crm" },
  { slug: "dashboard-finance", path: "/dashboard/finance" },
  { slug: "dashboard-analytics", path: "/dashboard/analytics" },
  { slug: "dashboard-infrastructure", path: "/dashboard/infrastructure" },
  { slug: "dashboard-users", path: "/dashboard/users" },
  { slug: "dashboard-profile", path: "/dashboard/profile" },
  { slug: "auth-v1-login", path: "/auth/v1/login" },
  { slug: "landing", path: "/" },
];
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function waitServer(deadlineMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < deadlineMs) {
    try { const r = await fetch(BASE + "/dashboard/default"); if (r.status < 500) return true; } catch (e) {}
    await sleep(1000);
  }
  return false;
}
async function main() {
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-p", String(PORT)], { cwd: UPSTREAM, stdio: ["ignore", "pipe", "pipe"] });
  let serverLog = "";
  server.stdout.on("data", function (d) { serverLog += d.toString(); });
  server.stderr.on("data", function (d) { serverLog += d.toString(); });
  const manifest = { generatedAt: new Date().toISOString(), base: BASE, upstream: UPSTREAM, viewports: VIEWPORTS.map(function (v) { return v.name; }), presets: PRESETS, modes: MODES, routes: ROUTES.map(function (r) { return r.path; }), captures: [], failures: [], interactions: [], consoleErrors: [] };
  let browser = null;
  try {
    if (!(await waitServer(90000))) throw new Error("server did not start: " + serverLog.slice(-2000));
    const exe = process.env.CHROME_BIN || "/home/you/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
    browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
    let done = 0;
    outer:
    for (const preset of PRESETS) {
      for (const mode of MODES) {
        for (const vp of VIEWPORTS) {
          for (const route of ROUTES) {
            const file = preset + "-" + mode + "-" + route.slug + ".png";
            const dir = path.join(OUT, vp.name);
            await mkdir(dir, { recursive: true });
            const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, deviceScaleFactor: 1, colorScheme: mode });
            await ctx.addCookies([
              { name: "theme_mode", value: mode, url: BASE },
              { name: "theme_preset", value: preset, url: BASE },
            ]);
            const page = await ctx.newPage();
            const errs = [];
            page.on("pageerror", function (e) { errs.push(String(e)); });
            page.on("console", function (m) { if (m.type() === "error") errs.push(m.text()); });
            try {
              await page.goto(BASE + route.path, { waitUntil: "domcontentloaded", timeout: 45000 });
              await page.evaluate(function () { return document.fonts.ready; }).catch(function () {});
              await page.addStyleTag({ content: "*{animation:none!important;transition:none!important;scroll-behavior:auto!important}" }).catch(function () {});
              await page.waitForTimeout(1400);
              const probe = await page.evaluate(function () {
                const el = document.documentElement;
                return { preset: el.getAttribute("data-theme-preset"), mode: el.getAttribute("data-theme-mode"), dark: el.classList.contains("dark"), primary: getComputedStyle(el).getPropertyValue("--primary").trim() };
              });
              const okProbe = probe.preset === preset && probe.dark === (mode === "dark");
              await page.screenshot({ path: path.join(dir, file) });
              manifest.captures.push({ file: vp.name + "/" + file, preset: preset, mode: mode, viewport: vp.name, route: route.path, probe: probe, probeOk: okProbe, pageErrors: errs });
              if (!okProbe) manifest.failures.push({ file: file, reason: "probe mismatch", probe: probe });
              if (errs.length) manifest.consoleErrors.push({ file: file, errors: errs.slice(0, 5) });
            } catch (e) {
              manifest.failures.push({ file: file, reason: String(e).slice(0, 400) });
            }
            await ctx.close();
            done += 1;
            if (done % 20 === 0) console.log("captured " + done);
            if (LIMIT && done >= LIMIT) break outer;
          }
        }
      }
    }
    // Interactions (best effort, recorded): search dialog Ctrl+J and theme cycle button, 1920 default/light on /dashboard/default
    try {
      const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, colorScheme: "light" });
      await ctx.addCookies([{ name: "theme_mode", value: "light", url: BASE }, { name: "theme_preset", value: "default", url: BASE }]);
      const page = await ctx.newPage();
      await page.goto(BASE + "/dashboard/default", { waitUntil: "domcontentloaded", timeout: 45000 });
      await page.waitForTimeout(1800);
      await page.keyboard.press("Control+j");
      await page.waitForTimeout(900);
      await page.screenshot({ path: path.join(OUT, "1920x1080", "interaction-search-dialog.png") });
      manifest.interactions.push({ name: "search-dialog-ctrl-j", ok: true });
      await page.keyboard.press("Escape");
      await page.waitForTimeout(400);
      const btn = page.getByRole("button", { name: /Current theme:/ });
      await btn.click({ timeout: 5000 });
      await page.waitForTimeout(900);
      const after = await page.evaluate(function () { return document.documentElement.getAttribute("data-theme-mode"); });
      await page.screenshot({ path: path.join(OUT, "1920x1080", "interaction-theme-cycle.png") });
      manifest.interactions.push({ name: "theme-cycle-button", ok: after !== "light", afterMode: after });
      await ctx.close();
    } catch (e) {
      manifest.interactions.push({ name: "interactions", ok: false, error: String(e).slice(0, 400) });
    }
  } finally {
    if (browser) await browser.close().catch(function () {});
    server.kill("SIGTERM");
    await sleep(800);
    try { server.kill("SIGKILL"); } catch (e) {}
  }
  manifest.summary = { captured: manifest.captures.length, failures: manifest.failures.length, consoleErrorFiles: manifest.consoleErrors.length };
  await mkdir(OUT, { recursive: true });
  await writeFile(path.join(OUT, "manifest.json"), JSON.stringify(manifest, null, 2));
  console.log("DONE " + JSON.stringify(manifest.summary));
  if (manifest.failures.length > 0) process.exitCode = 2;
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
