
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const SIBLINGS = path.dirname(ROOT);
const R5 = path.join(ROOT, "reports/stage-05");
function sh(cmd) { try { return { ok: true, out: execSync(cmd, { cwd: ROOT, encoding: "utf8", timeout: 600000, maxBuffer: 64 * 1024 * 1024 }) }; } catch (e) { return { ok: false, out: String((e && e.stdout) || "") + String((e && e.stderr) || "") }; } }
function readJson(p) { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { return null; } }
function readText(p) { try { return readFileSync(p, "utf8"); } catch (e) { return ""; } }
const checks = {};

// engine tests (rerun compile+run)
const testCompile = sh("rm -rf .test-dist && mkdir -p .test-dist && printf '{\"type\":\"commonjs\"}\\n' > .test-dist/package.json && ./node_modules/typescript/bin/tsc --ignoreDeprecations 6.0 --types node --module commonjs --target es2022 --moduleResolution node --esModuleInterop --skipLibCheck --strict --jsx react-jsx --outDir .test-dist packages/theme-engine/src/index.ts packages/theme-engine/src/store/preferences-store.ts tests/unit/theme-engine.test.ts tests/unit/theme-studio-engine.test.ts && node --test .test-dist/tests/unit/theme-engine.test.js .test-dist/tests/unit/theme-studio-engine.test.js");
checks.engineTests23 = testCompile.ok && testCompile.out.indexOf("pass 24") >= 0 ? "PASSED" : "FAILED";
writeFileSync(path.join(R5, "gate-engine-tests.log"), testCompile.out);

// release log completeness
const releaseLog = readText(path.join(R5, "verify-release.log"));
const releaseModes = ["types", "lint", "tokens", "themes", "architecture", "unit", "perf", "registry", "accessibility", "visual", "e2e", "integration"];
checks.releaseRunComplete = releaseModes.every(function (m) { return releaseLog.indexOf("=== release mode: " + m + " ===") >= 0; }) && releaseLog.indexOf("CHECK FAILED") < 0 ? "PASSED" : "FAILED";
checks.registryAddVerified = releaseLog.indexOf("registry add verified identical") >= 0 ? "PASSED" : "FAILED";

// registry artifacts
let registryOk = true;
for (const name of ["theme-engine", "patterns", "theme-studio", "theme-tokens"]) {
  const item = readJson(path.join(ROOT, "registry/dist/r", name + ".json"));
  if (!item || !item.name || !item.type || !Array.isArray(item.files) || item.files.length === 0) registryOk = false;
  else {
    for (const f of item.files) { if (!f.target || typeof f.content !== "string" || f.content.length === 0) registryOk = false; }
  }
}
checks.registryArtifacts = registryOk && existsSync(path.join(ROOT, "registry/dist/r/registry.json")) ? "PASSED" : "FAILED";

// clean installs logs
function logHas(file, markers) {
  const t = readText(path.join(R5, file));
  return markers.every(function (m) { return t.indexOf(m) >= 0; });
}
checks.cleanNext = logHas("clean-next.log", ["NPM_CI:0", "TSC:0", "BUILD:0"]) ? "PASSED" : "FAILED";
checks.cleanTanstack = logHas("clean-tanstack.log", ["NPM_CI:0", "GEN:0", "BUILD:0", "OUTPUT_OK"]) ? "PASSED" : "FAILED";
checks.cleanGo = logHas("clean-go.log", ["NPM_CI:0", "TSC:0", "FRONT:0", "GO_BUILD:0", "MIGRATE:0"]) ? "PASSED" : "FAILED";
checks.cleanRust = logHas("clean-rust.log", ["NPM_CI:0", "TSC:0", "FRONT:0", "CARGO:0"]) ? "PASSED" : "FAILED";

// update scenario
const update = readJson(path.join(R5, "update-check.json"));
checks.updateScenario = update && update.passed === 6 && update.total === 6 ? "PASSED" : "FAILED";
const updateBuildLog = readText(path.join(R5, "update-build2.log"));
checks.updateBuild = updateBuildLog.indexOf("dashboard/customers") >= 0 && updateBuildLog.indexOf("dashboard/invoices-lite") >= 0 ? "PASSED" : "FAILED";

// accessibility + visual + e2e + integration artifacts
const a11y = readJson(path.join(R5, "accessibility.json"));
checks.accessibilityAxe = a11y && a11y.newPagesCriticalSerious === 0 && a11y.defaultPageCriticalSerious <= 2 ? "PASSED" : "FAILED";
const diffLog = readText(path.join(R5, "visual-diff.log"));
const meanMatch = diffLog.match(/MEAN_PCT ([\d.]+)/);
const meanPct = meanMatch ? parseFloat(meanMatch[1]) : 999;
checks.visualMeanUnder2 = meanPct < 2 ? "PASSED" : "FAILED";
function scenarioPassed(file, expected) {
  const s = readJson(file);
  return s && s.passed === expected && s.total === expected ? "PASSED" : "FAILED";
}
checks.e2eNext = scenarioPassed(path.join(R5, "e2e-next.json"), 14);
checks.e2eTanstack = scenarioPassed(path.join(R5, "e2e-tanstack.json"), 14);
checks.e2eGo = scenarioPassed(path.join(R5, "e2e-go.json"), 14);
checks.e2eRust = scenarioPassed(path.join(R5, "e2e-rust.json"), 14);
checks.integrationNext = scenarioPassed(path.join(R5, "integration-next.json"), 12);

// architecture + autonomy
function scanImports(dir, patterns, hits) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const p = dir + "/" + entry.name;
    if (entry.isDirectory()) scanImports(p, patterns, hits);
    else if (/\.(ts|tsx)$/.test(entry.name)) {
      const t = readFileSync(p, "utf8");
      for (const pat of patterns) { if (t.indexOf(pat) >= 0) hits.push(p); }
    }
  }
}
const fw = ["from \"next/", "from \"@tanstack/react-start", "from \"@tanstack/react-router", "from \"next-themes"];
const archHits = [];
scanImports(SIBLINGS + "/studio-admin-go/resources/js", fw, archHits);
scanImports(SIBLINGS + "/studio-admin-rust/resources/js", fw, archHits);
let localDeps = 0;
for (const app of [path.join(SIBLINGS, "studio-admin-next"), path.join(SIBLINGS, "studio-admin-tanstack"), path.join(SIBLINGS, "studio-admin-go"), path.join(SIBLINGS, "studio-admin-rust")]) {
  const pkg = readJson(path.join(app, "package.json")) || {};
  const all = Object.assign({}, pkg.dependencies || {}, pkg.devDependencies || {});
  for (const v of Object.values(all)) { if (String(v).indexOf("file:") === 0 || String(v).indexOf("link:") === 0) localDeps += 1; }
}
checks.architectureAndAutonomy = archHits.length === 0 && localDeps === 0 ? "PASSED" : "FAILED";

// workflows + docs + licenses
const workflowFiles = [
  SIBLINGS + "/studio-admin-next/.github/workflows/ci.yml",
  SIBLINGS + "/studio-admin-tanstack/.github/workflows/ci.yml",
  SIBLINGS + "/studio-admin-go/.github/workflows/ci.yml",
  SIBLINGS + "/studio-admin-rust/.github/workflows/ci.yml",
  path.join(ROOT, ".github/workflows/ci.yml"),
  path.join(ROOT, ".github/workflows/release.yml"),
];
checks.workflowsPresent = workflowFiles.every(function (p) { return existsSync(p) && readText(p).indexOf("runs-on:") >= 0; }) ? "PASSED" : "FAILED";
const docFiles = ["CHANGELOG.md", "docs/versioning.md", "docs/install.md", "docs/upgrading.md", "docs/upstream-update.md", "docs/licenses.md", "docs/licenses.json", "registry/README.md", "docs/stage-04-agent-task.md"];
checks.docsPresent = docFiles.every(function (p) { return existsSync(path.join(ROOT, p)); }) ? "PASSED" : "FAILED";
const licenses = readJson(path.join(ROOT, "docs/licenses.json"));
checks.licensesInventory = licenses && licenses.countsByLicense && licenses.countsByLicense["next-npm"] && licenses.apps && licenses.apps["next"] ? "PASSED" : "FAILED";
const perf = readJson(path.join(R5, "performance.json"));
checks.performanceBudgets = perf && perf.pass === true ? "PASSED" : "FAILED";
checks.versionsAligned = ["studio-admin-next", "studio-admin-tanstack", "studio-admin-go", "studio-admin-rust"].every(function (a) {
  return readText(path.join(SIBLINGS, a, "VERSION")).indexOf("1.1.0") >= 0;
}) ? "PASSED" : "FAILED";

let head = "unknown";
try { head = execSync("git -C " + ROOT + " rev-parse HEAD", { encoding: "utf8" }).trim(); } catch (e) {}
const blockers = Object.keys(checks).filter(function (k) { return checks[k] !== "PASSED"; });
const report = {
  stage: 5, gate: "G5", status: blockers.length === 0 ? "PASSED" : "BLOCKED", testedCommit: head,
  generatedAt: new Date().toISOString(), checks: checks, blockers: blockers,
  evidence: {
    releaseLog: "reports/stage-05/verify-release.log",
    cleanLogs: ["clean-next.log", "clean-tanstack.log", "clean-go.log", "clean-rust.log"],
    updateCheck: "reports/stage-05/update-check.json",
    accessibility: "reports/stage-05/accessibility.json",
    visualMeanDiffPct: meanPct,
    e2e: ["next", "tanstack", "go", "rust"].map(function (l) { const s = readJson(path.join(R5, "e2e-" + l + ".json")); return s ? { app: l, passed: s.passed, total: s.total } : { app: l, passed: 0, total: 0 }; }),
    archHits: archHits,
    scopeNotes: [
      "GitHub Actions workflows are committed and YAML-valid; actual GitHub runs require publishing the five repos (they have no remotes in this environment). Equivalent local matrix evidence is in the clean-install and release logs.",
      "Registry is verified against a locally served registry/dist; publishing to a public URL is a release hosting step documented in registry/README.md.",
      "Upstream axe baseline: /dashboard/default on the unmodified upstream template has the same 3 button-name nodes (LayoutControls popover + 2 BaseUI select triggers); in our apps those triggers now carry aria-labels, so they no longer appear."
    ]
  }
};
writeFileSync(path.join(R5, "report.json"), JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (report.status !== "PASSED") process.exitCode = 2;
