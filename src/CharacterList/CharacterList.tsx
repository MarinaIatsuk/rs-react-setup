import { useEffect, useState } from 'react';
import { Link, useLocation, Navigate } from 'react-router';

type Character = {
  id: number;
  name: string;
};

type CharacterPage = {
  info: { pages: number };
  results: Character[];
};

type ListState =
  | { status: 'loading' }
  | { status: 'success'; characters: Character[]; totalPages: number }
  | { status: 'empty' }
  | { status: 'out-of-range' }
  | { status: 'error' };

type CharacterListProps = {
  page: number;
  search?: string;
  onPageChange: (nextPage: number) => void;
};

async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharacterPage | 'empty' | 'out-of-range'> {
  const params = new URLSearchParams({ page: String(page) });

  if (search) {
    params.set('name', search);
  }

  const response = await fetch(`https://rickandmortyapi.com/api/character?${params}`, { signal });

  if (response.status === 404) {
    if (page > 1) {
      return 'out-of-range';
    }

    if (search) {
      return 'empty';
    }
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data: CharacterPage = await response.json();
  return data;
}

function useCharacters(page: number, search: string): ListState {
  const [state, setState] = useState<ListState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacters() {
      try {
        const data = await fetchCharacters(page, search, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        if (typeof data === 'string') {
          setState({ status: data });
          return;
        }

        setState({
          status: 'success',
          characters: data.results,
          totalPages: data.info.pages,
        });
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      }
    }

    void loadCharacters();

    return () => controller.abort();
  }, [page, search]);

  return state;
}

export function CharacterList({ page, search = '', onPageChange }: CharacterListProps) {
  const state = useCharacters(page, search);
  const { pathname, search: currentQuery } = useLocation();

  if (state.status === 'out-of-range') {
    const nextParams = new URLSearchParams(currentQuery);
    nextParams.set('page', '1');

    return <Navigate to={{ pathname, search: `?${nextParams.toString()}` }} replace />;
  }

  if (state.status === 'loading') {
    return <output>Loading characters…</output>;
  }

  if (state.status === 'error') {
    return <p role="alert">Could not load characters. Please try again.</p>;
  }

  if (state.status === 'empty') {
    return <p>No characters found.</p>;
  }

  return (
    <>
      <ul aria-label="Characters">
        {state.characters.map((character) => (
          <li key={character.id}>
            <Link to={{ pathname: `/character/${character.id}`, search: currentQuery }}>
              {character.name}
            </Link>
          </li>
        ))}
      </ul>

      <nav aria-label="Catalog pagination">
        <button type="button" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
          Previous
        </button>
        <button
          type="button"
          disabled={page >= state.totalPages}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </button>
      </nav>
    </>
  );
}
