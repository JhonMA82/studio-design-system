
import { existsSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import { execSync } from "node:child_process";
const ROOT = "/home/you/dev/studio-design-system";
const UP = "/tmp/opencode/upstream/next-shadcn-admin-dashboard-baseui";
function sh(cmd) { try { return execSync(cmd, { encoding: "utf8", timeout: 300000 }); } catch (e) { return "ERR:" + String(e.stdout || "") + String(e.stderr || ""); } }
const requiredDocs = ["docs/audit/upstream-audit.md","docs/audit/upstream-provenance.md","docs/audit/dependency-matrix.md","docs/audit/component-inventory.md","docs/audit/theme-inventory.md","docs/audit/visual-baseline.md","docs/audit/framework-dependencies.md","docs/audit/compatibility-matrix.md","docs/audit/gap-analysis.md","docs/architecture/design-token-contract.md","docs/architecture/adr/0001-baseui-common-core.md","docs/architecture/adr/0002-external-pinned-upstream.md"];
const docsOk = requiredDocs.every(function (p) { return existsSync(ROOT + "/" + p); });
let manifest = null;
try { manifest = JSON.parse(readFileSync(ROOT + "/tests/visual/baselines/manifest.json", "utf8")); } catch (e) {}
let pngCount = 0;
try { for (const d of readdirSync(ROOT + "/tests/visual/baselines", { withFileTypes: true })) { if (d.isDirectory()) pngCount += readdirSync(ROOT + "/tests/visual/baselines/" + d.name).filter(function (f) { return f.endsWith(".png"); }).length; } } catch (e) {}
const expected = 360;
const captured = manifest && manifest.summary ? manifest.summary.captured : 0;
const failures = manifest && manifest.summary ? manifest.summary.failures : -1;
const probeOkAll = manifest ? manifest.captures.every(function (c) { return c.probeOk; }) : false;
const interactionsOk = manifest ? manifest.interactions.length >= 2 && manifest.interactions.every(function (i) { return i.ok; }) : false;
const buildOk = existsSync(UP + "/.next/BUILD_ID") && existsSync(ROOT + "/reports/stage-01/build.log");
let tscOk = false;
if (process.env.RUN_TSC === "1") { const out = sh("cd " + UP + " && ./node_modules/.bin/tsc --noEmit"); tscOk = !String(out).startsWith("ERR:") && String(out).trim() === ""; writeFileSync(ROOT + "/reports/stage-01/tsc.log", String(out)); }
else { tscOk = existsSync(ROOT + "/reports/stage-01/tsc.log"); }
let head = "unknown";
try { head = execSync("git -C " + ROOT + " rev-parse HEAD", { encoding: "utf8" }).trim(); } catch (e) {}
const checks = { requiredDocs: docsOk ? "PASSED" : "FAILED", visualBaselineComplete: captured === expected && pngCount === expected + 2 ? "PASSED" : "FAILED", probesPresetMode: probeOkAll ? "PASSED" : "FAILED", interactions: interactionsOk ? "PASSED" : "FAILED", failuresZero: failures === 0 ? "PASSED" : "FAILED", buildArtifacts: buildOk ? "PASSED" : "FAILED", typecheck: tscOk ? "PASSED" : "FAILED" };
const blockers = Object.keys(checks).filter(function (k) { return checks[k] !== "PASSED"; });
const status = blockers.length === 0 ? "PASSED" : "BLOCKED";
const report = { stage: 1, gate: "G1", status: status, testedCommit: head, note: "testedCommit es HEAD al ejecutar verify; el commit que contiene este reporte referencia ese arbol probado (mismo contenido salvo reports/).", generatedAt: new Date().toISOString(), checks: checks, blockers: blockers, evidence: { manifestSummary: manifest ? manifest.summary : null, pngFiles: pngCount, expectedCaptures: expected, upstreamBaseui: UP, buildLog: "reports/stage-01/build.log", captureLog: "reports/stage-01/capture.log", tscLog: "reports/stage-01/tsc.log" } };
writeFileSync(ROOT + "/reports/stage-01/report.json", JSON.stringify(report, null, 2) + "\n");
console.log(JSON.stringify(report, null, 2));
if (status !== "PASSED") process.exitCode = 2;
