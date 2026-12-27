import type { TFunction } from 'i18next';
import { supabase } from '@/integrations/supabase/client';
import {
  MOOD_WORDS, ACUTE_DISTRESS_WORDS, MILD_NEGATIVE_WORDS, STEADY_WORDS, BASE_WORDS, WORD_SETS,
  MOOD_WORD_KEYS, OPTION_LABEL_KEYS, type CheckInAnalysis, type TimeBand,
} from './constants';

export const unique = <T,>(items: T[]) => Array.from(new Set(items));

export function clampScore(n: number) {
  return Math.max(1, Math.min(10, Math.round(n)));
}

/** Words offered on step 2, shaped by what the person wrote on step 1. */
export function moodWordsFor(analysis: CheckInAnalysis | null): string[] {
  const toned = analysis ? (WORD_SETS[analysis.tone] ?? []) : [];
  const suggested = analysis?.moodWords ?? [];
  return unique([...suggested, ...toned, ...BASE_WORDS, ...MOOD_WORDS]).slice(0, 12);
}

/** True when the answers so far read as emotional or physical distress. */
export function distressSignal(words: string[], analysis: CheckInAnalysis | null): boolean {
  const lower = words.map((w) => w.toLowerCase().trim());
  if (lower.some((w) => STEADY_WORDS.some((s) => w.includes(s)))) return false;
  if (lower.some((w) => ACUTE_DISTRESS_WORDS.some((d) => w.includes(d)))) return true;
  // A single common, mild word (e.g. "tired") isn't itself a signal — but
  // two or more stacked together is worth a gentle deeper check.
  const mildHits = lower.filter((w) => MILD_NEGATIVE_WORDS.some((d) => w.includes(d)));
  if (new Set(mildHits).size >= 2) return true;
  if (!analysis) return false;
  return analysis.tone === 'anxious';
}

export function moodWordLabel(t: TFunction, word: string): string {
  const slug = MOOD_WORD_KEYS[word];
  return slug ? t(`checkInFlow.moodWords.${slug}`) : word;
}

export function optionLabel(t: TFunction, text: string): string {
  const slug = OPTION_LABEL_KEYS[text];
  return slug ? t(`checkInFlow.optionLabels.${slug}`) : text;
}

/** The sentence stem is only worth asking when there is something to unpack. */
export function needsSentenceStep(distressed: boolean, analysis: CheckInAnalysis | null, openingText: string): boolean {
  if (distressed) return true;
  if (analysis?.tone === 'mixed') return true;
  // Only when there's essentially nothing to go on yet — a normal short
  // answer ("tired, long day") shouldn't itself force another step.
  return openingText.trim().length < 12;
}

export function analyzeCheckInText(text: string): CheckInAnalysis {
  const lower = text.toLowerCase();
  const has = (terms: string[]) => terms.some((term) => lower.includes(term));
  const moodWords: string[] = [];
  const bodyZones: string[] = [];
  const themes: string[] = [];
  let moodInt = 5;
  let stressInt = 4;
  let tone: CheckInAnalysis['tone'] = 'mixed';

  if (has(['anxious', 'anxiety', 'panic', 'worried', 'worry', 'overthink', 'overthinking', 'spiral', 'nervous'])) {
    moodWords.push('anxious', 'restless');
    themes.push('worry', 'overthinking');
    moodInt -= 1;
    stressInt += 4;
    tone = 'anxious';
  }
  if (has(['sad', 'low', 'depressed', 'empty', 'hopeless', 'cry', 'grief', 'loss', 'heavy'])) {
    moodWords.push('heavy', 'raw');
    themes.push('heaviness');
    moodInt -= 3;
    stressInt += 1;
    tone = 'low';
  }
  if (has(['angry', 'mad', 'irritated', 'frustrated', 'rage', 'resentful'])) {
    moodWords.push('raw', 'restless');
    themes.push('frustration');
    moodInt -= 2;
    stressInt += 3;
    tone = 'angry';
  }
  if (has(['tired', 'exhausted', 'burnt out', 'burned out', 'drained', 'no energy', 'fatigue'])) {
    moodWords.push('tired', 'heavy');
    themes.push('depletion');
    moodInt -= 2;
    stressInt += 2;
    tone = 'tired';
  }
  if (has(['good', 'better', 'calm', 'relieved', 'grateful', 'proud', 'win', 'hopeful', 'lighter'])) {
    moodWords.push('lighter', 'grateful');
    themes.push('relief');
    moodInt += 3;
    stressInt -= 2;
    tone = 'positive';
  }
  // Only parts of the body the person names. A feeling never adds one: this is
  // saved with the check-in, and a therapist may read it.
  if (/\b(headaches?|migraines?|my head)\b/.test(lower)) bodyZones.push('head');
  if (/\b(chest|throat|heart (is |was )?(racing|pounding)|short of breath|can'?t breathe)\b/.test(lower)) bodyZones.push('throat_chest');
  if (/\b(stomach|tummy|belly|nausea|nauseous|butterflies)\b/.test(lower)) bodyZones.push('stomach');
  if (/\b(shoulders?|my neck|upper back|my back|back ?ache)\b/.test(lower)) bodyZones.push('shoulders');
  if (/\b(my hands|hands (are|were|keep|kept)|fingers)\b/.test(lower)) bodyZones.push('hands');
  if (/\b(my legs|restless legs|my feet)\b/.test(lower)) bodyZones.push('legs');

  const cleanedMoods = unique(moodWords).filter((m) => MOOD_WORDS.includes(m)).slice(0, 6);
  return {
    moodWords: cleanedMoods,
    bodyZones: unique(bodyZones).slice(0, 6),
    moodInt: text.trim() ? clampScore(moodInt) : null,
    stressInt: text.trim() ? clampScore(stressInt) : null,
    themes: unique(themes).slice(0, 4),
    tone,
  };
}

/** Lets the check-in work out which day "tomorrow" was. */
export function localTimezone(): string | undefined {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch {
    return undefined;
  }
}

export function getTimeBand(): TimeBand {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  if (h < 22) return 'evening';
  return 'late_night';
}

// --- Adaptive opening question ------------------------------------------
// Deterministic fallback used only when the AI-driven converse-checkin call
// errors or times out; the primary flow is already focus-area-aware. The
// unused edge function generate-checkin-question rotates through every
// stored focus area and composes a real question via AI - it could replace
// this keyword-bucket approach entirely, but hasn't been wired in or tested
// against a live backend. Left as a known follow-up rather than swapped in
// blind.
export function openingQuestionFor(t: TFunction, lifeContext: string[], band: TimeBand): string {
  const ctx = lifeContext.map((s) => s.toLowerCase()).join(' ');
  const has = (kw: string[]) => kw.some((k) => ctx.includes(k));
  const q = (key: string) => t(`checkInFlow.openingQuestions.${key}`);
  // Collect every question that fits this person's focus, then rotate so the
  // same fallback question is not shown on every check-in.
  const options: string[] = [];
  const push = (key: string) => { const v = q(key); if (!options.includes(v)) options.push(v); };

  if (has(['grief', 'loss', 'bereave', 'missing', 'passed away', 'died', 'death'])) {
    push(band === 'morning' ? 'griefMorning' : band === 'afternoon' ? 'griefAfternoon' : band === 'late_night' ? 'griefLateNight' : 'griefDefault');
  }
  if (has(['burnout', 'burnt out', 'exhaust', 'overwhelm', 'tired', 'drained', 'no energy'])) {
    push(band === 'morning' ? 'burnoutMorning' : band === 'evening' || band === 'late_night' ? 'burnoutEveningLateNight' : 'burnoutDefault');
  }
  if (has(['anxiet', 'panic', 'worry', 'scared', 'fear', 'nervous', 'stressed', 'stress'])) {
    push(band === 'late_night' ? 'anxietyLateNight' : band === 'morning' ? 'anxietyMorning' : 'anxietyDefault');
  }
  if (has([
    'relationship', 'family', 'partner', 'lonely', 'friend',
    'girlfriend', 'boyfriend', 'husband', 'wife', 'spouse', 'fiance', 'fiancee',
    'marriage', 'breakup', 'break up', 'dating',
  ])) {
    push(band === 'afternoon' || band === 'evening' ? 'relationshipAfternoonEvening' : 'relationshipDefault');
  }
  if (has(['work', 'career', 'job', 'boss', 'manager', 'coworker', 'colleague', 'workplace', 'deadline'])) {
    push(band === 'morning' ? 'workMorning' : 'workDefault');
  }
  // General questions always join the rotation.
  push(band === 'morning' ? 'noneMorning' : band === 'late_night' ? 'noneLateNight' : band === 'evening' ? 'noneEvening' : 'noneDefault');
  push('noneDefault');

  let n = 0;
  try {
    n = Number(localStorage.getItem('tl_checkin_opening_rot') || '0') || 0;
    localStorage.setItem('tl_checkin_opening_rot', String(n + 1));
  } catch { /* storage unavailable */ }
  return options[n % options.length];
}

export function sentenceStem(t: TFunction, moods: string[], analysis?: CheckInAnalysis | null): string {
  const s = (key: string) => t(`checkInFlow.sentenceStems.${key}`);
  if (analysis?.tone === 'anxious') return s('anxiousTone');
  if (analysis?.tone === 'tired') return s('tiredTone');
  if (analysis?.tone === 'angry') return s('angryTone');
  if (analysis?.tone === 'low') return s('lowTone');
  if (moods.some((m) => ['heavy', 'raw'].includes(m))) {
    return s('heavyOrRaw');
  }
  if (moods.some((m) => ['lighter', 'grateful'].includes(m))) {
    return s('lighterOrGrateful');
  }
  if (moods.some((m) => ['anxious', 'restless'].includes(m))) {
    return s('anxiousOrRestless');
  }
  return s('default');
}

/** Picks 2-3 contextually relevant functioning areas rather than asking about all 6. */
export function pickFunctioningAreas(moods: string[], contextAnswers: string[]): string[] {
  const lowerContext = contextAnswers.join(' ').toLowerCase();
  const lowerMoods = moods.join(' ').toLowerCase();
  const picked: string[] = [];
  const consider = (id: string, test: boolean) => { if (test && !picked.includes(id)) picked.push(id); };
  consider('work', lowerContext.includes('work') || lowerContext.includes('study'));
  consider('relationships', lowerContext.includes('relationship') || lowerContext.includes('people'));
  consider('social_activity', lowerMoods.includes('lonely') || lowerContext.includes('people'));
  consider('self_care', lowerMoods.includes('exhausted') || lowerMoods.includes('tired') || lowerMoods.includes('overwhelmed'));
  if (picked.length < 2) consider('household', true);
  if (picked.length < 2) consider('hobbies', true);
  return picked.slice(0, 3);
}

// --- Voice transcription via edge function ------------------------------
export async function transcribeAudio(blob: Blob): Promise<string | null> {
  try {
    // Send as base64 in JSON for simplicity.
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    const b64 = btoa(binary);
    const ext = blob.type.includes('webm') ? 'webm' : blob.type.includes('mp4') ? 'mp4' : blob.type.includes('mpeg') ? 'mp3' : 'wav';
    const { data, error } = await supabase.functions.invoke('transcribe-checkin-audio', {
      body: { audio_base64: b64, mime: blob.type, ext },
    });
    if (error) {
      console.error('transcribe error', error);
      return null;
    }
    return (data as any)?.text ?? null;
  } catch (e) {
    console.error('transcribe failed', e);
    return null;
  }
}
