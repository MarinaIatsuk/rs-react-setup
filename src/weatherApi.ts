type GeocodingResult = {
  name: string;
  latitude: number;
  longitude: number;
};

type GeocodingResponse = {
  results?: GeocodingResult[];
};

type ForecastResponse = {
  current: {
    temperature_2m: number;
    weather_code: number;
  };
};

export type WeatherResult = {
  name: string;
  latitude: number;
  longitude: number;
  tempC: number;
  code: number;
  fetchedAt: number;
};

async function findCity(city: string, signal: AbortSignal): Promise<GeocodingResult> {
  const params = new URLSearchParams({
    name: city,
    count: '1',
    language: 'en',
    format: 'json',
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Could not search for the city. Please try again.');
  }

  const data = (await response.json()) as GeocodingResponse;
  const result = data.results?.[0];

  if (!result) {
    throw new Error('City not found. Check the spelling and try again.');
  }

  return result;
}

export async function getWeatherForCity(city: string, signal: AbortSignal): Promise<WeatherResult> {
  const location = await findCity(city, signal);

  const params = new URLSearchParams({
    latitude: String(location.latitude),
    longitude: String(location.longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Could not load the weather. Please try again.');
  }

  const data = (await response.json()) as ForecastResponse;

  return {
    name: location.name,
    latitude: location.latitude,
    longitude: location.longitude,
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
export async function getWeatherAtCoordinates(
  latitude: number,
  longitude: number,
  signal: AbortSignal,
): Promise<Pick<WeatherResult, 'tempC' | 'code' | 'fetchedAt'>> {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'temperature_2m,weather_code',
    temperature_unit: 'celsius',
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`, {
    signal,
  });

  if (!response.ok) {
    throw new Error('Could not refresh the weather. Please try again.');
  }

  const data = (await response.json()) as ForecastResponse;

  return {
    tempC: data.current.temperature_2m,
    code: data.current.weather_code,
    fetchedAt: Date.now(),
  };
}
