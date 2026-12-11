---
paths:
  - 'src/**'
  - 'vite.config.ts'
---

# Frontend rules

React 19, Vite, TypeScript, RTK Query, React Router 7, CSS Modules.
These rules record only what has been decided.

## Structure (Feature-Sliced Design, light)

Layers, from top to bottom. A layer imports only from layers below it.

- `app/` - store, routes, guards
- `pages/` - one folder per route
- `features/` - user actions used on more than one page (auth forms, todo form)
- `entities/` - business data: API endpoints, types and small UI for `user` and `todo`
- `shared/` - no business knowledge: `api/baseApi.ts`, `lib/`, `ui/` components

## Code

- Server data goes through RTK Query: endpoints are injected into `shared/api/baseApi.ts`
  from `entities/*/api.ts`. No other global state.
- Every UI text goes through `t()`; keys live in `src/i18n/en.json`. No unused keys.
- Styles are CSS Modules next to the component. Colors and sizes come from CSS variables
  defined in `GlobalStyles.tsx` from `src/theme/tokens.ts`; no hard-coded token values.
- `baseApi` sends `X-Requested-With: XMLHttpRequest` with every request; the backend rejects
  changes without it (CSRF). Do not bypass `baseApi` with plain `fetch`.
- Read backend errors with `shared/lib/apiError.ts`, never by poking into `error.data`.
- Invalidate the `Me` tag only after a successful login or registration.
- Read the logged-in user with `useCurrentUser()`, not `useMeQuery()`: it treats a 401 as logged out.

## Checks

`npm run lint && npm run format:check && npm run typecheck && npm test && npm run build`
