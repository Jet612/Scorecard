import { useEffect, useState } from 'react';

// useState that is saved to localStorage. `read` turns the saved text (null if
// there is none) into a valid value; anything it throws on falls back to read(null).
export function useStoredState<T>(
  key: string,
  read: (saved: string | null) => T,
  write: (value: T) => string = JSON.stringify
) {
  const [value, setValue] = useState<T>(() => {
    try {
      return read(localStorage.getItem(key));
    } catch (e) {
      console.error(`Failed to load ${key} from storage`, e);
      return read(null);
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, write(value));
    } catch (e) {
      console.error(`Failed to save ${key} to storage`, e);
    }
  }, [key, value]);

  return [value, setValue] as const;
}
