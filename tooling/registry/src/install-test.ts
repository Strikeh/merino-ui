import { spawn } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createServer, type IncomingMessage, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { buildRegistry, type Output } from "./build.js";
import { REGISTRY_NAME } from "./config.js";
import type { Item } from "./load.js";

export type FixtureName = "next" | "vite";
type Mode = "namespaced" | "url" | "all" | "pro";

export interface InstallTestOptions {
  items: Item[];
  /** Folder for fixtures and per-case copies; recreated per case, kept between runs for speed. */
  workDir: string;
  /** Path of the shadcn executable that the repository pins. */
  shadcnBin: string;
  only?: string[] | undefined;
  /**
   * A server for the Pro items, given the private output built for the served address. Without it no
   * Pro case runs and `components.json` names no Pro registry. It lives with whoever owns the Pro
   * server, so this file needs nothing from it.
   */
  pro?: ((privateOutput: Output) => ProServer) | undefined;
  /** Run the Pro cases alone (the free cases are the slow part). */
  proOnly?: boolean | undefined;
  fixtures?: FixtureName[] | undefined;
}

export interface ProServer {
  /** Answers every request under `/r/pro/`. */
  handle(request: Request): Promise<Response>;
  /** Environment for one install's shadcn CLI: the variable the `components.json` header reads. */
  env(): Promise<Record<string, string>>;
  /** What is wrong with one installed Pro file, or null. */
  checkInstalled(id: string, content: string): string | null;
  /** Checks made over HTTP at the served address before any install; the problems found. */
  preflight(baseUrl: string): Promise<string[]>;
}

export interface Case {
  fixture: FixtureName;
  mode: Mode;
  /** Item ids installed together in this case. */
  ids: string[];
}

/** Environment variable the documented Pro registry entry reads the personal token from. */
export const PRO_TOKEN_ENV = "MERINO_PRO_TOKEN";

const jsonText = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

const tsconfigBase = {
  target: "ES2022",
  lib: ["ES2023", "DOM", "DOM.Iterable"],
  module: "ESNext",
  moduleResolution: "Bundler",
  jsx: "react-jsx",
  strict: true,
  noEmit: true,
  skipLibCheck: true,
  isolatedModules: true,
  verbatimModuleSyntax: true,
  resolveJsonModule: true,
  allowJs: true,
  incremental: false,
};

/** Alias that shadcn needs to find the components folder; installed items never use it. */
const componentsJson = (css: string, baseUrl: string, withPro: boolean) =>
  jsonText({
    $schema: "https://ui.shadcn.com/schema.json",
    style: "new-york",
    rsc: true,
    tsx: true,
    tailwind: { config: "", css, baseColor: "neutral", cssVariables: true },
    aliases: {
      components: "@/components",
      utils: "@/lib/utils",
      ui: "@/components/ui",
      lib: "@/lib",
      hooks: "@/hooks",
    },
    registries: {
      [`@${REGISTRY_NAME}`]: `${baseUrl}/r/{name}.json`,
      // The entry docs/registry.md documents: the token comes from the environment, never from this file.
      ...(withPro
        ? {
            [`@${REGISTRY_NAME}-pro`]: {
              url: `${baseUrl}/r/pro/{name}.json`,
              headers: { Authorization: `Bearer \${${PRO_TOKEN_ENV}}` },
            },
          }
        : {}),
    },
  });

/** A fresh app laid out as the framework's own starter lays it out. */
export function fixtureFiles(
  fixture: FixtureName,
  baseUrl: string,
  withPro: boolean,
): Record<string, string> {
  const reactDeps = { react: "^19.1.0", "react-dom": "^19.1.0" };
  const typeDeps = {
    "@types/node": "^22.0.0",
    "@types/react": "^19.1.0",
    "@types/react-dom": "^19.1.0",
    typescript: "^5.9.0",
    tailwindcss: "^4.1.0",
  };
  if (fixture === "vite") {
    return {
      "package.json": jsonText({
        name: "fixture-vite",
        private: true,
        type: "module",
        scripts: { build: "vite build", typecheck: "tsc --noEmit" },
        dependencies: reactDeps,
        devDependencies: {
          ...typeDeps,
          "@tailwindcss/vite": "^4.1.0",
          "@vitejs/plugin-react": "^5.0.0",
          vite: "^7.0.0",
        },
      }),
      "tsconfig.json": jsonText({
        compilerOptions: { ...tsconfigBase, baseUrl: ".", paths: { "@/*": ["./src/*"] } },
        include: ["src", "vite.config.ts"],
      }),
      "vite.config.ts": `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "node:path";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
});
`,
      "index.html": `<!doctype html>
<html lang="en"><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>
`,
      "src/index.css": `@import "tailwindcss";\n`,
      "src/main.tsx": `import { createRoot } from "react-dom/client";
import "./index.css";
import { installed } from "./smoke";

createRoot(document.getElementById("root")!).render(<p>{installed.length}</p>);
`,
      "src/smoke.ts": `export const installed: unknown[] = [];\n`,
      "components.json": componentsJson("src/index.css", baseUrl, withPro),
    };
  }
  return {
    "package.json": jsonText({
      name: "fixture-next",
      private: true,
      scripts: { build: "next build", typecheck: "tsc --noEmit" },
      dependencies: { ...reactDeps, next: "^16.0.0" },
      devDependencies: { ...typeDeps, "@tailwindcss/postcss": "^4.1.0" },
    }),
    "tsconfig.json": jsonText({
      compilerOptions: {
        ...tsconfigBase,
        baseUrl: ".",
        paths: { "@/*": ["./*"] },
        plugins: [{ name: "next" }],
        incremental: true,
      },
      include: ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
      exclude: ["node_modules"],
    }),
    "postcss.config.mjs": `export default { plugins: { "@tailwindcss/postcss": {} } };\n`,
    "app/layout.tsx": `import "./globals.css";
import type { ReactNode } from "react";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
`,
    "app/page.tsx": `import { installed } from "./smoke";

export default function Page() {
  return <p>{installed.length}</p>;
}
`,
    "app/smoke.ts": `export const installed: unknown[] = [];\n`,
    "app/globals.css": `@import "tailwindcss";\n`,
    "components.json": componentsJson("app/globals.css", baseUrl, withPro),
  };
}

export function writeTree(root: string, files: Record<string, string>): void {
  for (const [file, content] of Object.entries(files)) {
    const target = path.join(root, file);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, content);
  }
}

/** Async because the registry server lives in this process and must answer while the CLI runs. */
export function run(
  label: string,
  command: string,
  args: string[],
  cwd: string,
  log: string[],
  env: Record<string, string> = {},
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd,
      env: { ...process.env, CI: "1", NEXT_TELEMETRY_DISABLED: "1", FORCE_COLOR: "0", ...env },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.stderr.on("data", (chunk: Buffer) => (output += chunk.toString()));
    child.on("error", reject);
    child.on("close", (status) => {
      log.push(`$ ${label}\n${output}`);
      if (status === 0) resolve();
      else reject(new Error(`${label} exited with ${String(status)}\n${output.slice(-1500)}`));
    });
  });
}

/** Absolute URL form is only used for a one-item install; shadcn then resolves dependencies. */
const itemArg = (mode: Mode, id: string, baseUrl: string): string =>
  mode === "url"
    ? `${baseUrl}/r/${id}.json`
    : mode === "pro"
      ? `@${REGISTRY_NAME}-pro/${id}`
      : `@${REGISTRY_NAME}/${id}`;

/** Files of an item that run code, as the registry output names them. */
function codeTargets(files: { target: string }[]): string[] {
  return files.map((f) => f.target).filter((t) => /\.tsx?$/.test(t));
}

interface ItemJson {
  files: { target: string }[];
}

async function runCase(
  testCase: Case,
  options: InstallTestOptions,
  baseUrl: string,
  served: Map<string, string>,
  baseDir: string,
  pro: ProServer | undefined,
): Promise<string[]> {
  const { fixture, mode, ids } = testCase;
  const dir = path.join(
    options.workDir,
    "cases",
    `${fixture}-${mode}-${ids.length === 1 ? ids[0] : "all"}`,
  );
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const log: string[] = [];
  for (const entry of readdirSync(baseDir)) {
    if (entry === "node_modules" || entry === ".next") continue;
    cpSync(path.join(baseDir, entry), path.join(dir, entry), { recursive: true });
  }
  const prefix = fixture === "vite" ? "src/" : "";

  await run("pnpm install", "pnpm", ["install", "--prefer-offline"], dir, log);
  const addArgs = ids.map((id) => itemArg(mode === "all" ? "namespaced" : mode, id, baseUrl));
  await run(
    `shadcn add ${addArgs.join(" ")}`,
    options.shadcnBin,
    ["add", ...addArgs, "--yes", "--overwrite", "--cwd", dir],
    dir,
    log,
    await pro?.env(),
  );

  // Every file the registry says it installs must exist, in the one folder.
  const targets = new Set<string>();
  const required = new Set<string>();
  const queue = [...ids];
  while (queue.length > 0) {
    const id = queue.pop() as string;
    if (required.has(id)) continue;
    required.add(id);
    const item = options.items.find((i) => i.manifest.id === id);
    for (const dep of item?.manifest.registryDependencies ?? []) queue.push(dep);
  }
  for (const id of required) {
    const isPro = options.items.find((i) => i.manifest.id === id)?.manifest.tier === "pro";
    const json = JSON.parse(served.get(`r/${isPro ? "pro/" : ""}${id}.json`) ?? "{}") as ItemJson;
    for (const file of json.files) targets.add(file.target);
  }
  // A "~/" target is relative to the project root; shadcn does not move it under src/.
  const installedAt = (t: string): string =>
    t.startsWith("~/") ? path.join(dir, t.slice(2)) : path.join(dir, prefix + t);
  const missing = [...targets].filter((t) => !existsSync(installedAt(t)));
  if (missing.length > 0) throw new Error(`shadcn did not install: ${missing.join(", ")}`);
  if (mode === "pro" && pro) {
    // The shadcn CLI drops the comments at the top of every file; the server's own mark must still be there.
    for (const id of ids) {
      const json = JSON.parse(served.get(`r/pro/${id}.json`) ?? "{}") as ItemJson;
      for (const file of json.files) {
        const wrong = pro.checkInstalled(id, readFileSync(installedAt(file.target), "utf8"));
        if (wrong) throw new Error(`${file.target}: ${wrong}`);
      }
    }
  }
  const installedDir = path.join(dir, prefix, "components/merino-ui");
  const listed = !existsSync(installedDir)
    ? []
    : (function walk(current: string, base = ""): string[] {
        return readdirSync(current, { withFileTypes: true }).flatMap((e) =>
          e.isDirectory()
            ? walk(path.join(current, e.name), `${base}${e.name}/`)
            : [`${base}${e.name}`],
        );
      })(installedDir).sort();
  const expected = [...targets]
    .filter((t) => t.startsWith("components/merino-ui/"))
    .map((t) => t.replace("components/merino-ui/", ""))
    .sort();
  if (JSON.stringify(listed) !== JSON.stringify(expected)) {
    throw new Error(
      `components/merino-ui holds ${listed.join(", ")} but the registry lists ${expected.join(", ")}`,
    );
  }

  // A project follows the foundation's post-install note: import the two CSS files after Tailwind.
  const cssPath = path.join(dir, fixture === "vite" ? "src/index.css" : "app/globals.css");
  const cssRel = fixture === "vite" ? "./components/merino-ui" : "../components/merino-ui";
  // A motion recipe is a stylesheet the project imports; each one is imported here so the build has to process it.
  const motionCss = [...targets].filter((t) =>
    /^components\/merino-ui\/motion\/[^/]+\.css$/.test(t),
  );
  // The all-items install must carry every everyday recipe's sheet; the check names them itself, so a sheet
  // left out of the emitted targets cannot also leave itself out of this check.
  if (mode === "all")
    for (const id of EVERYDAY_MOTION)
      if (!motionCss.includes(`components/merino-ui/motion/${id}.css`))
        throw new Error(`the all-items install holds no stylesheet for the ${id} recipe`);
  if (targets.has("components/merino-ui/merino-ui.css")) {
    writeFileSync(
      cssPath,
      `@import "tailwindcss";\n@import "${cssRel}/merino-ui.css";\n@import "${cssRel}/merino-ui-tailwind.css";\n` +
        motionCss
          .map((t) => `@import "${cssRel}/${t.replace("components/merino-ui/", "")}";\n`)
          .join(""),
    );
  }
  const code = codeTargets([...targets].map((target) => ({ target })));
  const imports = code.map(
    (t, i) =>
      `import * as m${i} from "${fixture === "vite" ? "./" : "../"}${t.replace(/\.tsx?$/, "")}";`,
  );
  const smokePath = path.join(dir, fixture === "vite" ? "src/smoke.ts" : "app/smoke.ts");
  writeFileSync(
    smokePath,
    `${imports.join("\n")}\nexport const installed: unknown[] = [${imports.map((_, i) => `m${i}`).join(", ")}];\n`,
  );

  await run("tsc --noEmit", "pnpm", ["exec", "tsc", "--noEmit"], dir, log);
  await run("build", "pnpm", ["run", "build"], dir, log);
  const built = builtStyles(dir, fixture);
  // The typeface arrives through an @import of a package inside an installed file; each bundler has to
  // follow it and ship the file, or the app silently draws a fallback.
  if (targets.has("components/merino-ui/merino-ui.css") && !shipsTypeface(dir, fixture, built))
    throw new Error(`the ${fixture} build output holds no Instrument Sans face with its font file`);
  for (const target of motionCss) {
    const missing = missingSheetRule(readFileSync(installedAt(target), "utf8"), built);
    if (missing) throw new Error(`${target}: the ${fixture} build output ${missing}`);
  }
  if (code.length > 0)
    await run("tsc --noEmit (after build)", "pnpm", ["exec", "tsc", "--noEmit"], dir, log);
  return log;
}

function shipsTypeface(dir: string, fixture: FixtureName, css: string): boolean {
  const root = path.join(dir, fixture === "vite" ? "dist" : ".next/static");
  const emitted = readdirSync(root, { recursive: true, encoding: "utf8" });
  return (
    /font-family:\s*["']?Instrument Sans Variable/.test(css) &&
    emitted.some((file) => /instrument-sans-latin-wght-normal[^/\\]*\.woff2$/.test(file))
  );
}

/** All stylesheet text a build wrote: the bundler's own output folder for the fixture. */
function builtStyles(dir: string, fixture: FixtureName): string {
  const root = path.join(dir, fixture === "vite" ? "dist" : ".next/static");
  const walk = (current: string): string[] =>
    !existsSync(current)
      ? []
      : readdirSync(current, { withFileTypes: true }).flatMap((entry) =>
          entry.isDirectory()
            ? walk(path.join(current, entry.name))
            : entry.name.endsWith(".css")
              ? [readFileSync(path.join(current, entry.name), "utf8")]
              : [],
        );
  return walk(root).join("\n");
}

/** The free everyday motion recipes the all-items install must carry; later Pro recipes are outside it. */
export const EVERYDAY_MOTION: readonly string[] = [
  "rise-in",
  "grow-from-trigger",
  "slide-from-edge",
  "fold-open",
  "list-enter-leave",
  "press",
  "check-draw",
  "error-nudge",
  "icon-swap",
  "busy-button",
  "number-tick",
  "text-swap",
  "skeleton-reveal",
  "sliding-indicator",
  "reorder-glide",
  "step-forward-back",
];

export function plan(options: InstallTestOptions): Case[] {
  const free = options.items.filter((i) => i.manifest.tier === "free").map((i) => i.manifest.id);
  const only = options.proOnly
    ? []
    : options.only?.length
      ? free.filter((id) => options.only?.includes(id))
      : free;
  const fixtures = options.fixtures ?? ["next", "vite"];
  const cases: Case[] = [];
  for (const fixture of fixtures) {
    for (const id of only) cases.push({ fixture, mode: "namespaced", ids: [id] });
  }
  if (fixtures.includes("vite")) {
    for (const id of only) cases.push({ fixture: "vite", mode: "url", ids: [id] });
  }
  if (options.pro) {
    const proItems = options.items.filter((i) => i.manifest.tier === "pro");
    const proIds = proItems.map((i) => i.manifest.id);
    for (const fixture of fixtures) {
      // A screen alone pulls its Pro dependencies through the namespace, which no all-items case shows.
      for (const item of proItems)
        if (item.manifest.kind === "screen")
          cases.push({ fixture, mode: "pro", ids: [item.manifest.id] });
      if (proIds.length > 0) cases.push({ fixture, mode: "pro", ids: proIds });
    }
  }
  // Every item at once proves the foundation and the shared code are installed a single time.
  if (!options.only?.length && !options.proOnly) {
    for (const fixture of fixtures) cases.push({ fixture, mode: "all", ids: free });
  }
  return cases;
}

const headersOf = (request: IncomingMessage): Headers => {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (typeof value === "string") headers.set(name, value);
  }
  return headers;
};

/** Serves the public output over HTTP so shadcn reads it exactly as it would from a host. */
export async function serve(
  render: (baseUrl: string) => Map<string, string>,
  pro: () => ProServer | undefined,
): Promise<{ baseUrl: string; files: Map<string, string>; server: Server }> {
  let files = new Map<string, string>();
  const server = createServer((request, response) => {
    const key = (request.url ?? "/").split("?")[0]?.replace(/^\//, "") ?? "";
    const proServer = pro();
    if (key.startsWith("r/pro/") && proServer) {
      // Pro goes through the Pro server with the caller's own headers, never from the public map.
      void proServer
        .handle(
          new Request(`http://${request.headers.host ?? "127.0.0.1"}/${key}`, {
            method: request.method ?? "GET",
            headers: headersOf(request),
          }),
        )
        .then(async (answer) => {
          response.statusCode = answer.status;
          answer.headers.forEach((value, name) => response.setHeader(name, value));
          response.end(Buffer.from(await answer.arrayBuffer()));
        });
      return;
    }
    const body = files.get(key);
    response.statusCode = body === undefined ? 404 : 200;
    response.setHeader("content-type", key.endsWith(".json") ? "application/json" : "text/plain");
    response.end(body ?? "not found");
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  files = render(baseUrl);
  return { baseUrl, files, server };
}

/**
 * What the built styles lack to show that a motion sheet went through the bundler, or null. The proof
 * is the recipe's own hook selector and keyframes. A sheet may have either one alone: some recipes
 * hang on a component's slots and have only keyframes of their own.
 */
export function missingSheetRule(source: string, built: string): string | null {
  const hook = /\[data-merino-[\w-]+/.exec(source)?.[0];
  const name = /@keyframes\s+([\w-]+)/.exec(source)?.[1];
  const keyframes = name && `@keyframes ${name}`;
  if (!hook && !keyframes) return "cannot be checked: the sheet has no hook and no keyframes";
  const lost = [hook, keyframes].find((rule) => rule && !built.includes(rule));
  return lost ? `holds no rule for ${lost}` : null;
}

/** Returns the problems found; empty means every case installed, typechecked and built. */
export async function runInstallTest(options: InstallTestOptions): Promise<string[]> {
  let built: ReturnType<typeof buildRegistry> | undefined;
  let pro: ProServer | undefined;
  const { baseUrl, files, server } = await serve(
    (url) => {
      built = buildRegistry(options.items, { baseUrl: url });
      pro = options.pro?.(built.private);
      return built.public;
    },
    () => pro,
  );
  const problems: string[] = [];
  const served = new Map(files);
  for (const [file, text] of built?.private ?? []) {
    if (file.startsWith("r/")) served.set(`r/pro/${file.slice(2)}`, text);
  }
  try {
    if (pro) problems.push(...(await pro.preflight(baseUrl)));
    const cases = plan(options);
    const fixtures = [...new Set(cases.map((c) => c.fixture))];
    for (const fixture of fixtures) {
      const baseDir = path.join(options.workDir, "base", fixture);
      rmSync(baseDir, { recursive: true, force: true });
      writeTree(baseDir, fixtureFiles(fixture, baseUrl, pro !== undefined));
      const log: string[] = [];
      console.log(`fixture ${fixture}: installing dependencies`);
      await run("pnpm install", "pnpm", ["install", "--prefer-offline"], baseDir, log);
    }
    for (const testCase of cases) {
      const name = `${testCase.fixture} ${testCase.mode} ${testCase.ids.length === 1 ? testCase.ids[0] : "all items"}`;
      const started = Date.now();
      try {
        await runCase(
          testCase,
          options,
          baseUrl,
          served,
          path.join(options.workDir, "base", testCase.fixture),
          pro,
        );
        console.log(`ok   ${name} (${Math.round((Date.now() - started) / 1000)}s)`);
      } catch (error) {
        console.log(`FAIL ${name}\n${(error as Error).message}`);
        problems.push(`${name}: ${(error as Error).message.split("\n")[0] ?? ""}`);
      }
    }
  } finally {
    server.close();
  }
  return problems;
}

/** Outside the repository: inside it pnpm would treat a fixture as part of the workspace. */
export const installTestDefaults = (root: string) => ({
  workDir: process.env["MERINO_INSTALL_TEST_DIR"] ?? path.join(tmpdir(), "merino-ui-install-test"),
  shadcnBin: path.join(root, "tooling", "registry", "node_modules", ".bin", "shadcn"),
});

export function readIdList(value: string | undefined): string[] | undefined {
  return value ? value.split(",").filter(Boolean) : undefined;
}
