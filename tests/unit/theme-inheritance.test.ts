
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fullyResolvedThemeDefinition, resolveThemeDefinition, resolveStoredThemes, resolveThemeWithBuiltins } from "../../packages/theme-engine/src/resolver/resolve";
import { validateThemeDefinition, parseStoredThemes } from "../../packages/theme-engine/src/validation/theme-definition";
import { serializeResolvedTheme, exportResolvedThemeCss } from "../../packages/theme-engine/src/io/theme-io";
import { BUILTIN_PRESET_TOKEN_OVERRIDES, getBuiltinThemeDefinition } from "../../packages/theme-engine/src/contracts/presets";
import { DEFAULT_TOKENS_LIGHT } from "../../packages/theme-engine/src/contracts/tokens";
import type { ThemeDefinition } from "../../packages/theme-engine/src/contracts/themes";

function def(id: string, tokens: ThemeDefinition["tokens"], extendsId?: string): ThemeDefinition {
  return { schemaVersion: 1, id, name: id, ...(extendsId ? { extends: extendsId } : {}), tokens };
}

const base = def("brand-base", {
  light: { primary: "#111111", background: "#ffffff", radius: "0.5rem" },
  dark: { primary: "#eeeeee" },
  shared: { "text-scale": "1.1" },
});
const child = def("brand-dark", {
  light: { primary: "#222222" },
  dark: {},
  shared: {},
}, "brand-base");
const grandchild = def("brand-dark-deep", {
  light: {},
  dark: { background: "#000000" },
  shared: { "text-scale": "1.2" },
}, "brand-dark");

test("inheritance merges root-to-leaf per bucket, child wins", () => {
  const resolved = resolveThemeDefinition(child, { "brand-base": base });
  assert.equal(resolved.extends, undefined);
  assert.equal(resolved.tokens.light.primary, "#222222");
  assert.equal(resolved.tokens.light.background, "#ffffff");
  assert.equal(resolved.tokens.dark.primary, "#eeeeee");
  assert.equal(resolved.tokens.shared["text-scale"], "1.1");
  const deep = resolveThemeDefinition(grandchild, { "brand-base": base, "brand-dark": child });
  assert.equal(deep.tokens.light.primary, "#222222");
  assert.equal(deep.tokens.dark.background, "#000000");
  assert.equal(deep.tokens.dark.primary, "#eeeeee");
  assert.equal(deep.tokens.shared["text-scale"], "1.2");
});

test("inheritance detects cycles and missing parents", () => {
  const a = def("cycle-a", { light: { primary: "#111111" }, dark: {}, shared: {} }, "cycle-b");
  const b = def("cycle-b", { light: {}, dark: {}, shared: {} }, "cycle-a");
  assert.throws(() => resolveThemeDefinition(a, { "cycle-a": a, "cycle-b": b }), /Circular/);
  assert.throws(() => resolveThemeDefinition(child, {}), /Missing parent theme: brand-base/);
});

test("validation preserves a valid extends and rejects self/invalid extends", () => {
  const ok = validateThemeDefinition({ schemaVersion: 1, id: "kid", name: "Kid", extends: "brand-base", tokens: { light: { primary: "#333333" }, dark: {}, shared: {} } });
  assert.equal(ok.value?.extends, "brand-base");
  const self = validateThemeDefinition({ schemaVersion: 1, id: "kid", name: "Kid", extends: "kid", tokens: { light: { primary: "#333333" }, dark: {}, shared: {} } });
  assert.equal(self.value, null);
  assert.ok(self.issues.some((i) => i.includes("extend itself")));
  const bad = validateThemeDefinition({ schemaVersion: 1, id: "kid", name: "Kid", extends: "../../etc", tokens: { light: { primary: "#333333" }, dark: {}, shared: {} } });
  assert.equal(bad.value, null);
});

test("stored themes keep extends across the persistence round-trip", () => {
  const raw = JSON.stringify([{ schemaVersion: 1, id: "kid", name: "Kid", extends: "brand-base", tokens: { light: { primary: "#333333" }, dark: {}, shared: {} } }]);
  const [stored] = parseStoredThemes(raw, 20);
  assert.equal(stored.extends, "brand-base");
});

test("resolved export is standalone (no parent lookup needed afterwards)", () => {
  const json = serializeResolvedTheme(child, { "brand-base": base });
  assert.ok(!json.includes("extends"));
  const parsed = JSON.parse(json) as ThemeDefinition;
  assert.equal(parsed.tokens.light.background, "#ffffff");
  const css = exportResolvedThemeCss(child, { "brand-base": base });
  assert.ok(css.includes("--background: #ffffff"));
  assert.ok(css.includes("--primary: #222222"));
});

function parsePresetBlock(css: string, re: RegExp): Record<string, string> {
  const out: Record<string, string> = {};
  const match = re.exec(css);
  if (!match) return out;
  for (const decl of match[1].split(";")) {
    const colon = decl.indexOf(":");
    if (colon < 0) continue;
    const name = decl.slice(0, colon).trim();
    const value = decl.slice(colon + 1).trim();
    if (name.startsWith("--")) out[name.slice(2)] = value;
  }
  return out;
}

test("child shared tokens override inherited mode-specific tokens", () => {
  const parent = def("shared-parent", { light: { tracking: "0.1em", primary: "#111111" }, dark: { tracking: "0.2em" }, shared: {} });
  const child = def("shared-child", { light: {}, dark: {}, shared: { tracking: "0.05em" } }, "shared-parent");
  const resolved = resolveThemeDefinition(child, { "shared-parent": parent });
  assert.equal(resolved.tokens.shared.tracking, "0.05em");
  assert.equal(resolved.tokens.light.tracking, undefined);
  assert.equal(resolved.tokens.dark.tracking, undefined);
  assert.equal(resolved.tokens.light.primary, "#111111");
  const sameTheme = def("both", { light: { tracking: "0.3em" }, dark: {}, shared: { tracking: "0.05em" } });
  assert.equal(resolveThemeDefinition(sameTheme, {}).tokens.light.tracking, "0.3em");
});

test("builtin preset overrides mirror the showcase preset stylesheets", () => {
  for (const id of ["brutalist", "soft-pop", "tangerine"] as const) {
    const css = readFileSync(path.join(process.cwd(), "apps/showcase/src/styles/presets", id + ".css"), "utf8");
    const light = parsePresetBlock(css, /:root\[data-theme-preset="[^"]*"\]\s*\{([\s\S]*?)\}/);
    const dark = parsePresetBlock(css, /\.dark:root\[data-theme-preset="[^"]*"\]\s*\{([\s\S]*?)\}/);
    assert.deepEqual(BUILTIN_PRESET_TOKEN_OVERRIDES[id].light, light, id + " light");
    assert.deepEqual(BUILTIN_PRESET_TOKEN_OVERRIDES[id].dark, dark, id + " dark");
  }
  const softPop = getBuiltinThemeDefinition("soft-pop");
  assert.equal(softPop.tokens.light.primary, "oklch(0.5106 0.2301 276.9656)");
  assert.equal(softPop.tokens.light.radius, "1rem");
  assert.equal(softPop.tokens.light.success, undefined);
  assert.equal(softPop.tokens.dark.radius, "1rem");
  assert.equal(getBuiltinThemeDefinition("brutalist").tokens.light.radius, "0px");
  assert.equal(getBuiltinThemeDefinition("brutalist").tokens.dark.radius, "0px");
});

test("resolveThemeWithBuiltins and fullyResolvedThemeDefinition flatten builtin parents", () => {
  const child = def("preset-child", {
    light: { primary: "#101010" },
    dark: { primary: "#f0f0f0" },
    shared: { tracking: "0.02em" },
  }, "soft-pop");
  const resolved = resolveThemeWithBuiltins(child);
  assert.equal(resolved.extends, undefined);
  assert.equal(resolved.tokens.light.primary, "#101010");
  assert.equal(resolved.tokens.light.background, "oklch(0.9789 0.0082 121.6272)");
  assert.equal(resolved.tokens.dark.background, "oklch(0 0 0)");
  assert.equal(resolved.tokens.shared.tracking, "0.02em");
  const standalone = fullyResolvedThemeDefinition(child);
  assert.equal(standalone.extends, undefined);
  assert.deepEqual(standalone.tokens.shared, {});
  assert.equal(standalone.tokens.light.primary, "#101010");
  assert.equal(standalone.tokens.light.background, "oklch(0.9789 0.0082 121.6272)");
  assert.equal(standalone.tokens.light.tracking, "0.02em");
  assert.equal(standalone.tokens.light.success, DEFAULT_TOKENS_LIGHT.success);
  assert.equal(standalone.tokens.dark.primary, "#f0f0f0");
});

test("resolveStoredThemes drops unresolvable themes with issues instead of failing all", () => {
  const orphan = def("orphan", { light: { primary: "#111111" }, dark: {}, shared: {} }, "ghost-parent");
  const { themes, issues } = resolveStoredThemes([base, child, orphan]);
  assert.deepEqual(themes.map((t) => t.id), ["brand-base", "brand-dark"]);
  assert.equal(themes[1].tokens.light.background, "#ffffff");
  assert.ok(issues.some((i) => i.includes("orphan") && i.includes("Missing parent")));
});
