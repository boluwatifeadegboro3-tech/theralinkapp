import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 13b: full-length rewrites of short mood and emotion reads. Each keeps
 * its guide id, title and "Try it" link; only the summary and sections are
 * replaced.
 */
export const EVERYDAY_REWRITES_B: Record<string, GuideRewrite> = {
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
