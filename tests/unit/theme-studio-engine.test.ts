
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { parsePreference } from "../../packages/theme-engine/src/contracts/preferences";
import { resolvePreferences } from "../../packages/theme-engine/src/resolver/resolve";
import { registerCustomThemeId } from "../../packages/theme-engine/src/contracts/themes";
import { validateThemeDefinition } from "../../packages/theme-engine/src/validation/theme-definition";
import { parseThemeCssImport, parseThemeJsonImport, exportThemeCss, serializeTheme } from "../../packages/theme-engine/src/io/theme-io";
import { contrastRatio, checkContrast } from "../../packages/theme-engine/src/accessibility/contrast";
import { validateBranding } from "../../packages/theme-engine/src/branding/branding";
import { loadCustomThemesSync, upsertCustomTheme } from "../../packages/theme-engine/src/persistence/custom-themes";
import { buildBootScriptCode } from "../../packages/theme-engine/src/bootstrap/boot-script";
import { DEFAULT_TOKENS_LIGHT } from "../../packages/theme-engine/src/contracts/themes";

class FakeStorage {
  map = new Map<string, string>();
  getItem(k: string): string | null { return this.map.has(k) ? (this.map.get(k) as string) : null; }
  setItem(k: string, v: string): void { this.map.set(k, v); }
  removeItem(k: string): void { this.map.delete(k); }
}

const validTheme = {
  schemaVersion: 1, id: "acme", name: "Acme",
  tokens: { light: { primary: "#ff0000", radius: "0.75rem" }, dark: { primary: "#ff6666" }, shared: { "chart-1": "oklch(0.6 0.1 20)" } },
};

test("theme definition valid + builtin immutable + invalid values dropped/rejected", function () {
  const ok = validateThemeDefinition(validTheme);
  assert.ok(ok.value);
  assert.equal(ok.value && ok.value.id, "acme");
  const rendered = validateThemeDefinition({ ...validTheme, tokens: { light: { primary: "lab(56.9063% 74.6175 52.3075)" }, dark: { primary: "color(srgb 0.8 0.2 0.3)" } } });
  assert.equal(rendered.value?.tokens.light.primary, "lab(56.9063% 74.6175 52.3075)");
  assert.equal(rendered.value?.tokens.dark.primary, "color(srgb 0.8 0.2 0.3)");
  const builtin = validateThemeDefinition({ ...validTheme, id: "brutalist" });
  assert.equal(builtin.value, null);
  const evil = validateThemeDefinition({ schemaVersion: 1, id: "evil", name: "Evil", tokens: { light: { primary: "url(https://x)", background: "#ffffff", unknown: "#000" }, dark: {}, shared: {} } });
  assert.ok(evil.value);
  assert.equal(evil.value && evil.value.tokens.light.background, "#ffffff");
  assert.equal(evil.value && evil.value.tokens.light.primary, undefined);
  const badRadius = validateThemeDefinition({ schemaVersion: 1, id: "r", name: "R", tokens: { light: { radius: "9rem" }, dark: {}, shared: {} } });
  assert.equal(badRadius.value && badRadius.value.tokens.light.radius, undefined);
});

test("json import roundtrip + flat token import + oversize rejection", function () {
  const parsed = parseThemeJsonImport(JSON.stringify(validTheme));
  assert.ok(parsed.value);
  const flat = parseThemeJsonImport(JSON.stringify({ "--primary": "#00ff00", "--radius": "1rem" }));
  assert.ok(flat.value);
  assert.equal(flat.value && flat.value.tokens.light.primary, "#00ff00");
  const huge = parseThemeJsonImport("x".repeat(80000));
  assert.equal(huge.value, null);
  const serialized = serializeTheme(validTheme as never);
  assert.equal(parseThemeJsonImport(serialized).value && parseThemeJsonImport(serialized).value!.id, "acme");
});

test("css import allowlist: :root/.dark ok, @import/url rejected", function () {
  const css = ":root { --primary: oklch(0.5 0.2 20); --radius: 0.5rem; --evil: 1; } .dark { --primary: oklch(0.7 0.2 20); }";
  const parsed = parseThemeCssImport(css, "tweak", "Tweak Import");
  assert.ok(parsed.value);
  assert.equal(parsed.value && parsed.value.tokens.light.primary, "oklch(0.5 0.2 20)");
  assert.equal(parsed.value && parsed.value.tokens.dark.primary, "oklch(0.7 0.2 20)");
  const hostile = parseThemeCssImport('@import url("https://evil/x.css"); :root { --primary: #fff; }', "h", "H");
  assert.equal(hostile.value, null);
  const withUrl = parseThemeCssImport(":root { --primary: url(javascript:alert(1)); }", "h2", "H2");
  assert.equal(withUrl.value, null);
});

test("css export emits preset selectors", function () {
  const css = exportThemeCss(validTheme as never);
  assert.ok(css.indexOf(':root[data-theme-preset="acme"]') >= 0);
  assert.ok(css.indexOf('.dark:root[data-theme-preset="acme"]') >= 0);
  assert.ok(css.indexOf("--primary: #ff0000") >= 0);
});

test("contrast known ratios", function () {
  const bw = contrastRatio("#000000", "#ffffff");
  assert.ok(bw !== null && Math.abs(bw - 21) < 0.01);
  const same = contrastRatio("#808080", "#808080");
  assert.ok(same !== null && Math.abs(same - 1) < 0.001);
  const oklchBW = contrastRatio("oklch(0 0 0)", "oklch(1 0 0)");
  assert.ok(oklchBW !== null && oklchBW > 19);
  const checks = checkContrast(DEFAULT_TOKENS_LIGHT);
  const fgCheck = checks.find(function (c) { return c.pair === "foreground/background"; });
  assert.ok(fgCheck && fgCheck.passesAA);
  const broken = checkContrast({ ...DEFAULT_TOKENS_LIGHT, foreground: DEFAULT_TOKENS_LIGHT.background });
  const brokenCheck = broken.find(function (c) { return c.pair === "foreground/background"; });
  assert.ok(brokenCheck && brokenCheck.passesAA === false);
});

test("branding validation: logo data urls and primary color", function () {
  const ok = validateBranding({ name: "Acme", logoLight: "data:image/png;base64,iVBORw0KGgo=", primaryColor: "#123456", usePrimaryColor: true });
  assert.ok(ok.value);
  const badScript = validateBranding({ name: "X", logoLight: "javascript:alert(1)" });
  assert.equal(badScript.value, null);
  const badColor = validateBranding({ name: "X", primaryColor: "url(https://evil)" });
  assert.equal(badColor.value, null);
  const empty = validateBranding({ name: "" });
  assert.ok(empty.value);
});

test("custom themes storage roundtrip registers ids for parsePreference", function () {
  const store = new FakeStorage();
  upsertCustomTheme(validTheme as never, store);
  const loaded = loadCustomThemesSync(store);
  assert.equal(loaded.length, 1);
  assert.equal(loaded[0].id, "acme");
  registerCustomThemeId("acme");
  assert.equal(parsePreference("theme_preset", "acme"), "acme");
  assert.equal(parsePreference("theme_preset", "not-registered"), "default");
});

test("density/layout defaults migrate from stage2 stored prefs", function () {
  const resolved = resolvePreferences([{ theme_mode: "dark", theme_preset: "brutalist" }]);
  assert.equal(resolved.density, "normal");
  assert.equal(resolved.layout, "classic");
  const resolved2 = resolvePreferences([{ density: "compact", layout: "topnav" }]);
  assert.equal(resolved2.density, "compact");
  assert.equal(resolved2.layout, "topnav");
  const resolved3 = resolvePreferences([{ density: "huge", layout: "spaceship" }]);
  assert.equal(resolved3.density, "normal");
  assert.equal(resolved3.layout, "classic");
});

function runBoot(options: { cookie: string; local: Record<string, string>; prefersDark: boolean }) {
  const attrs = new Map<string, string>();
  const classes = new Set<string>();
  const styleProps = new Map<string, string>();
  const documentFake: Record<string, unknown> = {
    cookie: options.cookie,
    documentElement: {
      setAttribute: function (k: string, v: string) { attrs.set(k, v); },
      getAttribute: function (k: string) { return attrs.get(k) || null; },
      classList: {
        toggle: function (name: string, force?: boolean) { if (force) classes.add(name); else classes.delete(name); },
        add: function (name: string) { classes.add(name); },
        remove: function (name: string) { classes.delete(name); },
        contains: function (name: string) { return classes.has(name); },
      },
      style: { setProperty: function (k: string, v: string) { styleProps.set(k, v); }, removeProperty: function (k: string) { styleProps.delete(k); } },
    },
  };
  const windowFake: Record<string, unknown> = {
    localStorage: { getItem: function (k: string) { return Object.prototype.hasOwnProperty.call(options.local, k) ? options.local[k] : null; } },
    matchMedia: function () { return { matches: options.prefersDark }; },
    console: console,
  };
  vm.runInContext(buildBootScriptCode(), vm.createContext({ document: documentFake, window: windowFake, console: console }));
  return { attrs: attrs, classes: classes, styleProps: styleProps };
}

test("boot applies custom theme tokens and accepts custom id, rejects hostile token values", function () {
  const themes = JSON.stringify([{ schemaVersion: 1, id: "acme", name: "Acme", tokens: { light: { primary: "#ff0000" }, dark: { primary: "#00ff00" }, shared: { radius: "1rem" } } }]);
  const light = runBoot({ cookie: "theme_preset=acme; theme_mode=light", local: { "studio:themes": themes }, prefersDark: false });
  assert.equal(light.attrs.get("data-theme-preset"), "acme");
  assert.equal(light.styleProps.get("--primary"), "#ff0000");
  assert.equal(light.styleProps.get("--radius"), "1rem");
  const dark = runBoot({ cookie: "theme_preset=acme; theme_mode=dark", local: { "studio:themes": themes }, prefersDark: false });
  assert.equal(dark.styleProps.get("--primary"), "#00ff00");
  assert.ok(String(light.styleProps.get("--app-font-sans")).indexOf("Geist") >= 0);
  const hostile = JSON.stringify([{ schemaVersion: 1, id: "acme", name: "Acme", tokens: { light: { primary: "url(https://evil)", background: "#ffffff" }, dark: {}, shared: {} } }]);
  const h = runBoot({ cookie: "theme_preset=acme", local: { "studio:themes": hostile }, prefersDark: false });
  assert.equal(h.styleProps.has("--primary"), false);
  assert.equal(h.styleProps.get("--background"), "#ffffff");
});
test("stage 3.1 tokens: numeric validation, pending/chart defaults, motion preference migration", function () {
  const ok = validateThemeDefinition({ schemaVersion: 1, id: "numeric", name: "Numeric", tokens: { light: { "text-scale": "1.15", "motion-duration": "200ms", "disabled-opacity": "0.4", "font-weight-medium": "600", pending: "#123456" }, dark: {}, shared: {} } });
  assert.ok(ok.value);
  const bad = validateThemeDefinition({ schemaVersion: 1, id: "numeric2", name: "Bad", tokens: { light: { "text-scale": "2", "motion-duration": "5s", "font-weight-bold": "1000" }, dark: {}, shared: {} } });
  assert.ok(bad.value);
  assert.equal(bad.value && bad.value.tokens.light["text-scale"], undefined);
  assert.equal(bad.value && bad.value.tokens.light["motion-duration"], undefined);
  const resolved = resolvePreferences([{ theme_preset: "brutalist" }]);
  assert.equal(resolved.motion, "system");
  assert.equal(resolved.density, "normal");
  assert.ok(String(DEFAULT_TOKENS_LIGHT["chart-grid"]).length > 0);
  assert.ok(String(DEFAULT_TOKENS_LIGHT["pending"]).length > 0);
});

