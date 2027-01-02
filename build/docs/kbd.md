# Kbd

> A key cap for a keyboard shortcut, alone or as a combination: Ctrl K on Windows and ⌘ K on a Mac, picked for the person reading.

Item `kbd`, kind component, category `data-display`, free (MIT).

## When to use

- Naming a key or shortcut in help text, a menu or an empty state.
- A list of the shortcuts a page supports.

## When not to use

- Inside a button; use the button's shortcut prop, which also sets aria-keyshortcuts.
- Code or commands a person types; use inline code or a code block.

## Install

```sh
npx shadcn@latest add @merino-ui/kbd
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/kbd.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. Also installed once, if missing: `merino-ui-foundation`, `merino-ui-core`. npm packages: `@base-ui/react`.

## Usage

```tsx
import { Kbd } from "@/components/merino-ui/kbd";

export function SearchHint() {
  return (
    <p>
      Open the command menu with <Kbd keys="Mod K" />
    </p>
  );
}
```

## Examples

### Shortcut list

Actions beside their combinations; Mod draws Ctrl, or ⌘ on a Mac.

```tsx
import { Kbd } from "@/components/merino-ui/kbd";

const shortcuts = [
  { action: "Open the command menu", keys: ["Mod", "K"] },
  { action: "New invoice", keys: ["N"] },
  { action: "Save draft", keys: ["Mod", "S"] },
  { action: "Show all shortcuts", keys: ["Shift", "?"] },
];

export function Example() {
  return (
    <dl className="grid max-w-sm grid-cols-[1fr_auto] gap-x-6 gap-y-3 text-ui-sm text-fg">
      {shortcuts.map((shortcut) => (
        <div key={shortcut.action} className="contents">
          <dt>{shortcut.action}</dt>
          <dd className="justify-self-end">
            <Kbd keys={shortcut.keys} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
```

### Mac and Windows side by side

A help page names both: platform draws the keys of one, whoever reads it.

```tsx
import { Kbd } from "@/components/merino-ui/kbd";

const shortcuts = [
  { action: "Find a file", keys: "Mod P" },
  { action: "Replace in all files", keys: "Mod Shift H" },
  { action: "Move a line up", keys: "Alt ↑" },
  { action: "Switch tab", keys: "Ctrl Tab" },
];

/** A help page is read on one computer and used on another, so it names the keys of both. */
export function Example() {
  return (
    <table className="w-full max-w-md text-ui-sm text-fg">
      <thead className="text-fg-muted">
        <tr>
          <th scope="col" className="pb-2 text-start font-medium">
            Action
          </th>
          <th scope="col" className="pb-2 text-start font-medium">
            Mac
          </th>
          <th scope="col" className="pb-2 text-start font-medium">
            Windows
          </th>
        </tr>
      </thead>
      <tbody>
        {shortcuts.map(({ action, keys }) => (
          <tr key={action} className="border-t border-hairline">
            <th scope="row" className="py-2 pe-3 text-start font-normal">
              {action}
            </th>
            <td className="py-2 pe-3">
              <Kbd platform="mac" keys={keys} />
            </td>
            <td className="py-2">
              <Kbd platform="windows" keys={keys} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Keys in a sentence

Single caps sit on the text line and take its size.

```tsx
import { Kbd } from "@/components/merino-ui/kbd";

export function Example() {
  return (
    <p className="max-w-md text-ui-base leading-ui-body text-fg-muted">
      Press <Kbd>/</Kbd> anywhere to search, or <Kbd>Esc</Kbd> to close a panel. Select several rows
      by holding <Kbd keys="Shift" /> while you click.
    </p>
  );
}
```

### Hint in a search field

The shortcut that reaches the field sits at its end.

Also needs `text-field`: `npx shadcn@latest add @merino-ui/text-field`.

```tsx
import { TextField } from "@/components/merino-ui/text-field";
import { Kbd } from "@/components/merino-ui/kbd";

export function Example() {
  return (
    <TextField
      label="Search invoices"
      type="search"
      placeholder="Client or number"
      // Shows the shortcut your app binds; Kbd binds no key itself.
      trailing={<Kbd keys="Mod K" />}
      className="max-w-xs"
    />
  );
}
```

### Keys pressed in turn

Single caps joined by then, for a sequence rather than a combination.

```tsx
import { Kbd } from "@/components/merino-ui/kbd";

const shortcuts = [
  { action: "Go to invoices", keys: ["G", "I"] },
  { action: "Go to clients", keys: ["G", "C"] },
  { action: "Go to settings", keys: ["G", "S"] },
];

export function Example() {
  return (
    <ul className="grid w-full max-w-xs gap-3 text-ui-sm text-fg">
      {shortcuts.map(({ action, keys }) => (
        <li key={action} className="flex items-center justify-between gap-4">
          <span>{action}</span>
          {/* Separate caps joined by "then": pressed one after the other, not together. */}
          <span className="flex items-center gap-1.5">
            <Kbd>{keys[0]}</Kbd>
            <span className="text-fg-muted">then</span>
            <Kbd>{keys[1]}</Kbd>
          </span>
        </li>
      ))}
    </ul>
  );
}
```

## API

| Name | Type | Default | Notes |
| --- | --- | --- | --- |
| `keys` | `string \| string[]` |  | The keys of one combination, "Mod K" or ["Mod", "K"]; each key gets its own nested kbd. Mod, Ctrl, Alt and Shift are drawn as ⌘ ⌃ ⌥ ⇧ on a Mac and as Ctrl, Ctrl, Alt and Shift elsewhere; any other key as written. |
| `platform` | `"auto" \| "mac" \| "windows"` | `"auto"` | Whose keys to draw. Auto follows data-platform="mac" or "windows" on <html> when it is set, and the person's device otherwise. |
| `variant` | `"cap" \| "plain"` | `"cap"` | Plain draws the shortcut as text, ⌘K or Ctrl K, as menus, buttons and tooltips show it. |
| `children` | `ReactNode` |  | One key, drawn as written on every platform. Used when keys is not given. |
| `UiProvider: keyNames` | `Record<string, string>` |  | Around your app: the words for keys in another language, by their English name in small letters, such as { ctrl: "Strg", delete: "Entf" }. The names ctrl, alt and shift are drawn, command, control, option and shift are what a screen reader says for ⌘ ⌃ ⌥ ⇧, and any other key goes by the name its shortcut gives. Buttons, menus and tooltips follow it too. |
| `render` | `ReactElement \| ((props, state) => ReactElement)` |  | Renders the root as another element, keeping its hooks. |
| `className` | `string` |  | Merged last, so a Tailwind utility here overrides the default. |
| `style` | `CSSProperties` |  | Applied to the root element. |
| `ref` | `Ref<HTMLElement>` |  | React 19 ref prop; points at the root kbd. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Renders kbd elements, nested for a combination, as HTML marks keys pressed together.
- The Mac symbols are hidden from assistive technology, which reads Command, Control, Option and Shift instead.
- It is text, not a control: it binds no key and is never a tab stop.

## Motion

None.

## Responsive

Inline; a combination stays on one line and the caps scale with the root font size.

## Notes for AI

- Kbd only shows a key. Bind the shortcut yourself and, on a button, use its shortcut prop instead.
- Write "Mod" for a shortcut that is Ctrl on Windows and Linux and Command on a Mac; "Ctrl" means the Control key itself, ⌃ on a Mac.
- On a page a server renders, a Mac sees Ctrl until the page hydrates. Put platformScript from the core folder in an inline script in <head>, or set data-platform on <html> from the request's user agent, and it sees ⌘ from the first frame. React needs suppressHydrationWarning on that <html>.
- Write key names in their usual case: Ctrl, Shift, Alt, Enter, Esc.
- A key cap is a drawing of a key and cannot be selected, so copied text leaves its keys out; className="select-text" makes it selectable.

## Related

Links to read next; none of them is installed with this item.

- [Button](https://merino-ui.com/button/markdown) (`button`)
- `command-menu`
- [Tooltip](https://merino-ui.com/tooltip/markdown) (`tooltip`)
