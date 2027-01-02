import type { ComponentType } from "react";

export interface KeyboardStep {
  press: string;
  expectFocus?: string;
  expectVisible?: string;
  expectHidden?: string;
  expectAttr?: { selector: string; name: string; value: string };
}

export interface ThemeProbe {
  selector: string;
  hook: string;
  property: string;
  /** The probe element only exists once the demo is open (?open=1). */
  open?: boolean;
  /** True when the probe follows the accent. */
  accent?: boolean;
  /** False when the probe has one value in both themes. */
  themed?: boolean;
}

export interface DemoModule {
  Demo: ComponentType<{ open?: boolean }>;
  /** Motion recipes have neither: their evidence is the motion spec, which reads the applied transition. */
  themeProbe?: ThemeProbe;
  keyboardPath?: KeyboardStep[];
}

const modules = import.meta.glob<DemoModule>(
  "../../../registry/{components,blocks,screens,motion}/*/*.demo.tsx",
  {
    eager: true,
  },
);

export type ItemKind = "components" | "blocks" | "screens" | "motion";

export const items: Array<{ id: string; kind: ItemKind } & DemoModule> = Object.entries(modules)
  .map(([path, module]) => {
    const match = /\/(components|blocks|screens|motion)\/([^/]+)\//.exec(path);
    return { id: match?.[2] ?? path, kind: (match?.[1] ?? "components") as ItemKind, ...module };
  })
  .sort((a, b) => a.id.localeCompare(b.id));

const coverModules = import.meta.glob<{
  Cover: ComponentType;
  coverWidth?: number;
  Drawing?: ComponentType;
}>("../../../registry/{components,blocks,screens,motion}/*/*.cover.tsx", { eager: true });

/**
 * Each item's cover scene, the picture its tile on the docs overview shows, by item id, and the simpler
 * scene its page's drawing is read from when the cover file has one.
 */
export const covers: Record<
  string,
  { Scene: ComponentType; Drawing?: ComponentType; width?: number }
> = Object.fromEntries(
  Object.entries(coverModules).flatMap(([path, { Cover, coverWidth, Drawing }]) => {
    const id = /\/([^/]+)\/[^/]+$/.exec(path)?.[1];
    return id
      ? [
          [
            id,
            {
              Scene: Cover,
              ...(Drawing ? { Drawing } : {}),
              ...(coverWidth ? { width: coverWidth } : {}),
            },
          ] as const,
        ]
      : [];
  }),
);

const exampleModules = import.meta.glob<{ Example: ComponentType }>(
  "../../../registry/{components,blocks,screens,motion}/*/*.{example,fixture}.tsx",
  { eager: true },
);

/**
 * Each item's `.example.tsx` and `.fixture.tsx` files by `<id>/<name>`, so the Playground's `example=`
 * opens one on its own. A fixture is a scene only a browser test needs: no manifest lists it, so the
 * item's docs page does not show it.
 */
export const examples: Record<string, ComponentType> = Object.fromEntries(
  Object.entries(exampleModules).flatMap(([path, { Example }]) => {
    const name = /\/([^/]+\/[^/]+)\.(?:example|fixture)\.tsx$/.exec(path)?.[1];
    return name ? [[name, Example] as const] : [];
  }),
);

export const accents = [
  "neutral",
  "azure",
  "glacier",
  "cobalt",
  "iris",
  "heather",
  "rose",
  "ember",
  "meadow",
  "jade",
] as const;
export const themes = ["system", "light", "dark"] as const;
export const motions = ["system", "reduced", "full"] as const;
/** The foundation's `data-motion-feel` values; `calm` is its default. */
export const feels = ["calm", "crisp", "lively"] as const;
/** The foundation's `data-radius` steps in px; `7` is its default (docs/tokens.md). */
export const radii = Array.from({ length: 25 }, (_, step) => String(step));
/** The foundation's `data-density` values; `compact` is its default. */
export const densities = ["compact", "standard", "comfortable"] as const;
