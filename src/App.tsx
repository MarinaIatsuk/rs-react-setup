import { useState } from 'react';
import { SearchBar } from './SearchBar';
import type { SearchRequest } from './SearchBar';

export function App() {
  const [search, setSearch] = useState<SearchRequest | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={setSearch} />

      <section>
        <h2>Current weather</h2>
        {search ? (
          <p>
            Selected city: {search.city}. Units: {search.units}.
          </p>
        ) : (
          <p>Search for a city to see the weather.</p>
        )}
      </section>

      <section>
        <h2>Saved locations</h2>
        <p>No saved locations yet.</p>
      </section>
    </main>
  );
}
