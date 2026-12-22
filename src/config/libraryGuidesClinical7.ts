import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 7: addiction and recovery. Non-judgemental, harm-reduction aware, and
 * clear about when medical help is needed (withdrawal, overdose).
 */
export const CLINICAL_GUIDES_7: LibraryGuide[] = [
  {
    id: 'drug-use',
    category: 'addiction-and-recovery',
    subtopic: 'Alcohol and drugs',
    title: 'When drug use is becoming a problem',
    summary: 'Whether it is cannabis, cocaine, pills or something else, use can slowly move from choice to need. Noticing the shift early, without shame, makes change easier, and support works.',
    minutes: 8,
    sections: [
      {
        heading: 'If someone may have overdosed',
        body: `Call emergency services straight away if someone is unresponsive, cannot be woken, has slow or stopped breathing, blue or grey lips, chest pain, a seizure, very high temperature, or is extremely confused or agitated. Stay with them, put them in the recovery position if they are breathing, and tell responders what was taken if you know. In many places, naloxone can reverse an opioid overdose; ask a pharmacy or drug service how to get it.

If you are worried about your safety right now, please use Get help now.`,
      },
      {
        heading: 'What it is',
        body: `Drug use exists on a spectrum, from occasional use to dependence. Problems are less about the substance itself and more about the effect it has on your life: your health, mood, relationships, work, money and safety.

Signs that use may be becoming a problem include:
- Using more, or more often, than you meant to
- Trying to cut down and finding it hard
- Spending a lot of time getting, using or recovering
- Cravings or strong urges
- Continuing despite problems with health, relationships or work
- Needing more to get the same effect (tolerance)
- Feeling unwell when you stop (withdrawal)

Commonly used drugs include cannabis, cocaine, ecstasy (MDMA), ketamine, amphetamines, opioids such as heroin or painkillers, benzodiazepines, and new psychoactive substances. Prescription medicines can also be misused.`,
      },
      {
        heading: 'Why it happens',
        body: `People use drugs for many reasons: to have fun, to fit in, to feel confident, to escape pain, boredom or stress, to sleep, or to cope with trauma or mental health difficulties. Drugs act on the brain's reward system, releasing chemicals that make us feel good. Over time, the brain adapts, so you need more to get the same effect and feel worse without it.

Some people are more vulnerable to problems, including those with a family history of addiction, trauma or adversity in childhood, mental health conditions such as anxiety, depression or ADHD, and those who start using young.

Addiction is not a moral failing or a lack of willpower. It is a health condition, influenced by biology, psychology and circumstances.`,
      },
      {
        heading: 'Things to try',
        body: `Get curious, not critical. Notice when, where, with whom and why you use. Patterns often become clear: after work, at weekends, when anxious, with certain friends.

Set a clear goal. Some people want to stop completely; others want to cut down or use more safely. Being clear about your goal helps you plan. If you are physically dependent on drugs such as benzodiazepines, opioids or high-dose alcohol alongside drugs, do not stop suddenly without medical advice, as withdrawal can be dangerous.

Plan for triggers. Identify the people, places, feelings and times that lead to use, and plan what to do instead. The "Relapse prevention plan" exercise in the Toolkit helps with this.

Ride out cravings. Cravings rise and fall like waves, usually peaking within about 20 to 30 minutes. Distract yourself, move, call someone, or use urge surfing: noticing the craving without acting on it.

Change your environment. Delete dealer contacts, avoid places where you used, and spend time with people who support your goals.

Look after the underlying reasons. If you use to cope with anxiety, low mood, trauma or loneliness, those need support too.

If you do use, reduce the risks. Avoid using alone, avoid mixing substances (especially with alcohol, opioids or benzodiazepines), start low and go slow, and know the signs of overdose.`,
      },
      {
        heading: 'An example',
        body: `Dan, 28, started using cocaine at weekends with friends. Over two years, it became Thursday to Sunday, and he was spending most of his wages on it. He felt anxious and low during the week, argued with his girlfriend, and missed work on Mondays. He told himself he could stop whenever he wanted, but every attempt lasted only a few days.

He spoke to his GP, who referred him to a local drug service. His keyworker helped him see his patterns: payday, Friday drinks and certain friends. He deleted his dealer's number, arranged for part of his wages to go into a separate account, and started going to the gym on Friday evenings. He joined a mutual support group. He had a lapse at a wedding, but used his plan to get back on track rather than giving up. A year on, he has not used for eight months.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Support for drug problems includes:
- Drug and alcohol services, which offer assessment, keyworker support, and harm reduction advice
- Talking therapies, such as cognitive behavioural therapy and motivational interviewing
- Medication, for example opioid substitution treatment for opioid dependence, or supervised detox where withdrawal needs medical care
- Mutual support groups, such as Narcotics Anonymous, SMART Recovery and others
- Residential rehabilitation for some people

Many services are free and confidential. You do not have to stop completely before getting help.`,
      },
      {
        heading: 'Common myths',
        body: `"You have to hit rock bottom before you can change." Getting help earlier is easier and often more successful.

"Cannabis is harmless." Cannabis can be harmful for some people, especially with heavy or daily use, young age, or high-strength products. It is linked to dependence, anxiety and, in some people, psychosis.

"Addiction is a choice." Using may start as a choice, but dependence changes the brain and makes stopping very hard.

"Relapse means treatment failed." Relapse is common in recovery and is a chance to learn, not a reason to give up.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a local drug service if:
- You are finding it hard to cut down or stop
- Drug use is affecting your health, relationships, work or money
- You have withdrawal symptoms when you stop
- You are using to cope with your mental health

If you experience chest pain, seizures, hallucinations, or thoughts of harming yourself, seek emergency help straight away or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Relapse prevention plan', to: '/tools?tool=relapse-plan' },
    talkPrompt: 'I am worried about how much I am using drugs.',
    faq: [
      { q: 'How do I know if my drug use is a problem?', a: 'Signs include using more than you meant to, finding it hard to cut down, cravings, needing more for the same effect, withdrawal, and continuing despite problems with health, relationships or work.' },
      { q: 'Is it safe to stop using drugs suddenly?', a: 'For some drugs, such as benzodiazepines, opioids and alcohol, stopping suddenly can be dangerous. Speak to a doctor or drug service first.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2007). Drug misuse in over 16s: psychosocial interventions (CG51).',
      'Volkow, N. D., Koob, G. F. & McLellan, A. T. (2016). Neurobiologic advances from the brain disease model of addiction. New England Journal of Medicine, 374(4), 363 to 371.',
      'Miller, W. R. & Rollnick, S. (2013). Motivational Interviewing (3rd ed.). Guilford Press.',
      'Di Forti, M. et al. (2019). The contribution of cannabis use to variation in the incidence of psychotic disorder across Europe. The Lancet Psychiatry, 6(5), 427 to 436.',
    ],
  },
  {
    id: 'gambling',
    category: 'addiction-and-recovery',
    subtopic: 'Gambling',
    title: 'When gambling stops being fun',
    summary: 'Gambling can quietly take over, especially with online betting and apps always in your pocket. Problem gambling is treatable, and there are practical ways to put barriers in place.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Gambling means risking money or something of value on an uncertain outcome: sports betting, casino games, slot machines, scratch cards, lotteries, poker, online casinos, and some features in video games such as loot boxes.

For most people, gambling is occasional and affordable. For some, it becomes harmful: gambling more than they can afford, chasing losses, hiding it from others, and feeling unable to stop. This is sometimes called problem gambling or gambling disorder. It affects not only the person gambling but often their family, finances and work.`,
      },
      {
        heading: 'Why it is so hard to stop',
        body: `Gambling affects the brain's reward system in a similar way to drugs. Wins, and even near misses, release dopamine, which makes you want to keep going. Because wins are unpredictable, the brain stays hooked, waiting for the next one.

Several thinking traps keep gambling going:
- Chasing losses: "If I keep going, I can win it back"
- The gambler's fallacy: "I have lost five times, so I am due a win"
- Illusion of control: believing skill or rituals can influence chance
- Remembering wins and forgetting losses

Online gambling and betting apps make it available 24 hours a day, often with bonuses and adverts designed to keep you playing.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs of harmful gambling include:
- Spending more money or time than you intended
- Chasing losses
- Borrowing money, selling things or using savings to gamble
- Lying to family or friends about gambling
- Feeling restless or irritable when not gambling
- Gambling to escape problems or difficult feelings
- Missing work, family events or responsibilities
- Feeling guilt, shame or anxiety about gambling

Problem gambling is linked to high levels of debt, relationship breakdown, depression and suicidal thoughts. If you are having thoughts of ending your life, please seek help immediately.`,
      },
      {
        heading: 'Things to try',
        body: `Put up barriers. Barriers work because they slow you down when urges hit. Options include:
- Self-exclusion schemes, which block you from gambling websites, apps and venues
- Gambling-blocking software on your phone and computer
- Asking your bank to block gambling transactions, which many banks offer
- Giving a trusted person control of your finances for a while
- Unsubscribing from gambling emails and unfollowing betting accounts

The "Gambling barriers" exercise in the Toolkit helps you plan which barriers to use.

Know your triggers. Paydays, sports events, boredom, stress, loneliness or alcohol often trigger gambling. Plan alternative activities for these times.

Delay urges. When you feel the urge, wait 30 minutes. Distract yourself, go for a walk, or call someone. Urges usually pass.

Face the numbers. Work out how much you have spent and lost. This can be painful, but it helps break the illusion that you are close to winning back.

Get debt advice. Free, confidential debt advice services can help you deal with money problems. Avoid borrowing to cover gambling debts.

Talk to someone. Telling a trusted person, or a gambling helpline, can reduce shame and help you stay accountable.`,
      },
      {
        heading: 'An example',
        body: `Chris, 34, started betting on football with friends. When he downloaded betting apps, he began placing bets every day, then playing online casino games at night. He hid losses from his partner and took out loans to cover them. When his partner found the statements, he felt overwhelming shame.

He called a gambling helpline and was referred to a treatment service offering CBT. He signed up to a self-exclusion scheme, installed blocking software, and asked his bank to block gambling payments. His partner took over the household finances for a year. He joined a peer support group and started playing five-a-side football instead of watching games with betting apps. It has been hard, and he has had urges, but he has not gambled for over a year and is paying off his debts.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Treatment for gambling problems often includes cognitive behavioural therapy, which helps with thinking traps, triggers and urges. Specialist gambling treatment services, helplines, peer support groups such as Gamblers Anonymous, and debt advice are available in many countries, often free. Some people benefit from treatment for co-occurring depression, anxiety or other addictions.`,
      },
      {
        heading: 'For family and friends',
        body: `Gambling often affects the whole family, through debt, lies and broken trust. If someone you love has a gambling problem:
- Protect your own finances, for example by separating accounts
- Avoid lending money or paying their debts, which can keep gambling going
- Talk calmly about your concerns and the impact on you
- Encourage them to seek help, and get support for yourself too

Many gambling support services offer help for family members.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek support if:
- You cannot stop or cut down
- Gambling is causing debt, lies or relationship problems
- You feel anxious, low or ashamed about gambling
- You have thoughts of ending your life

Gambling helplines, specialist treatment services and your GP can help. If you are thinking about ending your life, please use Get help now straight away.`,
      },
    ],
    tryIt: { label: 'Open Gambling barriers', to: '/tools?tool=gambling-barriers' },
    talkPrompt: 'My gambling is getting out of control and I am worried.',
    faq: [
      { q: 'How do I stop gambling online?', a: 'Barriers help: self-exclusion schemes, blocking software, bank gambling blocks, and handing control of finances to someone you trust for a while. Treatment and support groups also work.' },
      { q: 'Is gambling addiction real?', a: 'Yes. Gambling disorder is recognised in international diagnostic manuals and affects the brain\'s reward system similarly to drug addiction.' },
    ],
    references: [
      'Potenza, M. N. et al. (2019). Gambling disorder. Nature Reviews Disease Primers, 5, 51.',
      'Cowlishaw, S. et al. (2012). Psychological therapies for pathological and problem gambling. Cochrane Database of Systematic Reviews, 11.',
      'Wardle, H. et al. (2020). Problem gambling and suicidal thoughts, suicide attempts and non-suicidal self-harm in the UK. BMC Public Health, 20, 1236.',
    ],
  },
  {
    id: 'gaming-and-phone-use',
    category: 'addiction-and-recovery',
    subtopic: 'Screens and gaming',
    title: 'Gaming, phones and scrolling: when screens take over',
    summary: 'Most screen use is fine. But when gaming, scrolling or being online starts crowding out sleep, people and the rest of life, small changes to how your devices are set up can make a real difference.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Phones, games, social media and streaming are part of everyday life, and most use is harmless or even helpful: connection, relaxation, creativity and fun. Problems arise when use becomes compulsive and starts to crowd out other parts of life.

Gaming disorder is recognised by the World Health Organization. It involves impaired control over gaming, giving it priority over other activities, and continuing despite negative consequences, for at least a year. Many people do not meet this threshold but still feel their screen use is out of balance, for example with endless scrolling, checking or binge-watching.`,
      },
      {
        heading: 'Why it is so hard to put down',
        body: `Many apps and games are deliberately designed to keep you engaged. Features include:
- Infinite scroll and autoplay, which remove natural stopping points
- Notifications and likes, which provide unpredictable rewards
- Streaks, daily rewards and limited-time events
- Loot boxes and in-game purchases
- Social pressure from online friends or teams

Screens can also be a way to escape stress, loneliness, boredom or low mood. They offer instant relief, which makes them easy to reach for, but can leave you feeling worse afterwards.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs that screen use may be out of balance include:
- Losing track of time, staying up late or losing sleep
- Feeling restless, irritable or anxious when you cannot use your phone or play
- Neglecting work, study, relationships, exercise or hobbies
- Checking your phone constantly, even during conversations or at night
- Using screens to avoid difficult feelings or tasks
- Spending more money than intended on games or apps
- Trying to cut down and not managing to`,
      },
      {
        heading: 'Things to try',
        body: `Notice your patterns. Check your screen time settings. When, where and why do you use most? What do you feel just before you reach for your phone?

Change the environment, not just willpower. Small changes make a big difference:
- Turn off non-essential notifications
- Move tempting apps off your home screen, or delete them
- Use app timers and downtime settings
- Charge your phone outside the bedroom
- Use greyscale mode, which makes screens less appealing
- Log out of apps after each use

The "Screen reset" exercise in the Toolkit helps you choose which changes to try.

Create stopping points. Decide in advance how long you will play or scroll, and set a timer. Finish at the end of a level or episode rather than starting a new one.

Replace, do not just remove. Plan activities that meet the same needs: connection, relaxation, achievement or excitement. For example, meeting friends in person, sport, music or creative projects.

Protect sleep. Avoid screens for at least half an hour before bed where possible. Lack of sleep makes everything harder.

Look at what you are avoiding. If screens are an escape from stress, anxiety, loneliness or low mood, those deserve attention too.`,
      },
      {
        heading: 'An example',
        body: `Aisha, 22, a university student, was gaming until 4am most nights. She missed morning lectures, stopped seeing friends outside the game, and felt anxious when she was not playing. She tried to cut down but kept going back, especially when stressed about assignments.

With support from her university counselling service, she noticed she gamed most when anxious about coursework. She set up downtime on her console after midnight, moved her console out of her bedroom, and started studying with a friend in the library during the day. She kept gaming at weekends with friends, which she enjoyed. Her sleep improved, she caught up with her studies, and the anxiety eased.

This is a composite example.`,
      },
      {
        heading: 'For parents',
        body: `If you are worried about a child's or teenager's screen use:
- Talk with them, with curiosity rather than criticism, about what they enjoy
- Agree on family rules together, such as no phones at meals or in bedrooms at night
- Model the habits you want to see
- Use parental controls appropriately for their age
- Encourage a balance of activities, including time outdoors and with friends
- Watch for signs of distress, bullying or withdrawal, which may need support

Taking devices away suddenly can cause conflict. Gradual, agreed changes tend to work better.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Screen use is affecting your sleep, work, study, relationships or health
- You cannot cut down despite trying
- You are using screens to escape low mood, anxiety or other difficulties
- You are spending money you cannot afford on games or apps

Your GP, a counsellor, or specialist services for gaming or internet problems can help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Screen reset', to: '/tools?tool=screen-reset' },
    talkPrompt: 'I spend too much time on my phone or gaming and I want to cut down.',
    faq: [
      { q: 'Is gaming addiction real?', a: 'Yes. The World Health Organization recognises gaming disorder, involving loss of control, prioritising gaming over other activities and continuing despite harm. Most gamers do not have it.' },
      { q: 'How can I spend less time on my phone?', a: 'Change the environment: turn off notifications, use app timers, move apps off your home screen, charge your phone outside the bedroom, and plan activities to replace scrolling.' },
    ],
    references: [
      'World Health Organization (2019). ICD-11: 6C51 Gaming disorder.',
      'Király, O. et al. (2020). Preventing problematic internet use during the COVID-19 pandemic: consensus guidance. Comprehensive Psychiatry, 100, 152180.',
      'Hunt, M. G. et al. (2018). No more FOMO: limiting social media decreases loneliness and depression. Journal of Social and Clinical Psychology, 37(10), 751 to 768.',
    ],
  },
  {
    id: 'compulsive-sexual-behaviour',
    category: 'addiction-and-recovery',
    subtopic: 'Sex and porn',
    title: 'When sex or porn feels out of control',
    summary: 'Some people find that sexual behaviour or porn use becomes compulsive and causes distress. It is more common than people think, it is treatable, and shame usually makes it worse, not better.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Compulsive sexual behaviour is a pattern of being unable to control intense sexual urges or behaviours, leading to significant distress or problems in daily life. The World Health Organization recognises it as compulsive sexual behaviour disorder. It might involve porn use, masturbation, sex with multiple partners, paying for sex, online sexual activity or other behaviours.

Having a high sex drive, enjoying sex or watching porn are not problems in themselves. What matters is whether you feel in control, whether the behaviour causes harm to you or others, and whether it fits your own values. Moral or religious disapproval alone does not mean someone has this condition.`,
      },
      {
        heading: 'Why it happens',
        body: `Like other compulsive behaviours, sexual behaviour can activate the brain's reward system, and it can become a way to cope with difficult feelings such as stress, loneliness, boredom, anxiety, shame or low mood. Over time, the behaviour can become an automatic response to these feelings.

Contributing factors may include trauma, attachment difficulties, mental health conditions, ADHD, and easy access to online content. For some people, it overlaps with other addictive behaviours.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs that sexual behaviour may be compulsive include:
- Repeatedly trying and failing to cut down
- Spending large amounts of time on sexual thoughts or behaviour
- Continuing despite harm to relationships, work, finances or health
- Using sexual behaviour to escape difficult feelings
- Feeling intense shame or distress afterwards
- Needing more extreme content or riskier behaviour over time
- Neglecting responsibilities or relationships

Shame is common, and it often keeps the cycle going: feeling bad leads to seeking relief through the behaviour, which leads to more shame.`,
      },
      {
        heading: 'Things to try',
        body: `Approach it with compassion. Shame tends to fuel compulsive behaviour. Speaking to yourself kindly, while still taking responsibility, makes change more likely.

Identify triggers. Notice the times, places, feelings and situations that come before the behaviour, such as being alone late at night, feeling stressed or lonely, or after an argument.

Plan alternatives. For each trigger, plan something else to do: call a friend, go for a walk, exercise, have a shower, or use a different coping skill.

Put barriers in place. Content filters, keeping devices out of the bedroom, and accountability with a trusted person can help.

Ride out urges. Urges rise and fall. Notice them, breathe, and delay acting for 20 to 30 minutes.

Address what lies underneath. If you are using sexual behaviour to cope with stress, loneliness, trauma or low mood, those need care too.

The "Relapse prevention plan" exercise in the Toolkit can help you map triggers, warning signs and alternatives.`,
      },
      {
        heading: 'An example',
        body: `Sam, 39, had been watching porn for hours most nights for years, often when stressed or lonely after his marriage ended. He felt unable to stop, was sleeping badly and falling behind at work, and felt deep shame. He worried there was something wrong with him.

He found a therapist who specialised in compulsive sexual behaviour. They worked on identifying his triggers, mostly loneliness and stress late at night, and building other ways to cope. He installed filters, started charging his laptop in the kitchen, and joined a local walking group to meet people. His therapist also helped him work through grief about his marriage and the shame he had carried since adolescence. Progress was uneven, but over months the behaviour reduced and he felt more in control.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Therapy is the main treatment. Approaches include cognitive behavioural therapy, acceptance and commitment therapy, and psychodynamic or trauma-focused therapy where relevant. Group programmes and peer support can help reduce shame and isolation. In some cases, medication may be considered, especially if depression, anxiety or obsessive-compulsive symptoms are present.

It can help to find a therapist trained in sexual health or compulsive sexual behaviour, who works without judgement.`,
      },
      {
        heading: 'Relationships and partners',
        body: `Compulsive sexual behaviour can deeply affect partners, particularly if it involved secrecy or infidelity. Partners may feel betrayed, hurt, angry, or question their own worth. They deserve support in their own right.

Couples therapy, alongside individual therapy, can help some couples rebuild trust, though this takes time and honesty. Partners may also benefit from their own therapy or support groups.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek support if:
- You cannot control sexual behaviour despite wanting to
- It is causing harm to your relationships, work, finances or health
- You feel intense shame, low mood or anxiety about it
- You are taking sexual health risks

Sexual health clinics can offer testing and advice. If you have thoughts of harming yourself, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Relapse prevention plan', to: '/tools?tool=relapse-plan' },
    talkPrompt: 'I feel like my sexual behaviour or porn use is out of control.',
    faq: [
      { q: 'Is porn addiction real?', a: 'The World Health Organization recognises compulsive sexual behaviour disorder, which can include porn use. Watching porn is not a problem in itself; what matters is loss of control and harm.' },
      { q: 'How do I stop compulsive porn use?', a: 'Identify triggers, plan alternatives, put barriers such as filters in place, ride out urges, and address underlying feelings. Therapy can help.' },
    ],
    references: [
      'World Health Organization (2019). ICD-11: 6C72 Compulsive sexual behaviour disorder.',
      'Kraus, S. W. et al. (2018). Compulsive sexual behaviour disorder in the ICD-11. World Psychiatry, 17(1), 109 to 110.',
      'Grubbs, J. B. et al. (2019). Moral incongruence and pornography use: a critical review and integration. Archives of Sexual Behavior, 48(2), 397 to 415.',
    ],
  },
  {
    id: 'relapse-prevention',
    category: 'addiction-and-recovery',
    subtopic: 'Recovery',
    title: 'Staying on track: relapse prevention',
    summary: 'Recovery from any addiction is rarely a straight line. Knowing your warning signs, planning for risky moments and responding kindly to slips makes long-term change far more likely.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Relapse prevention is a set of skills and plans that help you maintain changes you have made to drinking, drug use, gambling or other compulsive behaviours. It was developed in the 1980s and remains one of the most widely used approaches in addiction treatment.

A key idea is that relapse is a process, not a single event. It often starts long before the first drink, bet or use, with changes in thinking, feelings and behaviour. Recognising those early signs gives you a chance to act.`,
      },
      {
        heading: 'Lapse versus relapse',
        body: `A lapse is a single slip: one drink, one bet, one use. A relapse is a return to the old pattern.

Lapses are common, especially in early recovery. How you respond to a lapse matters more than the lapse itself. If you think, "I have blown it, I might as well carry on", a lapse can quickly become a relapse. This is sometimes called the abstinence violation effect. If instead you think, "That was a slip. What can I learn from it?", you are much more likely to get back on track.`,
      },
      {
        heading: 'Warning signs',
        body: `Relapse often begins with:
- Emotional changes: feeling stressed, angry, lonely, bored, or overconfident
- Stopping the things that help, such as meetings, exercise, routines or talking to people
- Thinking about using more often, or romanticising past use
- Telling yourself one won't hurt, or that you have it under control now
- Spending time with people or in places linked to use
- Keeping secrets, or isolating

A useful reminder is HALT: being Hungry, Angry, Lonely or Tired can make you more vulnerable to cravings.`,
      },
      {
        heading: 'Making a plan',
        body: `A relapse prevention plan usually includes:
- Your reasons for change: what matters to you, and what you want your life to look like
- High-risk situations: people, places, times, feelings and events that increase risk
- Early warning signs that you are drifting
- Coping strategies for cravings and difficult feelings
- People you can contact, and what they can do
- What you will do if you lapse

Write your plan down and keep it somewhere easy to find. Share it with someone you trust. The "Relapse prevention plan" exercise in the Toolkit helps you build one.`,
      },
      {
        heading: 'Things to try',
        body: `Prepare for high-risk situations. Plan how to handle events like weddings, holidays, paydays or seeing old friends. Options include leaving early, bringing a supportive person, having an alternative drink, or skipping the event.

Use urge surfing. Notice cravings as physical sensations and thoughts, without acting on them. Watch them rise, peak and fall, usually within 20 to 30 minutes.

Play the tape forward. When tempted, imagine not just the first drink or bet, but how the night, the next day and the next week will go.

Build a life you do not want to escape from. Recovery is not only about stopping something; it is about building meaning, connection, routine and enjoyment.

Stay connected. Regular contact with supportive people, peer groups or professionals reduces relapse risk.

Look after your health. Sleep, food, exercise and managing stress all help.`,
      },
      {
        heading: 'An example',
        body: `Maria, 45, had been sober for nine months when her mother became seriously ill. Over several weeks, she stopped going to her support group, slept badly, and began thinking about how a drink would help her relax. At a family gathering, she had a glass of wine. Afterwards, she felt intense shame and thought about buying a bottle on the way home.

Instead, she called her sponsor, who reminded her that a lapse did not erase nine months of progress. They looked at what had led up to it: stress, stopping meetings and isolation. Maria returned to her group, asked her sister to share hospital visits, and added a daily walk. She did not drink again, and she now recognises stress and skipping meetings as warning signs.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If you have relapsed, you have not failed and you are not back to square one. Everything you learned is still there. Many people go through several attempts before change sticks. Reach out for support as soon as you can, look at what happened without harsh judgement, and adjust your plan.`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek support if:
- You are struggling with cravings or have relapsed
- You are using to cope with stress, low mood or trauma
- You need medical help with withdrawal

Drug and alcohol services, gambling support services, peer groups and your GP can help. If you are physically dependent on alcohol or certain drugs, speak to a doctor before stopping. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Relapse prevention plan', to: '/tools?tool=relapse-plan' },
    talkPrompt: 'I am in recovery and worried about relapsing.',
    faq: [
      { q: 'What is the difference between a lapse and a relapse?', a: 'A lapse is a single slip; a relapse is a return to the old pattern. How you respond to a lapse often decides whether it becomes a relapse.' },
      { q: 'What are the warning signs of relapse?', a: 'Common signs include stress, stopping helpful routines, isolating, romanticising past use, thinking one will not hurt, and being hungry, angry, lonely or tired.' },
    ],
    references: [
      'Marlatt, G. A. & Gordon, J. R. (1985). Relapse Prevention. Guilford Press.',
      'Witkiewitz, K. & Marlatt, G. A. (2004). Relapse prevention for alcohol and drug problems: that was Zen, this is Tao. American Psychologist, 59(4), 224 to 235.',
      'Bowen, S. et al. (2014). Relative efficacy of mindfulness-based relapse prevention, standard relapse prevention, and treatment as usual. JAMA Psychiatry, 71(5), 547 to 556.',
    ],
  },
  {
    id: 'loving-someone-with-addiction',
    category: 'addiction-and-recovery',
    subtopic: 'Family and friends',
    title: 'When someone you love has an addiction',
    summary: 'Watching someone you love struggle with drink, drugs or gambling can be heartbreaking and exhausting. You cannot make them change, but you can look after yourself and make change more likely.',
    minutes: 7,
    sections: [
      {
        heading: 'How it affects you',
        body: `Addiction affects the whole family. If someone close to you has a problem with alcohol, drugs or gambling, you may experience:
- Constant worry about their health and safety
- Anger, frustration and resentment
- Broken trust, lies and secrets
- Money problems
- Feeling responsible, or blaming yourself
- Shame and isolation, keeping it from others
- Exhaustion and neglecting your own needs

Children living with a parent's addiction can be particularly affected. Many people supporting someone with addiction develop anxiety, low mood or health problems themselves.`,
      },
      {
        heading: 'What helps and what does not',
        body: `It is natural to try anything to get someone to stop: pleading, threatening, covering for them, checking up on them, or giving ultimatums you cannot keep. These responses come from love, but they often do not work, and can leave you exhausted.

Research on approaches such as CRAFT (Community Reinforcement and Family Training) suggests that families can positively influence a loved one by:
- Looking after their own wellbeing
- Communicating calmly and positively
- Rewarding sober or non-using behaviour, for example spending time together when they are not using
- Allowing natural consequences of use, rather than rescuing them from them
- Choosing good moments to suggest help

CRAFT has been found to help more loved ones engage in treatment than confrontational interventions.`,
      },
      {
        heading: 'Things to try',
        body: `Look after yourself first. You cannot pour from an empty cup. Make time for sleep, food, friends and activities that support you. Get your own support from family support groups, counselling or helplines.

Learn about addiction. Understanding that addiction is a health condition, not a choice or a reflection of how much they love you, can reduce blame and anger.

Communicate calmly. Choose a time when they are sober. Use "I" statements: "I feel scared when you drive after drinking." Avoid labels, lectures or arguments when they are under the influence.

Set boundaries and keep them. Decide what you will and will not accept, such as not lending money, not covering for them at work, or not having them in the home when they are using. Boundaries protect you; they are not punishments.

Stop rescuing. Paying their debts, making excuses or cleaning up after them can protect them from consequences that might motivate change.

Notice and reward positive steps. Spend time with them, show warmth and appreciation when they are sober or making efforts.

Plan for safety. If there is violence or risk to you or children, your safety comes first. Contact domestic abuse services or emergency services if needed.

The "When someone I love uses" exercise in the Toolkit helps you plan boundaries, self-care and what to say.`,
      },
      {
        heading: 'An example',
        body: `Linda's son, 26, has been drinking heavily for years. She lent him money, called his employer when he was too hungover to work, and lay awake waiting for him to come home. She felt exhausted, angry and ashamed, and had stopped seeing friends.

At a family support group, she learned about CRAFT. She stopped lending money and covering for him, and told him calmly that she loved him and was worried. She made a point of spending time with him when he was sober, cooking his favourite meals and going for walks. She also started seeing friends again and went to her own counselling. Some months later, after losing a job, her son asked her to help him find a treatment service. She was ready with information.

This is a composite example.`,
      },
      {
        heading: 'When they are in recovery',
        body: `Recovery brings hope, but also new challenges. Trust takes time to rebuild. You may feel anxious about relapse, unsure of your role, or still angry about the past. Your loved one may be focused on their own recovery, leaving less space for you.

It helps to:
- Keep getting your own support
- Talk openly about how you feel, at calm times
- Celebrate progress, without becoming their recovery monitor
- Understand that lapses can happen, and that they do not erase progress`,
      },
      {
        heading: 'Children and addiction in the family',
        body: `Children of parents with addiction often feel confused, frightened, responsible or ashamed. They may keep it secret. It helps to:
- Tell them, in age-appropriate words, that it is not their fault
- Keep routines as stable as possible
- Make sure they have trusted adults to talk to
- Let school know, if appropriate
- Look for support groups for children and young people affected by a family member's addiction`,
      },
      {
        heading: 'When to look for more support',
        body: `Seek support if:
- You feel overwhelmed, anxious or low
- Your own health, work or relationships are suffering
- You are worried about the safety of yourself, children or your loved one

Family support groups, counselling, helplines and your GP can help. If someone is in immediate danger, call emergency services. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open When someone I love uses', to: '/tools?tool=loved-one-uses' },
    talkPrompt: 'Someone I love has an addiction and I do not know how to help them or myself.',
    faq: [
      { q: 'How can I help someone with an addiction?', a: 'Look after yourself, learn about addiction, communicate calmly, set and keep boundaries, stop rescuing, reward positive steps, and suggest help at good moments. Approaches like CRAFT have good evidence.' },
      { q: 'Should I give my loved one an ultimatum?', a: 'Only set boundaries you are willing to keep. Calm, consistent boundaries, alongside warmth when they are not using, tend to work better than confrontation.' },
    ],
    references: [
      'Meyers, R. J., Miller, W. R., Smith, J. E. & Tonigan, J. S. (2002). A randomized trial of two methods for engaging treatment-refusing drug users through concerned significant others. Journal of Consulting and Clinical Psychology, 70(5), 1182 to 1185.',
      'Orford, J. et al. (2013). The experiences of affected family members: a summary of two decades of qualitative research. Drugs: Education, Prevention and Policy, 20(1), 3 to 11.',
      'Smith, J. E. & Meyers, R. J. (2004). Motivating Substance Abusers to Enter Treatment. Guilford Press.',
    ],
  },
];

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'drug-use': [
    {
      heading: 'Drugs and mental health',
      body: `Drug use and mental health are closely linked, in both directions. Many people use drugs to cope with anxiety, low mood, trauma, ADHD or sleep problems, and for a while it can seem to help. Over time, though, drugs often make these difficulties worse. Comedowns after stimulants can bring low mood and anxiety. Heavy cannabis use is linked to anxiety, low motivation and, in some people, psychosis. Withdrawal can cause sleeplessness, irritability and panic.

When both are present, it is sometimes called a dual diagnosis. It helps to get support that looks at both together, rather than being told to sort out one before the other. If you notice paranoia, hearing or seeing things others do not, or thoughts of harming yourself, seek help quickly.`,
    },
    {
      heading: 'Talking to someone about it',
      body: `Telling someone about drug use can feel frightening. You might worry about being judged, getting into trouble, or letting people down. Many people find that telling one trusted person is a turning point.

Things that can help:
- Choose someone who is likely to listen without lecturing
- Start small: "I have been using more than I want to and I am worried"
- Say what you need: someone to listen, help finding a service, or company at an appointment
- Remember that GPs and drug services are confidential, and their aim is to help, not punish

If the first person does not react well, it does not mean no one will. Helplines and peer support groups are full of people who understand.`,
    },
  ],
  gambling: [
    {
      heading: 'Money, debt and practical steps',
      body: `Gambling problems often come with serious money worries. Facing them can feel overwhelming, but practical steps reduce the pressure and remove some of the triggers to chase losses.

Steps that help:
- Write down all debts, who they are owed to and the minimum payments
- Contact a free debt advice service rather than taking new loans
- Talk to lenders early; many have hardship arrangements
- Cancel credit cards or lower limits, and avoid payday loans
- Keep only the cash you need for the week, and set up bills to leave on payday

Debt can feel like proof that you have failed. It is a problem with practical solutions, and many people clear gambling debts over time.`,
    },
    {
      heading: 'Gambling, low mood and suicidal thoughts',
      body: `Gambling problems are strongly linked to depression, anxiety and suicidal thoughts, often because of debt, shame and secrecy. Losses can bring a sudden crash in mood, and people sometimes feel there is no way out.

If you have thoughts of ending your life, please tell someone today and use Get help now. These feelings can pass, and debts and relationships can be repaired with support. Gambling helplines are used to talking about this and will not judge you.`,
    },
  ],
  'gaming-and-phone-use': [
    {
      heading: 'Social media and how you feel',
      body: `Social media can help people stay connected and find community, especially those who feel isolated or different. It can also affect mood. Comparing yourself to edited highlights of others' lives, seeing distressing news, or getting into arguments online can leave you anxious, low or worse about your body.

Notice how you feel after using different apps. Some questions to ask:
- Do I feel better or worse after scrolling this?
- Which accounts leave me feeling inspired, and which leave me feeling inadequate?
- Am I using this to connect, or to avoid?

Muting, unfollowing or limiting certain apps, and following accounts that support how you want to feel, can make a real difference.`,
    },
    {
      heading: 'If gaming is where your friends are',
      body: `For many people, online games are where they spend time with friends, feel competent and belong. Cutting out gaming entirely can mean losing those things, which can make change harder.

Rather than giving up completely, it often works better to keep the parts that matter: playing at set times with friends, while cutting back on solo late-night sessions or spending. Telling friends about your limits, and agreeing on times to play, can help. It is also worth building at least some connection offline, so gaming is not your only source of belonging.`,
    },
  ],
  'compulsive-sexual-behaviour': [
    {
      heading: 'Shame, values and getting accurate help',
      body: `People who feel their sexual behaviour is out of control often carry deep shame and hide it for years. Research suggests that some people feel distressed about porn use mainly because it conflicts with their moral or religious values, even when the amount they use is not unusual. This is sometimes called moral incongruence.

Both experiences deserve care, but they may need different help. A good therapist will explore how much control you have, what harm is happening, and what your own values are, without imposing theirs. Look for someone trained in sexual health who works without judgement.`,
    },
    {
      heading: 'Sexual health and safety',
      body: `Compulsive sexual behaviour can sometimes involve risks to physical health, such as sex without protection, multiple partners, or using drugs during sex. Regular testing at a sexual health clinic is confidential and free in many places, and staff are used to supporting people without judgement.

If you use drugs during sex, often called chemsex, there are specialist services that understand the particular risks and pressures involved. You do not need to stop before asking for help.`,
    },
  ],
  'relapse-prevention': [
    {
      heading: 'Building a life in recovery',
      body: `Long-term recovery is about more than avoiding a substance or behaviour. People who stay well over time usually build lives that feel worth protecting: relationships, meaningful work or study, routines, health and enjoyment.

Areas to think about:
- Connection: who supports you, and where can you meet people who share your goals?
- Purpose: what gives your days meaning, such as work, volunteering, learning or caring for others?
- Health: sleep, food, movement and managing stress
- Fun: what you enjoy that does not involve using or gambling
- Identity: who you are becoming, beyond the addiction

The early months can feel empty, as using often filled so much time. Planning new activities and connections helps fill that gap.`,
    },
    {
      heading: 'Support that lasts',
      body: `Many people find ongoing support helpful long after the hardest stage has passed. Options include mutual aid groups such as Alcoholics Anonymous, Narcotics Anonymous, Gamblers Anonymous and SMART Recovery; ongoing contact with a keyworker or therapist; online recovery communities; and recovery cafes or community groups.

Different groups suit different people. Some prefer a twelve-step approach, others prefer a more practical, skills-based approach. It is worth trying a few to find where you feel at home.`,
    },
  ],
  'loving-someone-with-addiction': [
    {
      heading: 'What to say, and what to avoid',
      body: `Conversations about addiction often go badly when they happen during or after use, or when they turn into lectures or arguments. They tend to go better when they are calm, short and focused on your feelings and what you hope for.

Things that tend to help:
- Choose a time when they are sober and you are calm
- Start with care: "I love you and I am worried about you"
- Describe specific events and their impact on you
- Say what you are willing to do: "I will help you find a service whenever you are ready"
- Keep it short, and stop if it becomes an argument

Things that tend to make it worse:
- Labels such as "addict" or "alcoholic"
- Threats you will not carry out
- Bringing up every past incident
- Trying to talk while they are drunk or high`,
    },
    {
      heading: 'Your own wellbeing matters',
      body: `Supporting someone with an addiction can take over your life. You may find yourself constantly checking, worrying and planning around their behaviour. Over time, this can affect your sleep, health, work and other relationships.

Your wellbeing matters in its own right, not only as a way to help your loved one. Many family members find support groups such as Al-Anon, Families Anonymous or local family support services a huge relief, because they are with people who understand. Therapy can help with the anxiety, grief and anger that often build up. You are allowed to rest, to enjoy things, and to have a life that is not only about their addiction.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_7) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
