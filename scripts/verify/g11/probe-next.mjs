import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "/home/you/dev/studio-design-system/node_modules/playwright-core/index.mjs";

const PORT = 3212;
const BASE = "http://127.0.0.1:" + PORT;
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "-p", String(PORT)], { cwd: process.env.G11_CWD || "/tmp/opencode/g11-next", env: { ...process.env, PORT: String(PORT) }, stdio: ["ignore", "pipe", "pipe"] });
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
  await page.waitForTimeout(1000);
  results.seedProductsVisible = (await page.locator("body").innerText()).includes("BEB-001");
  // Server pagination via API directly (evidence of server-side paging contract)
  const apiPage = async (qs) => { const r = await fetch(BASE + "/api/inventory/products" + qs); return r.json(); };
  const p1 = await apiPage("?per_page=2&page=1");
  const p2 = await apiPage("?per_page=2&page=2");
  const search = await apiPage("?search=Jugo");
  results.serverPagination = { total: p1.total, lastPage: p1.lastPage, page1Count: p1.products.length, page2Count: p2.products.length, searchTotal: search.total };
  results.paginationOk = p1.total >= 3 && p1.lastPage === 2 && p1.products.length === 2 && p2.products.length === 1 && search.total === 1;
  // Sin rol admin: mutación rechazada
  const forbidden = await fetch(BASE + "/api/inventory/products", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ sku: "X-1", name: "X", category_id: 1, warehouse_id: 1, price_cents: 1, stock: 1 }) });
  results.roleGuardOk = forbidden.status === 403;
  // Create via UI
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Bebida de prueba G11");
  await page.getByTestId("product-price-input").fill("499");
  await page.getByTestId("product-stock-input").fill("7");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1500);
  const afterCreate = await apiPage("?search=Bebida");
  results.createOk = afterCreate.total === 1;
  // Duplicate SKU rejected (UI shows server issue)
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Duplicado");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1500);
  results.duplicateRejected = (await page.locator("body").innerText()).includes("Ya existe un producto con este SKU");
  await page.keyboard.press("Escape");
  // Movement out 2 on Agua (first product option)
  await page.goto(BASE + "/dashboard/movements", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=movements-table]").waitFor(); await page.waitForTimeout(1200);
  await page.getByTestId("btn-new-movement").click();
  await page.getByTestId("movement-qty-input").fill("2");
  await page.getByTestId("movement-note-input").fill("Salida de prueba G11");
  await page.getByTestId("movement-type-select").selectOption("out");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await page.waitForTimeout(1500);
  const stockAfter = await apiPage("?search=Agua");
  results.movementOk = stockAfter.products[0] && stockAfter.products[0].stock === 22;
  // Setup category
  await page.goto(BASE + "/dashboard/inventory-setup", { waitUntil: "domcontentloaded" });
  await page.getByTestId("category-name-input").fill("Snacks G11");
  await page.getByRole("button", { name: "Crear categoría" }).click();
  await page.waitForTimeout(1200);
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
const ok = results.paginationOk && results.createOk && results.duplicateRejected && results.movementOk && results.categoryCreated && results.roleGuardOk && results.profileApplied?.preset === "consulting-navy";
console.log(ok ? "G11-NEXT-PROBE PASSED" : "G11-NEXT-PROBE FAILED");
process.exitCode = ok ? 0 : 1;
