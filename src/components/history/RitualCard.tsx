import { CheckinCard } from './CheckinCard';

/**
 * The evening ritual reads back exactly like a check-in: the questions that
 * were asked with the answers underneath.
 */
export function RitualCard({ entry, onOpen }: { entry: any; onOpen: () => void }) {
  return <CheckinCard entry={entry} onOpen={onOpen} />;
}
