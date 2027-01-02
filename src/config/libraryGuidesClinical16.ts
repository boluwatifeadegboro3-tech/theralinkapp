import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 14b: full-length rewrites of short Pressure and overload reads
 * (motivation, setbacks, never doing enough, overwhelm and decisions). Each
 * keeps its guide id, title and "Try it" link; only the summary and sections
 * are replaced.
 */
export const PRESSURE_REWRITES_B: Record<string, GuideRewrite> = {
  'feeling-stuck': {
    summary: 'Feeling stuck can be exhausting: you know you want something to change, but you cannot seem to move. Understanding what keeps you stuck, and starting very small, helps get things moving again.',
    sections: [
      {
        heading: 'What feeling stuck is like',
        body: `People describe feeling stuck in many ways: going through the motions, waiting for something to change, knowing what they should do but not doing it, or not knowing what they want at all. It might be about work, relationships, health, creativity, or life in general.

Feeling stuck is common, and it is not a sign of laziness. It is usually a sign that something is getting in the way.`,
      },
      {
        heading: 'What keeps people stuck',
        body: `Common reasons include:
- Low mood or depression, which drains energy and motivation
- Fear of failure, judgement or change
- Not knowing what you want, or having too many options
- Perfectionism, waiting for the perfect time or plan
- Overwhelm, when a change feels too big to start
- Exhaustion or burnout
- Practical barriers, such as money, time or caring responsibilities
- Beliefs like "nothing will change" or "I am not capable"

Often, several of these combine.`,
      },
      {
        heading: 'Motivation follows action',
        body: `When we feel stuck, we often wait for motivation before acting. But motivation tends to follow action, not lead it. Small actions create a sense of progress, which builds energy and confidence for the next step.

This is the idea behind behavioural activation, an approach with strong evidence for low mood: plan small, meaningful actions, do them whatever your mood, and notice the effect.`,
      },
      {
        heading: 'Things to try',
        body: `Name what you are stuck on. Be specific: "I feel stuck in my job" is more useful than "I feel stuck."

Notice what is in the way. Is it fear, tiredness, not knowing, or practical barriers? Different obstacles need different responses.

Make the first step tiny. Choose something you can do in five or ten minutes, such as writing down three options, sending one email, or reading one article.

Notice what you do. "Plan a few small things for this week" in the Toolkit can help you see links between what you do and how you feel.

Change your environment. A walk, a different room, or a new routine can shake things up.

Talk it through. Saying things out loud to someone else often brings clarity.

Accept imperfect action. A rough start is better than a perfect plan that never begins.`,
      },
      {
        heading: 'When you do not know what you want',
        body: `Sometimes feeling stuck comes from not knowing what direction to move in. It can help to:
- Think about times you felt engaged or alive, and what they had in common
- Explore your values: what matters to you, regardless of outcome
- Try small experiments rather than waiting for certainty
- Notice what you feel curious about, even slightly

Clarity often comes from doing, not just thinking.`,
      },
      {
        heading: 'An example',
        body: `Sophie, 35, had felt stuck in her career for years. She knew she wanted something different but kept putting off doing anything. Every time she thought about it, she felt overwhelmed.

She decided to take one tiny step each week: updating one section of her CV, having one coffee with someone in a field she was curious about, and reading about one course. After two months, she had a clearer idea of what interested her and had signed up for an evening class. She still had a long way to go, but she no longer felt stuck.

This is a composite example.`,
      },
      {
        heading: 'Being kind to yourself',
        body: `Feeling stuck often comes with self-criticism, such as "What is wrong with me?" or "I should have sorted this by now." Self-criticism tends to make people feel more stuck, not less. Treating yourself with understanding makes it easier to take small risks and try new things.`,
      },
      {
        heading: 'In everyday life',
        body: `At the start of each week, choose one small action towards what you want. At the end of the week, notice what you did and what you learned.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you have felt stuck for a long time, alongside low mood, loss of interest or hopelessness, it may be depression, which is treatable. Talk to your GP or a therapist. A coach or careers adviser can also help with practical next steps.`,
      },
    ],
    extraReferences: [
      'Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression: A Clinician\'s Guide. Guilford Press.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69 to 119.',
      'Ibarra, H. (2003). Working Identity: Unconventional Strategies for Reinventing Your Career. Harvard Business School Press.',
    ],
  },
  'starting-again-after-setbacks': {
    summary: 'Setbacks are part of any change, whether it is a new habit, a goal or recovery. What matters most is not avoiding setbacks, but how you respond to them and start again.',
    sections: [
      {
        heading: 'Setbacks are normal',
        body: `When we try to make changes, such as exercising more, drinking less, studying, building a business or recovering from illness, setbacks are almost guaranteed. Research on behaviour change shows that progress is rarely a straight line. People often move forward, slip back, and move forward again.

A setback does not mean you have failed or that change is impossible. It is part of the process.`,
      },
      {
        heading: 'The "what the hell" effect',
        body: `After a slip, many people think, "I have blown it now, so I might as well give up." Psychologists sometimes call this the abstinence violation effect, or more informally the "what the hell" effect. One missed workout becomes a missed month; one cigarette becomes a pack.

Recognising this pattern can help. A slip is one moment, not the end of your efforts.`,
      },
      {
        heading: 'Self-compassion helps more than self-criticism',
        body: `It can seem that being hard on yourself after a setback will motivate you to do better. But research suggests the opposite. People who respond to setbacks with self-compassion, meaning understanding and kindness rather than harsh criticism, are more likely to learn from mistakes and try again.

Self-compassion is not letting yourself off the hook. It is recognising that everyone struggles, and treating yourself as you would a friend.`,
      },
      {
        heading: 'Learning from setbacks',
        body: `After a setback, when you feel calmer, try asking:
- What happened just before the setback?
- What was I feeling or thinking?
- Were there warning signs?
- What helped in the past, and what did not?
- What would I do differently next time?

Setbacks often reveal useful information about triggers, needs and gaps in your plan.`,
      },
      {
        heading: 'Things to try',
        body: `Start again quickly. The sooner you return to your plan, the easier it is.

Make the next step small. You do not need to get back to where you were immediately. Choose one small action.

Adjust your plan. If something keeps tripping you up, change it. Your plan should fit your real life.

Plan for high-risk times. Think about situations where setbacks are more likely and how you will handle them.

Remember your reasons. Why did you want this change in the first place?

Notice progress. Look at how far you have come, not only the slip.`,
      },
      {
        heading: 'Bigger setbacks',
        body: `Some setbacks are larger: losing a job, a relapse in mental or physical health, a business failing, or an exam result. These can bring grief, shame and fear. It is important to give yourself time to feel these emotions before planning what comes next.

Talking to people you trust, getting practical support, and breaking the way forward into small steps can help.`,
      },
      {
        heading: 'An example',
        body: `Kemi, 41, had been running three times a week for two months when she got ill and stopped for three weeks. When she felt better, she felt she had lost all her progress and did not want to start again.

She reminded herself that a break was not failure, and decided to do one short, easy run. It was harder than before, but she finished it. She adjusted her goal to two runs a week for a while. Within a month, she was back to her routine, and she had learned that she could start again after a break.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `When you notice a slip, try saying to yourself: "This is a setback, not the end. What is one small thing I can do next?"`,
      },
      {
        heading: 'When to look for more support',
        body: `If setbacks are linked to alcohol, drugs, gambling, eating or self-harm, or if you feel hopeless about change, talk to your GP or a specialist service. Support makes a difference. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Marlatt, G. A. & Donovan, D. M. (2005). Relapse Prevention: Maintenance Strategies in the Treatment of Addictive Behaviors (2nd ed.). Guilford Press.',
      'Breines, J. G. & Chen, S. (2012). Self-compassion increases self-improvement motivation. Personality and Social Psychology Bulletin, 38(9), 1133 to 1143.',
      'Prochaska, J. O. & DiClemente, C. C. (1983). Stages and processes of self-change of smoking. Journal of Consulting and Clinical Psychology, 51(3), 390 to 395.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_B: Record<string, { heading: string; body: string }[]> = {
  'feeling-stuck': [
    {
      heading: 'Stuck in a relationship or situation',
      body: `Sometimes feeling stuck is about a relationship, living situation or job that does not feel right but is hard to leave. Fear, money, children, practical ties, or not knowing what else is possible can all keep people in place.

It can help to separate the decision into smaller questions: What would need to change? What information do I need? Who could I talk to? If a relationship involves control, fear or abuse, please contact a specialist support service.`,
    },
    {
      heading: 'The comfort of the familiar',
      body: `Even when a situation is unhappy, it can feel safer than the unknown. Change involves risk and loss, even positive change. Recognising this can help you be patient with yourself. It can also help to imagine your life in a year if nothing changes, and compare that to the discomfort of trying something new.`,
    },
  ],
  'starting-again-after-setbacks': [
    {
      heading: 'Setbacks in mental health recovery',
      body: `If you are recovering from depression, anxiety, an eating disorder, addiction or another mental health condition, setbacks can be especially frightening. You might worry that you are back at square one.

In reality, recovery rarely follows a straight line, and setbacks often happen during times of stress. The skills and understanding you have built are still there. Reaching out to your support network, therapist or care team early can help you get back on track.`,
    },
    {
      heading: 'Building resilience',
      body: `Each time you start again after a setback, you strengthen your ability to cope with difficulty. Psychologists call this resilience: not never falling, but getting back up.

Reflecting on past setbacks you have recovered from, and what helped, can remind you that you have done it before and can do it again.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_B)) {
  const rewrite = PRESSURE_REWRITES_B[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
