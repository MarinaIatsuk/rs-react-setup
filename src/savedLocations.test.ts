import { savedLocationsReducer } from './savedLocations';
import type { SavedLocation } from './savedLocations';

const london: SavedLocation = {
  id: 'london-metric',
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  units: 'metric',
  weather: {
    tempC: 10,
    code: 3,
    fetchedAt: 1_700_000_000_000,
  },
  status: 'success',
};

it('adds a location without changing the original array', () => {
  const original: SavedLocation[] = [];

  const result = savedLocationsReducer(original, {
    type: 'add',
    location: london,
  });

  expect(result).toEqual([london]);
  expect(original).toEqual([]);
});

it('does not add a location with an existing id', () => {
  const original = [london];

  const result = savedLocationsReducer(original, {
    type: 'add',
    location: london,
  });

  expect(result).toEqual([london]);
});

it('removes a location by id', () => {
  const original = [london];

  const result = savedLocationsReducer(original, {
    type: 'remove',
    id: london.id,
  });

  expect(result).toEqual([]);
  expect(original).toEqual([london]);
});
it('marks only the selected location as loading', () => {
  const paris: SavedLocation = {
    ...london,
    id: 'paris-metric',
    name: 'Paris',
  };

  const result = savedLocationsReducer([london, paris], {
    type: 'refresh-start',
    id: london.id,
  });

  expect(result[0]?.status).toBe('loading');
  expect(result[1]).toEqual(paris);
  expect(london.status).toBe('success');
});

it('updates weather after a successful refresh', () => {
  const newWeather = {
    tempC: 15,
    code: 1,
    fetchedAt: 1_800_000_000_000,
  };

  const result = savedLocationsReducer([london], {
    type: 'refresh-success',
    id: london.id,
    weather: newWeather,
  });

  expect(result[0]?.status).toBe('success');
  expect(result[0]?.weather).toEqual(newWeather);
  expect(result[0]?.error).toBeUndefined();
});

it('stores an error without discarding the previous weather', () => {
  const result = savedLocationsReducer([london], {
    type: 'refresh-error',
    id: london.id,
    error: 'Could not refresh weather.',
  });

  expect(result[0]?.status).toBe('error');
  expect(result[0]?.error).toBe('Could not refresh weather.');
  expect(result[0]?.weather).toEqual(london.weather);
});
