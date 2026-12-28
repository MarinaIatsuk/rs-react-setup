import { useWeather } from './useWeather';
import type { SearchRequest, Units } from './SearchBar';
import type { WeatherResult } from './weatherApi';

type CurrentWeatherProps = {
  search: SearchRequest | null;
  onSave: (weather: WeatherResult, units: Units) => void;
};

type WeatherCardProps = {
  weather: WeatherResult;
  units: Units;
  onSave: (weather: WeatherResult, units: Units) => void;
};

function WeatherCard({ weather, units, onSave }: WeatherCardProps) {
  const temperature =
    units === 'imperial'
      ? `${((weather.tempC * 9) / 5 + 32).toFixed(1)} °F`
      : `${weather.tempC.toFixed(1)} °C`;

  return (
    <>
      <h3>{weather.name}</h3>
      <p>Temperature: {temperature}</p>
      <p>Weather code: {weather.code}</p>
      <button type="button" onClick={() => onSave(weather, units)}>
        Save location
      </button>
    </>
  );
}

export function CurrentWeather({ search, onSave }: CurrentWeatherProps) {
  const state = useWeather(search);

  return (
    <section>
      <h2>Current weather</h2>

      {state.status === 'idle' && <p>Search for a city to see the weather.</p>}

      {state.status === 'loading' && <output>Loading weather...</output>}

      {state.status === 'error' && <p role="alert">{state.message}</p>}

      {state.status === 'success' && search && (
        <WeatherCard weather={state.weather} units={search.units} onSave={onSave} />
      )}
    </section>
  );
}
