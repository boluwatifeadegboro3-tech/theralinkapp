import type { LibraryGuide } from './libraryGuides';

/**
 * Cancer, long-term tiredness, seasonal low mood and prescribed medicines.
 * None of these gives doses or tapering plans: stopping some medicines
 * suddenly is dangerous, so every such line sends people to a prescriber.
 * Research sections state only what the listed sources report.
 */
export const HEALTH_GUIDES: LibraryGuide[] = [
  {
    id: 'cancer-and-feelings',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Cancer and your feelings',
    summary: 'A cancer diagnosis changes the ground under you. Fear, anger, numbness and even laughter can come in one afternoon. This read is for the emotional side, from the first news to the time after treatment.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is like',
        body: `Many people remember the room, the chair and the word, and almost nothing after it. Shock is the mind taking in only as much as it can.

After that, life can split in two. There is a world of scans, results and appointments, and a world where the bins still need to go out. You may be treated as brave when you feel terrified, or as fragile when you want to talk about football.

There is no right way to have cancer. You do not have to fight, inspire anyone or be positive all the time.`,
      },
      {
        heading: 'What you might feel',
        body: `- Fear of dying, pain, treatment or leaving people behind
- Anger, including at people who are well
- Guilt, or searching for something you did to cause it
- Loneliness, even in a full house
- Grief for your body, your fertility, your work or your plans
- Worry about money
- Numbness, or feeling as if it is happening to someone else
- Relief at finally knowing what is wrong

Some feelings also have a physical cause. Steroids, hormone treatment, pain, tiredness and poor sleep can all change mood. Tell your team if you notice a sudden change.`,
      },
      {
        heading: 'Waiting for results',
        body: `Many people say that waiting is the hardest part. You cannot act, and your mind fills the space.

Ask how and when you will hear, and who to call if you have not. Decide whether you want to see results online by yourself, or hear them from someone who can explain. Plan the day before and the day itself: who will be with you, what you will eat, and one thing for your hands to do.`,
      },
      {
        heading: 'What the research says',
        body: `Distress is common, and most people do not have a mental health condition. A review of 94 studies using full interviews found that depression or a difficulty adjusting affected about one in four people with cancer in hospital care. Anxiety disorders affected about one in ten. If you are one of them, you are far from alone, and there is treatment.

Fear that cancer will come back can last long after treatment. In a trial with 222 people who had finished treatment, five sessions of a therapy designed for this fear reduced it more than relaxation sessions did, and the difference was still there six months later. Most of those people had had breast cancer, so we know less about others.`,
      },
      {
        heading: 'Things to try',
        body: `Bring three questions. Appointments move fast, so write the three that matter most and ask them first. Bring someone to take notes, or ask if you may record.

Choose who shares the news. Ask one person to update others, so that you do not have to say it twenty times.

Give people a job. "Please bring dinner on Tuesday" is easier for them, and more useful to you, than "Let me know if you need anything."

Make a place for fear. Set aside fifteen minutes to write down or say what frightens you. When it returns later, you can tell it that it has a time.

Keep one ordinary thing. A programme, a pet, a crossword. It reminds you that you are more than a patient.

Say what you need from a conversation. "I do not want advice today. Can you just sit with me?"

Be careful with searching. Choose one or two sources that your team trusts, and avoid searching at night. Figures describe large groups, and not you.`,
      },
      {
        heading: 'An example',
        body: `Marcus, 58, told everyone that he was "beating it". At night he sat in the bathroom with the tap on, so that his wife would not hear him cry. She was doing the same in the car.

A nurse asked how he was sleeping, and it came out. He and his wife agreed on ten minutes each evening when either of them could say the worst thing, and the other would not try to fix it. He also met a counsellor at the hospital.

After treatment, friends said that he must be delighted. He was, and he was also frightened before each scan. He now takes the day before off work, and walks with his brother.

This is a composite example.`,
      },
      {
        heading: 'After treatment ends',
        body: `People often expect to feel happy, and instead feel lost. The appointments that held you up have gone, your body may still be tired, and everyone else has moved on. This is when feelings that were put aside often arrive.

Ask your team for a written plan: which signs to report, who to call and when you will be seen. It can turn "every ache" into a short list. Return to work in steps if you can. Let people know that finishing treatment is not the same as being recovered.`,
      },
      {
        heading: 'If cancer cannot be cured',
        body: `Some people live for a long time with cancer that cannot be cured. Ask what is likely, if you want to know, and say so if you do not.

Palliative care is not only for the last days. It treats pain and other symptoms, and supports you and your family, sometimes alongside treatment. You can talk about what matters most to you, where you would like to be cared for, and who should speak for you. Many people feel lighter once this has been said.`,
      },
      {
        heading: 'Talking to children',
        body: `Children usually notice that something is wrong, and may imagine worse. Use the word "cancer". Tell them that they did not cause it, that they cannot catch it, and who will look after them.

Answer what they ask, and say "I do not know yet" when that is true. Keep their routine where you can, and let their school know.`,
      },
      {
        heading: 'If someone you love has cancer',
        body: `Keep turning up, including after the first month. Offer something specific. Ask "Do you want to talk about it or have a rest from it?" Avoid stories about other people's cancer, miracle cures and "everything happens for a reason".

You are allowed to be frightened and tired too. Find someone to talk to who is not the person who is ill.`,
      },
      {
        heading: 'Common myths',
        body: `"Being negative makes cancer worse." There is no good evidence that feeling sad or scared causes cancer or makes it grow. You do not have to guard your thoughts.

"You must stay strong for the family." Families often feel closer when they are allowed to know.

"If you were really grateful, you would not be sad." Gratitude and grief can sit side by side.`,
      },
      {
        heading: 'When to look for more support',
        body: `Tell your cancer team if you feel low, panicky or hopeless on most days, cannot sleep, are thinking of missing treatment, or are drinking more to cope. Many hospitals have counsellors, specialist nurses and advice about money. Cancer charities have helplines and groups.

Follow the emergency instructions your team gave you, especially for a fever during treatment, which can be urgent.

If you have thoughts of ending your life, tell someone on your team today, and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Feelings after a diagnosis', to: '/tools?tool=health-diagnosis-feelings' },
    talkPrompt: 'I have been affected by cancer and I have feelings I have not told anyone.',
    faq: [
      { q: 'Is it normal to feel depressed after a cancer diagnosis?', a: 'Sadness and fear are very common. Depression or a difficulty adjusting affects about one in four people in hospital care. If low mood lasts on most days, tell your team, because it can be treated.' },
      { q: 'How do I cope with fear of cancer coming back?', a: 'Ask for a written list of signs to report and who to call, plan the days around scans, and give worry a set time. If the fear rules your days, ask about therapy for fear of recurrence.' },
      { q: 'What should I say to someone with cancer?', a: 'Something simple and true, such as "I am so sorry. I am here." Offer specific help, keep in touch over time, and let them decide whether to talk about it.' },
    ],
    references: [
      'Mitchell, A. J. et al. (2011). Prevalence of depression, anxiety, and adjustment disorder in oncological, haematological, and palliative-care settings: a meta-analysis of 94 interview-based studies. The Lancet Oncology, 12(2), 160 to 174.',
      'Butow, P. N. et al. (2017). Randomized trial of ConquerFear: a novel, theoretically based psychosocial intervention for fear of cancer recurrence. Journal of Clinical Oncology, 35(36), 4066 to 4077.',
    ],
  },
  {
    id: 'long-term-tiredness',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Tired all the time: living with long-term fatigue',
    summary: 'This is not the tiredness that a weekend repairs. Lasting fatigue has many causes, some easy to treat and some not. Here is how to look for a cause, and how to live with it without crashing.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Everyone gets tired. Fatigue is different: rest does not fully mend it, and it can feel like heavy limbs, a slow mind or a battery that never reaches half.

It is called long-term, or chronic, when it lasts for months. It is a symptom, and not one illness. Because nobody can see it, people who live with it are often disbelieved, and may begin to doubt themselves.`,
      },
      {
        heading: 'What can cause it',
        body: `Several things may be happening together:
- Sleep: too little, shift work, insomnia, or sleep apnoea, which often comes with loud snoring
- Mood and stress: depression, anxiety, grief, burnout, trauma
- Physical health: low iron, thyroid problems, diabetes, heart, kidney or liver conditions, coeliac disease, infection, long COVID
- Hormones: pregnancy, heavy periods, menopause
- Medicines, including some for allergies, pain, blood pressure and mood
- Alcohol, eating too little, or being very inactive or overtrained
- Long-term conditions such as multiple sclerosis, lupus, cancer or chronic pain
- Myalgic encephalomyelitis, also called chronic fatigue syndrome or ME/CFS`,
      },
      {
        heading: 'What the research says',
        body: `A review of 26 studies looked at people who saw a family doctor because they were tired. About one in five had depression. About 3 in 100 had anaemia, 4 in 100 had a serious physical illness, and fewer than 1 in 100 had cancer. So a serious cause is not likely, and it is still right to be checked.

This does not mean that tiredness is "all in the mind". Depression affects the whole body, and many people's fatigue is not explained by it.`,
      },
      {
        heading: 'When effort makes you worse',
        body: `Some people feel much worse after activity that used to be easy, and not always at once. The crash can come hours or a day or two later, and may last for days. This is called post-exertional malaise. It is a main feature of ME/CFS, along with severe fatigue, sleep that does not refresh, and trouble with thinking.

If this happens to you, do not push through it. National guidance in England advises people with ME/CFS to stay within their energy limits, and says that programmes of fixed increases in exercise should not be offered as a treatment. Tell your doctor about the crashes, because this detail changes what help is right.`,
      },
      {
        heading: 'Getting checked',
        body: `Take notes for two weeks before you go:
- Hours slept, and whether you wake up refreshed
- When the tiredness is worst, and what came before it
- What happens the day after you do more
- Your mood, periods, pain, weight and appetite
- Everything you take, including alcohol and caffeine
- What you can no longer do

That last point matters. "I sit down to shower" tells a doctor more than "I am exhausted." Ask which causes have been ruled out, and what happens next if the tests are normal.`,
      },
      {
        heading: 'Things to try',
        body: `Find your usable amount. Notice what you can do on an average day without paying for it afterwards. Use that as your level, and not what you manage on your best day.

Rest before you need it. A planned ten minutes lying down, with no phone, can protect more energy than an hour after a crash.

Break things up. Fold half the washing. Sit to chop vegetables. Do one errand and not three.

Give your energy to something you like as well. If every bit goes on duties, life becomes only fatigue and chores.

Keep a steady wake time if you can, and let in daylight early.

Have a low day list. Easy food, a message you can copy to cancel plans, a comfortable programme. Write it on a better day.

Ask for changes. Working from home, a chair, shorter shifts, breaks or written instructions may be possible.`,
      },
      {
        heading: 'An example',
        body: `Leila, 38, had been exhausted since a virus in the spring. On good days she cleaned the whole flat, and then spent three days in bed. Friends said that she looked fine.

She wrote down her activity and saw the pattern. Her blood tests found low iron, which was treated, and helped a little. The crashes went on, so her doctor referred her to a specialist clinic. She began to stop at half of what she thought she could do.

She has not gone back to how she was. She has fewer lost days, she works from home two days a week, and she sees one friend every Friday for forty minutes. She says that being believed was the first treatment that worked.

This is a composite example.`,
      },
      {
        heading: 'The feelings that come with it',
        body: `Living with little energy brings losses: work, spontaneity, being the reliable one. You may feel guilty for resting, and angry when others complain of being tired.

Grieve for what has changed. Try to speak to yourself as you would to someone you believed. "I did two things today, and that is what today had in it."`,
      },
      {
        heading: 'If you care about someone who is always tired',
        body: `Believe them. Avoid "Have you tried…?" and "I am tired too." Ask, "What would save you some energy this week?" Invite them, and make it easy to say no or to leave early.

Remember that what you see on a good day may be paid for on days that you do not see.`,
      },
      {
        heading: 'Common myths',
        body: `"You just need more exercise." Movement helps many people, but it can make those with post-exertional malaise much worse.

"Normal tests mean nothing is wrong." Routine tests do not find every cause.

"Resting is lazy." For many conditions, planned rest is part of the treatment.

"It must be depression." It might be, or be a part of it. Both body and mood deserve a proper look.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor if tiredness has lasted for more than a few weeks, if you cannot explain it, or if it limits your life. Go soon if you also have weight loss you did not plan, fevers, night sweats, a new lump, unusual bleeding, or loud snoring with pauses in breathing. Do not drive when you are sleepy.

Get urgent medical help for chest pain, severe breathlessness, fainting, or sudden weakness or confusion.

If tiredness has left you hopeless or you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Break the boom and bust cycle', to: '/tools?tool=health-boom-bust' },
    talkPrompt: 'I am exhausted all the time and people do not seem to understand.',
    faq: [
      { q: 'Why am I tired even after sleeping?', a: 'Sleep may be poor in quality, or something else may be causing it, such as low mood, stress, low iron, thyroid problems, sleep apnoea, a medicine or a long-term condition. See a doctor if it lasts for more than a few weeks.' },
      { q: 'Should I exercise if I have chronic fatigue?', a: 'It depends on the cause. Gentle movement helps many people. If activity makes you much worse hours or days later, do not push through it, and ask for specialist advice.' },
      { q: 'What is pacing?', a: 'Pacing means staying within the energy you really have, with short activities and planned rest, so that you avoid doing too much on good days and crashing afterwards.' },
    ],
    references: [
      'Stadje, R. et al. (2016). The differential diagnosis of tiredness: a systematic review. BMC Family Practice, 17, 147.',
      'National Institute for Health and Care Excellence (2021). Myalgic encephalomyelitis (or encephalopathy)/chronic fatigue syndrome: diagnosis and management. NICE guideline NG206. https://www.nice.org.uk/guidance/ng206',
    ],
  },
  {
    id: 'seasonal-low-mood',
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: 'Seasonal low mood: when winter changes how you feel',
    summary: 'For some people, the darker months bring more than a dislike of the cold. If your mood falls at the same time each year, there is a name for it, and you can prepare before it arrives.',
    minutes: 5,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Many people feel a little flatter when the days are short. Seasonal affective disorder, often called SAD, is stronger. It is depression that comes and goes with the seasons, usually starting in autumn or winter and lifting in spring. The pattern has to repeat, and not happen in one bad year.

A smaller number of people have it the other way round, with low mood, poor sleep and restlessness in summer. Rainy seasons, long dark spells and moving to a country with less light can matter too.`,
      },
      {
        heading: 'How it can feel',
        body: `Winter depression often looks different from the picture people have of depression:
- Sleeping longer, and still finding it hard to get up
- Craving bread, sweets and heavy food, and gaining weight
- Limbs that feel heavy
- Wanting to stay at home and see nobody
- Less interest in things, and in sex
- Feeling low, guilty or irritable
- Work or study slipping at the same time every year

People often blame themselves: "I am lazy in winter." Looking back over several years can show a pattern that has nothing to do with character.`,
      },
      {
        heading: 'Why it happens',
        body: `The exact cause is not known. The main idea is that less daylight disturbs the body's inner clock, which helps to control sleep, energy and mood. Winter also brings less movement, fewer plans, higher bills, and for some people hard dates and family pressure.

It can be difficult to tell these apart. Asking "What changes for me when the days get shorter?" is more useful than finding one single cause.`,
      },
      {
        heading: 'What the research says',
        body: `Bright light can help. A review that combined 19 trials found that bright light treatment reduced symptoms more than a dim or pretend light did. The benefit was modest, and many of the studies were small.

Talking therapy may last longer. In one trial, 177 adults had six weeks of either light treatment or a cognitive behavioural therapy made for SAD. The two were similar in the next winter. By the second winter, depression had come back in 27 in 100 of those who had the therapy, compared with 46 in 100 of those who had used light.

Seasonal depression can also be treated with medication. A doctor can help you decide between these, or combine them.`,
      },
      {
        heading: 'Things to try',
        body: `Start before it starts. Note the week when things usually slip, and put your plan in place a month earlier.

Get outside in the morning. Daylight is much brighter than indoor light, even on a grey day. Take your coffee, call or walk to the bus outside.

Move your chair. Sit near a window, open the curtains as soon as you wake up, and clean the glass.

Keep one plan each week that needs another person. In winter, wait for motivation and it may not come. A plan with someone else often carries you out of the door.

Do something in winter that belongs to winter. Soup with a friend, candles, a long film, a swim followed by something hot. It gives the season something other than waiting.

Write to your winter self in summer. "It lifts. Last year it was March. Ring Ana."`,
      },
      {
        heading: 'If you want to try a light box',
        body: `Speak to a doctor or pharmacist first if you have an eye condition, diabetes that affects your eyes, bipolar disorder or a history of mania, or if you take a medicine that makes your skin or eyes sensitive to light. Bright light can trigger mania in some people.

Look for a box made for treating SAD, which filters out ultraviolet light, and follow its instructions on distance and time. It is usually used in the morning, because light in the evening can keep you awake. You do not look straight into it. Stop and ask for advice if you get headaches, eye trouble, or feel unusually wired.

Sunbeds are not a treatment. They can damage skin and eyes.`,
      },
      {
        heading: 'An example',
        body: `Every November, Ingrid, 29, stopped answering messages. By January she was sleeping eleven hours, and each spring she apologised to everyone. She had always thought she was a bad friend.

A doctor asked when it had last happened, and the one before. They saw four winters in a row. That year she began in October: a walk before work, a light box after checking with her doctor, and a standing Wednesday dinner with two friends who knew why.

January was still heavy. But she was at the table most Wednesdays, and nobody needed an apology in April.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"Everyone hates winter. It is not real." Disliking winter is common. SAD is a form of depression, and it can be severe.

"You only get it in very cold countries." It is linked more with light than with temperature, and it can happen in many places.

"A holiday in the sun will cure it." It may help for a while. A plan for the whole season usually does more.

"Just wait for spring." Several months of depression each year is a long time to wait without help.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor if low mood lasts for more than two weeks, returns each year, or affects your work, eating, sleep or relationships. Tell them about the pattern, and about any times when you had far more energy and needed little sleep, because this affects which treatment is safe.

Do not start or stop antidepressants on your own, even when spring comes.

If you feel that you cannot go on, or have thoughts of ending your life, please do not wait for the season to change. Use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Plan one lifting activity a day', to: '/tools?tool=mood-activity-plan' },
    talkPrompt: 'My mood drops at the same time every year, and I want to be ready for it.',
    faq: [
      { q: 'What is the difference between winter blues and SAD?', a: 'Feeling a little flat in winter is common, and you can still enjoy things. SAD is depression that returns at the same time of year, lasts for weeks and affects daily life.' },
      { q: 'Do SAD lamps work?', a: 'Bright light made for SAD can help. A review of 19 trials found a modest benefit. Check with a doctor first if you have an eye condition, bipolar disorder, or take medicine that makes you sensitive to light.' },
      { q: 'Can you have seasonal depression in summer?', a: 'Yes, although it is less common. It may bring poor sleep, less appetite and restlessness. A doctor can help you look at the pattern.' },
    ],
    references: [
      'Pjrek, E. et al. (2020). The efficacy of light therapy in the treatment of seasonal affective disorder: a meta-analysis of randomized controlled trials. Psychotherapy and Psychosomatics, 89(1), 17 to 24.',
      'Rohan, K. J. et al. (2016). Outcomes one and two winters following cognitive-behavioral therapy or light therapy for seasonal affective disorder. American Journal of Psychiatry, 173(3), 244 to 251.',
    ],
  },
  {
    id: 'prescription-medicine-dependence',
    category: 'addiction-and-recovery',
    subtopic: 'Alcohol and drugs',
    title: 'When a prescribed medicine becomes hard to manage',
    summary: 'You may have taken it exactly as you were told, or found yourself needing more than you should. Either way it is common, it is not a moral failing, and there are safe ways to change it. Please do not stop suddenly.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'Read this first',
        body: `Do not suddenly stop, or quickly cut down, a medicine you take regularly without speaking to a doctor or pharmacist. With some, including benzodiazepines, stopping suddenly can cause seizures. With others it can cause severe withdrawal.

If someone has taken too much, is very hard to wake, has slow or strange breathing, or has blue or grey lips, call emergency services now. Tell them what was taken. If you have naloxone and it may be an opioid, use it while you wait.`,
      },
      {
        heading: 'What it is',
        body: `Two different things are often mixed up.

Dependence means that your body has got used to a medicine, so you may feel unwell without it. It can happen to anyone who takes certain medicines as prescribed. It is an expected effect, and not a sign of addiction.

Addiction means that you feel driven to keep using it, and find it hard to control, although it is harming you. Misuse means taking it in a way that was not intended: more than prescribed, for a different feeling, or using someone else's.

You do not need to know which one fits before you ask for help.`,
      },
      {
        heading: 'Which medicines',
        body: `The ones most often involved are:
- Opioid painkillers, such as codeine, tramadol, oxycodone and morphine
- Benzodiazepines, such as diazepam, lorazepam and alprazolam
- Sleeping tablets, such as zopiclone and zolpidem
- Gabapentin and pregabalin
- Stimulants, such as those prescribed for ADHD

Antidepressants are not usually thought of as addictive, but stopping them can also cause withdrawal symptoms, so they need a plan too. Some medicines bought without a prescription, such as those with codeine, can cause the same problems.

Many people need these medicines, and are helped by them. This read is not a reason to stop something that is working for you.`,
      },
      {
        heading: 'Signs to notice',
        body: `- It does not work as well as it did, and you want a higher dose
- You run out early, or worry about running out
- You feel sick, sweaty, shaky, anxious or sleepless when a dose is late
- You take it for stress, sadness or sleep, when it was given for something else
- You see more than one doctor for it, or buy it online
- You hide how much you take
- You take it with alcohol
- People say that you seem sleepy, distant or different
- You have tried to cut down, and could not`,
      },
      {
        heading: 'What the guidance says',
        body: `Guidance for health services in England covers opioids, benzodiazepines, sleeping tablets, gabapentin, pregabalin and antidepressants. It says that dependence is an expected effect of several of these medicines, and should be explained before someone begins. If a medicine helped at first and then stopped working so well, raising the dose rarely brings the benefit back.

It also asks doctors to plan any reduction together with the person. In practice that means a pace that you have a say in, and that can be changed if it is too hard. If you have been told simply to stop, you can ask for a plan.`,
      },
      {
        heading: 'Things to try',
        body: `Write down the truth for one week. What you take, when, how much, and what you were feeling. Nobody else has to see it yet.

Book one conversation. If the words are hard, read them out: "I am taking more than I was prescribed. I am worried about stopping, and I need help to do it safely."

Use one doctor and one pharmacy. It makes it easier for someone to see the whole picture, and to spot combinations that are not safe.

Ask what else could help the first problem. If the pain, fear or sleeplessness is still there, cutting down is much harder. Ask about physiotherapy, therapy for insomnia, or other treatment.

Make the next dose slower. Keep the medicine locked away, or ask someone to hold it. Ask the pharmacy about smaller supplies.

Take what you no longer need back to a pharmacy. Do not share it or save it.

Avoid alcohol, and do not mix medicines that make you sleepy unless your doctor has agreed. Together they can stop your breathing.`,
      },
      {
        heading: 'If you are cutting down with a doctor',
        body: `You may feel worse for a time. Withdrawal can bring back anxiety, pain or poor sleep, and it is easy to believe that the old problem has returned for good. Ask beforehand what to expect, who to call, and what would mean slowing down.

Plan for the harder days: simple food, fewer duties, company. Going slower is not failure.

After a break or a reduction your body is less used to the medicine. Going back to an old dose can be fatal, especially with opioids. If you slip, tell your doctor before you take more.`,
      },
      {
        heading: 'An example',
        body: `Paul, 47, was given codeine after he hurt his back. A year later he was taking it before difficult meetings, and buying more from a second pharmacy. He told nobody. He thought that addiction happened to other people.

One Sunday he ran out, and spent the night sweating and shaking. On Monday he read a sentence from his phone to his doctor. She did not look shocked. They made a slow plan, and he saw a physiotherapist and a counsellor.

It took eight months, with two pauses. The hardest part, he says, was the sentence.

This is a composite example.`,
      },
      {
        heading: 'If you are worried about someone',
        body: `Choose a calm moment and say what you have seen: "You have been very sleepy this week, and I found three empty boxes. I am worried, and I am not angry." Offer to go with them to a doctor or pharmacist.

Do not throw their medicine away or make them stop. It could be dangerous. If they take opioids, learn the signs of an overdose, and ask a pharmacist whether you can keep naloxone at home.`,
      },
      {
        heading: 'Common myths',
        body: `"A doctor gave it to me, so it cannot be a problem." Prescribed medicines can cause dependence too.

"If I get withdrawal, I am an addict." Withdrawal shows that your body has adapted.

"I should be able to stop by willpower." With some medicines, stopping by willpower is unsafe.

"They will take it away if I tell them." You can ask at the start for any change to be gradual, and agreed with you.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to a doctor or pharmacist if you recognise yourself here, even if you are not ready to change anything. Drug and alcohol services help with prescribed medicines too, and many do not need a referral. Talk to a doctor before any change if you are pregnant, have epilepsy, or have had severe withdrawal before.

Get urgent help for a seizure, confusion, seeing things that are not there, chest pain or trouble breathing.

If you have thoughts of ending your life, move the medicines away from you or give them to someone, and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Change readiness', to: '/tools?tool=change-readiness' },
    talkPrompt: 'I am worried about how I use a medicine that was prescribed to me.',
    faq: [
      { q: 'Can I become dependent on medicine I take as prescribed?', a: 'Yes. With some medicines, such as opioids, benzodiazepines and some sleeping tablets, the body can adapt even when they are taken correctly. This is not the same as addiction. Ask your doctor before changing anything.' },
      { q: 'Is it safe to stop suddenly?', a: 'Often it is not. Stopping benzodiazepines suddenly can cause seizures, and other medicines can cause severe withdrawal. Speak to a doctor or pharmacist about a gradual plan.' },
      { q: 'How do I tell my doctor that I am taking too much?', a: 'Keep it short, and read it out if you need to: "I am taking more than I was prescribed, I am worried about stopping, and I need help to do it safely."' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Medicines associated with dependence or withdrawal symptoms: safe prescribing and withdrawal management for adults. NICE guideline NG215. https://www.nice.org.uk/guidance/ng215',
    ],
  },
];
