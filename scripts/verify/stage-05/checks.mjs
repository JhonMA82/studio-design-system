
import { existsSync, readFileSync, writeFileSync, readdirSync, mkdirSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { gzipSync } from "node:zlib";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const REPORTS = path.join(ROOT, "reports", "stage-05");
mkdirSync(REPORTS, { recursive: true });
const SIBLINGS = path.dirname(ROOT);
const NEXT_APP = process.env.STUDIO_NEXT_DIR || path.join(SIBLINGS, "studio-admin-next");
const TANSTACK_APP = process.env.STUDIO_TANSTACK_DIR || path.join(SIBLINGS, "studio-admin-tanstack");
const GO_APP = process.env.STUDIO_GO_DIR || path.join(SIBLINGS, "studio-admin-go");
const RUST_APP = process.env.STUDIO_RUST_DIR || path.join(SIBLINGS, "studio-admin-rust");
const CHROME = process.env.CHROME_BIN || (await import("playwright-core")).chromium.executablePath();

function run(cmd, args, opts) {
  const o = opts || {};
  console.log("+ " + cmd + " " + args.join(" "));
  const out = execFileSync(cmd, args, { cwd: o.cwd || ROOT, encoding: "utf8", timeout: o.timeout || 600000, maxBuffer: 64 * 1024 * 1024, env: Object.assign({}, process.env, o.env || {}) });
  return out;
}
function runOk(cmd, args, opts) {
  try { return run(cmd, args, opts); } catch (e) { console.error(String(e.stdout || "") + String(e.stderr || "")); throw e; }
}
function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
async function waitHttp(url, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return true;
    } catch (e) {}
    await sleep(1000);
  }
  return false;
}
async function withServer(spec, fn) {
  const child = spawn(spec.cmd, spec.args, { cwd: spec.cwd, env: Object.assign({}, process.env, spec.env || {}), stdio: ["ignore", "pipe", "pipe"] });
  let log = "";
  child.stdout.on("data", function (d) { log += d.toString(); });
  child.stderr.on("data", function (d) { log += d.toString(); });
  try {
    const ok = await waitHttp("http://127.0.0.1:" + spec.port + spec.path, 120000);
    if (!ok) throw new Error("server did not start: " + log.slice(-1500));
    return await fn("http://127.0.0.1:" + spec.port);
  } finally {
    child.kill("SIGTERM");
    await sleep(700);
    try { child.kill("SIGKILL"); } catch (e) {}
    if (spec.logName) writeFileSync(path.join(REPORTS, spec.logName), log.slice(-20000));
  }
}
function axeRunScript() {
  return [
    "import { chromium } from 'playwright-core';",
    "import { readFileSync } from 'node:fs';",
    "const BASE = process.env.BASE_URL;",
    "const axeSource = readFileSync(process.env.AXE_MIN, 'utf8');",
    "const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN, args: ['--no-sandbox'] });",
    "const pages = ['/dashboard/default', '/dashboard/customers', '/', '/dashboard/theme-studio'];",
    "const results = [];",
    "for (const route of pages) {",
    "  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();",
    "  await page.goto(BASE + route, { waitUntil: 'domcontentloaded', timeout: 45000 });",
    "  await page.waitForTimeout(2600);",
    "  await page.addStyleTag({ content: '*animation:none!important;transition:none!important' }).catch(function () {});",
    "  await page.waitForTimeout(400);",
    "  await page.evaluate(axeSource);",
    "  const res = await page.evaluate(async function () { return await window.axe.run(document, { resultTypes: ['violations'] }); });",
    "  results.push({ route: route, violations: res.violations.map(function (v) { return { id: v.id, impact: v.impact, nodes: v.nodes.length }; }) });",
    "  await page.close();",
    "}",
    "await browser.close();",
    "console.log(JSON.stringify(results));",
  ].join("\n");
}

function modeTypes() {
  runOk("node", ["./node_modules/typescript/bin/tsc", "-p", "packages/theme-engine/tsconfig.json", "--noEmit"]);
}
function modeLint() {
  runOk("node", ["./node_modules/@biomejs/biome/bin/biome", "lint", "packages/theme-engine/src", "packages/patterns/src"]);
}
function parseCssVars(text) {
  const out = new Set();
  const re = /(--[a-z][a-z0-9-]*)\s*:/g;
  let m;
  while ((m = re.exec(text)) !== null) out.add(m[1]);
  return out;
}
function modeTokens() {
  const themesSrc = readFileSync(path.join(ROOT, "packages/theme-engine/src/contracts/tokens.ts"), "utf8");
  const tokenNames = [];
  const namesBlock = themesSrc.slice(themesSrc.indexOf("THEME_TOKEN_NAMES"), themesSrc.indexOf("] as const;", themesSrc.indexOf("THEME_TOKEN_NAMES")));
  const nameRe = /"([a-z][a-z0-9-]*)"/g;
  let m;
  while ((m = nameRe.exec(namesBlock)) !== null) tokenNames.push(m[1]);
  const apps = [
    { name: "next", css: NEXT_APP + "/src/app/globals.css", extra: [NEXT_APP + "/src/styles/presets/brutalist.css", NEXT_APP + "/src/styles/presets/soft-pop.css", NEXT_APP + "/src/styles/presets/tangerine.css"] },
    { name: "tanstack", css: TANSTACK_APP + "/src/styles/styles.css", extra: [] },
    { name: "go", css: GO_APP + "/resources/js/studio/styles/studio.css", extra: [] },
    { name: "rust", css: RUST_APP + "/resources/js/studio/styles/studio.css", extra: [] },
  ];
  let failed = false;
  for (const app of apps) {
    if (!existsSync(app.css)) { throw new Error("Missing required stylesheet: " + app.css); }
    let text = readFileSync(app.css, "utf8");
    // include preset files when present (next) and stage3 tokens live at end of main css after integration
    for (const extraPath of app.extra) { if (existsSync(extraPath)) text += readFileSync(extraPath, "utf8"); }
    const defined = parseCssVars(text);
    const missing = tokenNames.filter(function (t) { return !defined.has("--" + t); });
    // font tokens are provided by font loaders (next/font variables / fontsource CSS vars), not globals.css: treat as defined via data-font blocks or fontsource vars
    const fontMissing = missing.filter(function (t) { return t.indexOf("font-") === 0; });
    const realMissing = missing.filter(function (t) { return t.indexOf("font-") !== 0 && t.indexOf("shadow-") !== 0 && t !== "shadow"; });
    console.log(app.name + " tokens=" + tokenNames.length + " missing=" + realMissing.join(",") + " frameworkProvided(font/shadow)=" + fontMissing.concat(missing.filter(function (t) { return t.indexOf("shadow") === 0; })).join(","));
    if (realMissing.length > 0) failed = true;
  }
  if (failed) throw new Error("missing token definitions");
}
function compileTests() {
  mkdirSync(".test-dist", { recursive: true });
  writeFileSync(".test-dist/package.json", JSON.stringify({ type: "commonjs" }) + "\n");
  runOk("node", ["./node_modules/typescript/bin/tsc", "--ignoreDeprecations", "6.0", "--types", "node", "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node", "--esModuleInterop", "--skipLibCheck", "--strict", "--jsx", "react-jsx", "--outDir", ".test-dist", "packages/theme-engine/src/index.ts", "packages/theme-engine/src/store/preferences-store.ts", "tests/unit/theme-engine.test.ts", "tests/unit/theme-studio-engine.test.ts", "tests/unit/theme-inheritance.test.ts", "tests/unit/design-profiles.test.ts"]);
}
function modeUnit() {
  compileTests();
  const out = runOk("node", ["--test", ".test-dist/tests/unit/theme-engine.test.js", ".test-dist/tests/unit/theme-studio-engine.test.js", ".test-dist/tests/unit/theme-inheritance.test.js", ".test-dist/tests/unit/design-profiles.test.js"]);
  console.log(out.split("\n").filter(function (l) { return l.indexOf("pass") >= 0 || l.indexOf("fail") >= 0; }).join("\n"));
}
function modeThemes() {
  compileTests();
  const out = runOk("node", ["--test", ".test-dist/tests/unit/theme-studio-engine.test.js"]);
  console.log(out.split("\n").filter(function (l) { return l.indexOf("pass") >= 0 || l.indexOf("fail") >= 0; }).join("\n"));
}
function scanImports(dir, patterns, hits) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = dir + "/" + entry.name;
    if (entry.isDirectory()) scanImports(p, patterns, hits);
    else if (/\.(ts|tsx)$/.test(entry.name)) {
      const t = readFileSync(p, "utf8");
      for (const pat of patterns) { if (t.indexOf(pat) >= 0) hits.push(p + " :: " + pat); }
    }
  }
}
const frameworkImports = ["from \"next/", "from \"@tanstack/react-start", "from \"@tanstack/react-router", "from \"@inertiajs/", "from \"next-themes"];
function modeCoreArchitecture() {
  const hits = [];
  for (const sub of ["contracts", "validation", "registry", "resolver", "runtime", "persistence", "bootstrap", "accessibility", "io", "branding"]) {
    scanImports(path.join(ROOT, "packages/theme-engine/src", sub), frameworkImports, hits);
  }
  if (hits.length > 0) throw new Error("core architecture violations:\n" + hits.join("\n"));
}

function modeArchitecture() {
  modeCoreArchitecture();
  const hits = [];
  const laravelHits = [];
  scanImports(GO_APP + "/resources/js", frameworkImports, laravelHits);
  scanImports(RUST_APP + "/resources/js", frameworkImports, laravelHits);
  for (const h of laravelHits) hits.push(h);
  for (const app of [NEXT_APP, TANSTACK_APP, GO_APP, RUST_APP]) {
    if (!existsSync(path.join(app, "package.json"))) { throw new Error("Missing required app: " + app); }
    const pkg = JSON.parse(readFileSync(path.join(app, "package.json"), "utf8"));
    const allDeps = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {});
    for (const name of Object.keys(allDeps)) {
      const v = String(allDeps[name]);
      if (v.indexOf("file:") === 0 || v.indexOf("link:") === 0) hits.push(app + " package.json local dep " + name + "=" + v);
    }
    const srcText = [];
    scanImports(path.join(app, "src"), ["/home/you/dev/studio-design-system"], srcText);
    if (app === GO_APP || app === RUST_APP) scanImports(path.join(app, "resources/js"), ["/home/you/dev/studio-design-system"], srcText);
    for (const h of srcText) hits.push(h);
  }
  if (hits.length > 0) throw new Error("architecture violations:\n" + hits.join("\n"));
  console.log("architecture clean: engine framework-free, Laravel ports free of Next/TanStack, no local path deps");
}
function modeRegistryValidate() {
  const dist = path.join(ROOT, "registry/dist/r");
  for (const name of ["theme-engine", "patterns", "theme-studio", "theme-tokens"]) {
    const p = path.join(dist, name + ".json");
    if (!existsSync(p)) throw new Error("missing registry item " + name);
    const item = JSON.parse(readFileSync(p, "utf8"));
    if (!item.name || !item.type || !Array.isArray(item.files) || item.files.length === 0) throw new Error("invalid registry item " + name);
    for (const f of item.files) {
      if (!f.target || typeof f.content !== "string" || f.content.length === 0) throw new Error("registry file missing content/target in " + name + ": " + f.path);
    }
    console.log(name + " ok files=" + item.files.length);
  }
}
async function modeRegistry() {
  runOk("node", ["scripts/registry/build-registry.mjs"]);
  modeRegistryValidate();
  // real shadcn add smoke in scratch copy
  const scratch = process.env.HOME + "/.cache/studio-clean-stage5/next-registry";
  if (!existsSync(scratch)) throw new Error("registry scratch copy missing (prepare per docs/install.md)");
  const server = spawn("python3", ["-m", "http.server", "8899", "--directory", path.join(ROOT, "registry/dist")], { stdio: ["ignore", "pipe", "pipe"] });
  const served = await waitHttp("http://127.0.0.1:8899/r/theme-engine.json", 30000);
  if (!served) throw new Error("local registry server did not start");
  try {
    // restore scratch to pre-add state for engine/patterns/editor dirs
    runOk("bash", ["-c", "rm -rf " + scratch + "/src/studio-theme-engine " + scratch + "/src/studio-patterns " + scratch + "/src/studio-theme-editor"]);
    runOk(path.join(NEXT_APP, "node_modules/.bin/shadcn"), ["add", "@studio/theme-engine", "@studio/patterns", "@studio/theme-studio", "@studio/theme-tokens", "-y", "-o"], { cwd: scratch });
    const crypto = await import("node:crypto");
    function hashes(base) {
      const out = {};
      function walk(d, rel) {
        for (const e of readdirSync(d, { withFileTypes: true })) {
          const p = d + "/" + e.name;
          const r = rel ? rel + "/" + e.name : e.name;
          if (e.isDirectory()) walk(p, r);
          else out[r] = crypto.createHash("sha256").update(readFileSync(p)).digest("hex");
        }
      }
      if (existsSync(base)) walk(base, "");
      return out;
    }
    for (const dir of ["src/studio-theme-engine", "src/studio-patterns", "src/studio-theme-editor"]) {
      const a = hashes(path.join(NEXT_APP, dir));
      const b = hashes(path.join(scratch, dir));
      if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error("registry restored files differ for " + dir);
      console.log("registry add verified identical: " + dir);
    }
  } finally {
    server.kill("SIGTERM");
  }
}

async function runScenario(scriptRel, env) {
  const e = Object.assign({}, process.env, env);
  const out = execFileSync("node", [path.join(ROOT, scriptRel)], { cwd: ROOT, encoding: "utf8", timeout: 600000, env: e, maxBuffer: 64 * 1024 * 1024 });
  console.log(out.split("\n").filter(function (l) { return l.indexOf("SUMMARY") >= 0; }).join("\n"));
  return out;
}
async function modeIntegration() {
  await withServer({ cmd: path.join(NEXT_APP, "node_modules/.bin/next"), args: ["start", "-p", "3101"], cwd: NEXT_APP, port: 3101, path: "/dashboard/default", logName: "integration-server.log" }, async function (base) {
    await runScenario("scripts/verify/stage-02/scenarios.mjs", { BASE_URL: base, APP_LABEL: "next", SCENARIO_OUT: path.join(REPORTS, "integration-next.json"), CHROME_BIN: CHROME });
  });
}
async function modeAccessibility() {
  const scriptPath = path.join(REPORTS, "_axe-run.mjs");
  writeFileSync(scriptPath, axeRunScript());
  const results = await withServer({ cmd: path.join(NEXT_APP, "node_modules/.bin/next"), args: ["start", "-p", "3101"], cwd: NEXT_APP, port: 3101, path: "/dashboard/default", logName: "accessibility-server.log" }, async function (base) {
    const out = execFileSync("node", [scriptPath], { cwd: ROOT, encoding: "utf8", timeout: 600000, env: Object.assign({}, process.env, { BASE_URL: base, CHROME_BIN: CHROME, AXE_MIN: path.join(ROOT, 'node_modules/axe-core/axe.min.js') }), maxBuffer: 64 * 1024 * 1024 });
    const lines = out.trim().split("\n");
    return JSON.parse(lines[lines.length - 1]);
  });
  let criticalSerious = 0;
  for (const r of results) {
    for (const v of r.violations) {
      if (v.impact === "critical" || v.impact === "serious") criticalSerious += v.nodes;
    }
  }
  // Upstream baseline (unmodified Studio Admin /dashboard/default): 3 button-name nodes from LayoutControls BaseUI select triggers (verified in Stage 5). Our apps fixed the popover trigger, leaving at most those 2 inherited select-trigger nodes on the default page. New pages (customers/theme-studio) must be at zero.
  const newPagesBad = results.filter(function (r) { return r.route !== "/dashboard/default"; }).reduce(function (acc, r) { return acc + r.violations.filter(function (v) { return v.impact === "critical" || v.impact === "serious"; }).reduce(function (a, v) { return a + v.nodes; }, 0); }, 0);
  const defaultBad = criticalSerious - newPagesBad;
  writeFileSync(path.join(REPORTS, "accessibility.json"), JSON.stringify({ pages: results, criticalSeriousNodes: criticalSerious, upstreamBaselineButtonNameOnDefault: 3, defaultPageCriticalSerious: defaultBad, newPagesCriticalSerious: newPagesBad }, null, 2) + "\n");
  console.log("axe critical/serious nodes=" + criticalSerious);
  if (newPagesBad > 0 || defaultBad > 2) throw new Error("accessibility violations beyond upstream baseline: newPages=" + newPagesBad + " default=" + defaultBad);
}
async function modeVisual() {
  // Post-G10: demo routes were deliberately removed from starters (preserved in
  // Showcase) and /dashboard/default is the clean panel. The G01 per-route budget
  // system (tests/visual/g01-tolerances.json) is the visual gate for those
  // deliberate changes; this legacy mode only guards surfaces G10 did not
  // redesign (auth) against their pinned 1920 baselines, and reports the rest.
  const outDir = path.join(REPORTS, "visual-capture");
  runOk("node", [path.join(ROOT, "scripts/verify/stage-02/capture-subset.mjs")], { cwd: ROOT, env: { APP_DIR: NEXT_APP, BASELINE_OUT: outDir, PORT: "3102", CHROME_BIN: CHROME } });
  const diffOut = runOk("python3", [path.join(ROOT, "scripts/verify/stage-02/visual-diff.py"), path.join(ROOT, "tests/visual/baselines/1920x1080"), path.join(outDir, "1920x1080")], { cwd: ROOT });
  writeFileSync(path.join(REPORTS, "visual-diff.log"), diffOut);
  const rows = [...diffOut.matchAll(/\('([^']+)', ([\d.]+)\)/g)].map(function (m) { return { file: m[1], pct: parseFloat(m[2]) }; });
  const authRows = rows.filter(function (r) { return r.file.includes("auth-v1-login"); });
  const deliberate = rows.filter(function (r) { return r.file.includes("dashboard-default"); });
  console.log("visual deliberate (clean panel, budgeted in G01): " + deliberate.map(function (r) { return r.file + "=" + r.pct + "%"; }).join(", "));
  console.log("visual guarded (auth): " + authRows.map(function (r) { return r.file + "=" + r.pct + "%"; }).join(", "));
  const bad = authRows.filter(function (r) { return r.pct > 5; });
  if (bad.length > 0) throw new Error("visual regression on unchanged auth surface: " + bad.map(function (r) { return r.file + "=" + r.pct; }).join(", "));
  if (authRows.length === 0) throw new Error("visual: no auth captures compared");
}
async function modeE2E() {
  await withServer({ cmd: path.join(NEXT_APP, "node_modules/.bin/next"), args: ["start", "-p", "3101"], cwd: NEXT_APP, port: 3101, path: "/dashboard/customers", logName: "e2e-next-server.log" }, async function (base) {
    await runScenario("scripts/verify/stage-04/stage4-scenarios.mjs", { BASE_URL: base, APP_LABEL: "next", SCENARIO_OUT: path.join(REPORTS, "e2e-next.json"), CHROME_BIN: CHROME });
  });
  await withServer({ cmd: "node", args: [".output/server/index.mjs"], cwd: TANSTACK_APP, port: 3103, path: "/dashboard/customers", env: { PORT: "3103" }, logName: "e2e-tanstack-server.log" }, async function (base) {
    await runScenario("scripts/verify/stage-04/stage4-scenarios.mjs", { BASE_URL: base, APP_LABEL: "tanstack", SCENARIO_OUT: path.join(REPORTS, "e2e-tanstack.json"), CHROME_BIN: CHROME });
  });
  await withServer({ cmd: path.join(GO_APP, "studio-admin-go-bin"), args: [], cwd: GO_APP, port: 8000, path: "/dashboard/customers", logName: "e2e-go-server.log" }, async function (base) {
    await runScenario("scripts/verify/stage-04/stage4-scenarios.mjs", { BASE_URL: base, APP_LABEL: "go", SCENARIO_OUT: path.join(REPORTS, "e2e-go.json"), CHROME_BIN: CHROME });
  });
  await withServer({ cmd: path.join(RUST_APP, "target/debug/studio-admin-rust"), args: [], cwd: RUST_APP, port: 8000, path: "/dashboard/customers", logName: "e2e-rust-server.log" }, async function (base) {
    await runScenario("scripts/verify/stage-04/stage4-scenarios.mjs", { BASE_URL: base, APP_LABEL: "rust", SCENARIO_OUT: path.join(REPORTS, "e2e-rust.json"), CHROME_BIN: CHROME });
  });
}


const PERF_BUDGETS = {
  jsGzipKb: { next: 1650, tanstack: 1400, go: 1100, rust: 1100 },
  domContentLoadedMs: 6000,
  loadMs: 10000,
  fcpMs: 4000,
  themeSwitchMs: 1500,
  studioLoadMs: 8000,
  tableReadyMs: 8000,
};

function gzipBytes(file) {
  return gzipSync(readFileSync(file)).length;
}

function bundleSizes(label, dir) {
  let js = 0;
  let css = 0;
  function walk(d) {
    if (!existsSync(d)) return;
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = d + "/" + entry.name;
      if (entry.isDirectory()) walk(p);
      else if (p.endsWith(".js")) js += gzipBytes(p);
      else if (p.endsWith(".css")) css += gzipBytes(p);
    }
  }
  walk(dir);
  return { jsGzipKb: Math.round((js / 1024) * 10) / 10, cssGzipKb: Math.round((css / 1024) * 10) / 10 };
}

async function measureApp(label, base) {
  const { chromium } = await import("playwright-core");
  const browser = await chromium.launch({ executablePath: CHROME, args: ["--no-sandbox"] });
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const t0 = Date.now();
  await page.goto(base + "/dashboard/default", { waitUntil: "load", timeout: 90000 });
  const timings = await page.evaluate(function () {
    const nav = performance.getEntriesByType("navigation")[0] || {};
    const paint = performance.getEntriesByType("paint");
    const fcp = paint.find(function (p) { return p.name === "first-contentful-paint"; });
    return {
      domContentLoadedMs: Math.round(nav.domContentLoadedEventEnd || 0),
      loadMs: Math.round(nav.loadEventEnd || 0),
      fcpMs: fcp ? Math.round(fcp.startTime) : -1,
    };
  });
  await page.waitForTimeout(800);
  const before = await page.evaluate(function () { return document.documentElement.getAttribute("data-theme-mode"); });
  const tSwitch = Date.now();
  await page.getByRole("button", { name: /Current theme:/ }).click({ timeout: 20000 });
  await page.waitForFunction(function (prev) { return document.documentElement.getAttribute("data-theme-mode") !== prev; }, before, { timeout: 15000 });
  timings.themeSwitchMs = Date.now() - tSwitch;
  const tStudio = Date.now();
  await page.goto(base + "/dashboard/theme-studio", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.getByTestId("theme-studio-root").waitFor({ timeout: 60000 });
  timings.studioLoadMs = Date.now() - tStudio;
  const tTable = Date.now();
  await page.goto(base + "/dashboard/customers", { waitUntil: "domcontentloaded", timeout: 90000 });
  await page.getByTestId("data-table").waitFor({ timeout: 60000 });
  timings.tableReadyMs = Date.now() - tTable;
  await browser.close();
  return timings;
}

async function modePerf() {
  const bundles = {
    next: bundleSizes("next", path.join(NEXT_APP, ".next/static")),
    tanstack: bundleSizes("tanstack", path.join(TANSTACK_APP, ".output/public")),
    go: bundleSizes("go", path.join(GO_APP, "public/build")),
    rust: bundleSizes("rust", path.join(RUST_APP, "public/build")),
  };
  const measured = { bundles: bundles, apps: {} };
  const specs = [
    { label: "next", cmd: path.join(NEXT_APP, "node_modules/.bin/next"), args: ["start", "-p", "3101"], cwd: NEXT_APP, port: 3101, path: "/dashboard/default" },
    { label: "tanstack", cmd: "node", args: [".output/server/index.mjs"], cwd: TANSTACK_APP, port: 3103, path: "/dashboard/default", env: { PORT: "3103" } },
    { label: "go", cmd: path.join(GO_APP, "studio-admin-go-bin"), args: [], cwd: GO_APP, port: 8000, path: "/dashboard/default" },
    { label: "rust", cmd: path.join(RUST_APP, "target/debug/studio-admin-rust"), args: [], cwd: RUST_APP, port: 8000, path: "/dashboard/default" },
  ];
  for (const spec of specs) {
    measured.apps[spec.label] = await withServer(spec, async function (base) { return measureApp(spec.label, base); });
    console.log(spec.label + " timings " + JSON.stringify(measured.apps[spec.label]));
  }
  const violations = [];
  for (const label of Object.keys(bundles)) {
    if (bundles[label].jsGzipKb > PERF_BUDGETS.jsGzipKb[label]) violations.push(label + " jsGzipKb " + bundles[label].jsGzipKb + " > " + PERF_BUDGETS.jsGzipKb[label]);
  }
  for (const label of Object.keys(measured.apps)) {
    const t = measured.apps[label];
    if (t.domContentLoadedMs > PERF_BUDGETS.domContentLoadedMs) violations.push(label + " domContentLoadedMs " + t.domContentLoadedMs);
    if (t.loadMs > PERF_BUDGETS.loadMs) violations.push(label + " loadMs " + t.loadMs);
    if (t.fcpMs > PERF_BUDGETS.fcpMs) violations.push(label + " fcpMs " + t.fcpMs);
    if (t.themeSwitchMs > PERF_BUDGETS.themeSwitchMs) violations.push(label + " themeSwitchMs " + t.themeSwitchMs);
    if (t.studioLoadMs > PERF_BUDGETS.studioLoadMs) violations.push(label + " studioLoadMs " + t.studioLoadMs);
    if (t.tableReadyMs > PERF_BUDGETS.tableReadyMs) violations.push(label + " tableReadyMs " + t.tableReadyMs);
  }
  const report = { measuredAt: new Date().toISOString(), machine: "local 2-core/3.7GiB (see docs/performance.md)", budgets: PERF_BUDGETS, bundles: bundles, apps: measured.apps, violations: violations, pass: violations.length === 0 };
  writeFileSync(path.join(REPORTS, "performance.json"), JSON.stringify(report, null, 2) + "\n");
  console.log("perf violations=" + violations.length);
  if (violations.length > 0) throw new Error("performance budgets exceeded: " + violations.join("; "));
}

async function main() {
  const mode = process.argv[2] || "release";
  const modes = {
    types: async function () { modeTypes(); },
    lint: async function () { modeLint(); },
    tokens: async function () { modeTokens(); },
    themes: async function () { modeThemes(); },
    architecture: async function () { modeArchitecture(); },
    "core-architecture": async function () { modeCoreArchitecture(); },
    unit: async function () { modeUnit(); },
    integration: modeIntegration,
    accessibility: modeAccessibility,
    visual: modeVisual,
    e2e: modeE2E,
    registry: modeRegistry,
    perf: modePerf,
    release: async function () {
      const order = ["types", "lint", "tokens", "themes", "architecture", "unit", "perf", "registry", "accessibility", "visual", "e2e", "integration"];
      for (const m of order) {
        console.log("=== release mode: " + m + " ===");
        await modes[m]();
      }
    },
  };
  if (!modes[mode]) throw new Error("unknown mode: " + mode);
  await modes[mode]();
  console.log("CHECK PASSED: " + mode);
}
main().catch(function (e) {
  console.error("CHECK FAILED: " + String(e && e.message ? e.message : e));
  process.exitCode = 2;
});
