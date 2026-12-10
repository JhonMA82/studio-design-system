
import { chromium } from "playwright-core";
const BASE = process.env.BASE_URL || "http://127.0.0.1:3101";
const LABEL = process.env.APP_LABEL || "app";
const ROUTE = process.env.CHECK_ROUTE || "/dashboard/default";
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function main() {
  const exe = process.env.CHROME_BIN || "/home/you/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
  const browser = await chromium.launch({ executablePath: exe, args: ["--no-sandbox"] });
  const results = [];
  function record(name, ok, detail) { results.push({ name: name, ok: ok, detail: detail || "" }); console.log((ok ? "PASS " : "FAIL ") + name + (detail ? " :: " + detail : "")); }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", function (e) { errors.push(String(e)); });
  async function attrs() {
    return page.evaluate(function () {
      const el = document.documentElement;
      return {
        preset: el.getAttribute("data-theme-preset"),
        mode: el.getAttribute("data-theme-mode"),
        font: el.getAttribute("data-font"),
        sidebarVariant: el.getAttribute("data-sidebar-variant"),
        sidebarCollapsible: el.getAttribute("data-sidebar-collapsible"),
        contentLayout: el.getAttribute("data-content-layout"),
        navbarStyle: el.getAttribute("data-navbar-style"),
        dark: el.classList.contains("dark"),
        primary: getComputedStyle(el).getPropertyValue("--primary").trim(),
      };
    });
  }
  try {
    await page.goto(BASE + ROUTE, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(2000);
    let a = await attrs();
    record("initial-load", a.preset === "default" && a.mode === "light", JSON.stringify(a));
    // open layout controls popover (Settings icon button in header)
    const trigger = page.locator("header button:has(svg.lucide-settings)").first();
    await trigger.click({ timeout: 8000 });
    await page.waitForTimeout(900);
    const popText = await page.locator("body").innerText();
    record("layout-controls-open", popText.indexOf("Theme Preset") >= 0, "");
    async function ensureControls() { const vis = await page.locator("button[aria-label=\"Toggle dark\"]").first().isVisible().catch(function () { return false; }); if (!vis) { await trigger.click({ timeout: 8000 }); await page.waitForTimeout(900); } }
    // preset via select: click trigger showing current value, then option Brutalist
    await page.locator("button:has-text(\"Default\")").first().click({ timeout: 8000 });
    await page.waitForTimeout(700);
    await page.getByRole("option", { name: /Brutalist/ }).first().click({ timeout: 8000 });
    await page.waitForTimeout(700);
    a = await attrs();
    record("preset-change-brutalist", a.preset === "brutalist", JSON.stringify(a));
    // dark toggle in popover (reopen if the select closed it, observed on Laravel builds)
    await ensureControls();
    await page.locator("button[aria-label=\"Toggle dark\"]").click({ timeout: 8000 });
    await page.waitForTimeout(700);
    a = await attrs();
    record("mode-dark-toggle", a.mode === "dark" && a.dark === true, JSON.stringify(a));
    // font via second select (trigger shows Geist)
    await ensureControls();
    await page.locator("button:has-text(\"Geist\")").first().click({ timeout: 8000 });
    await page.waitForTimeout(700);
    await page.getByRole("option", { name: "Inter", exact: true }).first().click({ timeout: 8000 });
    await page.waitForTimeout(700);
    a = await attrs();
    const famOk = await page.evaluate(function () { return getComputedStyle(document.body).fontFamily.indexOf("Inter") >= 0; });
    record("font-change-inter", a.font === "inter" && famOk, JSON.stringify(a) + " familyInter=" + famOk);
    // sidebar variant floating + collapsible offcanvas + content full-width + navbar scroll
    await ensureControls();
    await page.locator("button[aria-label=\"Toggle floating\"]").click({ timeout: 8000 });
    await page.locator("button[aria-label=\"Toggle offcanvas\"]").click({ timeout: 8000 });
    await page.locator("button[aria-label=\"Toggle full-width\"]").click({ timeout: 8000 });
    await page.locator("button[aria-label=\"Toggle scroll\"]").click({ timeout: 8000 });
    await page.waitForTimeout(800);
    a = await attrs();
    record("layout-variant-floating", a.sidebarVariant === "floating", JSON.stringify(a));
    record("layout-offcanvas-fullwidth-scroll", a.sidebarCollapsible === "offcanvas" && a.contentLayout === "full-width" && a.navbarStyle === "scroll", JSON.stringify(a));
    // reload persistence
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);
    a = await attrs();
    record("reload-persistence", a.preset === "brutalist" && a.mode === "dark" && a.font === "inter" && a.sidebarVariant === "floating", JSON.stringify(a));
    // cross-tab: second page same context, cycle theme on first page (dark -> system), emulate dark on second
    const page2 = await ctx.newPage();
    await page2.goto(BASE + ROUTE, { waitUntil: "domcontentloaded", timeout: 45000 });
    await page2.waitForTimeout(1500);
    await page.getByRole("button", { name: /Current theme:/ }).click({ timeout: 8000 });
    await page.waitForTimeout(1200);
    const mode2 = await page2.evaluate(function () { return document.documentElement.getAttribute("data-theme-mode"); });
    record("cross-tab-sync", mode2 === "system", "page2 mode=" + mode2);
    // system + OS dark
    await page2.emulateMedia({ colorScheme: "dark" });
    await page.waitForTimeout(1200);
    const aSys = await page2.evaluate(function () { return document.documentElement.classList.contains("dark"); });
    record("system-mode-os-dark", aSys === true, "dark=" + aSys);
    await page2.close();
    // invalid cookie falls back to default on reload
    await ctx.addCookies([{ name: "theme_preset", value: "../../etc/passwd", url: BASE }]);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1800);
    a = await attrs();
    record("invalid-cookie-fallback", a.preset === "default", JSON.stringify(a));
    record("no-pageerrors", errors.length === 0, errors.join(" | ").slice(0, 400));
  } catch (e) {
    record("scenario-exception", false, String(e).slice(0, 600));
  }
  await browser.close();
  const passed = results.filter(function (r) { return r.ok; }).length;
  console.log("SUMMARY " + LABEL + " " + passed + "/" + results.length);
  const out = { app: LABEL, base: BASE, route: ROUTE, passed: passed, total: results.length, results: results, pageErrors: errors };
  const fs = await import("node:fs/promises");
  await fs.writeFile(process.env.SCENARIO_OUT || ("/home/you/dev/studio-design-system/reports/stage-02/scenarios-" + LABEL + ".json"), JSON.stringify(out, null, 2));
  if (passed !== results.length) process.exitCode = 2;
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
