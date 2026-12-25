import { EXERCISE_GROUPS } from '@/config/exerciseLibrary';
import { MOMENT_IMAGES } from '@/lib/momentImages';
import anxiety from '@/assets/topic-anxiety.webp';
import burnout from '@/assets/topic-burnout.webp';
import grief from '@/assets/topic-grief.webp';
import grounding from '@/assets/topic-grounding.webp';
import lowMood from '@/assets/topic-low-mood.webp';
import overthinking from '@/assets/topic-overthinking.webp';
import sleep from '@/assets/topic-sleep.webp';
import stones from '@/assets/focus-stones.webp';
import valley from '@/assets/home-valley.webp';
import river from '@/assets/auth-misty-river.webp';

/** Calm scenery shown on each Toolkit category and its exercises. */
const SECTION_PHOTOS: Record<string, string> = {
  thinking: overthinking,
  emotions: grounding,
  patterns: stones,
  psychoeducation: valley,
  'behaviour-change': burnout,
  safety: river,
  'session-prep': lowMood,
  quick: anxiety,
  assessments: grief,
  'anxious-now': anxiety,
  'thought-loop': overthinking,
  'running-empty': burnout,
  'new-habit': stones,
  relationships: valley,
  'therapy-prep': lowMood,
  'safety-planning': river,
  'check-in-self': grounding,
  'sleep-difficulties': sleep,
  rejection: grief,
};

export function sectionPhoto(sectionId: string | undefined): string {
  const group = sectionId ? EXERCISE_GROUPS.find((g) => g.id === sectionId) : undefined;
  return (sectionId && SECTION_PHOTOS[sectionId]) || (group && MOMENT_IMAGES[group.photo]) || sleep;
}
