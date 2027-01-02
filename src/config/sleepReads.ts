import type { LibraryGuide } from './libraryGuides';

/**
 * The sleep reads, written as one set so that each answers a different question.
 * The ones they replaced are in src/lib/retired.ts. They are complete as they
 * are: no shared paragraphs are added to them.
 */
export const SLEEP_READS: LibraryGuide[] = [
  {
    id: "sleep",
    category: 'sleep',
    title: "How to sleep better: what really works",
    summary: "Why trying harder keeps you awake, the few changes that help most, and when to ask a doctor.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Keep a sleep diary", to: "/tools?tool=sleep-diary" },
    sections: [
      { heading: "What it can feel like", body: `You yawn all evening. Then you lie down, and you are wide awake. You turn the pillow, look at the clock and work out how many hours are left.

After a few weeks you may start to dread bedtime. You sleep on the sofa without trying, and the bed itself seems to wake you up.` },
      { heading: "Before you change your sleep", body: `Some of the steps below can leave you more tired for the first week or two. For most people that passes.

Talk to a doctor first if you have bipolar disorder or epilepsy. Losing sleep can set off a high mood or a seizure. Ask first, too, if you are pregnant, are likely to fall at night, or drive or use machines for work.` },
      { heading: "Why it happens", body: `Two things bring sleep. The first is how long you have been awake: the longer it is, the sleepier you get. The second is your body clock, which likes the same times each day.

Worry, pain, caffeine and bright light can keep you awake even when both are working.

Trying hard is part of the problem. Sleep is one of the few things that effort makes worse. And if you lie awake in bed night after night, your body learns that bed is a place for being awake.` },
      { heading: "What keeps it going", body: `These all make sense when you are tired. They also make the next night harder:
- Going to bed early to catch up.
- Staying in bed for hours, hoping.
- Sleeping late, or taking a long nap, after a bad night.
- Checking the time.
- Coffee to get through the day, and alcohol to get to sleep.` },
      { heading: "The four changes that help most", body: `Start with the first one. Add another when it feels normal.

1. Get up at the same time every day, weekends too. This steadies your body clock more than anything you do at bedtime.

2. Go to bed when you are sleepy, not only tired. Sleepy means your eyes are closing.

3. If you have been awake for what feels like 20 minutes, get up. Keep the light low and do something dull. Go back when you are sleepy. Do not look at the clock to measure it. If getting up is not safe for you, sit up in bed with a small light instead.

4. Keep the bed for sleep and sex. Worry, work and scroll somewhere else.` },
      { heading: "Smaller things that help", body: `- Give yourself a slower last hour, with low light.
- Write tomorrow’s list an hour or two before bed.
- Go into daylight soon after you get up.
- Try two weeks with no caffeine after midday.
- Look at alcohol. It helps you fall asleep, and then breaks up the second half of the night.
- Turn the clock to the wall. Keep the room cool, dark and quiet.

These support the four changes. On their own they are rarely enough for a sleep problem that has lasted months.` },
      { heading: "An example", body: `Hassan had to be up at six, so he went to bed at ten. He was usually awake until one.

He made two changes. He waited until his eyes were heavy, which was closer to midnight. And if he was still awake after a while, he sat in the kitchen with a dull book and a small lamp.

The first week was hard and he was tired. In the third week he was asleep soon after lying down on most nights. Only then did he start going to bed a little earlier.

This is a made-up example.` },
      { heading: "If it does not help straight away", body: `Give it two or three weeks. The first nights are often worse, and that does not mean it is failing.

People often feel better in the daytime before they sleep much longer. So do not judge it by the number of hours. Ask yourself how the day went.` },
      { heading: "What about sleeping tablets?", body: `They can help for a short time. They do not treat what keeps the problem going, and some are hard to stop. If you already take them, do not stop suddenly. Ask your doctor how to come off them.

Talk to a doctor or pharmacist before you try melatonin, herbal products or tablets from a shop.` },
      { heading: "When to see a doctor", body: `See a doctor if sleep has been bad on three or more nights a week for three months, or sooner if it is spoiling your days. Ask for CBT for insomnia, called CBT-I. It is the treatment that sleep doctors recommend first, with a person or online.

See a doctor soon if:
- you snore loudly, gasp, or someone has noticed your breathing stop
- your legs will not keep still at night
- you nod off when you do not mean to. Do not drive when you are sleepy.
- you hardly need sleep and feel full of energy

If you cannot sleep and you are thinking about ending your life, please do not wait for the morning. Open Get help now.` },
    ],
    faq: [
      { q: "Do I need eight hours?", a: "Not everyone does. Most adults need between seven and nine, and some feel well with a little less. How you feel in the day tells you more than the number." },
      { q: "Is lying still as good as sleep?", a: "No, but resting does no harm. If you are calm, stay where you are. If you are getting frustrated, get up for a while." },
      { q: "Can I catch up at the weekend?", a: "A little. But long lie-ins move your body clock, and Sunday night is often the one that suffers." },
    ],
    references: [
      "Riemann, D. et al. (2023). The European Insomnia Guideline: an update on the diagnosis and treatment of insomnia 2023. Journal of Sleep Research, 32(6), e14035.",
      "Edinger, J. D. et al. (2021). Behavioral and psychological treatments for chronic insomnia disorder in adults. Journal of Clinical Sleep Medicine, 17(2), 255 to 262.",
      "Trauer, J. M. et al. (2015). Cognitive behavioral therapy for chronic insomnia. Annals of Internal Medicine, 163(3), 191 to 204.",
    ],
  },
  {
    id: "racing-mind-at-night",
    category: 'sleep',
    title: "When your mind races at night",
    summary: "Why worries get loud in the dark, what to do now if you are awake, and what to do tomorrow so it happens less.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Open Park the worry", to: "/tools?tool=park-the-worry" },
    sections: [
      { heading: "If you are awake right now", body: `- Do not check the time. It starts the sums, and the sums start the worry.
- Tell yourself: “This is night thinking. I will look at it in the morning.”
- If something feels important, write down three words on paper. That is enough to find it again.
- Rest your mind on something plain, such as walking slowly through a house you know well, room by room.
- If you are wide awake or upset, get up. Low light, something dull, and back to bed when you are sleepy.

That is enough for tonight. The rest of this read can wait until the day.` },
      { heading: "What this can feel like", body: `You wake suddenly, and it is 3:12. Within seconds your mind has found something: a bill, a conversation, a pain. In the dark it feels urgent and very large. You try to sleep, and listen to yourself trying.

Or you have not slept yet at all. You were tired on the sofa, and your mind switched on with the light off.` },
      { heading: "Why it happens", body: `All day there is something to do. Bed is often the first quiet moment, so everything you have put off arrives at once.

At night there is nobody to ask and nothing to be done. You are tired too, and a tired mind sees things as worse. That is why something can seem impossible at three and only annoying at nine.

Everyone wakes several times a night, and mostly we do not remember it. Sleep is lighter in the second half, so a noise, a full bladder, a warm room or a worry can wake you fully then.` },
      { heading: "What keeps it going", body: `- Pushing thoughts away. They usually come back stronger.
- Solving problems in bed. Your mind learns that this is when you do it.
- Picking up your phone.
- Going to bed earlier the next night, which gives you more time awake.` },
      { heading: "What to do in the day", body: `The night gets easier when worries have somewhere else to go.

In the early evening, take ten minutes and some paper. Write down each thing on your mind. Next to it, write one next step and when you will do it. If there is no step, write “nothing to do tonight”. Then put the list in another room.

It also helps to get up at the same time each day, go into daylight early, and have no caffeine after midday.` },
      { heading: "An example", body: `Sofia woke at half past three almost every night and planned her work until five.

She put a notebook on a chair outside the bedroom. After dinner she wrote down what was on her mind, with one next step beside each thing. When she woke, she told herself, “It is on the paper.” If she was still awake after a while, she sat on the sofa under a blanket and listened to an old radio play.

She still wakes up. But she is usually awake for ten minutes, not ninety.

This is a made-up example.` },
      { heading: "If the worry is real", body: "Sometimes the problem is serious: money, a relationship, your health. Night is still the wrong time to solve it. Write one line: who will you ask about this tomorrow? Then it has a place to go." },
      { heading: "If you share a room", body: "Agree in the daytime that getting up is part of the plan, and leave a blanket and a small lamp somewhere quiet. At night, “We will look at it tomorrow, together” is often all that is needed." },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if this happens on most nights for more than a month, if you often wake very early and feel low, or if you wake up choking or gasping.

If your thoughts at night turn to ending your life, do not wait for the morning. Open Get help now.` },
    ],
    faq: [
      { q: "Why do I always wake at the same time?", a: "Sleep comes in cycles, so you may wake at similar points each night. Looking at the clock then makes you remember it." },
      { q: "Why is my anxiety worse at night?", a: "There is less to distract you, and tiredness makes problems feel bigger." },
      { q: "Should I eat something if I wake?", a: "Not as a habit, because your body can start to expect it. If you are truly hungry, have something small." },
    ],
    references: [
      "Harvey, A. G. (2002). A cognitive model of insomnia. Behaviour Research and Therapy, 40(8), 869 to 893.",
      "Harvey, A. G. & Payne, S. (2002). The management of unwanted pre-sleep thoughts in insomnia. Behaviour Research and Therapy, 40(3), 267 to 277.",
      "Scullin, M. K. et al. (2018). The effects of bedtime writing on difficulty falling asleep. Journal of Experimental Psychology: General, 147(1), 139 to 146.",
    ],
  },
  {
    id: "after-a-bad-night",
    category: 'sleep',
    title: "Getting through the day after a bad night",
    summary: "A short read for a tired day: what to do today, and how to make tonight easier.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Open Sleep wind-down", to: "/tools?tool=sleep-wind-down" },
    sections: [
      { heading: "First, this", body: `One bad night feels awful, but most people cope better than they expect. You will probably feel foggy, snappy or close to tears. That is tiredness. It is not a sign that you are falling apart.

If you feel very sleepy, do not drive or use machines today.` },
      { heading: "This morning", body: `- Get up at your usual time, even though it is hard.
- Go into daylight soon, if you can.
- Eat something, and have your coffee before midday.
- Choose the one or two things that must happen today. Move the rest.` },
      { heading: "This afternoon", body: `- Walk for a few minutes when you start to fade.
- If you need a nap, set an alarm for 20 to 30 minutes, and take it before the middle of the afternoon.
- Write things down. Your memory is not at its best.
- Leave big decisions and hard conversations for another day.` },
      { heading: "Tonight", body: "Go to bed at about your usual time, when you are sleepy. Going much earlier often means more time lying awake. Being tired is on your side tonight: many people sleep more deeply after a bad night." },
      { heading: "When your mind says “I will never cope”", body: `Try: “I am tired, so this feels bigger than it is.” Then do only the next thing.

You do not have to fix your sleep today. You only have to get to this evening.` },
      { heading: "Why everything feels worse today", body: `After a short night, feelings get stronger and patience gets shorter. A small remark can hurt, and an ordinary problem can look as if it cannot be solved. You may be hungrier too, mostly for sweet and salty things.

None of this tells you anything about your life. It tells you that you are tired. If a dark thought comes up today, write it down and look at it again after a better night. Most of them do not look the same.

It works the other way round as well. If you spend the day watching yourself for signs of tiredness, you will find a great many. Notice it, and then give your attention back to what you are doing.` },
      { heading: "If you have to work, study or look after someone", body: `- Do the thing that needs the most thought first, while the morning helps you.
- Read important messages twice, or ask someone to look over them. Do not send anything angry today.
- Take short breaks before you need them. Five minutes outside does more than half an hour of staring.
- Tell one person, “I slept badly, so I am a bit slow today.” Then you do not have to pretend.
- With children, choose the easy version of everything: bread for dinner, a film, an early bath. They will remember that you were there, not what you cooked.
- If your work is dangerous, or other people’s safety depends on you, tell whoever is in charge. That is responsible, not weak.` },
      { heading: "What makes the next night harder", body: `These are all understandable, and they are the usual way one bad night becomes three:
- Lying in until late, or sleeping on the sofa in the evening.
- Coffee, energy drinks or cola in the afternoon.
- A drink to make sure that you sleep tonight.
- Cancelling everything and staying in bed.
- Reading about sleep all day, and working out how many hours you need to catch up.

You do not need to catch up hour for hour. Your body does most of the repair by itself, by sleeping more deeply.` },
      { heading: "An example", body: `Ella had a terrible night before an important meeting. She wanted to cancel everything.

She got up at her usual time and walked around the block. She told her colleague that she had slept badly, and did the two things that mattered. The rest she moved to Thursday. That night she went to bed at her normal time, and slept.

This is a made-up example.` },
      { heading: "A plan for today, hour by hour", body: `When you are this tired, deciding is hard. Here is a day that is already decided. Change what does not fit.

- Morning: get up, open the curtains, drink some water and eat something. Go outside for ten minutes, even if it is grey.
- Late morning: the one thing that matters most today. Everything else may be average.
- Midday: a proper meal, and your last coffee.
- Early afternoon: if you can hardly keep your eyes open, lie down for 20 minutes with an alarm. Otherwise take a short walk.
- Late afternoon: easy jobs, or none.
- Evening: something pleasant and quiet that is not about sleep. Keep the lights low for the last hour.
- Bed: when you are sleepy, and not hours earlier than usual.` },
      { heading: "If you are afraid of tonight", body: `It is common to start thinking about the night at about four in the afternoon. What if it happens again? That fear keeps more people awake than the bad night itself.

Tell yourself what is true: “If I sleep, good. If I do not, I have already shown that I can get through the day after.” Then decide now what you will do if you wake up. If you are calm, stay in bed and rest. If you are getting frustrated, get up, sit somewhere dim, and go back when you are sleepy. Do not look at the clock.

With that decided, there is nothing more to prepare. Trying hard to sleep is the one thing that does not work.` },
      { heading: "Look back once, and then leave it", body: `Tomorrow or the day after, ask yourself once what was going on that night. Was it an argument, a worry, pain, alcohol, a late meal, or a room that was too warm? Sometimes there is an answer, and you can change something. Sometimes there is none.

If nothing stands out, let it be a bad night. You do not have to find a reason for every one of them.` },
      { heading: "If someone needs you at night", body: `If a baby, a child or someone who is ill keeps waking you, much sleep advice does not fit. Share the nights if you possibly can, rest when it is offered, and let the house be untidy.

If you cannot sleep even when they do, or your mood is getting darker, tell a doctor or midwife soon.` },
      { heading: "When to look for more support", body: "See a doctor if bad nights happen most of the time for more than a month, or if you nod off in the daytime without meaning to. If you are this tired and thinking about ending your life, open Get help now." },
    ],
    faq: [
      { q: "Will one bad night harm me?", a: "No. Nearly everyone has them. It is unpleasant, and the risk today is mainly in driving and in doing dangerous work when you are sleepy." },
      { q: "Should I cancel my plans for tonight?", a: "Keep the ones that do you good, and go home a little earlier. An evening with someone you like is often better than an evening of worrying about sleep." },
      { q: "What if tonight is bad too?", a: "Then tomorrow is another day for this read. Two or three bad nights are still ordinary. If it goes on for weeks, read \"How to sleep better\", or talk to a doctor." },
      { q: "Should I take something to sleep tonight?", a: "One bad night does not need a tablet. If you are thinking about it because there have been many, ask a doctor or pharmacist first." },
    ],
    references: [
      "Milner, C. E. & Cote, K. A. (2009). Benefits of napping in healthy adults. Journal of Sleep Research, 18(2), 272 to 281.",
      "Riemann, D. et al. (2023). The European Insomnia Guideline. Journal of Sleep Research, 32(6), e14035.",
    ],
  },
  {
    id: "sleep-when-you-work-nights",
    category: 'sleep',
    title: "Sleeping when you work nights or changing shifts",
    summary: "Your body is not doing it wrong. How to protect your sleep in the daytime, stay awake at work and get home safely.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Open A sleep plan for shift work", to: "/tools?tool=shift-sleep-plan" },
    sections: [
      { heading: "What this can feel like", body: `You come home as everyone else gets up. You are exhausted, and after four hours you are awake again, with the sun behind the curtains and a neighbour drilling.

On your days off you want to see people, so you turn your sleep round again. You may feel like a guest in your own life.` },
      { heading: "Why it is so hard", body: `Your body clock is set mainly by light. It expects you to sleep when it is dark, and it does not change completely because your rota did. So daytime sleep is often shorter and lighter, even when you do everything right.

You cannot fix that with willpower. You can protect the sleep you have.` },
      { heading: "Protect your daytime sleep", body: `- Go to bed as soon as you can after you get home, at about the same time after each night shift.
- Make the room as dark as you can. An eye mask works too.
- Use earplugs or a steady sound, and put your phone on silent, with only the people who really need to reach you allowed through.
- Tell the people you live with your sleeping hours. Put them on the fridge. “Would you ring me at three in the morning?” often explains it.
- If you only sleep four or five hours, add a second sleep before your shift.` },
      { heading: "Before and during a night shift", body: `- Sleep for a while in the afternoon or evening before your first night.
- Keep the lights bright in the first part of the shift, if you can.
- Have caffeine early in the shift, and stop in the second half, so that it does not keep you awake at home.
- If your work allows it, a nap of 15 to 30 minutes in a break helps. Give yourself time to wake up properly before you do anything risky.
- Eat something light in the night, and your main meal before the shift.` },
      { heading: "Getting home safely", body: `The journey home is the most dangerous part. If your eyes are closing, or you cannot remember the last few minutes of road, you are not safe to drive.

Get a lift, take a bus or train, or sleep for a while before you set off. Opening the window or turning up the music does not keep you awake. If it happens while you are driving, stop somewhere safe.` },
      { heading: "Days off", body: `Many people find it easiest to meet in the middle. After your last night, sleep for a few hours in the morning, get up around midday, and go to bed a little later than usual that night.

Plan one thing with people you love before the week fills up. Missing everyone is part of why this is hard.` },
      { heading: "An example", body: `Amara works three nights, then four days off. She used to come home, tidy up, take the children to school and lie down at ten. By one she was awake.

Now her sister does the school run on those days, and Amara is in bed by half past eight with an eye mask. She sleeps until two, and again from six to half past seven. The kitchen is a mess until Thursday. She is a lot less short with everybody.

This is a made-up example.` },
      { heading: "If you plan the rota, or can ask", body: "These are fair things to ask for: shifts that move later, from days to evenings to nights, and not the other way; fewer nights in a row; enough hours between shifts to sleep; and the rota early." },
      { heading: "When to see a doctor", body: `See a doctor if, after three months of shifts, you still cannot sleep when you have the chance or cannot stay awake at work. It has a name, shift work disorder, and there are treatments. Go sooner if you have nodded off while driving.

Ask before you start night work if you have bipolar disorder, epilepsy, diabetes or heart trouble, are pregnant, or take medicine at set times.

If you feel low for most of two weeks, tell someone. If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Should I take melatonin after a night shift?", a: "It may help some people a little, but the evidence is weak. Ask a doctor or pharmacist first." },
      { q: "Is it better to stay on night hours on my days off?", a: "If you work nights all the time, keeping part of your sleep at the same hours helps. Most people with a family do not manage all of it, and meeting in the middle is fine." },
    ],
    references: [
      "American Academy of Sleep Medicine (2025). Clinical practice guideline: treatment of shift work disorder.",
      "National Institute for Occupational Safety and Health (NIOSH). Training for Nurses on Shift Work and Long Work Hours.",
    ],
  },
  {
    id: "staying-up-late-for-yourself",
    category: 'sleep',
    title: "Staying up late because it is the only time that is yours",
    summary: "You are tired, and you stay up anyway. Why it makes sense, and how to get time for yourself without paying for it tomorrow.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Open An evening that is yours", to: "/tools?tool=evening-of-your-own" },
    sections: [
      { heading: "What this can feel like", body: `The work is done and everyone is asleep. At last nobody wants anything from you. You know you should go to bed. You watch one more episode, and then another, or you scroll without really enjoying it.

In the morning you promise yourself that tonight will be different.` },
      { heading: "Why it makes sense", body: `You are not lazy or bad at going to bed. If the whole day belongs to other people, the night is the only part left. Going to bed can feel like handing that over too.

It is also hardest to stop when you are tired. The part of you that says “enough” is tired as well, and the next episode starts by itself.

Researchers call this bedtime procrastination: going to bed later than you meant to, when nothing outside is stopping you.` },
      { heading: "What it costs", body: "You borrow the time from tomorrow. Then tomorrow is harder, you get less of it for yourself, and at night you need the escape even more." },
      { heading: "Keep the time, and move some of it", body: `Taking your evening away will not work. You need it. Try this instead:
- Ask what the late hour gives you. Is it quiet, fun, being alone, or nobody needing you?
- Give yourself that earlier, on purpose, even for 20 minutes. Tell the people at home that it is yours.
- Choose something you truly like. An hour of scrolling often leaves you as empty as before.
- Decide the ending before you begin: one episode, then the light goes off. Turn off autoplay.
- Get ready for bed before your time starts, not after. Then you only have to lie down.
- Move your bedtime by 15 minutes, not two hours.` },
      { heading: "If there really is no time in the day", body: `Then the problem is not your bedtime. Something has to come off your day, or be shared. Pick one job this week that somebody else could do, or that can stay undone.

If you stay up because you dread tomorrow, look at what you are dreading. If you stay up because that is when the house is safe or calm, please see the read “Domestic abuse and coercive control”, or open Get help.` },
      { heading: "When you are in the middle of it", body: `It is half past twelve and you have noticed. That is the hardest part done.

- Do not start with “I should go to bed.” Start with “What would I like now?” If the answer is sleep, or peace, the screen is not giving it to you.
- Stand up before you decide. Once you are standing, half of it is done.
- Put the phone on charge in another room, or at least out of reach.
- Do not finish the episode. They end on purpose at the point where you want the next one. Stop in the middle, when it is quiet.
- Be kind about it. Being angry with yourself keeps you awake for longer.

If you carry on tonight after all, then enjoy it, properly. Half watching with a bad conscience is the worst of both.` },
      { heading: "A plan for the first week", body: `Nights 1 and 2: change nothing. Write down when you wanted to go to bed, when you did, and what you were doing in between.

Nights 3 and 4: put 20 minutes for yourself somewhere earlier in the day. It may be in the car, in the bath, or on a bench. Tell whoever needs to know.

Nights 5 and 6: get ready for bed before your evening begins, and set an alarm for the time you would like to stop. Give it a friendly name.

Night 7: look at what you wrote. What did the late hour give you that you did not get anywhere else? That is what your days need more of. Keep the one change that helped, and try one more next week.` },
      { heading: "If you live with someone", body: `Sometimes it is the only time you have alone. Say so, before it turns into an argument: “I need some time with nobody around. It is not about you.”

Sometimes it is the only time you have together, and both of you are too tired for it. Then move one evening a week forward: no washing up, no television, children in bed first.

And if one of you always does the evening and the other always has it free, that is worth a conversation in daylight.` },
      { heading: "An example", body: `After the children were asleep, Mei watched videos until one. She did not even like them. What she liked was that nobody was calling her name.

She asked her partner to take the children’s bath on two evenings. On those days she sits in the car with a coffee and a book for half an hour. She still watches something at night, in her pyjamas, with her teeth already brushed. It ends at half past eleven on most nights.

This is a made-up example.` },
      { heading: "If it does not work straight away", body: `Some nights you will stay up again. That does not mean that the plan has failed. Look at the day before it. Was there any time that was yours? Were you angry, lonely, or dreading the morning? The late nights often follow the days when nobody asked how you were.

Count the nights that went better, and not only the ones that did not. Going from six late nights a week to three gives you back a good deal of sleep.

And change one thing at a time. If you ban the phone, move your bedtime and give up your series in the same week, you will miss all of it at once, and by Thursday it will all be back.` },
      { heading: "What to do with the time instead", body: `It should feel like yours, and it should be easy to stop. Some ideas that other people like:
- A long shower or bath with the door locked.
- One chapter, on paper.
- Music in the dark, for the length of three songs.
- A call with a friend who makes you laugh, earlier in the evening.
- Something with your hands, such as drawing, knitting or fixing something.
- Nothing at all. Sit with a warm drink and look out of the window.

Keep the series if you love it. Just give it a place where it can end.` },
      { heading: "When to look for more support", body: `If you stay up because you are afraid to sleep, because your mind will not stop, or because you feel low or empty, the hour is not the real problem. A doctor or therapist can help with that.

If you often only feel awake late at night and cannot wake in the morning, whatever you do, your body clock may run late. Tell a doctor. If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Is this the same as insomnia?", a: "No. With insomnia you go to bed and cannot sleep. Here you could sleep, but you put off going to bed." },
      { q: "I am simply a night person. Is that bad?", a: "No. Some people's body clocks run later. It is only a problem if you have to get up early and are tired all day. If you can, choose working hours that suit you." },
      { q: "Is it the phone's fault?", a: "Partly. It is made so that you do not stop. But if you only take the phone away and leave the day as it is, you will find something else." },
      { q: "Can it really change?", a: "Probably. In one small study of 60 young adults, people who had a short programme went to bed sooner than those who waited. Larger studies are still needed." },
    ],
    references: [
      "Kroese, F. M. et al. (2014). Bedtime procrastination: introducing a new area of procrastination. Frontiers in Psychology, 5, 611.",
      "Jeoung, S. et al. (2023). A randomized controlled trial of a behavioral intervention for bedtime procrastination. Sleep Medicine, 108, 104 to 123.",
    ],
  },
  {
    id: "waking-up-unable-to-move",
    category: 'sleep',
    title: "Waking up and not being able to move",
    summary: "It is called sleep paralysis. It is frightening, it passes by itself, and it does not harm you. What it is and what helps.",
    minutes: 4,
    updated: '2027-01-01',
    tryIt: { label: "Try the \"I had a bad dream\" Moment", to: "/moments/bad-dream" },
    sections: [
      { heading: "If it has just happened", body: `It is over. You are awake, and you can move now.

Sit up, put on a light and have some water. Stay up for a few minutes before you lie down again, and turn onto your side.` },
      { heading: "What this can feel like", body: `You are awake. You can see the room. But you cannot move or speak. You may feel a weight on your chest, hear footsteps, or be certain that somebody is in the room.

It usually lasts for seconds or a few minutes, though it can feel much longer. Then it lets go by itself.` },
      { heading: "What is happening", body: `In the part of sleep when we dream most, the body switches the muscles off, so that we do not act out our dreams. Sometimes you wake up before they are switched on again. Your mind is awake, and your body is still asleep for a moment.

A piece of the dream can carry on with your eyes open. That is why people see or hear things. It does not mean that you are losing your mind.

You are still breathing. Breathing can feel heavy or shallow, because the chest muscles are resting too, but the muscle that does most of the work carries on.` },
      { heading: "You are not the only one", body: `Around one person in thirteen has it at least once in their life. It is more common in students and in people who live with anxiety or trauma.

People all over the world have known it, and many cultures have a name or a story for it. You may have grown up with one. Whatever it means to you, the things below can still help.` },
      { heading: "While it is happening", body: `- Tell yourself: “This is sleep paralysis. It will pass.”
- You do not have to fight it.
- Some people find it ends sooner if they try to move something small, such as a finger or a toe, or the tongue.
- You can keep your eyes closed.` },
      { heading: "What makes it less likely", body: `It comes more often when sleep is short or broken.
- Go to bed and get up at about the same times.
- Get enough sleep. Most adults need seven to nine hours.
- Sleep on your side. It happens more on your back.
- Go easy on alcohol, caffeine and big meals in the evening.` },
      { heading: "An example", body: `In the week of his exams, Kwame woke and could not move. He was sure that a man was standing by the door. He lay there, terrified, and then it stopped. He did not tell anyone for a month.

When he told his sister, she said, “I get that too.” He started going to bed at a steady time and sleeping on his side. It has happened twice since then. Both times he thought, “Oh, this,” and waited.

This is a made-up example.` },
      { heading: "If someone close to you has this", body: "Say their name calmly and touch their arm, if you have agreed that beforehand. Afterwards, do not laugh or argue about what they saw. “That sounds frightening. It is over now” is enough." },
      { heading: "When to see a doctor", body: `It is not dangerous by itself. See a doctor if it happens often, if you are afraid to sleep, or if you are very tired in the daytime.

Go soon if you fall asleep suddenly in the day, or if your muscles go weak when you laugh or get excited. Those can be signs of narcolepsy, which can be treated.

Call your local emergency number if you cannot move or speak properly and it does not pass within minutes, if one side of your face or body is weak, or if you have chest pain or cannot breathe properly once you are fully awake.` },
    ],
    faq: [
      { q: "Can I die from sleep paralysis?", a: "No. It passes by itself, and you keep breathing the whole time." },
      { q: "Why did I see someone in the room?", a: "A piece of a dream was still going while your eyes were open. It is very common in sleep paralysis." },
    ],
    references: [
      "Sharpless, B. A. & Barber, J. P. (2011). Lifetime prevalence rates of sleep paralysis: a systematic review. Sleep Medicine Reviews, 15(5), 311 to 315.",
      "Sharpless, B. A. (2016). A clinician’s guide to recurrent isolated sleep paralysis. Neuropsychiatric Disease and Treatment, 12, 1761 to 1767.",
      "NHS. Sleep paralysis.",
    ],
  },
];
