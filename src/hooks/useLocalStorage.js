import { useEffect, useState } from "react";

function resolveInitialValue(initialValue) {
  return typeof initialValue === "function" ? initialValue() : initialValue;
}

export function useLocalStorage(key, initialValue, validate) {
  const [storedValue, setStoredValue] = useState(() => {
    const fallback = resolveInitialValue(initialValue);
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) {
        return fallback;
      }
      const parsed = JSON.parse(raw);
      if (typeof validate === "function" && !validate(parsed)) {
        return fallback;
      }
      return parsed;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore write errors when storage is full or disabled
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}

