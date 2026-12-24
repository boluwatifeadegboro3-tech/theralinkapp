import { MOMENT_IMAGES } from './momentImages';

const PHOTOS = Object.values(MOMENT_IMAGES);

/**
 * A calm photo for each small circle in a row. The same key always gets the
 * same photo, and no two circles in one row share one.
 */
export function circlePhotos(keys: string[]): string[] {
  const used = new Set<number>();
  return keys.map((key) => {
    let h = 0;
    for (const ch of key) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    let i = h % PHOTOS.length;
    while (used.has(i) && used.size < PHOTOS.length) i = (i + 1) % PHOTOS.length;
    used.add(i);
    return PHOTOS[i];
  });
}
