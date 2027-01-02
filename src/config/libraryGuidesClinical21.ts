import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Remaining short reads, part 3: relationships. Each keeps its guide id,
 * title and "Try it" link; only the summary and sections are replaced.
 */
export const REMAINING_REWRITES_3: Record<string, GuideRewrite> = {
  'asking-for-what-you-need': {
    summary: 'Many people find it hard to say what they need, at home, at work or with friends. They hope others will notice, then feel hurt when they do not. Asking clearly and kindly gives people a real chance to help.',
    sections: [
      {
        heading: 'Why asking is hard',
        body: `People struggle to ask for what they need because they fear seeming demanding, needy or selfish; worry about rejection; believe others should just know; or grew up in homes where their needs were ignored or criticised. Some people are so used to focusing on others that they are not sure what they need.

Not asking often leads to disappointment, resentment and feeling unseen.`,
      },
      {
        heading: 'Other people are not mind readers',
        body: `It is common to expect people who care about us to know what we need without being told. But even people who love us cannot read our minds. Hints, sighs and hoping are easy to miss. Saying what you need clearly is not demanding; it is giving people useful information.`,
      },
      {
        heading: 'Knowing what you need',
        body: `Before you can ask, it helps to know what you need. When you feel upset, frustrated or let down, ask yourself:
- What am I feeling?
- What do I wish would happen?
- What would help right now?

Needs might include rest, help with a task, reassurance, space, affection, being listened to, or respect.`,
      },
      {
        heading: 'How to ask',
        body: `A simple structure can help:
1. Describe the situation briefly, without blame.
2. Say how you feel.
3. Say what you need, specifically.
4. Invite a response.

For example: "I have had a really long week and I am feeling worn out. Could you cook dinner tonight? Would that work for you?"

The "communication templates" exercise in the Toolkit has more examples.`,
      },
      {
        heading: 'Things to try',
        body: `Start small. Practise asking for small things, like help carrying something or a few minutes to talk.

Be specific. "Could you call me on Sunday?" works better than "I wish you would call more."

Use "I" statements. "I feel" rather than "You always".

Choose a good time. Avoid asking when either of you is rushed or upset.

Accept that the answer might be no. Asking does not guarantee a yes, but it opens the conversation.

Notice what happens. Often, people are glad to know what helps.`,
      },
      {
        heading: 'An example',
        body: `Ade, 31, felt overlooked at work. He was doing extra tasks but never mentioned it, hoping his manager would notice. When a colleague was promoted, he felt bitter.

He decided to ask for a meeting. He described what he had been working on, said he would like to develop towards a promotion, and asked what he would need to do. His manager was surprised and grateful to know. They agreed a development plan. Ade realised that waiting to be noticed had kept him stuck.

This is a composite example.`,
      },
      {
        heading: 'Asking at work',
        body: `At work, asking for what you need might include clearer instructions, more support, flexible hours, reasonable adjustments, or recognition. Framing requests around how they help you do your job well can make them easier to say and hear.`,
      },
      {
        heading: 'If asking feels unsafe',
        body: `In some relationships, asking for what you need leads to anger, punishment or ridicule. If expressing needs feels frightening, this may be a sign of an unhealthy or abusive relationship. Specialist support services can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it very hard to know or express your needs, a therapist can help you explore why and build confidence. Assertiveness training can also help.`,
      },
    ],
    extraReferences: [
      'Rosenberg, M. B. (2015). Nonviolent Communication: A Language of Life (3rd ed.). PuddleDancer Press.',
      'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1), e12216.',
      'Bohns, V. K. & Flynn, F. J. (2010). "Why didn\'t you just ask?" Underestimating the discomfort of help-seeking. Journal of Experimental Social Psychology, 46(2), 402 to 409.',
    ],
  },
  'friendship-drift': {
    summary: 'Friendships change over time. Some drift apart slowly; others end suddenly. Losing a friendship can hurt as much as a romantic breakup. Understanding why it happens helps you grieve, reconnect, or make room for new friendships.',
    sections: [
      {
        heading: 'Why friendships drift',
        body: `Friendships often change when lives change: moving away, new jobs, relationships, having children, different interests, or different stages of life. Sometimes there is no single reason; contact just becomes less frequent until the friendship fades.

Research suggests that maintaining friendships takes time and effort, and that friendships without regular contact tend to weaken. This is a normal part of life, not necessarily a sign that anyone did something wrong.`,
      },
      {
        heading: 'When friendships end',
        body: `Some friendships end more painfully: after an argument, a betrayal, a slow realisation that the friendship is one-sided, or being ghosted. Friendship breakups can bring grief, confusion, anger and self-doubt, but they are often not taken as seriously as romantic breakups.

It is okay to grieve the loss of a friend.`,
      },
      {
        heading: 'Is it worth reconnecting?',
        body: `If a friendship has drifted and you miss it, reaching out can be worthwhile. Research suggests people underestimate how much others appreciate being contacted, especially by old friends. A short message like "I was thinking of you, how are you?" can reopen the door.

If a friendship ended because it was hurtful, controlling or draining, it may be healthier to let it go.`,
      },
      {
        heading: 'Things to try',
        body: `Reach out. Send a simple message to someone you miss. The "reach out" exercise in the Toolkit can help.

Be patient. Reconnecting may take a few attempts.

Accept change. A friendship may look different now, such as less frequent contact, but still be valuable.

Talk honestly. If something went wrong, you might say, "I have missed our friendship. Can we talk about what happened?"

Grieve if needed. If a friendship has ended, let yourself feel sad. Writing about what it meant to you can help.

Make room for new friends. Join groups, classes or communities based on your interests.`,
      },
      {
        heading: 'Making friends as an adult',
        body: `Making new friends as an adult can feel hard, especially after moving or life changes. Research suggests it takes many hours of time together to build a close friendship. Regular shared activities, such as a weekly class, sports team or volunteering, make this easier. It can feel awkward at first, but many people are looking for connection too.`,
      },
      {
        heading: 'An example',
        body: `Rosa, 37, realised she had not spoken to her closest university friend in two years. They had drifted after Rosa had children and her friend moved abroad. Rosa felt sad and assumed her friend had moved on.

She sent a short message saying she missed her. Her friend replied within an hour, saying she had been thinking the same. They arranged a video call, and though their lives were different, the friendship felt warm. They now speak every few weeks.

This is a composite example.`,
      },
      {
        heading: 'One-sided friendships',
        body: `Sometimes a friendship feels one-sided: you always initiate, listen or help, and the other person rarely reciprocates. It can help to talk about it, or to step back and see whether the other person reaches out. Friendships that consistently leave you feeling drained may not be meeting your needs.`,
      },
      {
        heading: 'When to look for more support',
        body: `If losing friendships is leaving you lonely, low or isolated, or if you find it very hard to make or keep friends, a therapist can help. The Library read on loneliness may also help.`,
      },
    ],
    extraReferences: [
      'Hall, J. A. (2019). How many hours does it take to make a friend? Journal of Social and Personal Relationships, 36(4), 1278 to 1296.',
      'Liu, P. J. et al. (2023). The surprise of reaching out: appreciated more than we think. Journal of Personality and Social Psychology, 124(4), 754 to 771.',
      'Holt-Lunstad, J., Smith, T. B. & Layton, J. B. (2010). Social relationships and mortality risk: a meta-analytic review. PLOS Medicine, 7(7), e1000316.',
    ],
  },
  'family-tension': {
    summary: 'Family relationships can bring great love and great strain. Tension might come from old patterns, different values, money, caring or big life events. You cannot control your family, but you can change how you respond and protect your wellbeing.',
    sections: [
      {
        heading: 'Why family tension is so common',
        body: `Families share long histories, strong emotions and often unspoken expectations. Old roles, such as the responsible one, the peacemaker or the black sheep, can resurface whenever families get together. Differences in values, politics, religion, lifestyle or parenting can cause friction.

Big life events, such as weddings, births, illness, caring for parents, inheritance or holidays, often bring tensions to the surface.`,
      },
      {
        heading: 'How it can affect you',
        body: `Family tension can lead to stress, anxiety, guilt, anger, sadness and dread before family events. You might feel like a child again around your parents, or slip into old patterns you thought you had left behind. Ongoing conflict can affect sleep, mood and other relationships.`,
      },
      {
        heading: 'What you can and cannot change',
        body: `You cannot change how other family members think or behave. You can change how you respond, what you share, how much time you spend together, and what boundaries you set.

Accepting that some family members may never change can be painful, but it can also free you from repeated disappointment.`,
      },
      {
        heading: 'Things to try',
        body: `Plan ahead. Before family events, think about likely tensions and how you will handle them.

Set boundaries. Decide what topics you will not discuss, how long you will stay, or what behaviour you will not accept. The "boundary builder" exercise in the Toolkit can help.

Use calm, clear language. "I am not going to discuss that today."

Take breaks. Step outside, go for a walk, or leave early if needed.

Choose your battles. Not every disagreement needs to be resolved.

Look for allies. A supportive family member or partner can help.

Look after yourself afterwards. Plan something restorative.`,
      },
      {
        heading: 'Talking about difficult things',
        body: `If you want to address a long-standing issue, choose a calm time, speak about your own feelings and needs, and listen to their perspective. Family mediation or therapy can help when conversations feel too hard alone.`,
      },
      {
        heading: 'An example',
        body: `Tunde, 38, dreaded family gatherings because his father always criticised his career choices. He would come home angry and upset.

Before the next visit, he decided on a boundary: if his father criticised his work, he would say calmly, "I am happy with my choices, and I do not want to discuss it today," and change the subject. He also planned to leave after three hours. The visit was still tense at times, but he felt more in control and less drained afterwards.

This is a composite example.`,
      },
      {
        heading: 'When family relationships are harmful',
        body: `Some family relationships involve abuse, control, or repeated harm. In these cases, limiting or ending contact may be necessary for your safety and wellbeing. This can be a painful decision, often met with judgement from others. Support from a therapist or specialist service can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If family tension is causing significant distress, a therapist or family therapist can help. If you are experiencing abuse or feel unsafe, please contact a specialist support service, and call emergency services if you are in danger.`,
      },
    ],
    extraReferences: [
      'Bowen, M. (1978). Family Therapy in Clinical Practice. Jason Aronson.',
      'Fingerman, K. L. et al. (2004). Ambivalent relationship qualities between adults and their parents. Journal of Marriage and Family, 66(3), 792 to 808.',
      'Scharp, K. M. & Dorrance Hall, E. (2017). Family marginalization, alienation, and estrangement. Annals of the International Communication Association, 41(1), 28 to 45.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_3: Record<string, { heading: string; body: string }[]> = {
  'asking-for-what-you-need': [
    {
      heading: 'When the answer is no',
      body: `Sometimes, even when you ask clearly, the answer will be no. This can feel like rejection, but it is usually about the other person's limits, not your worth. A no can open a conversation: "Is there another way that could work?" Over time, relationships where both people can ask and say no freely tend to feel safer and closer.`,
    },
  ],
  'friendship-drift': [
    {
      heading: 'Friendships through life stages',
      body: `Friendships often shift at predictable points: leaving school or university, starting work, moving in with a partner, becoming a parent, or retiring. People at different stages may have less in common for a while. Many friendships survive these gaps and grow close again later, especially if both people keep a little contact going.`,
    },
  ],
  'family-tension': [
    {
      heading: 'Old roles and adult relationships',
      body: `Families often fall back into old patterns, with adult children treated as if they were still young, or siblings slipping into childhood rivalries. Noticing these roles can help you choose how to respond. You might calmly behave as the adult you are now, even when others expect the old version of you. Over time, this can shift how the family relates to you.`,
    },
    {
      heading: 'Holidays and gatherings',
      body: `Family gatherings often bring tension to the surface, because of expectations, alcohol, tiredness and close quarters. Keeping visits shorter, having your own transport or somewhere to stay, planning activities, and having a trusted person to text can all help you get through them more calmly.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_3)) {
  const rewrite = REMAINING_REWRITES_3[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
