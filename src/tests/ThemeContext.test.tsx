import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '../context/ThemeProvider';
import { useTheme } from '../context/ThemeContext';
import { ThemeToggle } from '../components/ThemeToggle';

function Probe() {
  const { theme, toggleTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="current-theme">{theme}</span>
      <button type="button" onClick={toggleTheme}>
        toggle
      </button>
      <button type="button" onClick={() => setTheme('dark')}>
        set-dark
      </button>
      <button type="button" onClick={() => setTheme('light')}>
        set-light
      </button>
    </div>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ThemeProvider + useTheme', () => {
  it('defaults to light and reflects it on <html data-theme>', () => {
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('mini-shop:theme')).toBe('light');
  });

  it('toggleTheme flips light -> dark -> light and persists each step', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem('mini-shop:theme')).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'toggle' }));
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('setTheme sets an explicit theme', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'set-dark' }));
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
    await user.click(screen.getByRole('button', { name: 'set-light' }));
    expect(screen.getByTestId('current-theme')).toHaveTextContent('light');
  });

  it('rehydrates a stored dark theme', () => {
    localStorage.setItem('mini-shop:theme', 'dark');
    render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(screen.getByTestId('current-theme')).toHaveTextContent('dark');
  });

  it('useTheme throws when used outside a provider', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Probe />)).toThrow('useTheme must be used within a ThemeProvider');
    consoleError.mockRestore();
  });
});

describe('ThemeToggle', () => {
  it('shows "Dark" in light mode and toggles to dark', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
    const button = screen.getByTestId('theme-toggle');
    expect(button).toHaveTextContent('Dark');
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(button).toHaveAccessibleName('Switch to dark theme');

    await user.click(button);
    expect(button).toHaveTextContent('Light');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});
