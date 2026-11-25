import { useSyncExternalStore } from 'react';
import { isKeyboardOpen, subscribeKeyboard } from '@/lib/keyboardAwareness';

/** True while someone is typing in a text field on a touch screen. */
export function useKeyboardOpen(): boolean {
  return useSyncExternalStore(
    (cb) => subscribeKeyboard(() => cb()),
    isKeyboardOpen,
    () => false,
  );
}
