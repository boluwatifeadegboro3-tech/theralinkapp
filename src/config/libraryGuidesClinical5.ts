import type { LibraryGuide } from './libraryGuides';
import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 5: family and parenting. Four new full-length reads, plus full-length
 * rewrites of the existing parenting stress and caring reads (same ids).
 */
export const CLINICAL_GUIDES_5: LibraryGuide[] = [
  {
    id: 'family-estrangement',
    category: 'relationships',
    subtopic: 'Family',
    title: 'Family estrangement: when you are not in contact',
    summary: 'Losing contact with a parent, child or sibling, by choice or not, is more common than people think. It often brings grief, guilt and judgement from others, and it deserves understanding.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Family estrangement is when contact between family members has broken down, reduced to a minimum, or stopped altogether. It might be between adult children and parents, between siblings, or across wider family. Sometimes one person chooses to step away; sometimes the decision is made by the other person; sometimes it happens gradually and no one quite decides.

Estrangement is more common than many people realise. Surveys in several countries suggest that a significant minority of adults are estranged from at least one close family member. Because family is expected to be permanent, estranged people often keep it quiet, which can make them feel very alone.`,
      },
      {
        heading: 'Why it happens',
        body: `Estrangement rarely happens over one argument. Common reasons include:
- Abuse, neglect or harmful behaviour, in childhood or adulthood
- Ongoing criticism, control or disrespect
- Clashing values, such as about sexuality, religion, politics or lifestyle
- A parent's or sibling's addiction or mental health difficulties
- Divorce, remarriage or conflict over a partner
- Disputes over inheritance, money or care of a parent
- Feeling repeatedly unheard, unseen or unaccepted

For many people who step away, estrangement is not something they wanted. It is a way of protecting themselves or their children after other attempts to improve the relationship did not work. For people whose family member has stepped away, it can come as a painful shock, and they may not fully understand why.`,
      },
      {
        heading: 'How it can feel',
        body: `Whether you chose the distance or not, you might feel:
- Grief, sometimes called ambiguous loss, because the person is alive but absent
- Relief, followed by guilt for feeling relieved
- Anger, hurt or confusion
- Loneliness, especially at holidays, birthdays and family events
- Shame or worry about what others think
- Doubt about whether you did the right thing
- Pressure from other relatives to reconcile

Moments such as weddings, births, illness and deaths often bring feelings back strongly.`,
      },
      {
        heading: 'Things to try',
        body: `Accept that your feelings can be mixed. You can miss someone and still need distance from them. You can love someone and not want contact. Both can be true.

Get clear on what you need. Some people want no contact; others want limited contact with clear boundaries, such as meeting in public, short phone calls, or no discussion of certain topics. The "Deciding about contact" exercise in the Toolkit helps you think this through.

Prepare for hard dates. Plan holidays and family occasions in advance. Spend time with people who feel like family, create your own traditions, or let yourself have a quiet day.

Have a short answer ready. When people ask about your family, you do not owe a full explanation. Something like "We are not in touch, and I would rather not go into it" is enough.

Find your people. Friends, partners and chosen family can provide the belonging that family of origin could not. Support groups for estranged people exist online and in some areas.

If you are the one who has been cut off, try to listen. Ask, if you can, what the other person needs. Respect their request for space, even if it is painful. Reflecting on your part, with a therapist if needed, can sometimes open a door in time.`,
      },
      {
        heading: 'An example',
        body: `Ellie, 36, stopped speaking to her mother three years ago after decades of criticism and two incidents where her mother was cruel to Ellie's young daughter. She had tried many times to talk about it, but her mother denied it or turned it into an attack. Stepping away brought relief, but every Christmas Ellie felt a heavy grief, and her aunt kept telling her she would regret it when her mother died.

In therapy, Ellie explored the grief of not having the mother she needed, and her guilt. She decided to send a short card once a year, with no expectation of a reply, which felt right for her. She created Christmas traditions with her partner and friends. When her aunt raised it, she said calmly, "I know you care. This is my decision, and I am at peace with it." The grief has not disappeared, but she no longer doubts herself.

This is a composite example.`,
      },
      {
        heading: 'Reconciliation',
        body: `Some estrangements end in reconciliation; others do not. Reconciliation is more likely to work when both people are willing to listen, take some responsibility, and agree on new ways of relating. It rarely works if one person is pressured into it, or if harmful behaviour has not changed.

If you are thinking about reconnecting, it can help to:
- Start small, such as a short message or a brief meeting in a neutral place
- Be clear about what you need for contact to feel safe
- Agree topics that are off-limits, at least at first
- Have support available, such as a friend or therapist
- Accept that it may take time, and that you can step back again if needed

Family mediation or family therapy can sometimes help, when everyone is willing.`,
      },
      {
        heading: 'Common myths',
        body: `"People only cut off family for selfish reasons." Most people who step away do so after long periods of hurt, and after trying to fix things.

"You will regret it when they die." Some people do feel regret; many others feel that distance was right, while still grieving.

"Family should always come first." Family relationships can be harmful, and protecting yourself or your children is a valid choice.

"If you have been cut off, you must have done something terrible." Estrangement has many causes, and both sides usually carry pain.`,
      },
      {
        heading: 'Supporting someone who is estranged',
        body: `If someone you know is estranged from family:
- Do not push them to reconcile or tell them they will regret it
- Listen without judging or taking sides
- Remember that holidays and family occasions may be hard, and include them
- Respect that they know their family far better than you do

Being accepted without needing to justify themselves can mean a great deal.`,
      },
      {
        heading: 'When to look for more support',
        body: `A therapist can help you work through grief, guilt and anger, decide about contact, and heal from difficult family experiences. Consider support if:
- Estrangement is causing ongoing distress, low mood or anxiety
- You experienced abuse or trauma in your family
- You are struggling with a decision about contact
- A family member's illness or death is bringing up strong feelings

If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Deciding about contact', to: '/tools?tool=contact-decision' },
    talkPrompt: 'I am not in contact with someone in my family and I have mixed feelings about it.',
    faq: [
      { q: 'Is it okay to cut off a family member?', a: 'Many people step away from family after long periods of hurt, to protect themselves or their children. It is a valid choice, and it often brings grief as well as relief.' },
      { q: 'How do I cope with estrangement at Christmas?', a: 'Plan ahead, spend time with people who feel like family, create your own traditions, and let yourself have mixed feelings.' },
    ],
    references: [
      'Agllias, K. (2017). Family Estrangement: A Matter of Perspective. Routledge.',
      'Scharp, K. M. (2019). "You\'re not welcome here": a grounded theory of family distancing. Communication Research, 46(4), 427 to 455.',
      'Boss, P. (1999). Ambiguous Loss: Learning to Live with Unresolved Grief. Harvard University Press.',
      'Blake, L. (2017). Parents and children who are estranged in adulthood: a review and discussion of the literature. Journal of Family Theory and Review, 9(4), 521 to 536.',
    ],
  },
  {
    id: 'co-parenting',
    category: 'parenting',
    subtopic: 'Separation and new families',
    title: 'Co-parenting after separation',
    summary: 'Raising children with someone you are no longer with is one of the hardest things a parent can do. Children cope best when conflict is kept away from them, and that is possible even when you disagree.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Co-parenting means sharing the care and decisions about your children with a former partner after separation or divorce. It can look very different from family to family: shared care, one main home with regular visits, long-distance arrangements, or parallel parenting, where contact between parents is kept to a minimum.

There is no perfect arrangement. What matters most for children is that they feel loved by both parents (where that is safe), have stable routines, and are protected from ongoing conflict between the adults.`,
      },
      {
        heading: 'Why it matters so much',
        body: `Research consistently shows that it is not separation itself that does the most harm to children, but ongoing conflict between parents, especially when children are caught in the middle. Children exposed to frequent, intense or unresolved conflict are more likely to struggle with anxiety, low mood, behaviour and school.

On the other hand, children whose separated parents manage conflict reasonably, keep them out of it, and maintain warm relationships often do well. You do not have to like your former partner to co-parent well, but you do need to find a way to work together, or at least not against each other, for your children.`,
      },
      {
        heading: 'What makes it hard',
        body: `Co-parenting is hard because it asks you to work with someone at the very time your relationship has ended, often with hurt, anger, grief or betrayal still raw. Common difficulties include:
- Disagreements about routines, rules, money or new partners
- Communication that quickly turns into arguments
- Children being used, intentionally or not, as messengers
- One parent feeling the other is not pulling their weight
- Handovers that are tense or upsetting
- Grief at missing time with your children

If there has been domestic abuse or coercive control, ordinary co-parenting advice may not be safe. Specialist support and legal advice should come first.`,
      },
      {
        heading: 'Things to try',
        body: `Keep children out of the middle. Do not ask them to pass messages, report on the other home, or choose sides. Do not criticise the other parent in front of them. Children often feel that criticism of a parent is criticism of part of themselves.

Treat it like a business relationship. Keep communication brief, polite and focused on the children. Many parents find a co-parenting app or a shared calendar helpful, because it keeps a record and reduces arguments.

Use brief, informative, friendly, firm messages. Before you send a message, check: is it short? Does it stick to facts? Is it civil? Does it make a clear request or statement? Leave out blame and history. The "Co-parenting message" exercise in the Toolkit helps you write one.

Keep routines consistent where you can. Agreeing on core things such as bedtimes, homework and screen time across both homes helps children feel secure. Small differences are fine; children adapt to different rules in different places.

Plan handovers. Keep them short, calm and predictable. Handovers at school or a neutral place can reduce tension.

Let children love both parents. Let them take photos or belongings between homes, talk about the other parent, and enjoy their time there.

Look after yourself. Time without your children can be painful. Fill it with people and activities that support you.`,
      },
      {
        heading: 'An example',
        body: `Dami and Leon separated after twelve years. Every message between them turned into an argument about the past, and their son, 9, started saying he felt sick before handovers. His teacher mentioned he seemed anxious.

They each saw a family mediator, who suggested they communicate only through a co-parenting app, about practical arrangements. Dami started rereading her messages before sending and removing anything that was about Leon rather than their son. They agreed handovers would happen at school on Fridays, so their son did not see them together while tension was high. Over months, things calmed. They still disagree, but their son no longer feels sick on Fridays, and he recently said he likes having "two homes".

This is a composite example.`,
      },
      {
        heading: 'Talking to children',
        body: `Children need honest, age-appropriate explanations. It helps to:
- Tell them together if possible, and agree what you will say
- Reassure them that it is not their fault and that both parents love them
- Tell them what will change and what will stay the same
- Let them ask questions, and return to the conversation over time
- Accept their feelings, including anger and sadness, without trying to fix them

Children may show distress through behaviour, sleep or school difficulties. Telling their school can help staff support them.`,
      },
      {
        heading: 'When contact is unsafe or impossible',
        body: `Sometimes co-parenting is not safe or workable, for example where there has been domestic abuse, serious substance misuse, or risk to children. In these situations, parallel parenting with minimal contact, supervised contact, or court-ordered arrangements may be needed. Specialist domestic abuse services and family lawyers can advise.

You are not failing your children by protecting them, or yourself, from harm.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Conflict with your former partner is constant or escalating
- Your children are showing signs of distress
- You are struggling with grief, anger or low mood
- There are concerns about safety

Family mediation, parenting programmes for separated parents, family therapy and individual therapy can all help. If you or your children are in danger, call emergency services. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Co-parenting message', to: '/tools?tool=co-parenting-message' },
    talkPrompt: 'Co-parenting with my ex is really hard and I am worried about the children.',
    faq: [
      { q: 'How do I co-parent with someone difficult?', a: 'Keep communication brief, factual and focused on the children, use a co-parenting app or written messages, keep children out of the middle, and consider parallel parenting if contact keeps leading to conflict.' },
      { q: 'Does divorce harm children?', a: 'Research suggests ongoing conflict between parents, rather than separation itself, does the most harm. Children often cope well when they are kept out of conflict.' },
    ],
    references: [
      'Amato, P. R. (2010). Research on divorce: continuing trends and new developments. Journal of Marriage and Family, 72(3), 650 to 666.',
      'Harold, G. T. & Sellers, R. (2018). Annual research review: interparental conflict and youth psychopathology. Journal of Child Psychology and Psychiatry, 59(4), 374 to 402.',
      'Eddy, B. (2014). BIFF: Quick Responses to High-Conflict People. Unhooked Books.',
      'Emery, R. E. (2012). Renegotiating Family Relationships (2nd ed.). Guilford Press.',
    ],
  },
  {
    id: 'blended-families',
    category: 'parenting',
    subtopic: 'Separation and new families',
    title: 'Blended families and step-parenting',
    summary: 'Bringing families together after a new relationship takes time, patience and realistic expectations. Many stepfamilies do well, often after a few bumpy years.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `A blended family, or stepfamily, forms when partners come together and at least one has children from a previous relationship. It might include stepchildren living full-time or part-time, children from both partners, and new children together.

Stepfamilies are common, and they can be warm, loving and stable. But they are different from first families, and expecting them to feel the same straight away often leads to disappointment.`,
      },
      {
        heading: 'Why it can be hard',
        body: `Stepfamilies often form after loss: of a parent, a previous family, a home or a way of life. Children may still be grieving their parents' separation or a parent's death, even if the adults have moved on.

Common challenges include:
- Children feeling disloyal to their other parent if they get close to a step-parent
- Different rules, routines and parenting styles between the two adults
- A step-parent feeling like an outsider, or unsure of their role
- A parent feeling torn between their partner and their children
- Tension between households, especially with a former partner
- Jealousy between children, or around a new baby

Research suggests stepfamilies often take several years to settle, so early difficulties are normal.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Children being polite but distant, or openly hostile, towards a step-parent
- Arguments between partners about discipline or money
- A step-parent feeling rejected, unappreciated or invisible
- Children behaving differently after time at the other parent's home
- Holidays and celebrations becoming complicated
- One partner feeling they have to choose between their children and partner`,
      },
      {
        heading: 'Things to try',
        body: `Go slowly with step-parenting. In the early years, it usually works best for the biological parent to lead on discipline, while the step-parent focuses on building a relationship, more like a friendly adult or mentor. Authority tends to come later, once trust is built.

Agree household rules as a couple. Talk privately about expectations, routines and discipline, and present a united front. Expect some differences between homes.

Make one-to-one time. Biological parents need time alone with their children, to reassure them they have not been replaced. Step-parents can build connection through shared interests and short, low-pressure activities.

Do not force closeness. Children need time to warm up. Do not expect them to call a step-parent "Mum" or "Dad", or to love them straight away. Respect, kindness and consistency come first.

Respect the other parent. Avoid criticising a child's other parent. Children need permission to love everyone in their life.

Protect your relationship. Make time for each other as a couple. A strong partnership is the foundation for the whole family.

Create new traditions. Shared rituals, such as a weekly family meal or a new holiday tradition, help a blended family develop its own identity.`,
      },
      {
        heading: 'An example',
        body: `Kat moved in with her partner Rob and his two children, aged 10 and 13, who live with them half the week. She tried hard to be a good stepmother, cooking and organising, and was hurt when the 13-year-old ignored her and said, "You are not my mum." Rob felt torn and often sided with his children, which led to arguments.

A family counsellor suggested Kat step back from rules and discipline and leave those to Rob. Kat started taking the younger child to football practice, which they both enjoyed. Rob spent one evening a week alone with his children. They agreed core house rules together and Rob explained them to the children. Two years on, the teenager still calls Kat by her first name, but recently asked her for advice about a friend.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"Blended families should feel like a real family straight away." Stepfamilies usually take years to settle, and they develop their own kind of closeness.

"A step-parent should take on the same role as a parent from the start." Stepping in too quickly, especially with discipline, often causes resentment.

"Children will be grateful to have a new parent." Children may feel loyalty to their other parent, grief, or resentment. These feelings are normal and usually ease with time.

"Love will be instant." Respect and trust usually come first; love may follow.`,
      },
      {
        heading: 'Supporting a stepfamily',
        body: `If someone you know is in a blended family:
- Recognise that step-parenting can be lonely and unappreciated
- Avoid comparing stepfamilies to first families
- Include stepchildren and step-parents in invitations and celebrations
- Be patient with children who are adjusting

Grandparents and wider family can play a valuable role in making all children feel welcome.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Conflict between partners about children is constant
- A child is very withdrawn, angry, or struggling at school
- A step-parent and child are in ongoing conflict
- You feel your relationship is at risk

Family therapy, stepfamily support organisations and couples counselling can help. If anyone is unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Co-parenting message', to: '/tools?tool=co-parenting-message' },
    talkPrompt: 'We are a blended family and it is harder than I expected.',
    faq: [
      { q: 'How long does it take for a blended family to settle?', a: 'Research suggests stepfamilies often take several years to settle. Early difficulties are normal.' },
      { q: 'Should a step-parent discipline stepchildren?', a: 'It usually works best for the biological parent to lead on discipline at first, while the step-parent builds a relationship. Authority tends to come later, once trust is built.' },
    ],
    references: [
      'Papernow, P. L. (2013). Surviving and Thriving in Stepfamily Relationships. Routledge.',
      'Ganong, L. & Coleman, M. (2017). Stepfamily Relationships: Development, Dynamics, and Interventions (2nd ed.). Springer.',
      'Hetherington, E. M. & Kelly, J. (2002). For Better or For Worse: Divorce Reconsidered. Norton.',
    ],
  },
  {
    id: 'after-having-a-baby',
    category: 'parenting',
    subtopic: 'Becoming a parent',
    title: 'After having a baby: your mental health',
    summary: 'The months after a baby arrives can bring joy, exhaustion and feelings no one warned you about. Postnatal depression and anxiety are common, affect partners too, and are very treatable.',
    minutes: 8,
    sections: [
      {
        heading: 'If you are worried right now',
        body: `Seek urgent help, through emergency services or your local crisis line, if you or someone you know:
- Has thoughts of harming themselves or the baby, and feels they might act on them
- Is seeing or hearing things others cannot, or has strange or unusual beliefs
- Is extremely confused, agitated or not sleeping at all for days
- Feels completely unable to cope or to keep the baby safe

Postpartum psychosis is rare, affecting around one or two in every thousand births, but it is a medical emergency. It usually starts in the first few weeks after birth, and with fast treatment most people recover fully.`,
      },
      {
        heading: 'What is common',
        body: `In the first week or two, many new mothers experience the "baby blues": tearfulness, mood swings and feeling overwhelmed, usually linked to hormones, exhaustion and adjusting. This tends to pass within a couple of weeks.

When low mood or anxiety lasts longer, or is more intense, it may be a perinatal mental health condition. These include:
- Postnatal depression, which affects more than one in ten mothers
- Perinatal anxiety, which is at least as common
- Perinatal OCD, including unwanted, frightening thoughts about harm coming to the baby
- Post-traumatic stress after a difficult birth

Partners can also experience postnatal depression and anxiety, with around one in ten fathers affected. Same-sex parents, adoptive parents and parents through surrogacy can be affected too.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Persistent sadness, emptiness or tearfulness
- Feeling numb or disconnected from your baby
- Constant worry, especially about the baby's health or safety
- Feeling like a bad parent, or that your baby would be better off without you
- Irritability or anger
- Difficulty sleeping even when the baby sleeps, or sleeping all the time
- Losing interest in things you used to enjoy
- Frightening, unwanted thoughts about something bad happening to the baby

Many new parents have intrusive thoughts, such as an image of dropping the baby or harming them. These thoughts are very common and are usually a sign of anxiety and of how much you care, not that you want to act on them. Parents who have them often go out of their way to avoid any risk. If they are frequent or distressing, talk to your health visitor or doctor; it is treatable, and saying it out loud will not make it happen.`,
      },
      {
        heading: 'Why it happens',
        body: `Perinatal mental health problems are not caused by any one thing. Risk factors include:
- A history of depression, anxiety or other mental health difficulties
- A difficult or traumatic pregnancy or birth
- Lack of sleep, which affects everyone's mood
- Lack of support, isolation or relationship difficulties
- Stressful life events, money worries or housing problems
- Feeding difficulties, or a baby who is unwell or cries a lot
- High expectations of yourself as a parent

It can happen to anyone, including people with no history of mental health problems. It is not a sign that you are a bad parent.`,
      },
      {
        heading: 'Things to try',
        body: `Tell someone. Telling your partner, a friend, your midwife, health visitor or doctor is the most important step. Many parents fear being judged or having their baby taken away. Health professionals see perinatal mental health problems often, and their aim is to support you and your family.

Protect your sleep where possible. Share night feeds if you can, take turns to sleep in, or ask someone to take the baby for a few hours so you can rest.

Lower the bar. Housework, visitors and plans can wait. Feeding, resting and getting through the day is enough.

Accept help, and ask for specific things. People often want to help but do not know how. Ask for meals, washing, shopping, or someone to hold the baby while you shower.

Get outside, even briefly. A short walk with the pram, daylight and fresh air can lift mood.

Connect with other parents. Parent groups, baby classes and online communities can reduce isolation. Some groups are specifically for parents struggling with their mental health.

Be kind to yourself. There is no perfect parent. The "New parent check-in" exercise in the Toolkit can help you notice how you are doing and what support you need.`,
      },
      {
        heading: 'An example',
        body: `Funmi had her first baby after a long labour. Everyone said how lucky she was, but she felt nothing but exhaustion and dread. She cried every day, worried constantly that the baby would stop breathing, and checked on her dozens of times a night. She had sudden images of dropping her down the stairs, which horrified her, and she told no one in case they thought she was dangerous.

At her six-week check, her health visitor asked how she was really feeling, and Funmi broke down. Her health visitor explained that her thoughts were a common symptom of anxiety, not a sign she would harm her baby. She was referred to a perinatal mental health team and started CBT. Her partner took over one night feed so she could sleep. Over a few months, the dread lifted, and she began to enjoy her daughter.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Talking therapies, such as cognitive behavioural therapy, are effective for perinatal depression and anxiety, and are often offered quickly to pregnant women and new parents. Some areas have specialist perinatal mental health teams for more severe difficulties, and mother and baby units for those who need hospital care, where parent and baby can stay together.

Antidepressants can also help. Many are considered safe during breastfeeding; your doctor can discuss options with you.`,
      },
      {
        heading: 'For partners',
        body: `Partners can support by sharing night feeds and household tasks, encouraging rest, listening without judging, and helping to arrange professional support. If you notice signs of postnatal depression or anxiety in your partner, gently encourage them to talk to a health professional, and offer to go with them.

Look after yourself too. Partners can develop postnatal depression and anxiety, often while feeling they have to stay strong. Signs can include irritability, withdrawing, working long hours or drinking more. Your mental health matters, and support is available for you too.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your midwife, health visitor or doctor if:
- Low mood or anxiety lasts more than two weeks
- You are struggling to cope with daily life or caring for your baby
- You have frightening thoughts that will not go away
- You feel hopeless or think your family would be better off without you

If you have thoughts of harming yourself or your baby and feel you might act on them, or signs of postpartum psychosis, seek emergency help straight away or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open New parent check-in', to: '/tools?tool=new-parent-check' },
    talkPrompt: 'Since having my baby I have not been feeling like myself.',
    faq: [
      { q: 'What is the difference between baby blues and postnatal depression?', a: 'Baby blues usually start in the first week and pass within about two weeks. Postnatal depression lasts longer, is more intense, and can start any time in the first year.' },
      { q: 'Can dads get postnatal depression?', a: 'Yes. Around one in ten fathers and partners experience postnatal depression, and support is available for them too.' },
      { q: 'Is it normal to have scary thoughts about harming my baby?', a: 'Unwanted, frightening thoughts are common in new parents and are usually a sign of anxiety, not intent. If they are frequent or distressing, talk to your health visitor or doctor.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2014, updated 2020). Antenatal and postnatal mental health: clinical management and service guidance (CG192).',
      'Paulson, J. F. & Bazemore, S. D. (2010). Prenatal and postpartum depression in fathers and its association with maternal depression: a meta-analysis. JAMA, 303(19), 1961 to 1969.',
      'Fairbrother, N. & Woody, S. R. (2008). New mothers\' thoughts of harm related to the newborn. Archives of Women\'s Mental Health, 11(3), 221 to 229.',
      'Jones, I. et al. (2014). Bipolar disorder, affective psychosis, and schizophrenia in pregnancy and the post-partum period. The Lancet, 384(9956), 1789 to 1799.',
    ],
  },
];

/** Full-length rewrites of the existing short family reads. */
export const FAMILY_REWRITES: Record<string, GuideRewrite> = {
  'parenting-when-stretched-thin': {
    subtopic: 'Parenting stress',
    summary: 'Parenting while exhausted, worried or under pressure is hard, and nobody does it perfectly. Small, steady changes help you and your children more than trying to be the perfect parent.',
    sections: [
      {
        heading: 'What is happening',
        body: `Parenting stress is the strain of caring for children while juggling everything else: work, money, relationships, housing, your own health, and sometimes a child with extra needs. Most parents feel it at times. When it builds up, it can leave you exhausted, short-tempered, guilty and feeling like you are failing.

You are not failing. Parenting is one of the most demanding jobs there is, often done with little sleep, little support, and high expectations from yourself and others.`,
      },
      {
        heading: 'Why it builds up',
        body: `Parenting stress often comes from:
- Lack of sleep and time for yourself
- Juggling work and childcare
- Money worries
- Little practical or emotional support
- Children's behaviour, health or additional needs
- Conflict with a partner or co-parent
- Comparing yourself to other parents, especially online
- Your own childhood experiences coming up as you parent

Stress affects the parts of the brain that help us stay patient and think clearly. When you are depleted, you are more likely to snap, shout or feel overwhelmed. That is not a character flaw; it is what happens to any person under too much pressure.`,
      },
      {
        heading: 'How it shows up',
        body: `You might notice:
- Feeling constantly on edge or irritable
- Shouting more than you want to, then feeling guilty
- Dreading certain times of day, such as mornings or bedtime
- Feeling you have nothing left for yourself or your partner
- Comparing yourself unfavourably with other parents
- Withdrawing from friends or activities
- Physical signs such as headaches, tension or poor sleep`,
      },
      {
        heading: 'Things to try',
        body: `Aim for good enough. Children do not need perfect parents. They need parents who are warm most of the time, who set reasonable limits, and who repair things when they go wrong.

Repair after you lose your temper. Everyone shouts sometimes. What matters is coming back afterwards: "I am sorry I shouted. I was tired, and it was not your fault. I love you." Repair teaches children that relationships can survive difficult moments. The "Repair with my child" exercise in the Toolkit can help you plan what to say.

Find the pressure points. Notice the times of day that are hardest, and change one small thing. For example, laying out clothes the night before can make mornings easier.

Lower the load. Let some things go: a tidy house, home-cooked meals every night, every after-school activity. Focus on what matters most.

Take tiny breaks. Five minutes with a cup of tea, a short walk, or a few slow breaths in another room can help you reset before responding.

Ask for and accept help. From a partner, family, friends, other parents or local services. Sharing the load is not weakness.

Connect with your children in small ways. Ten minutes of undivided attention, doing something your child chooses, can improve behaviour and closeness more than you might expect.

Look after your own basics. Sleep, food, movement and time with other adults all affect how much patience you have.`,
      },
      {
        heading: 'An example',
        body: `Tom is a single dad of two, working full-time. Mornings are chaos, and most days end with him shouting at bedtime, then lying awake feeling guilty. He feels like he is failing his children.

He started preparing lunches and bags the night before, and set a simple bedtime routine with a picture chart. He began spending ten minutes after dinner playing whatever his younger child chose. When he did shout, he went back afterwards to apologise and explain. He also asked his sister to have the children one evening a fortnight so he could see friends. Things are not perfect, but there are fewer battles and more laughter.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Changes in routines and behaviour often take a few weeks to settle, and children may test new limits at first. Keep going, be consistent, and notice small improvements.

If your child's behaviour is very challenging or you suspect additional needs, such as ADHD or autism, talk to your health visitor, GP or school. Getting the right support for your child can reduce stress for everyone.`,
      },
      {
        heading: 'Common myths',
        body: `"Good parents never lose their temper." All parents lose their temper sometimes. Repair matters more than perfection.

"Other parents are coping better than me." Most parents struggle at times, and what you see online is usually a highlight reel.

"Asking for help means I cannot cope." Raising children has always been a shared task. Needing help is normal.

"Taking time for myself is selfish." Looking after yourself helps you look after your children.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP, health visitor or a therapist if:
- You feel constantly overwhelmed, low or anxious
- You are worried about how you are treating your children
- You are using alcohol or other things to cope
- Your relationship is under serious strain

Parenting programmes, family support services and talking therapies can all help. If you are worried you might harm your child, or that your child is at risk, seek help straight away. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Deater-Deckard, K. (2004). Parenting Stress. Yale University Press.',
      'Winnicott, D. W. (1953). Transitional objects and transitional phenomena. International Journal of Psychoanalysis, 34, 89 to 97.',
      'Tronick, E. & Gold, C. M. (2020). The Power of Discord. Little, Brown Spark.',
    ],
  },
  'caring-for-someone': {
    subtopic: 'Caring for others',
    summary: 'Caring for someone you love, whether a parent, partner, child or friend, can be meaningful and exhausting. Your wellbeing matters too, and looking after yourself is part of caring well.',
    sections: [
      {
        heading: 'What it is',
        body: `A carer is anyone who looks after a family member, partner or friend who needs help because of illness, disability, mental health difficulties, addiction or older age. Many carers do not think of themselves as carers; they see it as just what you do for someone you love.

Caring can include practical help such as shopping, cooking, personal care, medication and appointments, as well as emotional support and constant worry. It can be full-time or alongside work, and it can last weeks or decades.`,
      },
      {
        heading: 'Why it takes a toll',
        body: `Caring often brings a mix of love, purpose, frustration, grief and exhaustion. Carers are more likely than others to experience stress, anxiety, depression and physical health problems. This is not because they are weak, but because caring is demanding, often unrelenting, and frequently done with little support or recognition.

Carers may also grieve the person they knew, the relationship they had, or the life they planned. They may feel guilty for wanting a break, angry about the situation, or resentful of others who do not help.`,
      },
      {
        heading: 'How it shows up',
        body: `You might notice:
- Constant tiredness, even after sleep
- Feeling you have no time for yourself
- Irritability, resentment or guilt
- Losing touch with friends or hobbies
- Worrying all the time about the person you care for
- Neglecting your own health appointments
- Feeling invisible, as if no one asks how you are

If you recognise yourself here, it is a sign you need more support, not that you are failing.`,
      },
      {
        heading: 'Things to try',
        body: `Recognise yourself as a carer. Identifying as a carer can open the door to support, such as carer's assessments, financial help, respite care and carers' groups.

Ask for a carer's assessment. In many places, carers have a right to an assessment of their own needs, which can lead to practical support. Your local council or carers' organisation can tell you more.

Share the load. Make a list of tasks and ask family, friends or services to take on specific ones. People often want to help but do not know what to do. The "What I carry" exercise in the Toolkit helps you see what you are doing and what you could share.

Take regular breaks. Even short breaks matter. Ask about respite care, day centres or sitting services, so you can rest without worrying.

Keep something for yourself. Protect at least one thing that is just for you: a walk, a class, time with a friend.

Look after your own health. Go to your own appointments, eat regularly and try to sleep. Tell your GP you are a carer.

Allow mixed feelings. Love, resentment, grief and guilt can all exist together. Having difficult feelings does not make you a bad carer.`,
      },
      {
        heading: 'An example',
        body: `Priya cares for her husband, who had a stroke two years ago and now needs help with most daily tasks. She also works part-time. She has stopped seeing friends, rarely sleeps through the night, and feels guilty when she gets frustrated with him. When her doctor asked how she was, she burst into tears.

Her doctor referred her for a carer's assessment, which led to a carer coming in two mornings a week. She joined an online group for stroke carers and found others who understood. Her son agreed to take over the weekly shopping, and she started a Thursday evening walk with a friend. She still finds it hard, but she no longer feels completely alone.

This is a composite example.`,
      },
      {
        heading: 'Young carers',
        body: `Many children and young people care for a parent, sibling or relative. Young carers may help with housework, personal care, medication or emotional support. Caring can affect their schooling, friendships and wellbeing.

If you are a young carer, or know one, there is support available, including young carers' groups and help through schools. Telling a teacher can make a big difference.`,
      },
      {
        heading: 'Common myths',
        body: `"Taking a break means I do not care enough." Breaks help you keep caring for longer, and they are good for the person you care for too.

"I should be able to manage on my own." Caring is demanding, and most carers need support from others and from services.

"Getting angry or resentful means I am a bad person." These feelings are common among carers and are a sign of how much you are carrying.

"Nobody else can do it properly." Others may do things differently, but sharing tasks can protect both you and the person you care for.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a carers' organisation if:
- You feel constantly exhausted, low or anxious
- Your own health is suffering
- You feel you cannot carry on
- You are worried about the safety of the person you care for, or yourself

If you feel unsafe, overwhelmed or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Pinquart, M. & Sörensen, S. (2003). Differences between caregivers and noncaregivers in psychological health and physical health: a meta-analysis. Psychology and Aging, 18(2), 250 to 267.',
      'National Institute for Health and Care Excellence (2020). Supporting adult carers (NG150).',
    ],
  },
};

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'co-parenting': [
    {
      heading: 'New partners',
      body: `New relationships after separation can stir up strong feelings for everyone. A former partner may feel hurt, jealous or worried about a new adult around their children. Children may feel disloyal, anxious or resentful.

It often helps to:
- Wait until a new relationship is stable before introducing children
- Let your co-parent know before the children meet a new partner, as a courtesy
- Introduce new partners gradually, in short, relaxed settings
- Keep discipline with the parent, not the new partner, especially at first
- Reassure children that a new partner is not replacing their other parent

If your former partner has a new partner, try to focus on how your children are treated, rather than on your own feelings about the relationship. Those feelings are understandable and are best worked through with friends or a therapist, away from the children.`,
    },
    {
      heading: 'Common myths',
      body: `"Co-parenting means being friends with my ex." It means working together well enough for your children. Some parents become friendly; many keep things businesslike, and that is fine.

"Children need exactly equal time." What children need most is stability, warmth and low conflict. The right arrangement depends on their age, needs and practicalities.

"If my ex parents differently, I need to fix it." Unless children are unsafe, different rules at different homes are usually manageable for children.

"Children are resilient, so they will be fine." Many children do adapt well, but they still need support, reassurance and protection from conflict to do so.`,
    },
  ],
  'blended-families': [
    {
      heading: 'Stepsiblings and new babies',
      body: `Blending families often means children who did not choose each other suddenly sharing a home, parents and attention. Stepsiblings may get on well, compete, or simply tolerate each other. Differences in age, rules and routines can add tension.

Some things that help:
- Give each child some private space, even a small corner, that is theirs
- Keep some one-to-one time between each parent and their own children
- Avoid comparing children or expecting instant friendships
- Be fair and consistent with rules across all children in the home

A new baby can bring joy, and also worry for older children, who may fear being pushed aside or feel they now belong less. Involve them in age-appropriate ways, reassure them of their place in both families, and keep up special time with them.`,
    },
    {
      heading: 'Working with the other household',
      body: `Most stepfamilies are linked to at least one other household, where children spend time with their other parent. Tension between households is one of the biggest sources of stress in blended families.

It helps to:
- Keep communication about arrangements between the two biological parents, where possible
- Avoid criticising the other household in front of the children
- Allow time for children to adjust when they move between homes
- Be flexible where you can about important events, such as birthdays and holidays

Children do best when the adults around them, in both homes, treat each other with at least basic respect.`,
    },
  ],
  'parenting-when-stretched-thin': [
    {
      heading: 'Parenting with your own history',
      body: `Becoming a parent often brings back memories and feelings from your own childhood. You may find yourself saying things your parents said, reacting more strongly than you expected, or feeling sad or angry about what you did or did not receive. This is common, and it can be an opportunity for healing.

If you grew up with criticism, harshness or neglect, you may be working hard to parent differently without a model of how. That takes extra energy. Some things that help:
- Notice moments when your reaction feels bigger than the situation, and pause
- Be gentle with yourself; changing patterns across generations takes time
- Read about or learn calm, warm parenting approaches
- Talk with a therapist, especially if your own childhood was traumatic

Every time you repair a rupture with your child, you are giving them something you may not have had.`,
    },
    {
      heading: 'Supporting a stretched parent',
      body: `If someone you know is a stretched parent:
- Offer specific help, such as school pick-ups, a meal, or an hour of childcare
- Avoid unsolicited advice or comparisons with other children
- Ask how they are, not just how the children are
- Notice if they seem low or overwhelmed, and gently encourage them to get support

Small acts of help can lift a great deal of pressure.`,
    },
  ],
  'caring-for-someone': [
    {
      heading: 'Caring for someone with mental illness or addiction',
      body: `Caring for someone with a mental health condition or addiction brings its own challenges. Their needs may change from day to day, and you may worry about their safety. You may feel shut out by services because of confidentiality, or blamed for the difficulties. The person may not want help, or may not see that they need it.

It can help to:
- Learn about their condition from reliable sources
- Ask services what information they can share with you, and tell them what you know; confidentiality does not stop them listening to you
- Agree a plan with the person, when they are well, for what to do if things get worse
- Set limits on what you can do, and stick to them where possible
- Connect with support for families, such as carers' groups or family support services for addiction

You cannot fix someone else's illness or addiction. Looking after yourself is not abandoning them.`,
    },
    {
      heading: 'When caring changes or ends',
      body: `Caring can end in different ways: the person recovers, moves into residential care, or dies. Each brings its own mix of feelings, which can include relief, grief, guilt, emptiness and loss of purpose.

When the person moves into care, carers often feel guilt, even when it was the right decision. You are still caring, in a different way.

When the person dies, carers may grieve both the person and the caring role. Daily routines suddenly change, and it can take time to rebuild a sense of who you are. Bereavement support, carers' organisations and time with others who understand can help.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_5) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
for (const [id, rewrite] of Object.entries(FAMILY_REWRITES)) {
  const extra = MORE[id];
  if (!extra) continue;
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
