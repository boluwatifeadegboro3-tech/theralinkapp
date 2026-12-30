import { describe, expect, it } from 'vitest';
import studyNotes from '@/config/programmeStudyNotes.json';
import { AREA_SHORT, LIBRARY_THEMES } from '@/config/libraryThemes';
import { courseArea, coursePhotos, coursesByTheme, pickCourses } from '@/config/courseAreas';

// Courses are kept in the database; these are the ones added there besides the ones with study notes.
const ADDED = ['Adoption and fostering: building a family', 'After a betrayal', 'After losing someone to suicide', 'Belonging as yourself', 'Building Self-Esteem', 'Facing fears and phobias', 'Growing older with purpose', "Health worries that won't settle", 'Healthy Relationships & Boundaries', 'Intrusive thoughts and OCD', 'Jealousy and insecurity in love', 'Living well with long-term illness and pain', 'Living with long-term tiredness', 'Making peace with your body', 'Menopause, hormones and mood', 'Parenting a teenager', 'Pregnancy and early parenthood', 'Recovering from self-harm', 'Separating well: the end of a long relationship', 'Sex and closeness without pressure', 'Shame, guilt and being too hard on yourself', 'Sleep & Rest', 'Study pressure and exam stress', 'Understanding Low Mood & Depression', 'Understanding and easing panic attacks', 'When gambling has taken hold', "When home doesn't feel safe", 'When work is wearing you down', 'Working with your brain'];
const courses = [...Object.keys(studyNotes), ...ADDED].sort().map((name) => ({ id: name, name }));

describe('where each course belongs', () => {
  it.each([
    ['Sleep that comes more easily', 'sleep-rest'], ['Easing social anxiety', 'loneliness-connection'], ['Anxiety Basics', 'anxiety-fear'],
    ['Boundaries without guilt', 'boundaries'], ['After losing someone to suicide', 'grief-loss'], ['Recovering from self-harm', 'professional-help'],
    ["When home doesn't feel safe", 'professional-help'], ['Old family patterns, present body', 'family-childhood'], ['Relationship Stress', 'relationships-love'],
    ['Overthinking & Rumination', 'thought-patterns'], ['When money is tight and the body feels it', 'money-anxiety'], ['When work is wearing you down', 'burnout-recovery'],
    ["When you're burnt out and can't tell anyone", 'burnout-recovery'], ['When nothing feels like it matters', 'low-mood'], ['Working with your brain', 'attention-neurodivergence'],
  ])('%s', (name, area) => expect(courseArea(name)).toBe(area));

  it('places every known course by its own words, in a real topic', () => {
    const unplaced = courses.filter((c) => courseArea(c.name) === courseArea('zzz')).map((c) => c.name);
    expect(unplaced).toEqual(["A big decision you can't un-make", 'Life Transitions & Uncertainty']);
    for (const c of courses) expect(AREA_SHORT[courseArea(c.name)]).toBeTruthy();
  });

  it('shows every course once, and no photo twice in a group', () => {
    const photos = coursePhotos(courses);
    const groups = coursesByTheme(courses);
    expect(groups.map((g) => g.theme.id)).toEqual(LIBRARY_THEMES.map((t) => t.id));
    expect(groups.flatMap((g) => g.courses)).toHaveLength(courses.length);
    for (const g of groups) expect(new Set(g.courses.map((c) => photos.get(c.id))).size).toBe(g.courses.length);
  });

  it('starts with the person\'s own topics and never offers a safety course unasked', () => {
    const photos = coursePhotos(courses);
    const names = (focus: string[]) => pickCourses(courses, focus, ['anxiety-fear', 'low-mood', 'sleep-rest', 'stress-overwhelm', 'grief-loss'], photos, 5).map((c) => courseArea(c.name));
    expect(names(['relationships-love'])[0]).toBe('relationships-love');
    expect(pickCourses(courses, ['burnout-recovery'], [], photos, 1)[0].name).toBe('Burnout & Mental Fatigue');
    expect(names([])).toEqual(['anxiety-fear', 'low-mood', 'sleep-rest', 'stress-overwhelm', 'grief-loss']);
  });
});
