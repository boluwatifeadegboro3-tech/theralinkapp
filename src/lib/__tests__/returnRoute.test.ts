import { describe, expect, it } from 'vitest';
import { safeReturnRoute, withReturnRoute } from '../returnRoute';

describe('practice return destinations', () => {
  it('keeps the exact picker selection and anchor', () => {
    expect(safeReturnRoute('/toolkit?section=anxious-now#choices')).toBe('/toolkit?section=anxious-now#choices');
    expect(withReturnRoute('/moments/ground?entryId=123', '/dashboard?calm=1')).toBe('/moments/ground?entryId=123&returnTo=%2Fdashboard%3Fcalm%3D1');
  });
  it('cannot redirect an escape control to another site', () => {
    expect(safeReturnRoute('//evil.example')).toBeNull();
    expect(safeReturnRoute('/\\evil.example')).toBeNull();
    expect(safeReturnRoute('/missing-page')).toBeNull();
    expect(withReturnRoute('/moments/ground', 'https://evil.example')).toBe('/moments/ground');
  });
});
