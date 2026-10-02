import { useCallback, useEffect, useState } from 'react';

export type TextSize = 'small' | 'medium' | 'large';

const STORAGE_KEY = 'theralink-text-size';
const VALID_SIZES: TextSize[] = ['small', 'medium', 'large'];

function isTextSize(value: unknown): value is TextSize {
  return typeof value === 'string' && VALID_SIZES.includes(value as TextSize);
}

export function getStoredTextSize(): TextSize {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (isTextSize(stored)) return stored;
  } catch {
    // ignore (private browsing, storage disabled)
  }
  return 'medium';
}

export function applyTextSize(size: TextSize): void {
  document.documentElement.setAttribute('data-text-size', size);
}

/** Exposes the current text-size preference and lets a caller change it.
 * Applies immediately to the document and caches in localStorage so it
 * survives reloads before any server-side preference has loaded. */
export function useTextSize() {
  const [textSize, setTextSizeState] = useState<TextSize>(getStoredTextSize);

  useEffect(() => {
    applyTextSize(textSize);
  }, [textSize]);

  const setTextSize = useCallback((size: TextSize) => {
    setTextSizeState(size);
    try {
      localStorage.setItem(STORAGE_KEY, size);
    } catch {
      // ignore
    }
  }, []);

  return { textSize, setTextSize };
}
