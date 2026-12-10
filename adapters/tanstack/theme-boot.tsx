
import { buildBootScriptCode } from "../../packages/theme-engine/src/bootstrap/boot-script";

export function ThemeBootScript() {
  const code = buildBootScriptCode();
  return <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />;
}
