import { describe, it, expect, beforeEach } from 'vitest';
import { EMPTY_CRISIS_PLAN, hasCrisisPlan, readAnyLocalCrisisPlan, readLocalCrisisPlan, toCrisisPlan, writeLocalCrisisPlan } from '../crisisPlan';

describe('crisis plan on this device', () => {
  beforeEach(() => localStorage.clear());

  it('opens without an account check, and remembers it still needs saving', () => {
    const plan = { ...EMPTY_CRISIS_PLAN, supportContacts: [{ name: 'Ade', phone: '07000 000000' }] };
    expect(writeLocalCrisisPlan('u1', plan, true)).toBe(true);
    expect(readLocalCrisisPlan('u1')).toEqual({ plan, pending: true });
    expect(readAnyLocalCrisisPlan()?.supportContacts[0].name).toBe('Ade');
    expect(readLocalCrisisPlan('someone-else')).toBeNull();
  });

  it('uses a name that sign-out clears', () => {
    writeLocalCrisisPlan('u1', EMPTY_CRISIS_PLAN, false);
    expect(Object.keys(localStorage)[0].startsWith('theralink_draft_')).toBe(true);
  });

  it('survives damaged or older saved plans', () => {
    localStorage.setItem('theralink_draft_crisis_plan_u1', '{bad');
    expect(readLocalCrisisPlan('u1')).toBeNull();
    expect(toCrisisPlan({ warningSignals: 'x', supportContacts: [null, { name: 'A' }] }).supportContacts).toEqual([{ name: 'A', phone: '' }]);
    expect(hasCrisisPlan(EMPTY_CRISIS_PLAN)).toBe(false);
  });
});
