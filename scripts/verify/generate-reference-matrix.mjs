#!/usr/bin/env node
// Generate docs/reference-matrix.json from verifiable metadata only:
// the committed canonical inventory (routes/components @ proven commits),
// the patterns package file tree, and the skills directory.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const inventoryPath = path.join(ROOT, "reports/stage-01/g01/canonical-inventory.json");
if (!existsSync(inventoryPath)) { console.error("canonical inventory missing: run G01 first"); process.exit(1); }
const inventory = JSON.parse(readFileSync(inventoryPath, "utf8"));
const canonical = inventory.repositories["studio-admin-next"];
const commit = canonical.commit;
const repoUrl = "https://github.com/JhonMA82/studio-admin-next/blob/" + commit + "/";

const CATEGORY_RULES = [
  ["theme-studio", "theme", ["studio-theme", "studio-design-system", "studio-accessibility"]],
  ["auth", "authentication", ["studio-framework", "studio-forms", "studio-accessibility"]],
  ["customers", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["products", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["tasks", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["roles", "crud-resource", ["studio-resource", "studio-data-table", "studio-forms"]],
  ["mail", "inbox", ["studio-framework", "studio-layout"]],
  ["chat", "messaging", ["studio-framework", "studio-layout"]],
  ["calendar", "calendar", ["studio-framework", "studio-dashboard"]],
  ["kanban", "kanban", ["studio-framework", "studio-dashboard"]],
  ["file-manager", "file-manager", ["studio-framework", "studio-data-table"]],
  ["dashboard", "dashboard", ["studio-dashboard", "studio-components"]],
  ["landing", "landing", ["studio-layout", "studio-components"]],
];
function classify(routeFile) {
  for (const [needle, category, skills] of CATEGORY_RULES) {
    if (routeFile.includes("/" + needle + "/") || routeFile.includes("/" + needle + "-")) return { category, skills };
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

const components = canonical.components || [];
const entries = [];
for (const file of canonical.routeEntryFiles || []) {
  const dir = file.split("/").slice(0, -1).join("/");
  const local = dir === "src/app" ? [] : components.filter((c) => c.startsWith(dir + "/") && c !== file).sort();
  const { category, skills } = classify(file);
  const slug = file.replace(/^src\/app\//, "").replace(/\/(page|layout|route)\.tsx$/, "").replaceAll("/", "-").replaceAll(/[^a-z0-9-]/gi, "").replace(/^-+|-+$/g, "") || "root";
  const patterns = patternFiles.filter((p) => {
    const base = p.split("/").pop().replace(/\.tsx?$/, "");
    return local.some((c) => c.includes(base)) || (category === "dashboard" && p.startsWith("dashboards/")) || (category === "crud-resource" && p.startsWith("data/"));
  }).sort();
  entries.push({
    id: "next-" + slug, stack: "next", category,
    canonicalFile: file, commit, url: repoUrl + file,
    components: local,
    patterns: patterns.map((p) => "packages/patterns/src/" + p),
    skills: skills.filter((s) => skillNames.includes(s)),
    registryItems: patterns.length ? ["@studio/patterns"] : [],
  });
}
entries.sort((a, b) => a.id.localeCompare(b.id));
const matrix = {
  generatedBy: "scripts/verify/generate-reference-matrix.mjs",
  source: "reports/stage-01/g01/canonical-inventory.json (studio-admin-next @ " + commit + ")",
  canonicalCommit: commit, skillNames, patternCount: patternFiles.length, entries,
};
const out = path.join(ROOT, "docs/reference-matrix.json");
writeFileSync(out, JSON.stringify(matrix, null, 2) + String.fromCharCode(10));
console.log("wrote " + out + " entries=" + entries.length + " patterns=" + patternFiles.length + " skills=" + skillNames.length);
