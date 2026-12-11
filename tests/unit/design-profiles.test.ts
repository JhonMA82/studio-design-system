import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { validateDesignProfile, parseDesignProfileJson, serializeDesignProfile } from "../../packages/theme-engine/src/validation/profiles";
import { resolveThemeDefinition } from "../../packages/theme-engine/src/resolver/resolve";
import type { ThemeDefinition } from "../../packages/theme-engine/src/contracts/themes";

function readExample(name: string): unknown {
  return JSON.parse(readFileSync(path.join(process.cwd(), "packages/theme-engine/profiles", name), "utf8")) as unknown;
}

test("bundled example profiles validate and differ materially", () => {
  const consulting = validateDesignProfile(readExample("consulting-navy.json"));
  const playful = validateDesignProfile(readExample("playful-pop.json"));
  assert.ok(consulting.value, consulting.issues.join("; "));
  assert.ok(playful.value, playful.issues.join("; "));
  assert.equal(consulting.value.theme?.extends, "default");
  assert.equal(playful.value.theme?.extends, "soft-pop");
  assert.equal(consulting.value.appearance?.typographyId, "inter");
  assert.equal(consulting.value.branding?.name, "Consulting Co");
  assert.notEqual(consulting.value.theme?.tokens.light.primary, playful.value.theme?.tokens.light.primary);
  assert.notEqual(consulting.value.appearance?.densityId, playful.value.appearance?.densityId);
});

test("profile theme resolves standalone against its builtin parent definition", () => {
  const profile = validateDesignProfile(readExample("consulting-navy.json")).value!;
  const parent: ThemeDefinition = { schemaVersion: 1, id: "default", name: "Default", tokens: { light: { background: "#ffffff", primary: "#000000" }, dark: {}, shared: {} } };
  const resolved = resolveThemeDefinition(profile.theme!, { default: parent });
  assert.equal(resolved.tokens.light.primary, "#1e3a5f");
  assert.equal(resolved.tokens.light.background, "#ffffff");
  assert.equal(resolved.extends, undefined);
});

test("invalid profiles are rejected with reasons", () => {
  assert.equal(validateDesignProfile({ schemaVersion: 2, id: "x", name: "X" }).value, null);
  assert.equal(validateDesignProfile({ schemaVersion: 1, id: "../evil", name: "X" }).value, null);
  const badTheme = validateDesignProfile({ schemaVersion: 1, id: "x", name: "X", theme: { schemaVersion: 1, id: "x", name: "X", tokens: { light: { primary: "url(https://evil.example)" }, dark: {}, shared: {} } } });
  // url() value is dropped by the shared sanitizer; profile still validates without it
  assert.ok(badTheme.value);
  assert.equal(badTheme.value.theme?.tokens.light.primary, undefined);
  const badAppearance = validateDesignProfile({ schemaVersion: 1, id: "x", name: "X", appearance: { typographyId: "comic-sans" } });
  assert.equal(badAppearance.value, null);
  assert.ok(badAppearance.issues.some((i) => i.includes("typographyId")));
  const badBranding = validateDesignProfile({ schemaVersion: 1, id: "x", name: "X", branding: { name: "X", logoLight: "https://evil.example/logo.png" } });
  assert.equal(badBranding.value, null);
});

test("profile JSON round-trips through serialize/parse", () => {
  const { value } = validateDesignProfile(readExample("playful-pop.json"));
  assert.ok(value);
  const again = parseDesignProfileJson(serializeDesignProfile(value));
  assert.deepEqual(again.value, value);
  assert.equal(parseDesignProfileJson("{nope").value, null);
});
