import { MOMENT_IMAGES } from './momentImages';
import type { SavedWorkItem } from '@/hooks/useSavedWork';

const CALM = ['starting-again', 'feeling-stuck', 'saying-no', 'life-figured-out', 'rest-guilt', 'fear-of-failure', 'all-or-nothing', 'not-enough'];

/** A calm photo for a saved item; the same item always gets the same photo. */
export function savedWorkImage(item: Pick<SavedWorkItem, 'id' | 'kind'>): string | undefined {
  const key = `${item.kind}:${item.id}`;
  let h = 0;
  for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) >>> 0;
  return MOMENT_IMAGES[CALM[h % CALM.length]];
}
