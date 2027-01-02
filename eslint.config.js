import js from "@eslint/js";
import jsxA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/.turbo/**",
      "**/node_modules/**",
      "**/.next/**",
      "**/.open-next/**",
      "apps/docs/src/generated/**",
      "apps/docs/next-env.d.ts",
      "apps/docs/public/vendor/**",
      "registry/manifest.schema.json",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
      parserOptions: {
        projectService: { allowDefaultProject: ["eslint.config.js"] },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
    },
  },
  {
    files: ["**/*.tsx", "registry/**/*.ts"],
    ...jsxA11y.flatConfigs.recommended,
  },
  {
    // render={<a href="..." />} is an empty anchor until the component merges its children into it.
    files: [
      "registry/**/*.{test,demo,example,play}.tsx",
      "registry/**/usage.tsx",
      "registry/contract/**",
    ],
    rules: { "jsx-a11y/anchor-has-content": "off" },
  },
  {
    files: ["**/*.tsx", "**/*.ts"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
  },
  {
    // A busy page hands over several entries of one element in one batch, the oldest first.
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            ':matches(NewExpression[callee.name="IntersectionObserver"], NewExpression[callee.property.name="IntersectionObserver"]) > :function:matches(:has(> ArrayPattern.params), :has(MemberExpression[object.name="entries"][property.value=0]))',
          message:
            "The first entry of a batch may be out of date. Read the newest one: entries.at(-1).",
        },
      ],
    },
  },
  { files: ["**/*.js", "**/*.mjs"], ...tseslint.configs.disableTypeChecked },
);
