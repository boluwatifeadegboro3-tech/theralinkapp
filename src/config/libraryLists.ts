/**
 * The Library without its full text: what is needed to list, search by title,
 * suggest and link reads. Import this, not libraryGuides, wherever the text of
 * a read is not shown. The published app holds only these finished lists (see
 * finishedLists in vite.config.ts); src/lib/guideText.ts fetches one read's
 * text when it is opened.
 */
import { LIBRARY_GUIDES, LIBRARY_SUBTOPICS, TOOL_ID_TO_GUIDE, type LibraryGuide } from './libraryGuides';
import { SEARCH_PHRASE_GUIDES } from './searchPhraseGuides';
import { HUMAN_WELLBEING_MAP, WELLBEING_TOPIC_GUIDES } from './humanWellbeingMap';

export type GuideListing = Omit<LibraryGuide, 'sections' | 'references' | 'faq' | 'talkPrompt'> & {
  /** How many references the read has. */
  sources: number;
};

const listing = ({ sections: _sections, references, faq: _faq, talkPrompt: _talkPrompt, ...rest }: LibraryGuide): GuideListing =>
  ({ ...rest, sources: references.length });

export const LIBRARY_LIST: GuideListing[] = LIBRARY_GUIDES.map(listing);
export const PHRASE_LIST: GuideListing[] = SEARCH_PHRASE_GUIDES.map(listing);
export const TOPIC_LIST: GuideListing[] = WELLBEING_TOPIC_GUIDES.map(listing);

/** Ordered subtopics for categories that group their reads. */
export const SUBTOPICS = LIBRARY_SUBTOPICS;

export const WELLBEING_AREAS = HUMAN_WELLBEING_MAP.map(({ id, title, category, topics }) => ({
  id, title, category, topics: topics.map((topic) => topic.title),
}));

/** Exercise id → the read that explains it. */
export const TOOL_READS: Record<string, { id: string; title: string }> = Object.fromEntries(
  [...TOOL_ID_TO_GUIDE].map(([tool, { id, title }]) => [tool, { id, title }]),
);
