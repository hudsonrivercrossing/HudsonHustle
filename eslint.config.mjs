// A small lint: only rules that catch real bugs the type checker does not. No style rules.
//   react-hooks/rules-of-hooks         a hook called conditionally breaks at run time
//   react-hooks/exhaustive-deps        an effect that reads a stale value
//   @typescript-eslint/no-floating-promises   a rejected promise nobody is waiting for
import path from "node:path";
import { fileURLToPath } from "node:url";
import reactHooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

const rootDir = path.dirname(fileURLToPath(import.meta.url));

export default [
  {
    // Build output, including the .js and .d.ts files the package builds leave beside their sources.
    ignores: ["**/dist/**", "**/node_modules/**", "packages/*/src/**/*.js", "packages/*/src/**/*.d.ts"]
  },
  {
    files: ["apps/*/src/**/*.{ts,tsx}", "packages/*/src/**/*.ts", "apps/web/tests/**/*.ts"],
    languageOptions: {
      parser: tseslint.parser,
      // Type information comes from each workspace's own tsconfig.json.
      parserOptions: { projectService: true, tsconfigRootDir: rootDir }
    },
    plugins: { "@typescript-eslint": tseslint.plugin },
    // The sources carry no disable comments for rules this config does not have; do not report them.
    linterOptions: { reportUnusedDisableDirectives: "off" },
    rules: {
      "@typescript-eslint/no-floating-promises": "error"
    }
  },
  {
    files: ["apps/web/src/**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: {
      "react-hooks/rules-of-hooks": "error",
      // Warnings for now: the web app has existing findings for these two (17 effects and memos with
      // dependencies left out, some on purpose; 2 `act(() => ...)` calls in tests). They are listed by
      // `pnpm lint`. Raise both to "error" once the list is empty.
      "react-hooks/exhaustive-deps": "warn",
      "@typescript-eslint/no-floating-promises": "warn"
    }
  }
];
