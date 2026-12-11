import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const scratch = mkdtempSync(path.join(root, ".test-dist-g02-"));
const entry = "tests/tokens/token-contract.test.ts";

try {
  writeFileSync(path.join(scratch, "package.json"), '{"type":"commonjs"}\n');
  execFileSync(process.execPath, [
    "node_modules/typescript/bin/tsc", "--ignoreDeprecations", "6.0",
    "--module", "commonjs", "--target", "es2022", "--moduleResolution", "node",
    "--esModuleInterop", "--strict", "--skipLibCheck", "--types", "node",
    "--outDir", scratch, entry,
  ], { cwd: root, stdio: "inherit" });
  execFileSync(process.execPath, ["--test", path.join(scratch, entry.replace(/\.ts$/, ".js"))], {
    cwd: root, stdio: "inherit",
  });
} finally {
  rmSync(scratch, { recursive: true, force: true });
}
