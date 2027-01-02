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
import DisappointingPeopleImg from '@/assets/moments/disappointing-people.webp';
import AllOrNothingImg from '@/assets/moments/all-or-nothing.webp';
import TooHardOnYourselfImg from '@/assets/moments/too-hard-on-yourself.webp';
import OverthinkingExhaustionImg from '@/assets/moments/overthinking-exhaustion.webp';
import ControlEverythingImg from '@/assets/moments/control-everything.webp';
import AskingForHelpImg from '@/assets/moments/asking-for-help.webp';
import LifeFiguredOutImg from '@/assets/moments/life-figured-out.webp';


import homeCupImg from '@/assets/circle-everyday.webp';
import calmLakeImg from '@/assets/auth-forest-lake.webp';
import sunriseHillsImg from '@/assets/circle-hills.webp';
import mistForestImg from '@/assets/landing-forest.webp';
import valleyRiverImg from '@/assets/home-valley.webp';

/** One calm photo per Right Now moment, keyed by its /moments/<slug> path. */
export const MOMENT_IMAGES: Record<string, string> = {
  spiralling: stones,
  overwhelmed: burnout,
  ground: grounding,
  faraway: mistyRiver,
  anger,
  grief,
  'cant-sleep': sleep,
  'bad-dream': mistyRiver,
  'waiting-for-news': calmLakeImg,
  'switch-off-work': sunriseHillsImg,
  'about-to-snap': stones,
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
  'disappointing-people': DisappointingPeopleImg,
  'all-or-nothing': AllOrNothingImg,
  'too-hard-on-yourself': TooHardOnYourselfImg,
  'overthinking-exhaustion': OverthinkingExhaustionImg,
  'control-everything': ControlEverythingImg,
  'asking-for-help': AskingForHelpImg,
  'life-figured-out': LifeFiguredOutImg,
  heartbreak: lowMood,
  'message-my-ex': stones,
  'thinking-about-them': overthinking,
  homesick: homeCupImg,
  'after-argument': calmLakeImg,
  'worst-best-likely': sunriseHillsImg,
  jealous: mistForestImg,
  'no-reply': homeCupImg,
  'exam-nerves': valleyRiverImg,
  custom: startingAgainImg,
};

/** Whether a slug names a real Moment (so a link Thera wrote is never followed blindly). */
export function isKnownMomentSlug(slug: string): boolean {
  return slug !== 'custom' && Object.prototype.hasOwnProperty.call(MOMENT_IMAGES, slug);
}

/** Photo for a moment path such as "/moments/anger" (or undefined). */
export function momentImageForPath(path: string): string | undefined {
  const m = /^\/moments\/([a-z-]+)/.exec(path);
  return m ? MOMENT_IMAGES[m[1]] : undefined;
}
