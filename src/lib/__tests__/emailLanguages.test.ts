import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';
import { describe, expect, it } from 'vitest';
import { languages, withEmailLanguage } from '@/lib/languages';
import { ENGLISH_VOICE, emailLanguage, languageInLink, storedText, voiceFor } from '../../../supabase/functions/_shared/email-say';
import { EMAIL_WORDS } from '../../../supabase/functions/_shared/email-words/index';

const FUNCTIONS = join(process.cwd(), 'supabase/functions');

/** Every English text an email or alert can say: `say('…')`, email subjects and the lists of saved wording. */
function emailTexts(): string[] {
  const found = new Set<string>();
  const literal = (n: ts.Node) => (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) ? n.text : null);
  const add = (n: ts.Node) => {
    if (ts.isConditionalExpression(n)) { add(n.whenTrue); add(n.whenFalse); return; }
    const text = literal(n);
    if (text) found.add(text);
  };
  const visit = (n: ts.Node) => {
    if (ts.isCallExpression(n) && ['say', 'email'].includes(n.expression.getText()) && n.arguments[0]) add(n.arguments[0]);
    if (ts.isVariableDeclaration(n) && n.initializer && ['INVITATIONS', 'STORED_WORDING', 'DAYS'].includes(n.name.getText())) {
      const inside = (m: ts.Node) => { const text = literal(m); if (text) found.add(text); ts.forEachChild(m, inside); };
      inside(n.initializer);
    }
    ts.forEachChild(n, visit);
  };
  for (const entry of readdirSync(FUNCTIONS, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile() || !/\.tsx?$/.test(entry.name) || /email-words|\/mcp$/.test(entry.parentPath)) continue;
    const source = readFileSync(join(entry.parentPath, entry.name), 'utf8');
    if (!/email-say|email-reader|email-voice|INVITATIONS|STORED_WORDING/.test(source) && entry.name !== 'email-say.ts') continue;
    visit(ts.createSourceFile(entry.name, source, ts.ScriptTarget.Latest, true, entry.name.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS));
  }
  return [...found];
}

const gaps = (text: string) => (text.match(/{{\w+}}/g) ?? []).sort().join();

describe('emails in every language', () => {
  const texts = emailTexts();

  it('covers every language the app offers', () => {
    const wanted = languages.map((l) => l.code).filter((code) => code !== 'en' && !code.startsWith('en-'));
    expect(texts.length).toBeGreaterThan(400);
    expect(Object.keys(EMAIL_WORDS).sort()).toEqual([...wanted].sort());
  });

  it.each(Object.keys(EMAIL_WORDS))('%s has every text, with its names and numbers', (lang) => {
    const words = EMAIL_WORDS[lang];
    expect(texts.filter((text) => !words[text]?.trim())).toEqual([]);
    expect(texts.filter((text) => gaps(words[text]) !== gaps(text))).toEqual([]);
    // These go straight into the email's HTML.
    expect(texts.filter((text) => /[<>]|&\w+;/.test(words[text]))).toEqual([]);
  });

  it('shows saved notifications in the reader\'s language and leaves people\'s own words alone', () => {
    const fr = EMAIL_WORDS.fr;
    const seen = (text: string) => storedText(text, fr, 'fr');
    expect(seen('Invitation accepted')).toBe(fr['Invitation accepted']);
    expect(seen('Sam declined your invitation.')).toBe(fr['{{name}} declined your invitation.'].replace('{{name}}', 'Sam'));
    expect(seen('A client declined your invitation.').toLowerCase()).toContain(fr['A client'].toLowerCase());
    const paid = seen('Sam paid £50.00 for the session on 5 Jan 2027.');
    expect(paid).toContain('5 janvier 2027');
    expect(paid).toContain('£50.00');
    const missing = seen('Please add: registration, bio, areas and languages, photo ID. Then we can finish checking it.');
    expect(missing).toContain([fr.registration, fr['bio, areas and languages'], fr['photo ID']].join(', '));
    expect(seen('I felt better after our call, thank you.')).toBe('I felt better after our call, thank you.');
    expect(storedText('Invitation accepted', undefined, 'en')).toBe('Invitation accepted');
  });

  it('writes times in the reader\'s own time zone and names it', () => {
    const at = '2027-01-05T15:00:00Z';
    expect(ENGLISH_VOICE.when(at)).toMatch(/5 January.*15:00.*UTC/);
    expect(voiceFor({ language: 'fr', timezone: 'Europe/Paris' }, EMAIL_WORDS.fr).when(at)).toMatch(/5 janvier.*16:00/);
    expect(voiceFor({ language: 'fr', timezone: 'Not/AZone' }, EMAIL_WORDS.fr).when(at)).toMatch(/15:00/);
    expect(ENGLISH_VOICE.when(null)).toBe('');
  });

  it('writes "your therapist" like any other words inside a sentence, and names as they are', () => {
    const connect = (therapist: string) => ENGLISH_VOICE.say('Connect with {{therapist}}', { therapist });
    expect(connect('Your therapist')).toBe('Connect with your therapist');
    expect(connect('Dr Osei')).toBe('Connect with Dr Osei');
    expect(ENGLISH_VOICE.say('{{therapist}} confirmed your session', { therapist: 'Your therapist' })).toBe('Your therapist confirmed your session');
    expect(ENGLISH_VOICE.say('Good news. {{therapist}} has accepted your request through Theralink.', { therapist: 'Your therapist' })).toContain('news. Your');
  });

  it('greets people with and without a name, and reads right to left where the language does', () => {
    expect(ENGLISH_VOICE.hi('Sam')).toBe('Hi Sam,');
    expect(ENGLISH_VOICE.hi('there')).toBe('Hello,');
    const ar = voiceFor({ language: 'ar', timezone: null }, EMAIL_WORDS.ar);
    expect([ar.lang, ar.dir, ar.start]).toEqual(['ar', 'rtl', 'right']);
  });

  it('understands the way devices name languages', () => {
    const ours = ['en', ...Object.keys(EMAIL_WORDS)];
    expect(['fr-FR', 'pt-PT', 'pt-BR', 'zh-HK', 'nb-NO', 'tl', 'en-US@POSIX', 'xx', '', null].map((c) => emailLanguage(c, ours)))
      .toEqual(['fr', 'pt-PT', 'pt', 'zh-TW', 'no', 'fil', 'en', 'en', 'en', 'en']);
  });

  it('carries the language on screen through a sign-in link', () => {
    const back = withEmailLanguage('https://theralinkapp.me/reset-password', 'pt-PT');
    expect(back).toBe('https://theralinkapp.me/reset-password?lang=pt-PT');
    const link = `https://example.test/verify?token=abc&type=recovery&redirect_to=${encodeURIComponent(back)}`;
    expect(languageInLink(link)).toBe('pt-PT');
    expect(languageInLink(undefined, `https://a.test/?next=${encodeURIComponent(link)}`)).toBe('pt-PT');
    expect(languageInLink('https://example.test/verify?token=abc')).toBeNull();
    expect(withEmailLanguage('https://theralinkapp.me/', 'en-GB')).toBe('https://theralinkapp.me/');
  });
});
