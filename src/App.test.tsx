import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { App } from './App';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the catalog heading and page 1 on the home route', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Character Catalog' }),
    ).toBeInTheDocument();

    expect(screen.getByText('Page 1')).toBeInTheDocument();
  });

  it('renders page 2 when it is specified in the URL', () => {
    render(
      <MemoryRouter initialEntries={['/?page=2']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Page 2')).toBeInTheDocument();
  });
});
