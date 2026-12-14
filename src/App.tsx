import { SearchBar } from './SearchBar';

export function App() {
  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar />

      <section>
        <h2>Current weather</h2>
        <p>Search for a city to see the weather.</p>
      </section>

      <section>
        <h2>Saved locations</h2>
        <p>No saved locations yet.</p>
      </section>
    </main>
  );
}
