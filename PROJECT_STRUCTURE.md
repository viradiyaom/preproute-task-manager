# React Project Architecture Blueprint

This document outlines the standard folder structure, architectural patterns, and coding conventions for this React application stack. It is designed to guide AI agents and developers in setting up new projects or understanding the existing codebase structure.

## 1. Standard Folder Structure

The project follows a feature-based and domain-driven directory structure.

```text
project_root/
├── public/                 # Static assets (index.html, favicon, manifest)
├── src/
│   ├── assets/             # Global static assets (images, icons, fonts)
│   ├── class/              # Class definitions and business logic models
│   ├── components/         # Reusable UI components
│   │   ├── common/         # Generic, atomic components (Button, Input, Modal, etc.)
│   │   ├── [domain]/       # Domain-specific components (e.g., 'user', 'admin', 'dashboard')
│   │   └── layout/         # Layout components (Sidebar, Header, Footer)
│   ├── config/             # External service configurations
│   │   ├── api.ts          # Axios instance and interceptor setup
│   │   ├── apiCall.ts      # Centralized API endpoint definitions
│   │   └── [service].ts    # Other configs (Firebase, Stripe, Socket, etc.)
│   ├── hooks/              # Custom React hooks (useAuth, useTheme, etc.)
│   ├── language/           # i18n translation files
│   │   └── locales/        # JSON translation files (en.json, fr.json, etc.)
│   ├── screen/             # Page/View level components
│   │   ├── [domain]/       # Pages grouped by domain (e.g., 'admin', 'user')
│   │   └── index.tsx       # Main container/router logic for switching layouts
│   ├── store/              # Redux State Management
│   │   ├── slices/         # Redux Toolkit slices
│   │   │   └── [domain].ts # Slice for a specific domain (e.g., userSlice.ts)
│   │   └── index.ts        # Store configuration and type definitions
│   ├── styles/             # Global styles
│   │   └── index.scss      # Main entry point for styles
│   ├── utils/              # Shared utilities
│   │   ├── index.ts        # Common helper functions (exported for global use)
│   │   ├── constants.ts    # Global constants
│   │   ├── routes.ts       # Centralized route path definitions
│   │   └── types.ts        # TypeScript interfaces and types
│   ├── App.tsx             # Root component (Providers, Router setup)
│   └── index.tsx           # Application entry point
├── .env                    # Environment variables
├── .env.sample             # Sample Environment variables
└── package.json            # Dependencies and scripts
```

## 2. Architectural Patterns

### A. API Layer (`src/config/`)

**Pattern**: Centralized Configuration & Modular Endpoints

1.  **`api.ts` (Configuration)**:
    - Create a single `axios` instance.
    - **Interceptors**: Use request interceptors to inject tokens (`Authorization`). Use response interceptors for global error handling (401 Logout, 403 Forbidden).

2.  **`apiCall.ts` (Endpoints)**:
    - Define all API calls in a structured object, grouped by domain.
    - **Do not** scatter `axios.get/post` calls throughout components.
    - **Format**:
      ```typescript
      export const domainName = {
        feature: {
          action: (data) => api.post("/endpoint", data),
          fetch: (query) => api.get(`/endpoint?${new URLSearchParams(query)}`),
        },
      };
      ```

### B. State Management (`src/store/`)

**Pattern**: Redux Toolkit (Slices)

1.  **Slices (`src/store/slices/`)**:
    - Each feature/domain should have its own slice (e.g., `authSlice`, `uiSlice`).
    - Export actions and reducer from the same file.

2.  **Store (`src/store/index.ts`)**:
    - Combine reducers and configure the store.
    - Export typed hooks (`useAppDispatch`, `useAppSelector`) if using TypeScript.

### C. Routing (`src/utils/routes.ts` & `src/screen/`)

**Pattern**: Centralized Route Definitions

1.  **`routes.ts`**:
    - Define all route paths as constants.
    - Group routes by access level (Public, User, Admin).
    - Example: `export const ROUTES = { LOGIN: '/login', DASHBOARD: '/dashboard' };`

2.  **Screen Directory**:
    - `src/screen/` contains the actual page components.
    - `src/screen/index.tsx` or `App.tsx` handles the high-level routing logic (e.g., checking auth state and rendering the appropriate layout).

### D. Component Hierarchy

**Pattern**: Atomic Design Principles (Loosely)

1.  **`components/common/`**: Strictly presentational, reusable primitives (Buttons, Inputs). No business logic or direct API calls.
2.  **`components/[domain]/`**: Smart components that may connect to the store or handle specific business logic.
3.  **`screen/`**: Page-level components that compose other components and handle page-specific data fetching.

## 3. Coding Flow for New Features

When adding a new feature, follow this flow to maintain consistency:

1.  **Define Routes**: Add the new page route to `src/utils/routes.ts`.
2.  **API Definition**: Add the backend endpoints to `src/config/apiCall.ts` under the appropriate domain.
3.  **State Setup**:
    - If the data is global, create or update a slice in `src/store/slices/`.
    - Define actions/thunks for fetching/updating data.
4.  **Component Creation**:
    - Create reusable UI elements in `src/components/`.
    - Create the main page view in `src/screen/`.
5.  **Integration**:
    - Connect the page to the store (Redux).
    - Dispatch API actions on mount or user interaction.
    - Map state to props/UI.

## 4. Key Conventions

- **Naming**: PascalCase for Components (`MyComponent.tsx`), camelCase for functions/variables (`myFunction`), kebab-case for CSS files.
- **Imports**: Use absolute imports (configured in `tsconfig.json`) for cleaner paths (e.g., `import Button from "components/common/Button"` instead of `../../components...`).
- **Styling**: Use SCSS modules or utility classes (Tailwind) depending on the project setup. Avoid inline styles.
- **Types**: (If TypeScript) Define shared interfaces in `src/utils/types.ts` or within the component/slice file if local.

## 5. Best Practices & Common Patterns

To ensure code quality and consistency, adhere to the following patterns:

### A. Utility Functions (`src/utils/index.ts`)

- **Centralized Logic**: Do not duplicate logic. Check `src/utils/index.ts` for existing helpers before writing new ones.

### B. Styling & Theming

- **CSS Variables**: Use CSS variables defined in `src/styles/index.scss` (e.g., `var(--primary)`, `var(--body-text)`) to support theming (Dark/Light mode).

### C. Environment Variables

- **Access**: Do not access `process.env` directly in components.
- **Pattern**: Import the `ENV` object from `src/utils/constants.ts` which maps environment variables to typed constants.

### E. Async & Error Handling

- **Promises**: Prefer `.then()` over `async/await` where possible for readability.
- **API Errors**: Allow the global interceptor in `src/config/api.ts` to handle auth errors (401). Handle business logic errors (400/500) locally in the component or thunk.

