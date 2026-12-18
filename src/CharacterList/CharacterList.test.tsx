import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CharacterList } from './CharacterList';
import { MemoryRouter } from 'react-router';

afterEach(() => {
  vi.unstubAllGlobals();
});

it('loads and displays characters for the requested page', async () => {
  const fetchMock = vi.fn().mockImplementation(() =>
    Promise.resolve(
      new Response(
        JSON.stringify({
          info: { pages: 3 },
          results: [{ id: 5, name: 'Jerry Smith' }],
        }),
      ),
    ),
  );
  vi.stubGlobal('fetch', fetchMock);

  render(
    <MemoryRouter initialEntries={['/?page=2']}>
      <CharacterList page={2} onPageChange={vi.fn()} />
    </MemoryRouter>,
  );

  expect(await screen.findByRole('link', { name: 'Jerry Smith' })).toHaveAttribute(
    'href',
    '/character/5?page=2',
  );
  expect(fetchMock).toHaveBeenCalledWith(
    'https://rickandmortyapi.com/api/character?page=2',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});
