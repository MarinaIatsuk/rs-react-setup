import { useEffect, useReducer, useState } from 'react';
import { useLocalStorage } from './useLocalStorage';
import type { SavedLocation } from './savedLocations';
import { CurrentWeather } from './CurrentWeather';
import { SavedLocations } from './SavedLocationsList';
import { SearchBar } from './SearchBar';
import { savedLocationsReducer } from './savedLocations';
import type { SearchRequest, Units } from './SearchBar';
import type { WeatherResult } from './weatherApi';

export function App() {
  const [search, setSearch] = useState<SearchRequest | null>(null);
  const [initialLocations, saveLocations] = useLocalStorage<SavedLocation[]>(
    'weather-saved-locations',
    [],
  );
  const [locations, dispatch] = useReducer(savedLocationsReducer, initialLocations);

  useEffect(() => {
    saveLocations(locations);
  }, [locations, saveLocations]);

  function handleSave(weather: WeatherResult, units: Units) {
    dispatch({
      type: 'add',
      location: {
        id: `${weather.latitude}:${weather.longitude}:${units}`,
        name: weather.name,
        latitude: weather.latitude,
        longitude: weather.longitude,
        units,
        weather: {
          tempC: weather.tempC,
          code: weather.code,
          fetchedAt: weather.fetchedAt,
        },
        status: 'success',
      },
    });
  }

  function handleRemove(id: string) {
    dispatch({ type: 'remove', id });
  }

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={setSearch} />

      <CurrentWeather search={search} onSave={handleSave} />

      <SavedLocations locations={locations} onRemove={handleRemove} />
    </main>
  );
}
