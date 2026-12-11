import { buildBootScriptCode } from "@/studio-theme-engine/bootstrap/boot-script";

// Pre-hydration boot script: registry values are build-time constants validated against allowlists in contracts/preferences.
export function ThemeBootScript() {
  const code = buildBootScriptCode();
  /* biome-ignore lint/security/noDangerouslySetInnerHtml: required for pre-hydration boot script */
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
