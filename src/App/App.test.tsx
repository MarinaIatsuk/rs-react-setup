import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, vi } from 'vitest';
import userEvent from '@testing-library/user-event';
import { App } from './App';

it('resets to page 1 and filters characters after search', async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/?page=2']}>
      <App />
    </MemoryRouter>,
  );

  await user.type(screen.getByRole('searchbox', { name: 'Search characters' }), 'rick');
  await user.click(screen.getByRole('button', { name: 'Search' }));

  expect(await screen.findByText('Page 1')).toBeInTheDocument();
  expect(await screen.findByRole('list', { name: 'Characters' })).toBeInTheDocument();
  expect(fetch).toHaveBeenLastCalledWith(
    'https://rickandmortyapi.com/api/character?page=1&name=rick',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});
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

  expect(screen.getByRole('heading', { level: 1, name: 'Character Catalog' })).toBeInTheDocument();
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
it('opens and closes character details without losing the catalog query', async () => {
  const user = userEvent.setup();

  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation((url: string) => {
      const data = url.endsWith('/character/5')
        ? {
            name: 'Jerry Smith',
            image: '/jerry.png',
            status: 'Alive',
            species: 'Human',
          }
        : {
            info: { pages: 3 },
            results: [{ id: 5, name: 'Jerry Smith' }],
          };

      return Promise.resolve(new Response(JSON.stringify(data)));
    }),
  );

  render(
    <MemoryRouter initialEntries={['/?page=2&search=jerry']}>
      <App />
    </MemoryRouter>,
  );

  const characterLink = await screen.findByRole('link', { name: 'Jerry Smith' });
  expect(characterLink).toHaveAttribute('href', '/character/5?page=2&search=jerry');
  await user.click(characterLink);

  expect(await screen.findByRole('heading', { name: 'Jerry Smith' })).toBeInTheDocument();
  expect(screen.getByRole('list', { name: 'Characters' })).toBeInTheDocument();

  const closeLink = screen.getByRole('link', { name: 'Close details' });
  expect(closeLink).toHaveAttribute('href', '/?page=2&search=jerry');
  await user.click(closeLink);

  expect(screen.queryByRole('heading', { name: 'Jerry Smith' })).not.toBeInTheDocument();
  expect(screen.getByText('Page 2')).toBeInTheDocument();
  expect(screen.getByRole('searchbox', { name: 'Search characters' })).toHaveValue('jerry');
});

it('returns to page 1 and keeps the search when the requested page does not exist', async () => {
  const fetchMock = vi.fn().mockImplementation((url: string) => {
    const page = new URL(url).searchParams.get('page');

    if (page === '999') {
      return Promise.resolve(new Response(null, { status: 404 }));
    }

    return Promise.resolve(
      new Response(
        JSON.stringify({
          info: { pages: 3 },
          results: [{ id: 1, name: 'Rick Sanchez' }],
        }),
      ),
    );
  });

  vi.stubGlobal('fetch', fetchMock);

  render(
    <MemoryRouter initialEntries={['/?page=999&search=rick']}>
      <App />
    </MemoryRouter>,
  );

  const characterLink = await screen.findByRole('link', { name: 'Rick Sanchez' });
  expect(characterLink).toHaveAttribute('href', '/character/1?page=1&search=rick');
  expect(screen.getByText('Page 1')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenLastCalledWith(
    'https://rickandmortyapi.com/api/character?page=1&name=rick',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});

it('shows a 404 page and links back to the catalog', async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/no-such-page']}>
      <App />
    </MemoryRouter>,
  );

  expect(screen.getByRole('heading', { name: /404/u })).toBeInTheDocument();

  await user.click(screen.getByRole('link', { name: 'Back to catalog' }));

  expect(await screen.findByRole('heading', { name: 'Character Catalog' })).toBeInTheDocument();
  expect(await screen.findByRole('list', { name: 'Characters' })).toBeInTheDocument();
});

it('loads the next catalog page without losing the search', async () => {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={['/?page=1&search=rick']}>
      <App />
    </MemoryRouter>,
  );

  expect(await screen.findByRole('button', { name: 'Previous' })).toBeDisabled();
  await user.click(screen.getByRole('button', { name: 'Next' }));

  expect(await screen.findByText('Page 2')).toBeInTheDocument();
  expect(await screen.findByRole('button', { name: 'Previous' })).toBeEnabled();
  expect(fetch).toHaveBeenLastCalledWith(
    'https://rickandmortyapi.com/api/character?page=2&name=rick',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});
