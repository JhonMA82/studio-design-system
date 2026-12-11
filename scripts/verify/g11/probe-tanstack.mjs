import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "/home/you/dev/studio-design-system/node_modules/playwright-core/index.mjs";

const PORT = 3213;
const BASE = "http://127.0.0.1:" + PORT;
const server = spawn(process.execPath, [".output/server/index.mjs"], { cwd: process.env.G11_CWD || "/tmp/opencode/g11-tanstack", env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" }, stdio: ["ignore", "pipe", "pipe"] });
let log = "";
server.stdout.on("data", (d) => { log += d; });
server.stderr.on("data", (d) => { log += d; });
async function waitUp() { for (let i = 0; i < 60; i++) { if (server.exitCode !== null) break; try { const r = await fetch(BASE + "/dashboard/default", { signal: AbortSignal.timeout(1500) }); if (r.ok) return true; } catch {} await sleep(500); } return false; }
const results = {};
let browser;
try {
  if (!(await waitUp())) throw new Error("server did not start: " + log.slice(-800));
  browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ["--no-sandbox"] });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(BASE + "/dashboard/default", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=low-stock-list]").waitFor();
  const dashText = await page.locator("body").innerText();
  results.dashboardSeeded = dashText.includes("Panel de inventario");
  results.lowStockVisible = dashText.includes("Jugo natural 1L");
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(1200);
  results.seedProductsVisible = (await page.locator("body").innerText()).includes("BEB-001");
  // Search via DataTable input
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(1000);
  await page.getByPlaceholder("Buscar por nombre...").fill("Jugo");
  await page.waitForTimeout(1500);
  const searchRows = await page.locator("[data-testid=products-table] tbody tr").count();
  results.searchOk = searchRows === 1 && (await page.locator("body").innerText()).includes("Jugo natural");
  // Role guard: clear demo_role cookie, mutation must be rejected visibly
  await page.evaluate(() => { document.cookie = "demo_role=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/"; });
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Bebida de prueba G11");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1800);
  results.roleGuardOk = (await page.locator("body").innerText()).includes("Sin permiso");
  await page.keyboard.press("Escape");
  // Reload restores demo_role cookie on mount; create for real
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(1000);
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Bebida de prueba G11");
  await page.getByTestId("product-price-input").fill("499");
  await page.getByTestId("product-stock-input").fill("7");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1800);
  await page.getByPlaceholder("Buscar por nombre...").fill("Bebida");
  await page.waitForTimeout(1500);
  results.createOk = (await page.locator("body").innerText()).includes("Bebida de prueba G11");
  // Bulk-create 8 more products via UI to force real server pagination (total 12, 2 pages at 10/page)
  for (let i = 0; i < 8; i++) {
    await page.getByTestId("btn-new-product").click();
    await page.getByTestId("product-sku-input").fill("BULK-00" + i);
    await page.getByTestId("product-name-input").fill("Bulk G11 " + i);
    await page.getByTestId("product-price-input").fill("100");
    await page.getByTestId("product-stock-input").fill("5");
    await page.getByRole("button", { name: "Crear producto" }).click();
    await page.waitForTimeout(1100);
  }
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(1200);
  const page1Rows = await page.locator("[data-testid=products-table] tbody tr").count();
  const page1Text = await page.locator("body").innerText();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.waitForTimeout(1500);
  const page2Rows = await page.locator("[data-testid=products-table] tbody tr").count();
  const page2Text = await page.locator("body").innerText();
  results.serverPagination = { page1Rows, page2Rows, page1Of2: page1Text.includes("Page 1 of 2"), page2Of2: page2Text.includes("Page 2 of 2") };
  results.paginationOk = page1Rows === 10 && page2Rows === 2 && page2Text.includes("Page 2 of 2");
  // Duplicate SKU rejected
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(1000);
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Duplicado");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1800);
  results.duplicateRejected = (await page.locator("body").innerText()).includes("Ya existe un producto con este SKU");
  await page.keyboard.press("Escape");
  // Movement out 2
  await page.goto(BASE + "/dashboard/movements", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=movements-table]").waitFor();
  await page.waitForTimeout(1200);
  await page.getByTestId("btn-new-movement").click();
  await page.getByTestId("movement-qty-input").fill("2");
  await page.getByTestId("movement-note-input").fill("Salida de prueba G11");
  await page.getByTestId("movement-type-select").selectOption("out");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await page.waitForTimeout(1800);
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.getByPlaceholder("Buscar por nombre...").fill("Agua");
  await page.waitForTimeout(1500);
  const stockText = await page.locator("[data-testid=products-table] tbody").innerText();
  results.movementOk = stockText.includes("22");
  // Setup category
  await page.goto(BASE + "/dashboard/inventory-setup", { waitUntil: "domcontentloaded" });
  await page.getByTestId("category-name-input").fill("Snacks G11");
  await page.getByRole("button", { name: "Crear categoría" }).click();
  await page.waitForTimeout(1500);
  results.categoryCreated = (await page.locator("[data-testid=categories-list]").innerText()).includes("Snacks G11");
  // Profile consulting-navy
  const profile = JSON.parse(await (await import("node:fs/promises")).readFile("packages/theme-engine/profiles/consulting-navy.json", "utf8"));
  await ctx.addCookies([{ name: "theme_preset", value: "consulting-navy", url: BASE }]);
  await page.goto(BASE + "/dashboard/default", { waitUntil: "domcontentloaded" });
  await page.evaluate((theme) => { localStorage.setItem("studio:themes", JSON.stringify([theme])); }, profile.theme);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1200);
  const primary = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--primary").trim());
  const preset = await page.evaluate(() => document.documentElement.getAttribute("data-theme-preset"));
  results.profileApplied = { preset, primary };
  results.pageErrors = errors;
  await ctx.close();
} catch (e) { results.error = e.message; }
finally { await browser?.close().catch(() => {}); server.kill(); }
console.log(JSON.stringify(results, null, 2));
const ok = results.paginationOk && results.searchOk && results.createOk && results.duplicateRejected && results.movementOk && results.categoryCreated && results.roleGuardOk && results.profileApplied?.preset === "consulting-navy";
console.log(ok ? "G11-TANSTACK-PROBE PASSED" : "G11-TANSTACK-PROBE FAILED");
process.exitCode = ok ? 0 : 1;
