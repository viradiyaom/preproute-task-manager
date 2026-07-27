# PrepRoute — Test Management

A 5-page test management app: log in, create a test, add MCQ questions, preview, and publish.

## Stack

- React 18 + TypeScript, built with Vite
- Redux Toolkit for state (`authSlice`, `testDraftSlice`)
- React Router for routing, route guarding via `ProtectedRoute`
- React Hook Form + Zod for form validation
- Axios with a JWT request interceptor and 401 response interceptor
- Tailwind CSS v4 for styling, with design tokens matching the provided Figma file
- Prettier, ESLint (flat config), Husky + lint-staged + commitlint

## Getting started

```bash
npm install
cp .env.sample .env
npm run dev
```

The dev server proxies `/api` to the staging backend (`vite.config.ts`) — the staging API
doesn't send CORS headers for this origin, so requests are routed through Vite's dev proxy
instead of hitting the backend directly from the browser. For a production build behind your
own domain, point `VITE_API_BASE_URL` at a same-origin proxy or a backend that allow-lists
that origin.

## Scripts

| Script                 | What it does                        |
| ---------------------- | ----------------------------------- |
| `npm run dev`          | Start the dev server                |
| `npm run build`        | Type-check and build for production |
| `npm run type-check`   | `tsc --noEmit`                      |
| `npm run lint`         | ESLint                              |
| `npm run lint:fix`     | ESLint with `--fix`                 |
| `npm run format`       | Prettier, writes                    |
| `npm run format:check` | Prettier, check only                |

Husky runs lint-staged on commit, commitlint on the commit message (conventional commits),
and type-check + format:check + lint on push.

## Structure

```text
src/
├── components/
│   ├── common/     # Reusable primitives: Button, Input, Select, MultiSelect, Card, Badge...
│   ├── layout/     # AppShell, Sidebar, Topbar
│   ├── auth/       # ProtectedRoute, LoginIllustration
├── config/         # api.ts (axios instance), apiCall.ts (endpoint definitions by domain)
├── screen/         # Page-level components: auth/, dashboard/, test/
├── store/          # Redux Toolkit store + slices
├── utils/          # constants, routes, types, shared helpers
└── styles/         # Tailwind entry + design tokens (index.css)
```

## Pages

1. **Login** — JWT auth, stored in `localStorage`, route-guarded dashboard/test routes.
2. **Dashboard** — test list from the API, search, status badges, view/edit/delete.
3. **Create/Edit Test** — subject → topic → sub-topic cascading selects, marking scheme,
   difficulty, save-as-draft or continue to questions.
4. **Add Questions** — MCQ builder with a question navigator, min. 1 question required.
5. **Preview & Publish** — full test + question review, publish confirmation.
