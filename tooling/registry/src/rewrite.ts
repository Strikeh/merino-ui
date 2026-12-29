import path from "node:path";
import ts from "typescript";
import { CORE_SPECIFIER, INSTALL_DIR } from "./config.js";
import { parseSiblingImport } from "./siblings.js";

/**
 * Replaces the workspace specifier of the shared code with a relative path, so an installed item
 * needs no tsconfig alias. `fromFile` and `coreDir` are install targets under the same root.
 */
export function rewriteCoreImports(
  fileName: string,
  content: string,
  fromFile: string,
  coreDir: string,
): string {
  const source = ts.createSourceFile(fileName, content, ts.ScriptTarget.Latest, true);
  const relative = path.posix.relative(path.posix.dirname(fromFile), coreDir);
  const replacement = relative.startsWith(".") ? relative : `./${relative}`;
  const ranges: { start: number; end: number; quote: string }[] = [];
  const visit = (node: ts.Node): void => {
    const specifier =
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier
        ? node.moduleSpecifier
        : undefined;
    if (specifier && ts.isStringLiteral(specifier) && specifier.text === CORE_SPECIFIER) {
      ranges.push({
        start: specifier.getStart(source),
        end: specifier.getEnd(),
        quote: content[specifier.getStart(source)] ?? '"',
      });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  let out = content;
  for (const { start, end, quote } of ranges.reverse()) {
    out = out.slice(0, start) + quote + replacement + quote + out.slice(end);
  }
  return out;
}

/**
 * Specifiers in an item's usage example that point at another installed file become the import a
 * project would write. `installed` maps a file stem to its path under the install folder.
 */
export function usageForDocs(content: string, installed: ReadonlyMap<string, string>): string {
  const withCore = content.replaceAll(`"${CORE_SPECIFIER}"`, `"@/${INSTALL_DIR}/core"`);
  const withStyles = withCore.replace(
    /(import\s+)(["'])\.\/([\w-]+\.css)\2/g,
    (match, lead: string, quote: string, name: string) => {
      const target = installed.get(name);
      return target ? `${lead}${quote}@/components/merino-ui/${target}${quote}` : match;
    },
  );
  return withStyles.replace(
    /(from\s+)(["'])(\.{1,2}\/(?:[\w-]+\/)*([\w-]+))\2/g,
    (match, from: string, quote: string, _spec: string, stem: string) => {
      const target = installed.get(stem);
      return target ? `${from}${quote}@/components/merino-ui/${target}${quote}` : match;
    },
  );
}

/**
 * Rewrites an import of another item's file (`../table/table` in the repository) to the relative
 * path between the two install targets. `resolve` maps a sibling import to the installed target of
 * the file it names plus the suffix the specifier spelled out; it returns undefined for any other
 * specifier, which stays as written.
 */
export function rewriteSiblingImports(
  fileName: string,
  content: string,
  fromFile: string,
  resolve: (specifier: string) => { target: string; suffix: string } | undefined,
): string {
  const source = ts.createSourceFile(fileName, content, ts.ScriptTarget.Latest, true);
  const ranges: { start: number; end: number; quote: string; text: string }[] = [];
  const visit = (node: ts.Node): void => {
    const specifier =
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier
        ? node.moduleSpecifier
        : undefined;
    if (
      specifier &&
      ts.isStringLiteral(specifier) &&
      parseSiblingImport(fileName, specifier.text)
    ) {
      const resolved = resolve(specifier.text);
      if (resolved) {
        const withoutSuffix = resolved.suffix
          ? resolved.target.slice(0, resolved.target.length - resolved.suffix.length)
          : resolved.target;
        const relative = path.posix.relative(path.posix.dirname(fromFile), withoutSuffix);
        ranges.push({
          start: specifier.getStart(source),
          end: specifier.getEnd(),
          quote: content[specifier.getStart(source)] ?? '"',
          text: relative.startsWith(".") ? relative : `./${relative}`,
        });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  let out = content;
  for (const { start, end, quote, text } of ranges.reverse()) {
    out = out.slice(0, start) + quote + text + quote + out.slice(end);
  }
  return out;
}
