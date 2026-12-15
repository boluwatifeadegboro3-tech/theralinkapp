import anxietyPhoto from '@/assets/topic-anxiety.webp';
import lowMoodPhoto from '@/assets/topic-low-mood.webp';
import burnoutPhoto from '@/assets/topic-burnout.webp';
import sleepPhoto from '@/assets/topic-sleep.webp';
import griefPhoto from '@/assets/topic-grief.webp';
import lakePhoto from '@/assets/auth-forest-lake.webp';
import riverPhoto from '@/assets/auth-misty-river.webp';
import overthinkingPhoto from '@/assets/topic-overthinking.webp';
import groundingPhoto from '@/assets/topic-grounding.webp';
import valleyPhoto from '@/assets/home-valley.webp';
import mistyForestPhoto from '@/assets/landing-forest.webp';
import sunlitForestPhoto from '@/assets/landing-hero-forest.webp';
import stonesPhoto from '@/assets/focus-stones.webp';
import hillsPhoto from '@/assets/circle-hills.webp';
import cosyPhoto from '@/assets/circle-everyday.webp';

/** Core programmes shown as photo cards, matched to real programme names. */
export const FEATURED_PROGRAMMES: { match: RegExp; photo: string }[] = [
  { match: /^anxiety/i, photo: anxietyPhoto },
  { match: /^low mood/i, photo: lowMoodPhoto },
  { match: /^burnout/i, photo: burnoutPhoto },
  { match: /^trauma/i, photo: lakePhoto },
];

export const EXTRA_PROGRAMME_PHOTOS = [sleepPhoto, griefPhoto, riverPhoto, hillsPhoto, groundingPhoto, overthinkingPhoto, valleyPhoto, mistyForestPhoto, sunlitForestPhoto, stonesPhoto, cosyPhoto];

type NamedTrack = { id: string; name: string };

/** The same photo for a programme everywhere: featured photo by name, otherwise a stable pick from the extras. */
export function programmePhotoMap<T extends NamedTrack>(tracks: T[]): Map<string, string> {
  const map = new Map<string, string>();
  for (const f of FEATURED_PROGRAMMES) {
    const t = tracks.find((tr) => f.match.test(tr.name));
    if (t && !map.has(t.id)) map.set(t.id, f.photo);
  }
  let i = 0;
  for (const t of tracks) {
    if (map.has(t.id)) continue;
    map.set(t.id, EXTRA_PROGRAMME_PHOTOS[i % EXTRA_PROGRAMME_PHOTOS.length]);
    i++;
  }
  return map;
}

/** Featured programmes (in featured order) that exist in the given list. */
export function featuredProgrammes<T extends NamedTrack>(tracks: T[]): T[] {
  return FEATURED_PROGRAMMES
    .map((f) => tracks.find((tr) => f.match.test(tr.name)))
    .filter((x): x is T => Boolean(x));
}
