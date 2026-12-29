import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

const root = (path: string) => fileURLToPath(new URL(path, import.meta.url));

/**
 * A recipe whose rules start at an item's own data-slot moves every such item on the page. That is right
 * for an app that imports it, but this bundle holds every recipe, so the plain item would move too. These
 * stylesheets stay out of the bundle; App gets them by recipe id and adds one on that recipe's page only.
 * They are found by their selectors because the public repository may not name a Pro recipe.
 */
function pageWideRecipes(): Plugin {
  const motion = root("../../registry/motion");
  const recipes = new Map(
    readdirSync(motion)
      .map((id) => [join(motion, id, `${id}.css`), id] as const)
      .filter(([file]) => existsSync(file) && /^\[data-slot=/m.test(readFileSync(file, "utf8"))),
  );
  const list = "virtual:page-wide-recipes";
  const nothing = "\0left-out-of-the-bundle";
  return {
    name: "page-wide-recipes",
    enforce: "pre",
    resolveId(source, importer) {
      if (source === list) return `\0${list}`;
      if (importer && recipes.has(resolve(dirname(importer), source))) return nothing;
      return undefined;
    },
    load(id) {
      if (id === nothing) return "";
      if (id !== `\0${list}`) return undefined;
      const files = [...recipes.keys()];
      return [
        ...files.map((file, n) => `import css${n} from ${JSON.stringify(`${file}?inline`)};`),
        "export const pageWideRecipes = {",
        ...files.map((file, n) => `  ${JSON.stringify(recipes.get(file))}: css${n},`),
        "};",
      ].join("\n");
    },
  };
}

export default defineConfig({
  plugins: [pageWideRecipes(), react(), tailwindcss()],
  resolve: { alias: { "@merino-ui/core": root("../../packages/core/src/index.ts") } },
  server: { port: 5173, strictPort: true, fs: { allow: [root("../..")] } },
  build: { outDir: "dist", chunkSizeWarningLimit: 900 },
});
