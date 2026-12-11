import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { collectInventory, git, projects } from "./inventory.mjs";

const root = projects["studio-design-system"];
const output = path.resolve(process.env.STUDIO_G01_OUTPUT ?? path.join(root, "reports/stage-01/current"));
mkdirSync(output, { recursive: true });

const checks = [];
const repositories = {};
const evidence = [];
const tests = { passed: 0, failed: 0, skipped: 0 };

function check(name, run) {
  try {
    run();
    checks.push({ name, status: "PASSED" });
  } catch (error) {
    checks.push({ name, status: error.code === "BLOCKED" ? "BLOCKED" : "FAILED", reason: error.message });
  }
  const result = checks.at(-1);
  console.log(result.status, name, result.reason ?? "");
  return result.status === "PASSED";
}

function blocked(reason) {
  throw Object.assign(new Error(reason), { code: "BLOCKED" });
}

function command(label, dir, executable, args, env = {}) {
  const log = label + ".log";
  const result = spawnSync(executable, args, {
    cwd: dir, encoding: "utf8", timeout: 600_000, maxBuffer: 32 * 1024 * 1024,
    env: { ...process.env, ...env },
  });
  writeFileSync(path.join(output, log), [executable + " " + args.join(" "), result.stdout, result.stderr, result.error?.message].filter(Boolean).join("\n") + "\n");
  evidence.push(log);
  if (result.error?.code === "ENOENT" || (label === "canonical-browser-and-visual" && result.stderr.includes("Executable doesn't exist"))) blocked(executable + " unavailable. " + log);
  if (result.status !== 0) throw new Error("Exit " + (result.status ?? result.signal ?? "unknown") + ". " + log);
  return result.stdout;
}

function requireClean(dir) {
  // Evidence files written by the gate controller during the run (reports/gates/*,
  // implementation-status.json) are not code changes and must not fail this check.
  const changes = git(dir, "status", "--porcelain", "--untracked-files=no")
    .split(String.fromCharCode(10))
    .filter(Boolean)
    .filter((line) => !/^(reports\/gates\/|docs\/implementation\/implementation-status\.json)/.test(line.slice(3).trim().split(" -> ").pop() ?? ""))
    .join(String.fromCharCode(10));
  if (changes) throw new Error("Tracked worktree differs from HEAD: " + changes);
}

function hashes(dir) {
  const files = readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)))
    .sort();
  if (!files.length) throw new Error("Theme engine is empty: " + dir);
  return Object.fromEntries(files.map((file) => [file, createHash("sha256").update(readFileSync(path.join(dir, file))).digest("hex")]));
}

for (const [name, dir] of Object.entries(projects)) {
  check(name + "-checkout", () => {
    if (!existsSync(path.join(dir, "package-lock.json"))) blocked("Required checkout missing: " + dir);
    repositories[name] = { commit: git(dir, "rev-parse", "HEAD"), tree: git(dir, "rev-parse", "HEAD^{tree}") };
    requireClean(dir);
  });
}

check("canonical-inventory", () => {
  if (Object.keys(repositories).length !== 5) blocked("All five checkouts are required");
  const file = "canonical-inventory.json";
  try {
    collectInventory(repositories, path.join(output, file));
  } catch (error) {
    if (error.message.includes("not a git repository") || error.code === "ENOENT") blocked(error.message);
    throw error;
  }
  evidence.push(file);
});

check("core-sync", () => {
  const central = hashes(path.join(root, "packages/theme-engine/src"));
  const differences = [];
  for (const [name, dir] of Object.entries(projects)) {
    if (name === "studio-design-system") continue;
    if (!repositories[name]) blocked("Required checkout missing: " + name);
    const target = /-(go|rust)$/.test(name) ? "resources/js" : "src";
    const copy = hashes(path.join(dir, target, "studio-theme-engine"));
    for (const key of new Set([...Object.keys(central), ...Object.keys(copy)])) {
      if (central[key] !== copy[key]) differences.push(name + "/" + key);
    }
  }
  if (differences.length) throw new Error(differences.join(", "));
});

for (const [name, dir] of Object.entries(projects)) {
  if (!repositories[name]) continue;
  const run = (id, exe, args, env) => command(name + "-" + id, dir, exe, args, env);
  const npm = (id, ...args) => run(id, "npm", args, { NEXT_TELEMETRY_DISABLED: "1" });
  const installed = check(name + "-install", () => npm("install", "ci", "--no-audit", "--no-fund"));
  const central = name === "studio-design-system";
  const runChecks = central
    ? {
      types: () => npm("types", "run", "verify:types"),
      lint: () => npm("lint", "run", "verify:lint"),
      tokens: () => npm("tokens", "run", "verify:tokens"),
      architecture: () => npm("architecture", "run", "verify:architecture"),
      registry: () => run("registry", process.execPath, ["scripts/registry/build-registry.mjs"]),
      unit: () => npm("unit", "run", "test:unit"),
    }
    : {
      build: () => npm("build", "run", "build"),
      types: () => name.endsWith("-next") ? npm("types", "exec", "--no", "--", "tsc", "--noEmit") : npm("types", "run", "types:check"),
    };

  if (name.endsWith("-go")) {
    runChecks["native-build"] = () => run("native-build", "go", ["build", "-mod=readonly", "-o", path.join(output, "studio-admin-go-bin"), "."]);
    runChecks["native-tests"] = () => run("native-tests", "go", ["test", "-mod=readonly", "-json", "./..."], { DATABASE_URL: "sqlite::memory:" });
  }
  if (name.endsWith("-rust")) {
    runChecks["native-build"] = () => run("native-build", "cargo", ["build", "--locked"]);
    runChecks["native-tests"] = () => run("native-tests", "cargo", ["test", "--locked"], { DB_CONNECTION: "sqlite", DATABASE_URL: "sqlite::memory:" });
  }
  for (const [id, verify] of Object.entries(runChecks)) {
    const test = id === "unit" || id === "native-tests";
    check(name + "-" + id, () => {
      if (!installed && !id.startsWith("native-")) {
        if (test) tests.skipped++;
        blocked("Dependency installation did not pass");
      }
      try {
        const log = verify();
        if (test) {
          const pattern = id === "unit" ? /pass (\d+)/ : /test result: ok\. (\d+) passed/g;
          const count = id === "unit" ? Number(log.match(pattern)?.[1] ?? 0) :
            name.endsWith("-go") ? log.split("\n").filter((line) => line.startsWith("{")).map((line) => JSON.parse(line)).filter((event) => event.Action === "pass" && event.Test).length :
            [...log.matchAll(pattern)].reduce((sum, match) => sum + Number(match[1]), 0);
          if (!count) throw new Error("No tests executed");
          tests.passed += count;
        }
      } catch (error) {
        if (test) tests.failed++;
        throw error;
      }
    });
  }
  check(name + "-reproducible-tree", () => {
    requireClean(dir);
    if (git(dir, "rev-parse", "HEAD") !== repositories[name].commit) throw new Error("HEAD changed during verification");
  });
}

check("canonical-browser-and-visual", () => {
  if (!existsSync(path.join(output, "canonical-inventory.json"))) blocked("Canonical inventory required");
  command("canonical-browser-and-visual", root, process.execPath, ["scripts/verify/stage-01/browser.mjs"], {
    STUDIO_G01_OUTPUT: output,
  });
});
if (existsSync(path.join(output, "browser.json"))) evidence.push("browser.json");
check("visual-baseline-comparison", () => {
  if (!existsSync(path.join(output, "browser.json"))) blocked("Browser evidence is required");
  command("visual-baseline-comparison", root, "python3", ["scripts/verify/stage-01/compare.py", "tests/visual/baselines", output]);
  evidence.push("visual-differences.json");
});

const blockers = checks.filter(({ status }) => status !== "PASSED");
const status = blockers.some((result) => result.status === "FAILED") ? "FAILED" : blockers.length ? "BLOCKED" : "PASSED";
const report = { stage: 1, gate: "G01", status, generatedAt: new Date().toISOString(), repositories, checks, tests, blockers, evidence };
writeFileSync(path.join(output, "g01.json"), JSON.stringify(report, null, 2) + "\n");
console.log("G01", status, path.join(output, "g01.json"));
process.exitCode = status === "PASSED" ? 0 : 1;
