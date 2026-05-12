// Seeded companion library. Short, gentle pieces a person can reach for between sessions.
// Each companion carries category_tags matching life-experience keys so the library
// can surface what's relevant first. Audio/video URLs are stubs for now —
// the experience and copy is what matters.

export type CompanionKind = 'audio' | 'video' | 'read';

export interface Companion {
  id: string;
  kind: CompanionKind;
  title: string;
  description: string;
  durationLabel: string; // e.g. "2 min" or "5 min listen"
  body?: string; // short text body for `read` kind
  category_tags: string[]; // life-experience keys
}

export const COMPANIONS: Companion[] = [
  // Daily life and self
  {
    id: 'co-stress-soft-landing',
    kind: 'audio',
    title: 'A soft landing for an overstimulated day',
    description: 'A 2-minute pause to slow your nervous system before bed.',
    durationLabel: '2 min listen',
    category_tags: ['stress_wont_switch_off', 'burnout', 'sleep_stopped_working'],
  },
  {
    id: 'co-burnout-permission',
    kind: 'read',
    title: "When you're burnt out and can't tell anyone",
    description: 'Permission to slow down without the guilt narrative.',
    durationLabel: '3 min read',
    body: "Burnout doesn't always look dramatic. Sometimes it's just everything taking a little more than it used to. The dishes. The text reply. Standing up. None of that is laziness. It's a body asking for less, not more.\n\nFor today, see if you can subtract one thing instead of adding one. The one you'd usually push through. That's the one.",
    category_tags: ['burnout', 'feeling_stuck_or_numb'],
  },
  {
    id: 'co-anger-where',
    kind: 'video',
    title: "Anger you don't know what to do with",
    description: 'A 2-minute reflection on where anger sits in the body.',
    durationLabel: '2 min',
    category_tags: ['anger'],
  },
  {
    id: 'co-numb',
    kind: 'read',
    title: 'Feeling flat is information, not failure',
    description: "Why numbness shows up — and what gently helps.",
    durationLabel: '3 min read',
    body: "Numbness is rarely the absence of feeling. It's usually too much feeling, turned down to a hum so you can keep going.\n\nYou don't have to chase the feelings back. You can start with one sense. The texture of your sleeve. The temperature in the room. The shape of your breath. That's enough for now.",
    category_tags: ['feeling_stuck_or_numb', 'not_feeling_like_myself'],
  },

  // Relationships
  {
    id: 'co-friendship-fade',
    kind: 'read',
    title: 'When a friendship fades quietly',
    description: 'No one announces the end. It just thins.',
    durationLabel: '3 min read',
    body: "Friendships don't always end with a fight. Sometimes they just stop showing up — for them, for you, for each other. That kind of ending is harder to grieve because there's nothing to point to.\n\nYou're allowed to miss someone who isn't gone. You're allowed to feel relieved about it, too.",
    category_tags: ['friendship_ending'],
  },
  {
    id: 'co-breakup-not-okay',
    kind: 'audio',
    title: "It's allowed to still hurt",
    description: 'A grounding voice for a breakup that won\'t soften.',
    durationLabel: '4 min listen',
    category_tags: ['breakup_or_divorce', 'newly_single'],
  },
  {
    id: 'co-partner-uncertain',
    kind: 'read',
    title: "A partner you're not sure about",
    description: 'How to sit with the not-knowing without forcing a decision today.',
    durationLabel: '3 min read',
    body: "You don't have to decide today whether to stay or go. The pressure to know is often louder than the question itself.\n\nFor now, notice what you feel after time with them — not just during it. Bodies tell us things minds want to argue with.",
    category_tags: ['unsure_about_partner'],
  },
  {
    id: 'co-family-conflict',
    kind: 'read',
    title: 'Old family patterns, present body',
    description: 'When the conversation is now but the feeling is from years ago.',
    durationLabel: '4 min read',
    body: "Family arguments rarely take place in the present tense. The words are now. The feelings are usually older.\n\nBefore the next call, name one thing your nervous system is bracing for. Naming it doesn't stop it. But it stops it from running the show.",
    category_tags: ['family_conflict'],
  },
  {
    id: 'co-caring',
    kind: 'audio',
    title: "When you're the one holding it all together",
    description: 'A pause for the carer who never gets to be cared for.',
    durationLabel: '3 min listen',
    category_tags: ['caring_for_someone'],
  },

  // Loss and change
  {
    id: 'co-grief-waves',
    kind: 'read',
    title: 'Grief comes in waves, not stages',
    description: 'There is no schedule. There is only what arrives today.',
    durationLabel: '3 min read',
    body: "Grief isn't a staircase. It's weather. Some days it sits gently in the corner. Other days it floods the room and you can't see anything else.\n\nNeither version means you're doing it wrong. They both mean you loved.",
    category_tags: ['grief'],
  },
  {
    id: 'co-pregnancy-loss',
    kind: 'read',
    title: 'A loss the world doesn\'t always see',
    description: 'For a grief that doesn\'t have public rituals.',
    durationLabel: '3 min read',
    body: "What you lost was real. What you imagined was real too — the names, the future, the version of you that was about to become someone's parent.\n\nYou don't have to explain or justify the size of it.",
    category_tags: ['pregnancy_loss'],
  },
  {
    id: 'co-diagnosis',
    kind: 'audio',
    title: 'After the appointment',
    description: 'A grounding listen for the day a diagnosis lands.',
    durationLabel: '4 min listen',
    category_tags: ['a_diagnosis'],
  },

  // Identity and meaning
  {
    id: 'co-who-am-i-now',
    kind: 'read',
    title: 'Who am I now?',
    description: 'For seasons of identity-shift after a big change.',
    durationLabel: '3 min read',
    body: "You're not lost. You're between selves. The old version doesn't fit anymore and the new one hasn't quite arrived. That gap is uncomfortable, but it's the only way new selves get made.",
    category_tags: ['identity_shift', 'not_feeling_like_myself'],
  },
  {
    id: 'co-meaning',
    kind: 'video',
    title: 'When nothing feels like it matters',
    description: 'A small video on rebuilding meaning, slowly.',
    durationLabel: '2 min',
    category_tags: ['meaning_loss', 'feeling_stuck_or_numb'],
  },

  // Work and money
  {
    id: 'co-work-burnout',
    kind: 'audio',
    title: 'A pause between meetings',
    description: 'Two minutes of breath before the next thing.',
    durationLabel: '2 min listen',
    category_tags: ['burnout', 'job_stress'],
  },
  {
    id: 'co-money-tight',
    kind: 'read',
    title: 'When money is tight and the body feels it',
    description: 'Financial stress lives in the nervous system. Here\'s how to soften it.',
    durationLabel: '3 min read',
    body: "Money stress isn't just numbers. It's a body bracing, a jaw locked, sleep that won't come.\n\nYou can't always change the numbers tonight. But you can let your shoulders drop. You can drink some water. You can decide to think about it again tomorrow.",
    category_tags: ['money_pressure'],
  },

  // Trauma and past
  {
    id: 'co-old-stuff-coming-up',
    kind: 'read',
    title: 'When old things start coming up again',
    description: 'A reminder that this isn\'t a setback — it\'s often the next layer.',
    durationLabel: '3 min read',
    body: "If something old is surfacing now, it's usually because you finally have a bit more capacity to hold it. That doesn't make it pleasant. It does mean you're not going backwards.\n\nGo slow. Bring it to your therapist if you have one. You don't have to figure this out alone.",
    category_tags: ['old_trauma_resurfacing'],
  },

  // Parenthood
  {
    id: 'co-new-parent',
    kind: 'audio',
    title: 'A 2-minute pause for a new parent',
    description: 'For when you can\'t remember the last time you sat down.',
    durationLabel: '2 min listen',
    category_tags: ['new_parent'],
  },
  {
    id: 'co-parenting-hard-day',
    kind: 'read',
    title: 'A hard parenting day doesn\'t mean a bad parent',
    description: 'Repair matters more than perfection.',
    durationLabel: '3 min read',
    body: "Children don't need parents who never lose it. They need parents who come back. The repair is the relationship.\n\nIf today went sideways, tomorrow you can sit beside them and say: I didn't get that right. I love you.",
    category_tags: ['parenting_struggles'],
  },

  // Big life moments
  {
    id: 'co-big-decision',
    kind: 'read',
    title: 'A big decision you can\'t un-make',
    description: 'How to sit with a decision without rushing it shut.',
    durationLabel: '3 min read',
    body: "Most big decisions don't get clearer by thinking harder. They get clearer by living the question for a few days at a time.\n\nNotice what each path costs you and what each one frees up. Both lists matter.",
    category_tags: ['big_decision'],
  },
  {
    id: 'co-moving',
    kind: 'audio',
    title: 'Settling into a new place',
    description: 'A short audio for when nothing feels like home yet.',
    durationLabel: '3 min listen',
    category_tags: ['moving_relocating'],
  },
];
