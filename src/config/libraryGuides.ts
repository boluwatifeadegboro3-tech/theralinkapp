/**
 * Library reading guides. Plain-English summaries of well-established
 * psychological ideas, each with the published sources they draw on and a
 * link to the matching exercise. Educational only, not a diagnosis.
 */
export type LibraryGuideCategory =
  | 'anxiety'
  | 'thinking'
  | 'acceptance'
  | 'emotions'
  | 'mood'
  | 'burnout'
  | 'sleep'
  | 'self-compassion'
  | 'relationships'
  | 'self-esteem'
  | 'boundaries'
  | 'grief'
  | 'healthy-habits'
  | 'trauma-informed'
  | 'loneliness'
  | 'life-transitions';

export interface LibraryGuide {
  id: string;
  category: LibraryGuideCategory;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string }[];
  tryIt?: { label: string; to: string };
  references: string[];
}

export const LIBRARY_GUIDE_CATEGORIES: LibraryGuideCategory[] = [
  'anxiety', 'thinking', 'acceptance', 'emotions', 'mood', 'burnout', 'sleep', 'self-compassion',
  'relationships', 'self-esteem', 'boundaries', 'grief', 'healthy-habits',
  'trauma-informed', 'loneliness', 'life-transitions',
];

export const LIBRARY_GUIDES: LibraryGuide[] = [
  {
    id: 'anxiety-body',
    category: 'anxiety',
    title: 'Why anxiety lives in the body',
    summary: 'What the stress response is doing, and why slow breathing out calms it.',
    minutes: 5,
    sections: [
      { heading: 'The alarm system', body: 'When the brain reads a situation as a threat, the sympathetic nervous system prepares you to act. Heart rate rises, breathing gets shallow and fast, and muscles tense. This is useful in real danger, but it can also fire in response to worries, memories or uncertainty.' },
      { heading: 'Why it feels so physical', body: 'Stress hormones such as adrenaline act within seconds. That is why anxiety often shows up as a racing heart, a tight chest, a churning stomach or shaky hands before you can name a thought.' },
      { heading: 'How the body switches back', body: 'The parasympathetic system works like a brake. A longer out-breath than in-breath, cold water on the face, and relaxing the jaw and shoulders all send a signal of safety. Research on paced breathing at around six breaths a minute shows a measurable shift in heart rate variability, a marker of this calming system.' },
      { heading: 'What this means day to day', body: 'You do not have to argue with anxious thoughts first. Settling the body often makes the thoughts easier to look at afterwards.' },
    ],
    tryIt: { label: 'Try slow breathing', to: '/emergency-calm?start=breathing' },
    references: [
      'McEwen, B. S. (1998). Protective and damaging effects of stress mediators. New England Journal of Medicine, 338(3), 171 to 179.',
      'Zaccaro, A. et al. (2018). How breath-control can change your life: a systematic review on psycho-physiological correlates of slow breathing. Frontiers in Human Neuroscience, 12, 353.',
      'Laborde, S. et al. (2017). Heart rate variability and cardiac vagal tone in psychophysiological research. Frontiers in Psychology, 8, 213.',
    ],
  },
  {
    id: 'thinking-traps',
    category: 'thinking',
    title: 'Thinking traps and how to step out of them',
    summary: 'Common patterns like catastrophising and mind reading, and a simple way to test them.',
    minutes: 6,
    sections: [
      { heading: 'Thoughts are not facts', body: 'Cognitive therapy starts from a simple idea: how we interpret an event shapes how we feel about it. When we are stressed or low, interpretations tend to slide into predictable patterns.' },
      { heading: 'Common traps', body: 'Catastrophising: jumping to the worst outcome. Mind reading: assuming you know what others think. All or nothing: seeing things as total success or total failure. Should statements: harsh rules about how you must be. Emotional reasoning: "I feel it, so it must be true."' },
      { heading: 'Testing a thought', body: 'Write the thought down. Ask what supports it and what does not. Ask what you would say to a friend thinking the same thing. Then write a more balanced version that is still honest.' },
      { heading: 'Why it helps', body: 'Large reviews find cognitive behavioural therapy effective for anxiety and depression. The skill improves with practice, so short, regular attempts matter more than getting it perfect.' },
    ],
    tryIt: { label: 'Open Thought Challenger', to: '/tools?tool=thought-challenge' },
    references: [
      'Beck, A. T. (1979). Cognitive Therapy and the Emotional Disorders. Penguin.',
      'Burns, D. D. (1980). Feeling Good: The New Mood Therapy. William Morrow.',
      'Hofmann, S. G. et al. (2012). The efficacy of cognitive behavioral therapy: a review of meta-analyses. Cognitive Therapy and Research, 36(5), 427 to 440.',
    ],
  },
  {
    id: 'defusion-values',
    category: 'acceptance',
    title: 'Making room for hard thoughts',
    summary: 'Acceptance and values: moving towards what matters even when feelings are loud.',
    minutes: 5,
    sections: [
      { heading: 'Struggling makes it louder', body: 'Trying hard not to think something often brings it back more often. Acceptance and Commitment Therapy suggests a different move: noticing thoughts as passing events rather than instructions.' },
      { heading: 'Defusion', body: 'Saying "I am having the thought that I will fail" creates a little distance from "I will fail". The thought is still there, but it has less grip on what you do next.' },
      { heading: 'Values as a compass', body: 'Values are the qualities you want to live by, such as kindness, curiosity or courage. They are never finished, so they can guide small actions on any day, including bad ones.' },
      { heading: 'Small committed steps', body: 'Pick one small action that fits a value and do it with the feelings present. Over time this builds a life that feels more like yours.' },
    ],
    tryIt: { label: 'Try Leaves on a Stream', to: '/tools?tool=leaves-stream' },
    references: [
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.',
      'Wegner, D. M. et al. (1987). Paradoxical effects of thought suppression. Journal of Personality and Social Psychology, 53(1), 5 to 13.',
      'A-Tjak, J. G. et al. (2015). A meta-analysis of the efficacy of ACT for clinically relevant mental and physical health problems. Psychotherapy and Psychosomatics, 84(1), 30 to 36.',
    ],
  },
  {
    id: 'big-emotions',
    category: 'emotions',
    title: 'Riding out big emotions',
    summary: 'DBT skills for moments when feelings are at their peak.',
    minutes: 6,
    sections: [
      { heading: 'The window of tolerance', body: 'Everyone has a range in which they can think clearly while feeling things. Above it we feel flooded; below it we feel numb or shut down. Skills help you get back into that range.' },
      { heading: 'TIPP', body: 'Temperature (cold water on the face), Intense exercise for a few minutes, Paced breathing, and Paired muscle relaxation. These act on the body quickly, which is why they are used at peak distress.' },
      { heading: 'Naming the feeling', body: 'Putting a feeling into words, sometimes called affect labelling, has been shown to reduce activity in brain areas linked to alarm. "I am feeling ashamed" is a small but real step.' },
      { heading: 'Opposite action', body: 'When an emotion does not fit the facts, acting opposite to its urge can shift it. Fear says avoid; opposite action is approaching gently.' },
    ],
    tryIt: { label: 'Open the TIPP skill', to: '/tools/tipp' },
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Lieberman, M. D. et al. (2007). Putting feelings into words: affect labeling disrupts amygdala activity. Psychological Science, 18(5), 421 to 428.',
      'Siegel, D. J. (1999). The Developing Mind. Guilford Press.',
    ],
  },
  {
    id: 'low-mood-action',
    category: 'mood',
    title: 'Low mood and the action trap',
    summary: 'Why waiting to feel motivated keeps mood low, and how small actions help.',
    minutes: 5,
    sections: [
      { heading: 'The cycle', body: 'Low mood reduces energy, so we do less. Doing less removes the small rewards that lift mood, so mood drops further. This loop is one of the most consistent findings in depression research.' },
      { heading: 'Action before motivation', body: 'Behavioural activation reverses the order: you do a small, planned activity first, and motivation often follows. It does not need to be enjoyable at first to help.' },
      { heading: 'Choosing activities', body: 'Mix things that give a sense of pleasure with things that give a sense of achievement. Make them small and specific, such as a ten minute walk after lunch.' },
      { heading: 'Track what happens', body: 'Rating your mood before and after shows you, with your own data, which activities help. That is the basis of the What helps section in Progress.' },
    ],
    tryIt: { label: 'Open the activity log', to: '/tools?tool=behaviour-log' },
    references: [
      'Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression. Guilford Press.',
      'Cuijpers, P., van Straten, A. & Warmerdam, L. (2007). Behavioral activation treatments of depression: a meta-analysis. Clinical Psychology Review, 27(3), 318 to 326.',
    ],
  },
  {
    id: 'burnout-rest',
    category: 'burnout',
    title: 'Burnout and real rest',
    summary: 'What burnout is, and the different kinds of rest that refill you.',
    minutes: 5,
    sections: [
      { heading: 'What burnout is', body: 'Burnout is described as exhaustion, growing distance or cynicism about work or caring, and a sense of being less effective. It builds from long periods of demand without enough recovery.' },
      { heading: 'Recovery is active', body: 'Research on recovery from work points to four things: psychological detachment, relaxation, mastery (learning something unrelated), and control over your own time.' },
      { heading: 'Different kinds of rest', body: 'Sleep is only one. Others include sensory rest (less noise and screens), social rest (time with people who ask nothing of you), and creative rest (time in nature or with art).' },
      { heading: 'Start with one boundary', body: 'A fixed finishing time, a phone free first hour, or a protected lunch break are small, testable changes.' },
    ],
    tryIt: { label: 'Try the energy audit', to: '/tools?tool=energy-audit' },
    references: [
      'Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience. World Psychiatry, 15(2), 103 to 111.',
      'Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
      'World Health Organization (2019). Burn-out an "occupational phenomenon": ICD-11.',
    ],
  },
  {
    id: 'sleep',
    category: 'sleep',
    title: 'Sleep that comes more easily',
    summary: 'The core habits behind the most effective non-medication approach to poor sleep.',
    minutes: 5,
    sections: [
      { heading: 'Why trying harder backfires', body: 'Lying awake and willing sleep to come raises arousal. Over time the bed itself can become linked with frustration.' },
      { heading: 'Keep the bed for sleep', body: 'If you are awake for what feels like twenty minutes, get up, do something calm in dim light, and return when sleepy. This rebuilds the link between bed and sleep.' },
      { heading: 'A steady wake time', body: 'Getting up at the same time every day, even after a bad night, is one of the strongest levers on your body clock.' },
      { heading: 'Wind down', body: 'An hour of lower light, fewer screens and something repetitive helps the body shift towards sleep. Writing tomorrow\'s worries down earlier in the evening can quiet the mind at night.' },
    ],
    tryIt: { label: 'Open worry time', to: '/tools?tool=worry-time' },
    references: [
      'Bootzin, R. R. (1972). Stimulus control treatment for insomnia. Proceedings of the American Psychological Association, 7, 395 to 396.',
      'Trauer, J. M. et al. (2015). Cognitive behavioral therapy for chronic insomnia: a systematic review and meta-analysis. Annals of Internal Medicine, 163(3), 191 to 204.',
    ],
  },
  {
    id: 'self-compassion',
    category: 'self-compassion',
    title: 'Self-compassion, not self-criticism',
    summary: 'Why being kind to yourself supports change rather than letting you off the hook.',
    minutes: 4,
    sections: [
      { heading: 'The inner critic', body: 'Many people believe harsh self-talk keeps them motivated. Research suggests it more often feeds shame, avoidance and low mood.' },
      { heading: 'Three parts', body: 'Self-compassion includes mindfulness (noticing you are struggling), common humanity (remembering others struggle too), and kindness (speaking to yourself as you would to a friend).' },
      { heading: 'What the research shows', body: 'Higher self-compassion is linked with lower anxiety and depression, and with people being more willing to own mistakes and try again.' },
      { heading: 'A short practice', body: 'Place a hand on your chest and say: "This is hard right now. Others feel this too. May I be kind to myself."' },
    ],
    tryIt: { label: 'Try the inner critic exercise', to: '/tools?tool=belief-examination' },
    references: [
      'Neff, K. D. (2003). Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self and Identity, 2(2), 85 to 101.',
      'MacBeth, A. & Gumley, A. (2012). Exploring compassion: a meta-analysis of the association between self-compassion and psychopathology. Clinical Psychology Review, 32(6), 545 to 552.',
      'Breines, J. G. & Chen, S. (2012). Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin, 38(9), 1133 to 1143.',
    ],
  },
  {
    id: 'attachment-relationships',
    category: 'relationships',
    title: 'How early bonds shape adult relationships',
    summary: 'Attachment styles, where they come from, and how to recognise your own pattern.',
    minutes: 6,
    sections: [
      { heading: 'Where attachment comes from', body: 'As infants, we learn whether the people around us are reliably available. That early experience builds a template, called an attachment style, for what to expect from closeness as adults. It is a pattern, not a diagnosis, and it can shift with new relationships and reflection.' },
      { heading: 'The four broad patterns', body: 'Secure: comfortable with closeness and with being alone. Anxious: craves closeness but worries about rejection or abandonment. Avoidant: values independence and can feel crowded by closeness. Disorganised: wants closeness but also fears it, often after inconsistent or frightening early care.' },
      { heading: 'Patterns are not a life sentence', body: 'Attachment research describes these as tendencies, not fixed traits. A steady relationship, therapy, or simply noticing your own pattern in the moment can move it towards security over time.' },
      { heading: 'Noticing your pattern in real time', body: 'Ask what you tend to do when a relationship feels uncertain: reach out more, pull away, or feel both at once. Naming the pattern, without judging it, is usually the first step to responding differently.' },
    ],
    tryIt: { label: 'Explore your attachment style', to: '/tools?tool=attachment-styles' },
    references: [
      'Bowlby, J. (1969). Attachment and Loss, Vol. 1: Attachment. Hogarth Press.',
      'Ainsworth, M. D. S. et al. (1978). Patterns of Attachment. Lawrence Erlbaum.',
      'Mikulincer, M. & Shaver, P. R. (2007). Attachment in Adulthood: Structure, Dynamics, and Change. Guilford Press.',
    ],
  },
  {
    id: 'self-esteem-evidence',
    category: 'self-esteem',
    title: 'Building self-esteem on evidence, not affirmations',
    summary: 'Why repeating positive statements rarely works, and what actually moves self-esteem.',
    minutes: 5,
    sections: [
      { heading: 'Why affirmations often fall flat', body: 'Telling yourself "I am worthy" when you do not believe it can make the gap between the statement and how you feel more obvious, not less. Self-esteem research finds this approach is weakest for the people who need it most.' },
      { heading: 'Self-esteem as a running total', body: 'Self-esteem tends to track what you have actually done and how you have actually treated others and yourself, more than what you say to yourself. It behaves like a running total built from real evidence, not a switch you can flip with words alone.' },
      { heading: 'The trap of fragile high self-esteem', body: 'Self-esteem that depends on constantly proving yourself, such as through appearance, approval or performance, tends to be unstable and can fuel anxiety when those props wobble. Steadier self-esteem comes from a broader sense of self, not any single area.' },
      { heading: 'Building it with small evidence', body: 'Keep a short record of things you handled reasonably well, however small, and times you acted in line with your own values. Over weeks this becomes real evidence to draw on, which outlasts any single pep talk.' },
    ],
    tryIt: { label: 'Open the Values Compass', to: '/tools?tool=values-compass' },
    references: [
      'Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.',
      'Baumeister, R. F. et al. (2003). Does high self-esteem cause better performance, interpersonal success, happiness, or healthier lifestyles? Psychological Science in the Public Interest, 4(1), 1 to 44.',
      'Mruk, C. J. (2013). Self-Esteem and Positive Psychology (4th ed.). Springer.',
    ],
  },
  {
    id: 'healthy-boundaries',
    category: 'boundaries',
    title: 'Boundaries without the guilt',
    summary: 'What a boundary actually is, why saying it feels so hard, and a simple way to say it.',
    minutes: 5,
    sections: [
      { heading: 'What a boundary actually is', body: 'A boundary is a limit on what you will do or accept, not a demand about what someone else must do. "I will not discuss this after 9pm" is a boundary. "You have to stop texting me" is a request, which is a different, and harder to guarantee, thing.' },
      { heading: 'Why it feels so uncomfortable', body: 'Stating a limit often triggers a fear of conflict, of being seen as selfish, or of losing the relationship. That discomfort is a normal, learnable response to render, not a sign you are doing something wrong.' },
      { heading: 'A simple structure for saying it', body: 'Describe the situation factually. Express how it affects you. Assert the specific limit. Reinforce why it matters to the relationship, not just to you. Keeping it brief and unapologetic makes it easier to hold.' },
      { heading: 'Expect some pushback', body: 'People used to a boundary not existing often test it at first. Repeating the same limit calmly, without a longer explanation each time, tends to work better than justifying it further.' },
    ],
    tryIt: { label: 'Open the Boundary Builder', to: '/tools?tool=boundary-builder' },
    references: [
      'Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1), e12216.',
    ],
  },
  {
    id: 'grief-process',
    category: 'grief',
    title: 'Grief does not move in a straight line',
    summary: 'Why the "five stages" idea is misleading, and what grief research actually shows.',
    minutes: 6,
    sections: [
      { heading: 'The five stages were never a map', body: 'The well-known stages of grief were originally described in terminally ill patients coming to terms with their own death, not in bereaved people generally, and their author never meant them as a fixed sequence everyone must pass through in order.' },
      { heading: 'Moving back and forth, not through', body: 'Grief research describes people moving back and forth between confronting the loss and taking a break from it, sometimes within the same hour. Both are part of coping, not a sign that one is healthier than the other.' },
      { heading: 'Staying connected rather than letting go', body: 'Rather than needing to "move on," many people adapt by keeping an ongoing bond with who or what they lost, through memory, ritual or continued values. This is now understood as a normal and often helpful part of adjusting, not unfinished grief.' },
      { heading: 'When to seek extra support', body: 'Most people adapt gradually without it stopping their life. If grief feels frozen for a long period, or daily functioning stays severely disrupted months on, that is worth bringing to a professional, not something to push through alone.' },
    ],
    tryIt: { label: 'Open the Grieving moment', to: '/moments/grief' },
    references: [
      'Stroebe, M. & Schut, H. (1999). The dual process model of coping with bereavement: rationale and description. Death Studies, 23(3), 197 to 224.',
      'Klass, D., Silverman, P. R. & Nickman, S. L. (eds.) (1996). Continuing Bonds: New Understandings of Grief. Taylor & Francis.',
      'Bonanno, G. A. (2009). The Other Side of Sadness: What the New Science of Bereavement Tells Us About Life After Loss. Basic Books.',
    ],
  },
  {
    id: 'habits-that-stick',
    category: 'healthy-habits',
    title: 'Habits that actually stick',
    summary: 'Why habits take longer than you think, and the small design choices that make them last.',
    minutes: 5,
    sections: [
      { heading: 'Forget the 21-day myth', body: 'The oft-quoted "21 days to a habit" is not well supported. A real study tracking daily habits found the average time for a new behaviour to become automatic was closer to two to three months, and it varied widely by person and habit.' },
      { heading: 'Attach it to something already automatic', body: 'A new habit sticks faster when it rides on an existing routine, such as "after I pour my morning coffee" rather than a vague intention to do it "sometime today." The existing routine becomes the cue.' },
      { heading: 'Decide the if-then in advance', body: 'Written as "If it is 7pm, then I will lay out tomorrow\'s gym clothes," this kind of specific plan, known as an implementation intention, reliably outperforms a general goal like "exercise more" across dozens of studies.' },
      { heading: 'Expect it to feel fragile at first', body: 'Early repetitions feel effortful because the automatic pathway has not formed yet. Missing a day occasionally does not meaningfully slow the process, provided you pick it back up rather than treating the slip as failure.' },
    ],
    tryIt: { label: 'Open the Habit Tracker', to: '/tools?tool=habit-tracker' },
    references: [
      'Lally, P. et al. (2010). How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998 to 1009.',
      'Gollwitzer, P. M. (1999). Implementation intentions: strong effects of simple plans. American Psychologist, 54(7), 493 to 503.',
      'Gardner, B. (2015). A review and analysis of the use of "habit" in understanding, predicting and influencing health-related behaviour. Health Psychology Review, 9(3), 277 to 295.',
    ],
  },
  {
    id: 'trauma-informed-support',
    category: 'trauma-informed',
    title: 'What trauma-informed support actually means',
    summary: 'Why safety and choice come first, and how the body can carry old threat long after the danger has passed.',
    minutes: 6,
    sections: [
      { heading: "What 'trauma-informed' means", body: 'A trauma-informed approach starts from the idea that a strong reaction today can be a sensible response to something threatening that happened before, not a sign of being broken. It does not require retelling what happened. The widely used framework names safety, trustworthiness, choice, collaboration and cultural respect as what helps, regardless of the details of any one story.' },
      { heading: 'The body keeps its own record', body: 'Threat responses are held partly as a body memory, not only as a narrative you can recall on demand. A racing heart, a frozen feeling or sudden anger can be triggered by something that resembles an old threat, even when nothing dangerous is actually happening now. This is a nervous system doing its job a little too well, not a character flaw.' },
      { heading: 'Grounding comes before the story', body: 'Trauma-informed practice generally works from the body and the present moment inward, rather than starting by reliving what happened. Building a felt sense of safety right now, through breath, orientation to the room or a steady presence, tends to come first; making sense of the past is paced to what a person can tolerate, never forced.' },
      { heading: 'What this means day to day', body: 'Small amounts of choice and control, over pace, over what is discussed and when, over who is in the room, matter more than they might seem to. A simple, personal "safe place" you can return to in your mind, built in a calm moment, gives you somewhere to go before a wave of reaction takes over.' },
    ],
    tryIt: { label: 'Build your safe place', to: '/tools?tool=safe-place' },
    references: [
      "Substance Abuse and Mental Health Services Administration (2014). SAMHSA's Concept of Trauma and Guidance for a Trauma-Informed Approach. HHS Publication No. (SMA) 14-4884.",
      'van der Kolk, B. A. (2014). The Body Keeps the Score: Brain, Mind, and Body in the Healing of Trauma. Viking.',
      'Porges, S. W. (2011). The Polyvagal Theory: Neurophysiological Foundations of Emotions, Attachment, Communication, and Self-regulation. W. W. Norton.',
    ],
  },
  {
    id: 'loneliness-connection',
    category: 'loneliness',
    title: 'Loneliness is a signal, not a flaw',
    summary: 'What loneliness is actually telling you, and why small, low-pressure contact tends to ease it faster than big plans.',
    minutes: 5,
    sections: [
      { heading: 'An old alarm, not a character flaw', body: 'Loneliness research describes it as a biological signal, closer to hunger or thirst than to a personality trait: a gap between the connection you have and the connection you want. It evolved to push social animals back towards the group, which is why it can feel so urgent even when nothing is wrong with you.' },
      { heading: 'Alone is not the same as lonely', body: 'How connected someone feels tracks the quality of their contact far more closely than the number of people around them. Someone in a crowd can feel deeply lonely, while a single reliable relationship can be enough to feel supported. The goal is not a full social calendar, just a few contacts that feel real.' },
      { heading: 'The withdrawal trap', body: 'Prolonged loneliness tends to raise alertness to social threat: people start reading neutral faces and comments as more negative than they are. That guardedness is protective in the short term, but it can come across as distant, which makes the next interaction feel less warm, and the loneliness continues.' },
      { heading: 'Small, repeated, low-stakes contact', body: 'Familiarity tends to build through showing up in the same low-pressure place again and again, such as the same class or the same regular spot, more than through one big effort to make a new best friend. A short, genuine exchange, even just being noticed again, counts as real progress.' },
    ],
    tryIt: { label: 'Open the Social Confidence Tracker', to: '/tools?tool=social-confidence' },
    references: [
      'Cacioppo, J. T. & Patrick, W. (2008). Loneliness: Human Nature and the Need for Social Connection. W. W. Norton.',
      'Hawkley, L. C. & Cacioppo, J. T. (2010). Loneliness matters: a theoretical and empirical review of consequences and mechanisms. Annals of Behavioral Medicine, 40(2), 218 to 227.',
      'Holt-Lunstad, J., Smith, T. B., Baker, M., Harris, T. & Stephenson, D. (2015). Loneliness and social isolation as risk factors for mortality: a meta-analytic review. Perspectives on Psychological Science, 10(2), 227 to 237.',
    ],
  },
  {
    id: 'life-transitions',
    category: 'life-transitions',
    title: "Why transitions feel destabilising even when they're good",
    summary: 'What is actually happening during a big change, and why the messy middle is not a sign something has gone wrong.',
    minutes: 5,
    sections: [
      { heading: 'Change ends something before it begins something', body: 'A well-known model of transitions describes every change, wanted or not, as starting with an ending: the old routine, role or identity has to loosen before a new one can take hold. This is why even a change you chose, a new job, a move, a relationship starting or ending, can carry a real sense of loss alongside anything good about it.' },
      { heading: 'The neutral zone', body: 'Between the old and the new sits what is sometimes called the neutral zone: a stretch where the old way does not quite work any more and the new way does not feel solid yet. Feeling unmoored, unproductive or unlike yourself here is a normal part of reorientation, not evidence that the change was a mistake.' },
      { heading: 'Readiness moves, it does not just arrive', body: 'Research on how people actually change describes readiness as something that fluctuates rather than a single switch flipped once. Going back to an earlier stage, feeling ready one day and unsure the next, is a typical part of the process, not a failure to commit.' },
      { heading: 'Anchor what stays the same', body: 'During a big change, keeping one or two small routines fixed, a regular meal time, a short walk, a weekly call, gives you something steady to stand on while everything else resettles. Naming where you are in the process can also make the disorientation feel more like a stage to move through than a problem to fix.' },
    ],
    tryIt: { label: 'Open the Change Readiness worksheet', to: '/tools?tool=change-readiness' },
    references: [
      "Bridges, W. (2004). Transitions: Making Sense of Life's Changes (2nd ed.). Da Capo Press.",
      'Prochaska, J. O. & DiClemente, C. C. (1983). Stages and processes of self-change of smoking: toward an integrative model of change. Journal of Consulting and Clinical Psychology, 51(3), 390 to 395.',
      'Schlossberg, N. K. (1981). A model for analyzing human adaptation to transition. The Counseling Psychologist, 9(2), 2 to 18.',
    ],
  },
];

/**
 * Reverse of each guide's own tryIt link: given an AllToolsHub tool id
 * (useToolSections.tsx's ToolDef.id), finds the one guide, if any, whose
 * "try it" points back at that same tool -- so opening a Toolkit exercise
 * can link forward to the Library guide behind it, not just the other way
 * around. Derived from tryIt.to rather than duplicated as a second map, so
 * the two links can never point at different things.
 */
const TOOL_ID_TO_GUIDE = new Map<string, LibraryGuide>();
for (const guide of LIBRARY_GUIDES) {
  const match = guide.tryIt?.to.match(/[?&]tool=([a-z-]+)/);
  if (match) TOOL_ID_TO_GUIDE.set(match[1], guide);
}
// TIPP's guide links to the standalone /tools/tipp route rather than
// AllToolsHub's ?tool= query form, so it doesn't match the pattern above.
TOOL_ID_TO_GUIDE.set('tipp', LIBRARY_GUIDES.find((g) => g.id === 'big-emotions')!);

export function findGuideForTool(toolId: string): LibraryGuide | undefined {
  return TOOL_ID_TO_GUIDE.get(toolId);
}
