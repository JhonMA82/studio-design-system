
import { test } from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {
  FONT_IDS,
  PREFERENCE_DEFAULTS,
  parsePreference,
  isPreferenceValue,
} from "../../packages/theme-engine/src/contracts/preferences";
import { THEME_PRESET_OPTIONS } from "../../packages/theme-engine/src/contracts/themes";
import { sanitizeStoredPreferences, validateAppearancePreferences } from "../../packages/theme-engine/src/validation/validate";
import { createThemeRegistry, builtinThemeRegistry } from "../../packages/theme-engine/src/registry/theme-registry";
import { resolvePreferences, migrateStoredPreferences, toAppearance, fromAppearance } from "../../packages/theme-engine/src/resolver/resolve";
import { MemoryAdapter, CookieAdapter, LocalStorageAdapter, ServerTransportAdapter, parseCookieString } from "../../packages/theme-engine/src/persistence/adapters";
import { parseStoredThemes } from "../../packages/theme-engine/src/validation/theme-definition";
import { buildBootScriptCode } from "../../packages/theme-engine/src/bootstrap/boot-script";

test("defaults and parse valid/invalid", function () {
  assert.equal(PREFERENCE_DEFAULTS.theme_preset, "default");
  assert.equal(PREFERENCE_DEFAULTS.font, "geist");
  assert.equal(parsePreference("theme_preset", "brutalist"), "brutalist");
  assert.equal(parsePreference("theme_preset", "../../etc/passwd"), "default");
  assert.equal(parsePreference("theme_mode", null), "light");
  assert.equal(isPreferenceValue("font", "inter"), true);
  assert.equal(isPreferenceValue("font", "comic-sans"), false);
});

test("fonts: 19 unique ids", function () {
  assert.equal(FONT_IDS.length, 19);
  assert.equal(new Set(FONT_IDS).size, 19);
});

test("builtin presets seed matches upstream primaries", function () {
  assert.deepEqual(THEME_PRESET_OPTIONS.map(function (p) { return p.value; }), ["default", "brutalist", "soft-pop", "tangerine"]);
  const t = THEME_PRESET_OPTIONS[3];
  assert.equal(t.primary.light, "oklch(0.64 0.17 36.44)");
  assert.equal(builtinThemeRegistry.list().length, 4);
  const reg = createThemeRegistry();
  assert.throws(function () { reg.register(THEME_PRESET_OPTIONS[0]); });
});

test("sanitize drops unknown keys and invalid values with issues", function () {
  const r = sanitizeStoredPreferences({ theme_preset: "soft-pop", font: "nope", evil: "x", schemaVersion: 1 });
  assert.equal(r.value.theme_preset, "soft-pop");
  assert.equal(r.value.font, undefined);
  assert.ok(r.issues.length >= 2);
});

test("resolver precedence defaults < app < user < preview, invalid replaced by lower valid", function () {
  const resolved = resolvePreferences([
    { theme_preset: "brutalist", font: "inter" },
    { theme_preset: "tangerine" },
    { theme_preset: "hacked", font: "outfit" },
  ]);
  assert.equal(resolved.theme_preset, "tangerine");
  assert.equal(resolved.font, "outfit");
  assert.equal(resolved.theme_mode, "light");
});

test("migration v0 cookie-map and future version safety", function () {
  const v0 = migrateStoredPreferences({ theme_mode: "dark" });
  assert.equal(v0.stored.theme_mode, "dark");
  assert.equal(v0.stored.schemaVersion, 1);
  assert.equal(v0.migratedFrom, 0);
  const future = migrateStoredPreferences({ schemaVersion: 99, theme_mode: "dark" });
  assert.equal(future.stored.theme_mode, undefined);
  assert.ok(future.issues.length > 0);
});

test("appearance mapping roundtrip and strict validation", function () {
  const prefs = resolvePreferences([{ theme_preset: "brutalist", theme_mode: "dark", font: "lora" }]);
  const appearance = toAppearance(prefs);
  assert.equal(appearance.themeId, "brutalist");
  assert.equal(appearance.densityId, "normal");
  const back = fromAppearance(appearance);
  assert.equal(back.value.theme_preset, "brutalist");
  assert.equal(back.value.font, "lora");
  const bad = validateAppearancePreferences({ ...appearance, densityId: "cozy" });
  assert.equal(bad.value, null);
});

test("memory adapter clone isolation and reset", async function () {
  const a = new MemoryAdapter({ theme_preset: "brutalist", schemaVersion: 1 });
  const first = await a.load();
  assert.equal(first && first.theme_preset, "brutalist");
  if (first) first.theme_preset = "default";
  const second = await a.load();
  assert.equal(second && second.theme_preset, "brutalist");
  await a.save({ font: "inter" });
  const third = await a.load();
  assert.equal(third && third.font, "inter");
  await a.reset();
  assert.equal(await a.load(), null);
});

class FakeCookieDocument {
  jar = new Map<string, string>();
  get cookie(): string {
    return Array.from(this.jar.entries()).map(function (e) { return e[0] + "=" + e[1]; }).join("; ");
  }
  set cookie(raw: string) {
    const head = raw.split(";")[0];
    const eq = head.indexOf("=");
    if (eq > 0) this.jar.set(head.slice(0, eq).trim(), head.slice(eq + 1).trim());
  }
}

class FakeStorage {
  map = new Map<string, string>();
  getItem(k: string): string | null { return this.map.has(k) ? (this.map.get(k) as string) : null; }
  setItem(k: string, v: string): void { this.map.set(k, v); }
  removeItem(k: string): void { this.map.delete(k); }
}

test("cookie adapter roundtrip + cross-tab mirror + invalid cookie ignored on load sanitize", async function () {
  const doc = new FakeCookieDocument();
  const storage = new FakeStorage();
  const a = new CookieAdapter({ document: doc, storage: storage });
  await a.save({ theme_preset: "soft-pop", theme_mode: "dark" });
  const loaded = await a.load();
  assert.equal(loaded && loaded.theme_preset, "soft-pop");
  assert.equal(storage.getItem("studio:pref:theme_preset"), "soft-pop");
  assert.equal(parseCookieString("a=1; theme_preset=brutalist")["theme_preset"], "brutalist");
  doc.jar.set("theme_preset", "hacked");
  const loaded2 = await a.load();
  assert.equal(loaded2 && loaded2.theme_preset, undefined);
});

test("localStorage adapter and quota failure propagation", async function () {
  const s = new FakeStorage();
  const a = new LocalStorageAdapter(s);
  await a.save({ font: "raleway" });
  const loaded = await a.load();
  assert.equal(loaded && loaded.font, "raleway");
  const throwing = new LocalStorageAdapter({
    getItem: function () { return null; },
    setItem: function () { throw new Error("QuotaExceeded"); },
    removeItem: function () { return undefined; },
  });
  await assert.rejects(throwing.save({ font: "inter" }));
});

test("server transport adapter retries once then succeeds; load failure returns null", async function () {
  let calls = 0;
  const adapter = new ServerTransportAdapter({
    load: async function () { throw new Error("network down"); },
    save: async function () { calls += 1; if (calls === 1) throw new Error("flaky"); },
  }, { retries: 1 });
  assert.equal(await adapter.load(), null);
  await adapter.save({ theme_mode: "dark" });
  assert.equal(calls, 2);
});

test("server transport adapter honours the configured retry delay", async function () {
  let calls = 0;
  const adapter = new ServerTransportAdapter({
    load: async function () { return null; },
    save: async function () { calls += 1; if (calls === 1) throw new Error("flaky"); },
  }, { retries: 1, retryDelayMs: 35 });
  const started = Date.now();
  await adapter.save({ theme_mode: "dark" });
  assert.equal(calls, 2);
  assert.ok(Date.now() - started >= 30, "retry should wait for retryDelayMs");
});

function runBoot(options: { cookie: string; local: Record<string, string>; prefersDark: boolean }) {
  const attrs = new Map<string, string>();
  const classes = new Set<string>();
  const css = new Map<string, string>();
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
      style: { setProperty: (name: string, value: string) => css.set(name, value) },
    },
  };
  const windowFake: Record<string, unknown> = {
    localStorage: {
      getItem: function (k: string) { return Object.prototype.hasOwnProperty.call(options.local, k) ? options.local[k] : null; },
    },
    matchMedia: function () { return { matches: options.prefersDark }; },
    console: console,
  };
  const context = vm.createContext({ document: documentFake, window: windowFake, console: console });
  vm.runInContext(buildBootScriptCode(), context);
  return { attrs, classes, css, style: (documentFake.documentElement as { style: Record<string, string> }).style };
}

test("boot script: valid cookie applies preset+dark+colorScheme", function () {
  const r = runBoot({ cookie: "theme_preset=brutalist; theme_mode=dark", local: {}, prefersDark: false });
  assert.equal(r.attrs.get("data-theme-preset"), "brutalist");
  assert.equal(r.attrs.get("data-theme-mode"), "dark");
  assert.equal(r.classes.has("dark"), true);
  assert.equal(r.style.colorScheme, "dark");
});

test("boot script: malicious/invalid values fall back to defaults", function () {
  const r = runBoot({ cookie: "theme_preset=../../etc; theme_mode=hacked", local: {}, prefersDark: true });
  assert.equal(r.attrs.get("data-theme-preset"), "default");
  assert.equal(r.attrs.get("data-theme-mode"), "light");
  assert.equal(r.classes.has("dark"), false);
});

test("boot script: system mode resolves via matchMedia and cross-tab mirror fallback", function () {
  const r = runBoot({ cookie: "theme_mode=system", local: { "studio:pref:navbar_style": "scroll" }, prefersDark: true });
  assert.equal(r.classes.has("dark"), true);
  assert.equal(r.attrs.get("data-navbar-style"), "scroll");
});

test("bootstrap and runtime use the same stored theme validation", function () {
  const raw = JSON.stringify([
    { schemaVersion: 2, id: "future", name: "Future", tokens: { shared: { primary: "#000" } } },
    { schemaVersion: 1, id: "default", name: "Changed Default", tokens: { shared: { primary: "#fff" } } },
    {
      schemaVersion: 1, id: "custom", name: "Custom",
      tokens: {
        shared: { primary: "#fff", radius: "0.5rem", "unknown-token": "red" },
        dark: { primary: "#000", shadow: "URL(https://example.invalid/image)" },
      },
    },
  ]);
  const local = { "studio:themes": raw };
  const [theme] = parseStoredThemes(raw, 20);
  const boot = runBoot({ cookie: "theme_preset=custom; theme_mode=dark", local, prefersDark: false });
  const expected = Object.entries({ ...theme.tokens.shared, ...theme.tokens.dark }).map(([name, value]) => ["--" + name, value]);
  assert.equal(boot.attrs.get("data-theme-preset"), "custom");
  assert.deepEqual([...boot.css].filter(([key]) => key !== "--app-font-sans"), expected);
  assert.equal(runBoot({ cookie: "theme_preset=future", local, prefersDark: false }).attrs.get("data-theme-preset"), "default");
});
