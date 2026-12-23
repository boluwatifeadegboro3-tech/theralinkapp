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
  'trust-after-being-let-down': {
    summary: 'Being let down by someone you trusted can make it hard to trust again, in that relationship or in others. Rebuilding trust takes time, honesty and evidence. It is possible, and it starts with understanding what happened.',
    sections: [
      {
        heading: 'How being let down affects us',
        body: `When someone breaks our trust, through lying, betrayal, broken promises, abandonment or hurtful behaviour, it can shake our sense of safety. You might feel hurt, angry, foolish, anxious or numb. You may question your judgement, replay what happened, or feel wary of others.

Experiences of being let down, especially in childhood or repeatedly, can lead people to expect others to hurt them, making close relationships feel risky.`,
      },
      {
        heading: 'Protecting yourself',
        body: `After being hurt, it is natural to protect yourself: pulling away, testing people, keeping your guard up, or expecting the worst. These responses are understandable. But over time, they can make it hard to let people in, even those who are trustworthy.

The aim is not to trust everyone blindly, but to trust wisely: giving trust gradually, based on evidence.`,
      },
      {
        heading: 'Rebuilding trust in a relationship',
        body: `If you want to rebuild trust with the person who let you down, it usually requires:
- Them acknowledging what happened and its impact, without excuses
- Genuine remorse and a commitment to change
- Consistent, trustworthy behaviour over time
- Openness and honesty
- Patience from both people

Trust is rebuilt through actions, not just words. It often takes longer than either person expects.`,
      },
      {
        heading: 'Trusting others again',
        body: `If being let down has made you wary of everyone, it can help to:
- Notice when you assume people will hurt you, and ask whether there is evidence
- Give trust in small steps and see how people respond
- Pay attention to consistency: do their actions match their words?
- Remember that one person's behaviour does not predict everyone's

The "rejection reframe" exercise in the Toolkit can help you test assumptions about others.`,
      },
      {
        heading: 'Things to try',
        body: `Name what happened. Writing about the experience and how it affected you can help you make sense of it.

Feel your feelings. Hurt, anger and grief are natural.

Set boundaries. You can decide what you need to feel safe.

Look after yourself. Spend time with people you do trust.

Be patient. Trust, in others and in your own judgement, rebuilds gradually.`,
      },
      {
        heading: 'An example',
        body: `Imran, 33, discovered his business partner had been hiding financial problems from him. He felt betrayed and foolish. Afterwards, he found it hard to trust anyone at work, double-checking everything and keeping colleagues at a distance.

With a therapist, he explored how the betrayal had affected him and how it connected to earlier experiences of being let down. He began giving trust in small steps, noticing which people were consistent. Slowly, he rebuilt working relationships and regained confidence in his judgement.

This is a composite example.`,
      },
      {
        heading: 'Trusting your own judgement',
        body: `After being let down, people often stop trusting themselves: "How did I not see it?" Remember that people who deceive others often hide things well. Being trusting is not a flaw. You can learn from the experience without concluding that your judgement is worthless.`,
      },
      {
        heading: 'When to look for more support',
        body: `If difficulty trusting is affecting your relationships or wellbeing, or is linked to trauma or betrayal, a therapist can help. Couples therapy can help partners rebuild trust after infidelity or betrayal.`,
      },
    ],
    extraReferences: [
      'Rempel, J. K., Holmes, J. G. & Zanna, M. P. (1985). Trust in close relationships. Journal of Personality and Social Psychology, 49(1), 95 to 112.',
      'Gottman, J. M. (2011). The Science of Trust. W. W. Norton.',
      'Freyd, J. J. (1996). Betrayal Trauma: The Logic of Forgetting Childhood Abuse. Harvard University Press.',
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
  'feeling-disconnected': {
    summary: 'Sometimes you can feel distant from someone you love, a partner, friend or family member, even when you are together. Disconnection is common and often reversible. Small, regular moments of attention can help rebuild closeness.',
    sections: [
      {
        heading: 'What disconnection feels like',
        body: `Feeling disconnected might mean talking only about practical things, feeling lonely in the relationship, not sharing your inner life, spending less time together, or feeling like you are living parallel lives. You might feel sad, frustrated or numb.

Disconnection often creeps in gradually, through busy schedules, stress, children, screens, unresolved conflict or life changes.`,
      },
      {
        heading: 'Why it happens',
        body: `Relationships need attention to stay close. When life gets busy or stressful, connection is often the first thing to go. Unresolved hurts can also create distance, as people protect themselves by pulling back.

Attachment styles can play a part. Some people cope with stress by seeking closeness; others by withdrawing. When partners have different styles, disconnection can grow. The "attachment styles" exercise in the Toolkit can help you understand your patterns.`,
      },
      {
        heading: 'Bids for connection',
        body: `Relationship researcher John Gottman describes "bids for connection": small attempts to get attention, interest or affection, such as sharing a thought, making a joke, or asking a question. How we respond to bids, by turning towards, away or against them, shapes closeness over time.

Couples who turn towards each other's bids more often tend to have stronger relationships.`,
      },
      {
        heading: 'Things to try',
        body: `Notice bids. Pay attention to small attempts to connect, and respond with interest.

Make time. Schedule regular time together without screens or distractions, even if short.

Ask open questions. "What was the best part of your day?" invites more than "How was your day?"

Share something of yourself. Talk about feelings, hopes and worries, not just logistics.

Show appreciation. Notice and thank the other person for small things.

Touch. Physical affection, such as a hug or holding hands, can help rebuild closeness.

Address hurts. If something is creating distance, talk about it gently.`,
      },
      {
        heading: 'An example',
        body: `Mia and Jon had been together for ten years and had two young children. They realised they mostly talked about schedules and chores, and felt more like flatmates than partners.

They agreed to spend 20 minutes each evening, after the children were in bed, talking without phones. At first, it felt awkward. Over a few weeks, they started sharing more about their days and feelings. They also planned a monthly evening out. The closeness did not return overnight, but it grew steadily.

This is a composite example.`,
      },
      {
        heading: 'Disconnection with friends and family',
        body: `Disconnection can happen in friendships and family relationships too. Reaching out, making time, and sharing more openly can help. Sometimes, distance reflects real changes in the relationship, and it may help to accept that it looks different now.`,
      },
      {
        heading: 'When disconnection is a sign of something more',
        body: `Sometimes disconnection reflects depression, which can make people withdraw and feel numb, or deeper relationship problems. If closeness does not return with effort, or if you feel disconnected from everyone, it may be worth seeking support.`,
      },
      {
        heading: 'When to look for more support',
        body: `If disconnection persists, or is linked to conflict, infidelity or depression, couples therapy or individual therapy can help.`,
      },
    ],
    extraReferences: [
      'Gottman, J. M. & Silver, N. (2015). The Seven Principles for Making Marriage Work (revised ed.). Harmony.',
      'Johnson, S. M. (2008). Hold Me Tight. Little, Brown.',
      'Algoe, S. B. (2012). Find, remind, and bind: the functions of gratitude in everyday relationships. Social and Personality Psychology Compass, 6(6), 455 to 469.',
    ],
  },
  'conflict-without-damage': {
    summary: 'Conflict is a normal part of any close relationship. What matters is how you argue. Learning to disagree without attacking, and to repair afterwards, can make relationships stronger rather than weaker.',
    sections: [
      {
        heading: 'Conflict is normal',
        body: `All close relationships involve disagreements. Research on couples suggests that most conflicts are about ongoing differences in personality, needs or values, and many are never fully resolved. Healthy relationships are not those without conflict, but those where people can disagree respectfully and repair afterwards.`,
      },
      {
        heading: 'Patterns that cause damage',
        body: `John Gottman's research identified four patterns that predict relationship breakdown, which he called the "four horsemen":
- Criticism: attacking the person rather than the behaviour ("You are so selfish")
- Contempt: mockery, sarcasm, eye-rolling, treating the other as inferior
- Defensiveness: making excuses, counter-attacking, not taking responsibility
- Stonewalling: shutting down, withdrawing, refusing to engage

Contempt is the strongest predictor of breakup.`,
      },
      {
        heading: 'Healthier alternatives',
        body: `Instead of criticism, use a gentle start-up: describe the situation and your feelings, and make a request. "I felt hurt when you were late without texting. Could you let me know next time?"

Instead of contempt, build appreciation and respect.

Instead of defensiveness, take responsibility for your part, even a small one.

Instead of stonewalling, take a break when overwhelmed, and come back to the conversation.`,
      },
      {
        heading: 'Things to try',
        body: `Pause when flooded. If your heart is racing and you cannot think clearly, take a 20-minute break. Agree to come back.

Listen to understand. Try summarising what the other person said before responding.

Use "I" statements. Talk about your feelings and needs rather than their faults.

Stick to one issue. Avoid bringing up past grievances.

Look for compromise. What can you both live with?

Repair. Apologise, use humour, show affection, or say "Can we start again?"

The "communication templates" exercise in the Toolkit has helpful phrases.`,
      },
      {
        heading: 'Repair matters most',
        body: `Research suggests that the ability to repair after conflict is one of the strongest signs of a healthy relationship. Repair can be small: a touch, a joke, an apology, or simply saying "I am sorry, that came out wrong." Accepting repair attempts from the other person matters too.`,
      },
      {
        heading: 'An example',
        body: `Sam and Priya argued often about housework. Arguments quickly turned into criticism and defensiveness, and ended with one of them storming off.

They learned about the four horsemen and agreed to try gentle start-ups and breaks when flooded. The next time housework came up, Priya said, "I am feeling overwhelmed with the cleaning. Could we make a plan to share it?" Sam listened and agreed. They still disagreed sometimes, but arguments became less hurtful and more productive.

This is a composite example.`,
      },
      {
        heading: 'Conflict at work and with family',
        body: `These principles apply beyond couples. With colleagues, friends and family, gentle openings, listening, taking responsibility and repair all help keep relationships intact through disagreement.`,
      },
      {
        heading: 'When conflict is not safe',
        body: `If conflict involves threats, intimidation, physical harm, or one person controlling the other, it is not ordinary conflict. Please contact a specialist support service, and call emergency services if you are in danger.`,
      },
      {
        heading: 'When to look for more support',
        body: `If conflict is frequent, intense or damaging your relationship, couples therapy can help. Individual therapy can help if anger or conflict patterns affect many relationships.`,
      },
    ],
    extraReferences: [
      'Gottman, J. M. (1994). What Predicts Divorce? Lawrence Erlbaum.',
      'Gottman, J. M. & Levenson, R. W. (1999). Rebound from marital conflict and divorce prediction. Family Process, 38(3), 287 to 292.',
      'Overall, N. C. & McNulty, J. K. (2017). What type of communication during conflict is beneficial for intimate relationships? Current Opinion in Psychology, 13, 1 to 5.',
    ],
  },
  'needs-in-relationships': {
    summary: 'Everyone has needs in a close relationship, such as affection, respect, time and support. When needs go unspoken, resentment and distance can grow. Expressing needs openly is a sign of trust, not neediness.',
    sections: [
      {
        heading: 'What needs look like',
        body: `Needs in relationships might include:
- Feeling heard and understood
- Affection and physical closeness
- Quality time together
- Support during hard times
- Respect for boundaries and independence
- Help with practical tasks
- Reassurance and appreciation

Different people have different needs, and needs can change over time.`,
      },
      {
        heading: 'Why we hide our needs',
        body: `Many people worry that expressing needs will make them seem needy, demanding or weak. Some learned early that their needs were a burden. Others fear rejection if they ask and are refused.

But hiding needs does not make them disappear. Unmet needs often show up as resentment, criticism, withdrawal or arguments about something else.`,
      },
      {
        heading: 'Needs are normal',
        body: `Attachment research suggests that humans are wired to need closeness and support from others. Depending on a partner is not a weakness; securely attached people can ask for support and offer it in return. Healthy relationships involve meeting each other's needs, as well as respecting that one person cannot meet every need.`,
      },
      {
        heading: 'How to express a need',
        body: `Try a simple structure:
1. Notice the feeling. "I feel lonely when we do not spend time together."
2. Name the need. "I need some time with you each week."
3. Make a specific request. "Could we have dinner together on Friday evenings?"

Speak about yourself rather than criticising the other person. The "communication templates" exercise in the Toolkit can help.`,
      },
      {
        heading: 'Things to try',
        body: `Reflect on your needs. What helps you feel loved, respected and supported?

Talk about needs when calm, not in the middle of an argument.

Listen to their needs too. Ask, "What helps you feel close to me?"

Look for compromise. You may not be able to meet every need, but you can find ways to meet some.

Appreciate efforts. Notice and thank your partner when they meet a need.

Revisit over time. Needs change, especially with life events.`,
      },
      {
        heading: 'An example',
        body: `Leah, 34, felt hurt that her partner rarely asked about her day. She would make sarcastic comments, and he would feel criticised and withdraw.

She decided to try a different approach. One calm evening, she said, "I feel disconnected when we do not talk about our days. I would love it if we could spend ten minutes each evening catching up." Her partner had not realised how much it mattered. They started a daily check-in, and both felt closer.

This is a composite example.`,
      },
      {
        heading: 'When needs clash',
        body: `Sometimes partners have different needs, such as one wanting more time together and the other more independence. These differences are common. Talking openly, understanding why each need matters, and finding a balance can help. Couples therapy can support this.`,
      },
      {
        heading: 'When needs are repeatedly dismissed',
        body: `If you express your needs clearly and they are repeatedly ignored, mocked or punished, it may be a sign that the relationship is not healthy. You deserve a relationship where your needs matter.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it hard to express needs, or needs are causing ongoing conflict, couples or individual therapy can help.`,
      },
    ],
    extraReferences: [
      'Feeney, B. C. (2007). The dependency paradox in close relationships: accepting dependence promotes independence. Journal of Personality and Social Psychology, 92(2), 268 to 285.',
      'Johnson, S. M. (2019). Attachment Theory in Practice. Guilford Press.',
      'Impett, E. A. et al. (2010). Moving toward more perfect unions: daily and long-term consequences of approach and avoidance goals in romantic relationships. Journal of Personality and Social Psychology, 99(6), 948 to 963.',
    ],
  },
  'attachment-relationships': {
    summary: 'The bonds we form in early life shape how we approach closeness and trust as adults. Understanding your attachment style can help you make sense of patterns in relationships, and those patterns can change.',
    sections: [
      {
        heading: 'What attachment is',
        body: `Attachment theory, developed by John Bowlby and Mary Ainsworth, describes how children form emotional bonds with caregivers. When caregivers are generally responsive and reliable, children learn that others can be trusted and that they are worthy of care. When care is inconsistent, frightening or unavailable, children adapt in other ways.

These early patterns often carry into adult relationships, shaping how we seek closeness, handle conflict and respond to separation.`,
      },
      {
        heading: 'Attachment styles in adults',
        body: `Researchers often describe four broad styles:
- Secure: comfortable with closeness and independence, able to trust and communicate needs
- Anxious: craving closeness, fearing abandonment, sensitive to signs of rejection
- Avoidant: valuing independence, uncomfortable with too much closeness, tending to withdraw under stress
- Disorganised or fearful: wanting closeness but also fearing it, often linked to trauma

Most people do not fit neatly into one box. Attachment can vary across relationships and change over time.`,
      },
      {
        heading: 'How attachment shows up',
        body: `Someone with an anxious style might text repeatedly when a partner does not reply, seek reassurance, or feel panicky about distance. Someone with an avoidant style might pull away when a partner wants to talk about feelings, or feel suffocated by closeness.

When anxious and avoidant partners are together, a cycle can develop: one pursues, the other withdraws, which increases the first person's anxiety, and so on.`,
      },
      {
        heading: 'Attachment can change',
        body: `Attachment styles are not fixed. Research shows people can develop "earned security" through supportive relationships, therapy and self-understanding. Being with a secure partner, building trust over time, and learning to communicate needs can all help.`,
      },
      {
        heading: 'Things to try',
        body: `Learn your patterns. The "attachment styles" exercise in the Toolkit can help you reflect on how you approach closeness.

Notice triggers. What situations make you anxious or want to withdraw?

Communicate. Share your patterns with your partner: "When you go quiet, I get anxious. It helps if you let me know you need space."

Self-soothe. If you have an anxious style, find ways to calm yourself before seeking reassurance.

Stay present. If you have an avoidant style, practise staying in emotional conversations a little longer.

Choose secure relationships. Notice people who are consistent, reliable and kind.`,
      },
      {
        heading: 'An example',
        body: `Kemi, 29, found that in every relationship, she became anxious when partners did not reply quickly, and would send many messages. Her partners often pulled away.

In therapy, she learned about anxious attachment and connected it to growing up with a parent who was often unavailable. She practised noticing her anxiety, soothing herself, and waiting before messaging. She also told her new partner about her patterns. He responded with reassurance and consistency. Over time, she felt more secure.

This is a composite example.`,
      },
      {
        heading: 'A note of caution',
        body: `Attachment styles are a helpful lens, but they are not diagnoses or excuses. They describe tendencies, not fixed traits. Using them to understand yourself and others with compassion is more helpful than labelling people.`,
      },
      {
        heading: 'When to look for more support',
        body: `If attachment patterns are causing distress or repeated relationship difficulties, therapy can help. Emotionally focused therapy for couples works directly with attachment patterns.`,
      },
    ],
    extraReferences: [
      'Bowlby, J. (1988). A Secure Base. Basic Books.',
      'Hazan, C. & Shaver, P. (1987). Romantic love conceptualized as an attachment process. Journal of Personality and Social Psychology, 52(3), 511 to 524.',
      'Mikulincer, M. & Shaver, P. R. (2016). Attachment in Adulthood (2nd ed.). Guilford Press.',
      'Levine, A. & Heller, R. (2010). Attached. TarcherPerigee.',
    ],
  },
  'healthy-vs-unhealthy-relationships': {
    summary: 'All relationships have ups and downs. But some patterns, such as control, fear or constant criticism, are signs that a relationship is unhealthy or abusive. Knowing the difference helps you protect yourself and choose what you deserve.',
    sections: [
      {
        heading: 'Signs of a healthy relationship',
        body: `Healthy relationships usually include:
- Respect for each other's feelings, opinions and boundaries
- Trust and honesty
- Feeling safe to be yourself
- Good communication, including during disagreements
- Support for each other's goals and friendships
- Shared decisions
- Freedom to spend time apart
- Conflict that is resolved without fear

No relationship is perfect, but in healthy ones, both people generally feel valued and safe.`,
      },
      {
        heading: 'Signs of an unhealthy relationship',
        body: `Warning signs include:
- Constant criticism, put-downs or humiliation
- Jealousy and possessiveness
- Checking your phone, messages or whereabouts
- Isolating you from friends and family
- Controlling money, what you wear, or where you go
- Making you feel afraid
- Threats, including to harm themselves if you leave
- Pressuring or forcing you into sexual activity
- Physical violence of any kind

These behaviours are not caused by love, stress or your actions. They are choices the other person makes.`,
      },
      {
        heading: 'Coercive control',
        body: `Coercive control is a pattern of behaviour that slowly takes away a person's freedom and sense of self. It can include monitoring, isolation, threats, humiliation and controlling money, even without physical violence. In many countries, coercive control is now recognised as a form of domestic abuse and a crime.

People experiencing coercive control often feel confused, as if they are walking on eggshells, and may blame themselves.`,
      },
      {
        heading: 'Why it can be hard to see',
        body: `Unhealthy behaviours often start subtly and increase over time. There may be loving periods between difficult ones, making it hard to know what to believe. Abusers may apologise, promise to change, or blame you. Fear, love, shared children, money and isolation can all make leaving difficult.

If you are unsure, it can help to ask: "Do I feel safe? Do I feel free to be myself? Am I afraid of how they will react?"`,
      },
      {
        heading: 'Things to try',
        body: `Talk to someone you trust about what is happening.

Write down incidents and how they made you feel. This can help you see patterns.

Contact a specialist domestic abuse service. They can listen, help you understand what is happening, and plan for your safety, whether or not you decide to leave.

Make a safety plan, especially if you are thinking of leaving, as this can be a time of increased risk.

If you are in immediate danger, call emergency services.`,
      },
      {
        heading: 'An example',
        body: `Gemma, 28, felt her partner was very caring at first. Over time, he began checking her phone, discouraging her from seeing friends, and getting angry if she was late. She told herself he just loved her a lot, but she felt anxious all the time.

After a friend gently asked if she was okay, Gemma called a domestic abuse helpline. Talking it through helped her see the pattern. With their support, she made a plan and eventually left safely. She says the most important thing was someone believing her.

This is a composite example.`,
      },
      {
        heading: 'If you are worried about someone else',
        body: `If you think someone you care about is in an unhealthy relationship, stay in touch, listen without judgement, and avoid criticising their partner, which can push them away. Let them know you are there and share information about specialist services.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are experiencing control, fear or violence in a relationship, please contact a specialist domestic abuse service. If you are in danger, call emergency services. Get help now lists crisis lines.`,
      },
    ],
    extraReferences: [
      'Stark, E. (2007). Coercive Control: How Men Entrap Women in Personal Life. Oxford University Press.',
      'World Health Organization (2021). Violence against women prevalence estimates 2018.',
      'Dutton, M. A. & Goodman, L. A. (2005). Coercion in intimate partner violence: toward a new conceptualization. Sex Roles, 52(11 to 12), 743 to 756.',
    ],
  },
  'breakup-or-divorce': {
    summary: 'The end of a long-term relationship or marriage can turn life upside down: home, finances, children, friendships and identity can all change at once. It is a major loss, and there are ways to get through it, step by step.',
    sections: [
      {
        heading: 'Why it is so hard',
        body: `Divorce and separation from a long-term partner are among the most stressful life events. Alongside emotional loss, there may be practical changes: moving home, dividing money and possessions, co-parenting arrangements, legal processes, and changes to friendships and family relationships.

It is common to feel grief, anger, relief, guilt, fear and exhaustion, sometimes all in one day.`,
      },
      {
        heading: 'Grief and adjustment',
        body: `Separation involves grieving not only the person but also the life you shared and the future you imagined. Grief after divorce often comes in waves. Research suggests most people adjust well over time, typically within one to two years, though some find it takes longer, especially if the separation was very difficult.`,
      },
      {
        heading: 'Looking after yourself',
        body: `In the early stages:
- Keep basic routines: regular meals, sleep and movement
- Lean on friends and family
- Limit alcohol
- Allow yourself to feel, through talking, crying or writing
- Take practical matters one step at a time
- Seek legal and financial advice when needed

The "self-soothing" exercise in the Toolkit can help on hard days.`,
      },
      {
        heading: 'Children and separation',
        body: `If you have children, their wellbeing is often a major concern. Research shows children cope best when parents:
- Shield them from conflict
- Give honest, age-appropriate explanations
- Reassure them it is not their fault
- Keep routines as stable as possible
- Support their relationship with both parents, where safe
- Listen to their feelings

Parenting programmes and family mediation can help parents work together.`,
      },
      {
        heading: 'Co-parenting with an ex',
        body: `Co-parenting can be difficult, especially soon after separation. Keeping communication focused on the children, being polite and businesslike, using written communication or co-parenting apps, and avoiding criticising the other parent in front of children can help. If there has been abuse, co-parenting arrangements may need to be different, and specialist advice is important.`,
      },
      {
        heading: 'An example',
        body: `David, 46, separated from his wife after 18 years. He moved into a small flat and saw his two children every other weekend. He felt lost, lonely and ashamed.

He joined a support group for separated fathers, where he met others going through the same thing. He saw a counsellor, who helped him with his grief and anger. He focused on making his time with his children warm and consistent. Two years later, he had built a new routine and a friendly co-parenting relationship, and felt hopeful about the future.

This is a composite example.`,
      },
      {
        heading: 'Rebuilding',
        body: `Over time, many people find that separation brings opportunities as well as losses: rediscovering interests, building new friendships, and learning more about what they want. The Library read on rebuilding after a breakup explores this.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are struggling to cope, or notice signs of depression, talk to your GP or a therapist. If the relationship involved abuse, specialist services can help with safety and practical support. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Amato, P. R. (2010). Research on divorce: continuing trends and new developments. Journal of Marriage and Family, 72(3), 650 to 666.',
      'Sbarra, D. A., Hasselmo, K. & Bourassa, K. J. (2015). Divorce and health: beyond individual differences. Current Directions in Psychological Science, 24(2), 109 to 113.',
      'Kelly, J. B. & Emery, R. E. (2003). Children\'s adjustment following divorce: risk and resilience perspectives. Family Relations, 52(4), 352 to 362.',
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
  'trust-after-being-let-down': [
    {
      heading: 'Deciding whether to rebuild',
      body: `Not every relationship can or should be rebuilt after trust is broken. It may help to ask: Has the person taken genuine responsibility? Have they changed their behaviour, not just promised to? Do I feel safe with them? Do I want this relationship in my life? There is no right answer, and you are allowed to take your time deciding.`,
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
  'feeling-disconnected': [
    {
      heading: 'Disconnection after big life changes',
      body: `New babies, illness, job changes, moving home or bereavement can all strain closeness. During these times, couples and families often go into survival mode. It can help to name what is happening: "We have been so busy coping that we have lost each other a bit." Naming it together is often the first step back towards each other.`,
    },
  ],
  'conflict-without-damage': [
    {
      heading: 'Perpetual problems',
      body: `Gottman's research found that around two-thirds of couple conflicts are "perpetual": ongoing differences that never fully go away, such as different needs for tidiness, socialising or money. Happy couples do not solve these problems; they learn to talk about them with humour, understanding and compromise, so the differences do not become damaging.`,
    },
  ],
  'needs-in-relationships': [
    {
      heading: 'Needs change over time',
      body: `What you need from a relationship can change with life stages, health, stress and experience. A need for independence early on might become a need for more support later, or the other way round. Checking in with each other from time to time, "What do you need from me at the moment?", helps relationships adapt.`,
    },
  ],
  'attachment-relationships': [
    {
      heading: 'Attachment beyond romance',
      body: `Attachment patterns show up in friendships, with family, at work and even in therapy. Someone with an anxious style might worry a friend is upset with them after a short reply; someone with an avoidant style might pull back when a friendship becomes close. Understanding your patterns can help in all your relationships.`,
    },
  ],
  'healthy-vs-unhealthy-relationships': [
    {
      heading: 'Abuse can happen to anyone',
      body: `Unhealthy and abusive relationships happen across all ages, genders, sexualities, cultures and incomes. Men can be abused by women or men; abuse happens in same-sex relationships; older people can be abused by partners or family members. If something feels wrong, your experience matters, whoever you are.`,
    },
  ],
  'breakup-or-divorce': [
    {
      heading: 'Practical steps',
      body: `Separating often involves many practical decisions. It can help to make a list of what needs to happen and when, such as housing, finances, children's arrangements and legal steps, and take them one at a time. Getting independent legal and financial advice early can prevent problems later. Mediation can help many couples reach agreements without going to court.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_3)) {
  const rewrite = REMAINING_REWRITES_3[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
