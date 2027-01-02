# Merino UI foundation

> Design tokens every Merino UI item reads: OKLCH colour scales, light and dark semantic roles, accent presets, radius, density, type, depth and motion, with the Tailwind v4 mapping.

Item `merino-ui-foundation`, kind foundation, category `foundation`, free (MIT).

## When to use

- Once per project, before the first Merino UI item. Every item lists it as a registry dependency, so installing an item installs it when it is missing and never twice.
- To retheme: change the accent, radius, density, fonts or any semantic token in a theme file instead of editing items.

## When not to use

- Do not copy token values into components; read the semantic tokens (bg-surface, text-fg-muted) or the --merino-* variables.
- Do not edit the two generated files; put changes in a theme file turned into CSS with the theme command of the tokens package (see the token guide).

## Install

```sh
npx shadcn@latest add @merino-ui/merino-ui-foundation
```

The `@merino-ui` namespace needs this entry in `components.json`:

```json
"registries": { "@merino-ui": "https://merino-ui.com/r/{name}.json" }
```

Without the namespace, install from the item's URL:

```sh
npx shadcn@latest add https://merino-ui.com/r/merino-ui-foundation.json
```

Files land in `components/merino-ui/` (under `src/` when the project has one) and import each other by relative paths, so no tsconfig change is needed. npm packages: `@fontsource-variable/instrument-sans@^6.0.0`.

Import the two installed CSS files in your global stylesheet, after Tailwind's own import: @import "tailwindcss"; @import "<path to components/merino-ui>/merino-ui.css"; @import "<path to components/merino-ui>/merino-ui-tailwind.css"; (for src/index.css in a project with a src folder, the path is ./components/merino-ui/...). The typeface, Instrument Sans, is installed with them. Where your app's font only came with its template (Geist, Inter, Arial, system-ui), remove it and add @theme inline { --font-sans: var(--merino-font-sans); }. Where you have a brand font, set --merino-font-sans and --merino-font-display to it.

## Usage

```css
@import "tailwindcss";
@import "./components/merino-ui/merino-ui.css";
@import "./components/merino-ui/merino-ui-tailwind.css";
```

## API

| Name | Type | Notes |
| --- | --- | --- |
| `data-theme` | `"light" \| "dark"` | On any element. Without it the theme follows prefers-color-scheme. |
| `data-accent` | `"neutral" \| "azure" \| "glacier" \| "cobalt" \| "iris" \| "heather" \| "rose" \| "ember" \| "meadow" \| "jade"` | On any element. Default is neutral, which needs no attribute. |
| `data-radius` | `"0" to "24"` | Base corner radius in px. Default 10. |
| `data-density` | `"compact" \| "standard" \| "comfortable"` | Control heights, padding and gaps. Default compact. |
| `data-motion` | `"reduced" \| "full"` | Forces reduced or full motion; without it prefers-reduced-motion decides. |
| `data-surface` | `"solid" \| "glass"` | On any element. Glass turns the panels, menus, dialogs and tooltips under it to glass. Mark a panel of your own with data-pane. Default solid. |
| `data-glass` | `"clear" \| "balanced" \| "dense"` | How much of the picture comes through glass. Default balanced. |
| `data-scrollbars` | `"fine"` | On <html> or any element: all that scrolls inside takes the thin scrollbar the items have. Without it the app's own page and panes keep the browser's. |

## Keyboard

Not interactive: no keyboard behaviour.

## Accessibility

- Every text and indicator pair meets WCAG 2.2 AA in light and dark for the neutral default and for every accent hue; CI sweeps them.
- The focus ring shows on :focus-visible for every element with a data-slot attribute.
- Reduced motion removes scale, translate and overshoot; state changes stay visible at rest.

## Motion

Durations, easings and spring easings are tokens; reduced motion swaps them for short fades.

## Responsive

Control sizes follow data-density; --merino-hit-min (44px) is the minimum touch target.

## Notes for AI

- Import merino-ui.css once in the app's global stylesheet, and merino-ui-tailwind.css after Tailwind's own import.
- merino-ui.css imports Instrument Sans from the package the item installs. A template's font (Geist, Inter, Arial, system-ui) makes way: point --font-sans at var(--merino-font-sans). A font the user, a brand file or existing screens call for stays: set --merino-font-sans and --merino-font-display to it.
- Use utilities such as bg-surface, text-fg, text-fg-muted, border-border, rounded-card, shadow-ui-md; never raw palette colours.
- To restyle one component, set its hook variable (for example --merino-button-primary-bg) on an ancestor.
- merino-ui.css gives every enabled button, summary and menu row cursor: pointer, the app's own included, so do not add cursor-pointer to them. A cursor utility on an element wins.
- merino-ui.css draws a thin scrollbar without arrows on every element with a data-slot. Do not add scrollbar classes: scrollbar-color or scrollbar-width: thin brings Chrome's arrows back.
