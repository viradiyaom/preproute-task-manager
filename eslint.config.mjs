import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tsParser from "@typescript-eslint/parser";
import unusedImports from "eslint-plugin-unused-imports";

export default [
  {
    files: ["**/*.{ts,tsx}"], // Focus on TS/TSX for Vite
    plugins: {
      "react-hooks": reactHooks,
      "react-refresh": reactRefresh,
      "unused-imports": unusedImports,
    },
    languageOptions: {
      parser: tsParser,
    },
    rules: {
      // React Hooks rules
      ...reactHooks.configs.recommended.rules,

      // Ensure Fast Refresh works correctly
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],

      "no-unused-vars": "off",
      "@typescript-eslint/no-unused-vars": "off", // Handled by unused-imports plugin

      // Auto-remove unused imports
      "unused-imports/no-unused-imports": "error",
      "unused-imports/no-unused-vars": [
        "error",
        {
          vars: "all",
          varsIgnorePattern: "^_",
          args: "after-used",
          argsIgnorePattern: "^_",
        },
      ],
    },
  },
  {
    ignores: ["dist/*", "node_modules/*", "build/*", "vite.config.ts"],
  },
];
