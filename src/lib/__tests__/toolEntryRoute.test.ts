import { describe, it, expect } from 'vitest';
import { toolEntryRoute, toolRouteInfo } from '@/lib/toolRoutes';
import i18n from '@/i18n';

describe('toolEntryRoute', () => {
  it('opens the exact guide for a saved guide reflection', () => {
    expect(toolEntryRoute('/library', 'library_guide_reflection', { guide_id: 'sleep-basics' }, 'e1')).toBe('/library?guide=sleep-basics&entryId=e1');
  });
  it('keeps the exact tool and entry for a saved exercise', () => {
    expect(toolEntryRoute('/tools?tool=worry-tree', 'worry_tree', {}, 'e2')).toBe('/tools?tool=worry-tree&entryId=e2');
  });
  it('saved boundary and grounding writing opens the exact Moment rather than an invented Toolkit tool', () => {
    expect(toolRouteInfo(i18n.t, 'saying_no_words').route).toBe('/moments/saying-no');
    expect(toolRouteInfo(i18n.t, 'faraway_anchors').route).toBe('/moments/faraway');
    expect(toolRouteInfo(i18n.t, 'moment_low').route).toBe('/moments/low');
    expect(toolEntryRoute(toolRouteInfo(i18n.t, 'control_circle').route, 'control_circle', {}, 'saved-control')).toBe('/moments/control-everything?entryId=saved-control');
  });
});
