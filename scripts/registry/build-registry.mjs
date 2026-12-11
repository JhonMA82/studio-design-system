
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_TOKENS_LIGHT, DEFAULT_TOKENS_DARK } from "../../packages/theme-engine/src/contracts/tokens.ts";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REG_DIR = path.join(ROOT, "registry");
const OUT_DIR = path.join(REG_DIR, "dist", "r");
const shadcnPackage = path.join(ROOT, "node_modules", "shadcn");
const { bin } = JSON.parse(readFileSync(path.join(shadcnPackage, "package.json"), "utf8"));
const shadcnEntry = path.join(shadcnPackage, typeof bin === "string" ? bin : bin.shadcn);

function listFiles(base) {
  const out = [];
  function walk(dir, rel) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const p = dir + "/" + entry.name;
      const r = rel ? rel + "/" + entry.name : entry.name;
      if (entry.isDirectory()) walk(p, r);
      else out.push(r);
    }
  }
  walk(base, "");
  return out.sort();
}

const engineFiles = listFiles(path.join(ROOT, "packages/theme-engine/src")).map(function (rel) {
  return { path: "../packages/theme-engine/src/" + rel, target: "src/studio-theme-engine/" + rel, type: "registry:file" };
});
const patternFiles = listFiles(path.join(ROOT, "packages/patterns/src")).map(function (rel) {
  return { path: "../packages/patterns/src/" + rel, target: "src/studio-patterns/" + rel, type: "registry:file" };
});
// Stage editor sources with import rewrites so installed copies resolve via the @ alias (same rewrite as app integration).
const stagingDir = path.join(REG_DIR, ".staging", "theme-editor");
mkdirSync(stagingDir, { recursive: true });
for (const rel of listFiles(path.join(ROOT, "packages/theme-editor/src"))) {
  const raw = readFileSync(path.join(ROOT, "packages/theme-editor/src", rel), "utf8");
  const rewritten = raw.split("../../packages/theme-engine/src/").join("@/studio-theme-engine/");
  const dest = path.join(stagingDir, rel);
  mkdirSync(path.dirname(dest), { recursive: true });
  writeFileSync(dest, rewritten);
}
const editorFiles = listFiles(path.join(ROOT, "packages/theme-editor/src")).map(function (rel) {
  return { path: ".staging/theme-editor/" + rel, target: "src/studio-theme-editor/" + rel, type: "registry:file" };
});

const registry = {
  $schema: "https://ui.shadcn.com/schema/registry.json",
  name: "studio",
  homepage: "https://github.com/JhonMA82/studio-design-system",
  items: [
    {
      name: "theme-engine",
      type: "registry:lib",
      title: "Studio Theme Engine",
      description: "Portable theme engine: contracts, resolver, runtime, persistence adapters, bootstrap and React bindings (framework-agnostic core).",
      dependencies: ["zustand"],
      files: engineFiles,
    },
    {
      name: "patterns",
      type: "registry:lib",
      title: "Studio Patterns",
      description: "Composite patterns: AppShell, DataTable, forms, dashboards, states and communication components built on shadcn/ui primitives.",
      dependencies: ["@tanstack/react-table"],
      files: patternFiles,
    },
    {
      name: "theme-studio",
      type: "registry:component",
      title: "Theme Studio",
      description: "Visual theme editor with dynamic themes, density, layouts, branding and real preview gallery. Requires @studio/theme-engine.",
      registryDependencies: ["@studio/theme-engine"],
      files: editorFiles,
    },
    {
      name: "theme-tokens",
      type: "registry:theme",
      title: "Studio Theme Tokens",
      description: "Default semantic tokens (light/dark) plus Stage 3 state tokens and density stylesheet.",
      cssVars: { light: DEFAULT_TOKENS_LIGHT, dark: DEFAULT_TOKENS_DARK },
      files: [
        {
          path: "../packages/theme-engine/styles/stage3.css",
          target: "src/styles/studio-stage3.css",
          type: "registry:file",
        },
      ],
    },
  ],
};

// Laravel ports install under resources/js/, not src/. Emit parallel
// "-laravel" items with rewritten targets; the src/ items stay canonical for
// Next/TanStack. Registry dependencies are rewritten to the -laravel names.
for (const item of [...registry.items]) {
  if (!item.files || !item.files.length) continue;
  registry.items.push({
    ...item,
    name: item.name + "-laravel",
    title: item.title + " (Laravel)",
    description: item.description + " Targets resources/js/ for Laravel Go/Rust ports.",
    files: item.files.map(function (f) { return { ...f, target: f.target.replace(/^src\//, "resources/js/") }; }),
    ...(item.registryDependencies ? { registryDependencies: item.registryDependencies.map(function (d) { return d + "-laravel"; }) } : {}),
  });
}

mkdirSync(REG_DIR, { recursive: true });
writeFileSync(path.join(REG_DIR, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
console.log("wrote registry.json items=" + registry.items.length + " engineFiles=" + engineFiles.length + " patternFiles=" + patternFiles.length);

mkdirSync(OUT_DIR, { recursive: true });
const out = execFileSync(process.execPath, [shadcnEntry, "build", "registry.json", "-o", OUT_DIR, "-c", REG_DIR], { encoding: "utf8" });
console.log(out);
for (const name of ["theme-engine", "patterns", "theme-studio", "theme-tokens"]) {
  const p = path.join(OUT_DIR, name + ".json");
  if (!existsSync(p)) throw new Error("missing built registry item: " + p);
  const item = JSON.parse(readFileSync(p, "utf8"));
  console.log("built " + name + " files=" + (item.files ? item.files.length : 0));
}
const indexPath = path.join(OUT_DIR, "registry.json");
if (!existsSync(indexPath)) throw new Error("missing built registry index: " + indexPath);
