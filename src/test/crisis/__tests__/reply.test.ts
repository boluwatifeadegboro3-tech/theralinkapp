import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { buildCrisisReply, CRISIS_WORDS } from '../../../../supabase/functions/_shared/crisis-reply.ts';

const root = join(__dirname, '../../../..');
const reply = (over: Partial<Parameters<typeof buildCrisisReply>[0]> = {}) =>
  buildCrisisReply({ language: 'en', country: 'GB', category: 'self', hasTherapist: false, ...over });

describe('the fixed crisis reply', () => {
  it('gives the emergency number first, then every line, and says no one is watching', () => {
    const r = reply();
    expect(r.indexOf('999')).toBeGreaterThan(0);
    expect(r.indexOf('999')).toBeLessThan(r.indexOf('116123'));
    expect(r).toContain('Text 85258');
    expect(r).toContain('No one at Theralink is watching');
    expect(r).not.toContain('{{');
    expect(r).toMatch(/\[CHIPS\] Get help now \| I'm safe, just struggling$/);
  });
  it('points to local emergency services and the directory where numbers are not verified', () => {
    for (const country of [null, 'NG', 'ZZ']) {
      expect(reply({ country })).toContain('contact your local emergency services now');
      expect(reply({ country })).toContain('https://findahelpline.com');
    }
  });
  it('tells someone who may hurt another person to move away first', () => {
    expect(reply({ category: 'other' })).toMatch(/^If you might hurt someone, please move away/);
  });
  it('mentions the therapist only when there is one', () => {
    expect(reply()).not.toContain('therapist');
    expect(reply({ hasTherapist: true })).toContain('may not see it for hours or days');
  });
  it('speaks the language chosen, falling back to English', () => {
    expect(reply({ language: 'zh-TW' })).toContain(CRISIS_WORDS['zh-TW'].notWatched);
    expect(reply({ language: 'fr-CA' })).toContain(CRISIS_WORDS.fr.serious);
    expect(reply({ language: 'xx' })).toContain(CRISIS_WORDS.en.serious);
  });
  it('uses the same words as the app, in every language', () => {
    const dir = join(root, 'src/i18n/locales');
    for (const l of readdirSync(dir).filter((x) => x !== 'en-US')) {
      const s = JSON.parse(readFileSync(join(dir, l, 'support.json'), 'utf-8'));
      const d = s.chatContainer.crisisDialog;
      const c = s.crisisSupport;
      expect(CRISIS_WORDS[l], l).toEqual({
        serious: d.description, notWatched: d.notMonitored, therapist: d.therapistSent, moveAway: d.moveAway,
        emergency: c.disclaimer, danger: c.immediateDangerTitle, call: c.callLine, text: c.textLine, directory: c.directoryDescription,
      });
    }
  });
  it('is sent before the daily allowance, AI consent and any AI request', () => {
    const chat = readFileSync(join(root, 'supabase/functions/support-chat/index.ts'), 'utf-8');
    const at = (x: string) => { const i = chat.indexOf(x); expect(i, x).toBeGreaterThan(0); return i; };
    const sent = at('const reply = buildCrisisReply(');
    for (const later of ['checkRateLimit(`support-chat:day:', 'await requireAiConsent(', 'ai.gateway.lovable.dev']) expect(sent).toBeLessThan(at(later));
  });
});
