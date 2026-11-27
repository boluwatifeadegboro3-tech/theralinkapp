import { describe, it, expect } from 'vitest';
import { toolEntryRoute } from '@/lib/toolRoutes';

describe('toolEntryRoute', () => {
  it('opens the exact guide for a saved guide reflection', () => {
    expect(toolEntryRoute('/library', 'library_guide_reflection', { guide_id: 'sleep-basics' }, 'e1')).toBe('/library?guide=sleep-basics&entryId=e1');
  });
  it('keeps the exact tool and entry for a saved exercise', () => {
    expect(toolEntryRoute('/tools?tool=worry-tree', 'worry_tree', {}, 'e2')).toBe('/tools?tool=worry-tree&entryId=e2');
  });
});
