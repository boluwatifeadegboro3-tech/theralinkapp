import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 14a: full-length rewrites of short Pressure and overload reads (rest,
 * guilt, expectations and feeling behind). Each keeps its guide id, title and
 * "Try it" link; only the summary and sections are replaced.
 */
export const PRESSURE_REWRITES_A: Record<string, GuideRewrite> = {
  'wasting-your-potential': {
    summary: 'The fear of wasting your potential can feel like a clock ticking. It often comes from caring deeply about your life, and it can ease when you focus on living by your values rather than reaching a finish line.',
    sections: [
      {
        heading: 'What the fear sounds like',
        body: `People describe this fear in many ways: "I should be further along by now." "I had so much promise and I am wasting it." "Everyone else is achieving things and I am stuck." "What if I look back and regret everything?"

It can show up at any age, but it is especially common at milestone birthdays, after big changes, or when comparing yourself to others.`,
      },
      {
        heading: 'Where it comes from',
        body: `The idea of potential often comes from early messages: being told you were gifted, bright or talented, or that you could do anything. These messages can be encouraging, but they can also set up a sense that you owe the world something extraordinary.

Other sources include school and university systems built around ranking, social media full of achievements, family expectations, and a culture that measures worth by success. Underneath, the fear often reflects a real wish for a meaningful life.`,
      },
      {
        heading: 'The problem with potential',
        body: `Potential is an abstract idea. It suggests there is one ideal version of your life that you are failing to reach. In reality, there are many possible good lives, and none of them is fixed in advance.

Focusing on potential can make people freeze. If every choice feels like it might waste your potential, it becomes hard to choose anything. Perfectionism, procrastination and avoidance often follow.`,
      },
      {
        heading: 'Values instead of potential',
        body: `Acceptance and commitment therapy (ACT) suggests focusing on values rather than goals or potential. Values are what matter to you, such as creativity, kindness, learning, adventure or family. They are directions to move in, not destinations to reach.

You cannot fail at a value. You can only choose, each day, to take a step towards it. Asking "What small thing could I do today that fits what I care about?" is often more helpful than "Am I fulfilling my potential?"

The "values compass" exercise in the Toolkit helps you work out what matters most to you.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the comparison. When the fear comes up, ask whose life you are measuring yourself against, and what you cannot see about their life.

Look at what you have done. Write a list of things you have learned, survived, created and given. We often overlook these.

Choose one small step. Pick one value and one small action this week, such as signing up for a class, writing for 20 minutes, or calling someone you care about.

Let go of the timeline. Many people find meaningful work, relationships and passions later than they expected. There is no deadline.

Talk about it. Sharing the fear with someone you trust often makes it feel less overwhelming.`,
      },
      {
        heading: 'An example',
        body: `Jamal, 33, had been a top student and had always been told he would do something great. Now, working in a stable but ordinary job, he felt he had wasted his potential. He spent evenings scrolling through former classmates' achievements and felt worse.

In therapy, he explored what he valued: learning, helping others, and making things. He realised he had stopped doing all three. He started volunteering as a tutor once a week and took up woodworking. He still sometimes felt the pull of "more", but he felt more alive, and less haunted by an imagined life he was not living.

This is a composite example.`,
      },
      {
        heading: 'When the fear is about regret',
        body: `Fear of future regret can be a useful prompt to think about what matters. But it can also become a source of constant pressure. Research on regret suggests people tend to regret things they did not try more than things they tried and failed at. This can be encouraging: taking small steps towards what matters, even imperfectly, is often what protects against regret.`,
      },
      {
        heading: 'In everyday life',
        body: `Try ending each week by noting one way you lived by your values, however small. Over time, this builds a picture of a life being lived on purpose.`,
      },
      {
        heading: 'When to look for more support',
        body: `If fear of wasting your potential is linked to persistent low mood, anxiety, or feeling stuck for a long time, talking to a therapist can help. Approaches such as ACT and CBT are often useful.`,
      },
    ],
    extraReferences: [
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy: The Process and Practice of Mindful Change (2nd ed.). Guilford Press.',
      'Gilovich, T. & Medvec, V. H. (1995). The experience of regret: what, when, and why. Psychological Review, 102(2), 379 to 395.',
      'Curran, T. & Hill, A. P. (2019). Perfectionism is increasing over time: a meta-analysis of birth cohort differences from 1989 to 2016. Psychological Bulletin, 145(4), 410 to 429.',
    ],
  },
  'unrealistic-expectations': {
    summary: 'High standards can help you grow. But when expectations become impossible, they leave you feeling like a constant failure. Expecting less of yourself, kindly, is not giving up; it is making room to live.',
    sections: [
      {
        heading: 'When expectations become unrealistic',
        body: `Expectations become unrealistic when they leave no room for being human: for tiredness, mistakes, illness, other people's needs, or simply bad days. You might expect yourself to:
- Excel at work, home, friendships, fitness and hobbies all at once
- Never make mistakes
- Always be calm, kind and available
- Do everything without help
- Achieve things by a certain age

Unrealistic expectations often feel normal from the inside. They might be so familiar that you do not notice how harsh they are.`,
      },
      {
        heading: 'What they cost',
        body: `Living with impossible standards can lead to constant stress, a sense of never being good enough, procrastination and avoidance, exhaustion and burnout, and difficulty enjoying achievements, because they never feel enough.

Research on perfectionism links rigid, self-critical standards with anxiety, depression and burnout. Healthy striving, where you care about doing well but can accept imperfection, is linked with better wellbeing.`,
      },
      {
        heading: 'Where they come from',
        body: `Unrealistic expectations often grow from early experiences, such as being praised mainly for achievements, or feeling love depended on being good. They can also come from cultural messages, social media, demanding workplaces, or being the "responsible one" in a family.

Understanding where your expectations come from can help you see that they are learned, not facts about what you should do.`,
      },
      {
        heading: 'Things to try',
        body: `Write down your rules. Notice the "shoulds" and "musts" in your thinking, such as "I should always reply straight away" or "I must never let anyone down."

Test them. Ask: Is this rule realistic? Would I expect this of a friend? What would happen if I relaxed it a little? The "thought challenge" exercise in the Toolkit can help.

Set "good enough" standards. For some tasks, aim for 80 percent rather than 100. Notice what happens.

Prioritise. You cannot excel at everything at once. Choose what matters most right now, and let other things be good enough.

Plan for real life. Build in time for rest, delays and unexpected things.

Celebrate effort and progress, not only results.`,
      },
      {
        heading: 'Self-compassion, not lower standards',
        body: `Expecting less of yourself is not the same as not caring. It means treating yourself with the kindness and understanding you would offer a friend. Research shows that self-compassion is linked with greater motivation, resilience and willingness to learn from mistakes, not less.

When you fall short, try asking: "What would I say to someone I care about in this situation?" Then say that to yourself.`,
      },
      {
        heading: 'An example',
        body: `Priya, 29, expected herself to work late, go to the gym every day, cook healthy meals, keep in touch with all her friends, and volunteer at weekends. When she missed anything, she felt like a failure. She was exhausted.

She wrote down her expectations and realised they would need a 30-hour day. She chose what mattered most for the next few months: her health and two close friendships. She aimed for three gym sessions a week, simpler meals, and paused volunteering. She still slipped sometimes, but she felt less stressed and more able to enjoy what she did.

This is a composite example.`,
      },
      {
        heading: 'Expectations from others',
        body: `Sometimes unrealistic expectations come from others, such as a manager, family member or partner. It can help to name what is being asked, compare it with what is realistic, and have an honest conversation. Setting boundaries is often part of expecting less of yourself.`,
      },
      {
        heading: 'In everyday life',
        body: `At the start of each day, ask: "What would make today good enough?" Choose two or three things. Anything beyond that is a bonus.`,
      },
      {
        heading: 'When to look for more support',
        body: `If unrealistic expectations are leading to anxiety, low mood, burnout or an eating disorder, please talk to your GP or a therapist. CBT for perfectionism and compassion-focused therapy can help.`,
      },
    ],
    extraReferences: [
      'Egan, S. J., Wade, T. D. & Shafran, R. (2011). Perfectionism as a transdiagnostic process: a clinical review. Clinical Psychology Review, 31(2), 203 to 212.',
      'Breines, J. G. & Chen, S. (2012). Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin, 38(9), 1133 to 1143.',
      'Shafran, R., Egan, S. & Wade, T. (2018). Overcoming Perfectionism (2nd ed.). Robinson.',
    ],
  },
  'life-figured-out': {
    summary: 'It can feel as if everyone else has their career, relationships and future sorted. In reality, most people are working it out as they go. Uncertainty is part of life, not a sign you are doing it wrong.',
    sections: [
      {
        heading: 'The pressure to have it all sorted',
        body: `Many people feel they should have their life figured out by a certain point: a clear career, a partner, a home, a plan. When life does not match this picture, it can bring anxiety, shame and a sense of falling behind.

This pressure can come from family, friends, social media, cultural expectations, or our own ideas of what adulthood should look like.`,
      },
      {
        heading: 'Why it feels like everyone else knows',
        body: `We see other people's outsides and compare them to our insides. People rarely share their doubts, false starts and changes of direction. Social media shows milestones, not the uncertainty around them.

In reality, careers change many times, relationships begin and end, and plans shift with circumstances. Research on adult development suggests that exploring, changing direction and feeling unsure are normal at every age, not only in early adulthood.`,
      },
      {
        heading: 'Life does not follow a script',
        body: `The idea that life should follow a set order, such as education, career, partner, home, children, is a script, not a rule. Many people take different paths, at different speeds, and find meaning in different places. Unexpected events, such as illness, redundancy, loss or opportunity, can change everything.

Letting go of the script can open up space to think about what you want, rather than what you think you should have.`,
      },
      {
        heading: 'Living with uncertainty',
        body: `Uncertainty can feel uncomfortable, but it is part of being alive. Trying to eliminate it completely often leads to anxiety, overthinking or making rushed decisions just to feel settled.

Approaches from acceptance and commitment therapy suggest making room for uncertainty while still taking steps towards what matters. You do not need to know where you will be in five years to take a meaningful step this week.`,
      },
      {
        heading: 'Things to try',
        body: `Clarify your values. Ask what kind of person you want to be and what matters to you, regardless of where you end up. The "values compass" exercise in the Toolkit can help.

Think in experiments. Instead of searching for the perfect path, try small experiments: a course, a conversation, a volunteering role, a side project. Notice what energises you.

Focus on the next step, not the whole plan.

Notice comparisons and question them.

Talk to people further along. Many will tell you their paths were far from straight.

Be patient with yourself. Figuring things out takes time, and it is never fully finished.`,
      },
      {
        heading: 'An example',
        body: `Ben, 27, felt like a failure because he did not have a "proper" career. Friends were getting promoted, buying homes and getting engaged. He had changed jobs three times and still did not know what he wanted.

He talked to an older colleague, who described changing careers twice in her thirties. Ben began to see his job changes as experiments rather than failures. He listed what he had enjoyed and what drained him, and took an evening course in something he was curious about. He still did not have it all figured out, but he felt less ashamed and more curious about what came next.

This is a composite example.`,
      },
      {
        heading: 'Milestone birthdays',
        body: `Birthdays ending in zero often bring a burst of reflection and pressure. People may compare their lives to what they imagined at a younger age. This is very common. It can help to remember that ages are arbitrary markers, and that many important things in life happen at unexpected times.`,
      },
      {
        heading: 'In everyday life',
        body: `When someone asks "So what is your plan?", it is okay to say "I am working it out." Most people are.`,
      },
      {
        heading: 'When to look for more support',
        body: `If uncertainty about your life is causing persistent anxiety, low mood or feeling stuck, a therapist or careers adviser can help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Arnett, J. J. (2000). Emerging adulthood: a theory of development from the late teens through the twenties. American Psychologist, 55(5), 469 to 480.',
      'Robinson, O. C. (2015). Emerging adulthood, early adulthood and quarter-life crisis: updating Erikson for the twenty-first century. In R. Žukauskienė (Ed.), Emerging Adulthood in a European Context. Routledge.',
      'Hayes, S. C. (2019). A Liberated Mind. Avery.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_A: Record<string, { heading: string; body: string }[]> = {
  'wasting-your-potential': [
    {
      heading: 'Different seasons of life',
      body: `Life has seasons. There are times for building a career, times for caring for others, times for recovering from illness or loss, and times for rest. During some seasons, progress in one area naturally slows because energy is needed elsewhere.

A season of caring for a child or parent, recovering, or simply getting by is not wasted. It is part of a whole life, and it often builds qualities, such as patience, compassion and resilience, that matter deeply.`,
    },
    {
      heading: 'Success on your own terms',
      body: `It can help to ask what success means to you, rather than to your family, school, or social media. For some, it is creative work; for others, close relationships, community, health, faith, or simply a peaceful life.

Writing your own definition of a good life, and noticing where you already live it, can loosen the grip of an imagined ideal.`,
    },
  ],
  'unrealistic-expectations': [
    {
      heading: 'Noticing all-or-nothing thinking',
      body: `Unrealistic expectations often come with all-or-nothing thinking: if it is not perfect, it is a failure; if I cannot do it all, there is no point. Noticing these thoughts and looking for the middle ground can help. For example, "I did not go to the gym five times, but I went twice, and that still helps."

The Library read on all-or-nothing thinking explores this further.`,
    },
    {
      heading: 'Expectations change over time',
      body: `What is realistic changes with life circumstances. A new baby, a health condition, a bereavement, a demanding job or getting older can all change what you can manage. Expectations that worked before may need adjusting. Updating them is not failure; it is responding to reality.`,
    },
  ],
  'life-figured-out': [
    {
      heading: 'Uncertainty can be an opening',
      body: `Not knowing exactly where life is going can feel frightening, but it also leaves room for possibility. Many people find that some of the most meaningful parts of their lives, such as relationships, careers, places and interests, came from unexpected turns rather than careful plans.

Staying curious and open to opportunities can be as valuable as having a plan.`,
    },
    {
      heading: 'When family expectations add pressure',
      body: `Family members may ask about careers, relationships, marriage or children, sometimes with good intentions. These questions can add to the pressure. It can help to prepare a simple response, such as "I am exploring a few things and will let you know," and to remember that your path does not have to match theirs.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_A)) {
  const rewrite = PRESSURE_REWRITES_A[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
