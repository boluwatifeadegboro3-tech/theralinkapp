export interface MomentItem { id: string; label: string; to: string; isNew?: boolean }
export interface Group { id: string; title: string; items: MomentItem[]; extra?: { label: string; to: string } }

const m = (id: string, label: string, to: string, isNew?: boolean): MomentItem => ({ id, label, to, isNew });

/**
 * Every Moment, grouped by how the person feels rather than listed as one
 * long wall. The first group is open and the rest open with a tap, so the page
 * stays short; coming back from a Moment finds the same groups open.
 * Real-life situations (a breakup, an argument, an exam) live in the group
 * they belong to, so there is one place to find everything.
 */
export const MOMENT_GROUPS: Group[] = [
  {
    id: 'alert', title: 'My body is on alert',
    items: [
      m('panicky', 'My body feels panicky', '/moments/panicky'),
      m('racing-heart', 'My heart is racing', '/moments/racing-heart'),
      m('overwhelmed', 'Everything is too much', '/moments/overwhelmed'),
      m('anxious', "I can't stop worrying", '/moments/anxious'),
      m('sensory-overload', 'Too much noise and light', '/moments/sensory-overload'),
      m('restless', "I can't sit still", '/moments/restless'),
      m('ground', 'I need to feel grounded', '/moments/ground'),
    ],
  },
  {
    id: 'mind', title: "My mind won't stop",
    items: [
      m('overthinking', "I'm overthinking", '/moments/overthinking'),
      m('worst-best-likely', 'Worst, best, most likely', '/moments/worst-best-likely', true),
      m('dreading', "I'm dreading something", '/moments/dreading'),
      m('waiting-for-news', "I'm waiting for news", '/moments/waiting-for-news'),
      m('all-or-nothing', 'All-or-nothing thinking', '/moments/all-or-nothing'),
      m('control-everything', 'I need to control everything', '/moments/control-everything'),
    ],
  },
  {
    id: 'heavy', title: 'I feel heavy',
    items: [
      m('low', 'I feel low', '/moments/low'),
      m('tearful', "I can't stop crying", '/moments/tearful'),
      m('lonely', "I'm lonely", '/moments/lonely'),
      m('numb', 'I feel numb', '/moments/numb'),
      m('far-away', 'I feel far away', '/moments/faraway'),
      m('ashamed', 'I feel ashamed', '/moments/ashamed'),
      m('guilty', 'I feel guilty', '/moments/guilty'),
      m('grieving', "I'm grieving", '/moments/grief'),
      m('homesick', "I'm homesick", '/moments/homesick'),
    ],
  },
  {
    id: 'hurt', title: "I'm angry or hurt by someone",
    items: [
      m('angry', "I'm so angry", '/moments/anger'),
      m('about-to-snap', "I'm about to snap", '/moments/about-to-snap', true),
      m('heartbreak', 'After a breakup', '/moments/heartbreak'),
      m('message-my-ex', 'I want to message my ex', '/moments/message-my-ex', true),
      m('thinking-about-them', "I can't stop thinking about them", '/moments/thinking-about-them', true),
      m('after-argument', 'After an argument', '/moments/after-argument'),
      m('no-reply', "They haven't replied", '/moments/no-reply', true),
      m('jealous', 'I feel jealous', '/moments/jealous'),
      m('saying-no', 'I need to say no', '/moments/saying-no'),
      m('disappointing-people', "I'm afraid of letting people down", '/moments/disappointing-people'),
    ],
  },
  {
    id: 'pressure', title: "I'm under pressure",
    items: [
      m('fear-of-failure', 'Scared of failing', '/moments/fear-of-failure'),
      m('self-doubt', 'Doubting myself', '/moments/self-doubt'),
      m('exam-nerves', 'Exam or test nerves', '/moments/exam-nerves'),
      m('switch-off-work', "I can't switch off from work", '/moments/switch-off-work', true),
      m('not-enough', "I'm not doing enough", '/moments/not-enough'),
      m('too-hard-on-yourself', "I'm being too hard on myself", '/moments/too-hard-on-yourself'),
      m('rest-guilt', 'I feel guilty for resting', '/moments/rest-guilt'),
      m('feeling-stuck', 'I feel stuck', '/moments/feeling-stuck'),
      m('starting-again', 'Starting again', '/moments/starting-again'),
      m('asking-for-help', "It's hard to ask for help", '/moments/asking-for-help'),
      m('life-figured-out', "Everyone else has life figured out", '/moments/life-figured-out'),
    ],
  },
  {
    id: 'sleep', title: "I can't sleep",
    items: [
      m('cant-sleep', "I can't sleep", '/moments/cant-sleep'),
      m('bad-dream', 'I had a bad dream', '/moments/bad-dream'),
    ],
    extra: { label: 'Calm sounds for sleep', to: '/toolkit?view=sounds' },
  },
];
