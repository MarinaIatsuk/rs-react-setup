import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, vi } from 'vitest';
import { App } from './App';

describe('App', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi
        .fn()
        .mockImplementation(() =>
          Promise.resolve(new Response(JSON.stringify({ info: { pages: 3 }, results: [] }))),
        ),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the catalog heading and page 1 on the home route', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { level: 1, name: 'Character Catalog' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Page 1')).toBeInTheDocument();
    expect(await screen.findByRole('list', { name: 'Characters' })).toBeInTheDocument();
  });

  it('renders page 2 when it is specified in the URL', async () => {
    render(
      <MemoryRouter initialEntries={['/?page=2']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Page 2')).toBeInTheDocument();
    expect(await screen.findByRole('list', { name: 'Characters' })).toBeInTheDocument();
  });
});
