import { describe, it, expect } from 'vitest';
import { cleanCrisisRows, countryFlag, emergencyNumberFor, isShownInVerifiedPanel, rowsForCountry, telHref, toCountryCode, urgentLines, type CrisisRow } from '../crisisDirectory';

const row = (country: string | null, title: string, phone: string | null, extra: Partial<CrisisRow> = {}): CrisisRow =>
  ({ id: `${country}-${title}`, country, title, description: null, phone, url: null, is_global: false, ...extra });

describe('crisis directory', () => {
  it('matches the stored country name to the code the picker uses', () => {
    const rows = [row('Nigeria', 'SURPIN', '1'), row('Ghana', 'MHA', '2')];
    expect(rowsForCountry(rows, 'NG').map((r) => r.title)).toEqual(['SURPIN']);
    expect(rowsForCountry(rows, 'Nigeria')).toHaveLength(1);
    expect(rowsForCountry(rows, null)).toEqual([]);
    expect(['UK', 'UAE', 'Turkey', 'South Korea', 'nowhere'].map(toCountryCode)).toEqual(['GB', 'AE', 'TR', 'KR', null]);
    expect(countryFlag('Turkey')).not.toBe('');
  });

  it('keeps the + on international numbers so they connect', () => {
    expect(telHref('+234 806 210')).toBe('tel:+234806210');
    expect(telHref('116 123')).toBe('tel:116123');
    expect(telHref('*4141')).toBe('tel:*4141');
  });

  it('replaces retired numbers, hides wrong ones and drops repeats', () => {
    const cleaned = cleanCrisisRows([
      row('South Korea', 'Old line', '1393'),
      row('Turkey', 'Appointments', '182'),
      row('Canada', 'Talk Suicide Canada', '1-833-456-4566'),
      row('Global', 'findahelpline.com', null, { url: 'https://findahelpline.com/', is_global: true }),
      row('Global', 'Findahelpline.com', null, { id: 'x', url: 'https://www.findahelpline.com', is_global: true }),
    ]);
    expect(cleaned.map((r) => r.phone)).toEqual(['109', '988', null]);
  });

  it('swaps every stored number we checked and found out of date', () => {
    const stored: [string, string, string][] = [
      ['Singapore', '1800 221 4444', '1767'], ['Malaysia', '+60 3 7956 8145', '03-7627 2929'], ['Japan', '03 5774 0992', '0800-300-8355'],
      ['Indonesia', '+62 21 7884 5555', '119'], ['Egypt', '+20 762 1602', '16328'], ['China', '010-82951332', '12356'],
      ['Chile', '600 360 7777', '*4141'], ['India', '9152987821', '14416'], ['Portugal', '213 544 545', '1411'], ['New Zealand', '0800 543 354', '1737'],
      ['Spain', '717 003 717', '024'], ['France', '09 72 39 40 50', '3114'], ['Ghana', '+233 302 662 626', '0800 678 678'],
      ['Vietnam', '1800 599 920', '096 306 1414'], ['Saudi Arabia', '920033360', '937'], ['Philippines', '0917 558 4673', '0917 899 8727'],
      ['Thailand', '02 713 6793', '1323'],
    ];
    for (const [country, old, now] of stored) expect(cleanCrisisRows([row(country, 'Old', old)])[0].phone, country).toBe(now);
  });

  it('gives the emergency number only for countries we have confirmed', () => {
    expect(['GB', 'US', 'CA', 'AU', 'FR', 'NG', 'JP'].map(emergencyNumberFor)).toEqual(['999', '911', '911', '000', '112', '112', null]);
    expect(['IN', 'NZ', 'KE', 'MY', 'PH', 'GH'].map(emergencyNumberFor)).toEqual(['112', '111', '999', '999', '911', '112']);
  });

  it('does not repeat numbers the verified panel already lists', () => {
    expect(isShownInVerifiedPanel(row('United Kingdom', 'Samaritans', '116 123'), 'GB')).toBe(true);
    expect(isShownInVerifiedPanel(row('United Kingdom', 'Other', '0800 1'), 'GB')).toBe(false);
  });

  it('always has a number to call, even when nothing has loaded', () => {
    expect(urgentLines([], null).map((l) => l.phone)).toEqual(['112']);
    expect(urgentLines([], 'United Kingdom').map((l) => l.phone)).toEqual(['116 123', '111', '999']);
    expect(urgentLines([row('Kenya', 'Emergency Services', '999'), row('Kenya', 'Befrienders Kenya', '+254 1')], 'KE').map((l) => l.phone)).toEqual(['+254 1', '999']);
  });
});
