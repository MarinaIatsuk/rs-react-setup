import { render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { CharacterList } from './CharacterList';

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

  render(<CharacterList page={2} onPageChange={vi.fn()} />);

  expect(await screen.findByText('Jerry Smith')).toBeInTheDocument();
  expect(fetchMock).toHaveBeenCalledWith(
    'https://rickandmortyapi.com/api/character?page=2',
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  );
});
