import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 15a: full-length rewrites of short Pressure and overload reads (rest,
 * responsibility, the inner critic and feeling behind). Each keeps its guide
 * id, title and "Try it" link; only the summary and sections are replaced.
 */
export const PRESSURE_REWRITES_C: Record<string, GuideRewrite> = {
  'resting-without-earning': {
    summary: 'Many people believe rest is something you have to earn by working hard enough first. But rest is a basic need, not a reward. Letting go of the idea of earning rest is one of the kindest things you can do for yourself.',
    sections: [
      {
        heading: 'The earning rule',
        body: `"I will rest when everything is done." "I have not done enough to deserve a break." "Other people are working harder, so I cannot stop." These thoughts reflect a common rule: that rest must be earned.

The problem is that the conditions for earning rest are rarely met. There is always more to do, and the bar for "enough" keeps moving. So rest is postponed again and again, until exhaustion forces a stop.`,
      },
      {
        heading: 'Where the rule comes from',
        body: `The earning rule often grows from:
- Childhood messages, such as play only after homework or chores
- Feeling that love or approval depended on being helpful or achieving
- Workplaces that reward long hours and constant availability
- Cultural ideas that busyness equals worth, and rest equals laziness
- Financial pressure, where time off feels like money lost

Understanding where the rule came from can help you see it as something learned, rather than a truth about you.`,
      },
      {
        heading: 'Rest is a need, not a prize',
        body: `We do not make people earn food, water or sleep. Rest belongs in the same category. Without it, bodies and minds wear down: concentration falls, mood drops, illness becomes more likely, and burnout follows.

Research on recovery from work shows that genuine breaks, where you mentally detach from tasks, improve wellbeing, energy and even performance. Rest is not the opposite of productivity. It is part of what makes sustained effort possible.`,
      },
      {
        heading: 'What it is like to rest without earning it',
        body: `At first, resting without having "earned" it can feel uncomfortable. You might notice guilt, restlessness, anxious thoughts, or an urge to justify yourself. These feelings are normal when breaking an old rule. They usually ease with practice.

It can help to remind yourself: "I am allowed to rest because I am human, not because I have done enough."`,
      },
      {
        heading: 'Things to try',
        body: `Rest before you are exhausted. Schedule breaks into your day and week, rather than waiting until everything is finished.

Start with small doses. Five minutes with a cup of tea, a short walk, or lying down with your eyes closed all count.

Notice the guilt without obeying it. Say to yourself, "I notice the thought that I have not earned this," and continue resting.

Rest on ordinary days, not only on holidays or after hard work.

Ask what kind of rest you need: physical, mental, social, sensory or creative.

Watch for "productive rest", such as listening to work podcasts or tidying while you sit down. Sometimes genuine rest means doing nothing useful at all.`,
      },
      {
        heading: 'An example',
        body: `Daniel, 44, ran his own business and believed he could only relax once his inbox was empty. It never was. He worked most evenings and felt guilty on the rare days he took off.

After a period of exhaustion, he decided to experiment: every evening at 7pm, he would stop work, whether or not he had finished. The first week, he felt anxious and checked his phone constantly. By the third week, the guilt had softened. He noticed he was sharper in the mornings and his business did not suffer. He began to see rest as part of his job, not a reward for it.

This is a composite example.`,
      },
      {
        heading: 'If your circumstances make rest hard',
        body: `For some people, rest is limited by real pressures: long working hours, low pay, caring responsibilities or health conditions. In these situations, the problem is not only beliefs about rest but lack of time and support. Small moments still matter, and so does asking for help where possible. It is also worth remembering that struggling to rest under heavy pressure is not a personal failing.`,
      },
      {
        heading: 'In everyday life',
        body: `Try choosing one small rest every day that you take regardless of what you have achieved, such as a short walk after lunch. Treat it as non-negotiable, like brushing your teeth.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you cannot rest at all, feel constantly exhausted, or notice signs of burnout, anxiety or depression, talk to your GP or a therapist. Therapy can help you explore the beliefs that make rest feel unsafe.`,
      },
    ],
    extraReferences: [
      'Sonnentag, S. & Fritz, C. (2015). Recovery from job stress: the stressor-detachment model as an integrative framework. Journal of Organizational Behavior, 36(S1), S72 to S103.',
      'Bennett, A. A., Bakker, A. B. & Field, J. G. (2018). Recovery from work-related effort: a meta-analysis. Journal of Organizational Behavior, 39(3), 262 to 275.',
      'Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.',
    ],
  },
  'not-your-responsibility': {
    summary: 'Some people carry other people\'s feelings, problems and choices as if they were their own. Learning what is and is not yours to carry can lift a heavy weight without stopping you from caring.',
    sections: [
      {
        heading: 'Carrying too much',
        body: `You might notice that you:
- Feel responsible for other people's moods
- Try to fix problems that are not yours
- Feel guilty when others are upset, even if you did nothing wrong
- Find it hard to relax unless everyone around you is okay
- Take on extra work so others do not have to
- Feel exhausted from managing other people's needs

Caring about others is a strength. But taking responsibility for things outside your control can lead to burnout, resentment and losing touch with your own needs.`,
      },
      {
        heading: 'Where it comes from',
        body: `Over-responsibility often develops in childhood. Children who grew up with a parent who was unwell, struggling with addiction, or emotionally unpredictable may have learned to keep the peace, care for others, or anticipate needs. Others may have been the "responsible one" in the family, praised for being mature and helpful.

These patterns made sense at the time. In adulthood, they can become heavy.`,
      },
      {
        heading: 'What is yours and what is not',
        body: `It can help to separate what is in your control from what is not.

Usually yours: your actions, your words, your choices, your boundaries, how you treat others, and asking for what you need.

Usually not yours: other people's feelings, reactions, choices, beliefs, and problems they need to solve themselves.

This does not mean you stop caring. You can support someone, listen, and offer help, while recognising that their feelings and choices belong to them.`,
      },
      {
        heading: 'Things to try',
        body: `Pause before stepping in. When you feel the urge to fix or rescue, ask: "Is this mine to solve? Has anyone asked for my help?"

Name feelings without owning them. "My friend is upset. I care about that, and I did not cause it."

Offer support, not solutions. Try asking, "What would help?" rather than taking over.

Set boundaries. It is okay to say, "I cannot help with that right now." The "boundary builder" exercise in the Toolkit can help.

Notice resentment. Feeling resentful can be a sign you are carrying too much.

Look after yourself. Your needs matter too.`,
      },
      {
        heading: 'Guilt when you step back',
        body: `When you start putting down what is not yours, guilt often appears. You might worry others will be hurt, angry or unable to cope. This guilt is often a sign of change, not of doing something wrong.

Often, other people are more capable than we assume. Stepping back can give them space to grow, and can make relationships more balanced.`,
      },
      {
        heading: 'An example',
        body: `Ruth, 36, was the person everyone turned to. She managed her mother's appointments, mediated her siblings' arguments, and stayed late at work to help colleagues. She felt drained and secretly resentful.

In therapy, she began to notice how often she stepped in without being asked. She practised saying, "That sounds hard. What do you think you will do?" She asked her brother to take on some of their mother's care. At first, she felt guilty and anxious. Over time, she felt lighter, and her relationships became more equal.

This is a composite example.`,
      },
      {
        heading: 'When you are genuinely responsible',
        body: `Some responsibilities are real, such as caring for children, a dependent relative, or commitments you have made. Even then, it helps to share the load where you can, ask for support, and remember that you cannot control everything. Being responsible does not mean carrying it alone.`,
      },
      {
        heading: 'In everyday life',
        body: `When you feel weighed down, try writing two lists: "mine" and "not mine". Choose one thing from the "not mine" list to consciously put down today.`,
      },
      {
        heading: 'When to look for more support',
        body: `If over-responsibility is linked to anxiety, exhaustion, or difficult family patterns, a therapist can help. If you are a carer, carers' support organisations can offer practical and emotional help.`,
      },
    ],
    extraReferences: [
      'Hooper, L. M. (2007). The application of attachment theory and family systems theory to the phenomena of parentification. The Family Journal, 15(3), 217 to 223.',
      'Jurkovic, G. J. (1997). Lost Childhoods: The Plight of the Parentified Child. Brunner/Mazel.',
      'Dunne, E. et al. (2014). Excessive responsibility and the onset of obsessive compulsive symptoms. Journal of Anxiety Disorders, 28(8), 889 to 896.',
    ],
  },
  'too-hard-on-yourself': {
    summary: 'A harsh inner voice can make every mistake feel like proof that you are not good enough. Being too hard on yourself rarely helps you improve. Learning to speak to yourself with more kindness can.',
    sections: [
      {
        heading: 'What it sounds like',
        body: `Being too hard on yourself might sound like:
- "I am so stupid."
- "I always mess everything up."
- "I should be better than this."
- "Nobody else would make that mistake."
- "I do not deserve good things."

You might replay mistakes for hours or days, dismiss compliments, or feel you can never relax until you have done everything perfectly.`,
      },
      {
        heading: 'Why we do it',
        body: `Many people believe that being hard on themselves keeps them motivated and stops them becoming lazy or complacent. The inner critic can feel like a protector, trying to keep you safe from failure or rejection.

Harsh self-talk often develops from early experiences, such as critical parents, teachers or peers, or from feeling that love and approval depended on getting things right. It can also be shaped by perfectionism, anxiety or depression.`,
      },
      {
        heading: 'What it costs',
        body: `Research suggests that self-criticism is linked with anxiety, depression, shame and lower motivation over time. When we fear harsh judgement, including our own, we are more likely to avoid challenges, procrastinate, and give up after setbacks.

In contrast, self-compassion, which means treating yourself with the same kindness you would offer a friend, is linked with greater resilience, motivation to improve, and willingness to learn from mistakes.`,
      },
      {
        heading: 'Self-compassion is not letting yourself off',
        body: `Some people worry that being kind to themselves will make them lazy or careless. In fact, self-compassion involves taking responsibility and wanting to grow, but from a place of support rather than attack.

A good coach encourages and guides, rather than shouting insults. Self-compassion is like having an inner coach instead of an inner bully.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the critic. Simply noticing when you are being harsh is an important first step. You might name it: "There is my inner critic again."

Ask what you would say to a friend. If a friend made the same mistake, what would you say? Try saying that to yourself.

Use a kinder tone. Change "I am such an idiot" to "I made a mistake. I am human, and I can learn from this."

Soothe yourself. When you feel bad about yourself, try something comforting, such as a warm drink, a hand on your heart, or slow breathing. The "self-soothing" exercise in the Toolkit can help.

Look at the whole picture. List things you have done well, alongside mistakes.

Write a compassionate letter. Write to yourself as a caring friend would, about something you are struggling with.`,
      },
      {
        heading: 'An example',
        body: `Mark, 31, would berate himself after every small mistake at work, replaying it all evening and calling himself useless. He believed this kept him on his toes.

His therapist asked what he would say to a colleague who made the same mistake. He said he would tell them it was understandable and help them fix it. He began practising saying this to himself. At first, it felt fake. Over time, he noticed he recovered more quickly from mistakes, felt less anxious, and was more willing to try new tasks.

This is a composite example.`,
      },
      {
        heading: 'When the critic is very loud',
        body: `For some people, the inner critic is constant and cruel, and may be linked to shame, trauma or depression. In these cases, kindness can feel impossible or even threatening at first. Compassion-focused therapy is designed for people who find self-kindness very difficult, and can help.`,
      },
      {
        heading: 'In everyday life',
        body: `At the end of each day, write one kind thing you could say to yourself about something that happened. Over time, this helps build a gentler inner voice.`,
      },
      {
        heading: 'When to look for more support',
        body: `If harsh self-talk is constant, linked to low mood, anxiety, an eating disorder, or self-harm, please talk to your GP or a therapist. If you have thoughts of ending your life, use Get help now.`,
      },
    ],
    extraReferences: [
      'Neff, K. D. (2003). Self-compassion: an alternative conceptualization of a healthy attitude toward oneself. Self and Identity, 2(2), 85 to 101.',
      'Gilbert, P. & Procter, S. (2006). Compassionate mind training for people with high shame and self-criticism. Clinical Psychology and Psychotherapy, 13(6), 353 to 379.',
      'Werner, A. M. et al. (2019). The impact of self-criticism on depression and anxiety: a meta-analysis. Journal of Affective Disorders, 245, 744 to 752.',
    ],
  },
  'feeling-behind': {
    summary: 'Many people feel they are behind where they should be in life: in careers, relationships, money or milestones. This feeling often comes from imagined timelines, not from how real lives actually unfold.',
    sections: [
      {
        heading: 'What feeling behind is like',
        body: `Feeling behind might show up as:
- Comparing your age to milestones you thought you would have reached
- Feeling anxious when friends share news, such as promotions, engagements or new homes
- Believing it is too late to start something new
- Feeling ashamed of where you are
- A sense of running out of time

It can affect people at any age, from students to people in their sixties.`,
      },
      {
        heading: 'Invisible timelines',
        body: `Most of us carry an invisible timeline in our heads: finish education by this age, have a career by that age, find a partner, buy a home, have children, reach a certain income. These timelines come from family, culture, school, media and social comparison.

But real lives rarely follow neat timelines. Economic changes, health, caring responsibilities, relationships, chance and personal choices all shape when things happen. Many milestones that were once typical at a certain age now happen later, or not at all, and many people build fulfilling lives on different paths.`,
      },
      {
        heading: 'Behind compared to whom?',
        body: `Feeling behind always involves comparison: to peers, siblings, social media, or an imagined version of yourself. We tend to compare ourselves with people who seem ahead, and rarely with those who are struggling or on different paths.

We also compare our full, messy reality to other people's highlights. Someone who seems ahead may have different values, privileges, struggles or regrets that we cannot see.`,
      },
      {
        heading: 'Things to try',
        body: `Write down your timeline. Notice where your expectations come from. Are they yours, or someone else's?

Clarify what matters to you. Instead of asking "Am I on track?", ask "What do I value, and am I moving towards it?" The "values compass" exercise in the Toolkit can help.

Notice what you have done. List things you have learned, overcome and built. These are easy to overlook.

Limit comparison triggers. If certain social media accounts or conversations leave you feeling behind, take a break from them.

Remember late starts. Many people change careers, find love, start families, learn skills or achieve goals later than expected.

Focus on the next step, not the whole timeline.`,
      },
      {
        heading: 'Grief for an imagined life',
        body: `Sometimes feeling behind involves grief: for a life you expected, a relationship that did not happen, children you have not had, or opportunities missed because of illness or circumstances. This grief is real and deserves space. It can help to acknowledge the loss, talk about it, and gradually make room for new possibilities.`,
      },
      {
        heading: 'An example',
        body: `Sara, 34, felt she was failing because she was single, renting and had changed careers twice. At family gatherings, she dreaded questions about her plans. Scrolling through friends' wedding and baby photos left her feeling empty.

She wrote down her timeline and realised much of it came from her parents' generation. She thought about what she valued: creativity, travel, friendship and learning. She noticed she was living many of these values already. The feeling of being behind still came up sometimes, but she began to see her path as different rather than late.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `When you notice the feeling of being behind, try asking: "Behind whom, on what path, and does it matter to me?"`,
      },
      {
        heading: 'When to look for more support',
        body: `If feeling behind is linked to persistent low mood, anxiety or hopelessness, talk to your GP or a therapist. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Neugarten, B. L., Moore, J. W. & Lowe, J. C. (1965). Age norms, age constraints, and adult socialization. American Journal of Sociology, 70(6), 710 to 717.',
      'Robinson, O. C. (2019). A longitudinal mixed-methods case study of quarter-life crisis during the post-university transition. Emerging Adulthood, 7(3), 167 to 179.',
      'Festinger, L. (1954). A theory of social comparison processes. Human Relations, 7(2), 117 to 140.',
    ],
  },
  'future-anxiety': {
    summary: 'Worrying about the future can feel like trying to prepare for every possible problem. Some planning helps, but endless what-ifs drain energy and rarely make things safer. There are ways to plan well and worry less.',
    sections: [
      {
        heading: 'What future worry is like',
        body: `Future anxiety often shows up as "what if" thoughts: What if I lose my job? What if I get ill? What if I end up alone? What if something happens to my family? What if the world gets worse?

These thoughts can feel urgent and convincing, and can come with physical symptoms such as tension, restlessness, poor sleep and a knot in the stomach.`,
      },
      {
        heading: 'Why we worry about the future',
        body: `Worry is the mind's attempt to prepare for threats and avoid bad outcomes. In small doses, this can help us plan. But the mind can get stuck, trying to solve problems that have not happened and may never happen.

People who find uncertainty especially hard to tolerate are more prone to worry. Research suggests that intolerance of uncertainty is a key factor in generalised anxiety. The mind keeps searching for certainty that is not available.`,
      },
      {
        heading: 'Worry versus problem-solving',
        body: `It can help to distinguish between:
- Practical worries about real, current problems you can act on, such as a bill that needs paying
- Hypothetical worries about things that might happen, often far in the future, that you cannot solve now

For practical worries, problem-solving helps. For hypothetical worries, the aim is to notice them and let them pass rather than trying to solve them. The "worry tree" exercise in the Toolkit can help you sort them.`,
      },
      {
        heading: 'Things to try',
        body: `Schedule worry time. Set aside 15 to 20 minutes each day to write down worries. When worries come up at other times, note them and save them for worry time. The "worry time" exercise in the Toolkit guides you.

Take one practical step. If a worry is about something you can influence, choose one small action.

Notice and name. "I am having the thought that something bad will happen." This creates distance from the worry.

Come back to the present. Grounding exercises, such as noticing what you can see, hear and feel, bring attention back to now.

Make room for uncertainty. Practise small experiments with uncertainty, such as not checking the weather or not seeking reassurance.

Limit news and doom-scrolling, especially before bed.`,
      },
      {
        heading: 'Worry about big world events',
        body: `Many people worry about climate change, conflict, economic uncertainty or other global problems. These concerns are understandable and often reflect care for the world. It can help to focus on what you can influence, such as local action, community involvement, or choices in your own life, and to take breaks from the news. Connecting with others who share your concerns can reduce feelings of helplessness.`,
      },
      {
        heading: 'An example',
        body: `Nadia, 29, spent hours each night worrying about her job, her health and her parents getting older. She would lie awake imagining worst-case scenarios.

She started worry time, writing down worries each evening for 15 minutes. She sorted them into ones she could act on and ones she could not. For the practical ones, she chose one step. For the others, she practised noticing and letting them pass. Over a few weeks, she slept better and felt less consumed by the future.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `When a what-if thought comes up, try asking: "Is this something I can do anything about today?" If yes, take one step. If no, gently bring your attention back to the present.`,
      },
      {
        heading: 'When to look for more support',
        body: `If worry is constant, hard to control, and affecting your sleep, work or relationships, it may be generalised anxiety disorder, which is very treatable. Talk to your GP or a therapist about CBT.`,
      },
    ],
    extraReferences: [
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.',
      'Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.',
      'National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
    ],
  },
  'trying-to-control-everything': {
    summary: 'Trying to control everything can feel like the only way to stay safe. But the more we try to control what we cannot, the more anxious and exhausted we become. Learning to let go of some control can bring relief.',
    sections: [
      {
        heading: 'What it looks like',
        body: `Trying to control everything can show up as:
- Over-planning and finding it hard when plans change
- Checking and re-checking things
- Struggling to delegate or let others do things their way
- Needing to know outcomes in advance
- Feeling anxious when things are uncertain
- Trying to manage other people's choices or feelings

From the outside, this can look like being organised or responsible. From the inside, it can feel exhausting and anxious.`,
      },
      {
        heading: 'Why we try to control',
        body: `Control often feels like safety. If life has been unpredictable or frightening, such as growing up in a chaotic home, experiencing trauma, or going through sudden loss, trying to control things can be a way of protecting yourself from more pain.

Anxiety also drives control. The mind tries to prevent bad outcomes by anticipating and managing every detail. In the short term, this brings some relief. In the long term, it can increase anxiety, because there is always more that could go wrong.`,
      },
      {
        heading: 'What we can and cannot control',
        body: `We can usually influence our own actions, choices, effort, words and how we respond to things. We cannot control other people's feelings or choices, the past, many future events, the weather, the economy, or whether bad things happen.

Spending energy trying to control what we cannot often leaves less energy for what we can. The "worry tree" exercise in the Toolkit can help you sort what is within your influence.`,
      },
      {
        heading: 'Things to try',
        body: `Notice the urge to control. When you feel a strong urge to plan, check or take over, pause and ask: "What am I afraid will happen?"

Sort what you can and cannot influence. Focus your effort on the first, and practise letting go of the second.

Try small experiments. Let someone else make a decision, leave a plan slightly open, or skip a check. Notice what happens.

Accept good enough. Things do not have to be done your way to be done well.

Make room for uncertainty. Practise saying, "I do not know how this will turn out, and I can cope with that."

Ground yourself. When anxiety rises, bring attention to your breath or surroundings.`,
      },
      {
        heading: 'Acceptance',
        body: `Acceptance does not mean giving up or liking what is happening. It means acknowledging reality as it is, rather than fighting it. This can free up energy for meaningful action.

Approaches like acceptance and commitment therapy (ACT) help people make room for uncertainty and difficult feelings while focusing on what matters to them.`,
      },
      {
        heading: 'An example',
        body: `Clare, 40, planned every detail of family holidays, checked her children's homework late into the night, and found it hard when her partner did things differently. When plans changed, she felt panicky.

She began noticing what she was afraid of: things going wrong and being blamed. She tried small experiments, like letting her partner plan a weekend outing. It was not how she would have done it, but it was fine. Over time, she felt more relaxed and less exhausted, and her family enjoyed having more say.

This is a composite example.`,
      },
      {
        heading: 'Control in relationships',
        body: `Trying to control a partner, child or friend, even with good intentions, can strain relationships. People often feel smothered or untrusted. Expressing concerns, sharing your feelings, and respecting their choices usually works better than trying to manage them.

If you notice that someone else is trying to control you, such as monitoring, restricting or threatening, this may be a sign of an abusive relationship, and specialist support can help.`,
      },
      {
        heading: 'In everyday life',
        body: `Each day, choose one small thing to let go of control over. Notice what happens, and how you cope.`,
      },
      {
        heading: 'When to look for more support',
        body: `If the need for control is linked to intense anxiety, obsessive-compulsive symptoms, trauma, or is affecting your relationships, talk to your GP or a therapist. CBT and ACT can help.`,
      },
    ],
    extraReferences: [
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.',
      'Carleton, R. N. (2016). Into the unknown: a review and synthesis of contemporary models involving uncertainty. Journal of Anxiety Disorders, 39, 30 to 43.',
      'Gallagher, M. W. et al. (2014). Perceived control and vulnerability to anxiety disorders: a meta-analytic review. Cognitive Therapy and Research, 38(6), 571 to 584.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_C: Record<string, { heading: string; body: string }[]> = {
  'resting-without-earning': [
    {
      heading: 'Worth is not output',
      body: `The belief that rest must be earned often rests on a deeper belief: that your worth depends on what you produce. Many people only feel acceptable when they are useful, busy or achieving.

It can help to notice that you do not judge the people you love this way. A friend is not worth less on a day they rest. You are not either. The Library read on worth not being performance explores this further.`,
    },
    {
      heading: 'Questions to ask yourself',
      body: `When guilt about resting appears, try asking:
- Who taught me that rest has to be earned?
- What would happen if I rested now?
- What will I be able to do better after rest?
- Would I tell a friend they had to earn a break?

These questions do not make the guilt vanish, but they can loosen its grip.`,
    },
  ],
  'not-your-responsibility': [
    {
      heading: 'Over-responsibility and anxiety',
      body: `Feeling responsible for preventing bad things from happening, to others or to yourself, is a common part of anxiety and obsessive-compulsive difficulties. It can lead to excessive checking, reassurance seeking, or worrying about harm you might cause. If this sounds familiar, the Library reads on worry and OCD may help, and CBT is effective.`,
    },
    {
      heading: 'Caring without carrying',
      body: `You can care deeply about someone without carrying their problems. Caring might look like listening, being present, offering practical help when asked, and believing in their ability to cope. Carrying looks like taking over, worrying constantly, and feeling their pain as if it were your job to remove it.

Moving from carrying to caring often makes relationships healthier for both people.`,
    },
  ],
  'too-hard-on-yourself': [
    {
      heading: 'Where the critic learned its words',
      body: `It can help to ask whose voice the inner critic sounds like. Is it a parent, teacher, coach, sibling, or someone from your past? Many people realise their inner critic repeats things they heard growing up.

Recognising this can help you see the critic as a learned voice, not the truth about you. You can choose, over time, to listen to a kinder voice instead.`,
    },
    {
      heading: 'Mistakes are how we learn',
      body: `Everyone makes mistakes. Research on learning shows that mistakes, when we reflect on them without harsh judgement, are one of the main ways we improve. A useful question after a mistake is: "What can I learn from this?" rather than "What is wrong with me?"`,
    },
  ],
  'feeling-behind': [
    {
      heading: 'Life is not a race',
      body: `It can feel as though life is a race, with everyone running towards the same finish line. But people are running different routes, at different speeds, towards different destinations. Some start late, some change direction, some stop to care for others, some take scenic paths.

Seeing your life as your own route, rather than a race, can ease the pressure.`,
    },
    {
      heading: 'When circumstances held you back',
      body: `Sometimes people feel behind because of things outside their control: illness, disability, poverty, discrimination, caring responsibilities, trauma or major losses. These circumstances shape what is possible. Acknowledging them is not making excuses; it is being fair to yourself. What you have done, given what you faced, may be more than you realise.`,
    },
    {
      heading: 'Making peace with your pace',
      body: `Some people naturally move more slowly, carefully or deeply through life. This can bring its own strengths: thoughtfulness, depth, and decisions made with care. Making peace with your own pace, rather than forcing someone else's, can bring a sense of relief.`,
    },
  ],
  'future-anxiety': [
    {
      heading: 'What worry promises',
      body: `Worry often feels useful. It can seem to promise that if you think through every possibility, you will be prepared, avoid disaster, or not be caught off guard. In reality, most of what we worry about never happens, and when difficult things do happen, worrying in advance rarely makes them easier to cope with.

Noticing what worry promises, and whether it delivers, can help loosen its hold.`,
    },
    {
      heading: 'Building confidence in coping',
      body: `Much of future anxiety comes from doubting our ability to cope. It can help to remember difficult times you have already got through, and what helped. You may not know what the future holds, but you have evidence that you can handle hard things, especially with support.`,
    },
  ],
  'trying-to-control-everything': [
    {
      heading: 'Control and perfectionism',
      body: `Control and perfectionism often go together. Wanting things done perfectly can make it hard to delegate, accept help, or allow others to do things differently. This can lead to doing too much yourself and feeling exhausted. Accepting "good enough" in some areas frees up energy for what matters most.`,
    },
    {
      heading: 'Letting go feels risky at first',
      body: `When you start letting go of some control, anxiety often rises at first. Your mind may predict that things will go wrong. This is normal. Often, the feared outcome does not happen, or it is less serious than expected, and you cope. Each experience like this builds confidence that you can live with some uncertainty.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_C)) {
  const rewrite = PRESSURE_REWRITES_C[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
