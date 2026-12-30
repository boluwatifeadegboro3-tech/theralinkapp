import { coursePhotos } from '@/config/courseAreas';
/** Core programmes, matched to real programme names. */
const FEATURED_PROGRAMMES: RegExp[] = [
  /^anxiety/i,
  /^low mood/i,
  /^burnout/i,
  /^trauma/i,
];

type NamedTrack = { id: string; name: string };

/** The same photo for a programme everywhere: the one it has in the Library. */
export const programmePhotoMap = (tracks: NamedTrack[]): Map<string, string> => coursePhotos(tracks);

/** Featured programmes (in featured order) that exist in the given list. */
export function featuredProgrammes<T extends NamedTrack>(tracks: T[]): T[] {
  return FEATURED_PROGRAMMES
    .map((f) => tracks.find((tr) => f.test(tr.name)))
    .filter((x): x is T => Boolean(x));
}
