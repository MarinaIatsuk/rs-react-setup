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

## 14.12.2026— Weather API

### What I did

- Added functions for city geocoding and current-weather requests using Open-Meteo.
- Kept cached temperatures in Celsius to match the task's saved-location shape.
- Prepared requests to accept an AbortSignal for effect cleanup.

### What I learned with AI

- Open-Meteo requires coordinates for the forecast, so city search and weather are separate requests.
- A TypeScript type assertion describes the expected JSON shape but does not validate it at runtime.
- An AI assistant suggested the API implementation.

## 14.12.2026- Display current weather

### What I did

- Connected the search form to Open-Meteo through a custom useWeather hook.
- Added loading, success and error states.
- Aborted obsolete requests when the search changes or the component unmounts.
- Displayed temperatures in Celsius or Fahrenheit according to the selected units.

### What I learned with AI

- A discriminated union connects each status to the data available in that state.
- AbortController helps prevent an obsolete request from updating the interface.
- An AI assistant suggested the implementation.

## 14.12.2026 — Search behavior tests

### What I did

- Added tests for successful search, temperature units, city-not-found errors and empty input.
- Mocked the weather API to keep tests independent from the network.

### Test strategy

- Checked what users can see and do instead of testing React state directly.
- An AI assistant suggested the test implementation.

## 14.12.2026 — Saved locations state

### Decision

- Used a reducer for saved locations. It keeps collection updates in one pure function and leaves room for per-location loading and error actions.

### What I did

- Added the saved-location type required by the task.
- Added reducer actions and tests for adding and removing locations.
- Prevented adding a location with an existing id.

### What I learned with AI

- A discriminated union lets TypeScript narrow an action by its type.
- An AI assistant suggested the implementation and tests.

## 14.12.2026 — Saved locations and persistence

### What I did

- Connected the saved-locations reducer to the interface.
- Added saving and removing locations and a behavior test.
- Added a reusable useLocalStorage hook to restore locations after a reload.
- Fixed import filename casing for case-sensitive systems.

### Decisions

- Used coordinates and units as the location id to prevent duplicates while allowing different units.
- Kept storage access in a custom hook, separate from the reducer.

### Working with AI

- An AI assistant suggested the implementation and tests.
- Learned that TypeScript type assertions do not validate stored data at runtime.

## 14.12.2026 — Saved-location refresh state

### What I did

- Added reducer actions for starting, completing and failing a location refresh.
- Kept the previous cached weather when a refresh fails.
- Added tests for the per-location state transitions.

### What I learned with AI

- Used NonNullable to require a weather object in the success action.
- An AI assistant suggested the implementation and tests.

## 14.12.2026 — Refresh saved locations

### What I did

- Added a forecast request using saved coordinates.
- Added individual refresh buttons and loading and error states for saved locations.
- Aborted the request when a location is removed or its refresh effect is cleaned up.
- Added a mocked test for refreshing a saved location.

### Working with AI

- An AI assistant suggested the implementation and test.

## 14.12.2026 — Error Boundary

### What I did

- Added an Error Boundary with a fallback interface and error logging.
- Added a test button that triggers a render error.
- Added a test for the fallback and error logging.

### What I learned with AI

- Error Boundaries catch render errors in their child component tree.
- Errors in event handlers are not caught directly by Error Boundaries.
- An AI assistant suggested the implementation and test.

## 14.12.2026 — Weather API tests

### What I did

- Added tests for city lookup and weather requests.
- Mocked fetch responses for successful requests and errors.
- Checked the project coverage report.

### Working with AI

- An AI assistant suggested the tests.

## 14.12.2026 — Dashboard styling

### What I did

- Added responsive styles for the dashboard, form and saved locations.
- Added visible keyboard focus states.

### Working with AI

- An AI assistant suggested the styles.
