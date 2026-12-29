import ts from "typescript";

export interface SourceAnalysis {
  /** Names the file exports, excluding `default` and `export *`. */
  exports: string[];
  /** Module specifiers the file imports or re-exports from, including dynamic import("..."). */
  imports: string[];
}

function scriptKind(file: string): ts.ScriptKind {
  if (file.endsWith(".tsx")) return ts.ScriptKind.TSX;
  if (file.endsWith(".ts")) return ts.ScriptKind.TS;
  if (file.endsWith(".jsx")) return ts.ScriptKind.JSX;
  return ts.ScriptKind.JS;
}

export const isCode = (file: string): boolean =>
  /\.(tsx?|jsx?)$/.test(file) && !file.endsWith(".d.ts");

function bindingNames(name: ts.BindingName): string[] {
  if (ts.isIdentifier(name)) return [name.text];
  return name.elements.flatMap((element) =>
    ts.isOmittedExpression(element) ? [] : bindingNames(element.name),
  );
}

export function analyseSource(file: string, content: string): SourceAnalysis {
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, scriptKind(file));
  const exports: string[] = [];
  const imports: string[] = [];

  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      imports.push(node.moduleSpecifier.text);
    } else if (ts.isExportDeclaration(node)) {
      if (node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier))
        imports.push(node.moduleSpecifier.text);
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const element of node.exportClause.elements) exports.push(element.name.text);
      }
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword &&
      node.arguments[0] &&
      ts.isStringLiteral(node.arguments[0])
    ) {
      imports.push(node.arguments[0].text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);

  for (const statement of source.statements) {
    const modifiers = ts.canHaveModifiers(statement) ? ts.getModifiers(statement) : undefined;
    const isExported = modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword) ?? false;
    const isDefault = modifiers?.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword) ?? false;
    if (!isExported || isDefault) continue;
    if (ts.isVariableStatement(statement)) {
      for (const declaration of statement.declarationList.declarations)
        exports.push(...bindingNames(declaration.name));
    } else if (
      (ts.isFunctionDeclaration(statement) ||
        ts.isClassDeclaration(statement) ||
        ts.isInterfaceDeclaration(statement) ||
        ts.isTypeAliasDeclaration(statement) ||
        ts.isEnumDeclaration(statement)) &&
      statement.name
    ) {
      exports.push(statement.name.text);
    }
  }
  return { exports, imports };
}

/** "@scope/pkg/deep" -> "@scope/pkg"; "pkg/deep" -> "pkg". */
export function packageNameOf(specifier: string): string {
  const parts = specifier.split("/");
  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : (parts[0] ?? specifier);
}

/**
 * Whether a file hands a function to something else: a function value in a JSX attribute, an object
 * property, an array or a variable. A callback passed straight to a call, such as `rows.map(...)`,
 * runs where it is written and does not count. Next.js App Router cannot send such a function from a
 * server file to a client component, so a file that does it needs a "use client" directive.
 */
export function passesFunctions(file: string, content: string): boolean {
  const source = ts.createSourceFile(file, content, ts.ScriptTarget.Latest, true, scriptKind(file));
  // A lowercase function declaration is a helper, not a component; naming it without calling it
  // hands it on as a value.
  const helpers = new Set<string>();
  for (const node of source.statements)
    if (ts.isFunctionDeclaration(node) && node.name && /^[a-z]/.test(node.name.text))
      helpers.add(node.name.text);
  let found = false;
  const visit = (node: ts.Node): void => {
    if (
      (ts.isArrowFunction(node) || ts.isFunctionExpression(node)) &&
      !ts.isCallExpression(node.parent) &&
      !ts.isNewExpression(node.parent)
    )
      found = true;
    if (
      ts.isIdentifier(node) &&
      helpers.has(node.text) &&
      !ts.isFunctionDeclaration(node.parent) &&
      !(ts.isCallExpression(node.parent) && node.parent.expression === node)
    )
      found = true;
    if (!found) ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}
