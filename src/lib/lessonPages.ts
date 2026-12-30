import type { Module } from '@/components/tracks/types';
import { expandProgrammeEducation } from '@/lib/programmeEducation';

export interface PageExercise {
  name: string;
  purpose?: string;
  steps: string[];
}

export interface LessonPage {
  /** Used by the voice only, so a page already recorded is not recorded again. */
  number: number;
  title: string;
  content: string;
  exercise: PageExercise | null;
}

export interface LessonSource { citation: string; url?: string }

const toText = (value: unknown): string => {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value.map(toText).filter(Boolean).join('\n\n');
  return '';
};

const toSteps = (value: unknown): string[] =>
  (Array.isArray(value) ? value.map(toText) : toText(value).split(/\\n|\n/)).filter((line) => line.trim());

type Raw = Record<string, unknown>;
const isRaw = (value: unknown): value is Raw => !!value && typeof value === 'object';

function readPages(content: string): { pages: LessonPage[]; sources: LessonSource[] } | null {
  if (!content.trim().startsWith('{')) return null;
  try {
    const parsed = JSON.parse(content) as Raw;
    if (!Array.isArray(parsed.lessons)) return null;
    const pages = (parsed.lessons as unknown[]).filter(isRaw).map((raw, index): LessonPage => {
      const exercise = raw.exercise ?? raw.practice;
      return {
        number: typeof raw.number === 'number' ? raw.number : index + 1,
        title: toText(raw.title),
        content: toText(raw.content ?? raw.body ?? raw.text),
        exercise: isRaw(exercise) && typeof exercise.name === 'string'
          ? { name: exercise.name, purpose: toText(exercise.purpose) || undefined, steps: toSteps(exercise.instructions) }
          : null,
      };
    }).filter((page) => page.title || page.content);
    if (pages.length === 0) return null;
    const sources = (Array.isArray(parsed.references) ? (parsed.references as unknown[]) : [])
      .filter((r): r is Raw & { citation: string } => isRaw(r) && typeof r.citation === 'string')
      .map((r) => ({ citation: r.citation, url: typeof r.url === 'string' && r.url.startsWith('https://') ? r.url : undefined }));
    return { pages, sources };
  } catch {
    return null;
  }
}

/** Plain prose, or whatever readable prose is left in stored text that is broken, so raw data never shows. */
function readableProse(content: string): string {
  const raw = content.trim();
  if (!raw.startsWith('{') && !raw.startsWith('[')) return raw;
  const prose = raw.match(/"(?:content|text|body)"\s*:\s*"([^"]{20,})"/)?.[1];
  return prose ? prose.replace(/\\n/g, '\n') : '';
}

/**
 * The pages of a lesson. Lessons were written in slightly different shapes
 * over time (text or a list of paragraphs, with or without an exercise, or one
 * plain text with an action beside it); all of them come out the same here.
 */
export function lessonPages(module: Module): { pages: LessonPage[]; sources: LessonSource[] } {
  const content = expandProgrammeEducation(module.title, module.content_text || '', module.id);
  return readPages(content) ?? { pages: [{ number: 1, title: '', content: readableProse(content), exercise: null }], sources: [] };
}
