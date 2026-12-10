
import { chromium } from "playwright-core";
import { readFile } from "node:fs/promises";
const BASE = process.env.BASE_URL || "http://127.0.0.1:3101";
const LABEL = process.env.APP_LABEL || "next";
const EXPORT_OUT = process.env.EXPORT_OUT || "";
const IMPORT_FILE = process.env.IMPORT_FILE || "";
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
  let customId = "";
  try {
    await page.goto(BASE + "/dashboard/theme-studio", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(2000);
    record("studio-loads", await page.getByTestId("theme-studio-root").isVisible(), "");
    await page.getByTestId("btn-duplicate-theme").click({ timeout: 8000 });
    await page.waitForTimeout(900);
    customId = await page.evaluate(function () {
      try { const list = JSON.parse(window.localStorage.getItem("studio:themes") || "[]"); return list.length ? list[list.length - 1].id : ""; } catch (e) { return ""; }
    });
    record("duplicate-creates-custom", customId.length > 0, "id=" + customId);
    await page.getByTestId("color-primary").fill("#ff0000");
    await page.getByTestId("preview-dark").click();
    await page.waitForTimeout(400);
    await page.getByTestId("color-primary").fill("#00ff00");
    await page.getByTestId("preview-light").click();
    await page.getByTestId("token-radius").fill("0.9rem");
    await page.getByTestId("select-density").selectOption("comfortable");
    await page.getByTestId("select-layout").selectOption("topnav");
    // contrast warning: foreground == background in light draft
    await page.getByTestId("token-foreground").fill("#ffffff");
    await page.waitForTimeout(600);
    const warnText = await page.getByTestId("contrast-warnings").innerText();
    record("contrast-warning-shown", warnText.indexOf("foreground/background") >= 0, warnText.slice(0, 120));
    await page.getByTestId("token-foreground").fill("#000000");
    await page.waitForTimeout(400);
    // undo reverts last token change (foreground restore)
    const beforeUndo = await page.getByTestId("token-foreground").inputValue();
    await page.keyboard.press("Control+z");
    await page.waitForTimeout(500);
    const afterUndo = await page.getByTestId("token-foreground").inputValue();
    record("undo-reverts", beforeUndo !== afterUndo, beforeUndo + " -> " + afterUndo);
    // cancel discards unsaved change
    await page.getByTestId("token-primary").fill("#0000ff");
    await page.getByTestId("btn-cancel-theme").click();
    await page.waitForTimeout(600);
    const afterCancel = await page.getByTestId("token-primary").inputValue();
    record("cancel-discards", afterCancel !== "#0000ff", "primary=" + afterCancel);
    // re-apply desired values then save
    await page.getByTestId("color-primary").fill("#ff0000");
    await page.getByTestId("preview-dark").click();
    await page.getByTestId("color-primary").fill("#00ff00");
    await page.getByTestId("preview-light").click();
    await page.getByTestId("token-radius").fill("0.9rem");
    await page.getByTestId("select-density").selectOption("comfortable");
    await page.getByTestId("select-layout").selectOption("topnav");
    await page.getByTestId("branding-name").fill("Acme Studio");
    await page.getByTestId("btn-save-branding").click();
    await page.waitForTimeout(900);
    const brandVisible = await page.getByText("Acme Studio").first().isVisible().catch(function () { return false; });
    record("branding-name-applied", brandVisible, "");
    await page.getByTestId("btn-save-theme").click();
    await page.waitForTimeout(1000);
    const cookies = await ctx.cookies(BASE);
    const presetCookie = cookies.find(function (c) { return c.name === "theme_preset"; });
    record("save-persists-preset-cookie", !!presetCookie && presetCookie.value === customId, presetCookie ? presetCookie.value : "none");
    const densityAttr = await page.evaluate(function () { return document.documentElement.getAttribute("data-density"); });
    record("save-persists-density", densityAttr === "comfortable", String(densityAttr));
    // invalid import rejected
    await page.getByTestId("input-import-file").setInputFiles({ name: "evil.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ schemaVersion: 1, id: "Bad ID!", name: "Evil", tokens: { light: { primary: "url(https://evil.example)" }, dark: {}, shared: {} } })) });
    await page.waitForTimeout(800);
    const errText = await page.getByTestId("studio-error").innerText().catch(function () { return ""; });
    record("invalid-import-rejected", errText.indexOf("Import rejected") >= 0, errText.slice(0, 120));
    // reload: custom tokens + topnav layout persist
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);
    const probe = await page.evaluate(function () {
      const el = document.documentElement;
      return { preset: el.getAttribute("data-theme-preset"), primary: el.style.getPropertyValue("--primary").trim(), layout: el.getAttribute("data-layout") };
    });
    record("reload-custom-theme", probe.preset === customId && probe.primary === "#ff0000", JSON.stringify(probe));
    const topNavVisible = await page.getByTestId("top-nav").isVisible().catch(function () { return false; });
    record("layout-topnav-applied", topNavVisible && probe.layout === "topnav", "topnav=" + topNavVisible);
    // export json
    if (EXPORT_OUT) {
      const downloadPromise = page.waitForEvent("download", { timeout: 10000 });
      await page.getByTestId("btn-export-json").click();
      const download = await downloadPromise;
      await download.saveAs(EXPORT_OUT);
      const exported = JSON.parse(await readFile(EXPORT_OUT, "utf8"));
      record("export-json-valid", exported.schemaVersion === 1 && exported.id === customId && exported.tokens.light.primary === "#ff0000", exported.id);
    } else {
      record("export-json-valid", true, "skipped (EXPORT_OUT unset)");
    }
    // valid import from another implementation
    if (IMPORT_FILE) {
      await page.getByTestId("input-import-file").setInputFiles(IMPORT_FILE);
      await page.waitForTimeout(1200);
      const importedPrimary = await page.getByTestId("token-primary").inputValue().catch(function () { return ""; });
      record("cross-app-import", importedPrimary === "#ff0000", "primary=" + importedPrimary);
    } else {
      record("cross-app-import", true, "skipped (IMPORT_FILE unset)");
    }
    // Stage 3.1 completions: create blank, apply builtin + system mode
    await page.getByTestId("btn-new-theme").click();
    await page.waitForTimeout(900);
    const blankId = await page.evaluate(function () { try { const list = JSON.parse(window.localStorage.getItem("studio:themes") || "[]"); return list.length ? list[list.length - 1].id : ""; } catch (e) { return ""; } });
    record("create-blank-theme", blankId.length > 0, "id=" + blankId);
    await page.getByTestId("theme-item-default").click();
    await page.waitForTimeout(600);
    await page.getByTestId("select-mode").selectOption("system");
    await page.getByTestId("btn-apply-builtin").click();
    await page.waitForTimeout(900);
    const cookies2 = await ctx.cookies(BASE);
    const modeCookie = cookies2.find(function (c) { return c.name === "theme_mode"; });
    const presetCookie2 = cookies2.find(function (c) { return c.name === "theme_preset"; });
    record("apply-builtin-system-mode", !!modeCookie && modeCookie.value === "system" && !!presetCookie2 && presetCookie2.value === "default", (modeCookie ? modeCookie.value : "none") + "/" + (presetCookie2 ? presetCookie2.value : "none"));
    await page.getByTestId("preview-both").click();
    await page.waitForTimeout(700);
    const bothCount = await page.locator('[data-testid="scoped-preview"]').count();
    record("preview-both", bothCount === 2, "count=" + bothCount);
    await page.locator('[data-testid="theme-item-' + blankId + '"]').click();
    await page.waitForTimeout(700);
    await page.getByTestId("tok-text-scale").fill("1.15");
    await page.getByTestId("select-motion").selectOption("reduced");
    await page.getByTestId("btn-save-theme").click();
    await page.waitForTimeout(1200);
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(2000);
    const scaleProbe = await page.evaluate(function () { return { fs: getComputedStyle(document.body).fontSize, motion: document.documentElement.getAttribute("data-motion") }; });
    record("text-scale-applied", scaleProbe.fs === "18.4px", JSON.stringify(scaleProbe));
    record("motion-reduced-applied", scaleProbe.motion === "reduced", JSON.stringify(scaleProbe));
    record("no-pageerrors", errors.length === 0, errors.join(" | ").slice(0, 300));
  } catch (e) {
    record("scenario-exception", false, String(e).slice(0, 700));
  }
  await browser.close();
  const passed = results.filter(function (r) { return r.ok; }).length;
  console.log("SUMMARY " + LABEL + " " + passed + "/" + results.length);
  const fs = await import("node:fs/promises");
  await fs.writeFile(process.env.SCENARIO_OUT || ("/home/you/dev/studio-design-system/reports/stage-02/stage3-" + LABEL + ".json"), JSON.stringify({ app: LABEL, base: BASE, passed: passed, total: results.length, customId: customId, results: results, pageErrors: errors }, null, 2));
  if (passed !== results.length) process.exitCode = 2;
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
