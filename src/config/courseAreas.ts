import { LIBRARY_THEMES, areaPhoto } from './libraryThemes';
import { MOMENT_IMAGES } from '@/lib/momentImages';

export interface Course { id: string; name: string }

/**
 * The Library topic a course belongs to, found from its name because courses
 * live in the database. The first match wins, so the more particular come first.
 */
const AREA_BY_NAME: [RegExp, string][] = [
  [/home doesn.?t feel safe|self-harm/i, 'professional-help'],
  [/suicide|grief|a loss\b|still hurt/i, 'grief-loss'],
  [/gambling|addiction/i, 'habits-compulsions'],
  [/health worr|illness|pain\b|tiredness|menopause|hormone|appointment/i, 'health-illness'],
  [/parent|pregnan|adoption|holding it all together/i, 'parenting-caregiving'],
  [/friendship/i, 'friendships'],
  [/famil/i, 'family-childhood'],
  [/social anxiety|lonel/i, 'loneliness-connection'],
  [/boundar(y|ies) without/i, 'boundaries'],
  [/separating|jealous|closeness|betrayal|partner|relationship/i, 'relationships-love'],
  [/conflict|anger/i, 'anger-conflict'],
  [/study|exam/i, 'study-learning'],
  [/money/i, 'money-anxiety'],
  [/burn(t|ed)? ?out|wearing you down|between meetings/i, 'burnout-recovery'],
  [/working with your brain|focus/i, 'attention-neurodivergence'],
  [/sleep/i, 'sleep-rest'],
  [/your body/i, 'body-image'],
  [/panic|fears|phobia|anxiety/i, 'anxiety-fear'],
  [/overthink|rumination|intrusive|ocd/i, 'thought-patterns'],
  [/trauma|old things/i, 'trauma-recovery'],
  [/nothing feels like it matters|low mood|depress|feeling flat/i, 'low-mood'],
  [/good enough/i, 'perfectionism'],
  [/shame|self-(worth|esteem)|hard on yourself/i, 'self-worth'],
  [/belonging|who am i|new place/i, 'identity-belonging'],
  [/growing older|purpose/i, 'meaning-existential'],
  [/transition|decision/i, 'life-transitions'],
  [/overstimulated|overwhelm|stress/i, 'stress-overwhelm'],
  [/emotion/i, 'emotional-regulation'],
];

/** A course nobody has placed yet still shows, under "You". */
const UNPLACED = 'life-transitions';

export const courseArea = (name: string): string => AREA_BY_NAME.find(([words]) => words.test(name))?.[1] ?? UNPLACED;

/** The main course of a topic comes before the narrower ones. */
const MAIN = /^(anxiety basics|low mood|burnout|sleep that|overthinking|self-worth|trauma|emotional reg|emotional control|relationship stress|grief comes|loneliness|life transitions|pregnancy|living well)/i;
const mainFirst = <T extends Course>(courses: T[]): T[] => [...courses].sort((a, b) => Number(MAIN.test(b.name)) - Number(MAIN.test(a.name)));

const themeOf = (area: string) => LIBRARY_THEMES.find((th) => th.areas.includes(area));

/** One photo each, never the same one twice within a group while there are enough. */
export function coursePhotos(courses: Course[]): Map<string, string> {
  const photos = new Map<string, string>();
  const every = [...new Set(Object.values(MOMENT_IMAGES))];
  for (const theme of LIBRARY_THEMES) {
    const here = mainFirst(courses).filter((c) => themeOf(courseArea(c.name)) === theme);
    const used = new Set<string>();
    // The first course of a topic takes the topic's own photo.
    for (const c of here) {
      const own = areaPhoto(courseArea(c.name));
      if (own && !used.has(own)) { photos.set(c.id, own); used.add(own); }
    }
    for (const c of here) {
      if (photos.has(c.id)) continue;
      const next = every.find((p) => !used.has(p)) ?? every[used.size % every.length];
      photos.set(c.id, next); used.add(next);
    }
  }
  return photos;
}

/** The six groups with their courses in the order of the group's topics, leaving out a group that has none. */
export function coursesByTheme<T extends Course>(courses: T[]) {
  return LIBRARY_THEMES
    .map((theme) => {
      const inside = theme.areas.map((area) => ({ area, courses: mainFirst(courses).filter((c) => courseArea(c.name) === area) })).filter((x) => x.courses.length > 0);
      return { theme, areas: inside.map((x) => x.area), courses: inside.flatMap((x) => x.courses) };
    })
    .filter((g) => g.courses.length > 0);
}

/**
 * A few courses to start from: up to two for each topic the person is dealing
 * with, then one each from the everyday topics. No photo shows twice.
 */
export function pickCourses<T extends Course>(courses: T[], focusAreas: string[], everyday: string[], photos: Map<string, string>, count: number, taken: string[] = []): T[] {
  const ordered = mainFirst(courses);
  const nth = (area: string, i: number) => ordered.filter((c) => courseArea(c.name) === area)[i];
  const wanted = [...focusAreas.map((a) => nth(a, 0)), ...focusAreas.map((a) => nth(a, 1)), ...everyday.map((a) => nth(a, 0)), ...ordered.filter((c) => courseArea(c.name) !== 'professional-help')];
  const picked: T[] = [];
  const shown = new Set(taken);
  for (const c of wanted) {
    const photo = c && photos.get(c.id);
    if (!c || picked.includes(c) || (photo && shown.has(photo))) continue;
    picked.push(c);
    if (photo) shown.add(photo);
    if (picked.length === count) break;
  }
  return picked;
}
