import { describe, expect, it } from 'vitest';
import { LIBRARY_EXERCISES } from '@/config/exerciseLibrary';
import { isToolkitToolId } from '@/lib/toolkitTools';
import { keepsNothing } from '@/lib/privateExercises';
import { EXERCISES } from '../../../supabase/functions/_shared/exerciseCatalogue';
import { DESTINATIONS_BY_KEY } from '../../../supabase/functions/_shared/theralinkDestinations';

const LEFT_OUT = (id: string) => keepsNothing(id) || id === 'someone-ask-suicide';

describe('the exercises the check-in and Today\'s focus can suggest', () => {
  const items = EXERCISES.flatMap((g) => g.items);
  it('are all the written exercises, by their real names, except the private ones', () => {
    expect(items.map(([id]) => id).sort()).toEqual(Object.keys(LIBRARY_EXERCISES).filter((id) => isToolkitToolId(id) && !LEFT_OUT(id)).sort());
    for (const [id, title] of items) expect(title).toBe(LIBRARY_EXERCISES[id].title);
  });
  it('each open their own page in the Toolkit', () => {
    for (const [id] of items) expect(DESTINATIONS_BY_KEY[`ex_${id}`].route).toBe(`/tools?tool=${id}`);
  });
});
