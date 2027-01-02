import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { buildRegistry } from "./build.js";
import { fixtureFiles, run, serve, writeTree, type FixtureName } from "./install-test.js";
import type { Item } from "./load.js";

/** `apps/docs/guides/<slug>/guide.json`: what the reader of a guide does, step by step. */
export interface GuideSteps {
  steps: {
    id: string;
    command?: string;
    files?: {
      /** File beside `guide.json` whose text the step shows. */
      source: string;
      /** Where the reader puts it; a missing app means the step does not apply there. */
      next?: string;
      vite?: string;
      /** The text is added to a file the app already has. */
      append?: boolean;
    }[];
  }[];
}

export interface GuideRunOptions {
  items: Item[];
  /** `apps/docs/guides/<slug>`. */
  guideDir: string;
  workDir: string;
  shadcnBin: string;
  fixtures?: FixtureName[] | undefined;
}

const ADD = /^npx shadcn@latest add ((?:@merino-ui\/[a-z0-9-]+ ?)+)$/;

/** The one command shape the runner knows: anything else would be shown to readers and never run. */
export function addedItems(command: string): string[] {
  const match = ADD.exec(command);
  if (!match) throw new Error(`the guide run cannot run this command: ${command}`);
  return (match[1] as string).trim().split(" ");
}

/** "Install Merino UI" on /docs/installation: the two stylesheets after Tailwind. */
function importFoundation(dir: string, fixture: FixtureName): void {
  const vite = fixture === "vite";
  if (!existsSync(path.join(dir, vite ? "src" : "", "components/merino-ui/merino-ui.css"))) return;
  const css = path.join(dir, vite ? "src/index.css" : "app/globals.css");
  const from = vite ? "./components/merino-ui" : "../components/merino-ui";
  writeFileSync(
    css,
    `@import "tailwindcss";\n@import "${from}/merino-ui.css";\n@import "${from}/merino-ui-tailwind.css";\n`,
  );
}

async function runIn(
  fixture: FixtureName,
  options: GuideRunOptions,
  guide: GuideSteps,
  baseUrl: string,
): Promise<void> {
  const dir = path.join(options.workDir, path.basename(options.guideDir), fixture);
  rmSync(dir, { recursive: true, force: true });
  writeTree(dir, fixtureFiles(fixture, baseUrl, false));
  const log: string[] = [];
  await run("pnpm install", "pnpm", ["install", "--prefer-offline"], dir, log);

  const written: string[] = [];
  for (const step of guide.steps) {
    console.log(`  ${fixture}: ${step.id}`);
    if (step.command) {
      const ids = addedItems(step.command);
      await run(
        step.command,
        options.shadcnBin,
        ["add", ...ids, "--yes", "--overwrite", "--cwd", dir],
        dir,
        log,
      );
      importFoundation(dir, fixture);
    }
    for (const file of step.files ?? []) {
      const target = file[fixture];
      if (!target) continue;
      const text = readFileSync(path.join(options.guideDir, file.source), "utf8");
      const full = path.join(dir, target);
      mkdirSync(path.dirname(full), { recursive: true });
      writeFileSync(full, file.append ? `${readFileSync(full, "utf8")}\n${text}` : text);
      written.push(target);
    }
  }

  // A file nothing imports would be left out of the build, so the app's page imports each module the
  // guide wrote. The root layout is already part of the Next.js build.
  const modules = written.filter((t) => /\.tsx?$/.test(t) && t !== "app/layout.tsx");
  const smoke = path.join(dir, fixture === "vite" ? "src/smoke.ts" : "app/smoke.ts");
  const names = modules.map((_, i) => `m${i}`);
  writeFileSync(
    smoke,
    `${modules
      .map((t, i) => {
        const from = path
          .relative(path.dirname(smoke), path.join(dir, t.replace(/\.tsx?$/, "")))
          .split(path.sep)
          .join("/");
        return `import * as m${i} from "${from.startsWith(".") ? from : `./${from}`}";`;
      })
      .join("\n")}\nexport const installed: unknown[] = [${names.join(", ")}];\n`,
  );
  await run("build", "pnpm", ["run", "build"], dir, log);
  await run("tsc --noEmit", "pnpm", ["exec", "tsc", "--noEmit"], dir, log);
}

/**
 * Runs a guide's steps in a new Next.js and a new Vite app against this checkout's registry, then
 * builds and type-checks each. Returns the problems found.
 */
export async function runGuide(options: GuideRunOptions): Promise<string[]> {
  const guide = JSON.parse(
    readFileSync(path.join(options.guideDir, "guide.json"), "utf8"),
  ) as GuideSteps;
  const { baseUrl, server } = await serve(
    (url) => buildRegistry(options.items, { baseUrl: url }).public,
    () => undefined,
  );
  const problems: string[] = [];
  try {
    for (const fixture of options.fixtures ?? ["next", "vite"]) {
      try {
        await runIn(fixture, options, guide, baseUrl);
        console.log(`ok   ${fixture}`);
      } catch (error) {
        console.log(`FAIL ${fixture}\n${(error as Error).message}`);
        problems.push(`${fixture}: ${(error as Error).message.split("\n")[0] ?? ""}`);
      }
    }
  } finally {
    server.close();
  }
  return problems;
}
