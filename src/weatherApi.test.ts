import { vi } from 'vitest';
import { getWeatherAtCoordinates, getWeatherForCity } from './weatherApi';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('finds a city and returns its current weather', async () => {
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          results: [{ name: 'London', latitude: 51.5, longitude: -0.12 }],
        }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: () =>
        Promise.resolve({
          current: { temperature_2m: 10, weather_code: 3 },
        }),
    });

  vi.stubGlobal('fetch', fetchMock);

  const signal = new AbortController().signal;
  const result = await getWeatherForCity('London', signal);

  expect(result).toEqual({
    name: 'London',
    latitude: 51.5,
    longitude: -0.12,
    tempC: 10,
    code: 3,
    fetchedAt: expect.any(Number),
  });
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(fetchMock).toHaveBeenNthCalledWith(1, expect.stringContaining('name=London'), { signal });
});

it('returns an error when the city is not found', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    }),
  );

  const signal = new AbortController().signal;

  await expect(getWeatherForCity('Unknowncity', signal)).rejects.toThrow('City not found');
});

it('returns an error when the city search request fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

  const signal = new AbortController().signal;

  await expect(getWeatherForCity('London', signal)).rejects.toThrow(
    'Could not search for the city',
  );
});

it('fetches weather for saved coordinates', async () => {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: true,
    json: () =>
      Promise.resolve({
        current: { temperature_2m: 15, weather_code: 1 },
      }),
  });

  vi.stubGlobal('fetch', fetchMock);

  const signal = new AbortController().signal;
  const result = await getWeatherAtCoordinates(51.5, -0.12, signal);

  expect(result).toEqual({
    tempC: 15,
    code: 1,
    fetchedAt: expect.any(Number),
  });
  expect(fetchMock).toHaveBeenCalledWith(expect.stringContaining('latitude=51.5'), {
    signal,
  });
});

it('returns an error when refreshing coordinates fails', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false }));

  const signal = new AbortController().signal;

  await expect(getWeatherAtCoordinates(51.5, -0.12, signal)).rejects.toThrow(
    'Could not refresh the weather',
  );
});
