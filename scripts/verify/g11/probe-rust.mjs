import { spawn } from "node:child_process";
import { setTimeout as sleep } from "node:timers/promises";
import { chromium } from "/home/you/dev/studio-design-system/node_modules/playwright-core/index.mjs";

const BIN = process.env.G11_BIN || "/tmp/opencode/g11-rust/target/debug/studio-admin-rust";
const PORT = 3211;
const BASE = "http://127.0.0.1:" + PORT;
const env = { ...process.env, PORT: String(PORT), SERVER_PORT: String(PORT), SERVER_HOST: "127.0.0.1", APP_ENV: "local", APP_KEY: "base64:" + Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64"), DATABASE_URL: process.env.G11_DB || "sqlite:///tmp/opencode/g11-rust/inventory.sqlite?mode=rwc", DB_CONNECTION: "sqlite", SESSION_DRIVER: "memory", CACHE_STORE: "memory", QUEUE_CONNECTION: "sync", INERTIA_SSR: "false", APP_URL: BASE };
const server = spawn(BIN, [], { cwd: process.env.G11_CWD || "/tmp/opencode/g11-rust", env, stdio: ["ignore", "pipe", "pipe"] });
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

  // Dashboard real data (seeded by ensureSeed on first products/dashboard hit)
  await page.goto(BASE + "/dashboard/default", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=low-stock-list]").waitFor();
  const dashText = await page.locator("body").innerText();
  results.dashboardSeeded = dashText.includes("Agua mineral") || dashText.includes("Jugo natural") || dashText.includes("Panel de inventario");
  results.lowStockVisible = dashText.includes("Jugo natural 1L");

  // Products list (server-paginated props)
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  results.seedProductsVisible = (await page.locator("body").innerText()).includes("BEB-001");

  // Server pagination via URL props + UI controls
  await page.goto(BASE + "/dashboard/products?per_page=2", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.waitForTimeout(800);
  let bodyNow = await page.locator("body").innerText();
  const page1Rows = await page.locator("[data-testid=products-table] tbody tr").count();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await page.waitForTimeout(1200);
  bodyNow = await page.locator("body").innerText();
  const page2Rows = await page.locator("[data-testid=products-table] tbody tr").count();
  results.serverPagination = { page1Rows, page2Rows, page2Of2: bodyNow.includes("Page 2 of 2") };
  results.paginationOk = page1Rows === 2 && page2Rows === 1;
  // Search (server filter via DataTable search input)
  await page.goto(BASE + "/dashboard/products?per_page=2", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  const searchInput = page.getByPlaceholder("Buscar por nombre...");
  await searchInput.fill("Jugo");
  await page.waitForTimeout(1500);
  const searchRows = await page.locator("[data-testid=products-table] tbody tr").count();
  results.searchOk = searchRows === 1 && (await page.locator("body").innerText()).includes("Jugo natural");
  // Create product via UI
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Bebida de prueba G11");
  await page.getByTestId("product-price-input").fill("499");
  await page.getByTestId("product-stock-input").fill("7");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1500);
  await page.goto(BASE + "/dashboard/products?search=Bebida", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  results.createOk = (await page.locator("body").innerText()).includes("Bebida de prueba G11");

  // Validation: duplicate SKU rejected
  await page.goto(BASE + "/dashboard/products", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=products-table]").waitFor();
  await page.getByTestId("btn-new-product").click();
  await page.getByTestId("product-sku-input").fill("BEB-099");
  await page.getByTestId("product-name-input").fill("Duplicado");
  await page.getByRole("button", { name: "Crear producto" }).click();
  await page.waitForTimeout(1500);
  const bodyText = await page.locator("body").innerText();
  results.duplicateRejected = bodyText.includes("Ya existe un producto con este SKU");
  await page.keyboard.press("Escape");

  // Movement: salida de 2 (Agua 24 -> 22) via UI
  await page.goto(BASE + "/dashboard/movements", { waitUntil: "domcontentloaded" });
  await page.locator("[data-testid=movements-table]").waitFor();
  await page.getByTestId("btn-new-movement").click();
  await page.getByTestId("movement-qty-input").fill("2");
  await page.getByTestId("movement-note-input").fill("Salida de prueba G11");
  await page.getByTestId("movement-type-select").selectOption("out");
  await page.getByRole("button", { name: "Registrar movimiento" }).click();
  await page.waitForTimeout(1500);
  await page.goto(BASE + "/dashboard/products?search=Agua", { waitUntil: "domcontentloaded" });
  await page.waitForTimeout(1000);
  const stockText = await page.locator("[data-testid=products-table] tbody").innerText();
  results.movementOk = stockText.includes("22");

  // Setup: create category via UI
  await page.goto(BASE + "/dashboard/inventory-setup", { waitUntil: "domcontentloaded" });
  await page.getByTestId("category-name-input").fill("Snacks G11");
  await page.getByRole("button", { name: "Crear categoría" }).click();
  await page.waitForTimeout(1200);
  results.categoryCreated = (await page.locator("[data-testid=categories-list]").innerText()).includes("Snacks G11");

  // Apply consulting-navy profile (from central examples)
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
} catch (e) {
  results.error = e.message;
} finally {
  await browser?.close().catch(() => {});
  server.kill();
}
console.log(JSON.stringify(results, null, 2));
const ok = results.paginationOk && results.createOk && results.duplicateRejected && results.movementOk && results.categoryCreated && results.profileApplied?.preset === "consulting-navy";
console.log(ok ? "G11-RUST-PROBE PASSED" : "G11-RUST-PROBE FAILED");
process.exitCode = ok ? 0 : 1;
