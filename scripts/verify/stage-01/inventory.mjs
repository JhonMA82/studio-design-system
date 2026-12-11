import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../../..");
const upstream = JSON.parse(readFileSync(path.join(root, "docs/audit/upstream.json"), "utf8"));

export const projects = Object.fromEntries([
  ["studio-design-system", root],
  ...["next", "tanstack", "go", "rust"].map((stack) => {
    const name = "studio-admin-" + stack;
    return [name, path.resolve(process.env["STUDIO_" + stack.toUpperCase() + "_DIR"] ?? path.join(root, "..", name))];
  }),
]);

export function git(dir, ...args) {
  return execFileSync("git", ["-C", dir, ...args], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 }).trimEnd();
}

function analyze(name, dir, commit, owner) {
  const files = git(dir, "ls-tree", "-r", "--name-only", commit).split("\n");
  const component = /(?:^|\/)(?:components|_components|-components|studio-(?:patterns|theme-editor)|packages\/(?:patterns|theme-editor)\/src)\/.*\.(?:tsx?|css)$/;
  const route = /(?:^src\/app\/(?:.*\/)?(?:page|layout|route|not-found|error|loading)\.[jt]sx?$)|^src\/(?:routes\/.*\.(?:tsx?|rs)$|routeTree\.gen\.ts$)|^routes\/.*\.go$|^resources\/js\/pages\/.*\.tsx$|^(handlers|src\/http\/handlers)\/.*\.(go|rs)$/;
  const routes = files.filter((file) => route.test(file));
  const manifestPath = path.join(dir, "package-lock.json");
  const lock = JSON.parse(readFileSync(manifestPath, "utf8"));
  const dependencies = Object.keys({ ...lock.packages[""].dependencies, ...lock.packages[""].devDependencies }).sort();
  const licenses = files.filter((file) => /^licen[sc]e(?:\.md|\.txt)?$/i.test(file));
  return {
    commit,
    source: "https://github.com/" + owner + "/" + name + "/tree/" + commit,
    trackedFiles: files.length,
    routes,
    routeEntryFiles: routes.filter((file) => !component.test(file) && !file.includes("/-data/")),
    components: files.filter((file) => component.test(file)),
    dependencies: Object.fromEntries(dependencies.map((dep) => [dep, lock.packages["node_modules/" + dep].version])),
    licenses,
    workflows: files.filter((file) => file.startsWith(".github/workflows/")),
    skills: files.filter((file) => file.endsWith("/SKILL.md")),
  };
}

export function collectInventory(repositories, output) {
  const inventory = {};
  for (const [name, dir] of Object.entries(projects)) {
    inventory[name] = analyze(name, dir, repositories[name].commit, "JhonMA82");
  }
  const upstreamRoot = path.resolve(process.env.STUDIO_UPSTREAM_DIR ?? path.join(root, "../upstream"));
  const references = {};
  for (const [name, reference] of Object.entries(upstream.variants)) {
    const dir = path.join(upstreamRoot, name);
    const commit = git(dir, "rev-parse", "HEAD");
    if (commit !== reference.commit) throw new Error(name + " requires pinned commit " + reference.commit + ", found " + commit);
    references[name] = analyze(name, dir, commit, "arhamkhnz");
  }
  writeFileSync(output, JSON.stringify({ repositories: inventory, upstream: references }, null, 2) + "\n");
  return { inventory, references };
}
