import { useMemo } from 'react';
import { NeedFinder, type FinderItem } from '@/components/toolkit/NeedFinder';
import { useTranslation } from 'react-i18next';

type TrackLike = { id: string; name: string; description?: string | null };

/**
 * The only entry helper on Guided Tracks: the person writes what they are
 * going through and gets back the one or two programmes that fit.
 */
export function TrackFinder({ tracks, onSelect }: { tracks: TrackLike[]; onSelect: (trackId: string) => void }) {
  const { t } = useTranslation('tracks');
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
        heading={t('trackFinder.heading')}
        placeholder={t('trackFinder.placeholder')}
        items={items}
        emptyText={t('trackFinder.emptyText')}
        openLabel={t('trackFinder.openLabel')}
        onOpen={(item) => onSelect(item.id)}
      />
    </div>
  );
}
