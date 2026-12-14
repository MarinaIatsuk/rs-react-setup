import { useState } from 'react';
import type { FormEvent } from 'react';

type Units = 'metric' | 'imperial';
function handleSubmit(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
}
export function SearchBar() {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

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
