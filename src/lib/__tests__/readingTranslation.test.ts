import { webcrypto } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { invoke, rpc, saved, session } = vi.hoisted(() => {
  const saved = { rows: [] as { source_hash: string; translation: string }[] };
  return {
    invoke: vi.fn(),
    saved,
    session: { current: {} as object | null },
    rpc: vi.fn(async (_name: string, args: { p_language: string; p_hashes: string[] }) => ({ data: saved.rows.filter((r) => args.p_hashes.includes(r.source_hash)) })),
  };
});
vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc,
    functions: { invoke },
    auth: { getSession: async () => ({ data: { session: session.current } }) },
  },
}));

import { batchesOf, isEnglish, readingStatus, resetReading, retryReading, translationOf, wantTranslation } from '../readingTranslation';
import { isFaithful, numbersIn, validRequest } from '../../../supabase/functions/translate-reading/check';

const hash = async (text: string) => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))).map((b) => b.toString(16).padStart(2, '0')).join('');

describe('reading in another language', () => {
  beforeEach(() => { vi.stubGlobal('crypto', webcrypto); invoke.mockReset(); saved.rows = []; session.current = {}; });
  afterEach(resetReading);

  it('uses a saved translation without asking for a new one', async () => {
    saved.rows = [{ source_hash: await hash('Rest is allowed.'), translation: 'Le repos est permis.' }];
    wantTranslation('fr', 'Rest is allowed.');
    await vi.waitFor(() => expect(translationOf('fr', 'Rest is allowed.')).toBe('Le repos est permis.'));
    expect(invoke).not.toHaveBeenCalled();
    // Saved translations are looked up by fingerprint, never listed from the table.
    expect(rpc).toHaveBeenCalledWith('get_reading_translations', { p_language: 'fr', p_hashes: [await hash('Rest is allowed.')] });
  });

  it('translates what is not saved, once', async () => {
    invoke.mockResolvedValue({ data: { translations: ['Bonjour'] }, error: null });
    wantTranslation('fr', 'Hello there');
    wantTranslation('fr', 'Hello there');
    await vi.waitFor(() => expect(translationOf('fr', 'Hello there')).toBe('Bonjour'));
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('translate-reading', { body: { language: 'fr', texts: ['Hello there'] } });
    expect(readingStatus('fr')).toBe('idle');
  });

  it('keeps the English and says so when translation fails, then tries again', async () => {
    invoke.mockResolvedValueOnce({ data: { translations: null, unavailable: 'busy' }, error: null });
    wantTranslation('fr', 'Hello there');
    await vi.waitFor(() => expect(readingStatus('fr')).toBe('failed'));
    expect(translationOf('fr', 'Hello there')).toBeUndefined();
    invoke.mockResolvedValue({ data: { translations: ['Bonjour'] }, error: null });
    retryReading('fr');
    await vi.waitFor(() => expect(translationOf('fr', 'Hello there')).toBe('Bonjour'));
    expect(readingStatus('fr')).toBe('idle');
  });

  it('asks a signed-out reader to sign in instead of calling the service', async () => {
    session.current = null;
    wantTranslation('fr', 'Hello there');
    await vi.waitFor(() => expect(readingStatus('fr')).toBe('signin'));
    expect(invoke).not.toHaveBeenCalled();
  });

  it('keeps every batch within what the function accepts', () => {
    const batches = batchesOf([...Array.from({ length: 70 }, (_, i) => `Text ${i}`), 'x'.repeat(5000), 'y'.repeat(5000)]);
    expect(batches.flat()).toHaveLength(72);
    expect(batches.every((texts) => validRequest({ language: 'fr', texts }))).toBe(true);
  });

  it('knows English in all its forms', () => {
    expect([isEnglish('en'), isEnglish('en-US'), isEnglish('fr')]).toEqual([true, true, false]);
  });
});

describe('which translations may be shown', () => {
  it('reads digits in any script', () => {
    expect(numbersIn('٩٩٩ و ११६ १२३')).toEqual(['999', '116', '123']);
  });

  it('refuses one that loses, changes or adds a phone number', () => {
    expect(isFaithful('Call 999 now.', 'Appelez le 999 maintenant.')).toBe(true);
    expect(isFaithful('Call 999 now.', 'اتصل بالرقم ٩٩٩ الآن.')).toBe(true);
    expect(isFaithful('Call 999 now.', 'Appelez le 112 maintenant.')).toBe(false);
    expect(isFaithful('Call someone you trust.', 'Appelez le 112.')).toBe(false);
    expect(isFaithful('Breathe in for 4 counts.', 'Inspirez doucement.')).toBe(false);
  });

  it('refuses an empty or shortened one', () => {
    const english = 'If you are thinking about ending your life, please contact urgent help now and stay with someone you trust.';
    expect(isFaithful(english, '')).toBe(false);
    expect(isFaithful(english, undefined)).toBe(false);
    expect(isFaithful(english, "Demandez de l'aide.")).toBe(false);
  });

  it('refuses requests that are too large or malformed', () => {
    expect(validRequest({ language: 'fr', texts: ['x'.repeat(9000)] })).toBe(false);
    expect(validRequest({ language: 'fr', texts: [] })).toBe(false);
    expect(validRequest(null)).toBe(false);
  });
});
