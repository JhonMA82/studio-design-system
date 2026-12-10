
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
const ROOT = "/home/you/dev/studio-design-system";
function sh(cmd) { try { return { ok: true, out: execSync(cmd, { encoding: "utf8", timeout: 600000, maxBuffer: 64 * 1024 * 1024 }) }; } catch (e) { return { ok: false, out: String((e && e.stdout) || "") + String((e && e.stderr) || "") }; } }
function readJson(p) { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { return null; } }
const checks = {};
const engineTsc = sh("cd " + ROOT + " && ./node_modules/typescript/bin/tsc -p packages/theme-engine/tsconfig.json --noEmit");
checks.engineTypecheck = engineTsc.ok ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-02/engine-tsc-stage3.log", engineTsc.out);
const testCompile = sh("cd " + ROOT + " && rm -rf .test-dist && ./node_modules/typescript/bin/tsc --ignoreDeprecations 6.0 --types node --module commonjs --target es2022 --moduleResolution node --esModuleInterop --skipLibCheck --strict --jsx react-jsx --outDir .test-dist packages/theme-engine/src/index.ts packages/theme-engine/src/store/preferences-store.ts tests/unit/theme-engine.test.ts tests/unit/theme-studio-engine.test.ts && printf '{\"type\":\"commonjs\"}\n' > .test-dist/package.json && node --test .test-dist/tests/unit/theme-engine.test.js .test-dist/tests/unit/theme-studio-engine.test.js");
checks.engineTests23 = testCompile.ok && testCompile.out.indexOf("pass 24") >= 0 ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-02/engine-tests-stage3.log", testCompile.out);
const manifestRun = sh("python3 " + ROOT + "/scripts/verify/stage-02/engine-manifest.py");
const manifest = readJson(ROOT + "/docs/stage-02-engine-manifest.json");
checks.engineIdenticalIn4Apps = manifest && manifest.identicalToCentral && Object.values(manifest.identicalToCentral).every(function (v) { return v === true; }) ? "PASSED" : "FAILED";
const editorPaths = {
  next: "/home/you/dev/studio-admin-next/src/studio-theme-editor/ThemeStudio.tsx",
  tanstack: "/home/you/dev/studio-admin-tanstack/src/studio-theme-editor/ThemeStudio.tsx",
  go: "/home/you/dev/studio-admin-go/resources/js/studio-theme-editor/ThemeStudio.tsx",
  rust: "/home/you/dev/studio-admin-rust/resources/js/studio-theme-editor/ThemeStudio.tsx",
};
checks.themeEditorIn4Apps = Object.values(editorPaths).every(function (p) { return existsSync(p); }) ? "PASSED" : "FAILED";
function scenarioCheck(label) {
  const s = readJson(ROOT + "/reports/stage-02/stage3-" + label + ".json");
  return s && s.passed === 19 && s.total === 19 && s.pageErrors.length === 0 ? "PASSED" : "FAILED";
}
checks.scenariosNext = scenarioCheck("next");
checks.scenariosTanstack = scenarioCheck("tanstack");
checks.scenariosGo = scenarioCheck("go");
checks.scenariosRust = scenarioCheck("rust");
checks.nextBuild = existsSync("/home/you/dev/studio-admin-next/.next/BUILD_ID") ? "PASSED" : "FAILED";
checks.tanstackBuild = existsSync("/home/you/dev/studio-admin-tanstack/.output/server/index.mjs") ? "PASSED" : "FAILED";
checks.goBuild = existsSync("/home/you/dev/studio-admin-go/studio-admin-go-bin") && existsSync("/home/you/dev/studio-admin-go/public/build/manifest.json") ? "PASSED" : "FAILED";
checks.rustBuild = existsSync("/home/you/dev/studio-admin-rust/target/debug/studio-admin-rust") && existsSync("/home/you/dev/studio-admin-rust/public/build/manifest.json") ? "PASSED" : "FAILED";
function scanDir(dir, patterns) {
  const hits = [];
  function walk(d) {
    if (!existsSync(d)) return;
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
  .concat(scanDir(ROOT + "/packages/theme-engine/src/bootstrap", fwPatterns))
  .concat(scanDir(ROOT + "/packages/theme-engine/src/io", fwPatterns));
checks.engineFrameworkFree = engineHits.length === 0 ? "PASSED" : "FAILED";
const goHits = scanDir("/home/you/dev/studio-admin-go/resources/js", fwPatterns);
const rustHits = scanDir("/home/you/dev/studio-admin-rust/resources/js", fwPatterns);
checks.laravelPortsFreeOfNextTanstack = goHits.length === 0 && rustHits.length === 0 ? "PASSED" : "FAILED";
// cross-app export equivalence
let crossOk = true;
const exportIds = [];
for (const label of ["next", "tanstack", "go", "rust"]) {
  const exp = readJson(ROOT + "/reports/stage-02/theme-export-" + label + ".json");
  if (!exp || exp.schemaVersion !== 1 || !exp.tokens || !exp.tokens.light || exp.tokens.light.primary !== "#ff0000" || !exp.tokens.dark || exp.tokens.dark.primary !== "#00ff00") crossOk = false;
  else exportIds.push(exp.id);
}
checks.crossAppExportEquivalence = crossOk && exportIds.length === 4 ? "PASSED" : "FAILED";
// visual regression stage3 vs stage1 baseline (sidebar gains Theme Studio item: allow <2% mean)
const diffLog = existsSync(ROOT + "/reports/stage-02/next-visual-diff-stage3.log") ? readFileSync(ROOT + "/reports/stage-02/next-visual-diff-stage3.log", "utf8") : "";
const meanMatch = diffLog.match(/MEAN_PCT ([\d.]+)/);
const meanPct = meanMatch ? parseFloat(meanMatch[1]) : 999;
checks.visualRegressionDocumented = meanPct < 2 ? "PASSED" : "FAILED";
let head = "unknown";
try { head = execSync("git -C " + ROOT + " rev-parse HEAD", { encoding: "utf8" }).trim(); } catch (e) {}
const blockers = Object.keys(checks).filter(function (k) { return checks[k] !== "PASSED"; });
const report = {
  stage: 3, gate: "G3", status: blockers.length === 0 ? "PASSED" : "BLOCKED", testedCommit: head,
  generatedAt: new Date().toISOString(), checks: checks, blockers: blockers,
  evidence: {
    engineManifest: "docs/stage-02-engine-manifest.json",
    engineVersion: "0.2.0",
    scenarios: ["next", "tanstack", "go", "rust"].map(function (l) { const s = readJson(ROOT + "/reports/stage-02/stage3-" + l + ".json"); return s ? { app: l, passed: s.passed, total: s.total, customId: s.customId } : { app: l, passed: 0, total: 0 }; }),
    crossAppExports: exportIds,
    nextVisualMeanDiffPctStage3: meanPct,
    engineHits: engineHits, goImportHits: goHits, rustImportHits: rustHits,
    apps: {
      next: "/home/you/dev/studio-admin-next",
      tanstack: "/home/you/dev/studio-admin-tanstack",
      go: "/home/you/dev/studio-admin-go",
      rust: "/home/you/dev/studio-admin-rust"
    },
    scopeNotes: [
      "Layout mode changes apply on reload/next navigation for server-read layouts (Next RSC, TanStack loader re-runs on load); TanStack also overrides live from store after sync.",
      "Portal contents (Dialog/Select/Tooltip) inherit root vars, not scoped preview vars; Theme Studio documents this and offers Vista previa en la app.",
      "Duplicate of a builtin captures computed tokens of the current mode; the other mode starts from engine default tokens.",
      "Branding logos/favicons stored as validated data URLs in localStorage (Stage 6 moves org branding to backend storage)."
    ]
  }
};
writeFileSync(ROOT + "/reports/stage-02/report-stage3.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (report.status !== "PASSED") process.exitCode = 2;
