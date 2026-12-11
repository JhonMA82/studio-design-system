
import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveThemeDefinition, resolveStoredThemes } from "../../packages/theme-engine/src/resolver/resolve";
import { validateThemeDefinition, parseStoredThemes } from "../../packages/theme-engine/src/validation/theme-definition";
import { serializeResolvedTheme, exportResolvedThemeCss } from "../../packages/theme-engine/src/io/theme-io";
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

test("resolveStoredThemes drops unresolvable themes with issues instead of failing all", () => {
  const orphan = def("orphan", { light: { primary: "#111111" }, dark: {}, shared: {} }, "ghost-parent");
  const { themes, issues } = resolveStoredThemes([base, child, orphan]);
  assert.deepEqual(themes.map((t) => t.id), ["brand-base", "brand-dark"]);
  assert.equal(themes[1].tokens.light.background, "#ffffff");
  assert.ok(issues.some((i) => i.includes("orphan") && i.includes("Missing parent")));
});
