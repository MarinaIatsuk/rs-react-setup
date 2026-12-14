import type { SavedLocation } from './SavedLocations';

type SavedLocationsProps = {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
};

export function SavedLocations({ locations, onRemove }: SavedLocationsProps) {
  return (
    <section>
      <h2>Saved locations</h2>

      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <li key={location.id}>
              <span>
                {location.name} — {location.units}
              </span>{' '}
              <button type="button" onClick={() => onRemove(location.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
