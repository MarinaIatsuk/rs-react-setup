import { useEffect } from 'react';
import type { Dispatch } from 'react';
import { getWeatherAtCoordinates } from './weatherApi';
import type { SavedLocation, SavedLocationsAction } from './savedLocations';

type SavedLocationItemProps = {
  location: SavedLocation;
  dispatch: Dispatch<SavedLocationsAction>;
};

function useLocationRefresh(location: SavedLocation, dispatch: Dispatch<SavedLocationsAction>) {
  const { id, latitude, longitude, status } = location;

  useEffect(() => {
    if (status !== 'loading') {
      return;
    }

    const controller = new AbortController();

    getWeatherAtCoordinates(latitude, longitude, controller.signal)
      .then((weather) => {
        if (!controller.signal.aborted) {
          dispatch({ type: 'refresh-success', id, weather });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          dispatch({
            type: 'refresh-error',
            id,
            error: 'Could not refresh the weather. Please try again.',
          });
        }
      });

    return () => controller.abort();
  }, [id, latitude, longitude, status, dispatch]);
}

export function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  useLocationRefresh(location, dispatch);

  const temperature = location.weather
    ? location.units === 'imperial'
      ? `${((location.weather.tempC * 9) / 5 + 32).toFixed(1)} °F`
      : `${location.weather.tempC.toFixed(1)} °C`
    : null;

  return (
    <li>
      <span>
        {location.name} — {location.units}
      </span>
      {temperature && <p>Temperature: {temperature}</p>}
      {location.status === 'loading' && <output>Refreshing weather...</output>}
      {location.status === 'error' && <p role="alert">{location.error}</p>}
      <button
        type="button"
        disabled={location.status === 'loading'}
        onClick={() => dispatch({ type: 'refresh-start', id: location.id })}
      >
        Refresh
      </button>{' '}
      <button type="button" onClick={() => dispatch({ type: 'remove', id: location.id })}>
        Remove
      </button>
    </li>
  );
}
