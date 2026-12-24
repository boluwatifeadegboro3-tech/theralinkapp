import { describe, expect, it } from 'vitest';
import { sharedEntryGroup } from '@/lib/sharedEntries';

describe('sharedEntryGroup', () => {
  it('files journal entries and Moments under writing, although they are stored as check-ins', () => {
    expect(sharedEntryGroup({ kind: 'check_in', tool_type: 'journal' })).toBe('writing');
    expect(sharedEntryGroup({ kind: 'check_in', tool_type: 'moment' })).toBe('writing');
    expect(sharedEntryGroup({ kind: 'check_in', tool_type: null })).toBe('checkins');
  });
});
