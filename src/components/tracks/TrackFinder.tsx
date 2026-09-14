import { useMemo } from 'react';
import { NeedFinder, type FinderItem } from '@/components/toolkit/NeedFinder';

type TrackLike = { id: string; name: string; description?: string | null };

/**
 * The only entry helper on Guided Tracks: the person writes what they are
 * going through and gets back the one or two programmes that fit.
 */
export function TrackFinder({ tracks, onSelect }: { tracks: TrackLike[]; onSelect: (trackId: string) => void }) {
  const items = useMemo<FinderItem[]>(
    () =>
      tracks.map((track) => ({
        id: track.id,
        title: track.name,
        detail: track.description ?? '',
        text: `${track.name} ${track.description ?? ''}`,
      })),
    [tracks],
  );

  return (
    <div className="mb-6">
      <NeedFinder
        heading="Tell us what you're going through right now"
        placeholder="For example: I keep waking up dreading work"
        items={items}
        emptyText="Nothing matched those words yet. Try naming the feeling, like anxious, grieving or burnt out."
        openLabel="Open this track"
        onOpen={(item) => onSelect(item.id)}
      />
    </div>
  );
}
