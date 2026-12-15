import assert from "node:assert/strict";
import { test } from "node:test";
import { DEFAULT_TOKENS_DARK, DEFAULT_TOKENS_LIGHT, THEME_TOKEN_NAMES, TOKENS_BY_ROLE, validateTokenOverrides } from "../../packages/tokens/src/index";

test("each portable token has one role", () => {
  const declared = [...TOKENS_BY_ROLE.semantic, ...TOKENS_BY_ROLE.primitive];
  assert.equal(declared.length, new Set(declared).size);
  assert.deepEqual([...declared].sort(), [...THEME_TOKEN_NAMES].sort());
});

test("light and dark defaults satisfy the portable contract without changing values", () => {
  assert.deepEqual(validateTokenOverrides(DEFAULT_TOKENS_LIGHT), DEFAULT_TOKENS_LIGHT);
  assert.deepEqual(validateTokenOverrides(DEFAULT_TOKENS_DARK), DEFAULT_TOKENS_DARK);
});

test("reference cycles and invalid or unrecognized overrides are rejected", () => {
  assert.throws(() => validateTokenOverrides({ primary: "var(--secondary)", secondary: "var(--primary)" }), /Circular/);
  assert.throws(() => validateTokenOverrides({ primary: "oklch(garbage 1 1 1)" }), /Invalid color channels/);
  assert.throws(() => validateTokenOverrides({ ring: "var(--focus)" }), /Circular/);
  assert.throws(() => validateTokenOverrides({ primary: "var(--radius)" }), /Invalid color reference/);
  assert.throws(() => validateTokenOverrides({ "sidebar-width": "12rem" }), /Unknown/);
  assert.throws(() => validateTokenOverrides({ radius: "20rem" }), /Invalid value/);
  assert.deepEqual(validateTokenOverrides({ primary: "var(--secondary)", secondary: "lab(55% 12 -30)" }), {
    primary: "var(--secondary)",
    secondary: "lab(55% 12 -30)",
  });
});

import { validateThemeDefinition, parseStoredThemes, assertNotBuiltinThemeId } from "../../packages/theme-engine/src/validation/theme-definition";
import { validateTokenValue } from "../../packages/theme-engine/src/contracts/tokens";

test("nonexistent and type-incompatible references are rejected", () => {
  assert.throws(() => validateTokenOverrides({ primary: "var(--does-not-exist)" }), /Invalid color reference/);
  assert.throws(() => validateTokenOverrides({ radius: "var(--primary)" }), /Invalid value/);
  assert.throws(() => validateTokenOverrides({ primary: "var(--font-sans)" }), /Invalid color reference/);
});

test("unauthorized CSS is rejected by the shared value validator", () => {
  assert.equal(validateTokenValue("primary", "url(https://evil.example/x)"), null);
  assert.equal(validateTokenValue("primary", "expression(alert(1))"), null);
  assert.equal(validateTokenValue("shadow", "0 0 0 #000; background:url(x)"), null);
  assert.throws(() => validateTokenOverrides({ primary: "url(https://evil.example/x)" }), /Invalid value/);
});

test("future schemas and reserved builtin ids are rejected in the real theme flow", () => {
  const future = validateThemeDefinition({ schemaVersion: 2, id: "future", name: "Future", tokens: { light: { primary: "#111111" }, dark: {}, shared: {} } });
  assert.equal(future.value, null);
  assert.ok(future.issues.some((i) => i.includes("schemaVersion")));
  const reserved = validateThemeDefinition({ schemaVersion: 1, id: "brutalist", name: "Copy", tokens: { light: { primary: "#111111" }, dark: {}, shared: {} } });
  assert.equal(reserved.value, null);
  assert.equal(assertNotBuiltinThemeId("tangerine"), false);
  assert.equal(assertNotBuiltinThemeId("my-brand"), true);
});

test("theme definitions drop off-contract color references and cross-bucket cycles", () => {
  const dangling = validateThemeDefinition({
    schemaVersion: 1, id: "dangling", name: "Dangling",
    tokens: { light: { primary: "var(--radius)", background: "#ffffff" }, dark: {}, shared: {} },
  });
  assert.ok(dangling.value);
  assert.equal(dangling.value.tokens.light.primary, undefined);
  assert.equal(dangling.value.tokens.light.background, "#ffffff");
  assert.ok(dangling.issues.some((i) => i.includes("invalid color reference")));
  const cross = validateThemeDefinition({
    schemaVersion: 1, id: "cross", name: "Cross",
    tokens: {
      light: { background: "#ffffff", secondary: "var(--primary)" },
      dark: {},
      shared: { primary: "var(--secondary)" },
    },
  });
  assert.ok(cross.value);
  assert.equal(cross.value.tokens.light.secondary, undefined);
  assert.equal(cross.value.tokens.shared.primary, undefined);
  assert.equal(cross.value.tokens.light.background, "#ffffff");
  assert.ok(cross.issues.some((i) => i.includes("circular token reference")));
});

test("stored-data tampering is sanitized, circular references dropped with an issue", () => {
  const tampered = validateThemeDefinition({
    schemaVersion: 1, id: "tampered", name: "Tampered",
    tokens: { light: { ring: "var(--focus)", background: "#ffffff", nope: "#000000" }, dark: {}, shared: {} },
  });
  assert.ok(tampered.value);
  assert.equal(tampered.value.tokens.light.ring, undefined);
  assert.equal(tampered.value.tokens.light.background, "#ffffff");
  assert.ok(tampered.issues.some((i) => i.includes("circular")));
  const stored = parseStoredThemes(JSON.stringify([
    { schemaVersion: 1, id: "kept", name: "Kept", tokens: { light: { primary: "#123456" }, dark: {}, shared: {} } },
    { schemaVersion: 1, id: "bad/../../x", name: "Bad", tokens: { light: { primary: "#123456" }, dark: {}, shared: {} } },
    "not-an-object",
  ]), 20);
  assert.deepEqual(stored.map((t) => t.id), ["kept"]);
});
