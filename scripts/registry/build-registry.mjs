
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const REG_DIR = path.join(ROOT, "registry");
const OUT_DIR = path.join(REG_DIR, "dist", "r");
const SHADCN_BIN = process.env.SHADCN_BIN || (existsSync(path.join(path.dirname(ROOT), "studio-admin-next/node_modules/.bin/shadcn")) ? path.join(path.dirname(ROOT), "studio-admin-next/node_modules/.bin/shadcn") : "shadcn");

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

function parseTokenBlock(source, startMarker, endMarker) {
  const start = source.indexOf(startMarker);
  const block = source.slice(start, source.indexOf(endMarker, start));
  const out = {};
  const re = /(?:^|\n)\s*"?([a-z][a-z0-9-]*)"?\s*:\s*"([^"]+)"/g;
  let m;
  while ((m = re.exec(block)) !== null) out[m[1]] = m[2];
  return out;
}

const themesSource = readFileSync(path.join(ROOT, "packages/theme-engine/src/contracts/themes.ts"), "utf8");
const lightVars = parseTokenBlock(themesSource, "DEFAULT_TOKENS_LIGHT", "DEFAULT_TOKENS_DARK");
const darkVars = parseTokenBlock(themesSource, "DEFAULT_TOKENS_DARK", "};");

function filesFor(srcBase, targetBase) {
  return listFiles(srcBase).map(function (rel) {
    return {
      path: "../packages/" + srcBase.replace(ROOT + "/packages/", "") + "/" + rel,
      target: targetBase + "/" + rel,
      type: "registry:file",
    };
  });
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
  homepage: "https://localhost/studio-design-system",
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
      cssVars: { light: lightVars, dark: darkVars },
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

mkdirSync(REG_DIR, { recursive: true });
writeFileSync(path.join(REG_DIR, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
console.log("wrote registry.json items=" + registry.items.length + " engineFiles=" + engineFiles.length + " patternFiles=" + patternFiles.length);

if (SHADCN_BIN.indexOf("/") >= 0 && !existsSync(SHADCN_BIN)) throw new Error("shadcn binary not found: " + SHADCN_BIN + " (set SHADCN_BIN or install shadcn 4.24.1)");
mkdirSync(OUT_DIR, { recursive: true });
const out = execFileSync(SHADCN_BIN, ["build", "registry.json", "-o", OUT_DIR, "-c", REG_DIR], { encoding: "utf8" });
console.log(out);
for (const name of ["theme-engine", "patterns", "theme-studio", "theme-tokens"]) {
  const p = path.join(OUT_DIR, name + ".json");
  if (!existsSync(p)) throw new Error("missing built registry item: " + p);
  const item = JSON.parse(readFileSync(p, "utf8"));
  console.log("built " + name + " files=" + (item.files ? item.files.length : 0));
}
const indexPath = path.join(REG_DIR, "dist", "registry.json");
console.log("index exists=" + existsSync(indexPath));
