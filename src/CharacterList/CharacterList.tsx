import { useEffect, useState } from 'react';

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
  | { status: 'error' };

type CharacterListProps = {
  page: number;
  onPageChange: (nextPage: number) => void;
};

function useCharacters(page: number): ListState {
  const [state, setState] = useState<ListState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadCharacters() {
      try {
        const response = await fetch(`https://rickandmortyapi.com/api/character?page=${page}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data: CharacterPage = await response.json();

        if (!controller.signal.aborted) {
          setState({
            status: 'success',
            characters: data.results,
            totalPages: data.info.pages,
          });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      }
    }

    void loadCharacters();

    return () => controller.abort();
  }, [page]);

  return state;
}

export function CharacterList({ page, onPageChange }: CharacterListProps) {
  const state = useCharacters(page);

  if (state.status === 'loading') {
    return <output>Loading characters…</output>;
  }

  if (state.status === 'error') {
    return <p role="alert">Could not load characters. Please try again.</p>;
  }

  return (
    <>
      <ul aria-label="Characters">
        {state.characters.map((character) => (
          <li key={character.id}>{character.name}</li>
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
