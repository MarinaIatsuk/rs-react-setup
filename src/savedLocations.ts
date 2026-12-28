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
  | { type: 'remove'; id: string }
  | { type: 'refresh-start'; id: string }
  | {
      type: 'refresh-success';
      id: string;
      weather: NonNullable<SavedLocation['weather']>;
    }
  | { type: 'refresh-error'; id: string; error: string };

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

    case 'refresh-start':
      return state.map((location) =>
        location.id === action.id ? { ...location, status: 'loading', error: undefined } : location,
      );

    case 'refresh-success':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'success', weather: action.weather, error: undefined }
          : location,
      );

    case 'refresh-error':
      return state.map((location) =>
        location.id === action.id
          ? { ...location, status: 'error', error: action.error }
          : location,
      );
  }
}
