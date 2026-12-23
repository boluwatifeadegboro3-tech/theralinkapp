import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 13a: full-length rewrites of short everyday reads (breakups,
 * comparison and confidence, sleep). Each keeps its guide id, title and
 * "Try it" link; only the summary and sections are replaced.
 */
export const EVERYDAY_REWRITES_A: Record<string, GuideRewrite> = {
  'why-breakups-hurt': {
    subtopic: 'Breakups and endings',
    summary: 'A breakup can hurt like a physical injury, and for good reason. Understanding what is happening in your mind and body makes the pain less frightening and helps you through the first weeks.',
    sections: [
      {
        heading: 'It hurts in the body too',
        body: `People often describe heartbreak as an ache in the chest, a knot in the stomach, or feeling winded. This is not just a figure of speech. Brain imaging studies show that social rejection activates some of the same areas involved in physical pain. Stress hormones rise, sleep and appetite change, and concentration can disappear.

If you feel physically unwell after a breakup, you are not being dramatic. Your body is reacting to a real loss.`,
      },
      {
        heading: 'Like withdrawal',
        body: `Romantic love involves the brain's reward system, the same system involved in cravings. When a relationship ends, that system keeps looking for the person. This is why you might check their social media, replay memories, or feel a strong pull to contact them, even when you know it will not help.

Researchers have compared the early weeks after a breakup to withdrawal. Cravings come in waves, are strongest early on, and gradually ease with time, especially when you are not repeatedly "topping up" with contact or checking.`,
      },
      {
        heading: 'Many feelings at once',
        body: `Breakups rarely bring just one feeling. You might feel:
- Sadness and grief, for the person and the future you imagined
- Anger, at them, at yourself, or at the situation
- Relief, especially if the relationship was difficult, followed by guilt about feeling relieved
- Fear, about being alone or starting again
- Shame or rejection, if you did not choose the ending
- Numbness, as if it has not quite sunk in

Feelings can switch quickly, sometimes within the same hour. This is normal grief, not a sign that something is wrong with you.`,
      },
      {
        heading: 'Why some breakups hit harder',
        body: `A breakup can feel especially hard when:
- It was sudden or unexpected
- You did not choose it
- Your lives were closely linked, through a home, children, friends or work
- It brings back earlier losses or rejections
- Your sense of who you are was tied up with the relationship
- You were already under stress, or have a history of depression or anxiety

People with an anxious attachment style, who tend to fear abandonment, may find the loss of closeness particularly painful. This is understandable, and it can be worked with.`,
      },
      {
        heading: 'What helps early on',
        body: `Look after the basics. Try to eat regular meals, even small ones, keep some routine, and move a little each day. Sleep may be disrupted; a regular wake-up time helps.

Lean on people. Tell friends or family what has happened. You do not have to explain everything. Company, even quiet company, helps.

Limit contact and checking. Muting or unfollowing them for a while is not petty; it gives your mind a chance to settle.

Let feelings come and go. Crying, writing or talking can help. Trying to push feelings away completely often makes them louder.

Be careful with alcohol. It can numb pain briefly but tends to deepen low mood and make late-night messages more likely.

Give it time. There is no set timeline, but most people find the intensity eases over weeks and months.`,
      },
      {
        heading: 'An example',
        body: `Tom, 31, was blindsided when his partner of five years ended their relationship. For the first few weeks, he could barely eat, woke at 4am every day, and checked her social media constantly. He felt embarrassed that he was struggling so much.

A friend suggested he mute her accounts and come for dinner twice a week. He started walking every morning and wrote down his thoughts when they kept him awake. The pain came in waves, but slowly the waves got further apart. Three months later, he noticed he had gone a whole day without thinking about her, and felt both sad and relieved.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `Small things can catch you off guard: a song, a place, a shared joke, the time of day you used to talk. Expect these moments, and have a plan, such as texting a friend or going for a short walk. Over time, reminders lose some of their sting.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider talking to a GP or therapist if, after several weeks, you are still struggling to eat, sleep or function, if low mood is not lifting, or if you are drinking more to cope. If the breakup involved abuse or control, specialist support services can help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Kross, E. et al. (2011). Social rejection shares somatosensory representations with physical pain. Proceedings of the National Academy of Sciences, 108(15), 6270 to 6275.',
      'Fisher, H. E. et al. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51 to 60.',
      'Field, T. (2011). Romantic breakups, heartbreak and bereavement. Psychology, 2(4), 382 to 387.',
    ],
  },
  'wanting-to-text-your-ex': {
    subtopic: 'Breakups and endings',
    summary: 'The urge to message an ex can be overwhelming, especially late at night. Understanding why it is so strong, and having a plan for the moment, helps you decide what you really want to do.',
    sections: [
      {
        heading: 'Why the pull is so strong',
        body: `After a breakup, the brain's reward and attachment systems keep looking for the person who used to bring comfort. Texting them can feel like it would relieve the ache, even briefly. Loneliness, boredom, alcohol, tiredness and reminders all make the pull stronger.

The urge is not a sign that you should get back together, or that you are weak. It is a normal part of adjusting to loss.`,
      },
      {
        heading: 'What you might be hoping for',
        body: `Before sending a message, it can help to ask what you are really hoping will happen. Common hopes include:
- Feeling close again, even for a moment
- Getting answers or closure
- Being reassured that you mattered
- Making them feel what you feel
- Getting back together

Sometimes a message brings what you hoped for. Often, it brings silence, a short reply, or a conversation that reopens the wound. Being honest with yourself about the likely outcome can help you choose.`,
      },
      {
        heading: 'Urges come in waves',
        body: `Urges usually build, peak and pass, often within 20 to 30 minutes, even if it does not feel that way. Each time you ride out an urge without acting, it tends to become a little weaker over time.

Try noticing the urge as a wave: "I am having a strong urge to text them." Notice where you feel it in your body. Breathe and wait. You do not have to act on every urge you have.`,
      },
      {
        heading: 'A plan for the moment',
        body: `When the urge hits:
1. Pause. Put the phone down, or move it to another room.
2. Name what you are feeling: lonely, sad, angry, anxious, bored.
3. Write the message somewhere else, such as a notes app or the "I want to message my ex" Moment, without sending it.
4. Wait at least an hour, or until the morning.
5. Contact someone else: a friend, a family member, anyone who cares about you.
6. Do something that soothes or distracts you for 20 minutes.
7. Revisit the message later and decide calmly.

Many people find that, once the moment has passed, they no longer want to send it.`,
      },
      {
        heading: 'Make it easier on yourself',
        body: `Reduce triggers where you can:
- Mute, archive or unfollow them, at least for now
- Move photos and messages out of easy reach
- Ask a friend to be your "text buddy" who you message instead
- Plan for hard times, such as evenings, weekends or after drinking
- Notice patterns, such as always wanting to text when you are tired or alone

None of this has to be forever. It is about giving yourself space to heal.`,
      },
      {
        heading: 'When contact is necessary',
        body: `If you share children, a home, finances or work, some contact may be unavoidable. It can help to keep messages short, practical and calm; use a set time or method for communication; and avoid discussing the relationship when sorting practical things. If communication is difficult or hostile, a mediator or co-parenting app can help.`,
      },
      {
        heading: 'If you do send it',
        body: `If you send a message, try not to judge yourself harshly. It is a very human thing to do. Notice what happened and how you feel, and use it to help decide what you want next time. If a conversation leaves you feeling worse, it is okay to step back and not reply.`,
      },
      {
        heading: 'An example',
        body: `Aisha, 27, found herself drafting messages to her ex almost every night after a few glasses of wine. Sometimes she sent them, then felt awful when he took hours to reply.

She noticed the pattern and made a plan: she stopped drinking on weeknights, moved his chat out of her main list, and agreed with her sister that she would text her instead. She wrote unsent messages in her notes app. Some nights she still wanted to text him, but the urge passed. After a month, she realised she had not drafted a message in a week.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel unable to stop contacting an ex, or if thoughts about them are taking over your days for many weeks, talking to a therapist can help. If a relationship involved control, threats or abuse, please contact a specialist support service, and use Get help now if you feel unsafe.`,
      },
    ],
    extraReferences: [
      'Fisher, H. E. et al. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51 to 60.',
      'Bowen, S. & Marlatt, A. (2009). Surfing the urge: brief mindfulness-based intervention for college student smokers. Psychology of Addictive Behaviors, 23(4), 666 to 671.',
      'Fox, J. & Tokunaga, R. S. (2015). Romantic partner monitoring after breakups. Cyberpsychology, Behavior, and Social Networking, 18(9), 491 to 498.',
    ],
  },
  'rebuilding-after-a-breakup': {
    subtopic: 'Breakups and endings',
    summary: 'After the first shock of a breakup, there is often a quieter question: who am I now? Rebuilding takes time, and it can also be a chance to reconnect with parts of yourself that got lost.',
    sections: [
      {
        heading: 'Who am I without us?',
        body: `In a relationship, our sense of self often becomes intertwined with our partner's: shared routines, friends, plans, jokes and even opinions. When it ends, people often feel unsure who they are. Research shows that this loss of clarity about yourself is linked with more distress after a breakup.

Feeling lost is not a sign that you will always feel this way. It is a sign that you are in the middle of adjusting.`,
      },
      {
        heading: 'Notice what is still yours',
        body: `Make a list of things that are still part of you, whatever happened in the relationship:
- Values you care about, such as kindness, honesty, creativity or fairness
- People who matter to you
- Interests and skills you have, or used to have
- Places where you feel like yourself
- Things you are proud of

You might also notice things you set aside during the relationship that you would like to return to.`,
      },
      {
        heading: 'Make sense of it, kindly',
        body: `It is natural to go over what happened. Some reflection can be helpful; endless replaying is not. Writing about the relationship can help, especially when it includes what you learned and what you want in future, not only what went wrong.

Try to avoid placing all the blame on yourself, or all of it on your ex. Most relationships end because of a mix of things. You can take responsibility for your part without turning on yourself.`,
      },
      {
        heading: 'Build new small routines',
        body: `Breakups often leave gaps in your week: evenings, weekends, meals, holidays. Filling a few of those gaps with new routines can help:
- A regular call with a friend
- A class, sport or group
- A morning walk or coffee spot
- Cooking a new recipe each week
- A project you have been putting off

Start small. The aim is not to keep busy every minute, but to rebuild a life that feels like yours.`,
      },
      {
        heading: 'Reconnecting with people',
        body: `Friendships sometimes get neglected during a relationship, or shared friends can feel complicated afterwards. Reaching out can feel awkward, but most people are glad to hear from you. A simple message, such as "I have missed you, are you free for a coffee?", is enough.

If you have lost friends in the breakup, it may also be a time to meet new people through shared interests.`,
      },
      {
        heading: 'Dating again, when you are ready',
        body: `There is no right time to start dating again. Some people want to straight away; others need months or longer. It can help to ask yourself whether you are looking for connection, distraction, or reassurance, and whether you feel able to get to know someone new for who they are.

If you notice you are comparing everyone to your ex, or using dating mainly to avoid painful feelings, it may help to wait a little longer.`,
      },
      {
        heading: 'An example',
        body: `Jo, 38, had been with her partner for twelve years. After they separated, she realised she had stopped doing many things she loved, including painting and seeing her university friends.

At first, weekends felt empty and frightening. She signed up for a weekly art class and messaged two old friends. Some days she still felt sad and unsure of herself, but she started to recognise parts of herself she had missed. A year on, she says the breakup was one of the hardest things she has been through, and also when she found her way back to herself.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `Expect progress to be uneven. You might feel strong one week and floored the next, especially around anniversaries, holidays or news about your ex. Setbacks do not undo the work you have done.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel stuck in grief, unable to function, or very low for a long time, a therapist can help you work through the loss and rebuild. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Slotter, E. B., Gardner, W. L. & Finkel, E. J. (2010). Who am I without you? The influence of romantic breakup on the self-concept. Personality and Social Psychology Bulletin, 36(2), 147 to 160.',
      'Larson, G. M. & Sbarra, D. A. (2015). Participating in research on romantic breakups promotes emotional recovery via changes in self-concept clarity. Social Psychological and Personality Science, 6(4), 399 to 406.',
      'Lewandowski, G. W. & Bizzoco, N. M. (2007). Addition through subtraction: growth following the dissolution of a low quality relationship. Journal of Positive Psychology, 2(1), 40 to 54.',
    ],
  },
  'comparison-online': {
    summary: 'Scrolling can leave you feeling behind, unattractive or not enough. Comparison is human, but social media turns it up. Understanding why helps you take back some control over how you feel.',
    sections: [
      {
        heading: 'Why we compare',
        body: `Humans have always compared themselves with others. It helps us understand where we stand and what is possible. But we evolved to compare ourselves with a few dozen people we knew well, not thousands of carefully chosen images from strangers, celebrities and acquaintances.

Online, comparison is constant, and the information is incomplete.`,
      },
      {
        heading: "Everyone else's highlights",
        body: `People tend to share their best moments: holidays, achievements, engagements, good hair days. Photos are often edited, filtered or staged. Struggles, ordinary days and doubts are usually left out.

When you compare your everyday life, with all its mess and uncertainty, to other people's highlights, you are comparing two different things. It is easy to conclude that everyone else is happier, more successful or better looking.`,
      },
      {
        heading: 'How it can affect you',
        body: `Research links heavy passive scrolling, especially comparing yourself to others, with lower mood, envy, body dissatisfaction and lower self-esteem. Effects vary from person to person, and active, connecting use, such as messaging friends, tends to be less harmful than passive scrolling.

You might notice comparison is worse when you are tired, lonely, already feeling low, or scrolling late at night.`,
      },
      {
        heading: 'Notice how you feel',
        body: `For a few days, check in with yourself after using social media. Ask:
- How do I feel now compared to before?
- Which accounts leave me feeling better, and which worse?
- When am I most likely to scroll mindlessly?
- What was I hoping to feel when I picked up my phone?

Noticing patterns is the first step to changing them.`,
      },
      {
        heading: 'Curate your feed',
        body: `You have more control over your feed than it might seem.
- Unfollow or mute accounts that regularly leave you feeling worse, even if you know the person
- Follow accounts that inspire, inform or make you laugh, rather than compare
- Seek out a range of bodies, lifestyles and life paths
- Use "not interested" options to change what is suggested

Muting someone is not a judgement on them. It is looking after yourself.`,
      },
      {
        heading: 'Set gentle limits',
        body: `Small changes can make a difference:
- Move apps off your home screen
- Use time limits or grey-scale mode
- Avoid scrolling first thing in the morning and last thing at night
- Keep your phone out of the bedroom
- Replace some scrolling with something that fills you up, such as a walk, a call, or a book

Research suggests that reducing social media use for a few weeks can improve wellbeing for some people.`,
      },
      {
        heading: 'Challenge the comparison',
        body: `When you notice a comparison thought, such as "Everyone is doing better than me", try asking:
- What am I not seeing?
- Am I comparing my inside to their outside?
- Would I say this to a friend?
- What do I actually value, and does this comparison matter for that?

The "Challenge the thought" exercise in the Toolkit can help.`,
      },
      {
        heading: 'An example',
        body: `Mia, 24, would scroll for an hour before bed and wake up feeling flat. She often felt that everyone her age had better jobs, relationships and bodies.

She noticed she always felt worse after looking at two particular influencers and some old school friends' holiday photos. She muted them, moved her apps into a folder, and started reading before bed. She still used social media, but mostly to message friends. After a few weeks, she noticed she was kinder to herself and less preoccupied with what others were doing.

This is a composite example.`,
      },
      {
        heading: 'In everyday life',
        body: `Comparison will not disappear completely, and that is fine. The aim is to notice it, remember what you cannot see, and come back to what matters to you.`,
      },
      {
        heading: 'When to look for more support',
        body: `If comparison is feeding persistent low mood, body image worries, or disordered eating, please talk to your GP or a therapist. If you have thoughts of harming yourself, use Get help now.`,
      },
    ],
    extraReferences: [
      'Verduyn, P. et al. (2017). Do social network sites enhance or undermine subjective well-being? A critical review. Social Issues and Policy Review, 11(1), 274 to 302.',
      'Hunt, M. G. et al. (2018). No more FOMO: limiting social media decreases loneliness and depression. Journal of Social and Clinical Psychology, 37(10), 751 to 768.',
      'Fardouly, J. & Vartanian, L. R. (2016). Social media and body image concerns: current research and future directions. Current Opinion in Psychology, 9, 1 to 5.',
    ],
  },
  'quiet-confidence': {
    summary: 'Confidence is not about being loud or never feeling nervous. Quiet confidence is a steady sense that you can handle things, and it is built through small actions, not found by waiting.',
    sections: [
      {
        heading: 'What confidence really is',
        body: `Many people imagine confident people as outgoing, sure of themselves and never afraid. In reality, most confident people still feel nervous; they just act anyway.

Quiet confidence is a sense that you can cope, learn and recover, even when things are hard. It is often less about thinking you are great and more about trusting that you will be okay if things do not go perfectly.`,
      },
      {
        heading: 'Why it is built, not found',
        body: `Confidence usually follows action rather than coming before it. Psychologists call this self-efficacy: our belief in our ability grows when we try things and see that we can manage them, even imperfectly.

Waiting until you feel confident before doing something tends to keep you stuck. Doing small things, despite nerves, gradually builds evidence that you can.`,
      },
      {
        heading: 'What gets in the way',
        body: `Common obstacles include:
- Avoidance: steering clear of things that feel uncomfortable, which keeps fear alive
- Perfectionism: believing that anything less than perfect is failure
- The inner critic: harsh self-talk that focuses on mistakes and ignores successes
- Comparison: measuring yourself against others' highlights
- Past experiences: criticism, bullying or setbacks that left a mark

These are common, and they can change.`,
      },
      {
        heading: 'Things to try',
        body: `Take small steps. Pick something slightly outside your comfort zone, such as speaking once in a meeting, asking a question, or trying a new activity. Do it, then notice what happened.

Keep a confidence record. At the end of each day, write down one thing you handled, tried or learned, however small. Over time, this builds evidence your mind might otherwise ignore.

Prepare, but not endlessly. Preparation helps, but over-preparing can be a way of avoiding. Set a limit and then act.

Talk to yourself like a coach. Instead of "Don't mess this up", try "You have prepared, you can do this, and it is okay if it is not perfect."

Use your body. Standing or sitting tall, slowing your breathing and speaking at a steady pace can help you feel steadier.

Focus outward. In social situations, focusing on others, such as asking questions and listening, often reduces self-consciousness.`,
      },
      {
        heading: 'Learning from setbacks',
        body: `Setbacks are part of building confidence. When something does not go well, try asking:
- What went well, even a little?
- What did I learn?
- What would I do differently next time?
- What would I say to a friend in this situation?

Confidence grows not from never failing, but from knowing you can recover.`,
      },
      {
        heading: 'An example',
        body: `Daniel, 29, dreaded speaking up at work. He would prepare points for meetings but rarely say them, then feel frustrated afterwards.

He set himself a small goal: say one thing in each weekly meeting. The first time, his voice shook, but a colleague built on his point. He kept a note of each time he spoke up. Over two months, it became easier. He still feels nervous sometimes, but now he trusts that he can say what he thinks and cope with the response.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Confidence builds slowly, and progress is rarely a straight line. Some days will feel harder than others. Keep taking small steps, and look back at your record when you doubt yourself.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low confidence is linked to intense anxiety, depression, or a long-standing sense that you are not good enough, a therapist can help. Approaches such as CBT and compassion-focused therapy are often helpful.`,
      },
    ],
    extraReferences: [
      'Bandura, A. (1977). Self-efficacy: toward a unifying theory of behavioral change. Psychological Review, 84(2), 191 to 215.',
      'Neff, K. D. (2011). Self-compassion, self-esteem, and well-being. Social and Personality Psychology Compass, 5(1), 1 to 12.',
      'Fennell, M. (2016). Overcoming Low Self-Esteem (2nd ed.). Robinson.',
    ],
  },
  sleep: {
    summary: 'When sleep will not come, trying harder usually makes it worse. Understanding how sleep works, and using approaches from CBT for insomnia, helps sleep come back more naturally.',
    sections: [
      {
        heading: 'What is happening when sleep will not come',
        body: `Sleep is driven by two main systems: sleep pressure, which builds the longer you are awake, and your body clock, which makes you sleepy at certain times. Stress, worry and an alert mind can override both, keeping you awake even when you are tired.

Most people have occasional bad nights. Insomnia is when difficulty falling or staying asleep happens at least three nights a week, for three months or more, and affects how you feel during the day. Around one in ten adults experience it.`,
      },
      {
        heading: 'Why trying harder backfires',
        body: `Sleep is one of the few things that gets harder the more effort you put in. Watching the clock, calculating how many hours you have left, and worrying about tomorrow all raise alertness.

Over time, the bed itself can become linked with frustration and wakefulness, so you feel sleepy on the sofa but wide awake as soon as you lie down. Spending long periods in bed awake, going to bed early to "catch up", or lying in can all weaken sleep pressure and make the problem worse.`,
      },
      {
        heading: 'Things to try',
        body: `These approaches come from cognitive behavioural therapy for insomnia (CBT-I), the recommended first treatment for long-term insomnia:

Keep a regular wake-up time, every day, including weekends. This is one of the most powerful ways to steady your body clock.

Go to bed when you feel sleepy, not just tired, and not earlier than usual to catch up.

If you cannot sleep after about 20 minutes, get up. Go to another room, do something calm in dim light, and return when sleepy. This retrains your brain to link bed with sleep.

Use the bed only for sleep and sex. Avoid working, scrolling or watching TV in bed.

Wind down. Give yourself an hour before bed with dim light, no work, and something relaxing.

Deal with worries earlier. Spend 15 minutes in the early evening writing down worries and possible next steps. The "worry time" exercise in the Toolkit can help.

Limit caffeine after midday, and be careful with alcohol, which disrupts sleep later in the night.

Get daylight in the morning and move during the day.`,
      },
      {
        heading: 'What about sleep aids?',
        body: `Sleeping tablets can help in the short term but are not usually recommended for long-term use, as they can lose effect and cause dependence. Over-the-counter sleep aids can leave you groggy. Melatonin is used for some sleep problems but should be discussed with a doctor.

CBT-I has strong evidence and longer-lasting effects than medication for most people. It is available through some healthcare services, digital programmes and trained therapists.`,
      },
      {
        heading: 'An example',
        body: `Rachel, 45, had struggled with sleep for over a year. She went to bed early, lay awake for hours, and often napped in the afternoon. She dreaded bedtime.

Her GP referred her to a digital CBT-I programme. She set a fixed wake-up time of 6:30am, stopped napping, and got up when she could not sleep. The first two weeks were tough, and she felt more tired. But gradually, she fell asleep faster and woke less. After two months, she was sleeping more soundly, and bedtime no longer felt like a battle.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Changes to sleep habits often make things feel slightly worse before they get better, as your body adjusts. Stick with them for at least two to three weeks. If you work shifts, care for others at night, or have a health condition affecting sleep, some approaches may need adapting.`,
      },
      {
        heading: 'Other causes of poor sleep',
        body: `Sometimes poor sleep is linked to other problems, such as sleep apnoea (loud snoring, pauses in breathing, waking unrefreshed), restless legs, pain, menopause, an overactive thyroid, depression, anxiety or medications. If you suspect any of these, talk to your GP.`,
      },
      {
        heading: 'When to look for more support',
        body: `See your GP if poor sleep has lasted more than a month, is affecting your daily life, or if you have signs of another sleep disorder. Ask about CBT-I. If sleeplessness comes with very low mood or thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'National Institute for Health and Care Excellence (2022). Insomnia: Clinical Knowledge Summary.',
      'Riemann, D. et al. (2017). European guideline for the diagnosis and treatment of insomnia. Journal of Sleep Research, 26(6), 675 to 700.',
      'Trauer, J. M. et al. (2015). Cognitive behavioral therapy for chronic insomnia: a systematic review and meta-analysis. Annals of Internal Medicine, 163(3), 191 to 204.',
    ],
  },
  'racing-mind-at-night': {
    summary: 'Lying in bed with thoughts that will not stop is exhausting. A racing mind at night is common, and there are practical ways to quiet it, starting well before bedtime.',
    sections: [
      {
        heading: 'What is happening',
        body: `During the day, you are busy and distracted. At night, when everything is quiet, unresolved worries, plans and memories can rush in. The brain often tries to solve problems or prepare for tomorrow just as you are trying to switch off.

A racing mind raises alertness and stress hormones, which make sleep harder. Then, worry about not sleeping adds another layer.`,
      },
      {
        heading: 'Why it keeps going',
        body: `Night-time thinking tends to feel more urgent and catastrophic than daytime thinking. Problems seem bigger and solutions harder to see. Trying to force thoughts away often makes them come back stronger.

Habits can also keep the cycle going: checking your phone, going over the day, or planning in bed can teach your brain that bed is a place for thinking.`,
      },
      {
        heading: 'Before bed',
        body: `Many of the most helpful steps happen earlier in the evening:

Schedule worry time. Spend 15 to 20 minutes in the early evening writing down what is on your mind and any next steps. The "worry time" exercise in the Toolkit guides you.

Write a to-do list for tomorrow. Research suggests writing a specific to-do list before bed can help people fall asleep faster.

Create a buffer. Give yourself an hour before bed without work, difficult conversations or news.

Wind down with something absorbing but calm, such as reading, a bath, gentle stretching or music.`,
      },
      {
        heading: 'In bed',
        body: `When thoughts start racing:

Notice and name. "I am having worrying thoughts about work." This creates a little distance.

Write it down. Keep a notebook by the bed. Jot the thought down and tell yourself you will deal with it tomorrow.

Give your mind something gentle to do. Try a "cognitive shuffle": think of a random word, then think of words beginning with each letter, picturing each one. Or describe a familiar place in detail, like a walk you know well.

Relax your body. Slowly tense and release muscle groups, or breathe out for longer than you breathe in.

Get up if it goes on. If you have been awake for around 20 minutes and feel alert or frustrated, get up, go somewhere dim and calm, and come back when sleepy.`,
      },
      {
        heading: 'An example',
        body: `Sam, 36, would lie awake for hours replaying conversations and planning the next day. He started setting aside 15 minutes after dinner to write down worries and his to-do list. When thoughts came at night, he jotted them in a notebook and then imagined walking through his childhood home, room by room.

It did not work every night, but most nights he fell asleep faster. On nights when he could not, he got up and read on the sofa until he felt sleepy, instead of lying there frustrated.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `New habits take time to work. Stick with them for a couple of weeks. Some nights will still be hard; that is normal. If your racing mind is part of ongoing anxiety, working on anxiety during the day can also help nights.`,
      },
      {
        heading: 'When thoughts are about something serious',
        body: `Sometimes racing thoughts at night relate to real, serious problems, such as money worries, relationship difficulties or health concerns. Night-time is rarely the time to solve these. Write them down, and make a plan to take one step during the day, such as calling an advice service or talking to someone you trust.`,
      },
      {
        heading: 'When to look for more support',
        body: `If racing thoughts are keeping you awake most nights for more than a month, or are part of anxiety or low mood, talk to your GP or a therapist. CBT for insomnia and for anxiety can both help. If night-time thoughts include ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Harvey, A. G. (2002). A cognitive model of insomnia. Behaviour Research and Therapy, 40(8), 869 to 893.',
      'Scullin, M. K. et al. (2018). The effects of bedtime writing on difficulty falling asleep: a polysomnographic study comparing to-do lists and completed activity lists. Journal of Experimental Psychology: General, 147(1), 139 to 146.',
      'Digdon, N. & Koble, A. (2011). Effects of constructive worry, imagery distraction, and gratitude interventions on sleep quality. Applied Psychology: Health and Well-Being, 3(2), 193 to 206.',
    ],
  },
  'after-a-bad-night': {
    summary: 'A bad night can make the next day feel impossible. How you handle that day affects how you sleep the following night, and a few simple choices make it easier to get through.',
    sections: [
      {
        heading: 'What is happening',
        body: `After a poor night's sleep, you may feel tired, foggy, irritable, anxious or low. Concentration and memory can dip, and emotions can feel closer to the surface. This is your brain and body responding to missed rest.

Most people cope better with one bad night than they expect. The brain is good at prioritising essential functions, and a single night rarely causes lasting harm.`,
      },
      {
        heading: 'Why the next day matters',
        body: `It is natural to want to make up for lost sleep by lying in, napping or cancelling plans. But these can weaken your sleep pressure and shift your body clock, making the next night harder too. Worrying about how tired you are can also raise stress and make sleep more difficult.

Getting through the day as normally as possible, with some gentle adjustments, tends to help you sleep better the following night.`,
      },
      {
        heading: 'Things to try',
        body: `Get up at your usual time. It may feel hard, but keeping your wake-up time steady helps reset your sleep.

Get daylight early. Go outside, or sit by a bright window, within an hour of waking. Daylight helps you feel more alert and supports your body clock.

Move a little. A short walk can boost energy and mood.

Eat regular meals. Tiredness can drive cravings for sugary snacks; regular meals help steady energy.

Use caffeine wisely. A coffee in the morning is fine, but avoid caffeine after midday.

If you nap, keep it short. If you really need to, nap for no more than 20 to 30 minutes, before mid-afternoon.

Lower the pressure. Prioritise what really needs doing and postpone what can wait. Tell people you are tired if it helps.

Be careful with driving and machinery. If you feel very sleepy, do not drive.`,
      },
      {
        heading: 'Managing your thoughts',
        body: `After a bad night, thoughts like "I will never cope today" or "I will not sleep tonight either" can make things feel worse. Try:
- Reminding yourself that you have coped with tired days before
- Noticing when you feel more alert, as energy often comes in waves
- Avoiding blaming every difficulty on sleep
- Not trying to "fix" sleep by going to bed very early

Accepting the tiredness, rather than fighting it, often makes the day easier.`,
      },
      {
        heading: 'The following night',
        body: `Go to bed when you feel sleepy, at around your usual time. Try not to go to bed much earlier to catch up. Wind down as usual. Your extra sleep pressure from the day will often help you sleep more deeply.`,
      },
      {
        heading: 'An example',
        body: `Ella, 30, had a terrible night before an important meeting. Her first instinct was to cancel everything and stay in bed. Instead, she got up at her usual time, went for a ten-minute walk in the sunshine, and had breakfast.

She told her colleague she had slept badly and focused on the essentials. In the afternoon, she resisted a long nap and took a short walk instead. That night, she went to bed at her normal time and slept soundly. She was surprised how well she had coped.

This is a composite example.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If bad nights happen often, the advice above still helps, alongside longer-term approaches for insomnia. Be patient with yourself; sleep usually recovers.`,
      },
      {
        heading: 'When to look for more support',
        body: `See your GP if poor sleep happens most nights for more than a month, if you feel dangerously sleepy during the day, or if you suspect a sleep disorder such as sleep apnoea. If tiredness comes with very low mood or thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Walker, M. P. (2009). The role of sleep in cognition and emotion. Annals of the New York Academy of Sciences, 1156, 168 to 197.',
      'Espie, C. A. (2010). Overcoming Insomnia and Sleep Problems. Robinson.',
      'Milner, C. E. & Cote, K. A. (2009). Benefits of napping in healthy adults: impact of nap length, time of day, age, and experience with napping. Journal of Sleep Research, 18(2), 272 to 281.',
    ],
  },
};

/** Extra depth, inserted before each rewrite's support section. */
const MORE_A: Record<string, { heading: string; body: string }[]> = {
  'why-breakups-hurt': [
    {
      heading: 'Grief without a funeral',
      body: `A breakup is a real loss, but it rarely gets the recognition other losses do. There is no ceremony, no time off work, and people may expect you to move on quickly. You may also be grieving a future you had imagined: a home, children, holidays, growing old together.

Psychologists sometimes call this disenfranchised grief, meaning grief that is not fully acknowledged by others. Naming it as grief can help you give yourself permission to feel it, and to ask for support.`,
    },
    {
      heading: 'If you were the one who ended it',
      body: `Ending a relationship can hurt too. You might feel guilt, doubt, loneliness or sadness, even if you know it was the right decision. Others may assume you are fine and offer less support.

It is possible to be sure about a decision and still grieve it. Let yourself feel the loss, and remember why you made the choice.`,
    },
  ],
  'wanting-to-text-your-ex': [
    {
      heading: 'Checking their social media',
      body: `Checking an ex's profiles is closely linked to the urge to text. It can feel like a way to stay connected or get information, but research suggests that frequent checking is linked with more distress and slower recovery after a breakup.

If you notice you are checking often, try the same plan you use for texting: notice the urge, pause, and do something else. Muting or blocking for a while removes the temptation and gives you space.`,
    },
    {
      heading: 'When you want closure',
      body: `Many people want to contact an ex to get answers or closure. Sometimes a calm conversation can help. Often, though, the answers you get do not settle the questions, or the other person cannot give what you need.

Closure is often something we build ourselves: making sense of what happened, accepting that some questions may not be answered, and deciding what we take forward. Writing an unsent letter can be a way to say what you need to say.`,
    },
  ],
  'rebuilding-after-a-breakup': [
    {
      heading: 'Looking after your body',
      body: `Grief and stress affect your body, and your body affects how you cope. During the months after a breakup, it helps to keep coming back to the basics: regular sleep and meals, some movement each day, time outdoors, and keeping alcohol in check.

These things might feel small compared to the size of the loss, but they give your mind a steadier base for rebuilding.`,
    },
    {
      heading: 'Growth after a breakup',
      body: `Research on breakups shows that, alongside pain, many people later report positive changes: more independence, clearer values, closer friendships, or a better understanding of what they want in a relationship.

This does not mean the breakup was "for the best", or that you should look for silver linings while you are hurting. It means that, over time, people often find they have grown in ways they did not expect. Reflecting on what you have learned, when you are ready, can help this happen.`,
    },
    {
      heading: 'Patterns worth looking at',
      body: `If you notice the same difficulties across several relationships, such as choosing partners who are unavailable, losing yourself, or ending things when they get close, it may be worth exploring with a therapist. Understanding patterns, often linked to early experiences and attachment, can help you build the kind of relationship you want.`,
    },
  ],
  'comparison-online': [
    {
      heading: 'Comparison and body image',
      body: `Images of bodies online are often edited, filtered, carefully posed and lit. Seeing them regularly can shift what we think is normal and leave us dissatisfied with our own appearance. This can affect people of any gender and age.

If you notice comparison is affecting how you feel about your body, it can help to follow accounts that show a range of real bodies, limit time on image-focused apps, and focus on what your body does rather than how it looks. If body worries are taking over, please seek support.`,
    },
    {
      heading: 'When comparison can help',
      body: `Not all comparison is harmful. Seeing someone a little further along a path you care about can be inspiring and give you ideas. The difference is often in how you use it.

Helpful comparison sounds like "How did they do that, and what could I try?" Harmful comparison sounds like "I will never be good enough." Noticing which one you are doing can help you choose.`,
    },
  ],
  'quiet-confidence': [
    {
      heading: 'Confidence and self-esteem',
      body: `Confidence and self-esteem are related but different. Confidence is about believing you can do specific things, such as giving a talk or making friends. Self-esteem is about how you value yourself as a person, regardless of what you do.

You can be confident in some areas and not others. Building confidence through small actions often helps self-esteem too. And treating yourself with kindness, whatever your results, gives confidence a steadier base.`,
    },
    {
      heading: 'Confidence in social situations',
      body: `Many people feel least confident around others. It can help to remember that most people are focused on themselves, and notice far less about your nerves than you think. Psychologists call this the spotlight effect.

Small steps help: saying hello first, asking one question, staying in a conversation a little longer. Afterwards, notice what actually happened, rather than replaying every moment. If social anxiety is intense, CBT can help.`,
    },
    {
      heading: 'Confidence at work',
      body: `At work, low confidence can show up as not speaking up, not applying for opportunities, or over-preparing. It can help to set small goals, ask for specific feedback, keep a record of things that went well, and notice when you dismiss your successes as luck. If imposter feelings are strong, the Library read on imposter feelings may help.`,
    },
  ],
  sleep: [
    {
      heading: 'Sleep and mental health',
      body: `Sleep and mental health affect each other. Poor sleep can increase anxiety, low mood and irritability, and make it harder to cope with stress. In turn, anxiety, depression and trauma can disrupt sleep.

Improving sleep often helps mental health, and treating insomnia directly can reduce symptoms of depression and anxiety. If you are struggling with both, it is worth mentioning sleep to your GP or therapist.`,
    },
    {
      heading: 'Your bedroom',
      body: `A bedroom that supports sleep is usually cool, dark and quiet. It can help to use blackout curtains or an eye mask, earplugs or white noise, and a comfortable mattress and pillows. Keep clocks out of view, so you are not tempted to check the time, and keep phones and laptops out of the bedroom if you can.`,
    },
  ],
  'racing-mind-at-night': [
    {
      heading: 'Waking in the night',
      body: `Many people fall asleep easily but wake in the early hours with their mind racing. Waking briefly in the night is normal; most of us do it several times without remembering. The problem comes when we start thinking and cannot get back to sleep.

The same approaches help: notice the thoughts, write them down if needed, give your mind something gentle to focus on, and get up if you have been awake and alert for a while. Try not to check the time, as calculating how many hours are left adds pressure.`,
    },
    {
      heading: 'Accepting a wakeful mind',
      body: `Sometimes the harder you try to stop thinking, the more thoughts come. An alternative is to let thoughts come and go without engaging with them, like clouds passing or cars going by. You might say to yourself, "There is the work worry again," and gently return to your breath or a relaxing image.

Resting quietly, even without sleeping, still has some benefit, and taking the pressure off sleep often helps it arrive.`,
    },
    {
      heading: 'Phones at night',
      body: `Reaching for your phone when you cannot sleep can make your mind more active, especially if you check messages, news or social media. If you need something to do, choose something calm and low-stimulation, such as reading a paper book in dim light or listening to a gentle audio recording.`,
    },
  ],
  'after-a-bad-night': [
    {
      heading: 'Caring for your mood',
      body: `Tiredness makes emotions harder to manage. You may feel more irritable, tearful or anxious than usual. Knowing this can help you be gentler with yourself and others.

If you notice you are reacting strongly, it can help to pause and remind yourself, "I am tired, so this feels bigger than it is." Postpone difficult conversations or big decisions if you can, and plan something small you enjoy.`,
    },
    {
      heading: 'At work or study',
      body: `If you have to work or study after a bad night, try to:
- Do your most demanding tasks when you feel most alert, often mid-morning
- Take short breaks every hour, ideally with movement or fresh air
- Break tasks into smaller steps
- Write things down, as memory may be less reliable
- Avoid relying on lots of caffeine or sugar

Most people perform better than they fear after a single bad night.`,
    },
    {
      heading: 'Parents and carers',
      body: `If your nights are disrupted by caring for a baby, child or someone who is unwell, the usual sleep advice may not fit. It can help to share night-time duties where possible, rest when you can, accept help, and lower expectations for the day. If ongoing broken sleep is affecting your mood, talk to your GP or health visitor.`,
    },
  ],
};

for (const [id, extra] of Object.entries(MORE_A)) {
  const rewrite = EVERYDAY_REWRITES_A[id];
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
