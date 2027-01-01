import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 13b: full-length rewrites of short mood and emotion reads. Each keeps
 * its guide id, title and "Try it" link; only the summary and sections are
 * replaced.
 */
export const EVERYDAY_REWRITES_B: Record<string, GuideRewrite> = {
  'low-mood-action': {
    subtopic: 'Low mood and depression',
    summary: 'When mood is low, it is natural to wait until you feel better before doing things. But waiting often keeps you stuck. Behavioural activation turns this around: small actions come first, and mood often follows.',
    sections: [
      {
        heading: 'What is happening',
        body: `Low mood tends to drain energy, motivation and interest. Things that used to feel easy or enjoyable start to feel like too much. So we do less: we cancel plans, stay in, put off tasks, and rest more.

In the short term, this can feel like relief. But over time, doing less means fewer experiences of pleasure, achievement and connection. Mood drops further, energy falls, and the gap between how you want to live and how you are living grows. Psychologists call this the low mood cycle, or the action trap.`,
      },
      {
        heading: 'Why waiting to feel motivated does not work',
        body: `Motivation often comes after action, not before it. When mood is low, the feeling of "I want to" may not arrive at all. Waiting for it can mean waiting a long time.

Behavioural activation, a well-researched approach for depression, works by planning and doing small, meaningful or enjoyable activities, whether or not you feel like it, and noticing the effect on your mood. Research shows it can be as effective as cognitive therapy for depression.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the link. For a few days, use "Plan one lifting activity a day" in the Toolkit to choose one small thing and write how it went. Look for patterns: what lifts your mood, even slightly, and what drags it down?

Choose activities in three areas:
- Pleasure: things you enjoy or used to enjoy, such as music, a favourite show, or time outside
- Achievement: things that give a sense of getting something done, such as tidying one drawer or replying to one email
- Connection: contact with others, such as a short call or a walk with a friend

Start small. Make activities so small that they feel almost too easy, such as "walk to the end of the road", not "go for a run". Small successes build momentum.

Plan it. Decide when and where you will do each activity. Put it in your calendar.

Do it, whatever your mood. Treat it as an experiment. Afterwards, notice any change, even a small one.

Be kind about what you manage. If you do part of it, that still counts.`,
      },
      {
        heading: 'Values give direction',
        body: `When you are low, it can help to think about what matters to you, such as being a caring parent, being creative, or being healthy. Choosing activities connected to your values makes them feel more meaningful, even when they are not enjoyable in the moment.

For example, if you value friendship, sending one message to a friend is a step towards that value, whether or not you feel like it.`,
      },
      {
        heading: 'An example',
        body: `Nina, 34, had been feeling low for months. She had stopped going to her pottery class, rarely saw friends, and spent most evenings on the sofa. She told herself she would get back to things when she felt better.

Her therapist suggested behavioural activation. Nina started by logging her activities and noticed she felt slightly better on days she went outside. She planned a ten-minute walk each morning and one message to a friend each week. At first, she did not feel any different. After a couple of weeks, she noticed small lifts. Two months later, she was back at pottery and seeing friends regularly.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Behavioural activation often takes a few weeks to have a noticeable effect. Some activities will not lift your mood, and that is useful information too. Keep experimenting, and adjust activities that feel too big.

If you notice that you are filling every moment to avoid feelings, it is also okay to rest. The aim is balance, not constant busyness.`,
      },
      {
        heading: 'Common barriers',
        body: `"I am too tired." Low mood often causes tiredness, and small amounts of activity can actually increase energy. If activity makes you ill for days afterwards, or you are physically unwell, follow your doctor's advice on rest instead.

"It will not make any difference." Depression predicts that nothing will help. Treat that as a prediction to test, not a fact.

"I should be able to do more." Comparing yourself to how you used to be adds pressure. Start where you are.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low mood has lasted more than two weeks, is affecting daily life, or you notice signs of depression, talk to your GP or a talking therapy service. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression: A Clinician\'s Guide. Guilford Press.',
      'Richards, D. A. et al. (2016). Cost and outcome of behavioural activation versus cognitive behavioural therapy for depression (COBRA): a randomised, controlled, non-inferiority trial. The Lancet, 388(10047), 871 to 880.',
      'Ekers, D. et al. (2014). Behavioural activation for depression; an update of meta-analysis of effectiveness and sub group analysis. PLOS ONE, 9(6), e100100.',
    ],
  },
  'movement-and-mood': {
    subtopic: 'Low mood and depression',
    summary: 'Moving your body is one of the most reliable ways to lift mood and ease stress. You do not need to love exercise or join a gym; small, regular movement that suits you is enough to make a difference.',
    sections: [
      {
        heading: 'What is happening',
        body: `When you move, your body releases chemicals that affect mood, including endorphins and endocannabinoids. Movement also reduces stress hormones, improves sleep, and increases blood flow to the brain. Over time, regular activity can support the growth of new brain cells in areas linked to mood and memory.

Movement can also give a sense of achievement, a break from worries, time outdoors, and contact with others, all of which help mood.`,
      },
      {
        heading: 'Why it helps',
        body: `Research shows that physical activity can reduce symptoms of depression and anxiety. For mild to moderate depression, structured exercise programmes can be as helpful as other treatments for some people, and are recommended in many clinical guidelines.

Even short bursts of activity can lift mood in the moment. A brisk ten-minute walk can increase alertness and positive feelings. Regular activity also builds resilience to stress.`,
      },
      {
        heading: 'Finding movement that suits you',
        body: `The best kind of movement is the one you will actually do. It might be:
- Walking, alone, with a friend, or with a dog
- Dancing in your kitchen
- Gardening or housework
- Swimming, cycling or yoga
- Team sports or classes
- Stretching or chair exercises
- Playing with children

If you have a health condition, disability or chronic pain, adapted activities, such as gentle stretching or seated exercise, still bring benefits. Talk to your GP or a physiotherapist if you are unsure.`,
      },
      {
        heading: 'Things to try',
        body: `Start small. Five or ten minutes counts. Build up gradually.

Link it to something you already do. Walk after lunch, stretch while the kettle boils, or get off the bus a stop early.

Make it social. Moving with others adds connection and makes it more likely you will stick with it.

Get outside when you can. Time in nature has its own benefits for mood.

Notice how you feel. Rate your mood before and after moving. Seeing the difference can motivate you.

Be flexible. If you miss a day, start again tomorrow. Some movement is better than none.

When you feel restless or agitated, the "restless" Moment can help you use movement to settle.`,
      },
      {
        heading: 'When motivation is low',
        body: `Low mood and tiredness can make movement feel impossible. It can help to:
- Lower the bar: "put on my shoes and step outside" is a valid goal
- Plan it in advance, so you do not have to decide in the moment
- Remind yourself that you rarely regret moving, even when you did not want to start
- Notice the thought "I cannot be bothered" and do it anyway, for just five minutes`,
      },
      {
        heading: 'An example',
        body: `Marcus, 52, had been feeling flat and stressed since changing jobs. He had never liked gyms. His GP suggested he try walking. He started with a ten-minute walk at lunchtime, three times a week.

At first, he only noticed feeling less stuck at his desk. After a month, he was walking most days and had started joining a colleague. He noticed he slept better and felt less irritable. Movement did not solve everything, but it became one of the things that helped him feel more like himself.

This is a composite example.`,
      },
      {
        heading: 'A balanced view',
        body: `Movement helps many people, but it is not a cure for everything. If you are struggling with depression or anxiety, it works best alongside other support. Be careful not to use exercise as punishment, or to over-exercise, especially if you have a history of disordered eating.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `It can take a few weeks of regular activity to notice changes in mood. Keep going, and try different types of movement until you find one you enjoy.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low mood or anxiety persists despite your efforts, talk to your GP or a therapist. Some areas offer exercise referral schemes. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Heissel, A. et al. (2023). Exercise as medicine for depressive symptoms? A systematic review and meta-analysis with meta-regression. British Journal of Sports Medicine, 57(16), 1049 to 1057.',
      'Singh, B. et al. (2023). Effectiveness of physical activity interventions for improving depression, anxiety and distress: an overview of systematic reviews. British Journal of Sports Medicine, 57(18), 1203 to 1209.',
      'National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).',
    ],
  },
  'noticing-the-good': {
    subtopic: 'Low mood and depression',
    summary: 'Our brains are wired to notice what is wrong. Deliberately noticing what goes well, without pretending everything is fine, can gently shift mood and build resilience over time.',
    sections: [
      {
        heading: 'The brain leans towards the negative',
        body: `Humans have a negativity bias. We notice, remember and dwell on threats, mistakes and criticism more than positive experiences. This helped our ancestors survive, but today it can mean one critical comment outweighs ten compliments, and a single difficult moment colours a whole day.

When mood is low or stress is high, this bias gets stronger. Good moments can slip by unnoticed.`,
      },
      {
        heading: 'Why noticing the good helps',
        body: `Positive psychology research suggests that deliberately paying attention to good experiences can improve mood, increase life satisfaction and reduce symptoms of depression for some people. It does not erase difficulties, but it helps balance the picture.

Noticing good moments also helps us learn what matters to us and what we want more of.`,
      },
      {
        heading: 'Three good things',
        body: `One of the best-researched exercises is simple:
1. Each evening, write down three things that went well that day, however small.
2. For each, write why it happened or what it meant to you.

Examples might be: "My friend texted to check on me, because she cares." "I finished a task I had been avoiding, because I broke it into steps." "The sunset on my walk home was beautiful."

In studies, doing this for a week improved happiness and reduced depressive symptoms for up to six months. The "Three good things" exercise in the Toolkit helps you do it.`,
      },
      {
        heading: 'Savouring',
        body: `Savouring means slowing down to fully notice and enjoy a good moment. You might:
- Pause during a pleasant experience and take it in with all your senses
- Share good news with someone
- Remember a happy memory in detail
- Look forward to something you are planning

Savouring helps good experiences last longer and have more impact.`,
      },
      {
        heading: 'Building a joy menu',
        body: `A joy menu is a list of small things that bring you pleasure or comfort: a favourite song, a cup of tea in the garden, a funny video, a call with a friend. Keeping a list makes it easier to choose something when mood is low and ideas are hard to find. The "joy menu" exercise in the Toolkit helps you build yours.`,
      },
      {
        heading: 'Not forced positivity',
        body: `Noticing the good is not about pretending everything is fine, ignoring problems, or telling yourself you should be grateful. Difficult feelings are valid and deserve attention.

The aim is to widen your view so it includes both the hard and the good. On very difficult days, you might only notice one small thing, and that is enough.`,
      },
      {
        heading: 'An example',
        body: `Leah, 28, was going through a stressful time at work and found herself lying awake replaying everything that had gone wrong. A friend suggested she try writing three good things each night.

At first, it felt forced, and some days she could only think of "I had a nice coffee." But after a couple of weeks, she noticed she was looking out for good moments during the day: a kind colleague, a good meal, a funny message. Her stress did not disappear, but she felt less consumed by it.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `Try linking noticing the good to an existing habit, such as when you brush your teeth or get into bed. You can also share three good things with a partner, friend or family member at dinner.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it very hard to notice anything good for weeks, or low mood is affecting your life, talk to your GP or a therapist. This can be a sign of depression, which is treatable. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Seligman, M. E. P. et al. (2005). Positive psychology progress: empirical validation of interventions. American Psychologist, 60(5), 410 to 421.',
      'Baumeister, R. F. et al. (2001). Bad is stronger than good. Review of General Psychology, 5(4), 323 to 370.',
      'Bryant, F. B. & Veroff, J. (2007). Savoring: A New Model of Positive Experience. Lawrence Erlbaum.',
    ],
  },
  'big-emotions': {
    subtopic: 'Intense emotions',
    summary: 'Sometimes emotions arrive like a wave, so strong that it is hard to think. Knowing what is happening in your body, and having a few skills ready, helps you ride the wave without being swept away.',
    sections: [
      {
        heading: 'What is happening',
        body: `When a strong emotion hits, such as rage, panic, despair or shame, your body's threat system kicks in. Heart rate rises, breathing quickens, muscles tense, and the thinking part of your brain becomes less active. This is why it can feel impossible to think clearly or calm down in the moment.

Everyone experiences big emotions sometimes. Some people feel emotions more intensely or for longer, because of temperament, past experiences, stress, tiredness or conditions such as ADHD, trauma or borderline personality disorder.`,
      },
      {
        heading: 'Why it happens',
        body: `Emotions are signals. They tell us something important is happening: a threat, a loss, an injustice, a need. They are not good or bad in themselves.

Emotions can become overwhelming when:
- We are already stressed, tired, hungry or unwell
- Something touches an old wound
- We try to push feelings away, so they build up
- We have not had chances to learn ways to manage them

Big emotions often peak and then ease, usually within minutes, if we do not add fuel to them.`,
      },
      {
        heading: 'In the moment',
        body: `When an emotion feels overwhelming, the first goal is to bring your body's intensity down. The TIPP skill, from dialectical behaviour therapy, can help:

Temperature: hold something cold, splash cold water on your face, or hold an ice pack against your face for 30 seconds. This can quickly slow your heart rate.

Intense exercise: do something energetic for a few minutes, such as running on the spot, jumping jacks or fast walking.

Paced breathing: breathe out for longer than you breathe in, for example in for four, out for six.

Progressive muscle relaxation: tense and release muscle groups, one at a time.

The "TIPP" exercise in the Toolkit guides you.`,
      },
      {
        heading: 'Once the wave passes',
        body: `When you feel a little calmer:

Name the emotion. Saying "I am feeling hurt and angry" can reduce its intensity.

Get curious. What triggered it? What did it tell you about what matters to you?

Check the facts. Is your reaction in proportion to what happened, or is something else feeding it?

Choose your response. Ask: "What would help most right now?" It might be talking to someone, setting a boundary, resting, or letting it go.`,
      },
      {
        heading: 'Reducing vulnerability',
        body: `We are more likely to be overwhelmed when our bodies are depleted. Looking after basic needs helps:
- Regular sleep
- Regular meals
- Movement
- Limiting alcohol and drugs
- Doing things that bring pleasure and achievement

These do not prevent emotions, but they make them easier to manage.`,
      },
      {
        heading: 'An example',
        body: `Kai, 22, would sometimes feel such intense anger that he would shout, slam doors and later feel ashamed. He learned about TIPP and practised it when calm.

The next time he felt anger rising during an argument, he said he needed a minute, went to the bathroom and splashed cold water on his face, then breathed slowly. He came back calmer and able to explain what had upset him. It did not work perfectly every time, but he noticed fewer explosions and less shame afterwards.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Skills work best when practised when you are calm, so they are ready when you need them. It is normal for them to feel awkward at first. Keep trying different skills to find what works for you.`,
      },
      {
        heading: 'When to look for more support',
        body: `If big emotions regularly feel unmanageable, affect your relationships, or lead to self-harm or risky behaviour, talk to your GP or a therapist. DBT and other therapies can help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Linehan, M. M. (2015). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Gross, J. J. (2015). Emotion regulation: current status and future prospects. Psychological Inquiry, 26(1), 1 to 26.',
      'Lieberman, M. D. et al. (2007). Putting feelings into words: affect labeling disrupts amygdala activity in response to affective stimuli. Psychological Science, 18(5), 421 to 428.',
    ],
  },
  'anger-secondary-emotion': {
    subtopic: 'Anger',
    summary: 'Anger often sits on top of other feelings, such as hurt, fear, shame or sadness. Looking underneath the anger helps you understand what you really need and respond in ways you will not regret.',
    sections: [
      {
        heading: 'What is happening',
        body: `Anger is a natural, healthy emotion. It tells us that something feels unfair, threatening or wrong, and gives us energy to act. But anger is often described as a secondary emotion: it shows up quickly to protect us from more vulnerable feelings underneath.

For example:
- Feeling hurt when a friend cancels can show up as anger
- Feeling afraid when a child runs into the road can come out as shouting
- Feeling embarrassed or ashamed can turn into defensiveness
- Feeling powerless can come out as frustration

Anger can feel easier than vulnerability, because it gives a sense of strength and control.`,
      },
      {
        heading: 'Why it takes over so quickly',
        body: `Anger activates the body's threat response. Heart rate rises, muscles tense, and the thinking brain goes offline. In this state, it is hard to see other perspectives, and easy to say or do things we regret.

Some people learned early in life that anger was the only safe emotion to show, or that vulnerable feelings were not allowed. Others are more prone to anger when stressed, tired, in pain or under pressure.`,
      },
      {
        heading: 'Looking underneath',
        body: `When you notice anger, try asking:
- What else am I feeling? Hurt, scared, embarrassed, sad, lonely, disappointed?
- What happened just before I got angry?
- What do I need right now? To be heard, respected, safe, supported?
- What does this remind me of?

The "What is under the anger" exercise in the Toolkit can help you explore this.`,
      },
      {
        heading: 'Things to try',
        body: `Notice early signs. Tension, heat, clenched jaw, fast heartbeat or racing thoughts can warn you that anger is building.

Take a pause. Say "I need a few minutes" and step away. Agree with people close to you that this is okay.

Cool your body. Slow breathing, cold water, or a short walk can bring the intensity down.

Check the facts. Is there another way to see what happened?

Do the opposite of the urge. If anger pushes you to attack or shout, try speaking quietly, unclenching your hands, or showing understanding. The "Opposite action" exercise can help.

Express the underlying feeling. Instead of "You never care", try "I felt hurt when you did not call."

Use anger well. Anger can motivate positive change, such as setting a boundary or standing up for something important.`,
      },
      {
        heading: 'An example',
        body: `Lena, 40, would snap at her partner when he came home late without texting. Afterwards, she felt guilty.

When she looked underneath, she realised she felt scared that something had happened to him, and also unimportant, as if she was not on his mind. Next time, she took a few breaths before speaking and said, "When you are late and do not text, I get worried and feel forgotten. Can you let me know?" Her partner responded much better than he did to shouting, and they agreed a plan.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Changing anger patterns takes time and practice. You will still get angry sometimes; the aim is to notice it sooner and respond in ways that fit your values. Repair after an outburst, by acknowledging what happened and apologising, also matters.`,
      },
      {
        heading: 'When anger is a problem',
        body: `Anger may need more support if it:
- Happens often or intensely
- Leads to aggression, violence or threats
- Damages relationships, work or health
- Is directed at yourself
- Is linked to alcohol or drugs

If you are hurting or frightening others, or someone is hurting you, please seek help from a specialist service.`,
      },
      {
        heading: 'When to look for more support',
        body: `Anger management courses, CBT and other therapies can help. Talk to your GP if anger is affecting your life. If you feel unsafe, or someone else is in danger, call emergency services.`,
      },
    ],
    extraReferences: [
      'Novaco, R. W. (2010). Anger and psychopathology. In M. Potegal et al. (Eds.), International Handbook of Anger. Springer.',
      'Lee, A. H. & DiGiuseppe, R. (2018). Anger and aggression treatments: a review of meta-analyses. Current Opinion in Psychology, 19, 65 to 74.',
      'Greenberg, L. S. (2015). Emotion-Focused Therapy: Coaching Clients to Work Through Their Feelings (2nd ed.). American Psychological Association.',
    ],
  },
  'urges-and-cravings': {
    subtopic: 'Intense emotions',
    summary: 'Urges can feel like they will keep growing until you give in. In reality, they rise, peak and fall. Learning to ride them out, without fighting or obeying them, weakens their hold over time.',
    sections: [
      {
        heading: 'What is happening',
        body: `An urge is a strong pull to do something, such as drink, smoke, eat, check your phone, text someone, spend, or self-harm. Urges are often triggered by feelings (stress, boredom, sadness), situations (a place, a time of day), people, or physical states (tiredness, hunger).

When you act on an urge, you often get quick relief or pleasure. Your brain learns that the urge leads to reward, so the urge comes back stronger next time.`,
      },
      {
        heading: 'Why urges feel so powerful',
        body: `Urges can feel urgent, as if they will keep growing until you act. Thoughts like "I have to" or "I cannot stand this" add to the pressure. Trying hard to push an urge away, or arguing with it, can make it feel even stronger.

But urges are temporary. Research and clinical experience show that they usually rise, peak and fall, often within 20 to 30 minutes, if you do not act on them.`,
      },
      {
        heading: 'Urge surfing',
        body: `Urge surfing is a mindfulness skill that helps you ride out urges like a wave:
1. Notice the urge. Say to yourself, "I am having an urge to..."
2. Notice where you feel it in your body: tension, restlessness, a pull in your chest or stomach.
3. Breathe and observe it with curiosity, without judging or acting.
4. Notice how it changes: building, peaking, easing.
5. Keep riding the wave until it passes or weakens.

The "urge surfing" exercise in the Toolkit guides you. Each time you surf an urge, you teach your brain that you can feel it without acting.`,
      },
      {
        heading: 'Other skills that help',
        body: `Delay. Tell yourself you will wait 15 minutes before deciding. Then reassess.

Distract. Do something absorbing that is hard to combine with the urge, such as a puzzle, a walk, or calling someone.

Change your environment. Leave the room, go outside, or go somewhere you cannot act on the urge.

Remind yourself why. Look at a written list of reasons you want to change.

Play the tape forward. Imagine what happens after acting on the urge: an hour later, the next morning. How will you feel?

Make it harder. Remove or limit access to things that trigger urges.

Reach out. Text or call someone who supports you.`,
      },
      {
        heading: 'Understanding your triggers',
        body: `Keeping a note of when urges happen can reveal patterns. Ask:
- What was happening before the urge?
- What was I feeling?
- Where was I, and who was I with?
- What did I do, and how did I feel afterwards?

Knowing your triggers helps you plan ahead and meet the underlying need in another way.`,
      },
      {
        heading: 'An example',
        body: `Ollie, 35, was trying to cut down on drinking. Most evenings, he felt a strong urge to open a bottle of wine as soon as he got home.

He started noticing the urge and its link to stress from work. He practised urge surfing, noticing the tension in his chest and breathing until it eased. He also went for a short walk straight after work and kept alcohol out of the house on weeknights. Some evenings were still hard, but the urges became less intense and less frequent.

This is a composite example.`,
      },
      {
        heading: 'If you act on the urge',
        body: `Slips are common when changing a habit. Try not to treat one slip as total failure. Notice what happened, learn from it, and return to your plan. Self-compassion supports change better than self-criticism.`,
      },
      {
        heading: 'When to look for more support',
        body: `If urges are linked to drinking, drugs, gambling, eating or self-harm and you are finding it hard to manage them, talk to your GP or a specialist service. If you have urges to harm yourself or thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Bowen, S., Chawla, N. & Marlatt, G. A. (2010). Mindfulness-Based Relapse Prevention for Addictive Behaviors. Guilford Press.',
      'Brewer, J. A. et al. (2011). Mindfulness training for smoking cessation: results from a randomized controlled trial. Drug and Alcohol Dependence, 119(1 to 2), 72 to 80.',
      'Kavanagh, D. J., Andrade, J. & May, J. (2005). Imaginary relish and exquisite torture: the elaborated intrusion theory of desire. Psychological Review, 112(2), 446 to 467.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_B: Record<string, { heading: string; body: string }[]> = {
  'low-mood-action': [
    {
      heading: 'Avoidance and rumination',
      body: `When mood is low, two patterns often keep it going: avoidance and rumination. Avoidance means putting off things that feel hard, such as replying to messages, opening post, or seeing people. It brings brief relief but builds up pressure. Rumination means going over problems and feelings again and again, often while lying in bed or sitting still.

Behavioural activation asks: what is the function of what I am doing? Is it helping me move towards what matters, or helping me avoid? When you notice yourself avoiding or ruminating, try choosing one small action instead.`,
    },
    {
      heading: 'Building a weekly plan',
      body: `It can help to plan your week in advance, including:
- A few pleasurable activities
- A few achievement activities, including small tasks you have been avoiding
- Some contact with other people
- Regular times for getting up, meals and going to bed

Keep the plan realistic and flexible. At the end of each day, notice what you did and how it affected your mood. Over time, you can gradually build up the size and number of activities.`,
    },
  ],
  'movement-and-mood': [
    {
      heading: 'Movement and anxiety',
      body: `Movement can also help with anxiety. It uses up some of the energy produced by the stress response, helps muscles relax, and can reduce how strongly the body reacts to stress over time.

Some people with anxiety notice that exercise brings on sensations similar to panic, such as a fast heartbeat or breathlessness. Gradually getting used to these sensations through movement can actually help reduce fear of them. Start gently and build up.`,
    },
    {
      heading: 'How much is enough?',
      body: `General health guidelines suggest around 150 minutes of moderate activity a week, such as brisk walking, plus some activities to strengthen muscles. But for mood, any amount helps, and even small increases from doing very little bring benefits.

Rather than focusing on targets, focus on finding ways to move more often than you do now, in ways that feel good.`,
    },
    {
      heading: 'Moving outdoors',
      body: `Being in green or blue spaces, such as parks, woodland, gardens, rivers or the sea, is linked with lower stress and better mood. Combining movement with time outdoors may bring extra benefits. Even a short walk around a local park, or noticing trees and sky on your way to work, can help.`,
    },
  ],
  'noticing-the-good': [
    {
      heading: 'Gratitude',
      body: `Gratitude means noticing and appreciating what we have, including people, experiences and small comforts. Studies suggest that regularly practising gratitude, for example by writing a gratitude list or a letter to someone who helped you, can improve wellbeing.

Gratitude works best when it feels genuine, not forced. If gratitude makes you feel guilty for struggling, focus instead on simply noticing good moments.`,
    },
    {
      heading: 'Noticing your strengths',
      body: `Noticing the good also includes noticing your own strengths and efforts. When mood is low, we often overlook what we do well. Try writing down one thing you did today that showed a strength, such as kindness, persistence, humour or courage.

Over time, this helps build a fairer, more balanced view of yourself.`,
    },
    {
      heading: 'Sharing good moments',
      body: `Telling someone about a good thing that happened, and having them respond with interest, can make the positive feeling stronger and last longer. Researchers call this capitalisation. You can do this for others too, by responding warmly when they share good news. Both sides tend to feel closer afterwards.`,
    },
    {
      heading: 'On difficult days',
      body: `Some days, it may feel impossible to notice anything good. That is okay. You might notice something very basic: a warm drink, a comfortable bed, a moment of quiet. Or you might simply notice that you got through the day. Small things still count.`,
    },
  ],
  'big-emotions': [
    {
      heading: 'Emotions and the body',
      body: `Emotions are felt in the body as much as in the mind. Learning to notice physical signals, such as a tight chest, hot face, clenched fists or a knot in the stomach, can help you catch emotions earlier, before they become overwhelming.

Try checking in with your body a few times a day: what am I feeling physically right now? What emotion might go with that? This builds awareness that helps in harder moments.`,
    },
    {
      heading: 'Accepting emotions',
      body: `Trying to stop or avoid emotions often makes them stronger or last longer. An alternative is to allow emotions to be there, noticing them without judging them as good or bad, and without acting on every urge they bring.

You might say to yourself, "This is sadness. It is painful, and it will pass." Allowing emotions can feel frightening at first, but often they ease more quickly when we stop fighting them.`,
    },
    {
      heading: 'Talking to others',
      body: `Sharing how you feel with someone you trust can help regulate big emotions. Feeling heard and understood calms the body's threat system. If you find it hard to say what you feel, you might start with, "I am finding things really hard right now, can I talk to you?"

It can also help to let people close to you know what helps you when you are overwhelmed, such as space, a hug, or just listening.`,
    },
  ],
  'anger-secondary-emotion': [
    {
      heading: 'Anger and the body',
      body: `Anger affects the body: tension, raised blood pressure, a pounding heart. Frequent, intense or long-lasting anger can affect sleep, digestion and heart health over time. Regular stress relief, such as movement, relaxation, time outdoors and good sleep, can lower your baseline tension and make anger less likely to boil over.`,
    },
    {
      heading: 'Holding in anger',
      body: `Not all anger is shouted. Some people hold anger in, smile on the outside and seethe inside, or turn anger on themselves. Bottled-up anger can come out later, often in unexpected ways, or show up as resentment, low mood, or physical tension.

Acknowledging anger, even just to yourself, is an important first step. It can help to write about it, talk to someone, or find safe ways to express it, such as exercise.`,
    },
    {
      heading: 'Repair after an outburst',
      body: `If anger leads you to say or do something hurtful, repair matters. Once you are calm, acknowledge what happened without excuses, apologise for the impact, and talk about what you were feeling underneath. Then think about what you will do differently next time. Repair helps rebuild trust and teaches others, including children, that mistakes can be put right.`,
    },
  ],
  'urges-and-cravings': [
    {
      heading: 'Meeting the underlying need',
      body: `Many urges are attempts to meet a real need: comfort, connection, rest, relief, stimulation or escape. Asking "What do I really need right now?" can help you find other ways to meet that need.

For example, if an urge to drink is about unwinding after a stressful day, a bath, a walk or a call with a friend might meet the same need. If an urge to scroll is about boredom or loneliness, connecting with someone might help more.`,
    },
    {
      heading: 'Urges and emotions',
      body: `Urges are often strongest when we are feeling difficult emotions, such as stress, sadness, loneliness, anger or shame. Learning to notice and name emotions, and having other ways to cope with them, can reduce the power of urges.

Skills from the Library reads on big emotions and self-compassion can help with the feelings underneath.`,
    },
    {
      heading: 'Planning for high-risk times',
      body: `Most people have times or situations when urges are stronger, such as evenings, weekends, after an argument, or when tired. Planning ahead for these times can help. You might decide in advance what you will do instead, who you will contact, and how you will make it harder to act on the urge. Writing your plan down makes it easier to follow in the moment.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_B)) {
  const rewrite = EVERYDAY_REWRITES_B[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
