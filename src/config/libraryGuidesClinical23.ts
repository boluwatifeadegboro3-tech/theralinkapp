import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Remaining short reads, part 5: thinking, work and money, and acceptance.
 * Each keeps its guide id, title and "Try it" link; only the summary and
 * sections are replaced.
 */
export const REMAINING_REWRITES_5: Record<string, GuideRewrite> = {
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
  'defusion-values': [
    {
      heading: 'Values and goals',
      body: `Goals can be achieved and ticked off; values guide you continuously. For example, "running a marathon" is a goal; "taking care of my health" is a value. Goals are useful, but connecting them to values gives them meaning, and values remain even when goals change or are not met.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_5)) {
  const rewrite = REMAINING_REWRITES_5[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
