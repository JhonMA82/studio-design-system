import assert from "node:assert/strict";
import { spawn, execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:net";
import path from "node:path";
import { setTimeout } from "node:timers/promises";
import { chromium } from "playwright-core";
import { projects } from "./inventory.mjs";

const root = projects["studio-design-system"];
const output = process.env.STUDIO_G01_OUTPUT || path.join(root, "reports/stage-01/current");
const auditFile = path.join(output, "canonical-inventory.json");
const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN || undefined });
const inventory = JSON.parse(readFileSync(auditFile, "utf8")).repositories;
const axe = path.join(root, "node_modules/axe-core/axe.min.js");
const results = { browser: browser.version(), routes: {}, failures: [] };

async function portForAudit() {
  const server = createServer();
  await new Promise((resolve, reject) => server.listen(0, "127.0.0.1", resolve).once("error", reject));
  const { port } = server.address();
  await new Promise((resolve) => server.close(resolve));
  return port;
}

function publicRoutes(stack, dir, name) {
  const paths = inventory[name].routes;
  if (stack === "next") {
    return paths.filter((file) => /\/page\.tsx$/.test(file) && !file.includes("["))
      .map((file) => "/" + file.split("/").slice(2, -1).filter((part) => !part.startsWith("(")).join("/"));
  }
  if (stack === "tanstack") {
    const tree = readFileSync(path.join(dir, "src/routeTree.gen.ts"), "utf8");
    const block = tree.match(/interface FileRoutesByFullPath \{([\s\S]*?)\n\}/)[1];
    return [...block.matchAll(/['"]([^'"]+)['"]:/g)].map((m) => m[1])
      .filter((url) => !url.includes("$") && url !== "/auth/v2" && url !== "/dashboard/");
  }
  const sourcePaths = paths.filter((file) => /(?:^|\/)routes\/web\.(?:go|rs)$|^(?:handlers|src\/http\/handlers)\//.test(file));
  const found = sourcePaths.flatMap((file) => {
    const source = readFileSync(path.join(dir, file), "utf8");
    return [...source.matchAll(/route\.(?:Get|get)\("(\/[^"]*)"/g)].map((match) => match[1]);
  });
  return [...new Set(found)];
}

async function visit(context, base, stack, route, mode) {
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  try {
    const response = await page.goto(base + route, { waitUntil: "domcontentloaded", timeout: 25_000 });
    assert.ok(response?.ok(), "HTTP " + response?.status());
    await page.locator("body").waitFor({ state: "visible", timeout: 15_000 });
    await page.waitForFunction((expected) => document.documentElement.classList.contains("dark") === (expected === "dark"), mode);
    if (stack === "go" || stack === "rust") await page.locator("#app > *").first().waitFor({ state: "visible" });
    await Promise.race([page.evaluate(() => document.fonts.ready), setTimeout(8_000)]);
    const folder = path.join(output, "captures", stack, mode);
    mkdirSync(folder, { recursive: true });
    const file = (route === "/" ? "landing" : route.slice(1).replaceAll("/", "-")) + ".png";
    await page.screenshot({ path: path.join(folder, file), animations: "disabled", timeout: 15_000 });
    assert.deepEqual(errors, []);
    if ((route === "/dashboard/default" || route === "/dashboard/theme-studio") && mode === "light") {
      for (let i = 0; i < 3; i++) await page.keyboard.press("Tab");
      const focused = await page.evaluate(() => { const el = document.activeElement; return el ? el.tagName : ""; });
      assert.ok(focused && focused !== "BODY", "keyboard navigation did not move focus to an interactive element (got " + focused + ")");
    }
    if (route === "/dashboard/default" || route === "/dashboard/theme-studio") {
      await page.addScriptTag({ path: axe });
      const violations = await page.evaluate(async () => (await globalThis.axe.run()).violations
        .filter(({ impact }) => impact === "serious" || impact === "critical").map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target, html, failureSummary }) => ({ target, html, failureSummary })) })));
      if (violations.length) results.failures.push({ stack, route, mode, accessibility: violations });
    }
    if (route === "/dashboard/theme-studio" && mode === "light") {
      const preset = await context.newPage();
      try {
        await context.addCookies([{ name: "theme_preset", value: "brutalist", url: base }]);
        await preset.goto(base + route, { waitUntil: "domcontentloaded", timeout: 25_000 });
        const snapshot = await preset.evaluate(() => {
          const root = document.documentElement;
          const dark = root.classList.contains("dark");
          const keys = ["primary", "radius", "shadow"];
          const values = () => Object.fromEntries(keys.map((key) => [key, getComputedStyle(root).getPropertyValue("--" + key).trim()]));
          root.classList.remove("dark");
          const lightValues = values();
          root.classList.add("dark");
          const darkValues = values();
          root.classList.toggle("dark", dark);
          return { light: lightValues, dark: darkValues };
        });
        await preset.getByTestId("btn-duplicate-theme").click({ timeout: 8000 });
        const duplicated = await preset.evaluate(() => JSON.parse(localStorage.getItem("studio:themes") ?? "[]").find((theme) => theme.id === "brutalist-copy")?.tokens);
        assert.ok(duplicated, "Brutalist preset was not saved");
        for (const mode of ["light", "dark"]) {
          for (const [key, value] of Object.entries(snapshot[mode])) {
            if (value) assert.equal(duplicated[mode][key], value, mode + " " + key);
          }
        }
      } finally {
        await preset.close();
        await context.addCookies([{ name: "theme_preset", value: "default", url: base }]);
      }
      await page.getByTestId("btn-duplicate-theme").click();
      await page.getByTestId("token-popover").fill("#fef4ff");
      await page.getByRole("button", { name: "Abrir diálogo" }).click();
      const dialog = page.getByTestId("scoped-preview").getByRole("dialog");
      await dialog.waitFor();
      assert.equal(await dialog.evaluate((el) => getComputedStyle(el).getPropertyValue("--popover").trim()), "#fef4ff");
      await page.keyboard.press("Escape");
      await dialog.waitFor({ state: "hidden" });
    }
    const fontFamily = await page.evaluate(() => getComputedStyle(document.body).fontFamily);
    return { route, mode, viewport: page.viewportSize(), status: response.status(), fontFamily, capture: path.relative(output, path.join(folder, file)) };
  } finally {
    await page.close();
  }
}

try {
  for (const stack of ["next", "tanstack", "go", "rust"]) {
    const name = "studio-admin-" + stack;
    const dir = projects[name];
    const port = await portForAudit();
    const base = "http://127.0.0.1:" + port;
    const env = { ...process.env, PORT: String(port), SERVER_PORT: String(port), SERVER_HOST: "127.0.0.1", APP_URL: base, NEXT_TELEMETRY_DISABLED: "1" };
    let executable = process.execPath;
    let args;
    const logfile = path.join(output, stack + "-server.log");
    let log = "";
    let child;
    try {
      if (stack === "next") args = ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "-p", String(port)];
      else if (stack === "tanstack") args = [".output/server/index.mjs"];
      else {
        Object.assign(env, {
          APP_ENV: "local", APP_KEY: "base64:" + randomBytes(32).toString("base64"),
          DB_CONNECTION: stack === "rust" ? "sqlite" : "", SESSION_DRIVER: "memory", CACHE_STORE: "memory",
          QUEUE_CONNECTION: "sync", INERTIA_SSR: "false",
          DATABASE_URL: (stack === "go" ? "sqlite:" : "sqlite://") + path.join(output, stack + "-" + port + ".sqlite") + (stack === "go" ? "" : "?mode=rwc"),
        });
        executable = stack === "go" ? path.join(output, "studio-admin-go-bin") : path.join(dir, "target/debug/studio-admin-rust");
        execFileSync(executable, ["migrate", "--force"], { cwd: dir, env, timeout: 30_000 });
        args = [];
      }
      child = spawn(executable, args, { cwd: dir, env, stdio: ["ignore", "pipe", "pipe"] });
      child.on("error", (error) => { log += error.message; });
      for (const stream of [child.stdout, child.stderr]) stream.on("data", (chunk) => { log += chunk; });
      let healthy = false;
      for (let attempt = 0; attempt < 80 && child.exitCode === null; attempt++) {
        if (await fetch(base + "/dashboard/default", { signal: AbortSignal.timeout(1200) }).then((res) => res.ok, () => false)) {
          healthy = true;
          break;
        }
        await setTimeout(250);
      }
      assert.ok(healthy, "Server unavailable. See " + path.basename(logfile));
      const routes = publicRoutes(stack, dir, name);
      assert.ok(routes.includes("/dashboard/default") && routes.includes("/dashboard/theme-studio"), "Incomplete route inventory");
      results.routes[stack] = [];
      for (const mode of ["light", "dark"]) {
        const context = await browser.newContext({
          viewport: mode === "light" ? { width: 1440, height: 900 } : { width: 390, height: 844 },
          colorScheme: mode,
          reducedMotion: "reduce",
        });
        await context.addCookies([{ name: "theme_mode", value: mode, url: base }]);
        for (const route of routes) {
          try {
            results.routes[stack].push(await visit(context, base, stack, route, mode));
          } catch (error) {
            results.failures.push({ stack, route, mode, error: error.message });
          }
        }
        console.log(stack, mode, "routes:", routes.length, "captures:", results.routes[stack].filter((item) => item.mode === mode).length);
        await context.close();
      }
    } catch (error) {
      results.failures.push({ stack, error: error.message });
    } finally {
      child?.kill();
      writeFileSync(logfile, log);
    }
  }
} finally {
  await browser.close();
  writeFileSync(path.join(output, "browser.json"), JSON.stringify(results, null, 2) + "\n");
  console.log(JSON.stringify({ routes: Object.fromEntries(Object.entries(results.routes).map(([stack, items]) => [stack, items.length])), failures: results.failures.length }));
  if (results.failures.length) process.exitCode = 1;
}
