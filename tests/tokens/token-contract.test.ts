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
