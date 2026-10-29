import { useCallback, useState, type SetStateAction } from 'react';
import { useLocation, useNavigate, type NavigateOptions } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { momentStorageKey, readMomentState, writeMomentState, withMomentReturn } from '@/lib/momentContinuity';

/** Session-only, account-scoped state keeps a moment intact during a Thera detour. */
export function useMomentState<T>(field: string, initial: T | (() => T)) {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const key = user ? momentStorageKey(user.id, pathname, field) : null;
  const [value, setValue] = useState<T>(() => {
    const fallback = typeof initial === 'function' ? (initial as () => T)() : initial;
    return key ? readMomentState(key, fallback) : fallback;
  });
  const set = useCallback((next: SetStateAction<T>) => {
    setValue((previous) => {
      const updated = typeof next === 'function' ? (next as (v: T) => T)(previous) : next;
      if (key) writeMomentState(key, updated);
      return updated;
    });
  }, [key]);
  return [value, set] as const;
}

export function useMomentNavigate() {
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return useCallback((destination: string, options?: NavigateOptions) => {
    const route = destination.split('?')[0];
    navigate(route === '/thera' ? withMomentReturn(destination, `${pathname}${search}`) : destination, options);
  }, [navigate, pathname, search]);
}