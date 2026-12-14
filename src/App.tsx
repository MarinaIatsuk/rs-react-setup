import { useState } from 'react';
import { CurrentWeather } from './CurrentWeather';
import { SearchBar } from './SearchBar';
import type { SearchRequest } from './SearchBar';

export function App() {
  const [search, setSearch] = useState<SearchRequest | null>(null);

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={setSearch} />

      <CurrentWeather search={search} />

      <section>
        <h2>Saved locations</h2>
        <p>No saved locations yet.</p>
      </section>
    </main>
  );
}
