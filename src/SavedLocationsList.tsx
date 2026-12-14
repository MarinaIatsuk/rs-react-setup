import type { Dispatch } from 'react';
import { SavedLocationItem } from './SavedLocationItem';
import type { SavedLocation, SavedLocationsAction } from './savedLocations';

type SavedLocationsProps = {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
};

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section>
      <h2>Saved locations</h2>

      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul>
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
