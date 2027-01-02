/*
 * Finds what to colour in code, one line at a time, so an editor can read only the lines that changed.
 * It reads for colour, not for correctness: it never fails and every character of a line comes back.
 * It runs anywhere, so a server can colour the lines of a Code block with it.
 */

export type CodeKind = "" | "keyword" | "name" | "string" | "number" | "comment" | "mark";

/** A stretch of one line and what it is. */
export type CodeToken = [kind: CodeKind, text: string];

/** The class that colours each kind. Plain text takes the colour around it. */
export const codeClass: Record<CodeKind, string> = {
  "": "",
  // A thin stroke, not a weight: a bolder face has other widths and the caret would drift off the text.
  keyword: "text-code-keyword [-webkit-text-stroke:0.35px_currentColor]",
  name: "text-code-name",
  string: "text-code-string",
  number: "text-code-number",
  comment: "text-fg-muted",
  mark: "text-fg-muted",
};

export type CodeLanguage =
  | "typescript"
  | "javascript"
  | "json"
  | "css"
  | "html"
  | "yaml"
  | "shell"
  | "python"
  | "sql"
  | "markdown"
  | "text";

const aliases: Record<string, CodeLanguage> = {
  ts: "typescript",
  tsx: "typescript",
  js: "javascript",
  jsx: "javascript",
  yml: "yaml",
  sh: "shell",
  bash: "shell",
  py: "python",
  md: "markdown",
};

interface Grammar {
  words?: Set<string>;
  /** What starts a comment that ends with the line. */
  line?: string;
  block?: [string, string];
  quotes?: string;
}

const words = (list: string) => new Set(list.split(" "));
const script: Grammar = {
  words: words(
    "abstract any as async await boolean break case catch class const continue declare default delete do else enum export extends false finally for from function get if implements import in instanceof interface is keyof let namespace never new null number object of private protected public readonly return satisfies set static string super switch this throw true try type typeof undefined unknown var void while yield",
  ),
  line: "//",
  block: ["/*", "*/"],
  quotes: `"'`,
};

const grammars: Record<CodeLanguage, Grammar> = {
  typescript: script,
  javascript: script,
  json: { words: words("true false null"), quotes: '"' },
  css: { block: ["/*", "*/"], quotes: `"'` },
  html: {},
  yaml: { words: words("true false null yes no on off"), line: "#", quotes: `"'` },
  shell: {
    words: words(
      "if then else elif fi for in do done while case esac function return export local cd exit set source",
    ),
    line: "#",
    quotes: `"'`,
  },
  python: {
    words: words(
      "and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return self try while with yield False None True",
    ),
    line: "#",
    quotes: `"'`,
  },
  sql: {
    words: words(
      "all alter and as asc between by case create cross default delete desc distinct drop else end exists from full group having in index inner insert into is join key left like limit not null offset on or order outer primary references returning right select set table then union update values view when where with",
    ),
    line: "--",
    block: ["/*", "*/"],
    quotes: `'"`,
  },
  markdown: {},
  text: {},
};

/** The language `name` stands for: "ts" is TypeScript, and an unknown name is plain text. */
export function codeLanguage(name: string | undefined): CodeLanguage {
  const key = (name ?? "").toLowerCase();
  return aliases[key] ?? (Object.hasOwn(grammars, key) ? (key as CodeLanguage) : "text");
}

/** The comment a language starts a line with, where it has one. */
export const lineComment = (language: CodeLanguage) => grammars[language].line;

/** Reads `line`, which starts inside `state`, and says what the next line starts inside. */
export function readLine(
  line: string,
  state: string,
  language: CodeLanguage,
): [CodeToken[], string] {
  const out: CodeToken[] = [];
  let i = 0;
  let match: RegExpExecArray | null = null;
  const at = (pattern: RegExp) => {
    pattern.lastIndex = i;
    return (match = pattern.exec(line));
  };
  const put = (kind: CodeKind, text: string) => {
    if (!text) return;
    const tail = out.at(-1);
    if (tail?.[0] === kind) tail[1] += text;
    else out.push([kind, text]);
    i += text.length;
  };
  /** Takes everything up to and past `end` as `kind`; false while `end` is on a later line. */
  const until = (end: string, kind: CodeKind, from = i) => {
    const found = line.indexOf(end, from);
    put(kind, line.slice(i, found < 0 ? line.length : found + end.length));
    return found >= 0;
  };

  if (language === "markdown") {
    const fence = /^\s*```/.test(line);
    if (fence || state) {
      put(fence ? "comment" : "string", line);
      return [out, fence === Boolean(state) ? "" : "`"];
    }
    if (/^#{1,6}\s/.test(line)) {
      put("keyword", line);
      return [out, ""];
    }
    if (at(/\s*(?:[-*+]|\d+\.|>)\s/y)) put("number", match![0]);
    while (i < line.length) {
      if (at(/`[^`]+`/y)) put("string", match![0]);
      else if (at(/\*\*[^*]+\*\*/y)) put("keyword", match![0]);
      else if (at(/\[[^\]]*\]\([^)]*\)/y)) put("name", match![0]);
      else put("", at(/[^`*[]+/y) ? match![0] : line.charAt(i));
    }
    return [out, ""];
  }

  if (language === "html") {
    while (i < line.length) {
      if (state === "!") {
        if (until("-->", "comment")) state = "";
      } else if (state === "<") {
        if (at(/\s+/y)) put("", match![0]);
        else if (at(/\/?>/y)) {
          put("mark", match![0]);
          state = "";
        } else if (at(/"[^"]*"?|'[^']*'?/y)) put("string", match![0]);
        else if (at(/[^\s"'=/>]+/y)) put("name", match![0]);
        else put("mark", line.charAt(i));
      } else if (line.startsWith("<!--", i)) {
        if (!until("-->", "comment", i + 4)) state = "!";
      } else if (at(/(<[/!]?)([\w:-]+)/y)) {
        const [, open, tag] = match as unknown as string[];
        put("mark", open!);
        put("keyword", tag!);
        state = "<";
      } else put("", at(/[^<]+/y) ? match![0] : line.charAt(i));
    }
    return [out, state];
  }

  const grammar = grammars[language];
  const isScript = grammar === script;
  // The last character that was not a space, which tells a regular expression from a division.
  let previous = "";
  while (i < line.length) {
    const start = i;
    const char = line.charAt(i);
    if (state === "*") {
      if (until(grammar.block![1], "comment")) state = "";
    } else if (state === "`") {
      if (at(/(?:[^`\\$]|\\.|\\$|\$(?!\{))+/y)) put("string", match![0]);
      else if (char === "`") {
        put("string", char);
        state = "";
      } else if (at(/\$\{([^}]*)(\}?)/y)) {
        const [, inside, close] = match as unknown as string[];
        put("mark", "${");
        for (const [kind, text] of readLine(inside!, "", language)[0]) put(kind, text);
        put("mark", close!);
      }
    } else if (state) {
      if (until(state, "string")) state = "";
    } else if (grammar.block && line.startsWith(grammar.block[0], i)) {
      if (!until(grammar.block[1], "comment", i + 2)) state = "*";
    } else if (
      grammar.line &&
      line.startsWith(grammar.line, i) &&
      // In a shell and in YAML a # inside a word is part of the word.
      (grammar.line !== "#" || language === "python" || !i || /\s/.test(line.charAt(i - 1)))
    ) {
      put("comment", line.slice(i));
    } else if (at(/\s+/y)) {
      put("", match![0]);
      continue;
    } else if (isScript && char === "`") {
      put("string", char);
      state = "`";
    } else if (language === "python" && at(/"""|'''/y)) {
      const quote = match![0];
      if (!until(quote, "string", i + 3)) state = quote;
    } else if (
      grammar.quotes?.includes(char) &&
      // An apostrophe after a letter, as in "Don't" between two tags, opens nothing.
      !(
        isScript &&
        char === "'" &&
        /[A-Za-z]/.test(previous) &&
        /[A-Za-z]/.test(line.charAt(i - 1))
      )
    ) {
      let end = i + 1;
      while (end < line.length && line[end] !== char) end += line[end] === "\\" ? 2 : 1;
      const text = line.slice(i, end + 1);
      const key =
        (language === "json" || language === "yaml") && /^\s*:/.test(line.slice(i + text.length));
      put(key ? "name" : "string", text);
    } else if (
      isScript &&
      char === "/" &&
      (!previous || "(=,:[!&|?{};+-*>".includes(previous)) &&
      at(/\/(?![/*])(?:[^/\\[]|\\.|\[(?:[^\]\\]|\\.)*\])+\/[a-z]*/y)
    ) {
      put("string", match![0]);
    } else if (language === "shell" && at(/\$\{?\w+\}?/y)) put("name", match![0]);
    else if (language === "yaml" && at(/[\w.$/-]+(?=\s*:(?:\s|$))/y)) put("name", match![0]);
    else if (language === "css" && at(/#[\da-f]{3,8}\b|-?\.?\d[\d.]*(?:%|[a-z]+)?/iy))
      put("number", match![0]);
    else if (language === "css" && at(/@[\w-]+/y)) put("keyword", match![0]);
    else if (language === "css" && at(/--[\w-]+|[a-z-]+(?=\s*\(|\s*:[^:{]*(?:;|$))/iy))
      put("name", match![0]);
    else if (language === "css" && at(/[\w.&:-]+/y)) put("", match![0]);
    else if (isScript && at(/(<\/?)([A-Za-z][\w.-]*)?(?=[\s/>]|$)/y) && !/[\w)\]]/.test(previous)) {
      const [, open, tag] = match as unknown as string[];
      put("mark", open!);
      put("keyword", tag ?? "");
    } else if (at(/0x[\da-f_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?/iy)) put("number", match![0]);
    else if (at(/[A-Za-z_$\u0080-\uffff][\w$\u0080-\uffff]*/y)) {
      const word = match![0];
      const after = /\s*(?:<[\w, ]*>)?\(/y;
      after.lastIndex = i + word.length;
      const key = /\s*:/y;
      key.lastIndex = i + word.length;
      const reserved =
        grammar.words?.has(language === "sql" ? word.toLowerCase() : word) &&
        previous !== "." &&
        // `type: "a"` names a property; `default:` is the keyword of a switch.
        !(isScript && word !== "default" && key.test(line));
      const call = (isScript || language === "python" || language === "sql") && after.test(line);
      put(reserved ? "keyword" : call ? "name" : "", word);
    } else put("mark", char);
    previous = line.charAt(i - 1) || previous;
    // Nothing above may stand still, or the line would never end.
    if (i === start && !state) put("", char);
  }
  // Only what goes over lines is carried on.
  return [out, state];
}

/** Every line of `code`, coloured: one list of tokens per line. */
export function colorLines(source: string, language: string): CodeToken[][] {
  const id = codeLanguage(language);
  let state = "";
  return source.split("\n").map((line) => {
    const [tokens, next] = readLine(line, state, id);
    state = next;
    return tokens;
  });
}
