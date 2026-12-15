#!/usr/bin/env node
// Generate docs/reference-matrix.json from verifiable metadata:
// the committed canonical inventory for the four clean starters, the live
// Showcase route tree (the canonical demo catalogue after G10), the patterns
// package tree and the skills directory. Fails if a referenced canonical file
// is missing from an available checkout.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inventoryPath = path.join(ROOT, "reports/stage-01/g01/canonical-inventory.json");
if (!existsSync(inventoryPath)) { console.error("canonical inventory missing: run G01 first"); process.exit(1); }
const inventory = JSON.parse(readFileSync(inventoryPath, "utf8"));
const centralCommit = inventory.repositories["studio-design-system"]?.commit || "HEAD";
const projectDirs = {
  next: process.env.STUDIO_NEXT_DIR || path.join(ROOT, "../studio-admin-next"),
  tanstack: process.env.STUDIO_TANSTACK_DIR || path.join(ROOT, "../studio-admin-tanstack"),
  go: process.env.STUDIO_GO_DIR || path.join(ROOT, "../studio-admin-go"),
  rust: process.env.STUDIO_RUST_DIR || path.join(ROOT, "../studio-admin-rust"),
};

const CATEGORY_RULES = [
  ["theme-studio", "theme", ["studio-theme", "studio-design-system", "studio-accessibility"]],
  ["gallery", "gallery", ["studio-components", "studio-accessibility"]],
  ["customers", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["products", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["tasks", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["roles", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["auth", "authentication", ["studio-framework", "studio-forms", "studio-accessibility"]],
  ["unauthorized", "authentication", ["studio-framework", "studio-accessibility"]],
  ["mail", "inbox", ["studio-framework", "studio-layout"]],
  ["chat", "messaging", ["studio-framework", "studio-layout"]],
  ["calendar", "calendar", ["studio-framework", "studio-dashboard"]],
  ["kanban", "kanban", ["studio-framework", "studio-dashboard"]],
  ["file-manager", "file-manager", ["studio-framework", "studio-data-table"]],
  ["external", "landing", ["studio-layout", "studio-components"]],
  ["dashboard", "dashboard", ["studio-dashboard", "studio-components"]],
  ["landing", "landing", ["studio-layout", "studio-components"]],
];
function classify(routeFile) {
  const normalized = routeFile.replaceAll("(", "").replaceAll(")", "");
  for (const [needle, category, skills] of CATEGORY_RULES) {
    if (
      normalized.includes("/" + needle + "/") ||
      normalized.includes("/" + needle + ".") ||
      normalized.includes("/" + needle + "-")
    ) {
      return { category, skills };
    }
  }
  return { category: "screen", skills: ["studio-framework", "studio-components"] };
}

const patternFiles = [];
(function walk(dir, rel) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    const r = rel ? rel + "/" + e.name : e.name;
    if (e.isDirectory()) walk(p, r);
    else if (/\.tsx?$/.test(e.name) && e.name !== "index.ts") patternFiles.push(r);
  }
})(path.join(ROOT, "packages/patterns/src"), "");

const skillNames = existsSync(path.join(ROOT, "skills"))
  ? readdirSync(path.join(ROOT, "skills")).filter((d) => existsSync(path.join(ROOT, "skills", d, "SKILL.md"))).sort()
  : [];

function slugFor(file) {
  return file
    .replace(/^apps\/showcase\/src\/routes\//, "")
    .replace(/^src\/app\//, "")
    .replace(/^src\/routes\//, "")
    .replace(/^resources\/js\/pages\//, "")
    .replace(/\.(tsx?|ts)$/, "")
    .replace(/\/(route|page|index)$/, "")
    .split("/")
    .join("-")
    .replaceAll(/[^a-z0-9-]/gi, "")
    .toLowerCase()
    .replaceAll(/-+/g, "-")
    .replace(/^-+|-+$/g, "") || "root";
}

function patternRefs(localComponents, category) {
  return patternFiles
    .filter((p) => {
      const base = p.split("/").pop().replace(/\.tsx?$/, "");
      if (localComponents.some((c) => c.includes("/" + base + ".") || c.includes(base))) return true;
      if (category === "dashboard" && p.startsWith("dashboards/")) return true;
      if (category === "crud-resource" && (p.startsWith("data/") || p.startsWith("forms/") || p.startsWith("communication/"))) return true;
      if (category === "crud-resource" && p === "states/confirm-dialog.tsx") return true;
      if (category === "authentication" && p.startsWith("forms/")) return true;
      if (category === "theme" && (p === "structure/responsive-navigation.tsx" || p === "states/empty-state.tsx")) return true;
      return false;
    })
    .sort()
    .map((p) => "packages/patterns/src/" + p);
}

function entryFor({ stack, repo, commit, file, components, displayFile }) {
  const { category, skills } = classify(file);
  const patterns = patternRefs(components, category);
  const registryItems = [];
  if (category === "theme") registryItems.push("@studio/theme-studio", "@studio/theme-engine");
  if (patterns.length) registryItems.push("@studio/patterns");
  const url = "https://github.com/JhonMA82/" + repo + "/blob/" + commit + "/" + displayFile;
  return {
    id: stack + "-" + slugFor(file),
    stack,
    category,
    canonicalFile: displayFile,
    commit,
    url,
    components,
    patterns,
    skills: skills.filter((s) => skillNames.includes(s)),
    registryItems: [...new Set(registryItems)],
  };
}

function collectFiles(dir, base, out, predicate) {
  if (!existsSync(dir)) return;
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) collectFiles(p, base, out, predicate);
    else if (predicate(p)) out.push(path.relative(base, p).split(path.sep).join("/"));
  }
}

const entries = [];
const missing = [];

// Clean starters: canonical screens from the committed inventory.
const starterFilters = {
  next: (file) => /(^|\/)page\.tsx$/.test(file) && !file.includes("not-found") && !file.includes("/dashboard/page.tsx"),
  tanstack: (file) => /(^|\/)(route|index)\.tsx$/.test(file) && !file.includes("routeTree") && !file.includes("$.tsx") && !file.endsWith("(main)/dashboard/route.tsx") && !file.endsWith("(main)/auth/v2/route.tsx"),
  go: (file) => /^resources\/js\/pages\/Reference\/.+\.tsx$/.test(file),
  rust: (file) => /^resources\/js\/pages\/Reference\/.+\.tsx$/.test(file),
};
for (const stack of ["next", "tanstack", "go", "rust"]) {
  const repoName = "studio-admin-" + stack;
  const info = inventory.repositories?.[repoName];
  if (!info) throw new Error("canonical inventory missing repository " + repoName);
  const projectDir = projectDirs[stack];
  const components = info.components || [];
  const files = (info.routeEntryFiles || []).filter(starterFilters[stack]);
  for (const file of files) {
    if (existsSync(projectDir) && !existsSync(path.join(projectDir, file))) {
      missing.push(repoName + "/" + file);
      continue;
    }
    const dir = path.posix.dirname(file);
    const local = components.filter((c) => c !== file && c.startsWith(dir + "/")).sort();
    entries.push(entryFor({
      stack,
      repo: repoName,
      commit: info.commit,
      file,
      displayFile: file,
      components: local,
    }));
  }
}

// Showcase: live canonical catalogue inside the central repository (after G10).
const showcaseRoot = path.join(ROOT, "apps/showcase/src/routes");
const showcaseRoutes = [];
collectFiles(showcaseRoot, path.join(ROOT, "apps/showcase/src"), showcaseRoutes, (file) => {
  if (!/(^|\/)(route|index)\.tsx$/.test(file)) return false;
  if (file.includes("(legacy)/")) return false;
  if (file.endsWith("/(main)/dashboard/route.tsx")) return false;
  if (file.endsWith("/(main)/auth/v2/route.tsx")) return false;
  if (file.endsWith("/__root.tsx")) return false;
  return true;
});
for (const rel of showcaseRoutes.sort()) {
  const routeFile = path.join(ROOT, "apps/showcase/src", rel);
  const routeDir = path.dirname(routeFile);
  const local = [];
  collectFiles(routeDir, path.join(ROOT, "apps/showcase/src"), local, (file) => {
    if (!/\.tsx?$/.test(file)) return false;
    if (file === routeFile) return false;
    return file.includes("/-components/") || file.includes("/_components/");
  });
  const displayFile = "apps/showcase/src/" + rel;
  entries.push(entryFor({
    stack: "showcase",
    repo: "studio-design-system",
    commit: centralCommit,
    file: "apps/showcase/src/routes/" + rel,
    displayFile,
    components: local.sort().slice().map((c) => "apps/showcase/src/" + c),
  }));
}

if (missing.length) {
  console.error("Reference matrix generation failed; canonical files missing:\n" + missing.join("\n"));
  process.exit(1);
}
entries.sort((a, b) => a.id.localeCompare(b.id));
const matrix = {
  generatedBy: "scripts/verify/generate-reference-matrix.mjs",
  source: "reports/stage-01/g01/canonical-inventory.json (clean starters) + apps/showcase/src/routes (central " + centralCommit + ")",
  canonicalCommit: centralCommit,
  skillNames,
  patternCount: patternFiles.length,
  entries,
};
const out = path.join(ROOT, "docs/reference-matrix.json");
writeFileSync(out, JSON.stringify(matrix, null, 2) + String.fromCharCode(10));
console.log("wrote " + out + " entries=" + entries.length + " patterns=" + patternFiles.length + " skills=" + skillNames.length + " stacks=" + [...new Set(entries.map((e) => e.stack))].join(","));
