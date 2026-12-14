import type { Units } from './SearchBar';

export type Status = 'idle' | 'loading' | 'success' | 'error';

export type SavedLocation = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  status: Status;
  error?: string;
};

export type SavedLocationsAction =
  | { type: 'add'; location: SavedLocation }
  | { type: 'remove'; id: string };

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'add':
      if (state.some((location) => location.id === action.location.id)) {
        return state;
      }

      return [...state, action.location];

    case 'remove':
      return state.filter((location) => location.id !== action.id);
  }
}
