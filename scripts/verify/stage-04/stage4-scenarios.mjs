
import { chromium } from "playwright-core";
const BASE = process.env.BASE_URL || "http://127.0.0.1:3101";
const LABEL = process.env.APP_LABEL || "next";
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
  try {
    await page.goto(BASE + "/dashboard/customers", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(2000);
    const demoVisible = await page.getByTestId("demo-banner").isVisible().catch(function () { return false; });
    record("customers-loads", await page.getByTestId("data-table").isVisible(), demoVisible ? "demo-localstorage-mode" : "backend-mode");
    // validation first: empty submit
    await page.getByTestId("btn-new-customer").click();
    await page.waitForTimeout(800);
    await page.getByTestId("resource-form").locator('button[type="submit"]').click();
    await page.waitForTimeout(600);
    const formText = await page.getByTestId("resource-form").innerText();
    record("create-validation-errors", formText.toLowerCase().indexOf("required") >= 0, formText.slice(0, 100));
    await page.getByTestId("resource-form").getByRole("button", { name: "Cancel" }).click();
    await page.waitForTimeout(600);
    // create Ada
    await page.getByTestId("btn-new-customer").click();
    await page.waitForTimeout(700);
    await page.getByTestId("customer-name-input").fill("Ada Lovelace");
    await page.getByTestId("customer-email-input").fill("ada@stage4.test");
    await page.getByTestId("customer-company-input").fill("Acme");
    await page.getByTestId("customer-status-select").selectOption("active");
    await page.getByTestId("resource-form").locator('button[type="submit"]').click();
    await page.waitForTimeout(1800);
    const afterCreate = await page.locator("body").innerText();
    record("create-customer", afterCreate.indexOf("Ada Lovelace") >= 0, "");
    // search narrows
    await page.getByTestId("data-table-search").fill("ada@stage4");
    await page.waitForTimeout(700);
    const searchText = await page.locator("body").innerText();
    record("search-filters", searchText.indexOf("Ada Lovelace") >= 0 && searchText.indexOf("Sarah Parker") < 0, "");
    await page.getByTestId("data-table-search").fill("zzz-no-match-xyz");
    await page.waitForTimeout(700);
    const emptyVisible = await page.getByTestId("empty-state").isVisible().catch(function () { return false; });
    record("empty-state-on-no-match", emptyVisible, "");
    await page.getByTestId("data-table-search").fill("");
    await page.waitForTimeout(600);
    // detail
    await page.getByRole("button", { name: "View Ada Lovelace" }).click();
    await page.waitForTimeout(800);
    const detailText = await page.getByTestId("customer-detail").innerText().catch(function () { return ""; });
    record("detail-shows-record", detailText.indexOf("ada@stage4.test") >= 0, detailText.slice(0, 100));
    await page.keyboard.press("Escape");
    await page.waitForTimeout(500);
    // edit company
    await page.getByRole("button", { name: "Edit Ada Lovelace" }).click();
    await page.waitForTimeout(700);
    await page.getByTestId("customer-company-input").fill("NewCo");
    await page.getByTestId("resource-form").locator('button[type="submit"]').click();
    await page.waitForTimeout(1500);
    const afterEdit = await page.locator("body").innerText();
    record("edit-persists", afterEdit.indexOf("NewCo") >= 0, "");
    // reload persistence (demo localStorage or backend DB)
    await page.reload({ waitUntil: "domcontentloaded" });
    await page.waitForTimeout(1800);
    const afterReload = await page.locator("body").innerText();
    record("reload-persistence", afterReload.indexOf("Ada Lovelace") >= 0 && afterReload.indexOf("NewCo") >= 0, "");
    // delete with confirmation
    await page.getByRole("button", { name: "Delete Ada Lovelace" }).click();
    await page.waitForTimeout(800);
    await page.getByRole("button", { name: "Delete customer", exact: true }).click();
    await page.waitForTimeout(1500);
    const viewBtns = await page.getByRole("button", { name: "View Ada Lovelace" }).count();
    record("delete-with-confirm", viewBtns === 0, "viewButtons=" + viewBtns);
    // gallery
    await page.goto(BASE + "/dashboard/gallery", { waitUntil: "domcontentloaded", timeout: 45000 });
    await page.waitForTimeout(1800);
    record("gallery-loads", await page.getByTestId("gallery-root").isVisible(), "");
    const galleryText = await page.locator("body").innerText();
    record("gallery-permission-gate", galleryText.indexOf("Gate: denied") >= 0 && galleryText.indexOf("Gate: allowed") >= 0, "");
    await page.getByTestId("gallery-form-name").fill("");
    await page.getByTestId("resource-form").locator('button[type="submit"]').first().click();
    await page.waitForTimeout(600);
    const galleryFormText = await page.getByTestId("resource-form").first().innerText();
    record("gallery-form-validation", galleryFormText.indexOf("Name is required") >= 0, "");
    await page.getByTestId("notification-center-button").first().click();
    await page.waitForTimeout(600);
    const notifVisible = await page.getByTestId("notification-panel").isVisible().catch(function () { return false; });
    record("notification-center-opens", notifVisible, "");
    record("no-pageerrors", errors.length === 0, errors.join(" | ").slice(0, 300));
  } catch (e) {
    record("scenario-exception", false, String(e).slice(0, 700));
  }
  await browser.close();
  const passed = results.filter(function (r) { return r.ok; }).length;
  console.log("SUMMARY " + LABEL + " " + passed + "/" + results.length);
  const fs = await import("node:fs/promises");
  await fs.writeFile(process.env.SCENARIO_OUT || ("/home/you/dev/studio-design-system/reports/stage-04/stage4-" + LABEL + ".json"), JSON.stringify({ app: LABEL, base: BASE, passed: passed, total: results.length, results: results, pageErrors: errors }, null, 2));
  if (passed !== results.length) process.exitCode = 2;
}
main().catch(function (e) { console.error(e); process.exitCode = 1; });
