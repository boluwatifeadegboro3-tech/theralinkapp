import { useRef } from 'react';
import { useSearchParams } from 'react-router-dom';

/**
 * Lets a tool's saved-entry list scroll to and briefly highlight the
 * specific row a "Your saved work" card linked to (via ?entryId=<id>),
 * instead of just opening the tool's general view. Call `register(id)` as
 * the ref callback on each list item, then call `tryHighlight()` from a
 * useEffect that runs once the list holding that id has actually rendered
 * (e.g. keyed on the loaded list's identity) — the id might not be in the
 * DOM yet on first mount if the list loads asynchronously.
 */
export function useEntryIdHighlight() {
  const [params, setParams] = useSearchParams();
  const entryId = params.get('entryId');
  const refs = useRef(new Map<string, HTMLElement>());

  const register = (id: string) => (el: HTMLElement | null) => {
    if (el) refs.current.set(id, el);
    else refs.current.delete(id);
  };

  const tryHighlight = () => {
    if (!entryId) return;
    const el = refs.current.get(entryId);
    if (!el) return;
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    el.classList.add('ring-2', 'ring-primary');
    setTimeout(() => el.classList.remove('ring-2', 'ring-primary'), 2000);
    const next = new URLSearchParams(params);
    next.delete('entryId');
    setParams(next, { replace: true });
  };

  return { entryId, register, tryHighlight };
}
