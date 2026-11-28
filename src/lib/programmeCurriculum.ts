import readingPlan from '@/config/programmeCurriculumReadings.json';
import studyNotes from '@/config/programmeStudyNotes.json';
import { LIBRARY_GUIDES } from '@/config/libraryGuides';
import { ANXIETY_INTRO_TEACHING } from '@/config/programmeTeachingOverrides';

interface Reading { guideId: string; sectionIndex: number }
interface CurriculumModule {
  programme: string;
  moduleTitle: string;
  courseIntroduction: boolean;
  lessons: { title: string; readings: Reading[] }[];
}
export const PROGRAMME_CURRICULUM = readingPlan as Record<string, CurriculumModule>;
const notes = studyNotes as Record<string, string>;
const guides = new Map(LIBRARY_GUIDES.map(guide => [guide.id, guide]));

function asText(value: unknown): string {
  if (typeof value === 'string') return value;
  return Array.isArray(value) ? value.map(asText).filter(Boolean).join('\n\n') : '';
}

/** Fixed editorial assignments, never inferred from user data or a runtime search. */
export function expandMatchedCurriculum(moduleId: string, moduleTitle: string, content: string): string | undefined {
  const curriculum = PROGRAMME_CURRICULUM[moduleId];
  if (!curriculum || curriculum.moduleTitle !== moduleTitle) return undefined;
  try {
    const parsed = JSON.parse(content);
    if (!Array.isArray(parsed.lessons)) return undefined;
    const citations = new Set<string>();
    parsed.lessons = parsed.lessons.map((lesson: Record<string, unknown>, index: number) => {
      const match = curriculum.lessons[index];
      if (!match || lesson.title !== match.title) return lesson;
      const correction = curriculum.programme === 'Anxiety Basics' && moduleTitle === 'What Is Anxiety?' && typeof lesson.title === 'string'
        ? ANXIETY_INTRO_TEACHING[lesson.title] : undefined;
      const original = correction?.content ?? asText(lesson.content);
      if (!original || original.includes('\n\nFurther reading:')) return lesson;
      if (original.split(/\s+/).length >= 240) return lesson;
      const sections = match.readings.flatMap(reading => {
        const guide = guides.get(reading.guideId);
        const section = guide?.sections[reading.sectionIndex];
        if (!guide || !section) return [];
        guide.references.forEach(citation => citations.add(citation));
        return [`Further reading: ${guide.title}\n${section.heading}\n${section.body}`];
      });
      if (sections.length === 0) return lesson;
      const introduction = index === 0 && curriculum.courseIntroduction ? notes[curriculum.programme] : undefined;
      return { ...lesson, ...(correction ? { title: correction.title } : {}), content: [original, introduction, ...sections].filter(Boolean).join('\n\n') };
    });
    const existing = Array.isArray(parsed.references) ? parsed.references : [];
    const existingCitations = new Set(existing.map((reference: { citation?: string }) => reference.citation));
    parsed.references = [...existing, ...Array.from(citations).filter(citation => !existingCitations.has(citation)).map(citation => ({ citation }))];
    return JSON.stringify(parsed);
  } catch { return undefined; }
}