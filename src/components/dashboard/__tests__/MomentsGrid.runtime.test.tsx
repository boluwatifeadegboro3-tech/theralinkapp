import { describe, expect, it, vi } from 'vitest';
import { render } from '@/test/test-utils';

vi.mock('@/hooks/useFocusAreas', () => ({ useFocusAreas: () => ({ ids: [], loading: false }) }));
vi.mock('@/hooks/useAdaptiveOrder', () => ({ useAdaptiveOrder: () => ({ recordUse: vi.fn(), sortByUse: <T,>(items: T[]) => items }) }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));
vi.mock('@/lib/momentImages', () => ({ momentImageForPath: () => undefined }));
vi.mock('@/components/emergency/spiral-v2', () => ({ SpiralSessionModal: () => null }));

import { MomentsGrid } from '../MomentsGrid';

describe('dashboard Moment icon regression', () => {
  it.each([false, true])('renders every real Moment icon without a missing import (compact=%s)', compact => {
    // No photos and no loading state: every icon, including both Heart
    // references that caused the reported crash, must really be rendered.
    expect(() => render(<MomentsGrid compact={compact} />)).not.toThrow();
  });
});