import type { LibraryGuide } from './libraryGuides';

/**
 * Intimacy, separation anxiety and retirement. The intimacy read is plain
 * health education: consent comes first and nothing is explicit. Research
 * sections state only what the listed sources report.
 */
export const CLOSENESS_GUIDES: LibraryGuide[] = [
  {
    id: 'intimacy-and-closeness',
    category: 'relationships',
    subtopic: 'Closeness and distance',
    title: 'Intimacy: when closeness or sex becomes difficult',
    summary: 'Wanting more than your partner, wanting less, or not wanting to be touched at all: many people live with this in silence. It is rarely about one thing, and it can be talked about.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What intimacy is',
        body: `Intimacy is the feeling of being close, known and safe with someone. Sex can be part of it, and does not have to be. It is also a hand on your back as you wash up, a joke that only two people understand, or telling someone the thing you are ashamed of.

A couple can have sex and feel far apart, or have none and be very close. The question that matters is whether it feels right for the people in it.`,
      },
      {
        heading: 'What can change it',
        body: `- Tiredness, stress, money worries, caring and small children
- Resentment, criticism or arguments that never end
- Depression, anxiety, grief or shame about your body
- Pregnancy, birth, menopause and ageing
- Pain, illness, disability or surgery
- Medicines, including some antidepressants, and medicines for blood pressure and hormones
- Alcohol and other drugs
- Past abuse or assault, even many years ago
- A betrayal, or feeling watched and judged
- Messages you grew up with about sex being dirty, a duty or a test

Desire also differs from person to person. Some people feel it out of nowhere. Others feel it only after they are relaxed and already close. Some people feel little or no sexual desire, and are content that way. Asexual people do not need to be fixed.`,
      },
      {
        heading: 'How it can feel',
        body: `If you want more, you may feel rejected, unattractive, or like a nuisance for asking. If you want less, you may feel guilty, broken or under pressure, and begin to avoid even a hug in case it leads somewhere.

Many couples fall into the same loop: one asks, the other pulls back, the first asks more or stops asking, and both feel alone. The loop is the problem, and not either person.`,
      },
      {
        heading: 'What the research says',
        body: `Sexual difficulties are linked with the rest of life. A large survey in Britain, with more than 15,000 people aged 16 to 74, found that lower sexual function went with depression, poorer health, getting older, and being unhappy in the relationship. It also went with finding it hard to talk about sex with a partner. A problem in bed often begins somewhere else.

More is not always better. Across studies with more than 30,000 people, those in relationships who had sex more often reported greater wellbeing, but only up to about once a week. Beyond that there was no clear gain. These studies show averages, and cannot say what causes what. They do not set a target for you.`,
      },
      {
        heading: 'Consent comes first',
        body: `You can say no to any touch, at any time, with anyone, including someone you are married to. You can change your mind halfway. You do not owe a reason.

A yes given because you are afraid, because you will be punished with silence or anger, or because you have been worn down, is not a free yes. If you are pressured, forced, or frightened of what happens when you refuse, that is sexual abuse or coercion. It is not a difference in desire. The advice below is for relationships where both people feel safe.`,
      },
      {
        heading: 'Things to try',
        body: `Talk with your clothes on. Choose a walk or a car journey, and not the moment after a refusal. Begin with "I miss you" before "You never".

Take sex off the table for a while. Agree a few weeks with no expectation of it. Many couples find that a hug becomes safe again when it is only a hug.

Rebuild small touch. Hold hands, sit close, kiss goodbye for longer than a second, if you both like it.

Say what helps and what stops you. Each finish two sentences: "I feel closer to you when…" and "I close up when…" Listen without defending yourself.

Look at the whole week. If one person does the night feeds, the washing and the worrying, desire may need a rota more than it needs candles.

Make a yes, no and maybe list. Write it separately, and compare only what you both want to share.

Ask for a medicine review. Do not stop a medicine by yourself. There may be another choice.`,
      },
      {
        heading: 'An example',
        body: `Nadia and Sam had not had sex for a year. Sam believed that Nadia no longer found him attractive. Nadia had pain since the birth of their son, and had begun going to bed early so that she would not have to explain.

One evening Sam said, "I do not need it to change tonight. I would like to know what it is like for you." She cried, and told him about the pain. A doctor referred her to a pelvic health physiotherapist. For two months they agreed that touch would lead nowhere.

It came back slowly, and differently. What they both say mattered most was the evening when neither of them was to blame.

This is a composite example.`,
      },
      {
        heading: 'If you are single or dating',
        body: `Fear of closeness is common after being hurt, after illness, or when you have little experience. You can go at your own pace. You can say, "I like you, and I take time." The answer you get tells you a lot.

You do not have to share your history early. If something affects your safety or theirs, such as an infection, tell them before sex.`,
      },
      {
        heading: 'Common myths',
        body: `"Healthy couples have sex often." Happy couples differ enormously.

"If you loved me, you would want me." Desire is affected by sleep, stress, hormones, health and safety. Love is only one part.

"Men always want it." Men lose desire too, and often feel unable to say so.

"Talking about it kills the mood." Silence usually does more damage.

"It is over at a certain age." Many people have satisfying intimacy late in life.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor if sex is painful, if you bleed during or after it, if you have trouble with erections or a sudden loss of desire, or if you are worried about an infection. Trouble with erections can be an early sign of heart or blood vessel problems, so it is worth checking.

A therapist who works with sex and relationships can help you alone or as a couple. A trauma therapist can help if closeness brings back something that happened.

If someone is forcing or pressuring you, or you do not feel safe, please contact a sexual or domestic violence service, or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Talk about sex and closeness', to: '/tools?tool=intimacy-talk' },
    talkPrompt: 'Closeness has become difficult for me and I am not sure how to talk about it.',
    faq: [
      { q: 'Is it normal to lose interest in sex in a long relationship?', a: 'It is common for desire to rise and fall. Tiredness, stress, health, medicines, resentment and life changes all play a part. It becomes a problem when it troubles one or both of you.' },
      { q: 'How often do couples have sex?', a: 'It varies widely, and there is no healthy number. In studies, wellbeing rose with frequency up to about once a week on average. What matters is whether it feels right for both of you.' },
      { q: 'What if we want different amounts of sex?', a: 'Talk away from the bedroom, take pressure off for a while, and look at tiredness, pain and resentment. Nobody should have sex out of fear or duty. A sex and relationship therapist can help.' },
    ],
    references: [
      'Mitchell, K. R. et al. (2013). Sexual function in Britain: findings from the third National Survey of Sexual Attitudes and Lifestyles (Natsal-3). The Lancet, 382(9907), 1817 to 1829.',
      'Muise, A., Schimmack, U. & Impett, E. A. (2016). Sexual frequency predicts greater well-being, but more is not always better. Social Psychological and Personality Science, 7(4), 295 to 302.',
    ],
  },
  {
    id: 'separation-anxiety',
    category: 'anxiety',
    alsoIn: [{ category: 'relationships', subtopic: 'Closeness and distance' }, { category: 'parenting', subtopic: 'Parenting stress' }],
    title: 'Separation anxiety, in adults and children',
    summary: 'It is natural to miss people. Separation anxiety is when being apart brings such fear that you, or your child, begin to arrange life so that it never happens. Adults have it too, and it can get better.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Separation anxiety is a strong fear of being away from someone you are attached to, or of something happening to them while you are apart. For babies and toddlers it is a normal stage. It becomes a problem when it is much stronger than you would expect for someone's age, lasts for weeks or months, and gets in the way of school, work, sleep or friendships.

In adults, the person is often a partner, a child or a parent. It is easy to miss, because it can look like love, worry or control.`,
      },
      {
        heading: 'How it can show up in adults',
        body: `- Imagining accidents when someone is late
- Needing many calls or messages, and panicking when a reply does not come
- Following someone's location on your phone through the day
- Turning down trips, jobs or nights out
- Trouble sleeping alone
- Headaches, sickness or a racing heart before a goodbye
- Picking an argument just before they leave
- Staying in a relationship because being alone feels impossible`,
      },
      {
        heading: 'How it can show up in children',
        body: `- Crying, clinging or anger at the door, long after others have settled
- Tummy aches and headaches on school mornings, and not at weekends
- Questions such as "What if you die?"
- Refusing to sleep alone, or coming into your bed each night
- Not going to parties, clubs or sleepovers
- Phoning from school to be collected`,
      },
      {
        heading: 'Why it happens',
        body: `Usually several things join together:
- A sensitive or anxious temperament, or anxiety in the family
- A real loss, illness, accident, separation or move
- Trauma, war, or being parted from family through migration
- Bullying, or a hard change at school or work
- A relationship where someone really is unreliable

The fear is kept going by what we do to calm it. Each time you check, cancel or collect early, you feel relief. Your brain learns that being apart was dangerous, and that checking saved the day.`,
      },
      {
        heading: 'What the research says',
        body: `Surveys of nearly 39,000 adults in 18 countries found that about 5 in 100 had met the description of separation anxiety disorder at some time in their life. In more than four in ten of them it began after the age of 18. So it is not only a childhood problem, and it does not mean that you never grew up.

It was more likely in people who had hard experiences in childhood or traumatic events in their life. It often came with other anxiety or mood conditions.`,
      },
      {
        heading: 'Things to try as an adult',
        body: `Write down the prediction. "He is late, so he has crashed." Then write what happened. After ten of these, read the list.

Make one agreement about contact. For example, a message on arrival and a call at eight. Agree it when you are calm, and let it be enough.

Lengthen the gap. If you check every ten minutes, wait for fifteen, and then twenty-five. The aim is to find out that the fear can fall without checking.

Build a ladder. List times apart from the easiest to the hardest, such as an hour in a café, an evening, a night. Repeat each until it is duller, and then move up.

Fill the space with something that needs you. A class, a recipe, a friend. Waiting by the phone feeds fear.

Leave well. One hug, a clear goodbye, and go. Long goodbyes tell the body that something terrible is about to happen.`,
      },
      {
        heading: 'Helping a child',
        body: `Take the fear seriously, and show that you believe they can do it: "I know that this is hard, and I know that you can do it. I will be here at three." Keep the goodbye short, warm and the same every day. Never slip away without telling them.

Practise in small steps. Ten minutes with a grandparent, then an hour. Praise the trying, and not only the success. A small object from home can help younger children.

Keep your promise about when you will be back. Stay calm if you can, because children read your face.

Work with the school early. Agree who will meet your child at the gate. Long absences usually make the return harder. Check too whether something at school is wrong, such as bullying, or learning or sensory difficulties.`,
      },
      {
        heading: 'An example',
        body: `When Elena's partner travelled for work, she slept with the lights on and rang him before every flight. He began to hide his trips to avoid arguments, which made her trust him less.

They planned together. He would tell her every date. She would get one message when he landed, and not track the flight. The first night she rang her sister and watched three films. The fourth trip was dull, which she had never expected.

In therapy she talked about her father, who left for work when she was eight and did not come home. The fear made sense. It did not need to run her marriage.

This is a composite example.`,
      },
      {
        heading: 'If your partner is anxious when you are apart',
        body: `Be reliable, and do not promise to be reachable at every moment. Answering forty messages may feel kind, but it teaches the fear to grow. Say, "I love you. I will ring at eight, as we agreed."

Anxiety is not permission to control. If someone demands your location, stops you from seeing people, or threatens you or themselves when you leave, that may be abuse. Take threats of self-harm seriously by calling for help, and not by giving up your freedom.`,
      },
      {
        heading: 'Common myths',
        body: `"Only children have it." Many adults do, and it can begin in adulthood.

"It proves how much I love them." Love can be great without fear.

"A clingy child has been spoiled." Anxiety is not bad behaviour or bad parenting.

"Children should be left to cry it out at school." They do best with small steps, warmth and a clear plan.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek help if the fear has lasted for weeks, causes panic, keeps you or your child from school, work or sleep, or is harming a relationship. Cognitive behavioural therapy, which includes gradual steps, is commonly used for anxiety in children and adults. For a child, start with your doctor or the school.

New clinginess in a child after contact with a certain person or place can be a sign that something has happened. Ask gently, and get advice.

If you cannot bear being apart so much that you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Build your fear ladder', to: '/tools?tool=fear-first-ladder' },
    talkPrompt: 'I get very anxious when I am apart from someone I love.',
    faq: [
      { q: 'Can adults have separation anxiety?', a: 'Yes. In surveys of 18 countries, about 5 in 100 adults had experienced separation anxiety disorder, and for more than four in ten of them it began after the age of 18.' },
      { q: 'At what age is separation anxiety normal?', a: 'It is a usual stage for babies and toddlers. Get advice if it is much stronger than in other children of the same age, lasts for weeks, or stops your child from going to school or sleeping.' },
      { q: 'How do I stop panicking when my partner is away?', a: 'Agree on a simple plan for contact, write down what you fear and then what really happened, and lengthen the time between checks. If panic continues, therapy can help.' },
    ],
    references: [
      'Silove, D. et al. (2015). Pediatric-onset and adult-onset separation anxiety disorder across countries in the World Mental Health Survey. American Journal of Psychiatry, 172(7), 647 to 656.',
    ],
  },
  {
    id: 'retirement',
    category: 'life-transitions',
    subtopic: 'Big changes',
    title: 'Retirement: who you are when work ends',
    summary: 'You may have counted down to it, or had it decided for you. Retirement gives back your time, and can take away structure, company and a ready answer to "What do you do?"',
    minutes: 5,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Retirement is often spoken of as a date. It is better understood as a change that takes a year or several. Some people stop in one day. Others cut their hours, go back part-time, care for grandchildren or a partner, or find that they cannot afford to stop.

It might also come early, through illness, redundancy or caring for someone. If you did not choose it, you may have a loss to deal with as well as a new life to build.`,
      },
      {
        heading: 'How it can feel',
        body: `- Relief, lightness, sleeping without an alarm
- A long holiday feeling that runs out after a few months
- Missing people, being needed, or being good at something
- Not knowing what day it is
- Guilt for not enjoying it, when others would love to be in your place
- Worry about money and health
- Irritation at home, when two people suddenly share every lunch
- Thoughts about age and death that work used to keep quiet`,
      },
      {
        heading: 'What work was giving you',
        body: `Pay is only one part. Work may also have given you a rhythm, people to talk to, a reason to get dressed, a sense of skill, status, movement, and time away from home.

Write down each of these, and give it a score for how much you miss it. This shows you what to replace. If you miss people, a garden will not be enough. If you miss solving problems, coffee mornings may bore you.`,
      },
      {
        heading: 'What the research says',
        body: `For many people the news is good. A review of 22 studies that followed people over time found strong evidence that retirement had a good effect on mental health. For physical and general health the results pointed in different directions.

People also do not all follow one path. A study that tracked retirees over time found three patterns of wellbeing living side by side, and not one shared experience. If a friend is glowing and you are struggling, neither of you is doing it wrong.`,
      },
      {
        heading: 'Things to try',
        body: `Give the week some bones. Choose two or three fixed points, such as swimming on Tuesday and lunch with a friend on Thursday. Leave the rest open.

Allow an empty season. You do not need a grand project in the first month. Rest, and notice what you are drawn to.

Try things for four visits. The first time in any group is awkward. Decide after the fourth.

Keep a use for your skills. Teach someone, sit on a committee, mend things, help at a school. Agree on your hours first, because retired people are easily asked for too much.

Talk about lunch. If you live with someone, agree on time together, time apart, who cooks, and which space belongs to whom.

Keep people of different ages in your life. It protects you from losing everyone at once, and from talking only about knees.

Find a new sentence. "I used to be a nurse, and now I am learning to paint badly" is a complete answer.`,
      },
      {
        heading: 'An example',
        body: `Joseph, 66, drove a bus for thirty years. His colleagues gave him a watch, and for two months he was happy. By autumn he was driving the old route in his own car, in the mornings, without telling his wife.

He worked out what he missed: getting up with a purpose, and saying good morning to eighty people. A community transport service needed drivers for two mornings a week, taking older people to appointments. On the other days he learned to be bored, which he had not done since he was a boy.

He says that retirement did not begin on the day of the watch. It began the following spring.

This is a composite example.`,
      },
      {
        heading: 'If money is the worry',
        body: `Find out what you will really have each month, before you guess. Many countries have free and independent advice about pensions and benefits. Check that you receive everything you are entitled to.

Be careful with anyone who contacts you out of the blue about a pension or an investment, or who asks you to decide today. Talk to someone you trust before you sign anything.`,
      },
      {
        heading: 'If your partner has retired',
        body: `You may have lost your quiet house, or gained a person who is low and does not say so. Talk about what you both expected. Encourage their own friendships and interests, and protect yours.

If you are still working, try not to hand over a list of jobs every morning. If they are struggling, "What do you miss most?" is a kinder question than "What are you going to do all day?"`,
      },
      {
        heading: 'Common myths',
        body: `"Retirement is one long holiday." Holidays feel good partly because they end.

"You go downhill once you stop." For mental health, the research points the other way for many people.

"You should know what you want to do." Many people find out by trying.

"It is too late to make friends." It takes repeated time in the same place, at any age.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to a doctor or therapist if you feel low or lose interest in things for more than two weeks, sleep or eat badly, drink more than you used to, or have stopped seeing people. Depression later in life is common, is not a normal part of ageing, and can be treated.

See a doctor too if you or others notice changes in your memory.

If you feel that your life is over, or you are a burden, please tell someone today. If you have thoughts of ending your life, use Get help now.`,
      },
    ],
    tryIt: { label: 'Open When work ends', to: '/tools?tool=change-retire-redundant' },
    talkPrompt: 'I have retired, or I am about to, and I am not sure who I am without work.',
    faq: [
      { q: 'Is it normal to feel depressed after retiring?', a: 'Mixed feelings are common, and many people miss structure and company. If you feel low on most days for more than two weeks, see a doctor or therapist, because depression can be treated.' },
      { q: 'How long does it take to adjust to retirement?', a: 'There is no set time. Some people settle quickly, and others need a year or more. Having a few fixed points in the week and replacing what you miss most can help.' },
      { q: 'How do I find purpose after retirement?', a: 'List what work gave you besides money, and choose what you miss most. Then try small things that give you the same, and give each of them about four visits before you decide.' },
    ],
    references: [
      'van der Heide, I., van Rijn, R. M., Robroek, S. J. W., Burdorf, A. & Proper, K. I. (2013). Is retirement good for your health? A systematic review of longitudinal studies. BMC Public Health, 13, 1180.',
      'Wang, M. (2007). Profiling retirees in the retirement transition and adjustment process: examining the longitudinal change patterns of retirees\' psychological well-being. Journal of Applied Psychology, 92(2), 455 to 474.',
    ],
  },
];
