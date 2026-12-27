import { expect, it } from 'vitest';
import names from '../english/exerciseNames.json';
import tools from '../locales/en/tools.json';

it('the exercise names the Library carries are the real ones', () => {
  const real = Object.fromEntries(Object.entries(tools.allToolsHub.sections).map(([section, s]) => [
    section, Object.fromEntries(Object.entries('tools' in s ? s.tools : {}).map(([id, t]) => [id, (t as { title: string }).title])),
  ]).filter(([, t]) => Object.keys(t as object).length));
  expect(names).toEqual(real);
});
