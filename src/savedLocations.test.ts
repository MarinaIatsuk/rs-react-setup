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
