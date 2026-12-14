import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import { App } from './App';
import { getWeatherAtCoordinates, getWeatherForCity } from './weatherApi';

vi.mock('./weatherApi', () => ({
  getWeatherForCity: vi.fn(),
  getWeatherAtCoordinates: vi.fn(),
}));

const londonWeather = {
  name: 'London',
  latitude: 51.5,
  longitude: -0.12,
  tempC: 10,
  code: 3,
  fetchedAt: 1_700_000_000_000,
};

afterEach(() => {
  vi.resetAllMocks();
  window.localStorage.clear();
});

it('shows the weather for a searched city in Celsius', async () => {
  vi.mocked(getWeatherForCity).mockResolvedValue(londonWeather);
  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), 'London');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByRole('heading', { name: 'London' })).toBeInTheDocument();
  expect(screen.getByText(/10\.0 °C/u)).toBeInTheDocument();
  expect(getWeatherForCity).toHaveBeenCalledWith('London', expect.any(AbortSignal));
});

it('shows the temperature in Fahrenheit when selected', async () => {
  vi.mocked(getWeatherForCity).mockResolvedValue(londonWeather);
  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), 'London');
  await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByText(/50\.0 °F/u)).toBeInTheDocument();
});

it('shows a message when the city is not found', async () => {
  vi.mocked(getWeatherForCity).mockRejectedValue(
    new Error('City not found. Check the spelling and try again.'),
  );
  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), 'Unknowncity');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByRole('alert')).toHaveTextContent('City not found');
});

it('does not search for a city containing only spaces', async () => {
  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), '   ');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(getWeatherForCity).not.toHaveBeenCalled();
});

it('saves a search result and removes it from the list', async () => {
  vi.mocked(getWeatherForCity).mockResolvedValue(londonWeather);
  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), 'London');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));

  expect(screen.getByText('London — metric')).toBeInTheDocument();

  await user.click(screen.getByRole('button', { name: 'Remove' }));

  expect(screen.queryByText('London — metric')).not.toBeInTheDocument();
});
it('refreshes a saved location using its coordinates', async () => {
  vi.mocked(getWeatherForCity).mockResolvedValue(londonWeather);
  vi.mocked(getWeatherAtCoordinates).mockResolvedValue({
    tempC: 15,
    code: 1,
    fetchedAt: 1_800_000_000_000,
  });

  const user = userEvent.setup();

  render(<App />);

  await user.type(screen.getByLabelText('City'), 'London');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Save location' }));
  await user.click(screen.getByRole('button', { name: 'Refresh' }));

  expect(await screen.findByText('Temperature: 15.0 °C')).toBeInTheDocument();
  expect(getWeatherAtCoordinates).toHaveBeenCalledWith(51.5, -0.12, expect.any(AbortSignal));
});
