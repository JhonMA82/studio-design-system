#!/usr/bin/env node
// Quality-gate controller: G01 -> G12 sequential accreditation.
// Evidence is written only by this controller (reports/gates/Gxx.json) and is
// revalidated against current HEADs on every status/verify run. A gate whose
// evidence does not match the current commits is STALE and blocks successors.
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { projects } from "./stage-01/inventory.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const GATE_DIR = process.env.STUDIO_GATE_DIR || path.join(ROOT, "reports/gates");
const STATUS_FILE = path.join(ROOT, "docs/implementation/implementation-status.json");
const REPO_NAMES = Object.keys(projects);

function gitHead(dir) {
  try {
    return spawnSync("git", ["-C", dir, "rev-parse", "HEAD"], { encoding: "utf8" }).stdout.trim() || null;
  } catch { return null; }
}
function currentHeads(dirs = projects) {
  return Object.fromEntries(Object.entries(dirs).map(([name, dir]) => [name, gitHead(dir)]));
}

const EVIDENCE_ONLY = /^(reports\/gates\/|docs\/implementation\/implementation-status\.json|reports\/stage-01\/g01\/|reports\/stage-01\/current\/|reports\/stage-05\/)/;
export function commitIsStale(name, evidenceCommit, currentHead, dirs = projects) {
  // Unknown HEAD (e.g. central-only CI without sibling checkouts) is not stale
  // evidence; the missing checkout stays visible as null in the status report.
  // Missing evidence commits are always stale.
  if (!evidenceCommit) return true;
  if (!currentHead) return false;
  if (evidenceCommit === currentHead) return false;
  if (name !== "studio-design-system") return true;
  // A shallow clone (CI default fetch-depth=1) cannot prove staleness by diff;
  // treat it as unknown rather than stale. Full clones still diff strictly.
  const shallow = spawnSync("git", ["-C", dirs[name], "rev-parse", "--is-shallow-repository"], { encoding: "utf8" });
  if (shallow.status === 0 && shallow.stdout.trim() === "true") return false;
  const present = spawnSync("git", ["-C", dirs[name], "cat-file", "-e", evidenceCommit], { encoding: "utf8" });
  if (present.status !== 0) return true;
  const res = spawnSync("git", ["-C", dirs[name], "diff", "--name-only", evidenceCommit, currentHead], { encoding: "utf8" });
  if (res.status !== 0) return true;
  const changed = res.stdout.split(String.fromCharCode(10)).filter(Boolean);
  return changed.length > 0 && !changed.every((f) => EVIDENCE_ONLY.test(f));
}
function hashes(dir) {
  if (!existsSync(dir)) return {};
  return Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => path.relative(dir, path.join(e.parentPath, e.name)))
      .sort()
      .map((f) => [f, createHash("sha256").update(readFileSync(path.join(dir, f))).digest("hex")]),
  );
}
// Full-tree sync check over every distributed engine file (not a sample).
export function coreSyncDifferences(centralDir, copies) {
  const central = hashes(centralDir);
  const diffs = [];
  for (const [name, dir] of Object.entries(copies)) {
    const copy = hashes(dir);
    for (const key of new Set([...Object.keys(central), ...Object.keys(copy)])) {
      if (central[key] !== copy[key]) diffs.push(name + "/" + key);
    }
  }
  return diffs;
}

// --- postcondition helpers -------------------------------------------------
function postG01() {
  const out = process.env.STUDIO_G01_OUTPUT || path.join(ROOT, "reports/stage-01/current");
  const file = path.join(out, "g01.json");
  if (!existsSync(file)) return { id: "g01-evidence", status: "FAILED", reason: "missing " + file };
  const report = JSON.parse(readFileSync(file, "utf8"));
  if (report.status !== "PASSED") return { id: "g01-evidence", status: "FAILED", reason: "g01.json status=" + report.status };
  const heads = currentHeads();
  for (const [name, head] of Object.entries(heads)) {
    if (report.repositories?.[name]?.commit !== head) {
      return { id: "g01-evidence", status: "FAILED", reason: "stale evidence for " + name + ": evidence=" + report.repositories?.[name]?.commit + " current=" + head };
    }
  }
  const missing = (report.evidence || []).filter((f) => !existsSync(path.join(out, f)));
  if (missing.length) return { id: "g01-evidence", status: "FAILED", reason: "missing evidence files: " + missing.slice(0, 5).join(", ") };
  return { id: "g01-evidence", status: "PASSED" };
}
function postTokenDirection() {
  const dir = path.join(ROOT, "packages/tokens/src");
  const hits = [];
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isFile() || !/\.tsx?$/.test(e.name)) continue;
    const text = readFileSync(path.join(dir, e.name), "utf8");
    for (const m of text.matchAll(/from\s+["']([^"']+)["']/g)) {
      if (/validation|runtime|resolver|persistence|bootstrap|store\//.test(m[1])) hits.push(e.name + " -> " + m[1]);
    }
  }
  // tokens may only depend on the foundation module (contracts/tokens)
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (!e.isFile() || !/\.tsx?$/.test(e.name)) continue;
    const text = readFileSync(path.join(dir, e.name), "utf8");
    for (const m of text.matchAll(/from\s+["']([^"']+)["']/g)) {
      if (m[1].includes("theme-engine") && !m[1].includes("contracts/tokens")) hits.push(e.name + " -> " + m[1]);
    }
  }
  return hits.length
    ? { id: "token-dependency-direction", status: "FAILED", reason: hits.join(", ") }
    : { id: "token-dependency-direction", status: "PASSED" };
}
function postPresets() {
  const text = readFileSync(path.join(ROOT, "packages/theme-engine/src/contracts/themes.ts"), "utf8");
  const labels = ["Default", "Brutalist", "Soft Pop", "Tangerine"];
  const missing = labels.filter((l) => !text.includes('label: "' + l + '"'));
  return missing.length
    ? { id: "builtin-presets", status: "FAILED", reason: "missing presets: " + missing.join(",") }
    : { id: "builtin-presets", status: "PASSED" };
}
function postThemeInheritance() {
  const defs = readFileSync(path.join(ROOT, "packages/theme-engine/src/contracts/themes.ts"), "utf8");
  const resolver = readFileSync(path.join(ROOT, "packages/theme-engine/src/resolver/resolve.ts"), "utf8");
  const ok = /extends\??:/.test(defs) && /resolveTheme|fullyResolved|flattenTheme/.test(resolver);
  return ok
    ? { id: "theme-inheritance", status: "PASSED" }
    : { id: "theme-inheritance", status: "FAILED", reason: "ThemeDefinition has no parent/extends or resolver has no fully-resolved export" };
}
function postPatterns() {
  const base = path.join(ROOT, "packages/patterns/src");
  const needed = ["structure/app-shell.tsx", "data/data-table.tsx", "forms/resource-form.tsx", "dashboards/metric-card.tsx", "states/confirm-dialog.tsx"];
  const missing = needed.filter((f) => !existsSync(path.join(base, f)));
  return missing.length
    ? { id: "priority-patterns", status: "FAILED", reason: "missing: " + missing.join(",") }
    : { id: "priority-patterns", status: "PASSED" };
}
function postDataTableServer() {
  const text = readFileSync(path.join(ROOT, "packages/patterns/src/data/data-table.tsx"), "utf8");
  const ok = text.includes("manualPagination:") && text.includes("DataTableServerProps") && text.includes("pageCount");
  return { id: "data-table-server-mode", status: ok ? "PASSED" : "FAILED", reason: ok ? "" : "DataTable pattern lacks demonstrable server pagination mode" };
}
function postShowcase() {
  const ok = existsSync(path.join(ROOT, "apps/showcase/package.json"));
  return { id: "showcase-app", status: ok ? "PASSED" : "FAILED", reason: ok ? "" : "apps/showcase does not exist yet" };
}
function postProfiles() {
  const ok = existsSync(path.join(ROOT, "packages/theme-engine/src/contracts/profiles.ts")) ||
    readdirSync(path.join(ROOT, "packages/theme-engine/src/contracts")).some((f) => /profile/i.test(f));
  return { id: "design-profiles", status: ok ? "PASSED" : "FAILED", reason: ok ? "" : "no Design Profile contract in theme engine" };
}
function postRegistryTargets() {
  const reg = JSON.parse(readFileSync(path.join(ROOT, "registry/registry.json"), "utf8"));
  const targets = reg.items.flatMap((i) => (i.files || []).map((f) => f.target));
  const laravelOk = targets.some((t) => t.startsWith("resources/js/"));
  return { id: "registry-alias-targets", status: laravelOk ? "PASSED" : "FAILED", reason: laravelOk ? "" : "all registry targets are src/-only; Laravel (resources/js) destinations missing" };
}
function postReferenceMatrix() {
  const file = path.join(ROOT, "docs/reference-matrix.json");
  if (!existsSync(file)) return { id: "reference-matrix", status: "FAILED", reason: "docs/reference-matrix.json missing" };
  let matrix;
  try { matrix = JSON.parse(readFileSync(file, "utf8")); } catch { return { id: "reference-matrix", status: "FAILED", reason: "docs/reference-matrix.json is corrupt" }; }
  const entries = Array.isArray(matrix.entries) ? matrix.entries : [];
  const reasons = [];
  if (!entries.length) reasons.push("reference matrix has no entries");
  const roots = {
    showcase: ROOT,
    next: projects["studio-admin-next"],
    tanstack: projects["studio-admin-tanstack"],
    go: projects["studio-admin-go"],
    rust: projects["studio-admin-rust"],
  };
  for (const entry of entries) {
    const base = roots[entry.stack];
    if (!base) { reasons.push("unknown stack " + entry.stack + " in " + entry.id); continue; }
    if (!entry.canonicalFile || !existsSync(path.join(base, entry.canonicalFile))) reasons.push("missing canonical file " + entry.stack + "/" + entry.canonicalFile);
    for (const pattern of entry.patterns || []) {
      if (!existsSync(path.join(ROOT, pattern))) reasons.push("missing pattern " + pattern + " in " + entry.id);
    }
    for (const skill of entry.skills || []) {
      if (!existsSync(path.join(ROOT, "skills", skill, "SKILL.md"))) reasons.push("missing skill " + skill + " in " + entry.id);
    }
  }
  return { id: "reference-matrix", status: reasons.length ? "FAILED" : "PASSED", reason: reasons.slice(0, 5).join("; ") };
}
const DEMO_ROUTES = ["academy","analytics","calendar","chat","coming-soon","crm","crypto","ecommerce","file-manager","finance","gallery","hr","infrastructure","invoice","kanban","logistics","mail","patient-monitoring","productivity","products","profile","roles","tasks","users","(legacy)"];
function postCleanStarters() {
  const missing = [];
  const present = [];
  const nextBase = path.join(ROOT, "../studio-admin-next/src/app/(main)");
  const tanBase = path.join(ROOT, "../studio-admin-tanstack/src/routes/(main)");
  for (const r of DEMO_ROUTES) {
    if (existsSync(path.join(nextBase, "dashboard", r))) present.push("next:" + r);
    if (existsSync(path.join(tanBase, "dashboard", r))) present.push("tanstack:" + r);
  }
  for (const r of ["chat", "mail"]) {
    if (existsSync(path.join(nextBase, r))) present.push("next(top):" + r);
    if (existsSync(path.join(tanBase, r))) present.push("tanstack(top):" + r);
  }
  const kept = [
    ["next customers", path.join(nextBase, "dashboard/customers/page.tsx")],
    ["next theme-studio", path.join(nextBase, "dashboard/theme-studio/page.tsx")],
    ["tanstack customers", path.join(tanBase, "dashboard/customers/route.tsx")],
    ["tanstack theme-studio", path.join(tanBase, "dashboard/theme-studio/route.tsx")],
  ];
  for (const repo of ["studio-admin-go", "studio-admin-rust"]) {
    for (const demo of ["crm", "finance", "users", "profile", "gallery"]) {
      if (existsSync(path.join(ROOT, "../" + repo + "/resources/js/pages/Reference/dashboard/" + demo + ".tsx"))) present.push(repo + ":" + demo);
      if (existsSync(path.join(ROOT, "../" + repo + "/resources/js/studio/dashboard/" + demo))) present.push(repo + " studio:" + demo);
    }
    kept.push([repo + " customers", path.join(ROOT, "../" + repo + "/resources/js/pages/Reference/dashboard/customers.tsx")]);
    kept.push([repo + " theme-studio", path.join(ROOT, "../" + repo + "/resources/js/pages/Reference/dashboard/theme-studio.tsx")]);
  }
  for (const [label, file] of kept) if (!existsSync(file)) missing.push(label);
  const reasons = [...present.map((x) => "demo still present: " + x), ...missing.map((x) => "fundamental surface missing: " + x)];
  return { id: "clean-starters", status: reasons.length ? "FAILED" : "PASSED", reason: reasons.slice(0, 6).join(", ") };
}
function postCleanReadmes() {
  const expected = [
    ["studio-admin-next", "Next.js"],
    ["studio-admin-tanstack", "TanStack Start"],
    ["studio-admin-go", "Laravel Go"],
    ["studio-admin-rust", "Laravel Rust"],
  ];
  const reasons = [];
  for (const [repo, stack] of expected) {
    const file = path.join(ROOT, "../" + repo + "/README.md");
    if (!existsSync(file)) { reasons.push(repo + ": README missing"); continue; }
    const text = readFileSync(file, "utf8");
    if (!text.includes(stack)) reasons.push(repo + ": README does not name " + stack);
    if (!text.includes("Clean Starter")) reasons.push(repo + ": README is not the clean-starter template README");
    if (text.includes("About Laravel")) reasons.push(repo + ": README is still the stock Laravel README");
  }
  return { id: "clean-readmes", status: reasons.length ? "FAILED" : "PASSED", reason: reasons.slice(0, 4).join(", ") };
}
function postCleanDashboard() {
  const files = [
    path.join(ROOT, "../studio-admin-next/src/app/(main)/dashboard/default/page.tsx"),
    path.join(ROOT, "../studio-admin-tanstack/src/routes/(main)/dashboard/default/route.tsx"),
    path.join(ROOT, "../studio-admin-go/resources/js/studio/dashboard/default/page.tsx"),
    path.join(ROOT, "../studio-admin-rust/resources/js/studio/dashboard/default/page.tsx"),
  ];
  const reasons = [];
  for (const file of files) {
    if (!existsSync(file)) { reasons.push(path.basename(path.dirname(file)) + ": default dashboard missing"); continue; }
    const text = readFileSync(file, "utf8");
    if (text.includes("MetricCards") || text.includes("PerformanceOverview")) reasons.push(file.split("studio-admin-")[1] + ": demo stats still rendered");
  }
  return { id: "clean-dashboard", status: reasons.length ? "FAILED" : "PASSED", reason: reasons.slice(0, 4).join(", ") };
}
function postDomainDemo() {
  const file = path.join(ROOT, "reports/gates/domain-demo.json");
  if (!existsSync(file)) return { id: "domain-demo-evidence", status: "FAILED", reason: "no G11 domain-demo evidence (reports/gates/domain-demo.json)" };
  let demo;
  try { demo = JSON.parse(readFileSync(file, "utf8")); } catch { return { id: "domain-demo-evidence", status: "FAILED", reason: "domain-demo.json is corrupt" }; }
  const reasons = [];
  for (const stack of ["go", "rust", "next", "tanstack"]) {
    const s = demo.stacks?.[stack];
    if (!s) { reasons.push(stack + ": missing"); continue; }
    for (const key of ["paginationOk", "createOk", "movementOk", "categoryCreated", "duplicateRejected"]) {
      if (s.checks?.[key] !== true) reasons.push(stack + ": " + key + " != true");
    }
    if (s.checks?.profileApplied?.preset !== "consulting-navy") reasons.push(stack + ": profile not applied");
  }
  if (demo.registryCapability?.byteIdentical !== true) reasons.push("registry restore not byte-identical");
  return { id: "domain-demo-evidence", status: reasons.length ? "FAILED" : "PASSED", reason: reasons.slice(0, 5).join(", ") };
}

const npm = (id, ...args) => ({ id, argv: ["npm", ["run", ...args]] });
export const GATES = [
  { id: "G01", name: "Consolidacion integral de los cinco repositorios", steps: [npm("verify-g01", "verify:g01")], requiredChecks: ["verify-g01", "g01-evidence"], postconditions: [postG01] },
  { id: "G02", name: "Contrato de Design Tokens y direccion de dependencias", steps: [npm("test-tokens", "test:tokens"), npm("unit", "test:unit")], requiredChecks: ["test-tokens", "unit", "token-dependency-direction", "builtin-presets"], postconditions: [postTokenDirection, postPresets] },
  { id: "G03", name: "Theme Engine (herencia, resolucion, persistencia)", steps: [npm("themes", "verify:themes"), npm("unit", "test:unit")], requiredChecks: ["themes", "unit", "theme-inheritance"], postconditions: [postThemeInheritance] },
  { id: "G04", name: "Componentes, patrones y bloques", steps: [npm("architecture", "verify:architecture"), npm("unit", "test:unit")], requiredChecks: ["architecture", "unit", "priority-patterns", "data-table-server-mode"], postconditions: [postPatterns, postDataTableServer] },
  { id: "G05", name: "Studio Showcase", steps: [{ id: "showcase-types", argv: ["npm", ["--prefix", "apps/showcase", "run", "types:check"]] }], requiredChecks: ["showcase-types", "showcase-app"], postconditions: [postShowcase] },
  { id: "G06", name: "Theme Studio y Design Profiles", steps: [npm("themes", "verify:themes")], requiredChecks: ["themes", "design-profiles"], postconditions: [postProfiles] },
  { id: "G07", name: "Adaptadores y puertos Laravel", steps: [npm("architecture", "verify:architecture")], requiredChecks: ["architecture"], postconditions: [] },
  { id: "G08", name: "Registry y distribucion granular", steps: [{ id: "build-registry", argv: ["node", ["scripts/registry/build-registry.mjs"]] }], requiredChecks: ["build-registry", "registry-alias-targets"], postconditions: [postRegistryTargets] },
  { id: "G09", name: "Skills y Reference Matrix", steps: [npm("architecture", "verify:architecture")], requiredChecks: ["architecture", "reference-matrix"], postconditions: [postReferenceMatrix] },
  { id: "G10", name: "Clean Starters (GitHub Templates)", steps: [{ id: "next-build", argv: ["npm", ["--prefix", "../studio-admin-next", "run", "build"]], env: { NODE_OPTIONS: "--max-old-space-size=2048" } }, { id: "tanstack-build", argv: ["npm", ["--prefix", "../studio-admin-tanstack", "run", "build"]] }, { id: "go-front-build", argv: ["npm", ["--prefix", "../studio-admin-go", "run", "build"]] }, { id: "rust-front-build", argv: ["npm", ["--prefix", "../studio-admin-rust", "run", "build"]] }], requiredChecks: ["next-build", "tanstack-build", "go-front-build", "rust-front-build", "clean-starters", "clean-readmes", "clean-dashboard"], postconditions: [postCleanStarters, postCleanReadmes, postCleanDashboard] },
  { id: "G11", name: "Demostracion real de productividad (dominio)", steps: [npm("unit", "test:unit")], requiredChecks: ["unit", "domain-demo-evidence"], postconditions: [postDomainDemo] },
  { id: "G12", name: "Release estable", steps: [npm("release", "verify:release")], requiredChecks: ["release"], postconditions: [] },
];
export const gateById = (id) => GATES.find((g) => g.id === id.toUpperCase());

export function evaluateGate(gate, evidenceById, heads, staleFn = (name, ev, cur) => ev !== cur) {
  const idx = GATES.indexOf(gate);
  const reasons = [];
  for (let i = 0; i < idx; i++) {
    const pred = GATES[i];
    const ev = evidenceById[pred.id];
    if (!ev) { reasons.push("predecessor " + pred.id + " has no evidence"); continue; }
    if (ev.status !== "PASSED") reasons.push("predecessor " + pred.id + " status=" + ev.status);
    for (const name of REPO_NAMES) {
      if (staleFn(pred.id === gate.id ? name : name, ev.commits?.[name], heads[name])) reasons.push("predecessor " + pred.id + " evidence stale for " + name);
    }
  }
  const ev = evidenceById[gate.id];
  if (!ev) return { status: reasons.length ? "BLOCKED" : "NOT_STARTED", reasons: reasons.length ? reasons : ["no evidence; run: npm run gate:verify -- " + gate.id] };
  const checks = new Map((ev.checks || []).map((c) => [c.id, c]));
  for (const req of gate.requiredChecks) {
    const c = checks.get(req);
    if (!c) reasons.push("mandatory check missing: " + req);
    else if (c.status !== "PASSED") reasons.push("mandatory check " + req + " status=" + c.status + (c.reason ? " (" + c.reason + ")" : ""));
  }
  for (const name of REPO_NAMES) {
    if (!ev.commits?.[name]) reasons.push("evidence missing commit for " + name);
    else if (heads[name] && staleFn(name, ev.commits[name], heads[name])) reasons.push("stale evidence for " + name + ": evidence=" + ev.commits[name] + " current=" + heads[name]);
  }
  if (ev.status === "IN_PROGRESS") reasons.push("evidence IN_PROGRESS (interrupted or running run)");
  const claimed = ev.status;
  const computed = reasons.length ? (claimed === "PASSED" ? "FAILED" : (claimed === "FAILED" || claimed === "BLOCKED" ? claimed : "FAILED")) : "PASSED";
  if (claimed === "PASSED" && computed !== "PASSED") reasons.push("evidence claims PASSED but revalidation failed");
  return { status: computed, reasons };
}

function loadEvidence(dir = GATE_DIR) {
  const map = {};
  if (!existsSync(dir)) return map;
  for (const f of readdirSync(dir)) {
    if (/^G\d+\.json$/.test(f)) {
      try { const ev = JSON.parse(readFileSync(path.join(dir, f), "utf8")); map[ev.gate] = ev; }
      catch { map[f.replace(".json", "")] = { gate: f.replace(".json", ""), status: "FAILED", checks: [], commits: {}, corrupt: true }; }
    }
  }
  return map;
}

function writeStatus() {
  const heads = currentHeads();
  const evidence = loadEvidence();
  const gates = GATES.map((g) => {
    const r = evaluateGate(g, evidence, heads, (n, ev, cur) => commitIsStale(n, ev, cur));
    return { id: g.id, name: g.name, status: r.status, reasons: r.reasons, evidence: evidence[g.id] ? "reports/gates/" + g.id + ".json" : null, evidenceCommits: evidence[g.id]?.commits ?? null, generatedAt: evidence[g.id]?.generatedAt ?? null };
  });
  const status = { generatedAt: new Date().toISOString(), generatedBy: "scripts/verify/gates.mjs gate:status", repositories: heads, gates };
  mkdirSync(path.dirname(STATUS_FILE), { recursive: true });
  writeFileSync(STATUS_FILE, JSON.stringify(status, null, 2) + "\n");
  return status;
}

function printStatus(status, heads) {
  for (const [name, head] of Object.entries(status.repositories)) {
    if (!head) console.log("WARNING: checkout unavailable (HEAD unknown):", name);
  }
  console.log("Quality gates (revalidated against current HEADs):");
  for (const g of status.gates) {
    console.log(g.id.padEnd(4), g.status.padEnd(12), g.name);
    for (const r of g.reasons.slice(0, 3)) console.log("      -", r);
  }
  console.log("implementation-status.json written (generated, do not edit by hand).");
}

async function verifyGate(id) {
  const gate = gateById(id);
  if (!gate) { console.error("unknown gate: " + id); process.exitCode = 2; return; }
  const heads = currentHeads();
  const evidenceBefore = loadEvidence();
  const pre = evaluateGate(gate, evidenceBefore, heads, (n, ev, cur) => commitIsStale(n, ev, cur));
  // Predecessor rule: never accredit a gate whose predecessors are not PASSED+fresh.
  const idx = GATES.indexOf(gate);
  const predProblems = [];
  for (let i = 0; i < idx; i++) {
    const p = evaluateGate(GATES[i], evidenceBefore, heads, (n, ev, cur) => commitIsStale(n, ev, cur));
    if (p.status !== "PASSED") predProblems.push(GATES[i].id + "=" + p.status);
  }
  mkdirSync(GATE_DIR, { recursive: true });
  const evFile = path.join(GATE_DIR, gate.id + ".json");
  const startedAt = new Date().toISOString();
  const writeEvidence = (status, checks) => writeFileSync(evFile, JSON.stringify({ gate: gate.id, status, generatedAt: new Date().toISOString(), startedAt, commits: currentHeads(), checks }, null, 2) + "\n");
  if (predProblems.length) {
    writeEvidence("BLOCKED", [{ id: "predecessors", status: "BLOCKED", reason: predProblems.join(", ") }]);
    console.log(gate.id, "BLOCKED predecessors: " + predProblems.join(", "));
    process.exitCode = 1;
    return;
  }
  writeEvidence("IN_PROGRESS", []);
  const checks = [];
  for (const step of gate.steps) {
    const [cmd, args] = step.argv;
    const started = Date.now();
    const res = spawnSync(cmd, args, { cwd: ROOT, encoding: "utf8", timeout: 3_600_000, maxBuffer: 64 * 1024 * 1024, env: { ...process.env, ...(step.env || {}) } });
    const ok = res.status === 0 && !res.error;
    checks.push({ id: step.id, status: ok ? "PASSED" : "FAILED", argv: [cmd, ...args], exitCode: res.status, durationMs: Date.now() - started, reason: ok ? undefined : (res.error?.message || "exit " + res.status) });
    console.log(gate.id, step.id, ok ? "PASSED" : "FAILED", "(" + checks.at(-1).durationMs + "ms)");
  }
  for (const post of gate.postconditions) {
    try { checks.push(post()); } catch (e) { checks.push({ id: "postcondition", status: "FAILED", reason: e.message }); }
    console.log(gate.id, checks.at(-1).id, checks.at(-1).status, checks.at(-1).reason ?? "");
  }
  const missing = gate.requiredChecks.filter((r) => !checks.some((c) => c.id === r));
  for (const m of missing) checks.push({ id: m, status: "FAILED", reason: "required check was not executed" });
  const status = checks.every((c) => c.status === "PASSED") ? "PASSED" : "FAILED";
  writeEvidence(status, checks);
  console.log(gate.id, status);
  process.exitCode = status === "PASSED" ? 0 : 1;
  writeStatus();
}

async function selfTest() {
  const assert = (await import("node:assert/strict")).default;
  const heads = Object.fromEntries(REPO_NAMES.map((n) => [n, "head-" + n]));
  const mk = (gate, status, checks, commits = heads) => ({ gate: gate.id, status, commits, checks: gate.requiredChecks.map((id) => ({ id, status: "PASSED" })), ...(checks ? { checks } : {}) });
  // 1. predecessor without evidence blocks the next gate
  let r = evaluateGate(gateById("G02"), {}, heads);
  assert.equal(r.status, "BLOCKED"); assert.ok(r.reasons.some((x) => x.includes("G01")));
  // 2. missing mandatory check invalidates a PASSED claim
  const g2 = gateById("G02");
  r = evaluateGate(g2, { G01: mk(gateById("G01"), "PASSED"), G02: { ...mk(g2, "PASSED"), checks: [] } }, heads);
  assert.equal(r.status, "FAILED"); assert.ok(r.reasons.some((x) => x.includes("mandatory check missing")));
  // 3. stale commit detected
  const stale = { ...heads, "studio-admin-next": "old-commit" };
  r = evaluateGate(g2, { G01: { ...mk(gateById("G01"), "PASSED"), commits: stale }, G02: mk(g2, "PASSED") }, heads);
  assert.equal(r.status, "FAILED"); assert.ok(r.reasons.some((x) => x.includes("stale")));
  // 4. conditional desync: every distributed engine file compared, 1-byte drift detected
  const { mkdtempSync, writeFileSync: wf, mkdirSync: md } = await import("node:fs");
  const tmp = mkdtempSync(path.join(ROOT, ".gate-selftest-"));
  try {
    md(path.join(tmp, "central/sub"), { recursive: true }); md(path.join(tmp, "copy/sub"), { recursive: true });
    wf(path.join(tmp, "central/a.ts"), "one"); wf(path.join(tmp, "central/sub/b.ts"), "two");
    wf(path.join(tmp, "copy/a.ts"), "one"); wf(path.join(tmp, "copy/sub/b.ts"), "TAMPERED");
    assert.deepEqual(coreSyncDifferences(path.join(tmp, "central"), { copy: path.join(tmp, "copy") }), ["copy/sub/b.ts"]);
  } finally { const { rmSync } = await import("node:fs"); rmSync(tmp, { recursive: true, force: true }); }
  assert.equal(commitIsStale("studio-admin-next", "abc", null), false);
  assert.equal(commitIsStale("studio-admin-next", "abc", "def"), true);
  assert.equal(commitIsStale("studio-admin-next", null, "def"), true);
  console.log("gate self-test PASSED (predecessor rule, missing check, stale evidence, core desync)");
}

const cmd = process.argv[2] || "status";
if (cmd === "status") {
  const status = writeStatus();
  printStatus(status);
  // CI contract: fail only on internally inconsistent evidence (claimed PASSED but invalid).
  const inconsistent = status.gates.some((g) => g.status === "FAILED" && g.reasons.some((x) => x.includes("claims PASSED")));
  if (inconsistent) { console.error("inconsistent gate evidence detected"); process.exitCode = 1; }
} else if (cmd === "verify") {
  await verifyGate(process.argv[3] || "");
} else if (cmd === "verify-all") {
  for (const g of GATES) {
    const res = spawnSync(process.execPath, [fileURLToPath(import.meta.url), "verify", g.id], { cwd: ROOT, stdio: "inherit", env: process.env });
    if (res.status !== 0) { console.log("verify-all stopped at", g.id); process.exitCode = 1; break; }
  }
} else if (cmd === "self-test") {
  await selfTest();
} else {
  console.error("usage: gates.mjs status|verify <G01..G12>|verify-all|self-test");
  process.exitCode = 2;
}
