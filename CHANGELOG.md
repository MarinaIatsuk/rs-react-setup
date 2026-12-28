# Decision log — Mini-shop (Task 3)

## 2026-12-28 — State library: Redux Toolkit (not Zustand)

- **Did:** Added a Redux Toolkit store (`src/app/store.ts`) with two slices: `products` (catalogue loading via `createAsyncThunk`) and `cart` (items keyed by product id, with memoized `createSelector` selectors for items/count/total). Components use typed hooks from `src/app/hooks.ts`.
- **Options considered:** Redux Toolkit vs Zustand. Criteria: boilerplate vs structure, how partial updates / selective subscriptions work, immutability model, DevTools, testability, and how the choice pairs with Task 4 (Redux → RTK Query, Zustand → TanStack Query). Reading: `docs/state-management.md`.
- **Decision & justification:** Redux Toolkit — slices keep catalogue and cart state predictable and separately testable, Immer updates avoid manual immutability, memoized selectors mean only components whose data actually changed re-render, and DevTools help debug actions. It also leaves the door open to RTK Query in Task 4.
- **Concepts explained:** slices/reducers, `createAsyncThunk` lifecycle (pending/fulfilled/rejected), selectors and memoization, why derived values (count, total) are computed by selectors instead of stored.
- **TODO:** —

## 2026-12-28 — Product data source: local `products.json`

- **Did:** Vendored 8 FakeStoreAPI-shaped products in `src/data/products.json`, loaded through the `fetchProducts` async thunk so the UI still exercises real loading/error states.
- **Options considered:** Local JSON file vs FakeStore API. Criteria: determinism of unit/E2E tests, offline/CI reliability, load latency, and how hard it is to swap the source later. Reading: `docs/state-management.md`, `docs/README.md` (testing links).
- **Decision & justification:** Local JSON — tests stay deterministic and offline with no flaky-network risk, and because loading goes through one async thunk, swapping the JSON import for a `fetch()` later does not touch the UI or slices' consumers.
- **Concepts explained:** modeling a local data source as an async thunk; keeping the loading/error state machine identical regardless of transport.
- **TODO:** —

## 2026-12-28 — Theme in React Context, cart in the Redux store

- **Did:** Theme lives in `ThemeContext`/`ThemeProvider` (`src/context/`): light/dark state, toggle, `data-theme` attribute on `<html>` driving CSS variables, persisted to `localStorage` (`mini-shop:theme`). Cart and catalogue stay in Redux.
- **Options considered:** Theme in Redux vs Context; cart in Context vs Redux. Criteria: how often the value changes, how many components read it, whether derived data is needed, and the fact that Context has no selective subscription (every consumer re-renders on change). Reading: `docs/context-api.md`.
- **Decision & justification:** Cart → Redux: it is shared, frequently updated domain state with derived count/total and persistence, so a store with selectors gives partial updates and one source of truth. Theme → Context: it changes rarely (only via the toggle), is read by few components, and its only effect is switching CSS variables — Context does that with far less boilerplate than another slice, and putting the cart in Context would mean hand-rolled memoization and re-render churn on every quantity change.
- **Concepts explained:** Context providers/consumers, why Context re-renders all consumers, the single allowed DOM write (`data-theme` on `<html>`) living inside the provider's effect.
- **TODO:** —

## 2026-12-28 — Cart persistence via a store subscription

- **Did:** `src/app/store.ts` rehydrates the cart slice from `localStorage` (`mini-shop:cart`) via `preloadedState` and subscribes to the store, writing back only when the cart slice reference actually changes. Products are never persisted. All storage access goes through `src/utils/storage.ts` with safe fallbacks.
- **Options considered:** Store subscription vs persistence middleware vs a custom hook syncing to `localStorage`. Criteria: where the sync logic lives, rehydration on load, testability, and risk of persisting the wrong slice. Reading: `docs/state-management.md` (Redux Toolkit persistence docs).
- **Decision & justification:** Store subscription in the store module — one small, explicit place that owns "persist the cart only", rehydration is just `preloadedState`, and the reference check avoids writing on unrelated actions (verified by a unit test).
- **Concepts explained:** rehydration vs persistence, slice isolation, why reference equality is a valid change check with Immer.
- **TODO:** —

## 2026-12-28 — Routing with React Router

- **Did:** Added `react-router-dom`: `/` renders the product list, `/cart` renders the cart page; the header (brand, nav links, theme toggle, cart button + flyout) is mounted once in `App`.
- **Options considered:** React Router vs TanStack Router vs no router. Criteria: what "cart persists across navigation" requires, setup cost, prior experience from the Routing task, and the library pairing for later tasks. Reading: `docs/router.md`.
- **Decision & justification:** React Router — already familiar from the previous task, URL-based navigation matches the `/` + `/cart` pages, and because the store/provider live above the router, cart contents survive navigation by construction (also covered by E2E).
- **Concepts explained:** providers above the router vs inside routes; `MemoryRouter` for tests.
- **TODO:** —

## 2026-12-28 — Testing strategy and E2E scope

- **Did:** Unit tests (Vitest + RTL in `src/tests/`): cart/products slice reducers, selectors (incl. memoization), storage utils, store persistence/rehydration, theme context/provider, and components (ProductCard, ProductList, CartItemRow, CartFlyout, CartPage, Header, ThemeToggle, App routing) using `data-testid` selectors and a fresh store per test. Playwright E2E in `e2e/shop.spec.ts` runs headlessly against the built app (`pnpm build && pnpm preview`): add-to-cart with flyout total, quantity changes + removal, cart persistence across navigation and full reload, theme toggle + persistence.
- **Options considered:** Testing reducers/selectors directly vs only through components; E2E hitting a real API vs local data. Criteria: what is graded (store logic, selectors, Context), deterministic CI, user-visible behavior in E2E. Reading: `docs/README.md` (Vitest/RTL/Playwright links), `docs/TASK.md` Features 8–9.
- **Decision & justification:** Test the store at both levels — pure reducer/selector tests pin down totals and edge cases (decrement at 1 removes, unknown ids ignored), component tests prove wiring. E2E stays on user-visible journeys against the production build; local JSON means no network stubbing is needed. One nuance found while testing: the flyout is always mounted for its transition, so cart-page E2E queries are scoped to the page region to avoid duplicate `data-testid`s.
- **Concepts explained:** Arrange/Act/Assert, `user-event` vs `fireEvent`, Playwright strict-mode locators and scoping, running E2E against `vite preview` instead of the dev server.
- **TODO:** —
