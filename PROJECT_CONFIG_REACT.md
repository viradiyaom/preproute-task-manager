# 🛠️ Project Configuration Guide

## 1. Setup Prettier

### Step 1 — Install

```bash
npm install --save-dev prettier
```

### Step 2 — Create `.prettierrc`

```json
{
  "semi": true,
  "trailingComma": "all",
  "singleQuote": false,
  "printWidth": 100,
  "tabWidth": 2,
  "useTabs": false,
  "arrowParens": "always",
  "bracketSpacing": true,
  "endOfLine": "lf"
}
```

### Step 3 — Create `.prettierignore`

```
node_modules
dist
build
stats.html

.env
.env.*

*.log
```

### Step 4 — Verify

```bash
# Check formatting without writing
npx prettier --check .

# Format all files
npx prettier --write .
```

---

## 2. Setup ESLint

### Step 1 — Install

```bash
# ESLint core
npm install --save-dev @eslint/eslintrc eslint-plugin-react-hooks eslint-plugin-react-refresh @typescript-eslint/parser @typescript-eslint/eslint-plugin eslint-plugin-unused-imports
```

### Step 2 — Create `eslint.config.mjs`

```js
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
      "react-refresh/only-export-components": [
        "warn",
        { allowConstantExport: true },
      ],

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
          argsIgnorePattern: "^_" 
        },
      ],
    },
  },
  {
    ignores: ["dist/*", "node_modules/*", "build/*", "vite.config.ts"],
  },
];
```

### Step 3 — Verify

```bash
# Lint entire project
npx eslint .

# Auto-fix fixable issues
npx eslint . --fix
```

> **Tip:** Prefix variables with `_` (e.g. `_unusedVar`) to intentionally suppress unused-variable errors.

---

## 3. Setup Husky

### Step 1 — Install Husky & lint-staged

```bash
npm install --save-dev husky lint-staged
```

### Step 2 — Initialize Husky

```bash
npx husky init
```

> This creates the `.husky/` directory and adds a `prepare` script to `package.json`.

### Step 3 — Create Git Hooks

#### `pre-commit` — runs lint-staged before every commit

```bash
echo "npx lint-staged --concurrent false" > .husky/pre-commit
```

#### `commit-msg` — validates commit message format

```bash
echo "npx --no -- commitlint --edit \$1" > .husky/commit-msg
```

#### `pre-push` — runs format check + lint before push

```bash
echo "npm run prepush" > .husky/pre-push
```

### Step 4 — Add `lint-staged` config to `package.json`

```json
"lint-staged": {
  "**/*": "prettier --write --ignore-unknown",
  "*.{js,jsx,ts,tsx}": [
    "eslint --fix",
    "prettier --write"
  ],
  "*.{json,css,scss,md}": [
    "prettier --write"
  ]
}
```

### Step 5 — Install & Setup Commitlint

```bash
npm install --save-dev @commitlint/cli @commitlint/config-conventional
```

Create `commitlint.config.js`:

```js
module.exports = { extends: ["@commitlint/config-conventional"] };
```

### Step 6 — Verify hooks are active

```bash
ls .husky/
# ✅ Should show: pre-commit  commit-msg  pre-push
```

Make a test commit to confirm everything runs:

```bash
git add .
git commit -m "chore: setup husky and lint-staged"
```

#### Conventional Commit Format

```
<type>(<optional-scope>): <subject>
```

| Type       | When to use                                    |
|------------|------------------------------------------------|
| `feat`     | New feature                                    |
| `fix`      | Bug fix                                        |
| `docs`     | Documentation only                             |
| `style`    | Formatting, no logic change                    |
| `refactor` | Code restructure, no feature/bug change        |
| `chore`    | Maintenance (deps, config, tooling)            |
| `test`     | Adding or updating tests                       |
| `perf`     | Performance improvements                       |
| `ci`       | CI/CD changes                                  |
| `revert`   | Revert a previous commit                       |

```bash
# ✅ Valid
git commit -m "feat(auth): add JWT refresh token"
git commit -m "fix(cart): resolve quantity update bug"
git commit -m "chore(deps): upgrade next.js to v16"

# ❌ Invalid
git commit -m "updated stuff"
git commit -m "Fix Bug"
```

---

## 4. Add Scripts to `package.json`

```json
"scripts": {
  "prepare": "husky",
  "type-check": "tsc --noEmit",
  "lint": "eslint .",
  "lint:fix": "eslint . --fix",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "prepush": "npm run type-check && npm run format:check && npm run lint"
}
```

| Script         | Description                                                                 |
|----------------|-----------------------------------------------------------------------------|
| `prepare`      | Runs `husky` to register git hooks — auto-executes on every `npm install`  |
| `type-check`   | Runs TypeScript compiler without emitting files — catches type errors       |
| `lint`         | Runs ESLint on the entire project                                           |
| `lint:fix`     | Runs ESLint and auto-fixes all fixable issues                               |
| `format`       | Runs Prettier and writes formatted output to all files                      |
| `format:check` | Runs Prettier in check mode — fails if any file is not formatted            |
| `prepush`      | Runs `format:check` then `lint` — used by the `pre-push` husky hook        |
