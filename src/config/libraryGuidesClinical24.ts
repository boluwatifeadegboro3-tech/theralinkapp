import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Remaining short reads, part 6: anxiety, body image, boundaries, habits,
 * life transitions and loneliness. Each keeps its guide id, title and
 * "Try it" link; only the summary and sections are replaced.
 */
export const REMAINING_REWRITES_6: Record<string, GuideRewrite> = {
  'avoidance-and-exposure': {
    summary: 'Avoiding what makes us anxious brings quick relief but keeps fear going in the long run. Gradually facing feared situations, known as exposure, is one of the most effective ways to reduce anxiety. It works best in small, planned steps.',
    sections: [
      {
        heading: 'How avoidance keeps anxiety going',
        body: `When something makes us anxious, avoiding it brings immediate relief. The brain learns: "Avoiding kept me safe." So next time, the urge to avoid is stronger. Over time, avoidance can spread, making life smaller and anxiety bigger.

Avoidance can be obvious, such as not going to parties, or subtle, such as going but staying near the exit, avoiding eye contact, or always bringing a "safe" person. These subtle forms are called safety behaviours.`,
      },
      {
        heading: 'How exposure works',
        body: `Exposure means gradually and repeatedly facing feared situations, without escaping or using safety behaviours, until the anxiety reduces or you learn that what you feared does not happen, or that you can cope.

Research shows exposure is one of the most effective treatments for phobias, panic, social anxiety, OCD, PTSD and health anxiety. It works by helping the brain learn new, more accurate information about danger and coping.`,
      },
      {
        heading: 'Building an exposure ladder',
        body: `An exposure ladder (or hierarchy) is a list of feared situations, ranked from least to most frightening:
1. List situations you avoid or fear.
2. Rate each from 0 to 10 for how anxious it would make you.
3. Order them from lowest to highest.
4. Start with a step around 3 or 4.
5. Repeat each step until it feels easier, then move up.

The "Build your fear ladder" exercise in the Toolkit guides you through building one.`,
      },
      {
        heading: 'Tips for exposure',
        body: `Go gradually. Choose steps that feel challenging but manageable.

Stay long enough. Try to stay until anxiety drops a little, or until you have learned something new.

Drop safety behaviours. Gradually let go of things you do to feel safe.

Repeat often. Regular practice works better than occasional big steps.

Expect discomfort. Feeling anxious during exposure is a sign it is working.

Notice what you learn. After each step, ask: "What happened? Was it as bad as I predicted?"`,
      },
      {
        heading: 'An example',
        body: `Faith, 28, had avoided driving on motorways since a near-miss three years earlier. She took long detours and felt embarrassed.

She built an exposure ladder: sitting in the car at a motorway service station, driving one junction with a friend at a quiet time, then one junction alone, then longer stretches. She repeated each step until it felt easier. Over two months, she worked up to driving a full journey on the motorway. She still felt some nerves, but the fear no longer controlled her.

This is a composite example.`,
      },
      {
        heading: 'When to get help with exposure',
        body: `Exposure can be done as self-help for milder fears, but for severe anxiety, trauma or OCD, it is best done with a trained therapist, who can help you plan steps safely and support you through them. Exposure for trauma should always be done with a professional.`,
      },
      {
        heading: 'In everyday life',
        body: `Notice one small thing you avoid because of anxiety. Could you try a slightly braver version this week?`,
      },
      {
        heading: 'When to look for more support',
        body: `If avoidance is limiting your life, talk to your GP or a CBT therapist. Exposure-based CBT is recommended for most anxiety conditions.`,
      },
    ],
    extraReferences: [
      'Craske, M. G. et al. (2014). Maximizing exposure therapy: an inhibitory learning approach. Behaviour Research and Therapy, 58, 10 to 23.',
      'Abramowitz, J. S., Deacon, B. J. & Whiteside, S. P. H. (2019). Exposure Therapy for Anxiety (2nd ed.). Guilford Press.',
      'Salkovskis, P. M. (1991). The importance of behaviour in the maintenance of anxiety and panic: a cognitive account. Behavioural Psychotherapy, 19(1), 6 to 19.',
    ],
  },
  'comparing-bodies': {
    subtopic: 'Body image',
    summary: 'Comparing your body with others, in person or online, is very common and often leaves people feeling worse. Understanding why we compare, and shifting how we relate to our bodies, can ease the pressure.',
    sections: [
      {
        heading: 'Why we compare',
        body: `Humans naturally compare themselves with others to understand where they stand. When it comes to bodies, comparison is everywhere: in magazines, adverts, social media, gyms and conversations. Many images we see are edited, filtered, posed or show bodies that are not typical.

Research shows that comparing our bodies with people we see as more attractive tends to increase body dissatisfaction, low mood and disordered eating.`,
      },
      {
        heading: 'Social media and bodies',
        body: `Social media has made body comparison constant. Studies suggest that spending more time on image-focused platforms is linked with poorer body image, especially among young people. Even knowing images are edited does not fully protect us from their effect.

Algorithms can also show more of the same content, so if you look at fitness or weight-loss posts, you may see more of them.`,
      },
      {
        heading: 'How comparison affects us',
        body: `Body comparison can lead to:
- Feeling unhappy with your appearance
- Checking your body in mirrors or photos
- Avoiding social events, photos or activities like swimming
- Dieting, over-exercising or disordered eating
- Low self-esteem and anxiety

It can also take up a lot of time and mental energy.`,
      },
      {
        heading: 'Things to try',
        body: `Notice comparison. When you feel worse about your body, ask: "Who or what was I comparing myself with?"

Spot thinking traps. "Everyone else looks better than me" is overgeneralising. The "cognitive distortions" exercise in the Toolkit can help.

Curate your feed. Unfollow accounts that make you feel bad and follow those that show diverse bodies or focus on other interests.

Focus on function. Appreciate what your body does: walking, hugging, breathing, carrying, creating.

Limit body checking. Notice how often you check mirrors or photos and try reducing it gradually.

Talk kindly. Speak about your body as you would about a friend's.`,
      },
      {
        heading: 'An example',
        body: `Lily, 19, spent hours on social media looking at fitness influencers. Afterwards, she felt disgusted with her body and would skip meals. She began avoiding the beach with friends.

A counsellor at university helped her notice the pattern. Lily unfollowed many accounts and followed artists and musicians instead. She practised noticing comparison and appreciating what her body could do. Gradually, she felt less preoccupied with her appearance and began eating regularly again.

This is a composite example.`,
      },
      {
        heading: 'Body neutrality',
        body: `Some people find "body positivity" hard, because loving their body feels out of reach. Body neutrality offers an alternative: accepting your body without needing to love or hate it, and focusing less on appearance and more on how you live. This can feel more realistic for many people.`,
      },
      {
        heading: 'In everyday life',
        body: `Notice one thing your body helped you do today, such as climbing stairs, laughing, or hugging someone.`,
      },
      {
        heading: 'When to look for more support',
        body: `If body comparison is affecting your eating, exercise, mood or daily life, please talk to your GP or an eating disorder service. Early support makes a big difference.`,
      },
    ],
    extraReferences: [
      'Fardouly, J. & Vartanian, L. R. (2016). Social media and body image concerns: current research and future directions. Current Opinion in Psychology, 9, 1 to 5.',
      'Myers, T. A. & Crowther, J. H. (2009). Social comparison as a predictor of body dissatisfaction: a meta-analytic review. Journal of Abnormal Psychology, 118(4), 683 to 698.',
      'Tylka, T. L. & Wood-Barcalow, N. L. (2015). What is and what is not positive body image? Body Image, 14, 118 to 129.',
    ],
  },
  'healthy-boundaries': {
    summary: 'Boundaries are the limits you set to protect your time, energy, feelings and body. Healthy boundaries make relationships safer and more honest. Learning to set them, kindly and clearly, is a skill that improves with practice.',
    sections: [
      {
        heading: 'What boundaries are',
        body: `Boundaries are the lines between what is okay and not okay for you. They can be:
- Physical: personal space, touch, privacy
- Emotional: what you share, how others speak to you, taking on others' feelings
- Time: how you spend your time and energy
- Digital: availability on phone, email and social media
- Material: lending money or possessions

Boundaries are not walls to keep people out. They are guidelines that help relationships work.`,
      },
      {
        heading: 'Signs your boundaries need attention',
        body: `You might need stronger boundaries if you:
- Often feel resentful, drained or taken for granted
- Find it very hard to say no
- Feel responsible for others' feelings
- Overshare or feel others overshare with you
- Feel anxious when people are upset with you
- Rarely have time for yourself

Boundaries that are too rigid can also cause problems, such as keeping everyone at a distance or never asking for help.`,
      },
      {
        heading: 'Why boundaries can be hard',
        body: `People often struggle with boundaries if they grew up in families where boundaries were not respected, where expressing needs was discouraged, or where keeping others happy felt necessary for safety. Cultural expectations about family duty or gender roles can also make boundaries feel selfish.

Setting boundaries can bring guilt, fear and discomfort at first. These feelings usually fade with practice.`,
      },
      {
        heading: 'How to set a boundary',
        body: `1. Get clear on what you need. What is okay and not okay for you?
2. Communicate it simply and calmly. "I am not able to take calls after 9pm."
3. Use "I" statements. "I need some time to myself on Sundays."
4. Do not over-explain. A brief reason is fine, but you do not need to justify it.
5. Follow through. If the boundary is crossed, calmly repeat it or take action.

The "boundary builder" exercise in the Toolkit can help you plan what to say.`,
      },
      {
        heading: 'Things to try',
        body: `Start small. Practise boundaries in low-stakes situations.

Notice your body. Tension, dread or resentment can signal a boundary has been crossed.

Expect pushback. Some people may test or resist new boundaries, especially if they benefited from you having none.

Be consistent. Boundaries work best when they are held over time.

Respect others' boundaries too.`,
      },
      {
        heading: 'An example',
        body: `Nadia, 35, had a friend who called almost every evening to talk about her problems, often for over an hour. Nadia felt drained but did not want to seem uncaring.

She decided to set a boundary. She said, "I care about you and want to support you, but I cannot talk every evening. Could we catch up twice a week instead?" Her friend was surprised but agreed. Nadia felt guilty at first, but soon noticed she had more energy and actually enjoyed their calls more.

This is a composite example.`,
      },
      {
        heading: 'When boundaries are not respected',
        body: `If someone repeatedly ignores your boundaries, especially with anger, threats or manipulation, it may be a sign of an unhealthy or abusive relationship. You may need to limit contact or seek support.`,
      },
      {
        heading: 'When to look for more support',
        body: `If setting boundaries feels impossible, or you are in a relationship where boundaries are repeatedly violated, a therapist or specialist support service can help.`,
      },
    ],
    extraReferences: [
      'Cloud, H. & Townsend, J. (1992). Boundaries. Zondervan.',
      'Katherine, A. (1991). Boundaries: Where You End and I Begin. Fireside.',
      'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1), e12216.',
    ],
  },
  procrastination: {
    summary: 'Procrastination is not laziness. It is usually a way of avoiding uncomfortable feelings like anxiety, boredom or self-doubt. Understanding what you are avoiding, and making tasks smaller and kinder, can help you get started.',
    sections: [
      {
        heading: 'Why we procrastinate',
        body: `Research suggests procrastination is mainly an emotion-regulation problem. When a task brings up uncomfortable feelings, such as anxiety, boredom, confusion, frustration or fear of failure, putting it off brings short-term relief. Later, the stress and guilt build, often making the task feel even harder.

Procrastination is common among perfectionists, people with ADHD, and people who are anxious or low.`,
      },
      {
        heading: 'What procrastination costs',
        body: `Procrastination can lead to stress, guilt, rushed work, missed opportunities, and poorer health. It can also damage self-esteem, as people blame themselves for being lazy or weak-willed. This self-criticism often makes procrastination worse.`,
      },
      {
        heading: 'Understanding your procrastination',
        body: `Ask yourself:
- What feeling comes up when I think about this task?
- What am I worried might happen?
- Is the task unclear, too big, or boring?
- Is perfectionism involved?

Knowing what you are avoiding helps you choose the right strategy.`,
      },
      {
        heading: 'Things to try',
        body: `Make it tiny. Break the task into the smallest possible first step, such as "open the document" or "write one sentence." The "micro goals" exercise in the Toolkit can help.

Use a timer. Commit to just ten minutes. Often, starting is the hardest part.

Lower the bar. Aim for a rough first draft, not perfection.

Remove distractions. Put your phone in another room or use website blockers.

Plan when and where. "At 10am, at my desk, I will..."

Work with others. Body doubling, working alongside someone, can help.

Be kind to yourself. Research shows self-forgiveness for past procrastination reduces future procrastination.

Reward yourself after completing steps.`,
      },
      {
        heading: 'An example',
        body: `Tobi, 24, had a dissertation due in six weeks but kept putting it off. Every time he opened his laptop, he felt overwhelmed and ended up scrolling his phone. He felt ashamed and called himself lazy.

His tutor helped him break the dissertation into small tasks, starting with "write a list of chapter headings." Tobi set a timer for 20 minutes each morning in the library, with his phone in his bag. He also stopped criticising himself and focused on small daily progress. He finished on time.

This is a composite example.`,
      },
      {
        heading: 'Procrastination and ADHD',
        body: `For people with ADHD, procrastination is often linked to difficulties with starting tasks, planning and motivation, not lack of effort. Strategies like external deadlines, body doubling, timers and breaking tasks down can help. If procrastination has been a lifelong struggle, it may be worth reading about ADHD.`,
      },
      {
        heading: 'In everyday life',
        body: `Choose one task you have been putting off. What is the very smallest first step? Do just that, today.`,
      },
      {
        heading: 'When to look for more support',
        body: `If procrastination is severely affecting your work, study or wellbeing, or is linked to anxiety, depression or ADHD, talk to your GP or a therapist.`,
      },
    ],
    extraReferences: [
      'Sirois, F. & Pychyl, T. (2013). Procrastination and the priority of short-term mood regulation. Social and Personality Psychology Compass, 7(2), 115 to 127.',
      'Steel, P. (2007). The nature of procrastination: a meta-analytic and theoretical review. Psychological Bulletin, 133(1), 65 to 94.',
      'Wohl, M. J. A., Pychyl, T. A. & Bennett, S. H. (2010). I forgive myself, now I can study. Personality and Individual Differences, 48(7), 803 to 808.',
    ],
  },
  'habits-that-stick': {
    summary: 'Building new habits is hard, and most people slip up along the way. Research shows that small, specific actions linked to existing routines are more likely to stick than big resolutions. Habits form gradually through repetition.',
    sections: [
      {
        heading: 'How habits form',
        body: `A habit is a behaviour that becomes automatic through repetition in a consistent context. Over time, the context, such as a time, place or preceding action, triggers the behaviour without much thought.

Research suggests habits take time to form: on average around two months, but anywhere from a few weeks to many months depending on the person and behaviour. Missing an occasional day does not seem to undo progress.`,
      },
      {
        heading: 'Why resolutions often fail',
        body: `Big resolutions, such as "exercise every day" or "never eat sugar", often fail because they rely on willpower and motivation, which fluctuate. They may also be too vague, too ambitious, or not linked to a specific trigger.

Small, specific, easy actions are more likely to become habits.`,
      },
      {
        heading: 'Strategies that help',
        body: `Start small. Begin with a tiny version, such as one push-up, two minutes of meditation, or one glass of water.

Be specific. "After I make my morning coffee, I will stretch for two minutes" is better than "I will stretch more."

Habit stacking. Link the new habit to something you already do.

Make it easy. Remove barriers, such as laying out gym clothes the night before.

Make it enjoyable. Pair the habit with something you like, such as music or a podcast.

Track it. Ticking off days can boost motivation. The "habit tracker" exercise in the Toolkit can help.

Plan for obstacles. "If it is raining, I will do a workout video at home instead."`,
      },
      {
        heading: 'Dealing with slip-ups',
        body: `Everyone misses days. What matters is getting back on track. Try not to fall into all-or-nothing thinking, such as "I missed a day, so I have failed." Instead, aim to never miss twice in a row.

Be kind to yourself. Self-criticism tends to reduce motivation, while self-compassion helps people try again.`,
      },
      {
        heading: 'An example',
        body: `Mei, 31, wanted to start running but had tried and given up many times. This time, she started with putting on her trainers and walking for five minutes after work. She linked it to getting home and kept her trainers by the door.

After two weeks, she added short bursts of jogging. She tracked her progress on a calendar. When she missed days, she just started again the next day. Three months later, she was running three times a week, and it felt like part of her routine.

This is a composite example.`,
      },
      {
        heading: 'Breaking unwanted habits',
        body: `To break a habit, it can help to identify the trigger, make the habit harder (such as keeping your phone in another room), and replace it with a different behaviour that meets the same need. For example, if you snack when bored, you might go for a short walk instead.`,
      },
      {
        heading: 'In everyday life',
        body: `Choose one tiny habit you would like to build. Link it to something you already do every day. Try it for a week.`,
      },
      {
        heading: 'When to look for more support',
        body: `If habits are linked to addiction, compulsions or mental health difficulties, a therapist or specialist service can help.`,
      },
    ],
    extraReferences: [
      'Lally, P. et al. (2010). How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998 to 1009.',
      'Gardner, B., Lally, P. & Wardle, J. (2012). Making health habitual: the psychology of habit-formation and general practice. British Journal of General Practice, 62(605), 664 to 666.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis. Advances in Experimental Social Psychology, 38, 69 to 119.',
    ],
  },
  'life-transitions': {
    summary: 'Life transitions, such as moving, starting university, becoming a parent, changing jobs or retiring, bring change, loss and opportunity. Even positive changes can be stressful. Understanding how transitions affect us can help us adjust.',
    sections: [
      {
        heading: 'What transitions are',
        body: `A life transition is a period of change from one stage or situation to another. Common transitions include:
- Leaving home or starting university
- Starting or losing a job
- Moving house or country
- Starting or ending a relationship
- Becoming a parent, or children leaving home
- Illness or disability
- Bereavement
- Retirement

Transitions can be chosen or unexpected, welcome or unwelcome.`,
      },
      {
        heading: 'Why transitions are hard',
        body: `Transitions involve letting go of something familiar, even when moving towards something positive. They can disrupt routines, relationships, identity and sense of purpose. During transitions, people often feel unsettled, anxious, sad, excited, or a mix of feelings.

One way of thinking about transitions describes three phases: an ending (letting go of the old), a neutral zone (an in-between time of uncertainty), and a new beginning. The neutral zone can feel uncomfortable, but it is also a time of growth.`,
      },
      {
        heading: 'What helps',
        body: `Acknowledge the loss. Even positive changes involve losing something. It is okay to grieve.

Keep some routine. Familiar habits provide stability during change.

Stay connected. Reach out to friends, family or others going through similar changes.

Be patient. Adjusting takes time, often months.

Look after yourself. Sleep, food, movement and rest matter more during change.

Reflect on values. What matters to you in this new stage?

The "change readiness" exercise in the Toolkit can help you think through a transition.`,
      },
      {
        heading: 'An example',
        body: `Grace, 63, retired after 35 years as a teacher. She had looked forward to it, but after a few months, she felt lost and low. She missed her colleagues, her routine and feeling useful.

She talked to friends who had retired and realised these feelings were common. She began volunteering at a local reading project, joined a walking group, and set herself a gentle daily routine. Over the following year, she built a new sense of purpose and came to enjoy her retirement.

This is a composite example.`,
      },
      {
        heading: 'Transitions and identity',
        body: `Many transitions affect how we see ourselves. Becoming a parent, losing a job, retiring or moving country can all raise questions like "Who am I now?" This can be unsettling, but it can also be a chance to rediscover interests, values and parts of yourself.`,
      },
      {
        heading: 'Transitions for young people',
        body: `Transitions such as starting secondary school, leaving school, starting university or first jobs can be especially big for young people. Homesickness, loneliness and pressure are common. Schools, colleges and universities usually offer support, and talking to others in the same position helps.`,
      },
      {
        heading: 'In everyday life',
        body: `If you are in a transition, write down one thing you are letting go of and one thing you are looking forward to.`,
      },
      {
        heading: 'When to look for more support',
        body: `If a transition is leading to ongoing low mood, anxiety or difficulty coping, talk to your GP or a therapist. The Library has reads on specific transitions such as becoming a parent, retirement and moving country.`,
      },
    ],
    extraReferences: [
      'Bridges, W. (2004). Transitions: Making Sense of Life\'s Changes (2nd ed.). Da Capo.',
      'Schlossberg, N. K. (1981). A model for analyzing human adaptation to transition. The Counseling Psychologist, 9(2), 2 to 18.',
      'Praharso, N. F., Tear, M. J. & Cruwys, T. (2017). Stressful life transitions and wellbeing: a comparison of the stress buffering hypothesis and the social identity model of identity change. Psychiatry Research, 247, 265 to 275.',
    ],
  },
  'loneliness-connection': {
    summary: 'Loneliness is the painful feeling of not having the connection you need. It can affect anyone, at any age, even people surrounded by others. Loneliness is common, it affects health, and small steps can help rebuild connection.',
    sections: [
      {
        heading: 'What loneliness is',
        body: `Loneliness is the gap between the social connection you want and the connection you have. It is different from being alone: some people enjoy solitude, while others feel lonely in a crowd or a relationship.

Loneliness can be:
- Emotional: missing a close, intimate connection
- Social: missing a wider network of friends or community
- Existential: feeling fundamentally separate or misunderstood`,
      },
      {
        heading: 'Who experiences loneliness',
        body: `Loneliness can affect anyone, but it is more common during life changes, such as moving, starting university, becoming a parent, bereavement, retirement or illness. Young adults and older people report particularly high levels. People who are disabled, carers, LGBTQ+ people, migrants and people with mental health difficulties may also be more likely to feel lonely.`,
      },
      {
        heading: 'Why loneliness matters',
        body: `Research has linked long-term loneliness with poorer physical and mental health, including depression, anxiety, poor sleep, heart disease and shorter life expectancy. Loneliness can also change how we think: making us more alert to rejection and more likely to withdraw, which can deepen isolation.`,
      },
      {
        heading: 'Things to try',
        body: `Start small. A brief chat with a neighbour or shop worker can lift mood.

Reach out. Send a message to someone you have not spoken to in a while. Research suggests people appreciate this more than we expect.

Join something regular. Classes, clubs, volunteering, faith groups or sports teams offer repeated contact, which helps friendships grow.

Notice thoughts about rejection. Loneliness can make us expect others not to want us. Test these thoughts gently. The "social confidence" exercise in the Toolkit can help.

Focus on quality. One or two close connections can matter more than many acquaintances.

Help others. Volunteering and acts of kindness can build connection and purpose.`,
      },
      {
        heading: 'An example',
        body: `Ravi, 26, moved to a new city for work. He spent evenings alone in his flat, scrolling on his phone, and felt increasingly lonely and low. He assumed everyone else already had friends.

He decided to join a weekly climbing club. At first, he felt awkward, but by the third week, people recognised him and chatted. He also messaged an old friend from university who lived nearby. Over several months, he built a small group of friends and felt more at home.

This is a composite example.`,
      },
      {
        heading: 'Loneliness and social media',
        body: `Social media can help people stay in touch, but passive scrolling, especially comparing your life with others', can increase loneliness. Using it actively to connect, such as messaging friends or joining interest groups, tends to be more helpful.`,
      },
      {
        heading: 'In everyday life',
        body: `Today, reach out to one person, even with a short message or a smile.`,
      },
      {
        heading: 'When to look for more support',
        body: `If loneliness is long-lasting or linked to low mood, talk to your GP. Some areas offer social prescribing, connecting people with local groups and activities. If you feel hopeless or are thinking about ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Cacioppo, J. T. & Patrick, W. (2008). Loneliness: Human Nature and the Need for Social Connection. W. W. Norton.',
      'Holt-Lunstad, J. et al. (2015). Loneliness and social isolation as risk factors for mortality: a meta-analytic review. Perspectives on Psychological Science, 10(2), 227 to 237.',
      'Masi, C. M. et al. (2011). A meta-analysis of interventions to reduce loneliness. Personality and Social Psychology Review, 15(3), 219 to 266.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_6: Record<string, { heading: string; body: string }[]> = {
  'avoidance-and-exposure': [
    {
      heading: 'Exposure to feelings and thoughts',
      body: `Exposure is not only for situations. People can also avoid feelings, body sensations, memories or thoughts. Interoceptive exposure, for example, involves deliberately bringing on feared body sensations, like a racing heart, to learn they are not dangerous. This is especially helpful for panic. Imaginal exposure, picturing feared situations or memories, is used for worry, OCD and trauma, with professional support.`,
    },
  ],
  'comparing-bodies': [
    {
      heading: 'Comparison in everyday conversation',
      body: `Body comparison also happens in conversation: talking about diets, criticising your own or others' bodies, or praising weight loss. This "body talk" can reinforce the idea that appearance is what matters most. Changing the subject, or gently saying you would rather not talk about bodies, can help you and others.`,
    },
  ],
  'healthy-boundaries': [
    {
      heading: 'Boundaries at work',
      body: `Work boundaries might include not answering emails outside working hours, saying no to extra tasks when your workload is full, or taking your full lunch break. Framing boundaries around doing good work can help: "To give this project my full attention, I cannot take on another one right now."`,
    },
  ],
  procrastination: [
    {
      heading: 'The planning fallacy',
      body: `People often underestimate how long tasks will take, which can lead to leaving things too late. Building in extra time, starting earlier than you think you need to, and breaking tasks into steps with their own deadlines can help counter this.`,
    },
  ],
  'habits-that-stick': [
    {
      heading: 'Identity and habits',
      body: `Some people find it helps to connect habits to identity: "I am someone who looks after my health" rather than "I am trying to exercise." Each time you do the habit, you reinforce that identity. This can make habits feel more meaningful and easier to keep.`,
    },
  ],
  'life-transitions': [
    {
      heading: 'Unexpected transitions',
      body: `Transitions we did not choose, such as redundancy, illness, a sudden bereavement or a relationship ending, can be particularly hard, because they bring shock and loss of control as well as change. Focusing on what you can control, and allowing time to absorb the shock, helps. Support from others is especially important at these times.`,
    },
  ],
  'loneliness-connection': [
    {
      heading: 'Loneliness in relationships',
      body: `It is possible to feel lonely in a relationship or family. This might happen when communication has broken down, when you feel misunderstood, or when you cannot share your true self. Talking honestly about how you feel, or seeking couples or family support, can help rebuild connection.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_6)) {
  const rewrite = REMAINING_REWRITES_6[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
