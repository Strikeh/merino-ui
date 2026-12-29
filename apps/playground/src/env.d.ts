interface ImportMetaEnv {
  /** Set by `server/update.sh` for the shared playground: the branch and commit the build came from. */
  readonly VITE_PLAYGROUND_REVISION?: string;
  /** ISO time of that build; the page shows it in the reader's own time zone. */
  readonly VITE_PLAYGROUND_BUILT_AT?: string;
}

declare module "virtual:page-wide-recipes" {
  /** Stylesheets that move an item wherever it stands on the page, by recipe id; see vite.config.ts. */
  export const pageWideRecipes: Partial<Record<string, string>>;
}
