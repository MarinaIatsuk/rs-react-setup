# Mini Shop — RSS Task 3: State Management + Context

A small shop built with **Vite + React + TypeScript**, **Redux Toolkit** for
application state (products & cart) and the **React Context API** for theming.
Built for Rolling Scopes School, Task 3 ("State Management + Context", AI era).
Full requirements: [`docs/TASK.md`](./docs/TASK.md); every decision and its
justification: [`CHANGELOG.md`](./CHANGELOG.md).

## Features

- **Product catalogue** (`/`) — 8 products from a local `products.json`,
  loaded through a Redux async thunk with loading/error states.
- **Cart** — add/remove items, change quantities (+/−), live count & total,
  a slide-in **cart flyout** from the header, and a full **`/cart` page**.
  The cart **persists in `localStorage`** and is restored on reload
  (key `mini-shop:cart`).
- **Theme** — light/dark toggle (`data-theme` on `<html>` + CSS variables),
  provided via React Context and persisted to `localStorage`
  (key `mini-shop:theme`).

## State-management rationale (short version)

- **Redux Toolkit for the store** (vs. Zustand): slice-based predictable
  state, Immer updates, typed hooks, memoized selectors for _partial updates_
  (only the changed slice re-renders its dependents), DevTools support, and a
  natural path to RTK Query in the next task.
- **Theme in Context, cart in Redux**: the cart is shared, high-frequency
  domain state with derived data (count/total) and persistence — a store with
  selectors is the right tool. The theme changes rarely, is read by few
  components, and only drives CSS variables — Context does that job with far
  less boilerplate. Full reasoning: [`CHANGELOG.md`](./CHANGELOG.md).
- **Local `products.json`** (vs. FakeStore API): vendored data keeps unit/E2E
  tests deterministic and offline; it is loaded via an async thunk so it can
  be swapped for a real API without touching the UI.

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm (`corepack enable`).

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

## Scripts

| Script          | Description                                               |
| --------------- | --------------------------------------------------------- |
| `pnpm dev`      | Start the Vite dev server                                 |
| `pnpm build`    | Type-check (`tsc --noEmit`) + production build to `dist/` |
| `pnpm preview`  | Serve the built app                                       |
| `pnpm lint`     | Lint with Oxlint                                          |
| `pnpm format`   | Check formatting with Oxfmt (`pnpm format:fix` to write)  |
| `pnpm test`     | Run unit tests (Vitest)                                   |
| `pnpm coverage` | Unit tests with coverage (≥80% statements enforced)       |
| `pnpm e2e`      | Playwright E2E against the built app (headless)           |

## Testing

- **Unit** (`src/tests/`): slices, selectors, storage utils, theme context,
  and components — run with `pnpm test`; coverage thresholds (80% statements)
  are enforced in `pnpm coverage`.
- **E2E** (`e2e/shop.spec.ts`, Playwright + Chromium): add-to-cart, quantity
  changes, cart persistence across navigation/reload, theme toggle. They run
  against `pnpm build && pnpm preview` headlessly:

  ```bash
  pnpm exec playwright install chromium   # first time only
  pnpm e2e
  ```

## Project structure

```
src/
  app/          Redux store + typed hooks
  components/   Header, ThemeToggle
  context/      ThemeContext + ThemeProvider
  data/         products.json (local catalogue data)
  features/
    cart/       cartSlice (state, actions, selectors), CartPage, CartFlyout, CartItemRow
    products/   productsSlice (async thunk), ProductList, ProductCard
  tests/        Vitest + Testing Library suites
  types/        Shared TypeScript types
  utils/        formatPrice, localStorage helpers
e2e/            Playwright specs
```

## Git workflow

Work happens on a branch named `state-management_<account>` branched from
`state-management`; the PR targets `state-management`, never `main`.
