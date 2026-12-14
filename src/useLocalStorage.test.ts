import { act, renderHook } from '@testing-library/react';
import { useLocalStorage } from './useLocalStorage';

afterEach(() => {
  window.localStorage.clear();
});

it('saves a value and reads it on the next mount', () => {
  const { result, unmount } = renderHook(() => useLocalStorage<string[]>('test-key', []));

  expect(result.current[0]).toEqual([]);

  act(() => {
    result.current[1](['London']);
  });

  unmount();

  const next = renderHook(() => useLocalStorage<string[]>('test-key', []));

  expect(next.result.current[0]).toEqual(['London']);
});

it('uses the fallback when stored JSON is invalid', () => {
  window.localStorage.setItem('test-key', '{invalid json');

  const { result } = renderHook(() => useLocalStorage<string[]>('test-key', []));

  expect(result.current[0]).toEqual([]);
});
