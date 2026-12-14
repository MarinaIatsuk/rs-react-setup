# Decision log — Weather Dashboard (Task 1)

## 14.12.26— Project setup and search form

### What I did

- Created a working branch from `functional-components`.
- Installed project dependencies and ran the starter application.
- Added the dashboard layout and a separate `SearchBar` component.
- Connected the city input and units selector to React state.

### Decisions

- Used `useState` for the form fields, as required by the task.
- Moved the search form into a separate component to keep `App` smaller and give the form its own responsibility.

### What I learned with AI

- A TypeScript union type can restrict units to `metric` or `imperial`.
- A select value is a string, so it needs checking before being used as `Units`.
- An AI assistant provided code and helped fix lint and formatting issues.

## 14.12.2026 — Search form data

### What I did

- Passed the submitted city and units from `SearchBar` to `App`.
- Ignored empty city names and removed surrounding whitespace.

### What I learned with AI

- Used a typed callback prop to pass data from a child component to its parent.
- Used `SearchRequest | null` for a search that may not exist yet.
- An AI assistant suggested the implementation.
