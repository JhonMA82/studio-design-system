
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { execSync } from "node:child_process";
const ROOT = "/home/you/dev/studio-design-system";
function sh(cmd) { try { return { ok: true, out: execSync(cmd, { encoding: "utf8", timeout: 600000, maxBuffer: 64 * 1024 * 1024 }) }; } catch (e) { return { ok: false, out: String((e && e.stdout) || "") + String((e && e.stderr) || "") }; } }
function readJson(p) { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { return null; } }
const checks = {};
// 1 engine typecheck + tests
const tscBin = ROOT + "/node_modules/typescript/bin/tsc";
const engineTsc = sh("cd " + ROOT + " && ./node_modules/typescript/bin/tsc -p packages/theme-engine/tsconfig.json --noEmit");
checks.engineTypecheck = engineTsc.ok ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-02/engine-tsc.log", engineTsc.out);
const testCompile = sh("cd " + ROOT + " && rm -rf .test-dist && ./node_modules/typescript/bin/tsc --ignoreDeprecations 6.0 --types node --module commonjs --target es2022 --moduleResolution node --esModuleInterop --skipLibCheck --strict --jsx react-jsx --outDir .test-dist packages/theme-engine/src/index.ts packages/theme-engine/src/store/preferences-store.ts tests/unit/theme-engine.test.ts && printf '{\"type\":\"commonjs\"}\n' > .test-dist/package.json && node --test .test-dist/tests/unit/theme-engine.test.js");
checks.engineContractTests = testCompile.ok && testCompile.out.indexOf("pass 14") >= 0 ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-02/engine-tests.log", testCompile.out);
// 2 manifest identical
const manifestRun = sh("python3 " + ROOT + "/scripts/verify/stage-02/engine-manifest.py");
const manifest = readJson(ROOT + "/docs/stage-02-engine-manifest.json");
checks.engineIdenticalIn4Apps = manifest && manifest.identicalToCentral && Object.values(manifest.identicalToCentral).every(function (v) { return v === true; }) ? "PASSED" : "FAILED";
// 3 scenarios per app
function scenarioCheck(label) {
  const s = readJson(ROOT + "/reports/stage-02/scenarios-" + label + ".json");
  return s && s.passed === 12 && s.total === 12 && s.pageErrors.length === 0 ? "PASSED" : "FAILED";
}
checks.scenariosNext = scenarioCheck("next");
checks.scenariosTanstack = scenarioCheck("tanstack");
checks.scenariosGo = scenarioCheck("go");
checks.scenariosRust = scenarioCheck("rust");
// 4 builds evidence
checks.nextBuild = existsSync("/home/you/dev/studio-admin-next/.next/BUILD_ID") ? "PASSED" : "FAILED";
checks.tanstackBuild = existsSync("/home/you/dev/studio-admin-tanstack/.output/server/index.mjs") ? "PASSED" : "FAILED";
checks.goBuild = existsSync("/home/you/dev/studio-admin-go/studio-admin-go-bin") && existsSync("/home/you/dev/studio-admin-go/public/build/manifest.json") ? "PASSED" : "FAILED";
const cargoLog = existsSync(ROOT + "/reports/stage-02/rust-cargo-check.log") ? readFileSync(ROOT + "/reports/stage-02/rust-cargo-check.log", "utf8") : "";
checks.rustCargoCheck = cargoLog.indexOf("Finished") >= 0 ? "PASSED" : "FAILED";
checks.rustFrontendBuild = existsSync("/home/you/dev/studio-admin-rust/public/build/manifest.json") ? "PASSED" : "FAILED";
// 5 architecture: no framework imports in engine pure modules
function scanDir(dir, patterns) {
  const hits = [];
  function walk(d) {
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = d + "/" + entry.name;
      if (entry.isDirectory()) walk(p);
      else if (/\.(ts|tsx)$/.test(entry.name)) {
        const t = readFileSync(p, "utf8");
        for (const pat of patterns) { if (t.indexOf(pat) >= 0) hits.push(p + " :: " + pat); }
      }
    }
  }
  walk(dir);
  return hits;
}
const fwPatterns = ["from \"next/", "from '@tanstack/react-start", "from \"@tanstack/react-start", "from \"@tanstack/react-router", "from \"@inertiajs/", "from \"next-themes"];
const engineHits = scanDir(ROOT + "/packages/theme-engine/src/contracts", fwPatterns)
  .concat(scanDir(ROOT + "/packages/theme-engine/src/persistence", fwPatterns))
  .concat(scanDir(ROOT + "/packages/theme-engine/src/resolver", fwPatterns))
  .concat(scanDir(ROOT + "/packages/theme-engine/src/runtime", fwPatterns))
  .concat(scanDir(ROOT + "/packages/theme-engine/src/bootstrap", fwPatterns));
checks.engineFrameworkFree = engineHits.length === 0 ? "PASSED" : "FAILED";
const goHits = scanDir("/home/you/dev/studio-admin-go/resources/js", fwPatterns);
const rustHits = scanDir("/home/you/dev/studio-admin-rust/resources/js", fwPatterns);
checks.laravelPortsFreeOfNextTanstack = goHits.length === 0 && rustHits.length === 0 ? "PASSED" : "FAILED";
// 6 visual regression (next subset)
const diffLog = existsSync(ROOT + "/reports/stage-02/next-visual-diff.log") ? readFileSync(ROOT + "/reports/stage-02/next-visual-diff.log", "utf8") : "";
const meanMatch = diffLog.match(/MEAN_PCT ([\d.]+)/);
const meanPct = meanMatch ? parseFloat(meanMatch[1]) : 999;
checks.visualRegressionDocumented = meanPct < 1 ? "PASSED" : "FAILED";
let head = "unknown";
try { head = execSync("git -C " + ROOT + " rev-parse HEAD", { encoding: "utf8" }).trim(); } catch (e) {}
const blockers = Object.keys(checks).filter(function (k) { return checks[k] !== "PASSED"; });
const report = {
  stage: 2, gate: "G2", status: blockers.length === 0 ? "PASSED" : "BLOCKED", testedCommit: head,
  generatedAt: new Date().toISOString(), checks: checks, blockers: blockers,
  evidence: {
    engineManifest: "docs/stage-02-engine-manifest.json",
    engineHits: engineHits, goImportHits: goHits, rustImportHits: rustHits,
    nextVisualMeanDiffPct: meanPct,
    scenarios: ["next", "tanstack", "go", "rust"].map(function (l) { const s = readJson(ROOT + "/reports/stage-02/scenarios-" + l + ".json"); return s ? { app: l, passed: s.passed, total: s.total } : { app: l, passed: 0, total: 0 }; }),
    tanstackTypecheckNote: "4 pre-existing upstream errors, identical files vs upstream clone, none in studio-theme-engine (reports/stage-02/tanstack-tsc.log)",
    apps: {
      next: "/home/you/dev/studio-admin-next",
      tanstack: "/home/you/dev/studio-admin-tanstack",
      go: "/home/you/dev/studio-admin-go (scaffold oficial laravel new --go + overlay frontend previo + glue minimo admin + sqlite local)",
      rust: "/home/you/dev/studio-admin-rust (scaffold oficial laravel new --rust + mismo overlay + sqlite local)"
    }
  }
};
writeFileSync(ROOT + "/reports/stage-02/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (report.status !== "PASSED") process.exitCode = 2;
