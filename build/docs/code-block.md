# Code block

> Code with a file name, line numbers, marked lines and a Copy button; colours come from your own highlighter.

Item `code-block`, kind component, category `data-display`, free (MIT).

## When to use

- A snippet, a config file or a command a person reads and copies.
- Pointing at particular lines of an excerpt with highlightLines.

## When not to use

- A word or name of code inside a sentence; use a code element.
- Code a person edits; use Code editor.

## Install

```sh
npx shadcn@latest add @merino-ui/code-block
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/code-block.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`, `copy-button`, `scroll-area`.

## Usage

```tsx
import { CodeBlock } from "@/components/merino-ui/code-block";

export function ConfigSnippet({ source }: { source: string }) {
  return <CodeBlock fileName="merino.config.ts" language="ts" code={source} highlightLines={[2]} />;
}
```

## Examples

### With your highlighter

Lines coloured by the caller, mapped to theme tokens; Copy still copies plain text.

```tsx
import type { ReactNode } from "react";
import { CodeBlock } from "@/components/merino-ui/code-block";

const code = `export function dueDate(sent: Date, days = 30) {
  const due = new Date(sent);
  due.setDate(due.getDate() + days);
  return due;
}`;

// Stands in for your highlighter's output: each line as tokens with a kind. Map the kinds to
// Merino tokens so the colours follow the theme and the accent.
type Token = [kind: "keyword" | "name" | "number" | "plain", text: string];

const tokenClass: Record<Token[0], string> = {
  keyword: "text-accent-text",
  name: "text-info-text",
  number: "text-warning-text",
  plain: "",
};

const tokens: Token[][] = [
  [
    ["keyword", "export function "],
    ["name", "dueDate"],
    ["plain", "(sent: Date, days = "],
    ["number", "30"],
    ["plain", ") {"],
  ],
  [
    ["keyword", "  const "],
    ["plain", "due = "],
    ["keyword", "new "],
    ["name", "Date"],
    ["plain", "(sent);"],
  ],
  [
    ["plain", "  due."],
    ["name", "setDate"],
    ["plain", "(due."],
    ["name", "getDate"],
    ["plain", "() + days);"],
  ],
  [
    ["keyword", "  return "],
    ["plain", "due;"],
  ],
  [["plain", "}"]],
];

const lines: ReactNode[] = tokens.map((line, row) => (
  <span key={row}>
    {line.map(([kind, text], index) => (
      <span key={index} className={tokenClass[kind]}>
        {text}
      </span>
    ))}
  </span>
));

export function Example() {
  return <CodeBlock fileName="due-date.ts" language="ts" code={code} lines={lines} />;
}
```

### Excerpt

Numbered from line 41, with two lines marked.

```tsx
import { CodeBlock } from "@/components/merino-ui/code-block";

const excerpt = `  if (invoice.status === "paid") return;
  const days = daysBetween(invoice.due, today);
  if (days > 14) await sendReminder(invoice);`;

export function Example() {
  return (
    <CodeBlock
      fileName="reminders.ts"
      language="ts"
      code={excerpt}
      startLine={41}
      highlightLines={[42, 43]}
    />
  );
}
```

### A diff

Removed and added lines coloured through lines, with their signs kept.

```tsx
import { CodeBlock } from "@/components/merino-ui/code-block";

const changes = [
  " export const invoiceDefaults = {",
  '-  currency: "USD",',
  "-  dueInDays: 14,",
  '+  currency: "EUR",',
  "+  dueInDays: 30,",
  "   reminders: true,",
  " };",
];

// The plus and minus signs carry the change; colour only repeats it.
const colour: Record<string, string> = { "+": "text-success-text", "-": "text-danger-text" };

export function Example() {
  return (
    <CodeBlock
      fileName="invoice-defaults.ts"
      code={changes.join("\n")}
      lines={changes.map((line, index) => (
        <span key={index} className={colour[line.charAt(0)]}>
          {line}
        </span>
      ))}
      lineNumbers={false}
      copyable={false}
    />
  );
}
```

### A command per package manager

Tabs switch between install commands, each with its own Copy button.

Also needs `tabs`: `npx shadcn@latest add @merino-ui/tabs`.

```tsx
import { Tabs, TabsList, TabsPanel, TabsTab } from "@/components/merino-ui/tabs";
import { CodeBlock } from "@/components/merino-ui/code-block";

const commands = {
  pnpm: "pnpm add @base-ui/react",
  npm: "npm install @base-ui/react",
  yarn: "yarn add @base-ui/react",
};

export function Example() {
  return (
    <Tabs defaultValue="pnpm" className="w-full max-w-md">
      <TabsList aria-label="Package manager">
        {Object.keys(commands).map((manager) => (
          <TabsTab key={manager} value={manager}>
            {manager}
          </TabsTab>
        ))}
      </TabsList>
      {Object.entries(commands).map(([manager, command]) => (
        <TabsPanel key={manager} value={manager}>
          <CodeBlock code={command} fileName="Terminal" lineNumbers={false} />
        </TabsPanel>
      ))}
    </Tabs>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `code` | `string` |  | Required. The plain code: what Copy copies, and what shows when lines is not given. |
| `lines` | `ReactNode[]` |  | The same code coloured by your highlighter, one node per line. |
| `fileName` | `string` |  | Shown in the header and used as the scrolling region's name. |
| `language` | `string` |  | Set as data-language for your highlighter's styles. |
| `lineNumbers` | `boolean` | `true` | Shows a number before each line; numbers are never copied or read out. |
| `startLine` | `number` | `1` | Number of the first line, for an excerpt. |
| `highlightLines` | `number[]` | `[]` | Line numbers to mark, counted as shown. |
| `copyable` | `boolean` | `true` | Shows the Copy button. |
| `copyLabel` | `string` | `"Copy"` | Label of the Copy button. |
| `copiedLabel` | `string` | `"Copied"` | Its label for the two seconds after a copy. |
| `failedLabel` | `string` | `"Could not copy"` | Its label when the clipboard refuses the write. |
| `label` | `string` | `"Code"` | Name of the scrolling region when there is no file name. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLDivElement>` |  | React 19 ref prop; points at the root element. |

## Keyboard

| Keys | Action |
| --- | --- |
| Tab | Moves to Copy, then into the code when it is wider than the block. |
| Enter, Space | Copies the code. |
| Arrow Left, Arrow Right | Scrolls wide code in the focused region natively. |

## Accessibility

- Copy is the copy button, so it says Copied or Could not copy in words and in a polite live region.
- Line numbers are hidden from assistive technology and cannot be selected, so copied text stays clean.
- A marked line has a tint and a bar at its start, never colour alone.
- Wide code scrolls in a named scroll area region instead of wrapping.

## Motion

Only the Copy button moves, with the icon-swap and text-swap recipes; reduced motion keeps their fades.

## Responsive

Fills its container; long lines scroll sideways and never wrap.

## Notes for AI

- Merino UI ships no highlighter. Run yours (for example at build time) and pass one node per line in lines, with colours from token classes such as text-accent-text.
- Always pass the plain code too; Copy copies it.
- Give each code block on a page a different fileName or label, so the scrolling regions have different names.

## Related

Links to read next; none of them is installed with this item.

- [Code editor](https://merino-ui.com/code-editor/markdown) (`code-editor`)
- [Copy button](https://merino-ui.com/copy-button/markdown) (`copy-button`)
- [Scroll area](https://merino-ui.com/scroll-area/markdown) (`scroll-area`)
