import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { LANGUAGE_NAMES, knownLanguage } from '../../../supabase/functions/_shared/language-names';
import { readyStep, safetySteps, unreviewedStep } from '../../../supabase/functions/generate-focus-plan/fixed-steps';
import { BRIEF_LANGUAGE_SCOPE, buildFallbackBrief, type BriefDataset } from '../../../supabase/functions/generate-session-prep/brief';
import { voiceInLanguage } from '../../../supabase/functions/_shared/email-voice';
import { parseGuideBrief } from '../sessionBrief';
import { appLanguageOf, languages } from '../languages';
import { stepAreaLabel } from '../lifeExperiences';

const others = languages.map((l) => l.code).filter((code) => !code.startsWith('en'));

/** AI functions that need no instruction, and why. */
const NO_INSTRUCTION: Record<string, string> = {
  'analyze-conversation': 'answers with fixed choices, translated where they are shown',
  'extract-memory-facts': 'writes in the language of the text it reads',
  'transcribe-checkin-audio': 'writes down what was said',
  'founder-copilot-briefing': 'for the Theralink team',
  'review-therapist-application': 'for the Theralink team',
  'generate-checkin-question': 'not used by the app',
  'generate-weekly-recap': 'not used by the app',
  'post-checkin-reflection': 'not used by the app',
  'recommend-regulation': 'not used by the app',
};

describe('what Theralink writes for people', () => {
  it('knows every app language by name, and no others', () => {
    expect(Object.keys(LANGUAGE_NAMES).sort()).toEqual(['en', ...others].sort());
  });

  it('reads a device code the way the app does', () => {
    for (const code of ['pt-PT', 'pt-pt', 'pt-BR', 'zh-HK', 'zh-Hant-TW', 'zh-CN', 'nb-NO', 'nn', 'tl-PH', 'fr-CA']) {
      expect(knownLanguage(code), code).toBe(appLanguageOf(code));
    }
  });

  it('tells every AI function that writes to people which language to use', () => {
    const root = 'supabase/functions';
    const missing = readdirSync(root, { withFileTypes: true })
      .filter((d) => d.isDirectory() && !d.name.startsWith('_'))
      .filter((d) => {
        const source = readdirSync(`${root}/${d.name}`).filter((f) => f.endsWith('.ts')).map((f) => readFileSync(`${root}/${d.name}/${f}`, 'utf8')).join('\n');
        return /ai\.gateway|_shared\/opus/.test(source) && !/language-names/.test(source) && !NO_INSTRUCTION[d.name];
      })
      .map((d) => d.name);
    expect(missing).toEqual([]);
  });

  it('says the steps nobody generates in every language', () => {
    const titles = (code: string) => [...safetySteps(code), unreviewedStep('hurt_myself_when_too_much', code), unreviewedStep('other', code), readyStep('sleep', code, new Set())]
      .flatMap((s) => [s.title, s.body]);
    const english = titles('en');
    for (const code of others) titles(code).forEach((text, i) => expect(text, `${code}: ${english[i]}`).not.toBe(english[i]));
  });

  it('picks a ready step that fits the area, and another once it is used', () => {
    const first = readyStep('sleep stopped working', 'fr', new Set());
    expect(first.category).toBe('sleep');
    expect(readyStep('sleep stopped working', 'fr', new Set([first.title])).title).not.toBe(first.title);
    expect(readyStep('mi jefe', 'es', new Set()).category).toBe('reflection');
  });

  it('keeps a brief in another language readable by the app', () => {
    const d: BriefDataset = {
      client: { name: 'Sam', goals: [] }, sinceLastSessionLabel: '', measurementSummary: { checkInCount90Days: 0, checkInsSinceLastSession: 0, dominantEmotionWords: [] },
      inTheirWords: [{ text: 'Je suis fatigué', source: 'Check-in', date: 'mar. 4 mars' }],
      practices: { sent: 1, completed: 0, overdue: ['Worry Tree (due Wed 5 Mar)'], items: [], overdueTitles: ['Worry Tree'] },
      toolsUsed: [], clientTopics: ['Ma sœur'], therapistTopics: [], carriedFromLastNote: [], plan: null,
      risk: { activeRiskFlags: [], recentResolvedRiskFlags: [], safeguardingAlerts: [] }, lowestDays: [], clinicalTimeline: [],
    };
    const { say } = voiceInLanguage('fr');
    const brief = parseGuideBrief(buildFallbackBrief(d, say))!;
    expect(brief.points.map((p) => p.title)).toEqual(['Ma sœur', say('Their latest words'), say('A practice not done yet')]);
    expect(brief.points[0].ask).toEqual([say('Where would you like to start with this?')]);
    expect(brief.changed).toEqual([]);
    expect(BRIEF_LANGUAGE_SCOPE).toContain('Point:');
  });

  it('names the area a step is for in the language on screen, and leaves typed areas alone', () => {
    const t = ((key: string) => `[${key}]`) as never;
    expect(stepAreaLabel(t, 'thoughts that scare me')).toBe('[lifeExperiences:items.thoughts_that_scare_me]');
    expect(stepAreaLabel(t, 'hurt myself when things get too much')).toBe('[lifeExperiences:items.hurt_myself_when_too_much]');
    expect(stepAreaLabel(t, 'Mi jefe')).toBe('Mi jefe');
  });
});
