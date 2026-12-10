
import { BOOT_SCRIPT_ID, buildBootScriptCode } from "../../packages/theme-engine/src/bootstrap/boot-script";

export interface InjectBootScriptOptions {
  nonce?: string;
  document?: Document;
}

export function injectBootScript(options: InjectBootScriptOptions = {}): HTMLScriptElement | null {
  const doc = options.document || (typeof document !== "undefined" ? document : null);
  if (!doc || !doc.head) return null;
  const existing = doc.getElementById(BOOT_SCRIPT_ID);
  if (existing) return existing as HTMLScriptElement;
  const script = doc.createElement("script");
  script.id = BOOT_SCRIPT_ID;
  if (options.nonce) script.setAttribute("nonce", options.nonce);
  script.textContent = buildBootScriptCode();
  doc.head.appendChild(script);
  return script;
}

export function bootStudioTheme(options: InjectBootScriptOptions = {}): HTMLScriptElement | null {
  return injectBootScript(options);
}
