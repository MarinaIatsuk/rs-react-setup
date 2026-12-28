import { useEffect, useState } from 'react';
import { getWeatherForCity } from './weatherApi';
import type { WeatherResult } from './weatherApi';
import type { SearchRequest } from './SearchBar';

type WeatherState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; weather: WeatherResult }
  | { status: 'error'; message: string };

type CompletedRequest = {
  request: SearchRequest;
  result: WeatherState;
};

export function useWeather(search: SearchRequest | null): WeatherState {
  const [completed, setCompleted] = useState<CompletedRequest | null>(null);

  useEffect(() => {
    if (!search) {
      return;
    }

    const controller = new AbortController();

    getWeatherForCity(search.city, controller.signal)
      .then((weather) => {
        if (!controller.signal.aborted) {
          setCompleted({ request: search, result: { status: 'success', weather } });
        }
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }

        const message =
          error instanceof Error && !(error instanceof TypeError)
            ? error.message
            : 'Could not load the weather. Please check your connection.';

        setCompleted({ request: search, result: { status: 'error', message } });
      });

    return () => controller.abort();
  }, [search]);

  if (!search) {
    return { status: 'idle' };
  }

  if (completed?.request !== search) {
    return { status: 'loading' };
  }

  return completed.result;
}
