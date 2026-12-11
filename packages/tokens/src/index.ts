export {
  COLOR_TOKENS,
  DEFAULT_TOKENS_DARK,
  DEFAULT_TOKENS_LIGHT,
  FONT_TOKENS,
  NUMERIC_TOKENS,
  SHADOW_TOKENS,
  THEME_TOKEN_NAMES,
  type ThemeTokenMap,
  type ThemeTokenName,
} from "../../theme-engine/src/contracts/themes";

import {
  COLOR_TOKENS,
  FONT_TOKENS,
  SHADOW_TOKENS,
  THEME_TOKEN_NAMES,
  type ThemeTokenMap,
} from "../../theme-engine/src/contracts/themes";
import { validateTokenValue } from "../../theme-engine/src/validation/theme-definition";

export const TOKEN_SCHEMA_VERSION = 1;

export const TOKENS_BY_ROLE = {
  semantic: COLOR_TOKENS,
  primitive: [
    ...FONT_TOKENS, ...SHADOW_TOKENS, "radius", "text-scale", "leading", "tracking",
    "motion-duration", "motion-easing", "disabled-opacity",
    "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
  ],
  // These tokens are owned by the relevant app or component CSS and are not accepted in theme JSON.
  component: ["card-spacing"],
  layout: ["sidebar-width", "sidebar-width-icon", "header-height", "dashboard-header-height"],
} as const;

const themeTokens = new Set<string>(THEME_TOKEN_NAMES);
const singleReference = /^var\(--([a-z][a-z0-9-]*)\)$/;
const reference = /var\(\s*--([a-z][a-z0-9-]*)\s*\)/gi;
const numberChannel = /^(?:none|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|deg|grad|rad|turn)?)$/i;
const colorSpaces = new Set(["srgb", "srgb-linear", "display-p3", "a98-rgb", "prophoto-rgb", "rec2020", "xyz", "xyz-d50", "xyz-d65"]);
const fallbackReferences: Record<string, string> = {
  error: "var(--destructive)",
  focus: "var(--ring)",
  selected: "var(--accent)",
  pending: "var(--info)",
};

export function validateTokenOverrides(input: unknown): ThemeTokenMap {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new TypeError("Token overrides must be an object");
  }
  const sanitized: Record<string, string> = {};
  for (const [token, raw] of Object.entries(input)) {
    if (!themeTokens.has(token)) throw new TypeError("Unknown theme token: " + token);
    const value = validateTokenValue(token, raw);
    if (value === null) throw new TypeError("Invalid value for theme token: " + token);
    if (COLOR_TOKENS.includes(token)) {
      const target = singleReference.exec(value)?.[1];
      if (target && !COLOR_TOKENS.includes(target)) throw new TypeError("Invalid color reference: " + token + " → " + target);
      if (!target && !/^#[a-f\d]{3,8}$|^(transparent|currentcolor)$/i.test(value)) {
        const channels = value.slice(value.indexOf("(") + 1, -1).trim().split(/[\s,\/]+/);
        if (value.toLowerCase().startsWith("color(") && !colorSpaces.has(channels.shift()?.toLowerCase() ?? "")) {
          throw new TypeError("Unknown color space for theme token: " + token);
        }
        if (channels.length < 3 || channels.length > 4 || channels.some((channel) => !numberChannel.test(channel))) {
          throw new TypeError("Invalid color channels for theme token: " + token);
        }
      }
    }
    sanitized[token] = value;
  }

  const available = { ...fallbackReferences, ...sanitized };
  const visited = new Set<string>();
  const visiting = new Set<string>();
  function checkReferences(token: string): void {
    if (visited.has(token)) return;
    if (visiting.has(token)) throw new TypeError("Circular token reference: " + token);
    visiting.add(token);
    for (const match of available[token].matchAll(reference)) {
      if (Object.hasOwn(available, match[1])) checkReferences(match[1]);
    }
    visiting.delete(token);
    visited.add(token);
  }
  for (const token of Object.keys(sanitized)) checkReferences(token);

  return sanitized;
}
