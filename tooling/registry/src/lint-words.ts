import ts from "typescript";
import { isCode } from "./analyse.js";
import type { Item } from "./load.js";

/**
 * Every word an item writes itself, seen or only heard, is a prop with the English word as its
 * default (docs/contract.md, Words): a fixed one stays English in an app of another language.
 *
 * The check follows each string through the item's files to where it ends: with a person, in a slot
 * the app can fill, or somewhere nobody reads it, such as a class or a key name.
 */
type Fate = {
  end: "said" | "settable" | "unsaid" | "unknown";
  /** Taken out of a list, an object or a function, as states and options are too, not only words. */
  indirect?: boolean;
  slot?: Slot;
};

const SAID: Fate = { end: "said" };
const UNSAID: Fate = { end: "unsaid" };
const UNKNOWN: Fate = { end: "unknown" };
const indirect = (fate: Fate): Fate => ({ ...fate, indirect: true });

interface FixedWord {
  file: string;
  line: number;
  text: string;
  /** The text is a call that writes the words in English, not the words. */
  isCall?: boolean;
}

/** A prop of the item, and the place in its source that reads it. */
interface Slot {
  prop: string;
  at: ts.Node;
}

interface Rendered {
  file: string;
  line: number;
  component: string;
  /** The component that renders it. */
  owner?: string;
  /** Undefined when it spreads what the app gives, which may hold any. */
  attributes: ReadonlyMap<string, Attribute> | undefined;
}

interface Attribute {
  source: string;
  /** The prop of the owner that it reads its word from. */
  prop: string | undefined;
}

export interface ItemWords {
  fixed: FixedWord[];
  /** The components it writes, exported or not: two items can each have a `Row`. */
  components: Set<string>;
  /** Those another item can render. */
  exported: Set<string>;
  /** The props of each component that hold a word of its own. */
  settable: Map<string, Set<string>>;
  rendered: Rendered[];
}

/** Attributes, and props named like them, whose text a person sees or hears. */
const SAID_NAME =
  /^(?:aria-(?:label|description|roledescription|valuetext|placeholder)|alt|label|title|placeholder|description|caption|heading|legend|hint|note|text|summary|message|error|empty|\w+(?:Label|Title|Text|Message|Placeholder|Description|Heading|Legend|Hint))$/;
const UNSAID_NAME =
  /^(?:className|style|key|id|htmlFor|type|role|href|name|value|variant|shortcut|keys|enterKeyHint|data-.+|aria-keyshortcuts)$/;
/** Props that hold words. A default beside any other prop, such as `value ?? "None"`, is a fixed word. */
const SLOT_NAME =
  /(?:labels?|titles?|text|messages?|placeholder|words|copy|heading|caption|description|legend|note|hint|empty|children)$/i;

/** Calls that look something up with a string, and those that only a developer reads. */
const UNSAID_CALL =
  /^(?:includes|indexOf|has|add|get|test|matches|closest|startsWith|endsWith|querySelector\w*|(?:get|set|remove)Attribute|setProperty|getModifierState|(?:add|remove)EventListener|createContext|cn|\w*[wW]arn\w*|error|use(?:\w*Context|\w*Effect|Memo|Callback)|super|ariaKeyShortcuts)$/;
const SAYS_CALL = /^(?:say|announce|speak|tell|report|set[A-Z]\w*)$/;
const THROUGH_CALL = /^(?:map|flatMap|useMemo|useCallback)$/;
/** Methods whose answer still holds the word, where any other name after a dot is a property. */
const METHOD =
  /^(?:map|flatMap|forEach|filter|find(?:Last)?|at|get|values|slice|concat|(?:to)?[sS]orted?|(?:to)?[rR]eversed?|join|split|trim(?:Start|End)?|replace(?:All)?|to(?:Locale)?(?:Lower|Upper)Case|toString|pad(?:Start|End)|call|apply|bind)$/;

/** A unit after a value is a word too, "s" as much as "min". A CSS length is not, nor is a line of XML. */
const hasWord = (text: string): boolean =>
  (/\p{L}{2}/u.test(text) || /^\s+\p{Ll}$/u.test(text)) &&
  !/^\s*(?:px|rem)\s*$/.test(text) &&
  !/^\s*<|\/>/.test(text);
/** Starts as every label and sentence here does, with a capital and small letters; `ArrowUp` does not. */
const isSentence = (text: string): boolean =>
  /^[^\p{L}]*\p{Lu}[\p{Ll}\s]/u.test(text) && !/^\W*\p{Lu}\p{Ll}+\p{Lu}\w*\W*$/u.test(text);
/** Words with a space or a value beside them, such as "of" in `${place} of ${count}`; not a class or a state. */
const isPhrase = (text: string): boolean =>
  /\s/.test(text) && /^[\p{L}\s’'",.;:!?…–()]*$/u.test(text);

/** The text of a string or template, with a space where a template takes a value. */
function textOf(node: ts.Node): string | undefined {
  if (ts.isStringLiteralLike(node) || ts.isJsxText(node)) return node.text;
  if (ts.isTemplateExpression(node))
    return [node.head.text, ...node.templateSpans.map((span) => span.literal.text)].join(" ");
  return undefined;
}

const nameText = (name: ts.Node): string =>
  ts.isStringLiteralLike(name) ? name.text : name.getText();

function calleeName({ expression }: ts.CallExpression): string {
  return ts.isPropertyAccessExpression(expression) ? expression.name.text : expression.getText();
}

/**
 * A date or a list in a fixed English, given its locale: `new Intl.ListFormat("en")` writes "and", and
 * `toLocaleDateString("en-GB", { month: "short" })` writes "Dec". Figures alone are no words.
 */
function englishBy(locale: ts.Node): ts.Expression | undefined {
  const call = locale.parent;
  if (!ts.isStringLiteralLike(locale) || !/^en\b/.test(locale.text)) return undefined;
  if (!ts.isCallExpression(call) && !ts.isNewExpression(call)) return undefined;
  if (call.arguments?.[0] !== locale) return undefined;
  const { expression } = call;
  const name = ts.isPropertyAccessExpression(expression) ? expression.name.text : "";
  if (/^(?:ListFormat|RelativeTimeFormat|DisplayNames)$/.test(name)) return call;
  const isWritten =
    /\b(?:weekday|era|dayPeriod):|\bmonth: "(?:short|long|narrow)"|\bdateStyle: "(?:medium|long|full)"/;
  return /^(?:DateTimeFormat|toLocale(?:Date)?String)$/.test(name) &&
    isWritten.test(call.arguments[1]?.getText() ?? "")
    ? call
    : undefined;
}

/** Where a word has been, and under which properties: the other word of an object may pass there too. */
type Seen = Map<ts.Node, Set<string>>;

type Fn = ts.FunctionDeclaration | ts.FunctionExpression | ts.ArrowFunction;
const isFn = (node: ts.Node): node is Fn =>
  ts.isFunctionDeclaration(node) || ts.isFunctionExpression(node) || ts.isArrowFunction(node);

const isTypeOnly = (node: ts.Node): boolean =>
  ts.isTypeNode(node) ||
  ts.isInterfaceDeclaration(node) ||
  ts.isTypeAliasDeclaration(node) ||
  ts.isImportDeclaration(node) ||
  ts.isExportDeclaration(node);

/** The names a file gives out, declared with `export` or listed in `export { … }`. */
const exportsOf = (source: ts.SourceFile): string[] =>
  source.statements.flatMap((statement) => {
    if (ts.isExportDeclaration(statement))
      return statement.exportClause && ts.isNamedExports(statement.exportClause)
        ? statement.exportClause.elements.map((element) => element.name.text)
        : [];
    const isExported =
      ts.canHaveModifiers(statement) &&
      ts.getModifiers(statement)?.some(({ kind }) => kind === ts.SyntaxKind.ExportKeyword);
    if (!isExported) return [];
    if (ts.isVariableStatement(statement))
      return statement.declarationList.declarations.map(({ name }) => name.getText());
    return ts.isFunctionDeclaration(statement) && statement.name ? [statement.name.text] : [];
  });

const keepsValue = (node: ts.Node): boolean =>
  ts.isParenthesizedExpression(node) ||
  ts.isAsExpression(node) ||
  ts.isSatisfiesExpression(node) ||
  ts.isNonNullExpression(node) ||
  ts.isAwaitExpression(node) ||
  ts.isTemplateSpan(node) ||
  ts.isTemplateExpression(node);

const COMPARES = new Set([
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
  ts.SyntaxKind.InKeyword,
]);

export function readWords(item: Item): ItemWords {
  // "Radio label / description" documents both names.
  const documented = new Set(
    item.manifest.props.flatMap((prop) => prop.name.match(/[\w-]+/g) ?? []),
  );
  const fields = new Set([
    ...documented,
    ...item.manifest.props.flatMap(({ type, notes }) => `${type} ${notes}`.match(/\w+/g) ?? []),
  ]);
  const unread = new Set([
    ...(item.manifest.artwork?.files ?? []),
    ...(item.manifest.sampleData ?? []),
  ]);
  const sources = item.files
    .filter((file) => isCode(file.path) && !unread.has(file.path))
    .map((file) => ts.createSourceFile(file.path, file.content, ts.ScriptTarget.Latest, true));

  const fixed: FixedWord[] = [];
  const settable = new Map<string, Set<string>>();
  const rendered: Rendered[] = [];
  const uses = new Map<string, ts.Identifier[]>();
  const declared = new Map<ts.Node, Set<string>>();
  const helpers = new Map<string, Fn>();
  /** The call a word went into a helper by: what the helper gives back goes on from there. */
  const entered = new Map<Fn, ts.CallExpression>();
  /** The properties the followed word lies under, the outermost last: `copy.title` leads on to one word. */
  let path: readonly string[] = [];

  const along = (next: readonly string[], go: () => Fate): Fate => {
    const before = path;
    path = next;
    const fate = go();
    path = before;
    return fate;
  };

  const lineOf = (node: ts.Node): number => {
    const source = node.getSourceFile();
    return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
  };

  const scopeAround = (node: ts.Node): ts.Node =>
    ts.findAncestor(
      node.parent,
      (at) => ts.isBlock(at) || ts.isSourceFile(at) || ts.isCaseBlock(at) || isFn(at),
    ) ?? node.getSourceFile();

  const collect = (node: ts.Node): void => {
    if (isTypeOnly(node)) return;
    if (
      (ts.isVariableDeclaration(node) ||
        ts.isBindingElement(node) ||
        ts.isParameter(node) ||
        ts.isFunctionDeclaration(node)) &&
      node.name &&
      ts.isIdentifier(node.name)
    ) {
      const scope = scopeAround(node);
      declared.set(scope, (declared.get(scope) ?? new Set()).add(node.name.text));
    }
    if (ts.isFunctionDeclaration(node) && node.name) helpers.set(node.name.text, node);
    if (ts.isVariableDeclaration(node) && node.initializer && isFn(node.initializer))
      helpers.set(node.name.getText(), node.initializer);
    if (ts.isIdentifier(node)) {
      const { parent } = node;
      const isName =
        ("name" in parent && parent.name === node && !ts.isShorthandPropertyAssignment(parent)) ||
        (ts.isBindingElement(parent) && parent.propertyName === node);
      if (!isName) uses.set(node.text, [...(uses.get(node.text) ?? []), node]);
    }
    ts.forEachChild(node, collect);
  };

  /** The scope that declares the name; undefined when another file does. */
  const scopeOf = (name: ts.Identifier): ts.Node | undefined =>
    ts.findAncestor(name, (at) => declared.get(at)?.has(name.text) ?? false);

  const propBehind = (name: ts.Identifier): string => {
    let behind = name.text;
    const visit = (node: ts.Node): void => {
      if (ts.isBindingElement(node) && node.propertyName && node.name.getText() === name.text)
        behind = nameText(node.propertyName);
      ts.forEachChild(node, visit);
    };
    const scope = scopeOf(name);
    if (scope && !ts.isSourceFile(scope)) visit(scope);
    return behind;
  };

  /**
   * The documented slot for words that an expression reads: `labels`, `given` for it,
   * `props["aria-label"]`, or `range.note` where the text on the prop `ranges` names `note`.
   */
  const slotIn = (
    expression: ts.Node,
    isSlot = (prop: string) => SLOT_NAME.test(prop),
  ): Slot | undefined => {
    let found: Slot | undefined;
    const visit = (node: ts.Node): void => {
      const prop = ts.isIdentifier(node)
        ? propBehind(node)
        : ts.isStringLiteralLike(node)
          ? node.text
          : undefined;
      const isField = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node;
      if (prop !== undefined && (isField ? fields : documented).has(prop) && isSlot(prop))
        found ??= { prop, at: expression };
      ts.forEachChild(node, visit);
    };
    visit(expression);
    return found;
  };

  /** Whether it came out of another prop: `labels` in `const { labels } = words`, where `words` is the prop. */
  const isInsideProp = (name: ts.Identifier): boolean => {
    let inside = false;
    const visit = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node) && ts.isObjectBindingPattern(node.name)) {
        const from = node.initializer;
        const takes = node.name.elements.some((element) => element.name.getText() === name.text);
        if (takes && from && ts.isIdentifier(from) && isPropName(from)) inside = true;
      }
      ts.forEachChild(node, visit);
    };
    const scope = scopeOf(name);
    if (scope && !ts.isSourceFile(scope)) visit(scope);
    return inside;
  };

  /** Whether a component takes it by this name in `({ words })`; `props` itself and `...rest` hold all props. */
  const isPropName = (name: ts.Identifier): boolean => {
    const scope = scopeOf(name);
    return (
      scope !== undefined &&
      isFn(scope) &&
      scope.parameters.some(
        ({ name: taken }) =>
          ts.isObjectBindingPattern(taken) &&
          taken.elements.some(
            (element) => !element.dotDotDotToken && element.name.getText() === name.text,
          ),
      )
    );
  };

  /** The prop an attribute hands on: `labels` for one that is given `labels.close`. */
  const propIn = (given: ts.Node): string | undefined => {
    let found: string | undefined;
    const visit = (node: ts.Node): void => {
      const isField = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node;
      if (ts.isIdentifier(node) && !isField) {
        const prop = propBehind(node);
        if (documented.has(prop) && SLOT_NAME.test(prop) && !isInsideProp(node)) found ??= prop;
      }
      ts.forEachChild(node, visit);
    };
    visit(given);
    return found;
  };

  const fill = (slot: Slot): Fate => ({ end: "settable", slot });

  const componentAround = (at: ts.Node): string | undefined => {
    let outer: Fn | undefined;
    for (let fn = ts.findAncestor(at, isFn); fn; fn = ts.findAncestor(fn.parent, isFn)) outer = fn;
    const name = outer && ts.isFunctionDeclaration(outer) ? outer.name?.text : undefined;
    return name !== undefined && /^\p{Lu}/u.test(name) ? name : undefined;
  };

  /** Notes the word under the component that says it, so one that renders the component hands it on. */
  const record = ({ prop, at }: Slot): void => {
    const component = componentAround(at);
    if (component !== undefined && documented.has(prop))
      settable.set(component, (settable.get(component) ?? new Set()).add(prop));
  };

  const follow = (node: ts.Node, seen: Seen): Fate => {
    const under = path.join(".");
    if (seen.get(node)?.has(under)) return UNSAID;
    seen.set(node, (seen.get(node) ?? new Set()).add(under));
    const { parent } = node;
    const onward = (next: ts.Node): Fate => follow(next, seen);

    if (keepsValue(parent)) return onward(parent);
    if (ts.isArrayLiteralExpression(parent) || ts.isSpreadElement(parent))
      return indirect(onward(parent));
    if (ts.isJsxExpression(parent))
      return ts.isJsxAttribute(parent.parent) ? attribute(parent.parent) : child(parent);
    if (ts.isJsxAttribute(parent)) return attribute(parent);
    if (ts.isConditionalExpression(parent)) {
      if (parent.condition === node) return UNSAID;
      // `items.length > 0 ? items : DEFAULT_ITEMS`: the default of a prop given nothing.
      const other = parent.whenTrue === node ? parent.whenFalse : parent.whenTrue;
      const prop = ts.isIdentifier(other) ? propBehind(other) : undefined;
      const isAsked = (at: ts.Node): boolean =>
        (ts.isIdentifier(at) && at.text === other.getText()) ||
        (ts.forEachChild(at, isAsked) ?? false);
      return prop !== undefined && documented.has(prop) && isAsked(parent.condition)
        ? fill({ prop, at: parent })
        : onward(parent);
    }
    if (ts.isBinaryExpression(parent)) return operand(node, parent, seen);
    if (ts.isBindingElement(parent) || ts.isParameter(parent)) {
      if (parent.initializer !== node) return UNSAID;
      const prop = nameText((ts.isBindingElement(parent) && parent.propertyName) || parent.name);
      if (documented.has(prop)) return fill({ prop, at: parent });
      // `const { done = "Done" } = labels ?? {}`
      const from = ts.isBindingElement(parent) ? parent.parent.parent : undefined;
      const slot =
        from && ts.isVariableDeclaration(from) && from.initializer
          ? slotIn(from.initializer, () => true)
          : undefined;
      if (slot) return fill(slot);
      if (isAlwaysGiven(parent, prop)) return fill({ prop, at: parent });
      return bound(parent.name, seen);
    }
    if (ts.isVariableDeclaration(parent)) return bound(parent.name, seen);
    if (ts.isPropertyAssignment(parent))
      return parent.name === node ? UNSAID : property(parent, nameText(parent.name), seen);
    if (ts.isShorthandPropertyAssignment(parent)) return property(parent, parent.name.text, seen);
    if (ts.isSpreadAssignment(parent)) return property(parent, undefined, seen);
    if (ts.isPropertyAccessExpression(parent)) {
      const name = parent.name.text;
      if (path.at(-1) === name) return indirect(along(path.slice(0, -1), () => onward(parent)));
      const call = parent.parent;
      const isCall = ts.isCallExpression(call) && call.expression === parent;
      if (isCall && UNSAID_CALL.test(name)) return UNSAID;
      if (isCall && METHOD.test(name)) {
        const [each] = call.arguments;
        const taken = each && isFn(each) ? each.parameters[0] : undefined;
        // What the callback makes of the word goes on from its own return.
        return /^(?:map|flatMap|forEach)$/.test(name) && taken
          ? indirect(bound(taken.name, seen))
          : indirect(onward(call));
      }
      return path.length > 0 ? UNSAID : indirect(onward(isCall ? call : parent));
    }
    if (ts.isElementAccessExpression(parent)) {
      if (parent.expression !== node) return UNSAID;
      const key = parent.argumentExpression;
      if (ts.isStringLiteralLike(key) && path.length > 0 && path.at(-1) !== key.text) return UNSAID;
      return indirect(along(path.slice(0, -1), () => onward(parent)));
    }
    if (ts.isCallExpression(parent)) {
      if (parent.expression === node) return onward(parent);
      const callee = calleeName(parent);
      // A toast says each word of the object it is given; a Set has nothing to say.
      if (callee === "add" && ts.isObjectLiteralExpression(node)) return indirect(SAID);
      if (UNSAID_CALL.test(callee)) return UNSAID;
      const state = stateOf(parent);
      if (state) return named(state, seen);
      const helper = helpers.get(callee);
      const taken = helper?.parameters[parent.arguments.indexOf(node as ts.Expression)];
      if (helper && taken && !entered.has(helper)) {
        entered.set(helper, parent);
        const fate = indirect(bound(taken.name, seen));
        entered.delete(helper);
        return fate;
      }
      return SAYS_CALL.test(callee) ? indirect(SAID) : UNKNOWN;
    }
    if (ts.isNewExpression(parent)) {
      const made = parent.expression.getText();
      if (/Error$/.test(made)) return UNSAID;
      return /^(?:Map|Set)$/.test(made) ? indirect(onward(parent)) : UNKNOWN;
    }
    if (ts.isReturnStatement(parent)) {
      const fn = ts.findAncestor(parent, isFn);
      return fn ? result(fn, seen) : UNKNOWN;
    }
    if (ts.isArrowFunction(parent)) return result(parent, seen);
    if (
      ts.isThrowStatement(parent) ||
      ts.isCaseClause(parent) ||
      ts.isPrefixUnaryExpression(parent) ||
      ts.isComputedPropertyName(parent) ||
      ts.isExpressionStatement(parent)
    )
      return UNSAID;
    return UNKNOWN;
  };

  /** The state a call gives a value: `const [text, setText] = useState("Copy")`, or `setText("Copied")`. */
  const stateOf = (call: ts.CallExpression): ts.Identifier | undefined => {
    let pair: ts.Node | undefined;
    if (calleeName(call) === "useState" && ts.isVariableDeclaration(call.parent))
      pair = call.parent.name;
    else if (ts.isIdentifier(call.expression)) {
      const setter = call.expression;
      const visit = (node: ts.Node): void => {
        if (ts.isArrayBindingPattern(node) && node.elements[1]?.getText() === setter.text)
          pair ??= node;
        ts.forEachChild(node, visit);
      };
      const scope = scopeOf(setter);
      if (scope && !ts.isSourceFile(scope)) visit(scope);
    }
    const state = pair && ts.isArrayBindingPattern(pair) ? pair.elements[0] : undefined;
    return state && ts.isBindingElement(state) && ts.isIdentifier(state.name)
      ? state.name
      : undefined;
  };

  /** Whether each call of a helper gives the argument, so that its default is never what a person reads. */
  const isAlwaysGiven = (
    at: ts.BindingElement | ts.ParameterDeclaration,
    name: string,
  ): boolean => {
    const parameter = ts.findAncestor(at, ts.isParameter);
    const fn = parameter?.parent;
    if (!parameter || !fn || !ts.isFunctionDeclaration(fn) || !fn.name) return false;
    if (/^\p{Lu}/u.test(fn.name.text)) return false;
    const place = fn.parameters.indexOf(parameter);
    const calls = (uses.get(fn.name.text) ?? []).map((use) => use.parent);
    return calls.every((call) => {
      if (!ts.isCallExpression(call)) return false;
      const given = call.arguments[place];
      if (!given || at === parameter) return given !== undefined;
      return (
        ts.isObjectLiteralExpression(given) &&
        given.properties.some((prop) => prop.name && nameText(prop.name) === name)
      );
    });
  };

  const child = (node: ts.Node): Fate => {
    let element = node.parent;
    if (ts.isJsxElement(element) && element.openingElement.tagName.getText() === "style")
      return UNSAID;
    // `empty ?? <p>No activity yet.</p>`: the app's own content takes the place of the whole element.
    while (ts.isJsxElement(element.parent) || ts.isJsxFragment(element.parent))
      element = element.parent;
    const fate = along([], () => follow(element, new Map()));
    return fate.end === "settable" ? fate : SAID;
  };

  /** Whether it is the `...props` of a component, so that it holds what the app gives and nothing else. */
  const isRest = (spread: ts.Node): boolean => {
    if (!ts.isIdentifier(spread)) return false;
    let rest = false;
    const visit = (node: ts.Node): void => {
      if (ts.isBindingElement(node) && node.dotDotDotToken && node.name.getText() === spread.text)
        rest = true;
      ts.forEachChild(node, visit);
    };
    const scope = scopeOf(spread);
    if (scope) visit(scope);
    return rest;
  };

  const attribute = (node: ts.JsxAttribute): Fate => {
    const name = node.name.getText();
    // What a context holds, another component says.
    if (name === "value" && /(?:Provider|Context)$/.test(node.parent.parent.tagName.getText()))
      return UNKNOWN;
    if (UNSAID_NAME.test(name)) return UNSAID;
    const { properties } = node.parent;
    // `aria-label="Calendar" {...props}`: the attribute a caller gives comes last.
    if (
      documented.has(name) &&
      SLOT_NAME.test(name) &&
      properties
        .slice(properties.indexOf(node) + 1)
        .some((later) => ts.isJsxSpreadAttribute(later) && isRest(later.expression))
    )
      return fill({ prop: name, at: node });
    return SAID_NAME.test(name) ? SAID : UNKNOWN;
  };

  const operand = (node: ts.Node, parent: ts.BinaryExpression, seen: Seen): Fate => {
    const operator = parent.operatorToken.kind;
    if (COMPARES.has(operator)) return UNSAID;
    if (operator === ts.SyntaxKind.EqualsToken) {
      if (parent.left === node) return UNSAID;
      if (ts.isIdentifier(parent.left)) return named(parent.left, seen);
      return ts.isPropertyAccessExpression(parent.left) &&
        /^(?:textContent|innerText|title|ariaLabel)$/.test(parent.left.name.text)
        ? SAID
        : UNKNOWN;
    }
    if (operator === ts.SyntaxKind.AmpersandAmpersandToken && parent.left === node) return UNSAID;
    if (
      parent.right === node &&
      (operator === ts.SyntaxKind.QuestionQuestionToken || operator === ts.SyntaxKind.BarBarToken)
    ) {
      const slot = slotIn(parent.left);
      if (slot) return fill(slot);
    }
    return follow(parent, seen);
  };

  /** A word in an object is settable where the app's own object, or its own attribute, comes after it. */
  const property = (
    node: ts.ObjectLiteralElementLike,
    name: string | undefined,
    seen: Seen,
  ): Fate => {
    if (name !== undefined && name !== "name" && UNSAID_NAME.test(name)) return UNSAID;
    const object = node.parent as ts.ObjectLiteralExpression;
    for (const later of object.properties.slice(object.properties.indexOf(node) + 1)) {
      const slot = ts.isSpreadAssignment(later) ? slotIn(later.expression) : undefined;
      if (slot) return fill(slot);
    }
    const call = object.parent;
    if (
      name !== undefined &&
      documented.has(name) &&
      ts.isCallExpression(call) &&
      calleeName(call) === "mergeProps" &&
      call.arguments.indexOf(object) < call.arguments.length - 1
    )
      return fill({ prop: name, at: node });
    // Six deep is past any object here, and ends an object that holds itself.
    return indirect(
      along(name === undefined ? path : [...path, name].slice(-6), () => follow(object, seen)),
    );
  };

  /** What a function gives back ends where its calls do. */
  const result = (fn: Fn, seen: Seen): Fate => {
    const call = entered.get(fn);
    if (call) return indirect(follow(call, seen));
    if (ts.isFunctionDeclaration(fn)) return fn.name ? indirect(named(fn.name, seen)) : UNKNOWN;
    const { parent } = fn;
    if (ts.isCallExpression(parent) && parent.expression !== fn)
      return THROUGH_CALL.test(calleeName(parent)) ? indirect(follow(parent, seen)) : UNKNOWN;
    return indirect(follow(fn, seen));
  };

  /** Said once is said. */
  const worst = (fates: Fate[]): Fate =>
    fates.find((fate) => fate.end === "said" && !fate.indirect) ??
    fates.find((fate) => fate.end === "said") ??
    fates.find((fate) => fate.end === "unknown") ??
    fates.find((fate) => fate.end === "settable") ??
    UNSAID;

  /** A value taken by a name, or taken apart: `{ title }` takes the word that lies under `title`. */
  const bound = (name: ts.BindingName, seen: Seen): Fate => {
    if (ts.isIdentifier(name)) return named(name, seen);
    const elements = [...name.elements].filter(ts.isBindingElement);
    if (ts.isArrayBindingPattern(name) || path.length === 0)
      return worst(elements.map((element) => bound(element.name, seen)));
    const taken = elements.find(
      (element) =>
        element.dotDotDotToken || nameText(element.propertyName ?? element.name) === path.at(-1),
    );
    if (!taken) return UNSAID;
    return along(taken.dotDotDotToken ? path : path.slice(0, -1), () => bound(taken.name, seen));
  };

  /** A named value ends where each of its uses does. */
  const named = (name: ts.Identifier, seen: Seen): Fate => {
    const scope = scopeOf(name);
    return worst(
      (uses.get(name.text) ?? [])
        .filter((use) => {
          const from = scopeOf(use);
          return use !== name && (from === scope || (!from && scope && ts.isSourceFile(scope)));
        })
        .map((use) => follow(use, seen)),
    );
  };

  /** What a spread adds, where the item writes it itself: `{...(container && { container })}`, or a constant. */
  const spreadIn = (node: ts.Expression): [string, Attribute][] | undefined => {
    if (ts.isParenthesizedExpression(node) || ts.isAsExpression(node))
      return spreadIn(node.expression);
    if (ts.isConditionalExpression(node)) return joined([node.whenTrue, node.whenFalse]);
    if (ts.isBinaryExpression(node)) return spreadIn(node.right);
    if (ts.isObjectLiteralExpression(node)) {
      const given = node.properties.map((prop) => {
        if (ts.isSpreadAssignment(prop)) return spreadIn(prop.expression);
        const value = ts.isPropertyAssignment(prop) ? prop.initializer : prop;
        return [[nameText(prop.name), attributeOf(value)] satisfies [string, Attribute]];
      });
      return given.includes(undefined) ? undefined : given.flatMap((one) => one ?? []);
    }
    if (node.kind === ts.SyntaxKind.NullKeyword || node.getText() === "undefined") return [];
    const written = ts.isIdentifier(node) ? initializerOf(node) : undefined;
    return written && ts.isObjectLiteralExpression(written) ? spreadIn(written) : undefined;
  };

  const joined = (nodes: ts.Expression[]): [string, Attribute][] | undefined => {
    const parts = nodes.map(spreadIn);
    return parts.includes(undefined) ? undefined : parts.flatMap((part) => part ?? []);
  };

  const initializerOf = (name: ts.Identifier): ts.Expression | undefined => {
    let found: ts.Expression | undefined;
    const visit = (node: ts.Node): void => {
      if (ts.isVariableDeclaration(node) && node.name.getText() === name.text)
        found ??= node.initializer;
      ts.forEachChild(node, visit);
    };
    const scope = scopeOf(name);
    if (scope) visit(scope);
    return found;
  };

  const attributeOf = (given: ts.Node | undefined): Attribute => ({
    source: given?.getText() ?? "",
    prop: given && propIn(given),
  });

  const attributesOf = (
    properties: ts.NodeArray<ts.JsxAttributeLike>,
  ): ReadonlyMap<string, Attribute> | undefined => {
    const given = properties.map((property): [string, Attribute][] | undefined =>
      ts.isJsxSpreadAttribute(property)
        ? spreadIn(property.expression)
        : [[property.name.getText(), attributeOf(property.initializer)]],
    );
    return given.includes(undefined) ? undefined : new Map(given.flatMap((one) => one ?? []));
  };

  const judge = (node: ts.Node): void => {
    if (isTypeOnly(node)) return;
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const { properties } = node.attributes;
      rendered.push({
        file: node.getSourceFile().fileName,
        line: lineOf(node),
        component: node.tagName.getText(),
        owner: componentAround(node),
        attributes: attributesOf(properties),
      });
    }
    const text = textOf(node);
    if (text !== undefined && hasWord(text)) {
      const fate = ts.isJsxText(node) ? child(node) : follow(node, new Map());
      const isFixed =
        (fate.end === "said" && (!fate.indirect || isSentence(text) || isPhrase(text))) ||
        (fate.end === "unknown" && isSentence(text));
      if (fate.slot && (isSentence(text) || isPhrase(text) || SLOT_NAME.test(fate.slot.prop)))
        record(fate.slot);
      if (isFixed)
        fixed.push({
          file: node.getSourceFile().fileName,
          line: lineOf(node),
          text: text.replace(/\s+/g, " ").trim(),
        });
    }
    const english = englishBy(node);
    if (english && /^(?:said|unknown)$/.test(follow(english, new Map()).end))
      fixed.push({
        file: node.getSourceFile().fileName,
        line: lineOf(node),
        text: english.getText().replace(/\s+/g, " "),
        isCall: true,
      });
    ts.forEachChild(node, judge);
  };

  for (const source of sources) collect(source);
  for (const source of sources) judge(source);
  const components = new Set([...helpers.keys()].filter((name) => /^\p{Lu}/u.test(name)));
  const exported = new Set(sources.flatMap(exportsOf).filter((name) => components.has(name)));
  return { fixed, components, exported, settable, rendered };
}

/**
 * Words a component says only beside another prop, so without it there is nothing to hand on, and
 * words it does not say with an attribute written this way.
 */
const SAID_ONLY: Record<string, { beside?: RegExp; without?: RegExp }> = {
  "ActivityFeed.loadMoreLabel": { beside: /^onLoadMore=/ },
  "Alert.dismissLabel": { beside: /^onDismiss=/ },
  "Banner.closeLabel": { without: /^closable=\{false\}$/ },
  "CodeBlock.copiedLabel": { without: /^copyable=\{false\}$/ },
  "CodeBlock.copyLabel": { without: /^copyable=\{false\}$/ },
  "CodeBlock.failedLabel": { without: /^copyable=\{false\}$/ },
  "CodeBlock.label": { without: /^fileName=/ },
  "DialogContent.closeLabel": { without: /^showClose=\{false\}$/ },
  "DrawerContent.closeLabel": { without: /^showClose=\{false\}$/ },
  "InlineEdit.saveFailedMessage": { beside: /^onSave=/ },
  // One series has no legend.
  "LineChart.legendLabel": { without: /^series=\{\[\{[^{]*\}\]\}$/ },
  // Only a stack has a total.
  "LineChart.totalLabel": { beside: /^stacked=/ },
  "ModelPicker.effortLabel": { beside: /^(?:e|defaultE)ffort=/ },
  "ModelPicker.effortLabels": { beside: /^(?:e|defaultE)ffort=/ },
  "PageHeader.breadcrumbLabels": { beside: /^breadcrumb=/ },
  "PageHeader.labels": { beside: /^(?:filters|filterOptions|search|onAddFilter|onClearFilters)=/ },
  // Shown until there is a value.
  "Select.placeholder": { without: /^(?:value|defaultValue)=(?!.*\bnull\b)/s },
  "StatItem.labels": { beside: /^(?:change|definition)=/ },
  "TabsList.moreLabel": { beside: /^more=/ },
  "Tag.removeLabel": { beside: /^onRemove=/ },
};

export function checkWords(items: Item[]): string[] {
  const read = items.map((item) => ({ id: item.manifest.id, ...readWords(item) }));
  const shared = new Map(
    read.flatMap((item) => [...item.settable].filter(([name]) => item.exported.has(name))),
  );
  const wordsOf = (item: ItemWords, component: string): ReadonlySet<string> =>
    (item.components.has(component) ? item.settable : shared).get(component) ?? new Set();

  // A component that hands an inner one's word on from its own prop is as good as saying it.
  for (let grew = true; grew;) {
    grew = false;
    for (const item of read)
      for (const { component, owner, attributes } of item.rendered)
        for (const prop of wordsOf(item, component)) {
          const from = attributes?.get(prop)?.prop;
          if (owner === undefined || from === undefined) continue;
          const words = item.settable.get(owner) ?? new Set();
          if (words.has(from)) continue;
          item.settable.set(owner, words.add(from));
          if (item.exported.has(owner)) shared.set(owner, words);
          grew = true;
        }
  }

  const isLeftOut = ({ component, attributes }: Rendered, prop: string): boolean => {
    if (!attributes || attributes.has(prop)) return false;
    const { beside, without } = SAID_ONLY[`${component}.${prop}`] ?? {};
    const written = [...attributes].map(([name, { source }]) => `${name}=${source}`);
    if (beside && !written.some((attribute) => beside.test(attribute))) return false;
    return !written.some((attribute) => without?.test(attribute));
  };

  return read.flatMap((item) => [
    ...item.fixed.map(({ file, line, text, isCall }) =>
      isCall
        ? `${item.id}/${file}:${line}: ${text} always writes English; take its locale from a prop`
        : `${item.id}/${file}:${line}: fixed word "${text}"; make it a prop with the English word as its default`,
    ),
    ...item.rendered.flatMap((use) =>
      [...wordsOf(item, use.component)]
        .filter((prop) => isLeftOut(use, prop))
        .map(
          (prop) =>
            `${item.id}/${use.file}:${use.line}: <${use.component}> says a word of its own; hand on its ${prop} from a prop`,
        ),
    ),
  ]);
}
