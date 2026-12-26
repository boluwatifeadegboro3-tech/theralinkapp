import type { LibraryGuide } from './libraryGuides';

/**
 * Family patterns: what passes between generations, codependency, siblings and
 * children leaving home. Research sections state only what the listed sources
 * report. Each read names the point where a pattern is really harm, and sends
 * people to human help there.
 */
export const FAMILY_GUIDES: LibraryGuide[] = [
  {
    id: 'intergenerational-trauma',
    category: 'relationships',
    subtopic: 'Family',
    alsoIn: [{ category: 'trauma-informed', subtopic: 'Childhood experiences' }],
    title: 'Intergenerational trauma: what families pass down',
    summary: 'Pain that was never spoken about can still shape how a family loves, argues, worries and stays silent. Seeing where a pattern began can help you decide what stops with you.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Intergenerational trauma describes how the effects of overwhelming events in one generation can reach the next, even when the children were not there. The events may have happened to a whole community, such as war, genocide, slavery, colonisation, famine or forced migration. They may also have happened inside one family, such as abuse, a sudden death, addiction or a child being taken away.

It is not a diagnosis, and it does not mean you are damaged. It is a way of understanding why a family may live as if a danger is still present, long after it has passed.`,
      },
      {
        heading: 'How it is passed on',
        body: `Most of what is passed on travels through ordinary daily life:
- Silence. Children sense that something happened and that they must not ask, so they fill the gap with their own fears.
- Closeness and comfort. A parent who is numb, frightened or easily overwhelmed may love their child deeply and still struggle to soothe them.
- Rules for staying safe. "Trust no one", "Do not draw attention" or "Never waste anything" may once have protected lives.
- Reactions. Children learn what is dangerous by watching how adults respond.
- Conditions. Poverty, racism, displacement and poor housing can continue across generations. The harm is then not only a memory, it is still happening.

You may have heard that trauma is passed on through genes. Scientists are studying whether severe stress changes how genes are switched on or off, but this has not been shown to carry trauma from human parents to their children. Your biology is not a sentence.`,
      },
      {
        heading: 'Signs you might notice',
        body: `These can have many causes, so treat them as questions rather than proof:
- A subject everyone avoids, or a story that changes when you ask about it
- Feeling responsible for a parent's happiness from an early age
- Guilt about resting, enjoying yourself or having an easier life
- Strong fear of conflict, waste, authority or separation that seems bigger than your own experience explains
- Feelings treated as weakness, or as a danger to the family
- Hearing yourself repeat words you promised never to say
- Pride in your family's survival alongside anger about what it cost you`,
      },
      {
        heading: 'What the research says',
        body: `The effects are real for some families, and far from certain. A review of 32 groups of Holocaust survivors' children, more than 4,000 people, found no general sign of passed-on trauma among those living ordinary lives. It appeared mainly in people who were already seeking help for other stresses. The researchers saw this as evidence of resilience.

A review of 142 studies on childhood maltreatment did find that parents who were maltreated were more likely to have children who were maltreated. The link was modest. Being hurt as a child raises a risk, but it does not decide what kind of parent you will be.

Survivors' families carry strengths as well as pain: loyalty, humour, faith, skill, and the knowledge of how to begin again.`,
      },
      {
        heading: 'Things to try',
        body: `Draw a simple family map. Put down three generations if you can. Beside each person, note major events and one thing they taught you about feelings, money, trust or love. Leave gaps where you do not know.

Separate the rule from its reason. Choose one family rule and finish these sentences: "This rule once protected us from…", "Today it costs me…", "The version I want to keep is…"

Ask with care, if it is safe. You could begin with everyday life: "What was your home like when you were ten?" Let the person stop whenever they want. A relative's silence may be the way they cope, and you do not have a right to every detail.

Notice whose alarm is ringing. When a reaction feels too big, ask: "Is this about now, or is this older than me?" Then look for one fact about the present, such as who is with you or what choice you have.

Choose one thing to do differently. Apologise to a child after shouting. Say "I am sad today, and it is not your fault." Rest without explaining. Small actions repeated often are how a pattern changes.

Keep what is good. Cook the food, learn the language, tell the stories of courage. Healing does not mean leaving your family or your culture behind.`,
      },
      {
        heading: 'An example',
        body: `Amara, 34, could not throw food away and became furious when her son left his dinner. Her grandmother had lived through a famine during a war. Nobody spoke of it, only that "waste is a sin."

An aunt eventually told her a little of what had happened. Amara understood that the anger at the table had begun as terror. She kept the respect for food, and let go of the shouting. Now she serves smaller portions, and lets her son say when he is full. On one evening a year the family cooks her grandmother's favourite dish and talks about her.

This is a composite example.`,
      },
      {
        heading: 'If you are a parent',
        body: `You do not need a perfect childhood, or perfect calm, to raise a secure child. What helps is noticing when things go wrong and coming back to repair them.

You can tell children the truth in a size that fits them: "Grandad lived through something frightening, so loud noises upset him. You did not cause it, and you do not need to fix it." Simple words are usually less frightening than a silence.

If you are afraid you might hurt your child, or you already have, reach out today to a doctor, a parenting helpline or children's services. Asking for help is a way of protecting them.`,
      },
      {
        heading: 'Common myths',
        body: `"It explains everything about me." It may explain a part. Your own experiences, temperament and choices matter too.

"Naming it means blaming my parents." You can understand what they carried, love them, and still say that something hurt you.

"I have to know the whole story to heal." Many families' records and memories are lost. You can work with how the pattern shows up now.

"The cycle always repeats." It does not. Being hurt raises the risk, but many people who were hurt never pass that harm on.`,
      },
      {
        heading: 'When to look for more support',
        body: `A therapist can help you explore family history at a pace you can manage. You may want one who works with trauma, or who understands your culture, faith or community's history. It is fair to ask about this before you begin.

Consider support if:
- You have flashbacks, nightmares or feel far away from yourself
- Learning about the past has left you distressed or unable to function
- Family patterns are affecting your children or your relationship
- Someone in your family is being hurt now

Go gently with your searching if you feel overwhelmed. If you are in danger or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open The role you play in your family', to: '/tools?tool=family-old-roles' },
    talkPrompt: 'I think something painful from earlier generations still affects my family, and I want to understand my part in it.',
    faq: [
      { q: 'Can trauma be passed down through genes?', a: 'Scientists are studying this, but it has not been shown in humans that trauma passes to children in this way. Most of what is passed on travels through relationships, silence, habits and living conditions, which can change.' },
      { q: 'How do I break a family cycle?', a: 'Start with one pattern. Name what it once protected people from, what it costs now, and one small thing you will do differently. Repeating that action matters more than getting it right every time.' },
      { q: 'Is intergenerational trauma a diagnosis?', a: 'No. It is a way of describing how the effects of trauma can reach later generations. A professional may still diagnose and treat something related, such as post-traumatic stress or depression.' },
    ],
    references: [
      'Yehuda, R. & Lehrner, A. (2018). Intergenerational transmission of trauma effects: putative role of epigenetic mechanisms. World Psychiatry, 17(3), 243 to 257.',
      'van IJzendoorn, M. H., Bakermans-Kranenburg, M. J. & Sagi-Schwartz, A. (2003). Are children of Holocaust survivors less well-adapted? A meta-analytic investigation of secondary traumatization. Journal of Traumatic Stress, 16(5), 459 to 469.',
      'Madigan, S. et al. (2019). Testing the cycle of maltreatment hypothesis: meta-analytic evidence of the intergenerational transmission of child maltreatment. Development and Psychopathology, 31(1), 23 to 51.',
    ],
  },
  {
    id: 'codependency',
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    alsoIn: [{ category: 'addiction-and-recovery', subtopic: 'Family and friends' }],
    title: 'Codependency: when caring for someone means losing yourself',
    summary: 'Caring deeply is not a problem. It becomes painful when another person\'s mood, choices or crises decide how you feel, what you do and whether you are allowed to rest.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Codependency is an everyday word for a pattern where your life becomes organised around another person's needs, moods or problems, and your own fade into the background. The word grew out of support for families affected by alcohol. It is now used about partners, parents, adult children and friends.

It is not a medical diagnosis, and experts do not fully agree on what it means. One review of published definitions found four ideas that kept returning: focusing on others, sacrificing yourself, trying to control what other people do, and holding down your own feelings.

Use the word only if it helps you. It should never be used to blame someone for being loyal, for caring for an ill relative, or for surviving abuse.`,
      },
      {
        heading: 'How it can show up',
        body: `You might recognise some of these:
- You check the other person's mood before you know your own
- You feel guilty, anxious or useless when you are not needed
- You cover up, pay, apologise or make excuses for them
- You say "It is fine" while resentment builds
- You give advice, reminders or warnings again and again, and feel desperate when nothing changes
- You have dropped friends, interests or plans without quite deciding to
- You cannot easily answer the question "What do you want?"
- Being alone feels worse than being unhappy together`,
      },
      {
        heading: 'Care or codependency?',
        body: `The difference is rarely how much you do. It is whether you still have a choice, and whether you are still there.

In mutual care, both people can say no. Help is given freely, needs move in both directions over time, and each person carries the results of their own choices.

In a codependent pattern, saying no feels dangerous or cruel. Help is given out of fear, one person's needs nearly always come first, and one person keeps absorbing the results of the other's choices.

Some relationships are uneven for good reason, such as caring for a baby or a seriously ill partner. That is not codependency, but you still deserve rest and support.

Culture matters too. Many families value putting the group first. The question is not whether you are independent enough, it is whether your health and safety count as well.`,
      },
      {
        heading: 'Where it can come from',
        body: `For many people this pattern was once a sensible answer to a hard situation. If a parent was unwell, drinking, violent or unpredictable, watching their mood may have kept you safer. If you were praised mainly for being helpful, being needed may have come to feel the same as being loved.

It can also begin in adulthood. Living with someone's addiction or serious illness can slowly shrink a life, whoever you were before. Researchers who study families affected by addiction describe relatives as ordinary people under long and severe stress, not as part of the problem.`,
      },
      {
        heading: 'What the research says',
        body: `Research on codependency is limited, partly because people measure it in different ways. It is best treated as a description of a pattern rather than a proven disorder.

A small, detailed study interviewed eight people from support groups in the UK who saw themselves as codependent. They described it as something complex but real that touched many parts of their lives. A study that size can show us what an experience is like. It cannot tell us how common it is.

There is much stronger agreement that living with a relative's addiction can harm your own health, and that family members deserve help in their own right, whether or not the other person changes.`,
      },
      {
        heading: 'Things to try',
        body: `Pause before you rescue. When you feel the pull to step in, ask: "Did they ask? Can they do this themselves? What happens to me if I do it?" You can still choose to help.

Sort what is yours. Make two lists: "Mine" and "Theirs". Your words, time, money and safety belong on yours. Their drinking, moods, job and apologies belong on theirs.

Practise small wants. Choose the film. Say which food you prefer. Being able to name a small preference makes larger needs easier to find.

Change a promise into a limit. "You must stop drinking" depends on them. "I will not lend money, and I will leave the room if you are drunk" depends on you.

Expect guilt, and wait. Guilt often comes when you do something new, not only when you do something wrong. See how it feels the next day.

Rebuild one part of your life outside the relationship. One friend, one class or one hour a week that is not about them.`,
      },
      {
        heading: 'An example',
        body: `Daniel, 45, phoned his brother's workplace whenever he was too hungover to go in. He paid two of his debts and slept with his own phone under the pillow. When his partner asked what he wanted for his birthday, he could not think of anything.

At a group for families, someone asked, "Who looks after you?" Daniel began with one change: he would no longer phone the workplace. He told his brother beforehand, kindly and once. The first time was awful, and he sat with a friend while it passed. His brother was angry, then dealt with it himself.

Daniel still loves his brother and still drives him to appointments. He also plays football on Thursdays again.

This is a composite example.`,
      },
      {
        heading: 'If the relationship is not safe',
        body: `If you give way because you are afraid of what the other person will do, this is not codependency. Being threatened, hit, watched, cut off from people or controlled through money is abuse, and it is not caused by how you love.

Setting a limit with an abusive person can increase the danger. Please speak to a domestic abuse service before you confront them or leave, so that you can plan safely. If you are in immediate danger, call emergency services.

If the person you care for relies on alcohol or some medicines every day, stopping suddenly can be dangerous. Encourage them to speak to a doctor, rather than trying to make them stop at home.`,
      },
      {
        heading: 'Common myths',
        body: `"Codependent people are weak." Many are extremely capable. They have often held a family together.

"If I stop helping, I stop loving them." You can love someone and let them meet the results of their own choices.

"The answer is to need nobody." The aim is relationships where both people can need, give and say no.

"I have to leave to change." Some people do. Others change the pattern while staying. When you are safe, you can take your time to decide.`,
      },
      {
        heading: 'When to look for more support',
        body: `Therapy can help you understand where the pattern began and practise something different. Groups for families affected by addiction, such as Al-Anon and similar services, can help you feel less alone. Counselling for couples may help when both people feel safe and want to change. It is not recommended where there is abuse.

Consider support if:
- You feel low, anxious or exhausted most of the time
- You have lost touch with nearly everyone else
- You use alcohol, food or work to cope
- You cannot imagine who you are without this person

If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Boundary builder', to: '/tools?tool=boundary-builder' },
    talkPrompt: 'I think I lose myself looking after someone else, and I am not sure where caring ends.',
    faq: [
      { q: 'Is codependency a mental illness?', a: 'No. It is not a medical diagnosis. It describes a pattern of putting someone else\'s needs, moods or problems first until your own fade. You can get help with it without a diagnosis.' },
      { q: 'How do I stop being codependent?', a: 'Begin small. Pause before rescuing, sort what is yours from what is theirs, name small wants, and set one limit that depends on your own actions. Expect guilt at first, and have someone to talk to.' },
      { q: 'What is the difference between caring and codependency?', a: 'In mutual care both people can say no and needs move in both directions over time. In a codependent pattern, saying no feels frightening and one person\'s needs nearly always come first.' },
    ],
    references: [
      'Dear, G. E., Roberts, C. M. & Lange, L. (2004). Defining codependency: a thematic analysis of published definitions. In S. Shohov (Ed.), Advances in Psychology Research, Volume 34 (pp. 189 to 205). Nova Science Publishers.',
      'Bacon, I., McKay, E., Reynolds, F. & McIntyre, A. (2020). The lived experience of codependency: an interpretative phenomenological analysis. International Journal of Mental Health and Addiction, 18(3), 754 to 771.',
      'Orford, J., Velleman, R., Natera, G., Templeton, L. & Copello, A. (2013). Addiction in the family is a major but neglected contributor to the global burden of adult ill-health. Social Science and Medicine, 78, 70 to 77.',
    ],
  },
  {
    id: 'adult-sibling-conflict',
    category: 'relationships',
    subtopic: 'Family',
    title: 'Conflict with a brother or sister',
    summary: 'Few people know how to hurt or comfort you like a sibling. Old roles, favouritism and caring for parents can keep adults in arguments that began in childhood.',
    minutes: 7,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Sibling conflict in adulthood can be loud, such as arguments and insults. It can also be quiet: short replies, a cold group chat, or years of polite distance. It may be with a brother, sister, half-sibling, step-sibling or someone you were raised beside.

You did not choose each other, and you may have needed the same attention from the same tired adults. That is a lot of history for one phone call to carry.`,
      },
      {
        heading: 'Why it happens',
        body: `Arguments are often about one thing on the surface and another underneath. Common causes include:
- Favouritism, now or in childhood, whether or not a parent meant it
- Old roles, such as the responsible one, the difficult one or the baby
- Unequal care of an ageing or ill parent
- Money, loans, property and inheritance
- A partner who is not accepted
- Different memories of the same home. One child's strict parent may have been another child's frightening one
- Different values, faith, politics or ways of raising children
- Something serious that has never been acknowledged

A good question is: "What does this argument say about my place in this family?"`,
      },
      {
        heading: 'How it can feel',
        body: `You may feel twelve years old within minutes of walking through the door. You might also notice:
- Anger that is stronger than the event seems to deserve
- Envy, and shame about the envy
- Dread before birthdays, holidays or hospital visits
- Loneliness, because friends say "But they are your sister"
- Grief for the closeness you wanted, or once had
- Being pulled in as a messenger or a judge between others`,
      },
      {
        heading: 'What the research says',
        body: `A study of 708 adult children from 274 families looked at how they saw their mothers' favouritism. Siblings were less close where there was a favourite, and it did not matter which of them it was. Being the favourite did not protect the relationship. Memories of favouritism in childhood were linked with tension between siblings more strongly than favouritism now.

Aggression between siblings is not always harmless rivalry. In a national survey in the United States, children who had been attacked, threatened or had their things destroyed by a sibling in the past year showed more distress. This was true separately from any bullying by other children. If this happened to you, it makes sense that it mattered.`,
      },
      {
        heading: 'Things to try',
        body: `Decide what you want before you talk. Do you want an apology, a practical agreement, more closeness, or less contact? One conversation can rarely do all four.

Speak from now. "When I organised all of Mum's appointments this month, I felt alone with it. Could you take Thursdays?" is easier to answer than "You have always been selfish."

Allow two memories. "I remember it differently, and I believe that it hurt you" lets both of you keep your own story.

Step out of the role. If you always fix, wait. If you always joke, say one serious thing. If you always give in, ask for time to think.

Stop using a messenger. Speak directly, and decline to carry messages: "I would rather you told her yourself."

Write down agreements about parents and money. List the tasks, who does each one, what it costs and when you will look at it again. A sibling who lives far away can still make calls, handle forms or pay for help.

Pause when it gets too hot. "I want to sort this out, and I am too angry now. I will ring you tomorrow at six." Then do ring.`,
      },
      {
        heading: 'An example',
        body: `Sofia, 50, visited their father every day. Her brother Luca, 46, lived abroad and sent suggestions. She called him useless, and he stopped answering.

With some help, Sofia worked out that she wanted two things: a free weekend each month, and for someone to notice. She wrote, "I am worn out and I miss having a brother in this." Luca admitted that he felt guilty, and shut out by how capable she was. They agreed that he would pay for a carer one weekend a month and ring their father every evening.

They still disagree about plenty. But the arguments are now about their father's care, and not about who was loved more.

This is a composite example.`,
      },
      {
        heading: 'If you were hurt by a sibling',
        body: `Repeated violence, threats, humiliation or any sexual contact that was forced, frightening or involved a clear difference in age or power is abuse, even if both of you were children. Many people were told it was "just fighting". You are allowed to take it seriously now.

You do not have to confront them, forgive them or attend events with them. A specialist service for survivors, or a therapist who works with trauma, can help you decide what you want.

If a child is being hurt by a sibling now, separate and protect them, and ask a doctor, school or children's services for help. Both children need support.`,
      },
      {
        heading: 'Closeness, distance or a break',
        body: `Not every sibling relationship becomes close, and it does not have to. You might choose one of these:
- Close, with regular honest contact
- Friendly but limited, such as birthdays and practical news
- Contact only about a parent's care
- A break, with or without a date to think again
- No contact, where contact keeps causing harm

You can change your mind later. If you are thinking about a break, "Family estrangement: when you are not in contact" in the Library may help.`,
      },
      {
        heading: 'Common myths',
        body: `"Real siblings are always close." Many are fond but distant, and many are neither.

"Our parents treated us all the same." Parents may have tried to. Children can still have lived through very different childhoods in one house.

"It is too late to change it." A single change in how one person responds can shift a long pattern, though it cannot guarantee how the other will act.

"The eldest should sort it out." Birth order is not a job.`,
      },
      {
        heading: 'When to look for more support',
        body: `A therapist can help you untangle the past from the present. A family mediator can help with practical disputes, such as care or property, when everyone feels safe to take part. For wills, loans and legal responsibility for a parent, get independent legal advice.

Consider support if:
- The conflict affects your sleep, mood or other relationships
- You are caring for a parent and close to exhaustion
- Contact brings back frightening memories

If someone is threatening you or you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Communication scripts', to: '/tools?tool=communication-templates' },
    talkPrompt: 'My brother or sister and I keep clashing, and I want to think about what I need from them.',
    faq: [
      { q: 'Why do adult siblings fight?', a: 'The argument is often about more than its subject. Old roles, favouritism, unequal care of parents, money and different memories of the same home are common causes.' },
      { q: 'How do I deal with a sibling who does not help with our parents?', a: 'Ask for one clear task rather than general help, put the agreement in writing, and include things that can be done from far away. If they still refuse, plan around what they will really do and look for outside support.' },
      { q: 'Is it normal not to be close to my siblings?', a: 'Yes. Some siblings are close, many are fond but distant, and some are not in contact. What matters is whether the arrangement is safe and feels right for you.' },
    ],
    references: [
      'Suitor, J. J., Sechrist, J., Plikuhn, M., Pardo, S. T., Gilligan, M. & Pillemer, K. (2009). The role of perceived maternal favoritism in sibling relations in midlife. Journal of Marriage and Family, 71(4), 1026 to 1038.',
      'Gilligan, M., Stocker, C. M. & Conger, K. J. (2020). Sibling relationships in adulthood: research findings and new frontiers. Journal of Family Theory and Review, 12(3), 305 to 320.',
      'Tucker, C. J., Finkelhor, D., Turner, H. & Shattuck, A. (2013). Association of sibling aggression with child and adolescent mental health. Pediatrics, 132(1), 79 to 84.',
    ],
  },
  {
    id: 'empty-nest',
    category: 'life-transitions',
    subtopic: 'Big changes',
    alsoIn: [{ category: 'parenting', subtopic: 'Parenting stress' }, { category: 'relationships', subtopic: 'Family' }],
    title: 'Empty nest: when your children leave home',
    summary: 'You worked for years towards this moment, and it can still ache. Pride, relief, sadness and a strange quiet can all live in the same house while you find out what comes next.',
    minutes: 7,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `"Empty nest" describes the time after a child, often the last one, moves out. They may leave for study, work, a partner or military service, or go to live with their other parent. The name makes it sound like one event. For most families it is a slow change, with packed boxes, visits, washing brought home, and sometimes a move back.

It is not an illness. It is a change in daily life, in identity and in a relationship that is still going on.`,
      },
      {
        heading: 'How it can feel',
        body: `There is no correct reaction. You might notice:
- Sadness in ordinary places, such as the supermarket aisle with their favourite cereal
- Relief, freedom or excitement, and guilt about them
- Worry about whether they are safe, eating or lonely
- Restlessness at the times that used to be busy
- Feeling unneeded, or unsure how to introduce yourself
- Tension with a partner, or shyness at being alone together again
- Envy of other parents whose children live close by

If you feel mostly fine, you do not love your child any less.`,
      },
      {
        heading: 'Why it can hit hard',
        body: `Parenting fills time, but it also gives shape, company and a clear answer to "What are you for?" When it changes quickly, several losses can arrive together.

It may be harder if:
- You raised your children alone, or caring for them was your main work
- Your child left after conflict, or earlier than you expected
- They have a disability or a health condition, and you are worried about their support
- You moved countries, and your children were your main link with where you live
- Menopause, retirement, a separation or a parent's illness is happening at the same time
- In your family or culture, children usually stay until they marry, and people have opinions about it`,
      },
      {
        heading: 'What the research says',
        body: `The idea that most parents fall apart is not well supported. A review of the research reported that few parents described loneliness or a deep sense of loss once their children had left.

One study followed a group of women for 18 years and found that satisfaction with their marriage tended to rise in middle age. The move to an empty nest was part of that. It was not because couples spent more time together, but because they enjoyed the time more. This was a small study of one group of women, so it will not describe everyone.

Averages can hide people who are having a hard time. If you are one of them, nothing is wrong with you.`,
      },
      {
        heading: 'Things to try',
        body: `Mark the ending. Cook a last weekday dinner, write them a letter or take a photograph of the messy room before you tidy it. Endings are easier to carry when someone notices them.

Agree how you will keep in touch. Ask, "What would suit you?" A call on Sundays and messages when there is news may work better than checking every day. Let some silence mean that they are busy.

Move from manager to adviser. When they ring with a problem, try: "Do you want ideas, or do you want me to listen?" Letting them solve it shows that you trust them.

Plan the empty hour. Find the time of day that hurts most and put something there: a walk, a class, a neighbour, music while you cook for fewer people.

Ask what waited. Write down ten things you stopped, postponed or were once curious about. Choose the smallest and do it this week.

Meet your partner again, if you have one. Leave the children out of one conversation a day. Ask something you do not know the answer to.

Leave big decisions for a while, if you can. Selling the home or ending a relationship may be right, but a few months can help you see clearly.`,
      },
      {
        heading: 'An example',
        body: `When Grace's youngest left for university, she cleaned the oven three times in a week. She had raised two children on her own, and six o'clock, when the door used to bang, was the worst part of the day. She rang her daughter each evening, and the calls became shorter and shorter.

They agreed on Wednesdays and Sundays instead. Grace filled the other evenings carefully at first: a choir on Mondays, and dinner with a neighbour whose sons had also gone. She cried in the car after the first rehearsal. By spring, her daughter was ringing to ask how the concert went.

The room is still there. So is the ache, on some days. It is not the only thing in the house now.

This is a composite example.`,
      },
      {
        heading: 'If it did not go as planned',
        body: `They came back. Moving home again is common and does not mean either of you failed. Agree early about money, chores, guests and privacy, as you would with any adult.

They left in anger. Send one short, warm message without a demand: "I love you, and I would like to talk when you are ready." Then give them room.

They have not left, and you wish they had. You can love them and want your own life. Talk about a plan with steps, not a sudden date.

You worry that they are not coping. Ask directly how they are sleeping, eating and spending their days. If you think they may harm themselves, ask about it plainly and get help straight away.`,
      },
      {
        heading: 'Common myths',
        body: `"Only mothers feel it." Fathers, step-parents, grandparents and carers can feel it too.

"A good parent would be heartbroken." Sadness is not a measure of love, and nor is relief.

"My job is over." The daily work changes. Adult children often still want warmth, interest and someone who is glad to hear from them.

"Keeping busy will cure it." Activity helps, but feelings also need a little room.`,
      },
      {
        heading: 'When to look for more support',
        body: `Sadness usually comes and goes, and eases as a new routine grows. Please speak to a doctor or therapist if, for more than two weeks:
- You feel low or lose interest in things most of the day
- You are not sleeping or eating as usual
- Worry about your child takes over the day
- You are drinking more in order to cope

Support can also help if the quiet has shown you problems in a relationship, or brought back an earlier loss. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open What you are leaving and gaining', to: '/tools?tool=change-loss-and-gain' },
    talkPrompt: 'My child has left home and I am not sure who I am or what to do with the quiet.',
    faq: [
      { q: 'How long does empty nest sadness last?', a: 'It varies. For many people it comes in waves and eases as new routines grow. If low mood lasts most of the day for more than two weeks, speak to a doctor or therapist.' },
      { q: 'How often should I contact my child after they leave home?', a: 'Ask them what would suit you both and agree a simple rhythm, such as one call a week with messages in between. Expect it to change as they settle.' },
      { q: 'Why do I feel relieved that my children have left?', a: 'Raising children is demanding work, and relief when it eases is natural. You can feel relieved, proud and sad at the same time.' },
    ],
    references: [
      'Bouchard, G. (2014). How do parents react when their children leave home? An integrative review. Journal of Adult Development, 21(2), 69 to 79.',
      'Gorchoff, S. M., John, O. P. & Helson, R. (2008). Contextualizing change in marital satisfaction during middle age: an 18-year longitudinal study. Psychological Science, 19(11), 1194 to 1200.',
      'Mitchell, B. A. & Lovegreen, L. D. (2009). The empty nest syndrome in midlife families: a multimethod exploration of parental gender differences and cultural dynamics. Journal of Family Issues, 30(12), 1651 to 1670.',
    ],
  },
];
