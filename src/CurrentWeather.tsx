import { useWeather } from './useWeather';
import type { SearchRequest } from './SearchBar';

type CurrentWeatherProps = {
  search: SearchRequest | null;
};

export function CurrentWeather({ search }: CurrentWeatherProps) {
  const state = useWeather(search);

  return (
    <section>
      <h2>Current weather</h2>

      {state.status === 'idle' && <p>Search for a city to see the weather.</p>}

      {state.status === 'loading' && <output>Loading weather...</output>}

      {state.status === 'error' && <p role="alert">{state.message}</p>}

      {state.status === 'success' && search && (
        <>
          <h3>{state.weather.name}</h3>
          <p>
            Temperature:{' '}
            {search.units === 'imperial'
              ? `${((state.weather.tempC * 9) / 5 + 32).toFixed(1)} °F`
              : `${state.weather.tempC.toFixed(1)} °C`}
          </p>
          <p>Weather code: {state.weather.code}</p>
        </>
      )}
    </section>
  );
}
