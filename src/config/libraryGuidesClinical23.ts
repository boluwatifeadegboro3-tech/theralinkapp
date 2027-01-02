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
