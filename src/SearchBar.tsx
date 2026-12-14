import { useState } from 'react';
import type { FormEvent } from 'react';

export type Units = 'metric' | 'imperial';

export type SearchRequest = {
  city: string;
  units: Units;
};

type SearchBarProps = {
  onSearch: (request: SearchRequest) => void;
};

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (trimmedCity) {
      onSearch({ city: trimmedCity, units });
    }
  }

  return (
    <section>
      <h2>Search for a city</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="city">City</label>
        <input
          id="city"
          name="city"
          type="text"
          value={city}
          onChange={(event) => setCity(event.target.value)}
        />

        <label htmlFor="units">Units</label>
        <select
          id="units"
          name="units"
          value={units}
          onChange={(event) => {
            const value = event.target.value;

            if (value === 'metric' || value === 'imperial') {
              setUnits(value);
            }
          }}
        >
          <option value="metric">Celsius</option>
          <option value="imperial">Fahrenheit</option>
        </select>

        <button type="submit">Search</button>
      </form>
    </section>
  );
}
