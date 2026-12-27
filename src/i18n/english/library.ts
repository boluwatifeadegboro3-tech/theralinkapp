// English for the Library, which many people open straight from a search. It
// travels with that page, so neither they nor other visitors download more
// than they need.
import lifeExperiences from '../locales/en/lifeExperiences.json';
import tracks from '../locales/en/tracks.json';
// Only the exercises' names, for "Try this now"; the rest of tools.json is large.
import exerciseNames from './exerciseNames.json';
import { addEnglish } from '../index';

const sections = Object.fromEntries(Object.entries(exerciseNames).map(([section, names]) => [
  section, { tools: Object.fromEntries(Object.entries(names).map(([id, title]) => [id, { title }])) },
]));

addEnglish({ lifeExperiences, tracks, tools: { allToolsHub: { sections } } });
