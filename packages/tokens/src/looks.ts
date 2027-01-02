/**
 * The one list of the whole looks beside Merino's default; whatever offers a look reads it. A look is a theme file that sets surfaces, lines, depth, corners and type and
 * never the colour; `accent` is only the colour it is shown with first. Browser-safe.
 */
export interface Look {
  id: string;
  name: string;
  /** A Pro look's file leaves only through the Pro gate. */
  tier: "free" | "pro";
  /** Its theme file, as a path from the repository root; null until the look is built. */
  file: string | null;
  accent: "cobalt" | "iris" | "jade";
}

export const looks = [
  { id: "ledger", name: "Ledger", tier: "free", file: null, accent: "cobalt" },
  {
    id: "studio",
    name: "Studio",
    tier: "pro",
    file: "packages/tokens/test/pro/studio-look.json",
    accent: "iris",
  },
  {
    id: "field-notes",
    name: "Field notes",
    tier: "pro",
    file: "packages/tokens/test/pro/field-notes-look.json",
    accent: "jade",
  },
] as const satisfies readonly Look[];

export type LookId = (typeof looks)[number]["id"];
