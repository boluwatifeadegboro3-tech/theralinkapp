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
  'not-doing-enough': {
    summary: 'Some people feel they are never doing enough, however much they do. This feeling often comes from inner rules rather than reality, and it can be eased by noticing those rules and treating yourself more fairly.',
    sections: [
      {
        heading: 'What it feels like',
        body: `The feeling of never doing enough can show up as:
- A constant sense of falling short
- Difficulty relaxing because there is always more to do
- Dismissing what you have done as not enough
- Comparing yourself to others who seem to do more
- Guilt when you rest or say no

It can happen to people who are, in fact, doing a great deal.`,
      },
      {
        heading: 'Where it comes from',
        body: `This feeling often comes from:
- Perfectionism and high standards that leave no room for being human
- Beliefs that your worth depends on what you do or achieve
- Early experiences where love or approval felt conditional on effort or results
- Cultures that celebrate busyness and productivity
- Caring roles, where needs are endless
- Comparison, especially on social media

Sometimes it also reflects real overload: having more responsibilities than one person can reasonably manage.`,
      },
      {
        heading: 'The moving goalpost',
        body: `People who feel they never do enough often find that, when they achieve something, the goalpost moves. The satisfaction is brief, or never arrives, and attention shifts straight to the next thing.

This can lead to exhaustion and burnout, because there is never a point of rest or sense of completion.`,
      },
      {
        heading: 'Things to try',
        body: `Keep a "done" list. At the end of each day, write down what you did, including small things and care for others. Notice how much is there.

Define "enough". For a day or a week, decide in advance what would be enough. When you reach it, stop.

Notice the inner critic. When you hear "you have not done enough", ask whose voice it is and whether it is fair.

Look at your load realistically. List your responsibilities. Would you expect a friend to manage all of these?

Treat rest as necessary. Rest is not a reward for doing enough; it is a basic need.

Celebrate effort, not only results. Effort counts, even when outcomes are uncertain.`,
      },
      {
        heading: 'Worth is not performance',
        body: `At the heart of this feeling is often a belief that your value depends on what you do. Many people find it helpful to explore this belief, in reflection or therapy, and to remember that they have worth simply as a person.

The Library reads on worth not being performance and on self-compassion explore this further.`,
      },
      {
        heading: 'An example',
        body: `Lucy, 39, worked full time, cared for her two children and her elderly mother, and volunteered at school. Still, she felt she was failing at everything. She lay awake listing what she had not done.

Her therapist suggested she write down what she did each day. Seeing it on paper, Lucy realised how much she was carrying. She started defining "enough" each day and stopping when she reached it. She also asked her brother to help with their mother. The feeling did not disappear, but she began to treat herself with more fairness.

This is a composite example.`,
      },
      {
        heading: 'When it is about real overload',
        body: `Sometimes the feeling of never doing enough is a sign that you really are doing too much. In these cases, the answer is not trying harder but reducing load: asking for help, delegating, saying no, or changing expectations at work or home.`,
      },
      {
        heading: 'In everyday life',
        body: `Before bed, try saying to yourself: "I did what I could today. That is enough for now."`,
      },
      {
        heading: 'When to look for more support',
        body: `If the feeling is constant and linked to anxiety, low mood, exhaustion or burnout, a therapist can help. CBT for perfectionism and compassion-focused therapy are often helpful.`,
      },
    ],
    extraReferences: [
      'Curran, T. & Hill, A. P. (2019). Perfectionism is increasing over time: a meta-analysis of birth cohort differences from 1989 to 2016. Psychological Bulletin, 145(4), 410 to 429.',
      'Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.',
      'Gilbert, P. (2010). The Compassionate Mind. Constable.',
    ],
  },
  'what-is-urgent': {
    summary: 'When everything feels urgent, it is hard to know where to start, and easy to spend the day reacting. Learning to tell the difference between urgent and important helps you focus on what really matters.',
    sections: [
      {
        heading: 'When everything feels urgent',
        body: `Emails, messages, deadlines, requests and notifications can make it feel as if everything needs attention right now. Living in constant urgency keeps the body's stress response switched on, makes it hard to focus, and often means important things get pushed aside by whatever is loudest.

Many things that feel urgent are not actually important, and many important things are rarely urgent until they become a crisis.`,
      },
      {
        heading: 'Urgent and important',
        body: `A simple way to sort tasks is to ask two questions: Is it urgent? Is it important?

- Urgent and important: crises, real deadlines, health problems. Do these now.
- Important but not urgent: planning, relationships, health, learning, preventing problems. Schedule these.
- Urgent but not important: many interruptions, some emails and requests. Delegate, limit or batch these.
- Neither urgent nor important: some scrolling, busywork. Reduce these.

This is sometimes called the Eisenhower matrix. Most people spend too little time on important but not urgent tasks, which are often what make the biggest difference over time.`,
      },
      {
        heading: 'Why urgency pulls us in',
        body: `Research suggests people tend to choose urgent tasks over important ones, even when the important ones offer bigger rewards. This has been called the mere urgency effect. Urgent tasks give a quick sense of completion and relief, while important tasks may be bigger, less clear or more uncomfortable.

Knowing this bias can help you notice when urgency is pulling you away from what matters.`,
      },
      {
        heading: 'Things to try',
        body: `List everything. Write down all your tasks so they are out of your head.

Sort them. Use the urgent and important questions to sort your list.

Choose your top three. Each day, pick no more than three important tasks.

Protect focus time. Block out time for important tasks, and turn off notifications during that time. The "focus block" exercise in the Toolkit can help.

Batch the small stuff. Check emails and messages at set times rather than constantly.

Question urgency. Ask: "What would happen if I did this tomorrow, or next week?" Often, the answer is nothing serious.

Communicate. If deadlines are unrealistic, talk to the people involved.`,
      },
      {
        heading: 'Other people\'s urgency',
        body: `Sometimes urgency comes from others: a manager, a colleague, a family member. Their urgency may not match your priorities. It can help to ask questions, such as "When do you need this by?" or "What is most important right now?", and to negotiate when needed. Setting expectations about response times, for example not answering work messages in the evening, can reduce constant urgency.`,
      },
      {
        heading: 'An example',
        body: `Raj, 34, spent most of his workday answering emails and messages. By evening, he felt exhausted but had not touched the project that mattered most for his career.

He started blocking the first hour of each morning for important work, with email closed. He checked messages at set times. At first, he worried people would be annoyed, but no one noticed. Within a few weeks, he had made real progress on his project and felt less frazzled.

This is a composite example.`,
      },
      {
        heading: 'Urgency and anxiety',
        body: `For some people, anxiety makes everything feel urgent. A worried mind may treat every task as a potential disaster. If you notice that the sense of urgency is constant, even for small things, it may be worth exploring anxiety, for example with the Library reads on worry and anxiety.`,
      },
      {
        heading: 'In everyday life',
        body: `At the start of each day, ask: "What is the most important thing I can do today?" Do that first, before checking messages if you can.`,
      },
      {
        heading: 'When to look for more support',
        body: `If constant urgency is leading to stress, anxiety or burnout, talk to your manager, GP or a therapist. If your workload is unmanageable, it may need to change, not just be managed better.`,
      },
    ],
    extraReferences: [
      'Zhu, M., Yang, Y. & Hsee, C. K. (2018). The mere urgency effect. Journal of Consumer Research, 45(3), 673 to 690.',
      'Covey, S. R. (1989). The 7 Habits of Highly Effective People. Free Press.',
      'Mark, G., Gudith, D. & Klocke, U. (2008). The cost of interrupted work: more speed and stress. Proceedings of the SIGCHI Conference on Human Factors in Computing Systems, 107 to 110.',
    ],
  },
  'not-knowing-where-to-start': {
    summary: 'When there is a lot to do, or a task feels big and unclear, it can be hard to start at all. Freezing is a common response to overwhelm, and breaking things down into tiny steps helps you get moving.',
    sections: [
      {
        heading: 'Why it is hard to start',
        body: `Not knowing where to start is a common experience, especially when:
- There are many tasks competing for attention
- A task is big, vague or unfamiliar
- You fear doing it wrong
- You are tired, stressed or low
- Everything feels equally important

In these moments, the mind can freeze. You might scroll, tidy, or do small unrelated tasks, then feel guilty for not starting.`,
      },
      {
        heading: 'Overwhelm and the freeze response',
        body: `When we feel overwhelmed, the brain's threat system can activate, making it harder to think clearly and plan. This can feel like being stuck or paralysed. It is not laziness; it is a stress response.

Calming your body first, with a few slow breaths, a short walk or a drink of water, can make it easier to think.`,
      },
      {
        heading: 'Breaking it down',
        body: `Big tasks become manageable when broken into very small steps. Instead of "sort out finances", the first step might be "find last month's bank statement". Instead of "write report", it might be "open a document and write three headings".

The first step should be so small that it feels almost too easy. Once you start, it often becomes easier to continue.`,
      },
      {
        heading: 'Things to try',
        body: `Get it out of your head. Write down everything you need to do. Seeing it on paper often makes it feel more manageable.

Pick one thing. Choose a task that is urgent, important, or simply easiest to start. Do not worry about choosing perfectly.

Find the first tiny step. Ask: "What is the very first physical action?"

Set a timer. Work on the task for just ten or fifteen minutes. You can stop after that if you want.

Untangle worries. If worry is getting in the way, the "worry tree" exercise in the Toolkit helps you work out whether a worry needs action and what to do next.

Ask for help. Someone else may be able to help you plan or take the first step.

Reward yourself for starting, not just finishing.`,
      },
      {
        heading: 'When perfectionism gets in the way',
        body: `Sometimes we do not start because we want to do it perfectly. Waiting for the perfect plan, the right mood or enough time can keep us stuck. Giving yourself permission to do a rough first version can break the freeze. You can improve it later.`,
      },
      {
        heading: 'An example',
        body: `Amira, 26, had to move house in two weeks and had not packed anything. Every time she looked at her flat, she felt overwhelmed and ended up watching TV instead.

A friend suggested she write a list and choose one tiny task. She decided to pack just the books on one shelf. It took ten minutes. The next day, she packed another shelf. Within a few days, she had a plan for each room. Starting small broke the freeze.

This is a composite example.`,
      },
      {
        heading: 'ADHD and starting tasks',
        body: `For some people, difficulty starting tasks is a lifelong pattern, linked to ADHD or other differences in executive function. If you often struggle to start tasks, even ones you care about, it may be worth reading about ADHD and talking to your GP. Strategies such as body doubling (working alongside someone), external deadlines and visual timers can help.`,
      },
      {
        heading: 'In everyday life',
        body: `When you notice yourself freezing, try asking: "What is the smallest possible step I could take in the next two minutes?" Then take it.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you often feel paralysed by tasks, alongside low mood, anxiety or exhaustion, talk to your GP or a therapist. Difficulty starting can be a sign of depression, anxiety, burnout or ADHD, all of which can be helped.`,
      },
    ],
    extraReferences: [
      'Steel, P. (2007). The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure. Psychological Bulletin, 133(1), 65 to 94.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69 to 119.',
      'Butler, G. & Hope, T. (2007). Manage Your Mind (2nd ed.). Oxford University Press.',
    ],
  },
  'decision-fatigue': {
    summary: 'After a day full of choices, even small decisions can feel exhausting. Decision fatigue is real, and simplifying, planning ahead and accepting "good enough" can help lighten the load.',
    sections: [
      {
        heading: 'What decision fatigue feels like',
        body: `Decision fatigue describes the mental tiredness that comes from making many decisions. You might notice:
- Struggling to make simple choices, like what to eat
- Putting off decisions
- Making impulsive choices just to get it over with
- Feeling irritable or overwhelmed by options
- Defaulting to whatever is easiest

It is common for people who carry a lot of responsibility, such as parents, carers, managers, and anyone juggling many roles.`,
      },
      {
        heading: 'Why it happens',
        body: `Every decision, however small, uses mental energy: weighing options, predicting outcomes, managing uncertainty. When you are tired, stressed or making many decisions, this can feel harder.

The science of exactly how decision fatigue works is still debated, but many people recognise the experience. Stress, poor sleep, hunger and emotional load all make decisions feel heavier.`,
      },
      {
        heading: 'The mental load',
        body: `Many people carry an invisible mental load: remembering appointments, planning meals, tracking bills, anticipating needs. This involves constant small decisions, often unnoticed by others. Research suggests this load often falls unequally, for example on women in households or on the most responsible person in a team.

Recognising the mental load can help you share it or reduce it.`,
      },
      {
        heading: 'Things to try',
        body: `Reduce the number of decisions. Create routines for things like meals, clothes and exercise, so you do not have to choose each time.

Make important decisions earlier in the day, when you have more energy.

Limit options. Too many choices can make decisions harder. Narrow down to two or three options.

Use "good enough". For many decisions, a good enough choice is fine. Save careful deliberation for what really matters.

Set rules. Simple rules, such as "I do not check work email after 7pm", remove the need to decide each time.

Plan ahead. Spend a few minutes on Sunday planning meals or outfits for the week.

Share decisions. Ask others to decide some things, or take turns.

Break big decisions into small steps. The "micro goals" exercise in the Toolkit can help.`,
      },
      {
        heading: 'Making big decisions',
        body: `Big decisions, such as changing jobs, moving or ending a relationship, can feel especially heavy. It can help to:
- Give yourself time, if possible
- Write down options and pros and cons
- Think about your values: which option fits what matters most?
- Talk it through with someone you trust
- Notice your gut feeling, as well as logic
- Accept that there may be no perfect choice

Many decisions can be adjusted later; few are truly irreversible.`,
      },
      {
        heading: 'An example',
        body: `Chloe, 38, felt exhausted every evening. After a day of decisions at work and managing her family's schedule, she could not face deciding what to cook, and often ended up ordering takeaway, then feeling guilty.

She started planning meals on Sunday, rotating between ten simple recipes. She also asked her partner to take over planning weekend activities. These small changes reduced her evening decisions, and she felt less drained.

This is a composite example.`,
      },
      {
        heading: 'Decisions and anxiety',
        body: `For some people, every decision feels heavy because of fear of getting it wrong. Anxiety can lead to overthinking, seeking reassurance, or avoiding decisions altogether. If this sounds familiar, working on anxiety, for example with the Library reads on worry and overthinking, may help.`,
      },
      {
        heading: 'In everyday life',
        body: `Notice which decisions drain you most. Choose one area where you could create a routine or rule, and try it for a week.`,
      },
      {
        heading: 'When to look for more support',
        body: `If decision-making feels overwhelming most of the time, alongside anxiety, low mood or exhaustion, talk to your GP or a therapist. Difficulty making decisions can also be a symptom of depression.`,
      },
    ],
    extraReferences: [
      'Schwartz, B. (2004). The Paradox of Choice: Why More Is Less. Ecco.',
      'Iyengar, S. S. & Lepper, M. R. (2000). When choice is demotivating: can one desire too much of a good thing? Journal of Personality and Social Psychology, 79(6), 995 to 1006.',
      'Daminger, A. (2019). The cognitive dimension of household labor. American Sociological Review, 84(4), 609 to 633.',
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
  'not-doing-enough': [
    {
      heading: 'Comparison and social media',
      body: `Social media can make it seem that everyone else is doing more: working harder, exercising more, cooking better, parenting perfectly. We see highlights, not the full picture.

Noticing how you feel after scrolling, and limiting time on accounts that leave you feeling inadequate, can help. The Library read on comparing yourself online explores this further.`,
    },
    {
      heading: 'Questions to ask yourself',
      body: `When you notice the feeling of not doing enough, try asking:
- Enough for whom?
- What would "enough" actually look like?
- Am I using a fair standard, or one I would never apply to someone else?
- What have I already done today?
- What do I need right now: more effort, or rest?

These questions can help you step back from the feeling and see more clearly.`,
    },
  ],
  'what-is-urgent': [
    {
      heading: 'Important tasks that never feel urgent',
      body: `Some of the most important things in life, such as health, relationships, rest, learning and planning, rarely feel urgent. They are easy to put off until they become a crisis, such as a health problem or a relationship in trouble.

Scheduling time for these things, as you would for an important meeting, helps make sure they get attention before they become urgent.`,
    },
    {
      heading: 'Saying no',
      body: `Focusing on what matters often means saying no to some requests. This can feel uncomfortable, especially if you like to help or worry about disappointing people. It can help to have simple phrases ready, such as "I cannot take that on right now," or "Can we look at this next week?"

The Library reads on people pleasing and saying no may help.`,
    },
  ],
  'not-knowing-where-to-start': [
    {
      heading: 'Starting when you feel low',
      body: `When mood is low, starting anything can feel impossible. Energy, motivation and concentration all drop. In these times, it helps to lower the bar even further: getting dressed, opening the curtains, or making a cup of tea can be a first step.

Each small action builds momentum. Behavioural activation, an approach for low mood, is based on this idea.`,
    },
    {
      heading: 'Using lists wisely',
      body: `Lists can help, but a long list can also feel overwhelming. It can help to keep two lists: a master list of everything, and a short list of just three things for today. Cross things off as you go, and notice what you have done.`,
    },
  ],
  'decision-fatigue': [
    {
      heading: 'Decisions when you are stressed',
      body: `Stress narrows attention and makes it harder to weigh options carefully. In stressful times, people may make rushed decisions or avoid decisions altogether. If possible, delay important decisions until you feel calmer, or ask someone you trust to help you think them through.`,
    },
    {
      heading: 'Letting go of the perfect choice',
      body: `Psychologists distinguish between maximisers, who try to find the best possible option, and satisficers, who choose an option that is good enough. Research suggests satisficers tend to be happier with their choices and less prone to regret.

For most everyday decisions, choosing something good enough and moving on saves energy for what really matters.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_B)) {
  const rewrite = PRESSURE_REWRITES_B[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
