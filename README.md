# PrepRoute — Test Management

A test management app for creating MCQ tests end-to-end: log in, create a test, add questions,
preview, and publish. Fully responsive — usable on mobile, tablet, and desktop.

- **Live app:** https://preproute-task-manager.vercel.app/
- **Demo video:** https://drive.google.com/file/d/1wya95tWDRPkcrUEzMdpu9-tZhWHbdjH3/view?usp=drive_link

## Features

- **Authentication** — JWT login, session persisted in `localStorage`, protected routes that
  redirect unauthenticated users back to login.
- **Dashboard** — searchable, paginated list of tests with status badges, question count, and
  view/edit/delete actions. Renders as a table on desktop and stacked cards on mobile.
- **Create / Edit Test** — subject → topic → sub-topic cascading selects, marking scheme,
  difficulty, duration, and question count, with save-as-draft or continue-to-questions flows.
- **Add Questions** — MCQ builder with a question navigator sidebar, live validation, and
  already-saved questions locked from accidental re-edits.
- **Preview & Publish** — full read-only review of the test and its questions before publishing,
  with a confirmation step.
- **Toast notifications** — success and error feedback surfaced consistently across every API
  call via a centralized axios interceptor.
- **Responsive UI** — every screen adapts across breakpoints: collapsible sidebar on desktop,
  bottom nav on mobile, and layout-aware components (table ↔ cards, stacked forms) throughout.
- **Loading states** — skeleton screens matched to each page's real layout instead of generic
  spinners, so content doesn't jump once data arrives.

**Live demo:** [preproute-task-manager.vercel.app](https://preproute-task-manager.vercel.app/)

**Demo video:** [Watch on Google Drive](https://drive.google.com/file/d/13K75HQ9zyz4KgbmFXrkfTFQBzTTx5zP7/view?usp=sharing)

## Stack

- React 18 + TypeScript, built with Vite
- Redux Toolkit for shared state that needs to persist across page navigation (`authSlice`,
  `testDraftSlice`); screens fetch their own data directly and keep local UI state in `useState`
- React Router for routing, route guarding via `ProtectedRoute`
- React Hook Form + Zod for form validation
- Axios with a JWT request interceptor and a response interceptor that normalizes error messages
  and handles 401s
- react-toastify for success/error toasts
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
| `npm run preview`      | Preview the production build        |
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
│   ├── common/      # Reusable primitives: Button, Input, Select, MultiSelect, Table, Card...
│   ├── layout/      # AppShell, Sidebar, Topbar
│   ├── auth/        # ProtectedRoute
│   ├── dashboard/   # Dashboard-specific pieces: RowActions, Pagination, TestCard, skeletons
│   └── test/        # Test-flow skeletons (CreateEditTest, AddQuestions)
├── config/          # api.ts (axios instance + interceptors), apiCall.ts (endpoints by domain)
├── screen/          # Page-level components: auth/, dashboard/, test/
├── store/           # Redux Toolkit store + slices
├── hooks/           # useAuth, useLocalStorage
├── utils/           # constants, routes, types, shared helpers
└── styles/          # Tailwind entry + design tokens (index.css)
```

## Pages

1. **Login** — JWT auth, session stored in `localStorage`, route-guarded app.
2. **Dashboard** — test list from the API, search, pagination, status badges, view/edit/delete.
3. **Create/Edit Test** — subject → topic → sub-topic cascading selects, marking scheme,
   difficulty, save-as-draft or continue to questions.
4. **Add Questions** — MCQ builder with a question navigator, min. 1 question required, saved
   questions locked from re-editing.
5. **Preview & Publish** — full test + question review, publish confirmation.
