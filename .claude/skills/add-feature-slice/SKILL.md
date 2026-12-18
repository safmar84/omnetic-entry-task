---
name: add-feature-slice
description: Add or change a part of the Zentask frontend in src/ (React, RTK Query, CSS Modules). Use when a task adds a screen, a user action, a field shown in the UI or a call to a new API endpoint.
---

# Add or change a frontend slice

The conventions are in `.claude/rules/frontend.md`; this is the order of work.

## Steps

1. **Pick the layer.** Decide where each new piece belongs and say it in one line before coding:
   - data from the API, its types and small UI for one record → `entities/<name>/`
   - a user action used on more than one page → `features/<name>/`
   - a screen for one route → `pages/<name>/`, registered in `app/App.tsx`
   - generic UI or helpers with no business knowledge → `shared/`

   A layer imports only from layers below it. If a page needs something from another page, move
   it down a layer instead of importing sideways.

2. **API.** Add the endpoint to `entities/<name>/api.ts` with `injectEndpoints`. Queries
   `providesTags`, mutations `invalidatesTags`, following `entities/todo/api.ts` (`LIST` for
   lists, the key for one record). Extend the types there to match `backend/public/openapi.yaml`.
3. **UI.** Reuse `shared/ui` (Button, TextField, Checkbox, Card, Menu, Page, Status) before writing
   a new component. Styles go into a CSS Module next to the component and use the CSS variables
   from `GlobalStyles.tsx`; no colors or sizes typed by hand.
4. **Texts.** Every text through `t()`, keys added to `src/i18n/en.json`; remove keys the change
   made unused. Show backend errors with `shared/lib/apiError.ts`.
5. **States.** Handle loading, an error and an empty result with the components in `shared/ui`.
6. **Check it yourself.** With the backend running, open the change through the `playwright` MCP
   server: log in as a new user, do what the change adds, look at the result.
7. **Tests.** Logic outside components gets a Jest test next to it. A new user-visible flow gets a
   case in `e2e/`, using the helpers in `e2e/helpers.ts`. Run `npm run e2e`.
8. **Prototype.** Compare with `prototype/index.html`. Report every difference you introduce
   instead of deciding it alone.

## Do not

- Do not call `fetch` directly, keep server data in component state, or add a global store.
- Do not read the logged-in user with `useMeQuery()`; use `useCurrentUser()`.
