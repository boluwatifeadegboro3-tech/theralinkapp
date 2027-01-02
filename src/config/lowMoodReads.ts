import type { LibraryGuide } from './libraryGuides';

/**
 * The reads on low mood and depression, written as one set so that each answers
 * a different question. The ones they replaced are in src/lib/retired.ts. They
 * are complete as they are: no shared paragraphs are added to them.
 */
export const LOW_MOOD_READS: LibraryGuide[] = [
  {
    id: "depression",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Depression: more than feeling low",
    summary: "How depression differs from a bad week, what keeps it going, and what to do first when everything feels too much.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open the low mood Moment", to: "/moments/low" },
    sections: [
      { heading: "If you are struggling right now", body: "If you are in danger now, or have hurt yourself, call your local emergency number. If you are thinking about ending your life, open Get help now and talk to someone today. You do not have to be sure, and you do not have to know what to say." },
      { heading: "What it can feel like", body: `People expect depression to look like crying. Often it looks like a sink of dishes that has been there since Sunday. It is reading the same message four times and not answering. It is sitting in the car outside work because walking in takes more than you have.

You may feel sad. You may feel nothing at all, or only irritated. You may be getting everything done and smiling at the right moments, and go to bed wondering what any of it is for.

Many people do not call it depression. They say they are tired, or lazy, or not trying hard enough. If that is what you have been telling yourself, read on before you decide.` },
      { heading: "How it differs from a bad week", body: `Everyone has low days, and after a loss or a shock they can go on for some time. That is not an illness.

Doctors start to think of depression when the low mood, or the loss of interest in almost everything, is there for most of the day, nearly every day, for two weeks or more. Usually some of these come with it:

- sleeping badly, or sleeping far more than usual
- eating much less or much more
- having no energy, even after rest
- finding it hard to concentrate or decide
- being slowed down, or too restless to sit still
- feeling worthless or guilty
- thinking about death or about ending your life

You do not need to have all of them. What matters most is how much it gets in the way. If you are not sure, the low mood check-up in Theralink asks about these one by one. It cannot tell you that you have depression, but it gives you something to take to a doctor.` },
      { heading: "Why it happens", body: `There is hardly ever one cause. Depression tends to grow where several things meet: a loss, pressure that has gone on too long, being alone a lot, a difficult childhood, a family in which others have had it, an illness, some medicines, or the months after having a baby.

Sometimes nothing has happened, and people find that the hardest part. “I have no right to feel like this.” You do not need a reason that other people would accept. An illness does not ask whether your life looks good from outside.

What it is not is a weakness, or a choice. If willpower cured it, you would be well by now.` },
      { heading: "What keeps it going", body: `Whatever started it, depression tends to keep itself alive in the same few ways:

- You have less energy, so you do less. Then there is less in the day that could make you feel anything good.
- You pull away from people, partly to spare them. Then nobody sees how you are, and you are left with your own opinion of yourself.
- You go over what is wrong with you. It feels like working on it, but it goes round and arrives nowhere.
- Your sleep slips, and every one of these becomes harder.

This is also good news. Each of them is a place where something small can be changed, and you only need to begin with one.` },
      { heading: "What depression does to your thinking", body: `Depression does not only change how you feel. It changes what you can see. Old failures come to mind easily and good memories do not. A friend who is late to reply has had enough of you. The future looks like more of today.

These thoughts do not arrive with a label. They feel like the truth, and like something you have finally understood.

You do not have to argue with them. It can be enough to add a few words: “Depression says that nobody wants to hear from me.” That leaves a small gap between you and the thought, and in the gap you can still send the message.

It is also a good reason not to make big decisions now, such as leaving a job or a person, if they can wait.` },
      { heading: "Where to begin", body: `Choose one. Not all of them, and not the biggest.

- Get up at about the same time, even after a bad night. It is the one that steadies the others.
- Eat something, even if it is toast. Cooking is not the point.
- Go outside for ten minutes in daylight.
- Do one thing that you have been avoiding, made so small that it is nearly silly: open the letter, and do not answer it yet.
- Tell one person. “I have been having a hard time. You do not need to fix it, I just wanted you to know.”

Do not wait until you feel like it. In depression the wish often comes after the doing, and some days it does not come at all. Judge the day by whether you did the thing, not by how it felt.` },
      { heading: "What treatment can do", body: `Depression can be treated, and there is more than one way. Guided self-help and talking therapies, such as cognitive behavioural therapy or behavioural activation, help many people. Regular exercise helps some people about as much as therapy does. Antidepressants can help too, mostly when depression is moderate or severe.

The first thing you try may not be the right one. That says something about the match, not about you. “Getting help for depression” explains what happens at an appointment and what to say there.` },
      { heading: "An example", body: `Tomas had stopped going to five-a-side football in the autumn. He told the others that his knee was bad. By January he was going to bed at eight and lying awake at four, and he had begun to think that his children had more fun when he was not there.

His partner asked him straight out if he was all right. He said he was tired. A week later he sent a message from the next room: “I don’t think it is tiredness.”

His doctor asked him a list of questions and he was surprised by how many he said yes to. He started therapy. The first thing he was asked to do was to walk the children to school twice a week. It did nothing for him for three weeks. In the fourth, his daughter told him a long story about a snail, and he noticed that he was listening.

He still has flat days. In May he went back to football and stood in goal.

This is a made-up example.` },
      { heading: "When it has come before", body: `For some people depression comes back. It helps to know your own early signs, because they are often the same each time: you stop answering messages, stop cooking, or start waking early.

Write them down while you feel well, with what helped last time and who you would like to tell. The plan for harder days in the Toolkit asks you the right questions. If you are in treatment and feel better, ask before you stop. Going on for a while after you recover makes it less likely to return.` },
      { heading: "When to look for more support", body: `Speak to a doctor or therapist if this has lasted two weeks or more, or sooner if it is getting in the way of work, eating, sleeping or looking after yourself or someone else. Go soon if you have had a baby in the past year, if you have had times of being unusually high, wired or hardly needing sleep, or if you are hearing or believing things that others do not.

If you think about ending your life, do not wait for an appointment. Open Get help now.` },
    ],
    faq: [
      { q: "Can I have depression if I am still working and seeing people?", a: "Yes. Many people keep going for a long time. What it costs you to keep going matters as much as whether you do." },
      { q: "Will it go away by itself?", a: "Sometimes it does, mostly when it is mild. But it can take months, and help can shorten it. You do not have to get worse to deserve it." },
      { q: "Is it the same as grief?", a: "No, though they can look alike and can happen together. Grief tends to come in waves, with moments of warmth in between. If you feel worthless, or as if nothing will ever be good again, tell someone." },
      { q: "Does talking about suicide make it more likely?", a: "No. Research has found that asking about it does not put the idea in someone’s head. Saying it out loud to someone is often a relief." },
    ],
    references: [
      "World Health Organization (2025). Depressive disorder (depression): fact sheet.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
      "Cuijpers, P. et al. (2020). A network meta-analysis of the effects of psychotherapies, pharmacotherapies and their combination in the treatment of adult depression. World Psychiatry, 19(1), 92 to 107.",
      "Dazzi, T. et al. (2014). Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychological Medicine, 44(16), 3361 to 3363.",
    ],
  },
  {
    id: "low-mood-action",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Low mood and the action trap",
    summary: "Why doing less makes you feel worse, and how to begin again when you do not want to do anything.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Plan a few small things for this week", to: "/tools?tool=mood-activity-plan" },
    sections: [
      { heading: "What it can feel like", body: `Your friend writes: “Coming on Thursday?” You look at it for a while. You would have to shower. You would have to have something to say. You write, “Sorry, can’t this week,” and for about a minute you feel lighter.

Then it is Thursday. You are on the sofa with your phone, and you can picture them all there. You feel worse than you did on Monday, and a little further away from everyone.

Nothing terrible has happened. But it happens again the next week, and after a while nobody asks.` },
      { heading: "How the trap works", body: `When you are low, everything costs more and gives back less. So you do less. That makes sense, and in the short run it helps, which is why you do it again.

The trouble is what leaves the day along with the effort. The walk to the bus was also daylight. The evening class was also someone who knew your name. Cooking was also eating. With every thing you drop, there is one chance fewer to feel something other than low.

So your mood falls, and then there seems to be even less reason to do anything. That is the trap. You did not walk into it because you are lazy. You got there by being sensible, one evening at a time.` },
      { heading: "Why waiting to feel like it does not work", body: `Most of the time we feel like something, and then we do it. Low mood turns this around. The wish to do something comes late, or faintly, or only once you have started.

If you wait for the wish, you may wait for a very long time. So the plan is to act first and let the feeling come when it can. This is the heart of a treatment called behavioural activation. In large studies it has worked about as well as cognitive behavioural therapy for depression.

It does not ask you to pretend that you are fine, or to think positively. You can feel dreadful and go to the shop.` },
      { heading: "First, look at your week", body: `Before you change anything, watch for two or three days. Write down in a few words what you did in the morning, the afternoon and the evening, and whether you felt a little better, a little worse or the same.

Do not look for happiness. Look for small differences. People often find things they did not expect:

- the worst time was not work but the hour after it
- twenty minutes on the phone to a sister was the best part of the week
- lying down to rest left them more tired

These are your clues. Nobody else’s list will fit you as well.` },
      { heading: "Choose two or three things", body: `Pick things from different corners, because they do different work:

- something that used to be nice, such as a bath, a certain album or the long way home
- something that gets done, such as one bag to the recycling or one email
- something with a person in it, even if only the person at the till

Then make each of them smaller. Whatever you wrote, halve it. “Tidy the flat” becomes “clear the chair”. “Go for a run” becomes “stand outside in my running shoes”. It should be small enough to do on a bad day, because you will have bad days.

Give each one a day and a time, and tie it to something that happens anyway: “after I have put the kettle on”. A plan with a time in it asks less of you than a good intention.` },
      { heading: "When the moment comes", body: `You will not want to. That is not a sign that the plan is wrong. It is exactly what you planned for.

- Do the first two minutes only. Put your shoes on. You can stop after that, and it still counts.
- Expect your mind to object. “What is the point?” is what low mood says about everything, so it is not news about this.
- Do it as you are. You do not need to be cheerful.

Afterwards, ask one question: better, worse or the same? “The same” is a real answer. You still moved, and the trap did not get a turn.` },
      { heading: "Look at what you avoid", body: `Some of what fills a low day is not rest. It is staying away from something: the unopened post, the friend you have not answered, the thing at work that you have not admitted to.

Avoiding works straight away and costs you later. To find out which it is, ask, “When I have done this for an hour, will I feel rested, or will I feel that it is still waiting?”

Take one thing that is waiting and do the smallest part that would count as touching it. Open the envelope. Write, “Sorry I have been quiet, I have had a rough time.” You do not need to finish it today.

Going over your problems in your head belongs here as well. It feels like doing something. If you have been round twice and have no next step, get up and use your hands.` },
      { heading: "Let it matter to you", body: `Small tasks can begin to feel like a list of chores set by someone else. It helps to connect them to something you care about, even if you cannot feel the caring just now.

If being a good friend matters to you, a three-word message is part of that. If you have always loved making things, sharpening the pencils is too. Ask yourself: if I were a little more like myself this week, what would somebody see me doing?` },
      { heading: "An example", body: `Nina used to go to pottery on Tuesdays. She missed one class with a cold and then five more without one.

For three days she wrote down what she did. She saw that she felt worst between six and nine in the evening, and a little better on the day when she had gone out for milk.

She chose three things: to walk to the corner and back after work, to wash up before she sat down, and to write to Bea from the class. She did the walk four times out of seven. The washing-up did nothing for her mood, but she liked coming down to an empty sink. Bea wrote back, “We still have your bowl.”

It took her three more weeks to fetch the bowl. She stood at the door for a while first.

This is a made-up example.` },
      { heading: "If it does not seem to work", body: `Give it three or four weeks. The change is often too slow to see from one day to the next, which is why a few written words help.

If you did not do it, it was too big, too vague or at the wrong time of day. Change the plan, not your opinion of yourself.

Be careful if you have an illness in which activity makes you ill for days, such as long Covid or chronic fatigue syndrome (ME/CFS). Then pushing on can harm you. Ask the person who treats you how to pace yourself. And do not fill every minute to keep from feeling. Rest belongs in the week as well.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you have been low for two weeks or more, if you cannot manage even the small things, or if you are neglecting food, washing or people who depend on you. Behavioural activation works well with someone beside you who asks how it went.

If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "How is this different from “just keep busy”?", a: "Being busy is about filling time. This is about finding the few things that give something back to you, and doing those on purpose." },
      { q: "What if nothing feels good any more?", a: "Then do not use “good” as the test. Notice “a little less bad” or “at least it is done”. Enjoyment is often the last thing to come back." },
      { q: "How much should I plan?", a: "Two or three small things in a week are enough to begin with. If you do them all easily, add one." },
      { q: "I did it and felt worse. Should I stop?", a: "Not after one time. If the same thing leaves you worse three times, drop it and choose another. That is useful to know." },
    ],
    references: [
      "Richards, D. A. et al. (2016). Cost and outcome of behavioural activation versus cognitive behavioural therapy for depression (COBRA). The Lancet, 388(10047), 871 to 880.",
      "Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression: A Clinician’s Guide. Guilford Press.",
      "Ekers, D. et al. (2014). Behavioural activation for depression: an update of meta-analysis of effectiveness and sub group analysis. PLOS ONE, 9(6), e100100.",
    ],
  },
  {
    id: "wellbeing-low-mood-energy-motivation-and-getting-through-the-day",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "When getting through the day is hard",
    summary: "For days when washing, eating and answering anyone feel like too much: what to do first, and what can wait.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open A gentle morning start", to: "/tools?tool=mood-morning-start" },
    sections: [
      { heading: "What it can feel like", body: `You have been awake for an hour. You know that you have to get up, and you know how: feet on the floor, stand, walk. It should not need thinking about. You are still lying there.

Later there is a shower to be had, and it turns into eleven separate jobs. Undress. Wait for the water. Hair. Towel. Clothes, which means finding clothes.

If this is you, you are not being dramatic, and you are not lazy. Lazy people enjoy it.` },
      { heading: "Why simple things become heavy", body: `Low mood slows you down. It touches sleep, appetite, concentration and the part of you that gets things started. A task that used to run by itself has to be pushed through step by step, and every step has a price.

Then there is the second weight, which is what you say to yourself about it. “Other people manage this with three children.” That does not get you up. It only makes the bed feel like the one place where nobody is disappointed.

You can put the second weight down before the first one lifts.` },
      { heading: "Start with today only", body: `Do not plan the week. Look at what today truly needs. On a very hard day it may be four things:

- something to drink, and something to eat
- any medicine that you take
- the toilet, and your teeth if you can
- one sign of life to another person, even one word

If you do those, you have looked after a person who is ill. Everything else today is extra.

If someone else depends on you, add what they need to be safe and fed, and let the rest go. Fish fingers on paper plates is dinner.` },
      { heading: "Getting up", body: `Do not try to get up. Try to do the next small thing.

1. Open your eyes and find three things in the room.

2. Put one foot out from under the cover. Wait until it is cold.

3. Sit on the edge of the bed. You may stay there.

4. Stand, and go to one place only: the window, the kettle or the bathroom.

Put things in the way the evening before: a glass of water, a jumper, a phone charging on the other side of the room. In the evening you usually have a little more to give than in the morning, so let the evening do some of the work.

When you are up, stay near the light for a few minutes. If you need to lie down again later, set a time and choose the sofa.` },
      { heading: "Make everything smaller", body: `There is nearly always a smaller version that counts.

- Shower: sit on the floor of it, or use a flannel for your face and under your arms. Dry shampoo is allowed.
- Clothes: clean ones you could also sleep in.
- Food: cereal, a banana, yoghurt, bread and cheese, or soup from a tin. Buy things that need no cooking while you are able to.
- Dishes: wash one cup, the one you need.
- Messages: a heart, or “Bad week, will write when I can.”
- Post: open it and sort it into “has a date” and “has no date”.

Done badly is still done. A half-brushed mouth is cleaner than it was.` },
      { heading: "What can wait, and what cannot", body: `When everything feels urgent, nothing gets done. Write down what is pressing on you and ask one thing about each: what really happens if this is not done by Friday?

Most of it can wait. A few things cannot: rent and bills with a final date, medicine that is running out, a child’s needs, and telling work that you are ill. Do one of those a day, in your best hour, and ask someone to sit with you or be on the phone while you do it.

You can ask for more time, more often than you would think. “I am unwell. Can I have until the twentieth?” is a whole letter.` },
      { heading: "Find your better hour", body: `Low mood is often not the same all day. Many people feel worst on waking and a little easier by evening. For some it is the other way round.

Watch for a few days and use the better hour for the one thing that matters most. Give the bad hours something that asks nothing: a familiar series, a blanket, the radio, sitting next to somebody.

Keep two things at the same time each day if you can, getting up and one meal. They hold the day in place when nothing else does.` },
      { heading: "Let people do something", body: `You may be hiding how bad it is, so as not to worry anyone. Most people who care about you would rather know, and they are better with a job than with a mystery.

Ask for something you can see: “Could you bring milk?” “Could you ring the doctor with me?” “Could you come and sit here while I clear the table? We do not have to talk.”

If there is nobody you can ask, a helpline is for this too. You do not have to be in danger to ring one.` },
      { heading: "An example", body: `Ravi had not washed his hair for nine days. He knew, because he had begun to count.

On the Thursday he decided that the day would have three things in it. He ate two slices of bread, standing up. He put on a clean T-shirt. Then he wrote to his brother: “I’m not doing well. Can you come on Saturday and not say anything about the flat?”

His brother came with a bag of oranges and said nothing about the flat. He did the washing-up while Ravi sat in the shower with the water running. On the Monday they rang the doctor together, because Ravi did not trust himself to explain.

This is a made-up example.` },
      { heading: "At the end of the day", body: `Your mind will offer you a list of everything that you did not do. Make the other list. Write down three things that did get done, however small. “Got up. Ate. Answered Sam.”

Nobody gives out prizes for this, and it may look pathetic on paper. But you did them with a tank that was almost empty, and that took more than it takes other people to do their whole day.` },
      { heading: "When to look for more support", body: `Tell a doctor if most days are like this, or if you are losing weight, missing medicine, drinking more to get through, or not managing to look after somebody who depends on you. Ask for a phone or video appointment if getting there is too much. Have your thyroid, iron and blood sugar checked as well, because other illnesses can empty you in the same way.

If you hardly eat or drink, or if you think about ending your life, do not wait. Open Get help now.` },
    ],
    faq: [
      { q: "Should I make myself get up, or let myself rest?", a: "Rest that gives you something back is good. If you feel worse after a few hours in bed, get up for a small thing and lie down again later if you need to." },
      { q: "Is it all right to take time off work?", a: "Yes. Depression is an illness, and many people need some time. Agree with your doctor what the days will have in them, because weeks alone at home can make it harder." },
      { q: "Why am I so tired when I do nothing?", a: "Low mood tires you in itself, and lying still for long hours adds to it. Broken sleep does too. It is real tiredness." },
      { q: "I got up today and did nothing with it. Does it count?", a: "Yes. Getting up was the thing." },
    ],
    references: [
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
      "Martell, C. R., Dimidjian, S. & Herman-Dunn, R. (2010). Behavioral Activation for Depression: A Clinician’s Guide. Guilford Press.",
      "World Health Organization (2025). Depressive disorder (depression): fact sheet.",
    ],
  },
  {
    id: "wellbeing-low-mood-losing-enjoyment-and-feeling-disconnected",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "When you no longer enjoy anything",
    summary: "Why the things you loved have gone flat, how enjoyment tends to come back, and what to do in the meantime.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Savour a Moment", to: "/toolkit?view=practise&skill=Savour%20a%20Moment" },
    sections: [
      { heading: "What it can feel like", body: `You put on the song. It is the one that used to make you turn it up in the car, and you listen to it the way you would listen to a fridge.

It happens with food, with friends, with films, with sex, with your own children laughing. You can see that it is nice. You could describe it. It does not arrive.

People say, “Do something you enjoy,” and you would, if you knew what that was. It can be frightening. You may wonder if you ever loved these things, or the people, at all.` },
      { heading: "What is going on", body: `There is a name for it, anhedonia, which means losing interest or pleasure. It is one of the two main signs of depression, and it can be there without any sadness. It also comes with long stress, burnout, grief, poor sleep, heavy drinking or drug use, and some medicines and illnesses.

Enjoying something is more than one act. First you have to want it. Then you have to notice it while it is there. Then you have to keep it afterwards, as something that was good. Low mood can weaken any of the three.

That is why “I do not feel like it” tells you so little. The wanting can be gone while the liking is still there, rather quietly, if you get that far.` },
      { heading: "It does not mean that you never loved it", body: `When you feel nothing, your mind looks for a reason. “I must not love my partner any more.” “Perhaps I never liked music.”

Be slow to believe these. If one thing had gone flat, it might be about that thing. If almost everything went flat at around the same time, it is far more likely to be about your mood.

If you can, put off big decisions about people, work or where you live until some colour has come back elsewhere. If someone treats you badly, that is another matter, and you do not need to wait.` },
      { heading: "Lower what you are looking for", body: `If you go to the sea hoping to feel what you felt five years ago, you will come home with proof that you are broken. Look for less.

Look for the first flicker: a second of interest, a bit of warmth, “that was not unpleasant”. Rate nothing. Simply notice whether it was there.

Your senses can help, because they ask for less than your feelings do. Hot water on your hands. The smell of an orange when you break the skin. Cold air after a stuffy room. These will not make you happy. They are practice for the part of you that notices.` },
      { heading: "Do it anyway, in a small dose", body: `Enjoyment usually comes back after you have started doing things again, not before. So choose by what you used to like, or what you think you might mind least, and not by what you want.

- Keep it short. Ten minutes of the book, one song, half an hour with the friend.
- Keep it close to what it was. If you loved swimming, sit by the pool first, if that is all you can do.
- Do some things with other people. Company can carry you when you cannot carry it yourself.
- Repeat it. The first time often gives nothing. Try the same small thing three times before you decide.` },
      { heading: "Three places to put your attention", body: `Before. Spend a minute picturing the next nice thing, in detail: where you will sit, what you will hear. When you are low, your mind shows you only how it could disappoint.

During. Your thoughts will wander off to how little you are feeling. When you notice, come back to one thing that you can see, hear or touch. You do not need to enjoy it. You only need to be there.

After. Say or write one sentence about the best part, even if the best part was the chips. Low mood throws these away quickly. Telling somebody else helps them stay.

Studies of treatments built around these three steps have been promising for people with depression or anxiety whose pleasure has gone.` },
      { heading: "When people feel far away", body: `Feeling cut off from the people you love may be the loneliest part. You sit at the table, and there is glass between you and them.

You can still act as the person who loves them. Put your hand on a shoulder. Ask the second question. Say, “I am a bit flat at the moment. It is not about you.” Most people notice the distance anyway, and if nobody explains it, they think it is their fault.

Choose the easy ones first: people with whom you can be quiet, or do something side by side.` },
      { heading: "What makes it flatter", body: `- Hours of scrolling. There is always something a little interesting, so there is never a reason to stop, and nothing else can compete.
- Alcohol and drugs. They borrow from tomorrow.
- Comparing it with how you used to feel, or with how others look.
- Testing yourself all the time. “Do I feel it now?” takes you out of whatever you were doing.

You do not have to give these up. Try a little less of one this week, and see.` },
      { heading: "An example", body: `Amal used to cook on Sundays for whoever was around. She had not done it since spring. She did not miss it, which bothered her more than missing it would have.

She decided to make one thing, her grandmother’s lentil soup, and not to invite anybody. She felt nothing while she chopped the onions, apart from the usual. Then the cumin hit the hot oil. For about three seconds it was her grandmother’s kitchen.

She wrote it on the back of an envelope. “Cumin.” The next Sunday she made it again and did not get the three seconds. The Sunday after that, she had a friend at the table, and they both laughed at something, and she only noticed on the way to bed.

This is a made-up example.` },
      { heading: "If it goes on", body: `It tends to come back in patches. You may enjoy a meal on Wednesday and nothing until the following week. One flat evening does not tell you that it has gone again.

If you take an antidepressant and your feelings have become flatter since, good ones as well as bad ones, tell the person who prescribes it. This is common and there are things to try. Do not stop suddenly by yourself.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you have lost interest in most things for two weeks or more, even if you would not call yourself sad. Say it in those words, because people often ask only about sadness. Ask for a health check too.

If you feel that there is no point in being here, open Get help now.` },
    ],
    faq: [
      { q: "Will I ever enjoy things again?", a: "For most people, yes. It is often one of the last things to return, and it returns unevenly, so you may be getting better for some time before you feel it." },
      { q: "Should I tell my partner that I feel nothing?", a: "Tell them that you feel flat about everything, not only them, and that you are getting help with it. “I feel nothing for you” is usually the illness putting it badly." },
      { q: "Is this just getting older, or being bored?", a: "Tastes do change. But when you get older, new things take the place of the old. When everything has gone flat and nothing has taken its place, look into it." },
      { q: "Do I have to force myself?", a: "A small push, yes. If you have to drag yourself through an hour, make it ten minutes." },
    ],
    references: [
      "Craske, M. G. et al. (2016). Treatment for anhedonia: a neuroscience driven approach. Depression and Anxiety, 33(10), 927 to 938.",
      "Craske, M. G. et al. (2019). Positive affect treatment for depression and anxiety: a randomized clinical trial for a core feature of anhedonia. Journal of Consulting and Clinical Psychology, 87(5), 457 to 471.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
    ],
  },
  {
    id: "why-do-i-feel-numb",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Why do I feel numb?",
    summary: "What it means when you feel empty or cut off, why your mind does it, and how to come back gently.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I feel numb\" Moment", to: "/moments/numb" },
    sections: [
      { heading: "What it can feel like", body: `Someone gives you bad news, and you hear yourself say, “Oh no, I am so sorry,” in the right voice. Inside there is nothing. You go and buy bread.

Some people call it empty. Some call it flat, or far away, or being behind glass. You may be waiting to cry and find that you cannot. You may feel like an actor who knows all the lines.

It can worry you more than pain would. Pain at least would make sense.` },
      { heading: "What your mind may be doing", body: `Numbness is usually not a lack of feeling. It is more like a fuse. When there has been too much for too long, or something came too fast, your mind turns the sound down so that you can go on functioning.

That can be useful. It gets people through funerals, accidents, exams and years of caring for somebody. The trouble is that it does not choose. It turns down the good along with the bad, and it can stay down after the danger has passed.

So you are not cold, and there is nothing missing in you. Something in you has been working very hard.` },
      { heading: "What can bring it on", body: `More than one of these may be true:

- depression, in which numbness can take the place of sadness
- long stress or burnout
- grief, mostly in the first weeks, and sometimes much later
- something frightening that happened to you, recently or long ago
- growing up in a place where feelings were not welcome, or not safe
- panic or strong anxiety, which can leave you feeling unreal
- too little sleep
- alcohol, cannabis and other drugs
- some medicines, including antidepressants for some people

It can help to ask when you last felt something clearly. What was happening around then, and what has happened since?` },
      { heading: "If the world feels unreal", body: `For some people numbness comes with something stranger. You may feel outside your own body, as if you were watching yourself, or the room may look flat, foggy or like a film. This is called dissociation.

It is more common than people think, mostly when you are exhausted or frightened, and it is not a sign that you are losing your mind. People who have it know that something is off, which is part of why it is so unpleasant.

It passes more easily if you do not fight it or keep checking it. Tell yourself what it is, feel the floor, and go on with something ordinary. If it comes often, lasts for hours or happens while you drive, tell a doctor. If you lose time, or find things you do not remember doing, tell a doctor soon.` },
      { heading: "Come back through your body", body: `You cannot order yourself to feel. You can give your senses something clear and wait. Choose one:

- Hold something cold, like a tin from the fridge, until your hand knows about it.
- Smell something strong: coffee, soap, the peel of a lemon.
- Push your hands against a wall for ten seconds and let go.
- Walk, and count your steps up to fifty.
- Put on music that belongs to a certain time in your life, for one song.

Do not ask whether it worked. Ask what you noticed. “The tin was cold” is an answer.

If you are tempted to hurt yourself in order to feel something, please tell somebody. Many people have felt that, and there is help that does not hurt. Open Get help now.` },
      { heading: "Use small words", body: `“How do I feel?” can be too big a question. “Nothing” is often only the first thing that comes up.

Try it from further away. Where in your body is there any tension? If today were weather, what would it be? If a friend had had your month, what would you expect them to feel?

Write down one word, even if you are not sure. “Tired.” “Annoyed, maybe.” “Heavy, here.” You are not trying to open everything at once. You are leaving the door on the latch.` },
      { heading: "Go slowly", body: `When feeling comes back, it does not always come politely. People often expect joy and get irritation, or tears at an advert, or a bad night. It is usually a sign that the sound is being turned up again.

You may let it come in small amounts. Give it ten minutes, and then do something plain, like the washing-up. If something terrible lies under the numbness, you do not need to go and look for it alone. That is work to do with a therapist, at a speed you decide.` },
      { heading: "What keeps you numb", body: `- Filling every gap. If there is never a quiet minute, nothing has room to come up.
- Drinking or smoking to switch off. It works, and that is the problem.
- Saying “I’m fine” quickly, until even you believe it.
- Telling yourself that others have it worse.

Pick one that you recognise, and leave a little space there this week: one drive without a podcast, or one honest answer.` },
      { heading: "An example", body: `When Jonas’s father died, he organised everything. He chose the coffin, rang the relatives and made a very good speech. People said how strong he was.

In June, four months later, he still felt nothing at all. He had begun to think that there was something wrong with him, or with how he had loved his father.

One evening he found his father’s reading glasses in a coat. They were filthy. He started cleaning them on his shirt, the way he had always told his father not to, and he had to sit down on the stairs.

It lasted for ten minutes. The next day he was flat again. But he told his sister about the glasses, and she said, “I was wondering when you would,” and brought over the box of photographs.

This is a made-up example.` },
      { heading: "What to say to other people", body: `From outside, numbness can look like not caring. A few words help: “I have gone a bit numb. I can hear you, and it matters to me, I just cannot feel much at the moment.”

Let people sit with you without an explanation. Being next to somebody while you do something ordinary, such as peeling potatoes or watching a match, is often easier than talking about it.` },
      { heading: "When to look for more support", body: `Speak to a doctor or therapist if you have felt numb for more than two weeks, if it began after something frightening, if you also feel hopeless, or if you have started to take risks in order to feel something. If it began after a new medicine or a change of dose, tell the person who prescribed it, and do not stop by yourself.

If you think about ending your life, open Get help now. You can feel nothing and still be in danger.` },
    ],
    faq: [
      { q: "Is feeling numb a sign of depression?", a: "It can be. Losing interest or feeling empty can be the main sign, even without sadness. But stress, grief, shock and some medicines can do it too, so look at what else has changed." },
      { q: "Why can I not cry?", a: "Exhaustion, long habit and some medicines can all hold tears back. It does not mean that you do not care. Nobody has to cry for a feeling to be real." },
      { q: "Can antidepressants make me numb?", a: "For some people, yes. In one survey nearly half of those taking them reported some flattening. But depression does it as well, so talk it through with the person who prescribes them." },
      { q: "How long does it last?", a: "After a shock it may be hours or days. With long stress or depression it can be weeks or months, and it tends to lift in patches." },
    ],
    references: [
      "Goodwin, G. M. et al. (2017). Emotional blunting with antidepressant treatments: a survey among depressed patients. Journal of Affective Disorders, 221, 31 to 35.",
      "Hunter, E. C. M., Sierra, M. & David, A. S. (2004). The epidemiology of depersonalisation and derealisation: a systematic review. Social Psychiatry and Psychiatric Epidemiology, 39(1), 9 to 18.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
    ],
  },
  {
    id: "why-do-i-cry-so-easily",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Why do I cry so easily?",
    summary: "What tears are for, what makes them come more often, and what to do when they arrive at a bad moment.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I can't stop crying\" Moment", to: "/moments/tearful" },
    sections: [
      { heading: "What it can feel like", body: `Your manager says, “Have you got a minute?” in a kind voice, and that is it. Your throat closes. You look at the ceiling light and think about multiplication tables.

Or it is an advert with an old dog in it, or a stranger who holds the door. It may be nothing at all, on a Tuesday, in the cereal aisle.

Crying would be one thing. What often hurts more is what comes straight after: “What is wrong with me?” You may have begun to avoid conversations, films or people, in case it happens.` },
      { heading: "What tears are for", body: `Humans cry from emotion throughout their lives. Tears show other people that we need something, often before we can say what it is. They also show us. They tend to come when something matters, and when we feel that we cannot do much about it.

That is why people cry at weddings as well as funerals, and why kindness can set it off. When you have been holding on, somebody being gentle is the moment when you are allowed to let go.

People differ a great deal. Some cry every week and some once a year, and both can be perfectly well. How you were treated as a child when you cried plays a part, and so does where you grew up.` },
      { heading: "What can make it come more often", body: `If you have always cried easily, that may simply be how you are made. If it is new, look at what has changed:

- you are tired, and have been for some time
- you have been strong for too long, for others or at work
- you have lost something or someone, even if it was a while ago
- your mood has been low, or you are worried most of the time
- your hormones are changing: before a period, in pregnancy, after a birth, around the menopause
- you are hungry, ill or hung over
- you have started, changed or stopped a medicine
- something in your life is not right, and you have not said so yet

The last one is worth a second look. Sometimes the tears know before you do.` },
      { heading: "Ask what it was about", body: `Crying is often described as if it came from nowhere. It may help to go back half a minute. What had just been said, or seen, or remembered?

Then finish one of these sentences, in your head or on paper:

- “I wish somebody would …”
- “I am so tired of …”
- “What I did not say was …”

You are not looking for something big. “I wish somebody would ask me how I am” is enough, and it tells you what to do next.` },
      { heading: "When you have the time, let it", body: `If you are somewhere safe, you do not need to stop it. Sit down. Get a drink of water and something soft to wipe your face with. Most crying slows by itself within a few minutes.

Do not expect it to fix things. In one study, people kept a diary of over a thousand times that they had cried. After most of them they felt about the same as before. After about three in ten they felt better, and after about one in ten worse. They more often felt better when one other person was with them.

So if you cry and do not feel relieved, you have not done it wrong. And if there is somebody you trust, it may be worth crying in front of them.` },
      { heading: "When it comes at a bad moment", body: `You can usually buy yourself a minute:

- Breathe out slowly, as though through a straw, and let your shoulders go.
- Take a sip of water. It is hard to sob and swallow at the same time.
- Look at something and describe it to yourself: a blue folder, with a torn corner.
- Press your toes into your shoes.
- Leave, with an ordinary sentence: “Excuse me, I will be back in two minutes.”

If the tears come anyway, one calm sentence is better than five apologies. “I cry easily. I am fine to go on.” Or, “This matters to me. Give me a second.” People mostly follow your lead. If you treat it as weather, so will they.` },
      { heading: "At work", body: `Many people fear that they will not be taken seriously. Most colleagues have cried in a toilet themselves.

If you know that a conversation is coming, write down the two things you want to say. Then you have them even if your voice goes. You can also say at the start, “I may get upset. I would still like to finish.”

If you cry at work often, look at the work. Too much to do, someone who belittles you, or a job that goes against what you believe in can bring anyone to tears. Then crying is not the thing that needs to be fixed.` },
      { heading: "What makes it harder", body: `- Apologising again and again. It turns a minute into an event.
- Being angry with yourself. Then you have two things to cry about.
- Swallowing it for weeks. It tends to come out at the dog advert.
- Having no time at all in which you could be upset.

Try giving it a place: a drive home, a shower, ten minutes with a certain song. People who know that there will be a time often find that they are caught out less.` },
      { heading: "An example", body: `Maryam cried when the man at the garage said that her car had passed. He offered her a tissue and a biscuit, and she laughed, and cried more.

She told her cousin about it as a funny story. Her cousin asked when she had last had a day off. Maryam began to count and could not get past March. Since then she had moved her mother into her flat, and she had told everybody that it was going very well.

It was going well. It was also every night, twice a night.

Her cousin took the Wednesdays. Maryam still cries at garages and at choirs, and she has always been like that. But it stopped happening in the cereal aisle.

This is a made-up example.` },
      { heading: "If someone else says you are too sensitive", body: `Some people cannot bear tears, because they do not know what to do with them. You can help: “You do not have to do anything. It will pass.”

But if somebody uses it against you, mocks you, or makes you cry and then blames you for crying, that is about them. If you are often in tears around one person, and you watch what you say so as not to set them off, please talk to someone outside it.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you cry most days for two weeks or more, if you also feel hopeless or have stopped enjoying things, if it began after a birth, or if it started with a new medicine.

See a doctor too if you cry or laugh suddenly without feeling anything that would match it, mostly after a stroke, a head injury or with a nerve illness. This has its own name and its own treatment.

If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Is it bad to hold back tears?", a: "Not now and then. Most people do it at work or for a child’s sake. It becomes a problem when there is never a later." },
      { q: "Does crying mean that I am depressed?", a: "Not by itself. Many people with depression cry often, and many cannot cry at all. Look at your sleep, energy, interest and hope as well." },
      { q: "Why do I cry when I am angry?", a: "Anger often has hurt or helplessness under it, and your body is wound up. It is very common. “I am crying because I am angry” is a good sentence to have ready." },
      { q: "Can I learn to cry less?", a: "You can learn to get through the first minute. And if you are worn out or low, looking after that often makes the biggest difference." },
    ],
    references: [
      "Bylsma, L. M., Croon, M. A., Vingerhoets, A. J. J. M. & Rottenberg, J. (2011). When and for whom does crying improve mood? A daily diary study of 1004 crying episodes. Journal of Research in Personality, 45(4), 385 to 392.",
      "Gračanin, A., Bylsma, L. M. & Vingerhoets, A. J. J. M. (2014). Is crying a self-soothing behavior? Frontiers in Psychology, 5, 502.",
      "Vingerhoets, A. J. J. M. & Bylsma, L. M. (2016). The riddle of human emotional crying: a challenge for emotion researchers. Emotion Review, 8(3), 207 to 217.",
    ],
  },
  {
    id: "wellbeing-low-mood-hopelessness-and-feeling-like-a-burden",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Hopelessness and feeling like a burden",
    summary: "What to do first when nothing seems worth it, and why “they would be better off without me” is not the truth it feels like.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Get help now", to: "/get-help" },
    sections: [
      { heading: "First, a person", body: `If you think about ending your life, or are afraid of what you might do, please talk to someone now, before you read on. Open Get help now. If you have hurt yourself, or are about to, call your local emergency number.

You do not need to have decided anything, and you do not need the right words. “I am not safe on my own tonight” is enough. So is “I need you to stay on the phone.”

If there is something near you that you could use to hurt yourself, put distance between you and it. Give it to somebody, lock it away or go to where other people are. The strongest wave often passes, and distance gives it time to.` },
      { heading: "What it can feel like", body: `It may not be dramatic at all. It may be a quiet, flat certainty. You do the sum again and it comes out the same. You cost more than you bring. They are kind to you because they have to be. Without you they would be sad for a while, and then it would be easier.

Hopelessness does not feel like a mood. It feels like having finally seen how things are. That is what makes it so convincing, and that is why it needs to be checked by somebody other than you.` },
      { heading: "What it does to your view", body: `When you are this low, your mind does not show you everything. It shows you what fits. Ask it for evidence that you are a burden, and it brings you a hundred memories within a second: the money you borrowed, the party that you spoiled, your sister’s sigh.

It does not bring you the other ones. It will not say, “There were other memories, but I left them out.” You only see a list that looks complete.

The future works in the same way. You cannot picture a good day, so it seems that there is none. But not being able to see something from here is not the same as its not being there. People who have been through this often say, later, that they had been completely sure, and wrong.` },
      { heading: "“They would be better off without me”", body: `Many people who are in despair believe this. It is one of the best-known warning signs there is, and it is one reason that help is needed. It is not a judgement that your family has made.

People who lose someone in this way do not find life lighter. It is among the hardest griefs we know. They go over the last weeks for years, looking for the moment when they could have asked.

Yes, you may need a lot from others just now. So does everyone at some time. Someone who drives you to an appointment is tired afterwards, and is glad that you were in the car. Both can be true.

If you want to know what they think, you will have to ask, because your guess is not reliable at the moment. “I keep thinking that I am too much for you. Is that true?” It is a frightening question, and the answer is often quite different from the one in your head.` },
      { heading: "Tell one person", body: `Saying it out loud does something that thinking about it cannot. Use the plain words, because hints are easily missed:

- “I am having thoughts of suicide. I need help.”
- “I have been feeling hopeless, and it scares me.”
- “I do not want you to fix it. Please do not leave me alone with it tonight.”

If the first person handles it badly, it says something about how frightened they were. Tell another one. That may be a friend, a doctor, a therapist, a helpline or a teacher. You are allowed to have more than one person on this.

If speaking is too hard, show them this page.` },
      { heading: "Get through the next hour", body: `You do not need to solve your life today. You need to get to the other side of the worst part.

- Go to where somebody is. A kitchen with someone in it, a café or a waiting room will do.
- Do not drink. Alcohol makes everything steeper.
- Put off the decision. Nothing has to be settled tonight.
- Keep your hands and eyes busy with something simple.
- Have a drink of water and eat something, and lie down if you are worn out.

Then the same again for the next hour. Nights are the worst for many people. By morning it is often a little less absolute, even if nothing has changed.` },
      { heading: "Make a plan while it is quieter", body: `On a better day, write down what you would do on a bad one: your first signs, what gets you through ten minutes, who you can be near, who you can tell, which helpline you would ring, and how you keep dangerous things out of reach.

This is called a safety plan. In a large study in emergency departments, people who made one and were followed up by phone were about half as likely to show suicidal behaviour in the months afterwards. It works best if you make it with somebody. The safety plan in Theralink keeps yours on your device, so that you can open it without the internet.` },
      { heading: "Look for very small hope", body: `Nobody can hand you hope by telling you to look on the bright side. You may not need very much of it, though. Ask for a smaller kind:

- What made this week one per cent less bad?
- What would you be curious about, if you were here next spring? A series, a niece’s exam, what becomes of the tree outside?
- Has there been another time when you were sure, and something changed?

If nothing comes to mind, leave it. You can borrow somebody else’s hope for a while. A therapist or a good friend can hold on to it for you.` },
      { heading: "An example", body: `Dele had worked out that he cost his parents four hundred a month and his girlfriend her weekends. He was calm about it. He had started giving things away.

It was the calm that made his friend Kit ask. “Are you thinking about killing yourself?” Dele had expected to say no.

Kit did not say anything wise. He said, “Right. I am coming over, and we are ringing someone.” They sat on the floor with a helpline on speaker. The next day Kit came to the doctor with him and waited outside for an hour and a half.

Months later, Dele asked his mother about the money. She did not know what he was talking about. When he explained, she had to leave the room, and then she came back and was angry, and then she held on to his sleeve for the rest of the evening.

This is a made-up example.` },
      { heading: "If your life really is hard", body: `Sometimes hopelessness grows from real things: debt, pain, loneliness, being treated as worth less, or a situation that you cannot leave. Then it is not only your thinking that needs to change.

Even so, it is easier to get help with a debt or a violent partner when you are not carrying it alone. Say both. “I owe a lot of money, and I have been thinking about ending my life.” There are people whose job it is to help with the first, and others who help with the second.` },
      { heading: "When to look for more support", body: `Now, really. Hopelessness that has lasted for days, and the thought that others would be better off without you, are reasons to speak to a doctor or therapist this week, even if you are sure that you would never act on it. It can be treated.

If the thoughts become stronger, if you start to plan, or if you suddenly feel calm because you have decided, do not wait for the appointment. Open Get help now, or call your local emergency number.` },
    ],
    faq: [
      { q: "Is it normal to think about death sometimes?", a: "Many people have passing thoughts about it. Tell someone if they come often, if they feel like a way out, or if you have thought about how." },
      { q: "I do not want to die, I just want it to stop. Does that count?", a: "Yes. Many people feel exactly that. It means that the pain has become too much, and it is a good reason to get help today." },
      { q: "Will they lock me up if I tell a doctor?", a: "Most people who tell a doctor about suicidal thoughts go home with a plan and a follow-up. A hospital stay is usually for when someone cannot be kept safe in any other way. You can ask what will happen before you say more." },
      { q: "What if I have asked for help and it was no use?", a: "I am sorry. It happens, and it is not proof that nothing can help. Try another person or service, and say, “I asked before and it did not work out. I am still not safe.”" },
    ],
    references: [
      "Van Orden, K. A. et al. (2010). The interpersonal theory of suicide. Psychological Review, 117(2), 575 to 600.",
      "Stanley, B. et al. (2018). Comparison of the safety planning intervention with follow-up vs usual care of suicidal patients treated in the emergency department. JAMA Psychiatry, 75(9), 894 to 900.",
      "Dazzi, T. et al. (2014). Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychological Medicine, 44(16), 3361 to 3363.",
      "World Health Organization (2025). Suicide: fact sheet.",
    ],
  },
  {
    id: "movement-and-mood",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "How moving your body helps",
    summary: "What movement can and cannot do for low mood, how little is enough to begin, and how to do it when you do not want to.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Ten-Minute Walk Outside", to: "/toolkit?view=practise&skill=Ten-Minute%20Walk%20Outside" },
    sections: [
      { heading: "What it can feel like", body: `You have read it a hundred times. Exercise helps. You have probably been told so by people in very clean trainers.

And you are on the edge of the bed with one sock on. Your legs feel like somebody else’s. The gym card has been in your wallet since January, and every time you see it you feel a bit worse.

So let us leave the gym out of it. This is about what moving can do, and how small it can be.` },
      { heading: "What it can do", body: `Movement is one of the better-studied things that people can do for low mood. In 2026 a large review looked at 73 trials with nearly 5,000 adults who had depression. Exercise eased their symptoms, and it did about as well as talking therapy. It may do about as well as medicine too, but there is less to go on.

Gentle to moderate movement seemed to work at least as well as hard training. No one kind was clearly the best, though mixed programmes and strength exercises looked good. More sessions helped more, up to a point.

The same review was honest about what is not known. Many of the trials were small, and few of them looked at what happened a long time afterwards.` },
      { heading: "What it cannot do", body: `It does not work for everyone, and it is not a test of whether you want to get better. If you have moved every day and still feel dreadful, you have not failed. You need something else, or something more.

It should not take the place of treatment that is helping you. And no amount of running makes a cruel boss kind or pays a debt. It may only leave you in slightly better shape to deal with them.` },
      { heading: "Why it may help", body: `Nobody is completely sure, and it is probably several things together. Your body is warmer and your breathing deeper. You tend to sleep a little better. Worry has less room while you are finding your footing. You may be outside, in daylight, with other people about.

There is also something simpler. Low mood says, “I can’t.” If you have been to the end of the road and back, there is now one thing that it was wrong about.` },
      { heading: "How little is enough", body: `To begin with, ten minutes is plenty. Five is fine. If you have been lying down for days, walk to the kitchen and back twice.

Health guidelines often talk about 150 minutes a week. That is a good place to get to, and a terrible place to start. Going from nothing to a little is the part that counts for most.

Use this to set the pace: you should be able to talk. If you can sing, you may go a bit faster. If you cannot speak, slow down.` },
      { heading: "Choose something you might not hate", body: `- walk to a shop that is not the nearest one
- put on two songs and move about the kitchen
- do squats while the kettle boils, holding on to the counter
- carry something: shopping, a toddler, pots in the garden
- swim slowly, or just stand in the water
- stretch on the floor with the radio on
- follow a short film for beginners, with the sound off if the voice annoys you
- move in a chair, if standing is hard

It does not have to be called exercise. It does not need special clothes. If you liked something when you were eleven, begin there.` },
      { heading: "Doing it when you do not want to", body: `You will mostly not want to. Plan for that.

- Decide the day before when, where and which shoes.
- Tie it to something: after the school run, before the shower.
- Promise yourself only the beginning: “I will go as far as the post box.” You may turn round there.
- Ask somebody to come. It is harder to let down a neighbour than an app.
- Have a wet-weather version.

Before you go, guess how you will feel afterwards. Then look. People who are low often guess too low, and it is useful to catch that.` },
      { heading: "When you have missed a week", body: `You will. Everybody does. The danger is not the week, it is what you say about it: “I knew it. I never keep anything up.”

Do not make up for it. Do not do double. Go back to the very small version from the first day and do it once.` },
      { heading: "Look after yourself", body: `Ask a doctor first if you have heart trouble, chest pain, get very breathless or dizzy, are pregnant with complications, or have not moved much for a long time and have a health condition.

If activity leaves you ill for a day or more, as it does for many people with ME/CFS or long Covid, do not push through. You need pacing, not training.

If you are panicky, a fast heart can feel like an attack. Start slowly, and remind yourself that this time your heart is fast because you are walking uphill.

If you have had an eating disorder, or you feel that you must move to earn your food or to punish yourself, talk to someone before you add more. Then resting may be the brave thing.` },
      { heading: "An example", body: `Greta’s doctor wrote “exercise” on a piece of paper, and Greta put it on the fridge, where it annoyed her.

She had a dog that belonged to the man downstairs, in the sense that it liked her better. One afternoon she took it round the block because it was looking at her. It sniffed every single post. It took twenty-two minutes.

She went the next day, and then it rained for four days, and then she went again. She kept no record. After about a month she noticed that she was going to bed at a normal time, and that she knew the names of three other dogs.

She still will not call it exercise. The paper is still on the fridge, under a photo of somebody else’s dog.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Give it about a month. If your mood has not moved, or you have been low for two weeks or more and are finding daily life hard, speak to a doctor or therapist. Ask whether there is an exercise group near you that is meant for people with low mood, because doing it with others and with someone to guide you helps many people to keep going.

If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "How soon will I feel something?", a: "Some people feel a bit lighter straight after. For a steadier change, think in weeks. If you feel nothing in the first week, that is usual." },
      { q: "Is walking enough?", a: "Yes, it is a good way to begin, and for many people it is all they need. If you like it, add a hill, or something for your muscles." },
      { q: "Morning or evening?", a: "Whenever you will do it. Morning light can help you to sleep at night. If a hard workout late in the evening keeps you awake, bring it forward." },
      { q: "Does housework count?", a: "If it makes you a little warm, yes." },
    ],
    references: [
      "Clegg, A. et al. (2026). Exercise for depression. Cochrane Database of Systematic Reviews, CD004366.",
      "Bull, F. C. et al. (2020). World Health Organization 2020 guidelines on physical activity and sedentary behaviour. British Journal of Sports Medicine, 54(24), 1451 to 1462.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
    ],
  },
  {
    id: "seasonal-low-mood",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Seasonal low mood: when winter changes how you feel",
    summary: "Why the dark months can pull you down, how to use light, and how to be ready before it starts.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Ten-Minute Walk Outside", to: "/toolkit?view=practise&skill=Ten-Minute%20Walk%20Outside" },
    sections: [
      { heading: "What it can feel like", body: `It often begins before you notice it. The clocks change. You start turning down plans that begin after dark. You want toast, and then more toast. Getting out of bed is like climbing out of wet sand.

By the end of November you are sure that you have become a dull person who does not like anybody. Then one day in March you are walking home, it is still light, and you find that you are humming.

If that happens most years, it is worth knowing. Something that comes round every year can be prepared for.` },
      { heading: "What it is", body: `Many people slow down in winter and sleep a little more. For some it goes further and becomes a real depression that comes at about the same time each year and lifts again in spring. It is often called seasonal affective disorder, or SAD. It is more common far from the equator, and among women and younger adults.

The winter kind often looks like this:

- sleeping more, and still feeling tired
- craving bread, pasta and sweet things
- putting on weight
- pulling away from other people
- low mood, little interest and trouble concentrating

A few people have it the other way round, in summer, with poor sleep, little appetite and restlessness. Heat and long evenings can be as hard as the dark.` },
      { heading: "Why it happens", body: `Light tells your body what time it is. When mornings are dark, and you go to work and come home without seeing the sun, that clock can drift, and with it your sleep, energy and mood. Some people seem to be much more sensitive to this than others. The details are still being worked out.

Life in winter plays its part too. It is colder and dearer. You see fewer people by accident. The holidays may be hard, or the anniversary of a loss may fall then. So it can be the season and also what the season holds.` },
      { heading: "Get more daylight", body: `This is the first thing to try, because it costs nothing. Even on a grey day, it is many times brighter outside than in a lit room.

- Go out within the first hour or two after you get up, for 20 to 30 minutes if you can.
- If you work indoors, take your break outside, and take it at noon.
- Sit by the window. Open the curtains all the way, and keep the glass clean.
- At weekends, do the outdoor thing first and the sofa second.

You do not have to look at the sun, and you should not. Being out in the light is enough.` },
      { heading: "Light boxes", body: `A light box gives a very bright light without the harmful rays of the sun. It is among the best-studied treatments for winter depression. The usual advice is:

- a box of 10,000 lux, made for this purpose, which filters out ultraviolet light
- about 30 minutes, soon after you wake
- at the distance that the maker gives, with your eyes open, but not staring into it
- every day, through the dark months

Many people feel something within one or two weeks. If you get a headache, feel wired or sleep badly, sit further away, or do it for less time or earlier.

Ask a doctor first if you have bipolar disorder or have ever had a high, because bright light can set one off. Ask as well if you have an eye disease, or take a medicine that makes your skin or eyes sensitive to light. An ordinary lamp is not strong enough, and a sunbed is harmful and does not help.` },
      { heading: "Work against the pull", body: `Winter depression tells you to hide. A little of that is fine. All of it makes February longer.

- Get up at the same time, also at weekends. Long lie-ins push your clock further back.
- Keep one thing each week that has people in it and that happens whatever the weather.
- Eat the warm, filling things, and put something with them that keeps you going: beans, eggs, fish, vegetables.
- Find something that is only good in winter. Soup, a library, swimming in a steamy pool, a jigsaw that stays out on the table.
- Watch what you drink in the evenings.

There is a form of cognitive behavioural therapy made for winter depression. It works on these habits and on the thoughts that come with them, such as “I can’t do anything until spring.” In one study it did as well as light in the first winter, and two winters later fewer people who had had the therapy were depressed again.` },
      { heading: "Be ready before it comes", body: `In September, while you still feel like yourself, take half an hour:

1. Look back. When did it begin last year? What was the first sign?

2. Write down what helped, and what you wish that you had done sooner.

3. Put the walks and the people in your diary now, for November.

4. If you use a light box, find it and try it out. Start when the first signs usually come.

5. Tell one person: “I get low in winter. If I stop answering, ring me.”

6. If you have needed treatment before, book the doctor for October, not January.` },
      { heading: "An example", body: `Every January, Ines looked at flats in other cities. It had taken her six years and one patient flatmate to see the pattern.

Last September she wrote on the inside of a kitchen cupboard: “It is not the city. It is January.” Under it she wrote: “Light before emails. Thursdays with Paul. Do not resign.”

She sat in front of the light with her coffee from the middle of October. She went to Paul’s on Thursdays, and on two of those evenings she said hardly a word. In January she looked at flats, read the cupboard door, and closed the laptop.

It was not a good January. It was only a month, though, and she had had worse.

This is a made-up example.` },
      { heading: "If you live with someone who gets it", body: `They are not being lazy or unfriendly. Do not argue with the mood. Open the curtains, say, “I am going round the block, come with me,” and hold out the coat.

Ask in the autumn, and not in the middle of it, what they would like you to do when you see it coming.` },
      { heading: "When to look for more support", body: `Speak to a doctor if it comes most winters and gets in the way of work or the people around you, if it has lasted for more than two weeks, or if what you try is not helping. Ask about therapy, light and medicine, and say what you would prefer. Ask for a blood test too, since a slow thyroid or low iron can look very much the same.

If you think about ending your life, do not wait for spring. Open Get help now.` },
    ],
    faq: [
      { q: "Is it SAD or just the winter blues?", a: "Look at how much it takes from you. If you are slower and sleepier but still yourself, the small things may be enough. If you have stopped doing what matters to you, treat it as depression." },
      { q: "Does vitamin D help?", a: "The results for mood are mixed. In many countries it is advised in winter for your bones, so ask a pharmacist. Do not use it in place of treatment." },
      { q: "Will a holiday in the sun cure it?", a: "It may lift you while you are there. It often comes back when you do. If you can choose, the middle of the winter is better than the end." },
      { q: "Can I get it somewhere warm?", a: "Less often, but yes. If you spend the days indoors you may be short of light anywhere. And for some people it is the heat or the rainy season that does it." },
    ],
    references: [
      "Campbell, P. D., Miller, A. M. & Woesner, M. E. (2017). Bright light therapy: seasonal affective disorder and beyond. Einstein Journal of Biology and Medicine, 32, E13 to E25.",
      "Pjrek, E. et al. (2020). The efficacy of light therapy in the treatment of seasonal affective disorder: a meta-analysis of randomized controlled trials. Psychotherapy and Psychosomatics, 89(1), 17 to 24.",
      "Rohan, K. J. et al. (2016). Outcomes one and two winters following cognitive-behavioral therapy or light therapy for seasonal affective disorder. American Journal of Psychiatry, 173(3), 244 to 251.",
      "Galima, S. V., Vogel, S. R. & Kowalski, A. W. (2020). Seasonal affective disorder: common questions and answers. American Family Physician, 102(11), 668 to 672.",
    ],
  },
  {
    id: "noticing-the-good",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Noticing what goes well",
    summary: "How to give good moments a fair share of your attention, without pretending that the hard things are not there.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Gratitude Three", to: "/toolkit?view=practise&skill=Gratitude%20Three" },
    sections: [
      { heading: "What it can feel like", body: `You had nine pleasant conversations today and one that was not. It is eleven at night. Which one are you thinking about?

It is the same with a holiday in which the last day went wrong, or a school report with one bad line. The good things happened. They just do not seem to leave a mark.

If people have told you to be more grateful, you may already be tired of this subject. Nobody is going to tell you here that you have a lot to be thankful for.` },
      { heading: "Why bad things stick", body: `For most people, something unpleasant weighs more than something pleasant of the same size. It makes sense. If you miss a nice view, you lose a view. If you miss a danger, you may lose a lot more.

Low mood and worry turn this up. Your mind searches for what fits the way you feel, finds it, and gives it a good seat. What does not fit is let through without a word. By the evening you have a fair record of the bad and almost none of the rest.

So noticing what goes well is not about being cheerful. It is about correcting the record.` },
      { heading: "What it can do, and what it cannot", body: `Be wary of anybody who promises a lot. When researchers put together 27 studies of gratitude exercises, they found that they helped with low mood and anxiety, but only a little. If you have depression, this is a small extra. It is not the treatment.

Some people get more from it than others do, and it seems to work better when you mean it. Done as a duty, it can even make you feel worse, because there is now one more thing that you are bad at.

It should also never be used to talk you out of something. You can be thankful for your job and be right that you are treated badly there.` },
      { heading: "Three things, done properly", body: `In the evening, think of three things that went well today or were not bad. Write them down. Make each one:

- small: “The bus waited for me” is better than “my health”
- exact: not “my friend”, but “Lena sent me a photo of a very fat pigeon”
- yours: what you really noticed, not what you ought to value

Then add a few words on why it happened. “Because the driver saw me running.” “Because she knows what I find funny.” This is the part that people leave out, and it does a lot of the work. It shows you that good things have causes, and now and then the cause is you.

Two or three times a week is enough. Every day can turn it into homework.` },
      { heading: "Catch it while it is happening", body: `You do not have to wait for the evening. When something is good, stay with it for twenty seconds longer than you normally would.

Notice where you are. Notice one thing that you can see and one that you can feel: the sun on the side of your face, the weight of the cat. Say to yourself, “This is one.”

It can feel silly. It can also make you sad, mostly if you have lost something. If it does, let it, and try another time.` },
      { heading: "Say it to someone", body: `Good things last longer when they are shared. Tell somebody the best bit of your day, even if it was lunch. Ask for theirs.

If a person was the reason, tell them. Not “thanks for everything”, but what they did and what it meant: “When you drove me home, I did not have to cry on the train.” You may be thinking of someone from years ago. It is not too late, and most people keep such messages.` },
      { heading: "On a day when nothing was good", body: `Do not force it. Ask for something smaller:

- What was the least bad part?
- What did not go wrong, although it could have?
- What did somebody do that they did not have to do?
- What did you do, although it was hard?

“I ate.” “It stopped raining.” “I did not send the message.” Those are good answers.

If all you can write is “nothing”, write that, and go to bed. One blank page does not prove anything.` },
      { heading: "When it gets in the way", body: `Look out for these:

- You use it to argue with yourself. “I should not be upset, others have it worse.” That is scolding, not noticing.
- You do it to keep the peace. If you find yourself being thankful that somebody was not angry today, please read that sentence again, and talk to someone.
- Someone else tells you to do it when you complain. You may say, “I know there is good in it. I am telling you about the other part.”` },
      { heading: "An example", body: `Owen thought that the whole thing was nonsense, and wrote it down as the first entry. “1. This is nonsense.”

He went on because he had told his therapist that he would. His second entry was “hot water”. On the Wednesday he wrote, “The new lad asked me how to do the corners, and I showed him.” When he came to the why, he sat there for a while. “Because I am good at corners,” he wrote.

He had been telling himself for most of the year that he was no use at work.

He does it on Sundays and Wednesdays now. Some of the entries are about football. His back still hurts, and he is still waiting for news about his hours. But when he says, “Nothing ever goes right,” he has a notebook that does not agree.

This is a made-up example.` },
      { heading: "Make it easy to keep", body: `Put the notebook where you will trip over it: on the pillow, or next to the kettle. Use the same pen. If you like talking better than writing, send a voice message to yourself or to a friend who does it too.

After a month, read it all in one go. That is the best part, because you will have forgotten nearly everything in it. Look at what keeps turning up. It may tell you what to have more of.` },
      { heading: "When to look for more support", body: `If you can find nothing good for two weeks or more, or if you notice that good things happen and you feel nothing, it may be more than a bad patch. Talk to a doctor or therapist. “When you no longer enjoy anything” explains what may be going on.

If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Is this just positive thinking?", a: "No. You are not asked to believe anything that is not so. You write down what happened." },
      { q: "Do I have to write it down?", a: "It helps, because the record is there when your mind says that nothing good ever happens. Saying it to somebody is a good second choice." },
      { q: "It makes me feel guilty. What now?", a: "Then stop for a while, or write down only what you did yourself. This is supposed to give you something, not to present you with a bill." },
      { q: "How long before I notice a difference?", a: "Try it for three weeks, a few times a week. If you get nothing from it, leave it. It does not suit everyone." },
    ],
    references: [
      "Cregg, D. R. & Cheavens, J. S. (2021). Gratitude interventions: effective self-help? A meta-analysis of the impact on symptoms of depression and anxiety. Journal of Happiness Studies, 22, 413 to 445.",
      "Emmons, R. A. & McCullough, M. E. (2003). Counting blessings versus burdens: an experimental investigation of gratitude and subjective well-being in daily life. Journal of Personality and Social Psychology, 84(2), 377 to 389.",
      "Baumeister, R. F. et al. (2001). Bad is stronger than good. Review of General Psychology, 5(4), 323 to 370.",
    ],
  },
  {
    id: "how-to-support-a-friend-with-depression",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "How to support a friend with depression",
    summary: "What to say, what to leave out, what helps in practice, and how to look after yourself while you do it.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Read When you are worried someone is suicidal", to: "/library/supporting-someone-suicidal" },
    sections: [
      { heading: "What it can feel like", body: `You have written three times. The first time they sent a thumbs-up. The second time they wrote, “Sorry, mad week.” The third time, nothing.

You do not know whether to push or to leave them in peace. You are afraid of saying the wrong thing. If you are honest, you are also a little hurt, and then you feel bad about being hurt.

You do not have to become an expert. Somebody who stays, says ordinary things and is not frightened off is worth a great deal.` },
      { heading: "What it is like for them", body: `Depression makes most things heavier: answering, deciding, washing, leaving the house. It also lies. It tells your friend that they are boring, that you only ask out of pity, and that you would be relieved if they stopped.

So silence usually does not mean that they have had enough of you. It may mean that your message is still lying there, and that with each day it gets harder to answer.

They may also be short with you, or turn things down that they used to love. You can be sad about that. Try not to take it as their opinion of you.` },
      { heading: "How to start", body: `Choose a quiet moment, and do something side by side if you can, such as driving or walking. Say what you have seen, and not what you think it means:

- “You have cancelled the last few times, and you seemed tired on Sunday. How are you really?”
- “You do not have to tell me. I just did not want to pretend that I had not noticed.”

Then wait longer than is comfortable. If they say, “I’m fine,” you can say, “All right. If that changes, I would like to know.” Ask again next week. It often takes two or three times.` },
      { heading: "What to say", body: `You do not need to find the right sentence. You need to understand what it is like, and show that you do.

- “That sounds exhausting.”
- “I am glad you told me.”
- “You are not too much for me.”
- “I do not know what to say, but I am here.”
- “Do you want ideas, or do you want me to listen?”

The last question saves many friendships. Most people want the second one first.` },
      { heading: "What to leave out", body: `These are mostly well meant, and mostly land badly:

- “Cheer up.” “Think positive.” If they could, they would have.
- “Others have it worse.” They know. They are using it against themselves already.
- “Have you tried yoga?” Perhaps later, and only if they ask.
- “You have so much to be happy about.” Now they feel guilty as well.
- “I know exactly how you feel.” You may know something like it. Ask.

If you have said one of them, it is not a disaster. “That came out wrong. I want to understand it better.”` },
      { heading: "Offer something you can see", body: `“Let me know if you need anything” gives a tired person a job. Offer something exact, which they only need to say yes to:

- “I am at the shop. Milk, bread and bananas?”
- “I am coming past at six with soup. You do not need to let me in.”
- “I will sit with you while you ring the doctor.”
- “I am going round the park at ten. Come in your pyjamas, I do not care.”

Keep asking them along, and make it easy to refuse: “We are at Jo’s on Friday. No need to answer, there will be a chair.” Being invited matters, even when they do not come.

Do things with them, not everything for them. Washing up together is better than taking over the kitchen.` },
      { heading: "Help them get help", body: `You are their friend, not their therapist, and you do not have to carry this alone.

If it has gone on for more than two weeks, say so. “I think that you might be depressed. It can be treated. Shall we find out who to ring?” Offer the boring part: look up the number, sit there during the call, go along, help them to write down what to say.

If they do not want to, ask what puts them off. It may be the cost, or the waiting, or something that happened last time. Do not push every day. Leave the door open and come back to it. Unless they are in danger, it is for them to decide.` },
      { heading: "Ask about suicide", body: `If they say that everything is pointless or that they are a burden, if they give things away, say goodbye in an odd way, or are suddenly calm after a very bad time, ask them directly:

“Sometimes when people feel like this, they think about ending their life. Are you thinking about that?”

It does not put the idea in their head. Research is clear about this. It often comes as a relief.

If they say yes, stay calm and stay with them. Ask whether they have thought about how and when. Move dangerous things away if you safely can. Get somebody else involved, such as a doctor, a helpline or someone they trust. If they are in danger now, call your local emergency number and do not leave them alone.

Do not promise to keep it secret. “I care about you too much to keep this to myself” is a promise that you can keep.` },
      { heading: "Look after yourself", body: `You can get worn out. You are allowed to have a phone that is off at night, and to have a nice time on the same day on which they have a terrible one.

- Say what you can do, and do that reliably. “I can ring on Tuesdays and Saturdays” is better than always, for three weeks.
- Share it out. Ask if you may bring in one or two others.
- Talk to someone about how it is for you, without giving away what was private.
- If they are unkind to you, you can say so: “I know that you are having an awful time. Please do not talk to me like that.”

You did not cause it, and you cannot cure it. You can make it less lonely.` },
      { heading: "An example", body: `Lou’s friend Hana had stopped coming to the quiz. Lou wrote, “We lost by miles without you,” and got no answer.

The week after, she rang the bell with two coffees and a bag of clementines, and said that she had ten minutes. Hana’s flat was dark. They sat on the step instead. Lou said, “You do not seem right, and I have been worried.” Hana said that she was fine, and then she started peeling a clementine and could not stop crying.

Lou did not say very much. She asked about suicide, which made her hands shake, and Hana said no, not that, just so tired. On the Friday they rang the doctor from Lou’s car.

After that, Lou sent one photo a day of something stupid, with no question in it. Hana told her later that there were weeks when that was the only thing she had opened.

This is a made-up example.` },
      { heading: "When you need more help", body: `If you are afraid for your friend’s life, do not wait to be sure. Open Get help now. Helplines are also for people who are worried about somebody else.

If you live with them and it is wearing you down, or you have begun to feel low yourself, speak to a doctor or therapist on your own account. It is not disloyal.` },
    ],
    faq: [
      { q: "They do not answer. Should I go on writing?", a: "Yes, but ask for less. Short messages that need no reply keep the thread. If you have not heard anything at all and you are worried, ring, go round, or ask somebody who lives near." },
      { q: "What if I make it worse?", a: "Saying something clumsy and staying does far less harm than saying nothing and leaving." },
      { q: "How long will it take?", a: "Often months, with better and worse weeks. Plan for a long walk, not a sprint, and do not be discouraged by a bad day after a good one." },
      { q: "Should I tell their family or their work?", a: "Ask your friend first. The exception is when you think that their life, or somebody else’s, is in danger." },
    ],
    references: [
      "Langlands, R. L., Jorm, A. F., Kelly, C. M. & Kitchener, B. A. (2008). First aid for depression: a Delphi consensus study with consumers, carers and clinicians. Journal of Affective Disorders, 105(1 to 3), 157 to 165.",
      "Dazzi, T. et al. (2014). Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychological Medicine, 44(16), 3361 to 3363.",
      "World Health Organization (2025). Depressive disorder (depression): fact sheet.",
    ],
  },
  {
    id: "getting-help-for-depression",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Getting help for depression",
    summary: "How to know that it is time, what to say to a doctor, what treatment is like, and what to do if it does not work at first.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Find a therapist", to: "/therapists" },
    sections: [
      { heading: "What it can feel like", body: `You have had the number open on your phone since lunchtime. You know what will happen. They will ask what it is about, and you will hear yourself say, “Oh, it’s nothing urgent.”

You may be thinking that others need it more. That you will be told to take up jogging. That once it is written down somewhere, it will be true.

Nearly everybody who asks for help has stood at this point. Most of them will tell you that the call was the worst part.` },
      { heading: "How to know that it is time", body: `You do not need to be at the end of your strength. Ask for help if any of these is true:

- you have felt low, empty or without interest on most days for two weeks or more
- it is getting in the way of sleep, food, work, study or people
- what usually helps has stopped helping
- you are drinking or using something in order to get through
- somebody who knows you well is worried

Go sooner, and say that it is urgent, if you think about ending your life, if you have had a baby in the past year, if you hardly eat or drink, or if you hear or believe things that other people do not. If you are in danger now, open Get help now.` },
      { heading: "Who to ask", body: `For most people a family doctor is a good place to begin. They can check whether something else is behind it, such as your thyroid, low iron or a medicine, and they know what there is near you.

You can also go straight to a therapist, and in some places you can refer yourself to a talking therapy service. Your work, school or university may offer some sessions free of charge. Ask what it costs, how long you will wait, and what there is in the meantime.

Look for somebody who is registered or licensed in your country. It is quite all right to ask, “Have you worked with depression, and how do you usually go about it?”` },
      { heading: "What to say", body: `When you are low it is hard to find words, so take them with you. Write down five lines, or fill in these:

- “I have been feeling … for about … weeks.”
- “I used to …, and now I cannot.”
- “I am sleeping … and eating …”
- “The worst thing is …”
- “What I would like from today is …”

Then hand it over and let them read it, if that is easier. You may bring somebody along.

Say the hard part early. People often mention it with their hand on the door, when the time is up. If you think about ending your life, say so in those words. If you were ever unusually high, needed hardly any sleep, and did things that were not like you, mention that too, because it changes which treatment is safe.

And if you feel like saying, “It’s probably nothing,” leave it out.` },
      { heading: "What may happen there", body: `They will ask how long it has been, what has happened, how you sleep and eat, whether you drink or take anything, and who is at home. They may give you a short list of questions to tick. They will probably ask about suicide. They ask everyone, and it is meant kindly.

They should tell you what they think it is, and what the choices are. You may ask:

- What are my options, and what would you suggest?
- What happens if we wait for two weeks?
- How will we know whether it is working?
- When do I see you again, and what do I do if it gets worse before then?

Do not leave without an answer to the last one.` },
      { heading: "What the treatments are like", body: `Guided self-help. You work through a programme with somebody who checks in with you. It suits milder depression and busy weeks.

Cognitive behavioural therapy. You look together at how your thoughts and what you do keep the low mood going, and try things out in between.

Behavioural activation. You plan small, worthwhile things and do them before you feel like it. It is plain and practical.

Interpersonal therapy and counselling. You talk about relationships, loss and change. There is less homework.

Group exercise. Regular, led by somebody, with others.

Antidepressants. For milder depression they are usually not the first thing to offer, unless you would prefer them. For more severe depression they are often used together with therapy, and the two together tend to work better than either alone. There is a separate read about them.

What you would like counts. People tend to stay with a treatment that they have chosen.` },
      { heading: "The first sessions", body: `The first time is mostly questions. You do not have to tell everything. You may say, “I would rather leave that for later.”

Some people feel lighter afterwards, and some feel scraped raw. Do not plan anything big for that evening.

Therapy is often a set number of sessions, once a week, for some months. You should have a rough idea of what you are working towards. Between sessions you will probably be asked to try something. If you did not manage it, go anyway and say so. That is often the most useful session of all.` },
      { heading: "If it does not help", body: `Give it a fair try, which usually means four to six weeks. Then say how it is going. “I am not getting better” is information, not a complaint.

There is a lot that can be changed: how often you meet, the kind of therapy, the medicine or the dose, or adding one to the other. Many people need two or three attempts.

If it does not fit with the therapist, tell them if you can. A good one will take it well, and will help you to find somebody else. You are allowed to change.` },
      { heading: "While you wait", body: `Waiting lists are long in many places. In the meantime:

- keep two things steady, such as getting up and one meal
- plan two or three small things a week
- tell one person that you are waiting, and how you are
- write down how you have been, in a few words a day, so that you have it with you
- ask to be told about cancellations
- ring and say so if it gets worse. You may be seen sooner

Waiting does not mean that somebody has decided that you are not ill enough.` },
      { heading: "An example", body: `Farah had cancelled the appointment twice. The third time she wrote five lines on the back of a receipt, because she knew that she would be polite.

The doctor said, “What can I do for you?” Farah said, “I’m fine, really,” and then she held out the receipt. It said: “Crying in the car. Since August. Don’t see anyone. Not sleeping. Scared it won’t stop.”

The doctor read it and put it down on the desk between them. She did not say anything about jogging.

Farah had a blood test and was put on a list for therapy, and they agreed to speak again in two weeks. The first therapist was pleasant, and it did not work. She nearly left it at that. The second one asked her, in the first ten minutes, what she used to do on Saturdays, and nobody had asked her that for a long time.

This is a made-up example.` },
      { heading: "When not to wait", body: "If you think about ending your life and are not sure that you can keep yourself safe, if you have hurt yourself, or if you have stopped eating or drinking, this is an emergency. Call your local emergency number or open Get help now. You will not be wasting anybody’s time." },
    ],
    faq: [
      { q: "Will it go on my record?", a: "A doctor keeps notes, and they are confidential. There are exceptions if somebody is in serious danger. You can ask who can see them, and what would happen if an employer or insurer asked." },
      { q: "What if I cannot afford therapy?", a: "Ask about public services, charities, university clinics where trainees are supervised, sliding fees, and group or online programmes. Guided self-help is often free or cheap, and it works for many people." },
      { q: "Can I get help online?", a: "Yes. Therapy by video can work about as well as meeting in person for many people with depression. Choose a place where nobody can hear you, even if that is the car." },
      { q: "What if the doctor does not take me seriously?", a: "Say once more how it affects your days: “I have missed six days of work.” Ask what would have to happen for them to refer you. If that leads nowhere, see somebody else." },
    ],
    references: [
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
      "Cuijpers, P. et al. (2020). A network meta-analysis of the effects of psychotherapies, pharmacotherapies and their combination in the treatment of adult depression. World Psychiatry, 19(1), 92 to 107.",
      "World Health Organization (2025). Depressive disorder (depression): fact sheet.",
    ],
  },
  {
    id: "antidepressants",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "Antidepressants: what to expect",
    summary: "How long they take, the common side effects, the worries people have, and why not to stop suddenly.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Read Getting help for depression", to: "/library/getting-help-for-depression" },
    sections: [
      { heading: "What it can feel like", body: `The packet has been on the kitchen table for four days. You have read the leaflet, which was a mistake, because it lists everything that has ever happened to anyone.

You may feel relieved to have something at last. You may feel that you have given up. Perhaps somebody in your family says that pills are for weak people, or someone online says that they ruined their life, and someone else says that they saved it.

This page cannot tell you whether to take them. That is for you and the person who prescribes them. It can tell you what people usually wish they had known.` },
      { heading: "What they are for", body: `Antidepressants are used for depression, and also for anxiety, panic, obsessive compulsive disorder and some kinds of pain. For milder depression, talking therapies or other help usually come first. For moderate or severe depression, medicine can make a real difference, often together with therapy.

When researchers put together more than 500 trials, all 21 antidepressants that they looked at worked better than dummy pills. The average difference was modest. That average hides a great deal: some people are helped very much, some a little and some not at all. Nobody can tell beforehand which you will be.

You may have heard that depression is a shortage of serotonin. It is not that simple. These medicines do change how messages pass between nerve cells, but how this lifts mood is not fully understood.` },
      { heading: "How long they take", body: `This is what surprises people most: the side effects often come first and the benefit later.

- In the first week or two you may notice side effects and little else.
- Within about four weeks you should be able to tell whether it is beginning to help. Sleep, energy or other people’s comments are often the first sign.
- If there is nothing at all after about four weeks at a proper dose, go back. The dose or the medicine can be changed.
- When you feel well again, the usual advice is to go on for at least six months. Stopping as soon as you feel better makes it more likely that the depression returns.

You should be asked back within about two weeks of starting, and within one week if you are between 18 and 25 or if there is any worry about suicide. If nobody has offered you a date, ask for one.` },
      { heading: "Common side effects", body: `They depend on the medicine. The most often used kind, called SSRIs, can cause:

- feeling sick, or an upset stomach
- headache
- feeling shaky, restless or more anxious
- sleeping badly, or being drowsy
- sweating, or a dry mouth
- less interest in sex, or trouble with arousal or orgasm

Many of these ease within a couple of weeks. It can help to take the tablet with food, or to change the time of day. Ask a pharmacist.

Problems with sex are common, often do not go away by themselves, and are rarely mentioned. In a few people they have gone on after stopping. Flattened feelings are common too. Say so if it happens. A lower dose or a different medicine may help.` },
      { heading: "When to get help quickly", body: `Contact a doctor the same day, or an emergency service, if you:

- have new or stronger thoughts of ending your life, or feel unbearably restless. This is rare, but it is more likely in the first weeks and after a change of dose, and in people under 25. Open Get help now
- become unusually high, hardly need to sleep, talk very fast or take risks
- have a high temperature, stiff or twitching muscles, confusion and a racing heart
- bleed in an unusual way, or have black stools
- get a rash, swelling or trouble breathing

Ask somebody close to you to keep an eye on you in the first weeks. Others often see a change before you do.` },
      { heading: "Before you begin, say", body: `- if you have ever had a time of being unusually high, or if there is bipolar disorder in your family
- everything else that you take. This includes painkillers such as ibuprofen, migraine tablets, blood thinners, and herbal products. St John’s wort in particular should not be mixed with antidepressants
- if you are pregnant, breastfeeding or hoping to be. Do not stop suddenly because of it. Ask soon, because untreated depression carries risks as well
- if you have epilepsy, or heart, liver or eye problems
- how much you drink. Alcohol makes depression worse and can make you very drowsy with these medicines

Do not drive until you know how it affects you.` },
      { heading: "The worries people have", body: `“Will it change who I am?” Most people say that it makes them more like themselves. If you feel less like yourself, that is a reason to go back.

“Are they addictive?” You do not crave them or need more and more, as with some drugs. But your body does get used to them, and many people have symptoms if they stop. It is right to call that withdrawal and to plan for it.

“Is it cheating?” You would not say so about glasses. The medicine does not do your work for you. It may leave you with enough strength to do it.

“Will I need them for ever?” Most people do not. Some choose to stay on them for longer because depression has come back several times.` },
      { heading: "Why not to stop suddenly", body: `If you stop all at once, or miss several days, you may get dizzy, feel electric “zaps” in your head, sleep badly with vivid dreams, feel sick, or become anxious, tearful or irritable. This is not always the depression returning. Withdrawal usually starts within days, and depression tends to creep back over weeks.

The way out is to go down in steps, with the person who prescribes it. For some people that takes a few weeks. For others, mostly after years, it takes many months, and the last small steps are the hardest. If you get symptoms, you can go back to the last dose that was fine and then go more slowly. Liquid or smaller tablets make small steps possible.

Choose a quiet time for it. Do not begin in the week when you are moving house. If you forget a tablet, look in the leaflet or ask a pharmacist, and do not take two to make up for it.` },
      { heading: "An example", body: `Callum took the first one on a Monday, and felt sick until Thursday. He slept badly. He was sure that it was making him worse, and he wrote “day 6, no good” on the calendar.

At his appointment after two weeks he said that he wanted to stop. His doctor asked what he had expected, and told him that it was still early. They agreed on three more weeks, in the morning and with breakfast.

It was his sister who noticed first. “You rang me,” she said. “You never ring.” He felt nothing special himself. He had simply been able to finish a film.

It was not perfect. He did not feel much like sex, and after some months he said so, rather red in the face, and they changed the dose. The following autumn he went down in steps. The last one took him two tries.

This is a made-up example.` },
      { heading: "Keep a few notes", body: `For the first two months, write one line a day: how you slept, anything odd in your body, and one thing that you did. Take it with you. Without it, all you will remember is the last two days.

Medicine often works best when something else changes as well. If you begin to have a little more energy, use the first of it for one small thing that matters to you, and for therapy if you can get it.` },
      { heading: "When to look for more support", body: `Go back if it is not helping after about four weeks, if the side effects bother you, if you want to stop, or if you feel worse at any time. You are not being difficult. Finding the right one often takes more than one try.

If you have taken too many, call your local emergency number straight away, even if you feel fine.` },
    ],
    faq: [
      { q: "Can I drink alcohol?", a: "It is best not to, above all in the first weeks. It can make you drowsy and it lowers your mood. Ask about your own medicine, because with a few kinds some drinks are dangerous." },
      { q: "Will I put on weight?", a: "Some people do, some lose weight, and it depends a lot on the medicine. Ask about it before you choose, and say so if it starts to bother you." },
      { q: "Which one is best?", a: "There is no single best one. What matters is your other illnesses and medicines, which side effects you could live with, and what has helped you, or a close relative, before." },
      { q: "Do I have to tell people?", a: "No. It can help if one person knows, mostly at the beginning. Your dentist, pharmacist and other doctors should know too." },
    ],
    references: [
      "Cipriani, A. et al. (2018). Comparative efficacy and acceptability of 21 antidepressant drugs for the acute treatment of adults with major depressive disorder. The Lancet, 391(10128), 1357 to 1366.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
      "Royal College of Psychiatrists. Antidepressants, and Stopping antidepressants: information for patients.",
      "Horowitz, M. A. & Taylor, D. (2019). Tapering of SSRI treatment to mitigate withdrawal symptoms. The Lancet Psychiatry, 6(6), 538 to 546.",
    ],
  },
  {
    id: "when-low-mood-looks-like-anger",
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: "When low mood looks like anger",
    summary: "Why depression can come out as snapping, impatience or rage, and what to do before, during and after.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open From brooding to doing", to: "/tools?tool=mood-rumination-switch" },
    sections: [
      { heading: "What it can feel like", body: `Someone has left the lid off the butter. That is all. And you hear your own voice, much too loud, and see your child go very still.

It may be less obvious than that. Everyone is slow. Everyone chews. You drive as though the others were doing it on purpose. You lie in bed and win arguments with people who are not there.

Afterwards you feel awful, and you think, “I have become a horrible person.” It has probably not crossed your mind that you might be depressed. You do not feel sad. You feel surrounded by idiots.` },
      { heading: "How common it is", body: `Most lists of the signs of depression in adults begin with sadness, so this is easy to miss. But in one large study that followed people for many years, just over half of those with depression were openly irritable or angry when it began. They also tended to be more unwell, and for longer.

It happens to everyone. It is talked about more in men, perhaps because many of them learned early that anger was allowed and tears were not. Women often hide it for the opposite reason, and are then deeply ashamed of it. In children and teenagers, irritability is one of the main signs.` },
      { heading: "Why low mood turns into anger", body: `Think of patience as something that you have a certain amount of. Low mood uses it up before you have left the house: bad sleep, a body that feels heavy, a mind that goes over things all night. Then someone asks where the scissors are.

Anger can also stand in front of other feelings. It is quicker than hurt and feels stronger than fear. “You never listen” can mean “I am lonely”. “Leave me alone” can mean “I cannot bear you to see me like this.”

And low mood makes things look unfriendly. A short message sounds rude. A late friend does not care. If you believe that, anger makes sense. But it may not be what happened.` },
      { heading: "Is it low mood, or is it something else?", body: `Ask yourself:

- Have I been more irritable than usual for weeks, and not only with one person?
- Am I also tired, sleeping badly, or not enjoying things?
- Do I feel worthless or guilty afterwards?
- Would the people around me say that I have changed?

If you say yes to most of them, think about depression. But other things can make you irritable as well: pain, hunger, drink and the day after it, withdrawal, hormones, thyroid trouble, ADHD, trauma, or a time of being high in bipolar disorder.

It may also be that somebody is treating you badly, and that your anger is telling you so. Then the question is not how to calm down.` },
      { heading: "Before: know your first sign", body: `Anger seems to come from nowhere, but there are nearly always a few seconds before. Find yours. A hot neck? A tight jaw? Talking faster? Putting things down harder than you need to?

Then look at what you were already carrying. Hungry, tired, in a hurry, or hurt by something earlier? If two of those are true, tell people: “I am short-tempered tonight, and it is not about you.” That one sentence prevents a lot.` },
      { heading: "During: make some room", body: `- Stop talking. You do not have to be finished.
- Say where you are going and that you are coming back: “I need ten minutes. Then I will listen.”
- Move. Go out, up the stairs or round the block. Do not drive.
- Cool down: cold water on your hands and face, and long, slow breaths out.
- Do not go over it again in your head while you walk. That is how it stays hot.

Hitting a pillow or shouting in the car is often recommended. It does not help much, and it can keep you wound up. Things that bring your body down work better.

Wait for at least twenty minutes before you go back to it. Your body needs that long.` },
      { heading: "After: put it right", body: `Go back, and keep it short. A good apology has no “but” in it:

- what you did: “I shouted at you about the lid.”
- what it was like for them: “That must have been frightening.”
- what you will do: “When I feel it coming, I will leave the room.”

With children it matters even more. “That was my fault, not yours. You did not do anything wrong.” They see how someone makes up again.

Then do it. An apology is believed the third time that you leave the room, not the first time that you say sorry.

Do not punish yourself for the rest of the evening. Shame uses up patience too, and you need it for tomorrow.` },
      { heading: "Look at what is underneath", body: `When you are calm again, finish these sentences:

- “What I really needed was …”
- “What hurt was …”
- “What I am afraid of is …”

You may be surprised by how ordinary the answers are. Sleep. Help with the bedtimes. Somebody asking how you are. Choose one, and ask for it on a good day, as a request and not as an accusation: “Could you do Tuesdays?”

Then treat the low mood itself. Small things that you plan and do, a steady time to get up, less to drink, something with other people in it. As it lifts, many people find that their patience comes back without their having practised it.` },
      { heading: "An example", body: `Ben told his wife that he was not depressed, he was just sick of everybody. He said it rather loudly.

He had not slept through a night since his hours were cut. He had stopped playing the bass. On Saturday he had thrown a shoe, not at anybody, and his son had asked quite politely whether he could go to Grandma’s.

That night he filled in the low mood check-up, mainly to prove a point. He looked at the result for a while.

He told his doctor about the shoe, which was the thing he least wanted to tell him. He started therapy. They talked about work, and about his father, and they made a rule: when his neck got hot, he would go and stand in the yard. His son named it “yard time”. In the spring he came out and stood there too, and asked whether he could learn the bass.

This is a made-up example.` },
      { heading: "If you are afraid of your own anger", body: `If you have hit, pushed, threatened or frightened somebody, or you think that you might, this needs more than a read, and it needs it now. Depression may explain a part of it. It does not excuse it. Leave before it gets that far, and ring a doctor or a helpline for people who are worried about their own behaviour. People do change, and they do not do it alone.

If you live with somebody whose anger frightens you, low mood is not a reason for you to put up with it. Open Get help now and talk to someone about it, from a phone that they do not check.` },
      { heading: "When to look for more support", body: `Speak to a doctor or therapist if you have been irritable on most days for two weeks or more, if people are keeping out of your way, or if you drink in order to take the edge off. Say it plainly: “I am angry all the time, and I think it might be depression.” If you only say that you are stressed, it can be missed.

If your anger has turned against yourself, and you think about hurting yourself or ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Can you be depressed without feeling sad?", a: "Yes. Losing interest in things is enough, and anger, emptiness or aches may be what you and others notice." },
      { q: "Is it better to let anger out?", a: "Say it, yes. Shouting, slamming and hitting things tend to feed it. Cool down first and then say what you want to be different." },
      { q: "Why am I worst with the people I love?", a: "Because you hold on all day with everybody else, and you are home when it runs out. It is common. It is also why they are the ones who deserve the explanation." },
      { q: "Will antidepressants help with this?", a: "If depression is behind it, treating it often helps, with therapy, medicine or both. If you become more irritable or restless after starting a medicine, tell the prescriber soon." },
    ],
    references: [
      "Judd, L. L., Schettler, P. J., Coryell, W., Akiskal, H. S. & Fiedorowicz, J. G. (2013). Overt irritability/anger in unipolar major depressive episodes: past and current characteristics and implications for long-term course. JAMA Psychiatry, 70(11), 1171 to 1180.",
      "Kjærvik, S. L. & Bushman, B. J. (2024). A meta-analytic review of anger management activities that increase or decrease arousal: what fuels or douses rage? Clinical Psychology Review, 109, 102414.",
      "National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).",
    ],
  },
];
