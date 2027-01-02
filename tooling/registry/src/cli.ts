import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildRegistry, type Output } from "./build.js";
import { DEFAULT_BASE_URL } from "./config.js";
import { checkRegistry } from "./check.js";
import { runGuide } from "./guide-run.js";
import { readBaselines } from "./baselines.js";
import { checkContract } from "./contract.js";
import {
  installTestDefaults,
  readIdList,
  runInstallTest,
  type FixtureName,
} from "./install-test.js";
import { loadRegistry } from "./load.js";
import { manifestJsonSchema } from "./schema.js";
import { checkShipped, shippedProIds } from "./shipped.js";
import { readRegistryUrl, readVersion } from "./version.js";

function isHttpUrl(value: string): boolean {
  try {
    return ["https:", "http:"].includes(new URL(value).protocol);
  } catch {
    return false;
  }
}

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../..");
const registryDir = path.join(root, "registry");
const defaultOutDir = path.join(root, "dist", "registry");
const schemaPath = path.join(registryDir, "manifest.schema.json");

function readOutput(dir: string): Output | null {
  if (!existsSync(dir)) return null;
  const out: Output = new Map();
  const walk = (current: string): void => {
    for (const entry of readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.set(path.relative(dir, full).split(path.sep).join("/"), readFileSync(full, "utf8"));
    }
  };
  walk(dir);
  return out;
}

function writeOutput(dir: string, output: Output): void {
  rmSync(dir, { recursive: true, force: true });
  for (const [file, content] of output) {
    const target = path.join(dir, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

function workspacePackageNames(): Set<string> {
  const names = new Set<string>();
  const packagesDir = path.join(root, "packages");
  for (const entry of readdirSync(packagesDir, { withFileTypes: true })) {
    const file = path.join(packagesDir, entry.name, "package.json");
    if (entry.isDirectory() && existsSync(file)) {
      names.add((JSON.parse(readFileSync(file, "utf8")) as { name: string }).name);
    }
  }
  return names;
}

async function npmExists(name: string): Promise<boolean | "unreachable"> {
  try {
    const response = await fetch(`https://registry.npmjs.org/${name.replace("/", "%2F")}`, {
      method: "HEAD",
    });
    if (response.status === 404) return false;
    return response.ok ? true : "unreachable";
  } catch {
    return "unreachable";
  }
}

function fail(errors: string[]): never {
  for (const error of errors) console.error(`  - ${error}`);
  console.error(`\n${errors.length} problem${errors.length === 1 ? "" : "s"} found.`);
  process.exit(1);
}

const [command, ...flags] = process.argv.slice(2);

/** Value of `--name value` or `--name=value`, if given. */
function flagValue(name: string): string | undefined {
  const at = flags.findIndex((flag) => flag === name || flag.startsWith(`${name}=`));
  if (at === -1) return undefined;
  const flag = flags[at] as string;
  return flag.includes("=") ? flag.slice(name.length + 1) : flags[at + 1];
}
const baseUrl =
  flagValue("--base-url") ?? process.env["MERINO_REGISTRY_BASE_URL"] ?? DEFAULT_BASE_URL;
const outDir = path.resolve(flagValue("--out") ?? defaultOutDir);

if (command === "schema") {
  writeFileSync(schemaPath, `${JSON.stringify(manifestJsonSchema(), null, 2)}\n`);
  console.log("Wrote registry/manifest.schema.json");
} else if (command === "build") {
  const { items, errors } = loadRegistry(registryDir);
  if (errors.length > 0) fail(errors);
  const built = buildRegistry(items, { baseUrl, version: readVersion(root) });
  writeOutput(path.join(outDir, "public"), built.public);
  writeOutput(path.join(outDir, "private"), built.private);
  console.log(
    `Built ${[...built.public.keys()].filter((f) => f.startsWith("r/")).length} free and ${built.private.size - 1} pro items into ${path.relative(root, outDir) || "."}.`,
  );
} else if (command === "check") {
  const { items, errors: loadErrors } = loadRegistry(registryDir);
  if (loadErrors.length > 0) fail(loadErrors);
  const errors = await checkRegistry({
    items,
    disk: {
      public: readOutput(path.join(outDir, "public")),
      private: readOutput(path.join(outDir, "private")),
    },
    baseUrl,
    version: readVersion(root),
    workspacePackages: workspacePackageNames(),
    publicProIds: shippedProIds(readOutput(path.join(root, "build"))),
    schemaFile: existsSync(schemaPath) ? readFileSync(schemaPath, "utf8") : null,
    ...(flags.includes("--online") ? { npmExists } : {}),
  });
  const contractErrors = checkContract(items, { baselines: readBaselines(root) });
  if (errors.length + contractErrors.length > 0) fail([...errors, ...contractErrors]);
  console.log(`Registry check passed for ${items.length} item${items.length === 1 ? "" : "s"}.`);
} else if (command === "check-shipped") {
  const { items, errors } = loadRegistry(registryDir);
  if (errors.length > 0) fail(errors);
  const dir = path.resolve(root, flagValue("--dir") ?? "build");
  const shipped = readOutput(dir);
  if (shipped === null) fail([`${path.relative(root, dir)} does not exist`]);
  // The address the release chose is an independent input: without it the check could only agree
  // with whatever the shipped files say about themselves.
  const shippedUrl = flagValue("--base-url") ?? readRegistryUrl(root);
  if (typeof shippedUrl !== "string" || shippedUrl === "") {
    fail(["the registry URL of the release is missing: package.json needs merino-ui.registryUrl"]);
  }
  if (!isHttpUrl(shippedUrl)) fail(["the registry URL of the release is not a URL"]);
  const problems = checkShipped(items, shipped, {
    version: readVersion(root),
    baseUrl: shippedUrl,
  });
  if (problems.length > 0) fail(problems);
  console.log(`Shipped registry ${path.relative(root, dir)} matches its sources.`);
} else if (command === "guide-run") {
  const slug = process.argv[3] ?? "";
  const guideDir = path.join(root, "apps", "docs", "guides", slug);
  if (!slug || !existsSync(path.join(guideDir, "guide.json")))
    fail([`no guide steps in apps/docs/guides/${slug || "<slug>"}`]);
  const { items, errors: loadErrors } = loadRegistry(registryDir);
  if (loadErrors.length > 0) fail(loadErrors);
  const defaults = installTestDefaults(root);
  const problems = await runGuide({
    items,
    guideDir,
    shadcnBin: defaults.shadcnBin,
    workDir: path.join(defaults.workDir, "guides"),
    fixtures: readIdList(flagValue("--fixture")) as FixtureName[] | undefined,
  });
  if (problems.length > 0) fail(problems);
  console.log(`Guide run passed: ${slug}.`);
} else if (command === "install-test") {
  const { items, errors: loadErrors } = loadRegistry(registryDir);
  if (loadErrors.length > 0) fail(loadErrors);
  const fixtures = readIdList(flagValue("--fixture")) as FixtureName[] | undefined;
  const problems = await runInstallTest({
    items,
    ...installTestDefaults(root),
    only: readIdList(flagValue("--only")),
    fixtures,
  });
  if (problems.length > 0) fail(problems);
  console.log("Install test passed.");
} else {
  console.error(
    "Usage: cli.ts schema | build | check [--online] | check-shipped [--dir build] | install-test [--only a,b] [--fixture next,vite] | guide-run <slug> [--fixture next,vite]",
  );
  process.exit(2);
}
