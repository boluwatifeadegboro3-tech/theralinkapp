/**
 * Names and addresses of the public guides, for pages that only list them.
 * The published app holds the finished lists, not the guides' full text: the
 * build works them out in advance (see guideTitlesOnly in vite.config.ts).
 */
import { SEARCH_PHRASE_GUIDES } from './searchPhraseGuides';
import { areaLinks } from '../lib/publicLandings';

export interface GuideTitle { id: string; title: string }

export const GUIDE_QUESTIONS: GuideTitle[] = SEARCH_PHRASE_GUIDES.map(({ id, title }) => ({ id, title }));

export const GUIDE_AREAS: { area: GuideTitle; topics: GuideTitle[] }[] = areaLinks().map(({ area, topics }) => ({
  area: { id: area.id, title: area.title },
  topics: topics.map(({ id, title }) => ({ id, title })),
}));
