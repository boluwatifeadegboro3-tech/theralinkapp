import anxiety from '@/assets/topic-anxiety.webp';
import burnout from '@/assets/topic-burnout.webp';
import grief from '@/assets/topic-grief.webp';
import grounding from '@/assets/topic-grounding.webp';
import lowMood from '@/assets/topic-low-mood.webp';
import overthinking from '@/assets/topic-overthinking.webp';
import sleep from '@/assets/topic-sleep.webp';
import stones from '@/assets/focus-stones.webp';
import mistyRiver from '@/assets/auth-misty-river.webp';
import anger from '@/assets/moments/anger.webp';
import numb from '@/assets/moments/numb.webp';
import lonely from '@/assets/moments/lonely.webp';
import panicky from '@/assets/moments/panicky.webp';
import racingHeart from '@/assets/moments/racing-heart.webp';
import restless from '@/assets/moments/restless.webp';
import selfDoubt from '@/assets/moments/self-doubt.webp';
import sensory from '@/assets/moments/sensory-overload.webp';
import ashamed from '@/assets/moments/ashamed.webp';
import tearful from '@/assets/moments/tearful.webp';
import dreading from '@/assets/moments/dreading.webp';
import guilty from '@/assets/moments/guilty.webp';
import fearOfFailureImg from '@/assets/moments/fear-of-failure.webp';
import sayingNoImg from '@/assets/moments/saying-no.webp';
import restGuiltImg from '@/assets/moments/rest-guilt.webp';
import feelingStuckImg from '@/assets/moments/feeling-stuck.webp';
import startingAgainImg from '@/assets/moments/starting-again.webp';
import notEnoughImg from '@/assets/moments/not-enough.webp';


/** One calm photo per Right Now moment, keyed by its /moments/<slug> path. */
export const MOMENT_IMAGES: Record<string, string> = {
  spiralling: stones,
  overwhelmed: burnout,
  ground: grounding,
  faraway: mistyRiver,
  anger,
  grief,
  'cant-sleep': sleep,
  numb,
  anxious: anxiety,
  overthinking,
  low: lowMood,
  lonely,
  panicky,
  'racing-heart': racingHeart,
  restless,
  'self-doubt': selfDoubt,
  'sensory-overload': sensory,
  ashamed,
  tearful,
  dreading,
  guilty,
  'fear-of-failure': fearOfFailureImg,
  'saying-no': sayingNoImg,
  'rest-guilt': restGuiltImg,
  'feeling-stuck': feelingStuckImg,
  'starting-again': startingAgainImg,
  'not-enough': notEnoughImg,
};

/** Photo for a moment path such as "/moments/anger" (or undefined). */
export function momentImageForPath(path: string): string | undefined {
  const m = /^\/moments\/([a-z-]+)/.exec(path);
  return m ? MOMENT_IMAGES[m[1]] : undefined;
}
