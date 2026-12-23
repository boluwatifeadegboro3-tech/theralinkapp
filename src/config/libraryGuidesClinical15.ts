import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 14a: full-length rewrites of short Pressure and overload reads (rest,
 * guilt, expectations and feeling behind). Each keeps its guide id, title and
 * "Try it" link; only the summary and sections are replaced.
 */
export const PRESSURE_REWRITES_A: Record<string, GuideRewrite> = {
  'guilt-unfinished-tasks': {
    summary: 'An unfinished to-do list can follow you everywhere, even into rest and sleep. Guilt about what is left undone is common, and there are ways to quiet it without having to finish everything.',
    sections: [
      {
        heading: 'Why unfinished tasks stay with you',
        body: `Psychologists have long noticed that unfinished tasks tend to stay on our minds more than finished ones. This is sometimes called the Zeigarnik effect. Our brains keep open loops active, nudging us to come back to them.

This can be useful: it helps us remember what needs doing. But when the list is long, the nudges turn into a constant background hum of guilt, making it hard to relax, enjoy time off, or sleep.`,
      },
      {
        heading: 'Where the guilt comes from',
        body: `Guilt about unfinished tasks often comes from:
- Expecting yourself to finish everything, every day
- Believing that rest must be earned by completing your list
- Comparing yourself to others who seem more productive
- Messages from childhood, school or work that worth depends on output
- Genuine overload: simply having more to do than time allows

It is worth noticing whether your to-do list is realistic. For many people, the list is never going to be finished, because new tasks keep arriving. That is not a personal failing; it is how modern life and work often are.`,
      },
      {
        heading: 'Closing the loop without finishing',
        body: `Research suggests that making a specific plan for an unfinished task can reduce how much it intrudes on your mind, even if you do not do it yet. Your brain seems to relax once it knows when and how the task will be handled.

Try this at the end of the day:
1. Write down everything that is still open.
2. For each item, decide on the very next step and when you will do it, or decide to drop it.
3. Put it somewhere you trust, such as a calendar or list.
4. Tell yourself: "That is handled for today."

Closing loops in this way can make it easier to switch off.`,
      },
      {
        heading: 'Making the list kinder',
        body: `A to-do list can be a tool or a weapon. Some ways to make it kinder:
- Keep a short "today" list of two or three things, separate from the long master list
- Include small tasks so you can see progress
- Cross things off, and notice what you have done, not only what is left
- Move tasks to another day without judgement
- Delete tasks that no longer matter

A "done" list at the end of the day, listing what you did manage, can balance the picture.`,
      },
      {
        heading: 'When guilt is telling you something',
        body: `Sometimes guilt is useful. It might point to something genuinely important that you have been avoiding, or to a commitment you made to someone else. In those cases, it can help to take one small step, such as sending a short message or blocking out 20 minutes.

Other times, guilt is simply habit, attached to tasks that are not urgent or important. Learning to tell the difference takes practice.`,
      },
      {
        heading: 'An example',
        body: `Hannah, 37, would lie in bed at night going through everything she had not done: emails, forms, a birthday present, the garden. Even on weekends, she felt she could not relax until her list was clear, which it never was.

She started spending five minutes at the end of each workday writing down open tasks and choosing a time for each, or deleting them. She also wrote three things she had done. The list was still long, but she found she could put it down. Her evenings felt lighter, and she slept better.

This is a composite example.`,
      },
      {
        heading: 'Rest is not a reward',
        body: `Many people only allow themselves to rest when everything is done. Because everything is never done, rest never comes. Rest is a basic need, like food and sleep, not a prize for productivity. Resting often helps you work more effectively afterwards.

The Library read on resting without guilt explores this further.`,
      },
      {
        heading: 'In everyday life',
        body: `Try choosing a clear end to your working day, even at home, such as closing your laptop, writing tomorrow's list, and changing clothes or going for a walk. A ritual like this tells your mind that work is put away for now.`,
      },
      {
        heading: 'When to look for more support',
        body: `If guilt about tasks is constant, stops you resting at all, or comes with low mood, anxiety or burnout, a therapist can help. If you find you cannot start or finish tasks however hard you try, it may be worth exploring whether something like ADHD or depression is involved.`,
      },
    ],
    extraReferences: [
      'Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.',
      'Syrek, C. J. et al. (2017). Zeigarnik\'s sleepless nights: how unfinished tasks at the end of the week impair employee sleep on the weekend. Journal of Occupational Health Psychology, 22(2), 225 to 238.',
      'Sonnentag, S. (2018). The recovery paradox: portraying the complex interplay between job stressors, lack of recovery, and poor well-being. Research in Organizational Behavior, 38, 169 to 185.',
    ],
  },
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
  'rest-without-guilt': {
    summary: 'Many people feel guilty or anxious when they stop. But rest is not laziness; it is how body and mind recover. Learning to rest without guilt is a skill, and it can be practised.',
    sections: [
      {
        heading: 'Why rest feels so hard',
        body: `For many people, slowing down brings guilt, restlessness or anxiety. You might feel you should be doing something useful, that others will judge you, or that if you stop, everything will fall apart.

This often comes from beliefs such as:
- "My worth depends on being productive."
- "Rest has to be earned."
- "Other people work harder than me."
- "If I stop, I will never start again."

These beliefs are common in cultures that celebrate busyness, and in people who grew up feeling they had to work hard to be accepted.`,
      },
      {
        heading: 'What rest does',
        body: `Rest is not doing nothing. During rest, the body repairs, stress hormones fall, and the brain processes information and consolidates memories. Research on recovery from work shows that people who switch off properly in their free time report better wellbeing and are more engaged and effective at work.

Without enough rest, people are more likely to experience exhaustion, irritability, poor concentration, illness and burnout.`,
      },
      {
        heading: 'Different kinds of rest',
        body: `Rest is not only sleep. Different kinds of rest meet different needs:
- Physical rest: sleep, naps, lying down, gentle stretching
- Mental rest: breaks from thinking and problem-solving, such as a walk or looking out of a window
- Emotional rest: time with people where you do not have to perform or care for anyone
- Social rest: time alone, if you are often with others
- Sensory rest: breaks from screens, noise and bright lights
- Creative rest: time in nature, art or music that refreshes you

Noticing what kind of tiredness you feel can help you choose the right kind of rest. The "energy audit" exercise in the Toolkit can help you see what drains and restores you.`,
      },
      {
        heading: 'Things to try',
        body: `Schedule rest. Put rest in your calendar like any other appointment. This can make it feel legitimate.

Start small. Even five or ten minutes of genuine rest during the day helps.

Notice guilty thoughts. When guilt arises, name it: "I am having the thought that I should be working." You do not have to obey it.

Challenge the rules. Ask yourself whether you would judge a friend for resting. What would you tell them?

Make rest active if needed. If sitting still feels impossible, try restful activities, such as walking, gardening or crafts.

Set boundaries. Turn off notifications, set an out-of-office, or tell people you are unavailable.

Practise. Rest can feel uncomfortable at first if you are not used to it. Like any skill, it gets easier.`,
      },
      {
        heading: 'An example',
        body: `Grace, 42, felt guilty whenever she sat down. Even on holiday, she checked emails and made lists. She was often exhausted and snapped at her family.

She started by scheduling 20 minutes of rest each evening, reading in the garden. At first, she felt anxious and kept thinking about chores. She noticed the guilt and reminded herself that rest helped her be a better parent and colleague. Over a few weeks, the guilt softened. She began to take a proper lunch break at work too, and felt less drained.

This is a composite example.`,
      },
      {
        heading: 'When rest brings up difficult feelings',
        body: `For some people, slowing down brings up feelings that busyness kept at bay, such as sadness, loneliness or worry. This can make rest feel unsafe. If this happens, it can help to rest in small doses, combine rest with gentle activity, or talk to someone about what comes up.`,
      },
      {
        heading: 'In everyday life',
        body: `Look for small pockets of rest during the day: a few slow breaths before a meeting, a cup of tea away from your screen, a walk at lunchtime. These moments add up.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel unable to rest at all, are exhausted all the time, or notice signs of burnout or depression, talk to your GP or a therapist. If guilt and anxiety are constant, therapy can help you explore where they come from.`,
      },
    ],
    extraReferences: [
      'Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire: development and validation of a measure for assessing recuperation and unwinding from work. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
      'Bennett, A. A., Bakker, A. B. & Field, J. G. (2018). Recovery from work-related effort: a meta-analysis. Journal of Organizational Behavior, 39(3), 262 to 275.',
      'Dalton-Smith, S. (2017). Sacred Rest. FaithWords.',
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
  'learning-to-slow-down': {
    summary: 'Always rushing can feel normal, even necessary. But living at full speed wears down body and mind. Learning to slow down, even a little, can bring more calm, clarity and enjoyment.',
    sections: [
      {
        heading: 'Why we rush',
        body: `Many people live in a constant state of hurry: rushing through tasks, meals, conversations and even rest. This might be driven by heavy workloads, caring responsibilities, financial pressure, or a culture that values speed and busyness.

For some, rushing becomes a habit or even part of identity. Slowing down can feel uncomfortable, unproductive or even frightening.`,
      },
      {
        heading: 'What constant hurry does',
        body: `Living in a rush keeps the body's stress response switched on. Over time, this can lead to tension, poor sleep, irritability, difficulty concentrating, digestive problems and exhaustion. Rushing also makes it harder to notice what is happening around us, enjoy good moments, and connect with people.

Ironically, rushing often makes us less effective, as we make more mistakes and struggle to focus.`,
      },
      {
        heading: 'What slowing down can bring',
        body: `Slowing down does not mean doing nothing. It means doing things with more attention and less urgency. This can help you:
- Feel calmer and less overwhelmed
- Think more clearly and make better decisions
- Notice and enjoy small pleasures
- Connect more deeply with others
- Notice your own needs and feelings`,
      },
      {
        heading: 'Things to try',
        body: `Notice the rush. Pay attention to when you are hurrying. What does it feel like in your body? What thoughts go with it?

Do one thing at a time. Multitasking often makes us feel busy but less effective. Try focusing on one task until it is done or until a break.

Slow down routine moments. Eat one meal a day without screens. Walk a little more slowly. Drink your tea while it is hot.

Build in buffers. Leave more time between appointments and tasks, so you are not always running late.

Use grounding. When you feel rushed, pause and notice five things you can see, four you can hear, three you can feel. The "grounding" exercise in the Toolkit can help.

Say no to some things. Slowing down often means doing less. Look at your commitments and see what can go.

Practise mindfulness. Even a few minutes of mindful breathing each day can help you step out of autopilot.`,
      },
      {
        heading: 'When slowing down feels hard',
        body: `For some people, slowing down brings up uncomfortable feelings, such as anxiety, guilt or sadness, that busyness kept away. Others worry that if they slow down, they will fall behind or lose control.

It can help to start small, notice these feelings with curiosity, and remind yourself that slowing down is a skill. If feelings are overwhelming, talking to someone can help.`,
      },
      {
        heading: 'An example',
        body: `Tom, 45, prided himself on being efficient. He ate lunch at his desk, answered emails during meetings, and rushed between tasks all day. At home, he felt wired and could not relax.

After a health scare, his doctor suggested he slow down. He started by taking a ten-minute walk at lunchtime without his phone, and eating dinner at the table with his family. At first, it felt like wasted time. But he noticed he was calmer in the afternoons, and his family said he seemed more present. He gradually added more small pauses to his day.

This is a composite example.`,
      },
      {
        heading: 'Slowing down at work',
        body: `In busy workplaces, slowing down can feel impossible. Small changes still help: taking short breaks, closing email while focusing on a task, walking to talk to a colleague rather than messaging, or pausing before replying to a stressful message. If your workload is unmanageable, it may be worth discussing with your manager.`,
      },
      {
        heading: 'In everyday life',
        body: `Choose one daily activity, such as brushing your teeth, making coffee or walking to the bus, and do it slowly and attentively. This simple practice can help bring more calm into your day.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel constantly on edge, unable to slow down even when you want to, or notice signs of anxiety, burnout or exhaustion, talk to your GP or a therapist.`,
      },
    ],
    extraReferences: [
      'Khoury, B. et al. (2015). Mindfulness-based stress reduction for healthy individuals: a meta-analysis. Journal of Psychosomatic Research, 78(6), 519 to 528.',
      'Ophir, E., Nass, C. & Wagner, A. D. (2009). Cognitive control in media multitaskers. Proceedings of the National Academy of Sciences, 106(37), 15583 to 15587.',
      'Killingsworth, M. A. & Gilbert, D. T. (2010). A wandering mind is an unhappy mind. Science, 330(6006), 932.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_A: Record<string, { heading: string; body: string }[]> = {
  'guilt-unfinished-tasks': [
    {
      heading: 'Weekends and holidays',
      body: `Research on employees found that people who ended the working week with many unfinished tasks slept worse over the weekend, especially if they kept thinking about them. Planning when and how those tasks will be done, before the weekend starts, seemed to help.

Before a weekend or holiday, try writing a short handover note to yourself: what is open, what the next step is, and when you will pick it up. Then put it away.`,
    },
    {
      heading: 'When the list belongs to others too',
      body: `Many unfinished tasks are shared: household jobs, family admin, team projects. If you find you are carrying most of the list, it may be time to talk about sharing the load. Writing everything down can make invisible work visible to others, and makes it easier to ask for help.`,
    },
  ],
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
  'rest-without-guilt': [
    {
      heading: 'Rest and productivity culture',
      body: `Many workplaces and online spaces celebrate long hours, hustle and constant availability. These messages can make rest feel like weakness. In reality, research on performance consistently shows that regular breaks, holidays and sleep improve focus, creativity and decision-making.

Rest is part of doing good work, not the opposite of it.`,
    },
    {
      heading: 'Rest for carers and parents',
      body: `If you care for children, a partner, or a relative, rest can feel impossible or selfish. But carers who never rest are at high risk of exhaustion and illness. Small breaks, help from others, respite services and sharing responsibilities all matter. Looking after yourself is part of looking after them.`,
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
  'learning-to-slow-down': [
    {
      heading: 'Technology and speed',
      body: `Phones and constant notifications make it hard to slow down. Each alert pulls attention and creates a sense of urgency. Research on interruptions suggests people work faster after being interrupted but with more stress and frustration.

Small changes, such as turning off non-essential notifications, keeping your phone in another room for periods, or having screen-free times, can create space to slow down.`,
    },
    {
      heading: 'Slowing down in nature',
      body: `Time in nature naturally invites a slower pace. Walking in a park, sitting by water, or noticing trees and birds can calm the stress response and restore attention. Even a few minutes outside, paying attention to what you see and hear, can help.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_A)) {
  const rewrite = PRESSURE_REWRITES_A[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
