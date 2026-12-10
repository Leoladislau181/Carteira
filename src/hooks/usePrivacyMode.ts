import { useEffect, useState } from 'react';

const STORAGE_KEY = 'carteira_hide_values';

export function usePrivacyMode() {
  const [hidden, setHidden] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(hidden));
    } catch {
      // Ignore storage failures
    }
  }, [hidden]);

  return {
    hideValues: hidden,
    toggleHideValues: () => setHidden((prev) => !prev),
  };
}
