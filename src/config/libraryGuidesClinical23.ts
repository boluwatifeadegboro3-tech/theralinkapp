import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Remaining short reads, part 5: thinking, work and money, and acceptance.
 * Each keeps its guide id, title and "Try it" link; only the summary and
 * sections are replaced.
 */
export const REMAINING_REWRITES_5: Record<string, GuideRewrite> = {
  rumination: {
    summary: 'Rumination means going over the same painful thoughts again and again, usually about the past or about what is wrong. It feels like problem-solving but rarely leads anywhere. Learning to notice it and step out of the loop can lift mood and reduce anxiety.',
    sections: [
      {
        heading: 'What rumination is',
        body: `Rumination is repetitive, passive thinking about problems, feelings, or their causes and consequences: "Why do I always feel like this?" "Why did I say that?" "What is wrong with me?" It often focuses on the past, while worry tends to focus on the future, though the two overlap.

Rumination can go on for hours, especially at night or when alone, and usually leaves people feeling worse.`,
      },
      {
        heading: 'Why it keeps going',
        body: `Rumination often feels useful, as if thinking harder will bring an answer or prevent future mistakes. Research shows the opposite: rumination tends to deepen low mood, increase anxiety, and make problem-solving harder. It is strongly linked with depression and with depression returning.

It can also become a habit, triggered automatically by certain moods, places or times of day.`,
      },
      {
        heading: 'Rumination versus reflection',
        body: `Reflection is thinking about a problem in a way that leads to understanding or action. It tends to be specific, time-limited and forward-looking: "What could I do differently next time?"

Rumination is abstract, repetitive and stuck: "Why does this always happen to me?" A useful test is to ask: "After ten minutes of thinking about this, do I have a new idea or plan, or do I just feel worse?"`,
      },
      {
        heading: 'Things to try',
        body: `Notice and name it. "I am ruminating." Naming it creates a little distance.

Shift from "why" to "how". Instead of "Why am I like this?", ask "What is one small thing I could do now?"

Get absorbed in something. Activities that need attention, like a puzzle, cooking, conversation or exercise, can interrupt the loop.

Move your body. A brisk walk often loosens rumination.

Set a time limit. Give yourself 15 minutes to write about the problem, then stop and move on.

Use mindfulness. Notice thoughts as passing events, like clouds, rather than truths you must solve. The "thought labelling" exercise in the Toolkit can help.

Talk to someone, but focus on solutions or connection rather than going over the same ground.`,
      },
      {
        heading: 'An example',
        body: `Carys, 33, would lie awake replaying conversations from the day, wondering if she had upset people. She would ask herself why she was so awkward and what was wrong with her. She often woke exhausted and low.

Her therapist helped her notice when she was ruminating and switch to "how" questions or an absorbing activity. At night, she wrote down worries and one possible step, then listened to an audiobook. The rumination did not stop completely, but it lost much of its grip, and her mood improved.

This is a composite example.`,
      },
      {
        heading: 'Rumination and depression',
        body: `Rumination is one of the strongest predictors of depression. Rumination-focused CBT and mindfulness-based cognitive therapy were developed partly to help people step out of ruminative loops, and both have good evidence for preventing relapse.`,
      },
      {
        heading: 'In everyday life',
        body: `Notice your rumination triggers, such as being alone in the evening, scrolling, or certain places. Plan an alternative for those moments, like calling a friend or going for a short walk.`,
      },
      {
        heading: 'When to look for more support',
        body: `If rumination is constant, affecting your sleep or mood, or linked to depression or anxiety, talk to your GP or a therapist. If you are having thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Nolen-Hoeksema, S., Wisco, B. E. & Lyubomirsky, S. (2008). Rethinking rumination. Perspectives on Psychological Science, 3(5), 400 to 424.',
      'Watkins, E. R. (2008). Constructive and unconstructive repetitive thought. Psychological Bulletin, 134(2), 163 to 206.',
      'Watkins, E. R. et al. (2011). Rumination-focused cognitive-behavioural therapy for residual depression. British Journal of Psychiatry, 199(4), 317 to 322.',
    ],
  },
  'worry-vs-problem-solving': {
    summary: 'Worry and problem-solving can feel similar, but they work very differently. Problem-solving leads to action; worry goes round in circles. Learning to tell them apart helps you act on what you can change and let go of what you cannot.',
    sections: [
      {
        heading: 'Two kinds of thinking',
        body: `Problem-solving focuses on a real, current problem and looks for practical steps. It ends with a plan or a decision.

Worry focuses on "what if" possibilities, often far in the future or unlikely. It tends to jump from one fear to another, without reaching a conclusion, and leaves you feeling more anxious.

Many people believe worry helps them prepare or prevents bad things happening. Research suggests it mostly increases anxiety and rarely improves outcomes.`,
      },
      {
        heading: 'Practical versus hypothetical worries',
        body: `CBT distinguishes between:
- Practical worries: about a real situation you can do something about now, such as an unpaid bill or a deadline
- Hypothetical worries: about situations that might happen, often outside your control, such as "What if I get ill?" or "What if my partner leaves?"

Practical worries respond well to problem-solving. Hypothetical worries respond better to letting go and returning to the present.`,
      },
      {
        heading: 'The worry tree',
        body: `The worry tree is a simple tool:
1. Notice the worry.
2. Ask: "What exactly am I worried about?"
3. Ask: "Can I do something about this?"
4. If yes: make a plan. What, when and how? Do it now or schedule it.
5. If no: let the worry go, and refocus on something in the present.

The "worry tree" exercise in the Toolkit guides you through this.`,
      },
      {
        heading: 'Structured problem-solving',
        body: `For practical problems, try:
1. Define the problem clearly and specifically.
2. Brainstorm all possible solutions, without judging them.
3. Consider the pros and cons of each.
4. Choose one and plan the steps.
5. Try it.
6. Review: did it help? If not, try another option.

Problem-solving therapy uses these steps and has good evidence for depression and stress.`,
      },
      {
        heading: 'Things to try',
        body: `Write worries down. Seeing them on paper helps sort practical from hypothetical.

Schedule worry time. Set aside 15 minutes a day to worry or problem-solve. Postpone worries outside that time.

Take one action. For practical problems, choose one small step today.

Refocus. For hypothetical worries, bring attention back to what is in front of you.

Accept uncertainty. Some things cannot be known in advance. The Library read on living with uncertainty may help.`,
      },
      {
        heading: 'An example',
        body: `Tom, 45, spent evenings worrying about money, his job and his health, jumping between fears. He felt exhausted but never seemed to decide anything.

He started writing worries down and sorting them. "I have not booked the boiler service" was practical, so he booked it. "What if I lose my job next year?" was hypothetical; he noted it and refocused on the evening with his family. Seeing the difference helped him act more and worry less.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `If worry is constant, hard to control, and affecting your life, you may have generalised anxiety disorder, which responds well to CBT. Talk to your GP or a therapist.`,
      },
    ],
    extraReferences: [
      'Borkovec, T. D., Ray, W. J. & Stöber, J. (1998). Worry: a cognitive phenomenon intimately linked to affective, physiological, and interpersonal behavioral processes. Cognitive Therapy and Research, 22(6), 561 to 576.',
      'Butler, G. & Hope, T. (2007). Manage Your Mind (2nd ed.). Oxford University Press.',
      'Cuijpers, P. et al. (2018). Problem-solving therapy for adult depression: an updated meta-analysis. European Psychiatry, 48, 27 to 37.',
    ],
  },
  'thinking-traps': {
    summary: 'Thinking traps are common patterns that make situations seem worse than they are. Everyone falls into them sometimes. Learning to spot them, and to find more balanced thoughts, is one of the most useful skills in cognitive behavioural therapy.',
    sections: [
      {
        heading: 'What thinking traps are',
        body: `Our minds take shortcuts to make sense of the world quickly. Sometimes these shortcuts lead to distorted conclusions, especially when we are stressed, anxious or low. Psychologists call these cognitive distortions or thinking traps.

Thinking traps are not signs of being irrational or broken. They are normal human patterns that become more frequent when we are struggling.`,
      },
      {
        heading: 'Common thinking traps',
        body: `All-or-nothing thinking: seeing things in black and white. "If it is not perfect, it is a failure."

Catastrophising: expecting the worst. "This headache must be something serious."

Mind reading: assuming you know what others think. "They think I am boring."

Fortune telling: predicting the future negatively. "I will definitely mess this up."

Overgeneralising: one event becomes a pattern. "I always get things wrong."

Mental filter: focusing only on the negative and ignoring the positive.

Discounting the positive: "That does not count; anyone could have done it."

Should statements: rigid rules. "I should be coping better."

Labelling: "I am an idiot," rather than "I made a mistake."

Personalising: blaming yourself for things outside your control.

Emotional reasoning: "I feel anxious, so something must be wrong."`,
      },
      {
        heading: 'How to catch them',
        body: `When you notice a strong feeling, pause and ask:
- What went through my mind just then?
- Is this thought a fact or an interpretation?
- Which thinking trap might this be?

Writing thoughts down helps. The "cognitive distortions" exercise in the Toolkit guides you through spotting them.`,
      },
      {
        heading: 'Finding a more balanced thought',
        body: `Once you have spotted a thinking trap, try asking:
- What is the evidence for and against this thought?
- What would I say to a friend who had this thought?
- Is there another way to see this?
- What is the most likely outcome, not the worst?
- Will this matter in a week, a month, a year?

The aim is not forced positivity, but a fairer, more balanced view.`,
      },
      {
        heading: 'An example',
        body: `Kezia, 27, gave a presentation at work. One colleague looked at their phone during it. Kezia thought, "Everyone thought it was terrible. I am useless at this." She felt anxious for the rest of the day.

Later, she wrote down the thought and spotted mind reading, overgeneralising and labelling. She looked at the evidence: several colleagues had asked questions and her manager said it went well. Her balanced thought was: "One person looked at their phone. Most people seemed engaged. It went reasonably well, and I can keep improving." She felt calmer.

This is a composite example.`,
      },
      {
        heading: 'Practice makes it easier',
        body: `At first, catching thinking traps can feel slow and effortful. With practice, many people find they start to notice them automatically, and the traps lose some of their power. Research on CBT shows this skill can reduce anxiety and depression and help prevent relapse.`,
      },
      {
        heading: 'In everyday life',
        body: `Pick one or two thinking traps you recognise in yourself. This week, try to catch them in action and name them: "There is my catastrophising again."`,
      },
      {
        heading: 'When to look for more support',
        body: `If negative thoughts are constant, very distressing, or linked to depression or anxiety, CBT with a therapist can help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Beck, A. T. (1976). Cognitive Therapy and the Emotional Disorders. International Universities Press.',
      'Burns, D. D. (1980). Feeling Good: The New Mood Therapy. William Morrow.',
      'Hofmann, S. G. et al. (2012). The efficacy of cognitive behavioral therapy: a review of meta-analyses. Cognitive Therapy and Research, 36(5), 427 to 440.',
    ],
  },
  'imposter-feelings': {
    summary: 'Imposter feelings are the sense that you are not as capable as others think, and that you will be found out. They are very common, even among highly successful people. Understanding them can help you own your achievements.',
    sections: [
      {
        heading: 'What imposter feelings are',
        body: `Imposter feelings, often called imposter syndrome, involve doubting your abilities and feeling like a fraud, despite evidence of competence. You might attribute success to luck, timing or other people's mistakes, and fear that one day everyone will discover you are not good enough.

Research suggests most people experience imposter feelings at some point, especially when starting something new.`,
      },
      {
        heading: 'Common signs',
        body: `Imposter feelings might show up as:
- Dismissing praise or achievements
- Over-preparing or working much harder than others
- Fear of being "found out"
- Comparing yourself unfavourably with colleagues
- Avoiding new challenges or promotions
- Feeling anxious before reviews or evaluations
- Believing others overestimate you`,
      },
      {
        heading: 'Who experiences them',
        body: `Imposter feelings are common among high achievers, students, people starting new roles, and people who are the first in their family to reach a certain level. They are particularly common among people from groups underrepresented in their field, such as women in science or people of colour in senior roles, where feeling like an outsider can be reinforced by real experiences of bias and exclusion.

This is important: sometimes imposter feelings are not just about individual thinking but about environments that do not make everyone feel they belong.`,
      },
      {
        heading: 'Things to try',
        body: `Name the feeling. "This is imposter feelings, not a fact about my abilities."

Collect evidence. Keep a record of achievements, positive feedback and skills. Reread it when doubt creeps in.

Talk about it. Sharing imposter feelings with trusted colleagues often reveals that others feel the same.

Reframe luck. Opportunities may involve luck, but you still did the work to use them.

Accept "good enough". You do not need to know everything to be competent.

Find mentors. People who have been where you are can offer perspective.

The "belief examination" exercise in the Toolkit can help you test imposter thoughts.`,
      },
      {
        heading: 'An example',
        body: `Amara, 31, was promoted to lead a team of engineers. She felt sure she had only been chosen because of diversity targets and that her team would soon realise she was not good enough. She worked late every night and dreaded meetings.

She mentioned her feelings to a mentor, who shared that she had felt the same for years. Amara started keeping a record of her achievements and positive feedback. She noticed her team respected her decisions. The doubts did not disappear, but she began to trust that she had earned her role.

This is a composite example.`,
      },
      {
        heading: 'Imposter feelings and perfectionism',
        body: `Imposter feelings and perfectionism often go together. If you believe you must do everything perfectly to be competent, any mistake feels like proof that you are a fraud. Letting go of perfectionism can loosen imposter feelings too. The Library read on perfectionism may help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If imposter feelings cause significant anxiety, burnout or low mood, a therapist can help. If you are facing discrimination at work, support from HR, a union or specialist organisations may also help.`,
      },
    ],
    extraReferences: [
      'Clance, P. R. & Imes, S. A. (1978). The imposter phenomenon in high achieving women: dynamics and therapeutic intervention. Psychotherapy: Theory, Research and Practice, 15(3), 241 to 247.',
      'Bravata, D. M. et al. (2020). Prevalence, predictors, and treatment of impostor syndrome: a systematic review. Journal of General Internal Medicine, 35(4), 1252 to 1275.',
      'Tulshyan, R. & Burey, J.-A. (2021). Stop telling women they have imposter syndrome. Harvard Business Review.',
    ],
  },
  'exam-and-deadline-anxiety': {
    summary: 'Some anxiety before exams or deadlines is normal and can even help you focus. But too much can make it hard to study, think clearly or perform. There are practical ways to manage it before and during the pressure.',
    sections: [
      {
        heading: 'What it feels like',
        body: `Exam and deadline anxiety can show up as racing thoughts, difficulty concentrating, trouble sleeping, stomach problems, a racing heart, irritability, or going blank in the exam. Some people procrastinate because thinking about the task feels overwhelming; others over-study and cannot stop.

A moderate level of arousal can improve performance, but very high anxiety tends to make it worse.`,
      },
      {
        heading: 'Why it happens',
        body: `Exam anxiety often comes from fear of failure, high expectations from yourself or others, past bad experiences, comparing yourself with peers, or feeling that a lot depends on the outcome. Perfectionism and low confidence can make it worse.

It can also come from practical issues: not having enough time, not understanding the material, or poor sleep.`,
      },
      {
        heading: 'Before the exam or deadline',
        body: `Plan your time. Break work into smaller tasks and schedule them. The "micro goals" exercise in the Toolkit can help.

Study actively. Testing yourself, explaining ideas aloud and practising past papers work better than rereading.

Take breaks. Short, regular breaks help concentration.

Look after basics. Sleep, food, movement and time with friends support learning and mood.

Notice thinking traps. "If I fail this, my life is over" is catastrophising. What is a more balanced view?

Ask for help early, from teachers, tutors or classmates.`,
      },
      {
        heading: 'On the day',
        body: `Prepare the night before: equipment, travel, clothes.

Eat something and drink water.

Arrive with a little time to spare, but avoid anxious conversations about revision.

Use slow breathing if you feel panicky: breathe out longer than you breathe in.

Read questions carefully. Start with one you feel confident about.

If you go blank, pause, breathe, and move to another question. Come back later.`,
      },
      {
        heading: 'An example',
        body: `Jamal, 17, felt sick for weeks before his A-level exams. He could not concentrate and kept rereading notes without taking anything in. He was convinced he would fail.

His school counsellor helped him make a revision timetable with breaks, and suggested practice papers instead of rereading. They also talked about his fear of disappointing his parents. Jamal practised slow breathing before exams. He still felt nervous, but managed his exams and did better than he expected.

This is a composite example.`,
      },
      {
        heading: 'Support and adjustments',
        body: `If you have a disability, mental health condition, learning difference or difficult circumstances, you may be entitled to exam adjustments such as extra time or a separate room. Students can ask their school, college or university about this. Extensions may be possible for work deadlines too.`,
      },
      {
        heading: 'When to look for more support',
        body: `If anxiety is severe, causing panic attacks, or stopping you from studying or attending exams, talk to a teacher, student support service, your GP or a therapist. If you feel hopeless or are thinking about ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'von der Embse, N. et al. (2018). Test anxiety effects, predictors, and correlates: a 30-year meta-analytic review. Journal of Affective Disorders, 227, 483 to 493.',
      'Dunlosky, J. et al. (2013). Improving students\' learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4 to 58.',
      'Putwain, D. W. & von der Embse, N. P. (2021). Cognitive-behavioral intervention for test anxiety in adolescent students. Anxiety, Stress and Coping, 34(1), 22 to 36.',
    ],
  },
  'switching-off-after-work': {
    summary: 'Many people find it hard to stop thinking about work once the working day ends, especially when working from home. Being able to switch off protects sleep, relationships and wellbeing, and makes you better at work too.',
    sections: [
      {
        heading: 'Why switching off matters',
        body: `Research on recovery from work shows that "psychological detachment", mentally switching off from work during time off, is linked with better mood, sleep, health and job satisfaction, and lower burnout. People who keep thinking about work in the evening tend to feel more tired the next day.

Switching off is not laziness or lack of commitment. It is how we recharge.`,
      },
      {
        heading: 'Why it can be hard',
        body: `It can be hard to switch off when:
- Work is busy, stressful or unfinished
- You work from home, so there is no clear boundary
- Emails and messages reach you on your phone
- Your job involves caring for or worrying about others
- You feel your worth depends on work
- Workplace culture expects constant availability`,
      },
      {
        heading: 'Creating an end to the day',
        body: `A shutdown routine can help signal to your brain that work is over:
- Write down what you have done and what needs doing tomorrow
- Close your laptop and work apps
- Tidy your workspace
- Say to yourself, "Work is done for today"
- Change clothes, go for a walk, or do something to mark the transition

If you work from home, a short walk can act as a "commute".`,
      },
      {
        heading: 'Things to try',
        body: `Set boundaries around availability. Turn off work notifications after hours if possible.

Do something absorbing. Exercise, hobbies, cooking and social time help detachment.

Notice work rumination. If you catch yourself replaying work, gently redirect your attention. Note any genuine worries for tomorrow.

Separate spaces. If you work from home, keep work in one area and avoid working in bed.

Talk to your manager if expectations of availability are unclear or unreasonable.

The "energy audit" exercise in the Toolkit can help you see what restores you after work.`,
      },
      {
        heading: 'An example',
        body: `Priya, 36, worked from home and found herself checking emails late into the night. She felt tired, irritable and never fully rested.

She created a shutdown routine: at 6pm, she wrote her to-do list for the next day, closed her laptop and put it in a drawer, then went for a 15-minute walk. She turned off email notifications on her phone. At first, she felt anxious about missing things, but nothing urgent happened. Her evenings started to feel like her own again.

This is a composite example.`,
      },
      {
        heading: 'When work follows you',
        body: `Some jobs, such as healthcare, emergency services, social work and teaching, involve emotional or traumatic experiences that are hard to leave behind. Supervision, debriefing with colleagues, and personal support can help. If work experiences keep coming back as intrusive memories or nightmares, it may be worth seeking help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you cannot switch off at all, or work stress is affecting your sleep, mood or health, talk to your GP, occupational health or a therapist.`,
      },
    ],
    extraReferences: [
      'Sonnentag, S. & Fritz, C. (2015). Recovery from job stress: the stressor-detachment model as an integrative framework. Journal of Organizational Behavior, 36(S1), S72 to S103.',
      'Wendsche, J. & Lohmann-Haislah, A. (2017). A meta-analysis on antecedents and outcomes of detachment from work. Frontiers in Psychology, 7, 2072.',
      'Newport, C. (2016). Deep Work. Grand Central Publishing.',
    ],
  },
  'work-stress': {
    summary: 'Work stress is very common. Some pressure can be motivating, but when demands outweigh resources for too long, stress can affect your health, mood and relationships. Understanding what drives it helps you find what you can change.',
    sections: [
      {
        heading: 'What causes work stress',
        body: `Research has identified common causes of work stress:
- High demands: heavy workload, tight deadlines, long hours
- Low control: little say over how or when you work
- Lack of support from managers or colleagues
- Poor relationships, conflict or bullying
- Unclear roles or expectations
- Change that is poorly managed
- Feeling undervalued or unfairly treated
- Job insecurity

The combination of high demands and low control is particularly linked with stress and health problems.`,
      },
      {
        heading: 'Signs of work stress',
        body: `Work stress can show up as:
- Feeling overwhelmed, anxious or irritable
- Difficulty concentrating or making decisions
- Trouble sleeping
- Headaches, muscle tension or stomach problems
- Drinking more or eating differently
- Withdrawing from colleagues or loved ones
- Dreading work or feeling numb about it

If stress goes on for a long time, it can lead to burnout, anxiety or depression.`,
      },
      {
        heading: 'What you can change',
        body: `Some causes of work stress are outside your control, but there is often something you can influence:
- Talk to your manager about workload, priorities or support
- Ask for clarity on expectations
- Set boundaries on working hours
- Take regular breaks and use your annual leave
- Build supportive relationships with colleagues
- Learn skills that help, such as prioritising or saying no

The "energy audit" exercise in the Toolkit can help you identify what drains and restores you.`,
      },
      {
        heading: 'Looking after yourself',
        body: `Alongside changes at work:
- Keep regular sleep, food and movement
- Make time for things you enjoy outside work
- Talk to people you trust
- Notice unhelpful thinking, such as catastrophising about mistakes
- Use relaxation or mindfulness practices`,
      },
      {
        heading: 'An example',
        body: `Gareth, 44, was a manager in a company going through restructuring. He was working long hours, covering for vacant posts, and feeling constantly on edge. He was snapping at his family and sleeping badly.

He spoke to his own manager about his workload, and they agreed to pause one project. He started taking a proper lunch break and walking. He also used the employee assistance programme for a few counselling sessions. The restructuring was still stressful, but he felt more able to cope.

This is a composite example.`,
      },
      {
        heading: 'Your rights at work',
        body: `In many countries, employers have a legal duty to assess and manage work-related stress, and to make reasonable adjustments for employees with mental health conditions. Bullying and harassment are not acceptable. If you are struggling, HR, occupational health, a union or an employment advice service can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If work stress is affecting your health or mood, talk to your GP, occupational health or a therapist. If you feel hopeless or are thinking about ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Karasek, R. A. (1979). Job demands, job decision latitude, and mental strain. Administrative Science Quarterly, 24(2), 285 to 308.',
      'Health and Safety Executive (2019). Tackling work-related stress using the Management Standards approach.',
      'Kivimäki, M. et al. (2012). Job strain as a risk factor for coronary heart disease: a collaborative meta-analysis of individual participant data. The Lancet, 380(9852), 1491 to 1497.',
    ],
  },
  'financial-stress': {
    summary: 'Money worries are one of the most common sources of stress. Financial difficulties and mental health often affect each other. Practical steps, free advice and self-compassion can help you feel more in control.',
    sections: [
      {
        heading: 'How money and mental health connect',
        body: `Financial stress and mental health are closely linked. Debt, low income, job loss or rising costs can lead to anxiety, depression, poor sleep and relationship strain. In turn, mental health difficulties can make it harder to manage money, work, or deal with paperwork.

Research shows that people in problem debt are much more likely to experience mental health problems. This is not a personal failing; it is a common human response to a very stressful situation.`,
      },
      {
        heading: 'Signs of financial stress',
        body: `You might notice:
- Constant worry about money
- Avoiding opening bills or checking your bank balance
- Difficulty sleeping
- Arguments about money
- Feeling ashamed or hiding money problems
- Cutting back on food, heating or medication
- Feeling hopeless about the future`,
      },
      {
        heading: 'Practical steps',
        body: `Face it gently. Opening bills and looking at your situation can feel frightening, but it is the first step. Do it in small chunks, perhaps with someone you trust.

Get free advice. Free, confidential debt and money advice services can help you understand your options, negotiate with creditors, and check what support you are entitled to. Avoid companies that charge fees for debt help.

Prioritise. Essential bills, such as housing, energy and council tax, usually come first.

Make a simple budget. List income and outgoings to see where you stand.

Check benefits and support. Many people miss out on help they are entitled to.

Talk to creditors. Many have hardship processes, especially if you tell them about mental health difficulties.`,
      },
      {
        heading: 'Looking after your wellbeing',
        body: `Money worries can take over your thoughts. It can help to:
- Set aside a specific time to deal with money, so it does not fill every moment
- Talk to someone you trust
- Notice and challenge shame
- Look after sleep, food and movement as best you can
- Find free or low-cost activities that bring you joy`,
      },
      {
        heading: 'An example',
        body: `Marcus, 38, lost his job and fell behind on his credit card and rent. He stopped opening letters and felt sick every time his phone rang. He told no one, not even his partner.

Eventually, he called a free debt advice charity. The adviser helped him make a budget, contacted his creditors, and found benefits he was entitled to. He told his partner, who was supportive. The debt took time to resolve, but he felt a huge weight lift once he had help.

This is a composite example.`,
      },
      {
        heading: 'Gambling and spending',
        body: `Sometimes financial difficulties are linked to gambling or compulsive spending. If you feel unable to control gambling or spending, specialist support is available, and you can ask banks to block gambling transactions. The Library read on gambling may help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If money worries are affecting your mental health, talk to your GP and a free debt advice service. If you feel hopeless or are thinking about ending your life, please use Get help now. You are not alone, and help is available.`,
      },
    ],
    extraReferences: [
      'Richardson, T., Elliott, P. & Roberts, R. (2013). The relationship between personal unsecured debt and mental and physical health: a systematic review and meta-analysis. Clinical Psychology Review, 33(8), 1148 to 1162.',
      'Money and Mental Health Policy Institute (2019). The facts: money and mental health.',
      'Mani, A. et al. (2013). Poverty impedes cognitive function. Science, 341(6149), 976 to 980.',
    ],
  },
  'living-with-uncertainty': {
    summary: 'Life is full of uncertainty: about health, relationships, work and the future. Trying to eliminate uncertainty often increases anxiety. Learning to tolerate not knowing can bring more calm and freedom.',
    sections: [
      {
        heading: 'Why uncertainty is hard',
        body: `Humans like to feel safe and in control, and uncertainty can feel threatening. Some people find uncertainty especially difficult. Psychologists call this "intolerance of uncertainty": a tendency to find not knowing very distressing, and to believe uncertainty is bad and must be avoided.

Intolerance of uncertainty is strongly linked with worry, generalised anxiety, OCD and health anxiety.`,
      },
      {
        heading: 'How we try to get rid of uncertainty',
        body: `Common ways people try to reduce uncertainty include:
- Worrying, to prepare for every possibility
- Seeking reassurance from others
- Checking repeatedly
- Researching endlessly online
- Avoiding new situations
- Over-planning
- Procrastinating on decisions

These can bring short-term relief, but they usually keep anxiety going, because they teach the brain that uncertainty is dangerous and must be fixed.`,
      },
      {
        heading: 'Building tolerance',
        body: `Research suggests that gradually practising tolerating uncertainty, rather than trying to eliminate it, reduces worry and anxiety over time. This involves noticing the urge to seek certainty, and choosing to sit with not knowing.

Small experiments can help:
- Trying a new restaurant without reading reviews
- Sending an email without rereading it many times
- Making a small decision quickly
- Delaying reassurance seeking

Notice what happens. Usually, the outcome is fine, and the discomfort fades.`,
      },
      {
        heading: 'Things to try',
        body: `Notice certainty-seeking. When do you check, research or seek reassurance?

Name the uncertainty. "I do not know how this will turn out, and that is uncomfortable."

Use the worry tree. Separate what you can act on from what you cannot. The "worry tree" exercise in the Toolkit can help.

Focus on the present. What can you do right now?

Remember past uncertainty. You have coped with not knowing before.

Accept "maybe". Many things in life are "maybe". Practising saying "Maybe, maybe not" can help.`,
      },
      {
        heading: 'An example',
        body: `Elena, 41, was waiting for test results after a medical scan. She spent hours each day searching symptoms online, calling her GP surgery, and asking her husband for reassurance. Each time, she felt better briefly, then worse.

Her therapist suggested noticing the urge to search, naming it, and choosing an activity instead. Elena found this very hard at first, but over a few days, the urges lessened. When the results came, she realised she had coped with the waiting better than she expected.

This is a composite example.`,
      },
      {
        heading: 'Uncertainty in big life events',
        body: `Major life events, such as illness, job loss, relationship changes, or world events, can bring intense uncertainty. During these times, it helps to focus on what is within your control, keep some routine, stay connected with others, and limit news or research to set times.`,
      },
      {
        heading: 'When to look for more support',
        body: `If uncertainty causes constant worry, reassurance seeking or checking that affects your life, CBT can help. Talk to your GP or a therapist.`,
      },
    ],
    extraReferences: [
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.',
      'Carleton, R. N. (2016). Into the unknown: a review and synthesis of contemporary models involving uncertainty. Journal of Anxiety Disorders, 39, 30 to 43.',
      'Robichaud, M., Koerner, N. & Dugas, M. J. (2019). Cognitive Behavioral Treatment for Generalized Anxiety Disorder (2nd ed.). Routledge.',
    ],
  },
  'defusion-values': {
    summary: 'Acceptance and Commitment Therapy (ACT) helps people stop struggling with difficult thoughts and feelings, and focus instead on living by their values. Two key skills are defusion, stepping back from thoughts, and clarifying what matters to you.',
    sections: [
      {
        heading: 'What ACT is',
        body: `Acceptance and Commitment Therapy is a type of behavioural therapy that aims to build psychological flexibility: the ability to be present with difficult thoughts and feelings, without being controlled by them, while doing what matters.

Rather than trying to change or get rid of difficult thoughts, ACT helps people relate to them differently. Research shows ACT can help with anxiety, depression, chronic pain, stress and many other difficulties.`,
      },
      {
        heading: 'Cognitive fusion',
        body: `In ACT, "fusion" means being caught up in thoughts, treating them as facts or commands. When we are fused with a thought like "I am a failure", it feels true and can drive our behaviour, such as avoiding challenges.

Defusion means stepping back and seeing thoughts as thoughts: words and pictures in the mind, not necessarily truths.`,
      },
      {
        heading: 'Defusion techniques',
        body: `Try these:
- Add "I am having the thought that..." before a difficult thought. "I am having the thought that I am a failure."
- Thank your mind. "Thanks, mind, for that thought."
- Name the story. "Here is the 'not good enough' story again."
- Leaves on a stream. Imagine placing each thought on a leaf and watching it float away.
- Say the thought in a silly voice, or sing it.

The aim is not to make thoughts disappear, but to give them less power. The "leaves on a stream" exercise in the Toolkit guides you through this.`,
      },
      {
        heading: 'Values',
        body: `Values in ACT are the qualities you want to bring to your life, such as kindness, courage, honesty, creativity or connection. They are not goals to tick off, but directions to move in.

Clarifying values helps you choose actions that feel meaningful, even when difficult thoughts and feelings are present. For example, if you value connection, you might call a friend even when anxiety says not to.`,
      },
      {
        heading: 'Things to try',
        body: `Notice fusion. When a thought feels very compelling, try one of the defusion techniques.

Clarify values. Ask: "What do I want my life to be about? What kind of person do I want to be?" The "values compass" exercise in the Toolkit can help.

Take a small values-based action each day, even with discomfort present.

Make room for feelings. Instead of fighting anxiety or sadness, notice it, breathe, and allow it to be there while you act.`,
      },
      {
        heading: 'An example',
        body: `Josh, 35, wanted to join a running club but kept thinking, "I will be the slowest. Everyone will laugh at me." The thoughts felt so real that he never went.

In ACT, he practised saying, "I am having the thought that everyone will laugh at me." The thought felt a little less powerful. He clarified that he valued health and connection. He went to the club, with anxiety present. He was not the slowest, and people were friendly. Even if he had been, he realised, he could still go.

This is a composite example.`,
      },
      {
        heading: 'Acceptance is not giving up',
        body: `Acceptance in ACT does not mean liking or wanting difficult experiences, or giving up on change. It means stopping the struggle with what cannot be changed right now, so your energy can go into what matters.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you would like to try ACT, look for a therapist trained in it. Self-help books and programmes are also available.`,
      },
    ],
    extraReferences: [
      'Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.',
      'A-Tjak, J. G. L. et al. (2015). A meta-analysis of the efficacy of acceptance and commitment therapy for clinically relevant mental and physical health problems. Psychotherapy and Psychosomatics, 84(1), 30 to 36.',
      'Harris, R. (2019). ACT Made Simple (2nd ed.). New Harbinger.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_5: Record<string, { heading: string; body: string }[]> = {
  'worry-vs-problem-solving': [
    {
      heading: 'Why worry feels useful',
      body: `People often hold beliefs about worry, such as "Worrying shows I care", "Worrying helps me prepare", or "If I stop worrying, something bad will happen." These beliefs keep worry going. Noticing them, and testing whether worry actually helps, can loosen its hold. Many people find that problem-solving and acceptance prepare them far better than worry ever did.`,
    },
  ],
  'imposter-feelings': [
    {
      heading: 'Imposter feelings in new roles',
      body: `Imposter feelings are especially common when starting a new job, course or responsibility. Feeling unsure is a normal part of learning, not evidence that you do not belong. Most people take months to feel confident in a new role. Giving yourself time, and asking questions, is part of growing into it.`,
    },
  ],
  'exam-and-deadline-anxiety': [
    {
      heading: 'After the exam',
      body: `Try not to go over every answer with friends afterwards, as this often increases anxiety. Do something relaxing, and remember that one exam does not define your future. If results do not go as hoped, there are usually other routes, resits or options. Talking to a teacher or careers adviser can help.`,
    },
  ],
  'switching-off-after-work': [
    {
      heading: 'Holidays and weekends',
      body: `Proper breaks, such as weekends and holidays without checking work, help recovery. Research suggests the benefits of a holiday fade quickly if work stress resumes, so daily recovery matters too. If you struggle to switch off even on holiday, it may be a sign that work demands or your relationship with work need attention.`,
    },
  ],
  'work-stress': [
    {
      heading: 'Talking to your manager',
      body: `Talking to your manager about stress can feel daunting. It can help to prepare: describe the situation, how it is affecting you, and what would help. For example: "I am finding the current workload hard to manage, and it is affecting my sleep. Could we look at priorities together?" Many managers would rather know early than find out when someone is off sick.`,
    },
  ],
  'financial-stress': [
    {
      heading: 'Talking about money',
      body: `Money is often a taboo subject, which can make people feel alone. Talking to a partner, friend or family member about money worries can reduce shame and open up practical help. If money is causing conflict in a relationship, it can help to sit down together, look at the numbers, and make a shared plan.`,
    },
  ],
  'living-with-uncertainty': [
    {
      heading: 'Uncertainty and decisions',
      body: `When decisions feel hard, people often wait for certainty that never comes. It can help to accept that most decisions involve some uncertainty, gather reasonable information, set a deadline, and then choose. You can adjust later if needed. Learning to act without perfect certainty is a skill that grows with practice.`,
    },
  ],
  'defusion-values': [
    {
      heading: 'Values and goals',
      body: `Goals can be achieved and ticked off; values guide you continuously. For example, "running a marathon" is a goal; "taking care of my health" is a value. Goals are useful, but connecting them to values gives them meaning, and values remain even when goals change or are not met.`,
    },
  ],
  rumination: [
    {
      heading: 'Rumination after social situations',
      body: `Many people ruminate after social events, replaying conversations and worrying about how they came across. This is especially common in social anxiety. Reminding yourself that others are usually focused on themselves, and that most small social slips go unnoticed, can help. If this is a big problem for you, the Library read on social anxiety may help.`,
    },
  ],
  'thinking-traps': [
    {
      heading: 'Thinking traps and emotions',
      body: `Thinking traps often come with strong emotions: catastrophising with anxiety, labelling with shame, personalising with guilt, should statements with frustration. Noticing the emotion can be a clue to look for the thought behind it. Changing the thought does not always change the feeling straight away, but over time it often softens it.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_5)) {
  const rewrite = REMAINING_REWRITES_5[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
