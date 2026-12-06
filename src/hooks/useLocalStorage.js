import { useCallback, useRef, useState } from 'react';

function readStoredValue(key, initialValue, isValid) {
  try {
    const item = window.localStorage.getItem(key);
    if (item === null) return { value: initialValue, error: null };

    const parsed = JSON.parse(item);
    if (isValid && !isValid(parsed)) {
      throw new Error('Saved data has an unexpected format.');
    }
    return { value: parsed, error: null };
  } catch (error) {
    console.error(`Error reading localStorage key "${key}":`, error);
    return {
      value: initialValue,
      error:
        'Your saved data could not be read, so the app started empty. It will not be overwritten until you make a change.',
    };
  }
}

export function useLocalStorage(key, initialValue, isValid) {
  // Read once on mount. Nothing is written back until the value actually changes,
  // so unreadable data is never silently replaced on load.
  const [initial] = useState(() => readStoredValue(key, initialValue, isValid));
  const [storedValue, setStoredValue] = useState(initial.value);
  const [storageError, setStorageError] = useState(initial.error);
  const latestValue = useRef(initial.value);

  const setValue = useCallback(
    (update) => {
      const nextValue =
        typeof update === 'function' ? update(latestValue.current) : update;
      latestValue.current = nextValue;
      setStoredValue(nextValue);

      try {
        window.localStorage.setItem(key, JSON.stringify(nextValue));
        setStorageError(null);
      } catch (error) {
        setStorageError('Could not save changes to local storage.');
        console.error(`Error writing localStorage key "${key}":`, error);
      }
    },
    [key]
  );

  const clearStorageError = useCallback(() => setStorageError(null), []);

  return [storedValue, setValue, storageError, clearStorageError];
}
