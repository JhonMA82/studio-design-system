
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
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

const PATTERNS_UI = ["alert", "badge", "button", "card", "command", "dialog", "input", "label", "native-select", "skeleton", "table"];
const STUDIO_UI = ["alert", "badge", "button", "card", "dialog", "input", "label", "native-select", "table", "tooltip"];
const STAGING = path.join(REG_DIR, ".staging");
rmSync(STAGING, { recursive: true, force: true });

function stageFiles(srcRoot, stagingName, transform) {
  const stagingDir = path.join(STAGING, stagingName);
  const out = [];
  for (const rel of listFiles(srcRoot)) {
    const raw = readFileSync(path.join(srcRoot, rel), "utf8");
    const rewritten = transform ? transform(raw) : raw;
    const dest = path.join(stagingDir, rel);
    mkdirSync(path.dirname(dest), { recursive: true });
    writeFileSync(dest, rewritten);
    out.push({ rel, path: ".staging/" + stagingName + "/" + rel });
  }
  return out;
}

function rewriteLaravelEditor(raw) {
  return raw
    .split("../../packages/theme-engine/src/").join("@/studio-theme-engine/")
    .split("@/components/ui/").join("@/studio/components/ui/")
    .split('<DialogTrigger render={<Button type="button" variant="outline" />}>Abrir diálogo</DialogTrigger>')
    .join('<DialogTrigger asChild><Button type="button" variant="outline">Abrir diálogo</Button></DialogTrigger>')
    .split('<TooltipTrigger render={<Button type="button" variant="outline" />}>Tooltip</TooltipTrigger>')
    .join('<TooltipTrigger asChild><Button type="button" variant="outline">Tooltip</Button></TooltipTrigger>');
}

const engineRoot = path.join(ROOT, "packages/theme-engine/src");
const patternsRoot = path.join(ROOT, "packages/patterns/src");
const editorRoot = path.join(ROOT, "packages/theme-editor/src");
const engineFiles = listFiles(engineRoot).map(function (rel) {
  return { path: "../packages/theme-engine/src/" + rel, target: "src/studio-theme-engine/" + rel, type: "registry:file" };
});
const patternFiles = listFiles(patternsRoot).map(function (rel) {
  return { path: "../packages/patterns/src/" + rel, target: "src/studio-patterns/" + rel, type: "registry:file" };
});
const patternsLaravelFiles = stageFiles(patternsRoot, "patterns-laravel", function (raw) {
  return raw.split("@/components/ui/").join("@/studio/components/ui/");
}).map(function (f) {
  return { path: f.path, target: "resources/js/studio-patterns/" + f.rel, type: "registry:file" };
});
// Stage editor sources so web and Laravel copies resolve their imports and trigger API correctly.
const editorStaged = stageFiles(editorRoot, "theme-editor", function (raw) {
  return raw.split("../../packages/theme-engine/src/").join("@/studio-theme-engine/");
});
const editorFiles = editorStaged.map(function (f) {
  return { path: f.path, target: "src/studio-theme-editor/" + f.rel, type: "registry:file" };
});
const editorLaravelFiles = stageFiles(editorRoot, "theme-editor-laravel", rewriteLaravelEditor).map(function (f) {
  return { path: f.path, target: "resources/js/studio-theme-editor/" + f.rel, type: "registry:file" };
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
      dependencies: ["@tanstack/react-table", "lucide-react", "cn"],
      registryDependencies: PATTERNS_UI,
      files: patternFiles,
    },
    {
      name: "theme-studio",
      type: "registry:component",
      title: "Theme Studio",
      description: "Visual theme editor with dynamic themes, density, layouts, branding and real preview gallery. Requires @studio/theme-engine, @studio/patterns and shadcn/ui primitives.",
      dependencies: ["lucide-react", "zustand"],
      registryDependencies: ["@studio/theme-engine", "@studio/patterns", ...STUDIO_UI],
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
// "-laravel" items with rewritten targets and import paths; the src/ items
// stay canonical for Next/TanStack. @studio registry dependencies are rewritten
// to their -laravel variants; shadcn/ui primitive names stay unchanged.
for (const item of [...registry.items]) {
  if (!item.files || !item.files.length) continue;
  let files = item.files.map(function (f) { return { ...f, target: f.target.replace(/^src\//, "resources/js/") }; });
  if (item.name === "patterns") files = patternsLaravelFiles;
  if (item.name === "theme-studio") files = editorLaravelFiles;
  registry.items.push({
    ...item,
    name: item.name + "-laravel",
    title: item.title + " (Laravel)",
    description: item.description + " Targets resources/js/ for Laravel Go/Rust ports.",
    files,
    ...(item.registryDependencies ? {
      registryDependencies: item.registryDependencies.map(function (d) {
        return d.startsWith("@studio/") ? d + "-laravel" : d;
      }),
    } : {}),
  });
}

mkdirSync(REG_DIR, { recursive: true });
writeFileSync(path.join(REG_DIR, "registry.json"), JSON.stringify(registry, null, 2) + "\n");
console.log("wrote registry.json items=" + registry.items.length + " engineFiles=" + engineFiles.length + " patternFiles=" + patternFiles.length);

mkdirSync(OUT_DIR, { recursive: true });
const out = execFileSync(process.execPath, [shadcnEntry, "build", "registry.json", "-o", OUT_DIR, "-c", REG_DIR], { encoding: "utf8" });
console.log(out);
for (const name of ["theme-engine", "patterns", "theme-studio", "theme-tokens"]) {
  for (const suffix of ["", "-laravel"]) {
    const id = name + suffix;
    const p = path.join(OUT_DIR, id + ".json");
    if (!existsSync(p)) throw new Error("missing built registry item: " + p);
    const item = JSON.parse(readFileSync(p, "utf8"));
    console.log("built " + id + " files=" + (item.files ? item.files.length : 0) + " deps=" + (item.dependencies || []).length + " registryDeps=" + (item.registryDependencies || []).length);
  }
}
const indexPath = path.join(OUT_DIR, "registry.json");
if (!existsSync(indexPath)) throw new Error("missing built registry index: " + indexPath);
