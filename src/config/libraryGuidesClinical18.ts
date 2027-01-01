import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 15b: full-length rewrites of short Pressure and overload reads
 * (motivation, comparison, asking for help, thinking traps and people
 * pleasing). Each keeps its guide id, title and "Try it" link; only the
 * summary and sections are replaced.
 */
export const PRESSURE_REWRITES_D: Record<string, GuideRewrite> = {
  'losing-motivation': {
    summary: 'Motivation naturally rises and falls. When it disappears for a while, it can feel like something is wrong with you. Understanding what drains motivation, and starting with small wins, helps it return.',
    sections: [
      {
        heading: 'Why motivation fades',
        body: `Motivation is not a fixed trait. It changes with energy, mood, stress, meaning and circumstances. Common reasons it fades include:
- Tiredness, poor sleep or illness
- Stress, overwhelm or burnout
- Low mood or depression
- Goals that feel too big, vague or not your own
- Lack of progress or feedback
- Boredom or routine
- Life changes, such as a new job, loss or moving

Losing motivation is a signal, not a character flaw.`,
      },
      {
        heading: 'Motivation follows action',
        body: `It is common to wait for motivation before starting something. But often motivation comes after we begin. Small actions create a sense of progress, which builds energy for the next step.

This is why breaking things into small wins can be so powerful. The "one small win" exercise in the Toolkit helps you choose and complete one achievable step.`,
      },
      {
        heading: 'Finding your why',
        body: `Motivation is stronger when goals connect to what matters to you. Research on self-determination theory suggests we are most motivated when we feel a sense of choice, competence and connection.

Ask yourself: Why does this matter to me? Is this my goal, or someone else's? Reconnecting with your reasons, or adjusting goals that no longer fit, can renew motivation.`,
      },
      {
        heading: 'Things to try',
        body: `Start tiny. Choose a step so small it feels easy, such as writing one sentence or doing two minutes of exercise.

Use the two-minute rule. Commit to just two minutes. Often, you will keep going.

Make it easier. Reduce barriers: lay out your trainers, prepare your workspace, or put the book by your bed.

Track progress. Seeing what you have done, on a calendar or list, can build momentum.

Add variety or fun. Change your routine, try a new approach, or pair a task with something enjoyable, like music.

Get support. Tell someone your plan, work alongside a friend, or join a group.

Rest. Sometimes low motivation is a sign you need rest, not more effort.`,
      },
      {
        heading: 'When motivation is low for a long time',
        body: `If motivation has been very low for weeks, alongside low mood, loss of interest, tiredness or hopelessness, it may be depression. In depression, the brain's reward system is affected, so things that used to feel motivating no longer do. This is not laziness. Depression is treatable, and approaches like behavioural activation work by gently rebuilding activity step by step.`,
      },
      {
        heading: 'An example',
        body: `Josh, 28, had been learning to play guitar but lost interest after a few months. He felt guilty every time he saw it in the corner.

He decided to commit to just five minutes a day, playing songs he enjoyed rather than practising scales. Some days, five minutes became half an hour. He also joined an online group of beginners. Slowly, his motivation returned, and he began to enjoy playing again.

This is a composite example.`,
      },
      {
        heading: 'Motivation at work',
        body: `Low motivation at work can come from unclear goals, too much or too little challenge, lack of recognition, poor relationships, or feeling that your work does not matter. It can help to talk to your manager about what would help, look for small ways to make work more meaningful, or consider whether a change is needed.`,
      },
      {
        heading: 'In everyday life',
        body: `Each morning, choose one small win for the day. At night, notice whether you did it, and how it felt.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low motivation is lasting, affecting your daily life, or comes with low mood or hopelessness, talk to your GP or a therapist. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Ryan, R. M. & Deci, E. L. (2000). Self-determination theory and the facilitation of intrinsic motivation, social development, and well-being. American Psychologist, 55(1), 68 to 78.',
      'Treadway, M. T. & Zald, D. H. (2011). Reconsidering anhedonia in depression: lessons from translational neuroscience. Neuroscience and Biobehavioral Reviews, 35(3), 537 to 556.',
      'Amabile, T. & Kramer, S. (2011). The Progress Principle. Harvard Business Review Press.',
    ],
  },
  'comparison-keeping-up': {
    summary: 'Keeping up with others, in money, lifestyle, success or appearance, can feel like an endless race. Comparison is human, but focusing on what matters to you brings more peace than trying to match everyone else.',
    sections: [
      {
        heading: 'The pressure to keep up',
        body: `Keeping up might mean feeling you need the same car, house, holidays, clothes, career progress or family milestones as people around you. It can also mean feeling pressure to be as busy, fit, successful or happy as others seem to be.

This pressure can come from friends, colleagues, family, neighbours, social media and advertising.`,
      },
      {
        heading: 'Why we compare',
        body: `Humans naturally compare themselves with others to understand where they stand. Psychologists call this social comparison. It can sometimes motivate us, but it often leaves us feeling worse, especially when we compare upwards to people who seem to have more.

Research suggests that people's satisfaction with their income or possessions often depends more on how they compare with others than on what they actually have. This means keeping up can feel like a treadmill: as soon as you catch up, the target moves.`,
      },
      {
        heading: 'The costs of keeping up',
        body: `Trying to keep up can lead to:
- Financial stress and debt
- Working longer hours than you want
- Feeling dissatisfied with what you have
- Less time for relationships, rest and what you enjoy
- Anxiety, envy and low self-esteem

It can also pull you away from your own values and towards other people's priorities.`,
      },
      {
        heading: 'Things to try',
        body: `Notice comparisons. Pay attention to when you compare yourself with others and how it makes you feel.

Ask what you really want. Do you want this because it matters to you, or because others have it?

Clarify your values. What makes a good life for you? Time with family, creativity, security, adventure, community?

Practise gratitude. Regularly noting what you have can counter the sense of lack.

Limit triggers. Reduce time on social media or with people who fuel comparison, if possible.

Talk openly about money and pressures. Often, others feel the same and are struggling more than they show.`,
      },
      {
        heading: 'Money and comparison',
        body: `Comparison often affects spending. People may spend beyond their means to keep up, leading to debt and stress. If money worries are building, it can help to make a simple budget, focus spending on what matters most to you, and seek free debt advice if needed. The Library read on financial stress may also help.`,
      },
      {
        heading: 'An example',
        body: `Kieran, 36, and his partner felt pressure to keep up with friends who were buying bigger houses, going on expensive holidays and sending their children to private activities. They took on debt and worked long hours, and felt constantly stressed.

After a difficult conversation, they talked about what really mattered to them: time together, security and a few close friendships. They cut back on spending, paid down debt, and planned simpler holidays. They still noticed comparisons sometimes, but felt more in control and more content.

This is a composite example.`,
      },
      {
        heading: 'Comparison and identity',
        body: `Sometimes keeping up is about belonging and identity: fitting in with a group, proving yourself to family, or showing that you have made it. These needs are understandable. It can help to find other ways to feel connected and valued that do not depend on matching others.`,
      },
      {
        heading: 'In everyday life',
        body: `When you notice the urge to keep up, pause and ask: "Will this matter to me in a year? Does it fit what I value?"`,
      },
      {
        heading: 'When to look for more support',
        body: `If comparison is causing persistent anxiety, low mood or money problems, talk to your GP, a therapist, or a free debt advice service.`,
      },
    ],
    extraReferences: [
      'Festinger, L. (1954). A theory of social comparison processes. Human Relations, 7(2), 117 to 140.',
      'Boyce, C. J., Brown, G. D. A. & Moore, S. C. (2010). Money and happiness: rank of income, not income, affects life satisfaction. Psychological Science, 21(4), 471 to 475.',
      'Kasser, T. (2002). The High Price of Materialism. MIT Press.',
    ],
  },
  'struggling-to-ask-for-help': {
    summary: 'Asking for help can feel uncomfortable, even when you really need it. Many people would rather struggle alone than feel like a burden. But asking for help is a strength, and most people are glad to be asked.',
    sections: [
      {
        heading: 'Why asking feels hard',
        body: `Common reasons people struggle to ask for help include:
- Not wanting to be a burden
- Fear of looking weak, incompetent or needy
- Believing you should be able to cope alone
- Worry about rejection or being let down
- Past experiences where asking did not go well
- Not knowing what to ask for
- Cultural or family messages about independence

These reasons are understandable, but they can leave you isolated and exhausted.`,
      },
      {
        heading: 'What research tells us',
        body: `Studies show that people consistently underestimate how willing others are to help, and how positively helpers feel afterwards. Helping others often brings a sense of meaning and connection. Asking for help can strengthen relationships rather than strain them.

People who ask for help at work are often seen as more competent, not less, especially when they ask thoughtful questions.`,
      },
      {
        heading: 'Things to try',
        body: `Start small. Ask for something minor, such as advice or a small favour, to build confidence.

Be specific. "Could you pick up the children on Thursday?" is easier to say yes to than "I need help."

Choose the right person. Think about who is likely to be supportive and able to help.

Give people a way to say no. "No worries if you cannot" can make asking feel less pressured.

Notice your thoughts. If you think "I am a burden," ask whether you would think that of a friend who asked you.

Practise receiving help graciously. A simple thank you is enough.

The "reach out" exercise in the Toolkit can help you plan who to contact and what to say.`,
      },
      {
        heading: 'Asking for emotional support',
        body: `Asking for emotional support, such as saying "I am struggling and could use someone to talk to", can feel especially vulnerable. You might start with someone you trust, or with a helpline, text service or professional. You do not have to share everything at once.`,
      },
      {
        heading: 'An example',
        body: `Maya, 33, had always prided herself on being independent. When she became ill and struggled to manage work, cooking and her flat, she kept it to herself, feeling embarrassed.

A friend noticed and asked how she was. Maya admitted she was struggling. Her friend organised a group to drop off meals and help with shopping. Maya felt uncomfortable at first, but also deeply touched. She realised her friends were glad to help, and it brought them closer.

This is a composite example.`,
      },
      {
        heading: 'Help for men and people raised to be self-reliant',
        body: `Many men, and others raised to value self-reliance, find asking for help particularly hard. This can mean struggling alone with stress, health problems or mental health difficulties for a long time. Reaching out is a sign of strength and good sense, not weakness. Support is available, including services designed with men in mind.`,
      },
      {
        heading: 'When help is not available',
        body: `Sometimes people do ask and do not get the help they need. This can be painful and make it harder to ask again. It can help to try different people or services, and to remember that one person's response is not a measure of your worth.`,
      },
      {
        heading: 'In everyday life',
        body: `This week, try asking one person for one small thing. Notice how it feels, and how they respond.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are struggling and find it very hard to reach out, a GP, helpline or therapist can be a good starting point. If you are in crisis, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Flynn, F. J. & Lake, V. K. B. (2008). If you need help, just ask: underestimating compliance with direct requests for help. Journal of Personality and Social Psychology, 95(1), 128 to 143.',
      'Brooks, A. W., Gino, F. & Schweitzer, M. E. (2015). Smart people ask for (my) advice: seeking advice boosts perceptions of competence. Management Science, 61(6), 1421 to 1435.',
      'Seidler, Z. E. et al. (2016). The role of masculinity in men\'s help-seeking for depression: a systematic review. Clinical Psychology Review, 49, 106 to 118.',
    ],
  },
  'all-or-nothing-thinking': {
    summary: 'All-or-nothing thinking sees things in extremes: perfect or failure, always or never, good or bad. It is a common thinking trap, and learning to find the middle ground can ease pressure and help you keep going.',
    sections: [
      {
        heading: 'What it sounds like',
        body: `All-or-nothing thinking, sometimes called black-and-white thinking, might sound like:
- "If it is not perfect, it is worthless."
- "I missed one workout, so I have failed."
- "I always mess things up."
- "Nobody ever listens to me."
- "If I cannot do it all, there is no point starting."

It is one of the most common thinking traps described in cognitive behavioural therapy.`,
      },
      {
        heading: 'Why it happens',
        body: `All-or-nothing thinking simplifies a complicated world. When we are stressed, tired, anxious or low, the mind tends to think in extremes. Perfectionism, harsh self-criticism and past experiences of criticism can also feed it.

It can feel motivating, as if high standards keep you on track. But it often leads to giving up, procrastinating, or feeling like a failure.`,
      },
      {
        heading: 'How it affects you',
        body: `All-or-nothing thinking can:
- Turn small setbacks into total failures
- Stop you starting things unless you can do them perfectly
- Make you dismiss progress
- Affect relationships, by seeing people as all good or all bad
- Increase anxiety, low mood and stress`,
      },
      {
        heading: 'Finding the middle ground',
        body: `Most things in life exist on a spectrum. A day can be partly good and partly hard. A project can be good enough without being perfect. A person can be kind and also make mistakes.

Learning to notice the shades of grey helps you respond more flexibly and fairly, to yourself and others.`,
      },
      {
        heading: 'Things to try',
        body: `Notice extreme words. Watch for always, never, completely, totally, perfect, failure.

Rate on a scale. Instead of "good" or "bad", rate things from 0 to 10. A presentation might be a 6, not a disaster.

Look for exceptions. If you think "I always mess up", list times you did not.

Ask what a friend would say. Would they see this situation in such extreme terms?

Try "both, and". "I made a mistake, and I also did a lot well."

Value partial progress. Doing some is better than doing none.

The "thought challenge" exercise in the Toolkit can help you test extreme thoughts.`,
      },
      {
        heading: 'An example',
        body: `Lena, 27, started a healthy eating plan. After eating a slice of cake at a party, she thought, "I have ruined it," and spent the rest of the weekend eating whatever she wanted, then felt guilty.

She learned to notice all-or-nothing thinking. Next time, she reminded herself that one slice of cake did not undo her efforts, and returned to her usual meals the next day. She also noticed the same pattern at work and in friendships, and began looking for the middle ground more often.

This is a composite example.`,
      },
      {
        heading: 'All-or-nothing in relationships',
        body: `In relationships, all-or-nothing thinking can mean seeing people as completely wonderful or completely awful, sometimes switching between the two. This can lead to conflict and hurt. Remembering that people have good and difficult sides, and that one argument does not define a relationship, can help.`,
      },
      {
        heading: 'In everyday life',
        body: `At the end of each day, rate it from 0 to 10 instead of calling it good or bad. Notice what made it that number.`,
      },
      {
        heading: 'When to look for more support',
        body: `If all-or-nothing thinking is linked to perfectionism, anxiety, depression, eating difficulties or intense relationships, CBT or other therapies can help. Talk to your GP or a therapist.`,
      },
    ],
    extraReferences: [
      'Beck, A. T. (1976). Cognitive Therapy and the Emotional Disorders. International Universities Press.',
      'Burns, D. D. (1980). Feeling Good: The New Mood Therapy. William Morrow.',
      'Egan, S. J. et al. (2007). The relationship between dichotomous thinking and perfectionism. Behavioural and Cognitive Psychotherapy, 35(3), 343 to 350.',
    ],
  },
  'overthinking-exhaustion': {
    summary: 'Going over and over things, whether it is the past or what might happen, can leave you drained without bringing answers. Learning to notice the loop and step out of it gives your mind a chance to rest.',
    sections: [
      {
        heading: 'What overthinking is like',
        body: `Overthinking usually takes two forms:
- Rumination: going over past events, mistakes or conversations again and again
- Worry: imagining future problems and what might go wrong

You might replay a conversation for hours, analyse every possible meaning of a message, or run through endless what-if scenarios. Afterwards, you feel tired, tense and no closer to a solution.`,
      },
      {
        heading: 'Why it is so tiring',
        body: `Overthinking keeps the mind busy and the body's stress response switched on. It uses mental energy, disrupts sleep, and makes it harder to concentrate on other things. Research links rumination with depression and anxiety, and suggests that it can keep low mood going.

Overthinking often feels productive, as if you are solving a problem. But going over the same ground rarely leads to new answers.`,
      },
      {
        heading: 'Why we overthink',
        body: `People overthink for many reasons: trying to understand what went wrong, avoid future mistakes, feel prepared, or gain a sense of control. Perfectionism, anxiety, low self-esteem and past difficult experiences can all make overthinking more likely.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the loop. Ask: "Am I solving a problem, or going round in circles?"

Name it. "I am overthinking again." This creates a little distance.

Park the worry. Write the thought down and choose a time to come back to it later. The "park the worry" exercise in the Toolkit can help.

Swap "why" for "how". Instead of "Why am I like this?", ask "What is one small thing I could do now?"

Problem-solve if possible. If there is something you can do, choose one small step.

Shift attention. Do something absorbing that uses your senses or hands, such as cooking, walking, puzzles or music.

Move your body. Physical activity can interrupt the thinking cycle.

Talk it out, once. Sharing a worry with someone can help, but repeatedly seeking reassurance can keep overthinking going.

Practise mindfulness. Noticing thoughts without getting caught up in them is a skill that improves with practice.`,
      },
      {
        heading: 'Overthinking at night',
        body: `Overthinking often gets worse at night, when there are fewer distractions. Writing down worries earlier in the evening, keeping a notebook by the bed, and using calming techniques can help. The Library read on racing minds at night has more ideas.`,
      },
      {
        heading: 'An example',
        body: `Aisha, 31, would spend hours replaying conversations at work, wondering whether she had said the wrong thing. By evening, she felt exhausted and could not switch off.

She started noticing when she was overthinking and writing the thought down with a time to revisit it. Usually, by then, it did not seem important. She also took a short walk at lunchtime to clear her head. The overthinking did not disappear, but she spent less time stuck in it and felt less drained.

This is a composite example.`,
      },
      {
        heading: 'Overthinking and decisions',
        body: `Overthinking can make decisions feel impossible, as you weigh every option endlessly. It can help to set a time limit for deciding, narrow options down to two or three, and accept that most decisions do not need to be perfect.`,
      },
      {
        heading: 'In everyday life',
        body: `When you notice yourself overthinking, try saying: "Thank you, mind. I have heard you. I will come back to this later." Then turn your attention to something in front of you.`,
      },
      {
        heading: 'When to look for more support',
        body: `If overthinking is constant, affecting your sleep and mood, or linked to anxiety or depression, talk to your GP or a therapist. CBT and approaches focused on rumination can help. If you are having thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Nolen-Hoeksema, S., Wisco, B. E. & Lyubomirsky, S. (2008). Rethinking rumination. Perspectives on Psychological Science, 3(5), 400 to 424.',
      'Watkins, E. R. (2016). Rumination-Focused Cognitive-Behavioral Therapy for Depression. Guilford Press.',
      'Querstret, D. & Cropley, M. (2013). Assessing treatments used to reduce rumination and/or worry: a systematic review. Clinical Psychology Review, 33(8), 996 to 1009.',
    ],
  },
  'fear-of-disappointing-people': {
    summary: 'The fear of letting people down can drive you to overwork, overcommit and hide your own needs. Disappointing people sometimes is unavoidable, and learning to tolerate it can make life more honest and less exhausting.',
    sections: [
      {
        heading: 'What the fear looks like',
        body: `Fear of disappointing people might show up as:
- Saying yes when you want to say no
- Overworking to meet everyone's expectations
- Avoiding difficult conversations
- Feeling anxious when someone seems unhappy with you
- Hiding your own needs or opinions
- Apologising often, even when you have done nothing wrong

It is closely linked to people pleasing.`,
      },
      {
        heading: 'Where it comes from',
        body: `This fear often develops in childhood, especially if approval felt conditional on being good, helpful or successful. It can also grow from experiences of criticism, conflict, rejection or being the one who kept the peace.

Underneath is often a belief that other people's disappointment means you are bad, unlovable or at risk of being rejected.`,
      },
      {
        heading: 'The cost of avoiding disappointment',
        body: `Trying never to disappoint anyone can lead to:
- Exhaustion and burnout
- Resentment, as your needs go unmet
- Losing touch with what you want
- Relationships that feel one-sided
- Anxiety and low self-esteem

Ironically, trying to please everyone often means not being fully honest, which can make relationships less close.`,
      },
      {
        heading: 'Disappointment is survivable',
        body: `Disappointing people is part of being human. Everyone has limits, and sometimes your needs, values or capacity will not match what someone else wants. In healthy relationships, people can feel disappointed and still care about you.

Learning to tolerate others' disappointment, without rushing to fix it, is a skill that can be built.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the fear. When you feel pressure to say yes or overextend, pause and ask: "Am I doing this because I want to, or because I fear disappointing them?"

Start small. Practise saying no or stating a preference in low-stakes situations.

Use clear, kind language. "I cannot do that this week, but I hope it goes well." The "communication templates" exercise in the Toolkit offers phrases.

Let disappointment exist. If someone is disappointed, acknowledge it without taking it all on: "I understand that is frustrating."

Remember your values. What kind of relationships do you want? Honest ones often require some disappointment.

Notice what happens. Often, others' reactions are milder than you feared.`,
      },
      {
        heading: 'An example',
        body: `Tom, 30, always said yes to his manager, his family and his friends. He worked late, helped everyone move house, and rarely had time for himself. He felt exhausted and resentful.

He started practising small nos, such as declining an extra project and saying he could not help a friend move but could bring food afterwards. He felt guilty and anxious at first. But most people responded with understanding. Over time, he felt more in control of his time and more honest in his relationships.

This is a composite example.`,
      },
      {
        heading: 'When someone reacts badly',
        body: `Sometimes, setting limits leads to anger, guilt-tripping or withdrawal from others. This can be painful. It may show that the relationship relied on you always giving. You can stay kind and still hold your boundary. If someone consistently reacts with control or threats, that is a concern, and support is available.`,
      },
      {
        heading: 'In everyday life',
        body: `Before agreeing to something, try saying, "Let me check and get back to you." This gives you time to decide what you really want.`,
      },
      {
        heading: 'When to look for more support',
        body: `If fear of disappointing people is causing anxiety, burnout or difficulty in relationships, a therapist can help you explore where it comes from and build confidence in setting boundaries.`,
      },
    ],
    extraReferences: [
      'Braiker, H. B. (2001). The Disease to Please. McGraw-Hill.',
      'Exline, J. J. et al. (2012). People-pleasing through eating: sociotropy predicts greater eating in response to perceived social pressure. Journal of Social and Clinical Psychology, 31(2), 169 to 193.',
      'Beck, A. T. (1983). Cognitive therapy of depression: new perspectives. In P. J. Clayton & J. E. Barrett (Eds.), Treatment of Depression. Raven Press.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_D: Record<string, { heading: string; body: string }[]> = {
  'losing-motivation': [
    {
      heading: 'Burnout and motivation',
      body: `Sometimes loss of motivation is a sign of burnout: long-term stress that leaves you exhausted, detached and feeling less effective. In burnout, pushing harder usually makes things worse. What helps is rest, reducing demands, reconnecting with meaning, and support. The Library read on burnout explores this further.`,
    },
    {
      heading: 'Be kind to yourself',
      body: `Low motivation often comes with self-criticism: "I am lazy," "I should be doing more." Self-criticism tends to drain motivation further. Treating yourself with understanding, and recognising that motivation naturally fluctuates, makes it easier to take the next small step.`,
    },
    {
      heading: 'Habits carry you when motivation dips',
      body: `Motivation comes and goes, but habits can keep you going when it dips. Linking an activity to an existing routine, such as stretching after brushing your teeth, makes it more automatic and less dependent on how you feel. The Library read on habits that stick has more ideas.`,
    },
  ],
  'comparison-keeping-up': [
    {
      heading: 'Contentment is not complacency',
      body: `Some people worry that being content with what they have will stop them from growing. But contentment and growth can go together. Contentment means appreciating what you have now, while still choosing goals that matter to you, rather than chasing goals because others have them.`,
    },
    {
      heading: 'What research says about happiness',
      body: `Research suggests that, beyond meeting basic needs, more possessions bring limited lasting happiness. Experiences, relationships, a sense of purpose, and time for what we value tend to matter more for wellbeing. Spending on experiences and on others is often linked with more happiness than spending on things.`,
    },
  ],
  'struggling-to-ask-for-help': [
    {
      heading: 'Asking for help at work',
      body: `At work, asking for help can feel risky, especially in competitive environments or new roles. But asking clarifying questions, seeking advice, and admitting when you are overloaded usually leads to better outcomes and fewer mistakes. Good managers want to know when someone is struggling.`,
    },
    {
      heading: 'Help is part of healthy relationships',
      body: `Healthy relationships involve give and take. If you always give and never receive, relationships can become unbalanced. Allowing others to help you gives them the chance to show they care, and can deepen trust and closeness. You can return the support when you are able.`,
    },
  ],
  'all-or-nothing-thinking': [
    {
      heading: 'Other common thinking traps',
      body: `All-or-nothing thinking often comes with other thinking traps, such as:
- Catastrophising: expecting the worst possible outcome
- Overgeneralising: seeing one event as a never-ending pattern
- Mind reading: assuming you know what others think
- Discounting the positive: dismissing good things as not counting

Learning to spot these patterns is a core part of CBT. The Library read on thinking traps explores them further.`,
    },
    {
      heading: 'Progress, not perfection',
      body: `A helpful phrase for all-or-nothing thinking is "progress, not perfection". Change rarely happens in one leap. Small, imperfect steps, repeated over time, usually lead further than waiting until you can do everything perfectly.`,
    },
  ],
  'overthinking-exhaustion': [
    {
      heading: 'Seeking reassurance',
      body: `When overthinking, it is common to seek reassurance from others: asking whether you did the right thing, whether someone is upset with you, or whether things will be okay. Reassurance can bring brief relief, but often the doubt returns, and you need more. Gradually reducing reassurance seeking, and learning to tolerate uncertainty, can help break the cycle.`,
    },
    {
      heading: 'After seeing people',
      body: `Many people replay conversations after being with others and worry about how they came across. This is especially common in social anxiety. Others are usually focused on themselves, and most small slips go unnoticed. If this is a big problem for you, the Library read on social anxiety may help.`,
    },
    {
      heading: 'Reflection versus rumination',
      body: `Not all thinking about the past is unhelpful. Reflection looks at what happened with curiosity and leads to learning or action. Rumination is repetitive, focuses on what is wrong, and goes round in circles. A useful test is to ask: "After ten minutes of thinking about this, do I have a new idea or plan, or do I just feel worse?"`,
    },
  ],
  'fear-of-disappointing-people': [
    {
      heading: 'Guilt is not proof you did wrong',
      body: `When you start saying no or putting your needs first, you may feel guilty. This guilt often comes from old rules, not from actually doing something wrong. It can help to remind yourself: "Feeling guilty does not mean I am being unkind. It means I am doing something new."`,
    },
    {
      heading: 'Disappointment and closeness',
      body: `Being able to disappoint someone and stay connected is a sign of a secure relationship. When people can express honest needs and limits, and others can feel disappointed without withdrawing love, relationships become stronger and more authentic. Avoiding all disappointment can keep relationships at a surface level.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_D)) {
  const rewrite = PRESSURE_REWRITES_D[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
