import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router';

type Character = {
  name: string;
  image: string;
  status: string;
  species: string;
};

type DetailsState =
  | { status: 'loading' }
  | { status: 'success'; character: Character }
  | { status: 'not-found' }
  | { status: 'error' };

function useCharacterDetails(id: string): DetailsState {
  const [state, setState] = useState<DetailsState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    async function loadDetails() {
      try {
        const response = await fetch(`https://rickandmortyapi.com/api/character/${id}`, {
          signal: controller.signal,
        });

        if (response.status === 404) {
          if (!controller.signal.aborted) {
            setState({ status: 'not-found' });
          }
          return;
        }

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const character: Character = await response.json();

        if (!controller.signal.aborted) {
          setState({ status: 'success', character });
        }
      } catch {
        if (!controller.signal.aborted) {
          setState({ status: 'error' });
        }
      }
    }

    void loadDetails();

    return () => controller.abort();
  }, [id]);

  return state;
}

function CharacterDetailsContent({ id }: { id: string }) {
  const state = useCharacterDetails(id);

  if (state.status === 'loading') {
    return <output>Loading character details…</output>;
  }

  if (state.status === 'not-found') {
    return <p>Character not found.</p>;
  }

  if (state.status === 'error') {
    return <p role="alert">Could not load character details. Please try again.</p>;
  }

  const { character } = state;

  return (
    <>
      <h2>{character.name}</h2>
      <img src={character.image} alt={character.name} width={160} height={160} />
      <dl>
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
      </dl>
    </>
  );
}

export function CharacterDetails() {
  const { id } = useParams();
  const { search } = useLocation();

  return (
    <aside aria-label="Character details">
      <Link to={{ pathname: '/', search }}>Close details</Link>
      {id && /^[1-9]\d*$/u.test(id) ? (
        <CharacterDetailsContent key={id} id={id} />
      ) : (
        <p>Character not found.</p>
      )}
    </aside>
  );
}
