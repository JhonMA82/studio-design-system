
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
const ROOT = "/home/you/dev/studio-design-system";
function sh(cmd) { try { return { ok: true, out: execSync(cmd, { encoding: "utf8", timeout: 600000, maxBuffer: 64 * 1024 * 1024 }) }; } catch (e) { return { ok: false, out: String((e && e.stdout) || "") + String((e && e.stderr) || "") }; } }
function readJson(p) { try { return JSON.parse(readFileSync(p, "utf8")); } catch (e) { return null; } }
const checks = {};
const engineTsc = sh("cd " + ROOT + " && ./node_modules/typescript/bin/tsc -p packages/theme-engine/tsconfig.json --noEmit");
checks.engineTypecheck = engineTsc.ok ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-04/engine-tsc.log", engineTsc.out);
const testCompile = sh("cd " + ROOT + " && rm -rf .test-dist && ./node_modules/typescript/bin/tsc --ignoreDeprecations 6.0 --types node --module commonjs --target es2022 --moduleResolution node --esModuleInterop --skipLibCheck --strict --jsx react-jsx --outDir .test-dist packages/theme-engine/src/index.ts packages/theme-engine/src/store/preferences-store.ts tests/unit/theme-engine.test.ts tests/unit/theme-studio-engine.test.ts && printf '{\"type\":\"commonjs\"}\n' > .test-dist/package.json && node --test .test-dist/tests/unit/theme-engine.test.js .test-dist/tests/unit/theme-studio-engine.test.js");
checks.engineTests23 = testCompile.ok && testCompile.out.indexOf("pass 24") >= 0 ? "PASSED" : "FAILED";
writeFileSync(ROOT + "/reports/stage-04/engine-tests.log", testCompile.out);
// patterns normalized identical across apps (laravel ui prefix normalized)
function hashPatterns(dir, normalizeLaravel) {
  const out = {};
  function walk(d, rel) {
    if (!existsSync(d)) return;
    for (const entry of readdirSync(d, { withFileTypes: true })) {
      const p = d + "/" + entry.name;
      const r = rel ? rel + "/" + entry.name : entry.name;
      if (entry.isDirectory()) walk(p, r);
      else {
        let content = readFileSync(p, "utf8");
        if (normalizeLaravel) content = content.split("@/studio/components/ui/").join("@/components/ui/");
        out[r] = createHash("sha256").update(content).digest("hex");
      }
    }
  }
  walk(dir, "");
  return out;
}
const centralPatterns = hashPatterns(ROOT + "/packages/patterns/src", false);
const appPatterns = {
  next: hashPatterns("/home/you/dev/studio-admin-next/src/studio-patterns", false),
  tanstack: hashPatterns("/home/you/dev/studio-admin-tanstack/src/studio-patterns", false),
  go: hashPatterns("/home/you/dev/studio-admin-go/resources/js/studio-patterns", true),
  rust: hashPatterns("/home/you/dev/studio-admin-rust/resources/js/studio-patterns", true),
};
function sameMap(a, b) {
  const ak = Object.keys(a).sort();
  const bk = Object.keys(b).sort();
  if (ak.length !== bk.length) return false;
  for (let i = 0; i < ak.length; i++) { if (ak[i] !== bk[i] || a[ak[i]] !== b[bk[i]]) return false; }
  return true;
}
checks.patternsIdenticalIn4Apps = ["next", "tanstack", "go", "rust"].every(function (k) { return sameMap(centralPatterns, appPatterns[k]); }) ? "PASSED" : "FAILED";
// skills present with purpose section
const skillDirs = ["studio", "studio-framework", "studio-design-system", "studio-theme", "studio-layout", "studio-components", "studio-resource", "studio-data-table", "studio-forms", "studio-dashboard", "studio-accessibility", "studio-verification"];
checks.skillsPresent = skillDirs.every(function (d) {
  const p = ROOT + "/skills/" + d + "/SKILL.md";
  return existsSync(p) && readFileSync(p, "utf8").indexOf("## Purpose") >= 0;
}) ? "PASSED" : "FAILED";
function scenarioCheck(label) {
  const s = readJson(ROOT + "/reports/stage-04/stage4-" + label + ".json");
  return s && s.passed === 14 && s.total === 14 && s.pageErrors.length === 0 ? "PASSED" : "FAILED";
}
checks.scenariosNext = scenarioCheck("next");
checks.scenariosTanstack = scenarioCheck("tanstack");
checks.scenariosGo = scenarioCheck("go");
checks.scenariosRust = scenarioCheck("rust");
function loadsDetail(label) {
  const s = readJson(ROOT + "/reports/stage-04/stage4-" + label + ".json");
  if (!s) return "";
  const found = s.results.find(function (r) { return r.name === "customers-loads"; });
  return found ? found.detail : "";
}
checks.backendModesHonest = (loadsDetail("go").indexOf("backend") >= 0 && loadsDetail("rust").indexOf("backend") >= 0 && loadsDetail("next").indexOf("demo") >= 0 && loadsDetail("tanstack").indexOf("demo") >= 0) ? "PASSED" : "FAILED";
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
const fwPatterns = ["from \"next/", "from '@tanstack/react-start", "from \"@tanstack/react-start", "from \"@tanstack/react-router", "from \"next-themes"];
const goHits = scanDir("/home/you/dev/studio-admin-go/resources/js", fwPatterns);
const rustHits = scanDir("/home/you/dev/studio-admin-rust/resources/js", fwPatterns);
checks.laravelPortsFreeOfNextTanstack = goHits.length === 0 && rustHits.length === 0 ? "PASSED" : "FAILED";
checks.galleryAndCustomersRoutes = [
  "/home/you/dev/studio-admin-next/src/app/(main)/dashboard/gallery/page.tsx",
  "/home/you/dev/studio-admin-next/src/app/(main)/dashboard/customers/page.tsx",
  "/home/you/dev/studio-admin-tanstack/src/routes/(main)/dashboard/gallery/route.tsx",
  "/home/you/dev/studio-admin-tanstack/src/routes/(main)/dashboard/customers/route.tsx",
  "/home/you/dev/studio-admin-go/resources/js/pages/Reference/dashboard/gallery.tsx",
  "/home/you/dev/studio-admin-go/resources/js/pages/Reference/dashboard/customers.tsx",
  "/home/you/dev/studio-admin-go/handlers/customers/customers.go",
  "/home/you/dev/studio-admin-rust/resources/js/pages/Reference/dashboard/customers.tsx",
  "/home/you/dev/studio-admin-rust/src/http/handlers/customers.rs",
].every(function (p) { return existsSync(p); }) ? "PASSED" : "FAILED";
let head = "unknown";
try { head = execSync("git -C " + ROOT + " rev-parse HEAD", { encoding: "utf8" }).trim(); } catch (e) {}
const blockers = Object.keys(checks).filter(function (k) { return checks[k] !== "PASSED"; });
const report = {
  stage: 4, gate: "G4", status: blockers.length === 0 ? "PASSED" : "BLOCKED", testedCommit: head,
  generatedAt: new Date().toISOString(), checks: checks, blockers: blockers,
  evidence: {
    scenarios: ["next", "tanstack", "go", "rust"].map(function (l) { const s = readJson(ROOT + "/reports/stage-04/stage4-" + l + ".json"); return s ? { app: l, passed: s.passed, total: s.total, mode: loadsDetail(l) } : { app: l, passed: 0, total: 0, mode: "" }; }),
    patternsFiles: Object.keys(centralPatterns).length,
    skills: skillDirs,
    goImportHits: goHits, rustImportHits: rustHits,
    agentTaskRecord: "docs/stage-04-agent-task.md",
    apps: { next: "/home/you/dev/studio-admin-next", tanstack: "/home/you/dev/studio-admin-tanstack", go: "/home/you/dev/studio-admin-go", rust: "/home/you/dev/studio-admin-rust" },
    scopeNotes: [
      "Next/TanStack Customers is a labelled client demo (localStorage) because those templates have no domain backend; Laravel Go/Rust Customers use real DB CRUD.",
      "DataTable server mode is implemented in the pattern (manual props) but Customers uses client mode in all stacks at reference scale; server mode consumers fetch via their loader/props.",
      "Gallery sidebar additions (Gallery, Customers items) are intentional visual deltas on top of the Stage 3 capture diff (mean 1.3782%)."
    ]
  }
};
writeFileSync(ROOT + "/reports/stage-04/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (report.status !== "PASSED") process.exitCode = 2;
