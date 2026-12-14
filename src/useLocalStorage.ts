import { useCallback, useState } from 'react';

export function useLocalStorage<T>(key: string, fallback: T) {
  const [initialValue] = useState<T>(() => {
    try {
      const stored = window.localStorage.getItem(key);

      return stored === null ? fallback : (JSON.parse(stored) as T);
    } catch {
      return fallback;
    }
  });

  const save = useCallback(
    (value: T) => {
      try {
        window.localStorage.setItem(key, JSON.stringify(value));
      } catch {
        // Приложение продолжит работать, даже если хранилище недоступно.
      }
    },
    [key],
  );

  return [initialValue, save] as const;
}
