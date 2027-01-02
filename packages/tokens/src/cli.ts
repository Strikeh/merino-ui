#!/usr/bin/env node
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import { contrastReport, sweep } from "./contrast.js";
import { generateTailwindCss, generateTokensCss } from "./css.js";
import { glassReport, glassSweep } from "./glass-contrast.js";
import { buildThemeCss, themeJsonSchema } from "./theme.js";

const usage = `merino-ui-tokens <command>

  build --out <dir> [--check]       write merino-ui.css and merino-ui-tailwind.css (or verify they are current)
  theme <theme.json> [-o out.css] [--strict]   turn a theme file into CSS; --strict fails on warnings
  schema --out <file> [--check]     write the theme file's JSON Schema (or verify it is current)
  contrast [--report file]          sweep every text/surface pair over every accent and both themes, solid and glass
`;

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function writeOrCheck(target: string, content: string, check: boolean): void {
  if (check) {
    let current: string | null = null;
    try {
      current = readFileSync(target, "utf8");
    } catch {
      /* a missing file counts as stale */
    }
    if (current !== content) fail(`${target} is out of date; regenerate it`);
    return;
  }
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function main(argv: string[]): void {
  const [command, ...rest] = argv;
  if (command === "build") {
    const { values } = parseArgs({
      args: rest,
      options: { out: { type: "string" }, check: { type: "boolean" } },
    });
    if (!values.out) fail("build needs --out <dir>");
    const files: Record<string, string> = {
      "merino-ui.css": generateTokensCss(),
      "merino-ui-tailwind.css": generateTailwindCss(),
    };
    for (const [name, content] of Object.entries(files)) {
      writeOrCheck(path.join(values.out, name), content, values.check ?? false);
    }
    return;
  }
  if (command === "theme") {
    const { values, positionals } = parseArgs({
      args: rest,
      allowPositionals: true,
      options: { o: { type: "string", short: "o" }, strict: { type: "boolean" } },
    });
    const file = positionals[0];
    if (!file) fail("theme needs a theme JSON file");
    let result;
    try {
      result = buildThemeCss(JSON.parse(readFileSync(file, "utf8")));
    } catch (error) {
      fail(`${file}: ${error instanceof Error ? error.message : String(error)}`);
    }
    for (const warning of result.warnings) process.stderr.write(`warning: ${warning}\n`);
    if (values.o) writeFileSync(values.o, result.css);
    else process.stdout.write(result.css);
    if (values.strict && result.warnings.length > 0) process.exit(1);
    return;
  }
  if (command === "schema") {
    const { values } = parseArgs({
      args: rest,
      options: { out: { type: "string" }, check: { type: "boolean" } },
    });
    if (!values.out) fail("schema needs --out <file>");
    writeOrCheck(values.out, themeJsonSchema(), values.check ?? false);
    return;
  }
  if (command === "contrast") {
    const { values } = parseArgs({ args: rest, options: { report: { type: "string" } } });
    const results = sweep();
    const glass = glassSweep();
    if (values.report) {
      mkdirSync(path.dirname(values.report), { recursive: true });
      writeFileSync(values.report, `${contrastReport(results)}\n${glassReport(glass)}`);
    }
    const failures = results.filter((r) => !r.pass);
    process.stdout.write(
      `${results.length} pairs checked, ${failures.length} below their minimum\n`,
    );
    for (const f of failures.slice(0, 20)) {
      process.stdout.write(
        `  ${f.theme} ${f.accent.kind} hue ${f.accent.hue ?? "neutral"}: ${f.pair.fg} on ${f.pair.bg} ${f.ratio.toFixed(2)}:1 (needs ${f.pair.min}:1)\n`,
      );
    }
    const hazy = glass.filter((r) => !r.pass);
    process.stdout.write(
      `${glass.length} glass pairs checked over every picture colour, ${hazy.length} below their minimum\n`,
    );
    for (const f of hazy.slice(0, 20)) {
      process.stdout.write(
        `  ${f.strength} ${f.theme} ${f.accent.kind} hue ${f.accent.hue ?? "neutral"}: ${f.pair.fg} on ${f.pair.bg} ${f.ratio.toFixed(2)}:1 (needs ${f.pair.min}:1)\n`,
      );
    }
    if (failures.length + hazy.length > 0) process.exit(1);
    return;
  }
  process.stdout.write(usage);
  process.exit(command === undefined || command === "help" ? 0 : 1);
}

main(process.argv.slice(2));
