import { describe, expect, it } from 'vitest';
import type { TFunction } from 'i18next';
import { toolRouteInfo } from '../toolRoutes';

// Echo the key so the test sees which translation is looked up.
const t = ((key: string) => `T:${key}`) as unknown as TFunction;

describe('toolRouteInfo labels', () => {
  it('uses the translated Toolkit title for exercises saved under their own name', () => {
    expect(toolRouteInfo(t, 'grief_and_life').label).toMatch(/^T:tools:allToolsHub\.sections\.[a-z-]+\.tools\.grief-and-life\.title$/);
  });

  it('still shows a readable name for anything unknown', () => {
    expect(toolRouteInfo(t, 'something_new').label).toBe('Something new');
  });
});

describe('written library exercises in saved work', () => {
  it('shows the exercise title and opens the exercise', () => {
    const info = toolRouteInfo(t, 'lib_grief_wave_plan');
    expect(info.label).toBe('When a wave of grief comes');
    expect(info.route).toBe('/tools?tool=grief-wave-plan');
  });
});
