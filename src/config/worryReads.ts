import type { LibraryGuide } from './libraryGuides';

/**
 * The reads on worry and overthinking, written as one set so that each answers
 * a different question. The ones they replaced are in src/lib/retired.ts. They
 * are complete as they are: no shared paragraphs are added to them.
 */
export const WORRY_READS: LibraryGuide[] = [
  {
    id: "how-to-stop-worrying",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "How to stop worrying so much",
    summary: "How to tell a real problem from a “what if”, what to do with each, and how to give worry less of your day.",
    minutes: 6,
    updated: '2027-01-02',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Fear of failure and the future' }],
    tryIt: { label: "Open the Worry tree", to: "/tools?tool=worry-tree" },
    sections: [
      { heading: "What it can feel like", body: `You are washing up, and a thought arrives. What if the car does not pass its test? That would mean a bill. What if you cannot pay it? What if you lose the car, and then the job? The plates are clean, and you do not remember washing them.

Worry moves quickly from one thing to the next. It can sit in your body too: a tight jaw, a heavy stomach, shoulders that never come down. It is often loudest at quiet times, such as in the shower, on the way home or in bed.

You may be the one who thinks of everything. Other people see someone who is organised. They do not see how tiring it is.` },
      { heading: "What worry is trying to do", body: `Worry is your mind trying to keep you safe. If you can think of everything that might go wrong, perhaps you can stop it, or at least not be taken by surprise.

For a problem you can act on, a little worry is useful. It gets you to book the appointment. The trouble starts with questions that have no answer yet. No amount of thinking can make next year certain, so your mind keeps going, as if the answer were only one more thought away.

Some people find not knowing much harder than others do. That is not a weakness. It can come from how you are made, from years of being the responsible one, or from a time when things really did go wrong.` },
      { heading: "Two kinds of worry", body: `Almost everything you worry about is one of two kinds. They need opposite things from you.

A real problem is happening now, and there is something you can do. “The rent is due on Friday and I am short.” This needs a step.

A “what if” has not happened, and may never happen. “What if I am alone when I am old?” This does not need solving, because it cannot be solved today. It needs to be noticed and put down.

Many worries are a bit of both. “What if I lose my job?” has a part you can act on, such as asking how things stand, and a part you cannot, such as what the company decides next year. Pull the two apart and deal with each.

The question that sorts them is short: is there something I can do about this now?` },
      { heading: "When it is a real problem", body: `Work through it on paper, not in your head:

1. Say exactly what the problem is, in one sentence. “I cannot keep up with my bills” is too big. “Two bills are late and I do not have enough for both this month” is something you can work on.

2. Write down everything you could do, including the silly ideas. Do not judge them yet.

3. Cross out what will not work. Look at what each of the others would cost you.

4. Choose one. It does not have to be the best, only good enough to try.

5. Decide when. “Monday at ten, I will ring and ask to pay in parts.”

6. Afterwards, look at what happened. If it helped, go on. If not, take the next idea.

When you have a step and a time, the thinking has done its job. If the worry comes back, you can tell it, “Monday at ten.”` },
      { heading: "When it is a “what if”", body: `You cannot argue a “what if” away. Each answer brings a new question. Try this instead:

- Name it. “This is a what if.” You are not saying that it is silly. You are saying what kind of thought it is.
- Answer the last question, once. “If it did happen, what would I do on the first day, and who would I tell?” Knowing that there would be a first step is often calmer than hearing that it will never happen.
- Give it a time. Write down two or three words and save them for later.
- Go back to what you were doing, and use your hands if you can. The worry will probably come along. Let it, and carry on.

The coming back is the skill. If you have to do it twenty times in an evening, you have practised twenty times.` },
      { heading: "Give worry a time of its own", body: `Telling yourself to stop worrying rarely works. Telling yourself “not now” is easier.

- Choose 15 minutes, at the same time each day, and not close to bedtime.
- When a worry comes earlier, write down a few words and return to what you were doing.
- When the time comes, sit down with the list. Some of it will no longer matter. Cross that out.
- For the rest, ask the question. If there is something you can do, choose a step and a time. If there is not, let it stay a “what if”.
- When the 15 minutes are over, stop, even in the middle, and do something you like.

Studies of this have had mixed results, but many people find that it gives them back most of the day. Try it for two weeks before you decide. If a worry is about someone being in danger, do not save it for later. Get help now.` },
      { heading: "What keeps worry going", body: `These all make sense. They also feed it:

- Asking someone if it will be all right, and then asking again. It calms you for an hour, and then a new doubt appears.
- Looking things up. There is always one more page, and it is usually a frightening one.
- Preparing for everything. If nothing goes wrong, it can seem that the preparing prevented it.
- Putting off decisions until you feel sure. That gives you more to worry about.
- Trying not to think about it. What you push away tends to come back.

Choose one of these and do it a little less this week. You do not need to stop all of them at once.` },
      { heading: "How often worries come true", body: `In one small study, students with long-lasting anxiety wrote their worries down and checked over the next month what had happened. About nine in ten did not come true. The more often people found this out, the more their anxiety tended to ease.

You can do the same. Write down what you are sure will happen, with a date, and look again on that day. You are not trying to prove that nothing bad ever happens. You are finding out how good your worry is at telling the future.

Look at the other side as well. Think of something hard that did happen. Had the worrying made it easier? And what did get you through it?` },
      { heading: "An example", body: `Nadia could not sleep for worry about work, her health and her parents getting older. She went from one to the next and never finished any of them.

She wrote them all down one Sunday. There were eleven. Beside three of them she could put a step: ask her manager about the new contract, book a check-up, ask her brother to share the visits. She gave each one a day.

The other eight were what ifs. She gave them half past five, with a cup of tea and a kitchen timer. In the first week she sat there and worried properly. In the second week she ran out of things to say after six minutes.

The worries still come in the morning, mostly on the bus. She writes a word on her phone and looks out of the window.

This is a made-up example.` },
      { heading: "If it does not help straight away", body: `The first week can feel worse, because you are noticing how often you worry. That is not a sign that it is failing.

Look at your body too. Little sleep, a lot of coffee, hunger or a hangover can all make ordinary thoughts sound like warnings.

And be fair to your worry. If you are in a hard situation, with money, your health or someone who frightens you, you do not have a worry problem. You have a problem, and you deserve help with it.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you worry on most days, find it hard to stop, and notice that it affects your sleep, your work or the people around you. This is common and it can be treated. “When you worry most days” explains what that looks like.

If your worry ever turns into thoughts of ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Is worrying ever useful?", a: "Yes, when it ends in a step. If you have gone round the same thing three times and nothing new has come, it has stopped helping." },
      { q: "What if I stop worrying and something bad happens?", a: "Worry feels like protection, but it does not change what happens. What protects you is the step you can take, and you can take it without the rest." },
      { q: "Does worrying show that I care?", a: "You worry because you care, but you can care without it. The people you love notice what you do for them, not how long you lie awake." },
      { q: "Am I just a worrier?", a: "You may have worried for as long as you can remember. But what you do when a worry comes is a habit, and habits can change at any age." },
    ],
    references: [
      "Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.",
      "LaFreniere, L. S. & Newman, M. G. (2020). Exposing worry’s deceit: percentage of untrue worries in generalized anxiety disorder treatment. Behavior Therapy, 51(3), 413 to 423.",
      "Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.",
    ],
  },
  {
    id: "how-to-stop-overthinking",
    category: 'thinking',
    title: "How to stop overthinking",
    summary: "How to notice that you are going round in circles, how to step out, and how to rest a tired mind.",
    minutes: 6,
    updated: '2027-01-02',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Overwhelm and too much to do' }],
    tryIt: { label: "Open Park the worry", to: "/tools?tool=park-the-worry" },
    sections: [
      { heading: "What it can feel like", body: `You got a message that said “ok”. You have read it nine times. You have thought about what she meant, what you wrote before it, and something you said in March.

Overthinking looks back or forward. Looking back, you go over a mistake or a conversation. Looking ahead, you run through everything that could go wrong. Either way you end up tired and tense, and in the same place as before.

It feels like work, and that is why it is so hard to stop. You seem to be on the edge of working it out.` },
      { heading: "Why your mind does it", body: `Your mind is looking for an answer, because an answer would let it rest. That works for questions such as “Which train do I need?” It does not work for “What does he really think of me?” or “Was that the right choice?”, because the answer is not in your head.

Going over it can bring a moment of relief, and your mind remembers the relief. So it starts again.

Some things make it more likely: being tired, being alone with nothing to do, wanting to get everything right, or having learned early that you needed to watch other people’s moods.` },
      { heading: "Thinking or going round?", body: `Useful thinking moves. After ten minutes you have a decision, a plan, or something you did not know before. Going round does not. You have the same thoughts and a worse mood.

Two questions can tell you which one it is:

- Is there anything new since ten minutes ago?
- Is there one thing I could do about this in the next day?

If the answer to either is yes, go on, with a pen. If both are no, more thinking will not help, however important the subject is.` },
      { heading: "Change “why” to “how”", body: `Listen to the question you are asking yourself.

“Why am I like this?” “Why does this always happen to me?” These have no answer. They lead to older and darker examples, and they can make a low mood last.

“What exactly happened?” “How could I do it differently on Thursday?” “What would help for the next hour?” These can be answered, and then they stop.

Researchers who study this kind of thinking have found the same difference. People with depression who learned to change from the first kind of question to the second did better.

So you do not have to stop thinking about it. Ask it in a way that can end.` },
      { heading: "How to step out of it", body: `Start with whichever is easiest:

- Say what is happening. “I am going round.” Or give it a name: “This is the one about my sister.”
- Stand up and go into another room. It is easier to change what you do than what you think.
- Do something that needs your hands and your eyes, such as cooking, mending something or a puzzle. Watching something often leaves too much of your mind free.
- Write it down in full sentences, for ten minutes. Then write one next step, or “nothing to do today”, and close the book.
- Go outside and walk. Look for something you have not noticed on that street before.
- Say it to yourself by name. “Aisha, what would you tell a friend?” It sounds odd, and it gives you a little distance.

It will come back. Step out again. Nobody does this once.` },
      { heading: "Talk it through, once", body: `Telling somebody can help a great deal. They know things that you do not, and it sounds different out loud.

Once is talking. Five times is going round with company. If you notice that you are asking a third person the same question, or asking the same person again, you are probably not looking for advice any more. You are looking for a feeling of being sure, and nobody else can give you that for long.

Before you ask, decide what you want: an idea, or someone to listen. Say which. Both are fine.` },
      { heading: "When you are worn out from it", body: `Hours of this are tiring in the same way as hours of work. You may have a heavy head, short patience and no interest in things you like.

What helps then is not more effort. Ask one thing: can I do something about it today? If yes, do that, or write down when you will. If no, you are off duty until tomorrow.

Then give your mind something easy. Go somewhere green if there is somewhere. Listen to music without doing anything else. Eat something. Sleep will not solve it, but the same problem is smaller after a night’s rest.` },
      { heading: "When it happens at night", body: `Nights are good for it, because nothing else is going on and there is nobody to ask.

Write three words on paper, so that you can find the thought again. Tell yourself, “This is night thinking.” Do not check the time. If you are calm, stay in bed and rest. If you are wide awake or upset, get up, sit somewhere with low light, and do something dull until you are sleepy.

“When your mind races at night” has more on this.` },
      { heading: "An example", body: `Aisha went home after every meeting with the whole meeting in her head. Had she talked too much? Why had he looked at the clock?

She began to keep a small card in her pocket with two questions on it: “Anything new? Anything to do?” Mostly the answers were no and no. Then she took the long way home, and tried to find one door she had never noticed.

One evening the answer was yes. She had promised someone a number and forgotten it. She sent it from the bus stop. It took two minutes, and the meeting was quiet after that.

She still goes over things. She says that it is now one street long and no longer the whole way home.

This is a made-up example.` },
      { heading: "What to expect", body: `You will not stop having the thoughts. Nobody can choose what comes into their head. What changes is how long you stay with it, and how soon you notice.

In the first week, only notice. Put a mark on a piece of paper each time. In the second week, choose one way of stepping out and use the same one every time, so that you do not have to decide.

If you catch it after two hours and not after two minutes, you have still caught it.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you are stuck in your head for hours on most days, if you cannot sleep because of it, or if you feel low as well. There is therapy made for exactly this. Cognitive behavioural therapy can be fitted to it, and you can ask for help with “rumination” by name.

If you have to check, count or repeat things to make a thought go away, say that too. It can be a sign of OCD, which has its own treatment.

If your thoughts turn to ending your life, or to others being better off without you, open Get help now.` },
    ],
    faq: [
      { q: "If I think about it long enough, will I find the answer?", a: "Sometimes, if the facts are there. If you have been over it three times and nothing new has come, what you need is not in your head. Find it out, ask, or leave it open." },
      { q: "Is distracting myself just running away?", a: "No. Running away is when you never come back to it. A walk, and then ten minutes with a pen, is a good way of dealing with something." },
      { q: "Are overthinkers just careful people?", a: "Many are careful and kind. But care ends in doing something. Going round puts it off." },
      { q: "Does overthinking mean that I have anxiety or depression?", a: "Not by itself. Nearly everyone does it at times. It is common in both, so if you feel low or anxious on most days, tell a doctor." },
    ],
    references: [
      "Watkins, E. R. (2016). Rumination-Focused Cognitive-Behavioral Therapy for Depression. Guilford Press.",
      "Nolen-Hoeksema, S., Wisco, B. E. & Lyubomirsky, S. (2008). Rethinking rumination. Perspectives on Psychological Science, 3(5), 400 to 424.",
      "Kross, E. et al. (2014). Self-talk as a regulatory mechanism: how you do it matters. Journal of Personality and Social Psychology, 106(2), 304 to 324.",
    ],
  },
  {
    id: "when-you-worry-most-days",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "When you worry most days: generalised anxiety",
    summary: "What generalised anxiety is, how it differs from ordinary worry, what treatment is like, and how to ask for it.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open the Worry tree", to: "/tools?tool=worry-tree" },
    sections: [
      { heading: "What it can feel like", body: `The worry is there when you wake up, before you know what it is about. Then it finds something. When that is settled, it finds something else.

It can be about anything: money, health, work, whether you locked the door, a friend who was quiet. You know that much of it is unlikely. Knowing does not turn it off.

Your body joins in. You may be:
- restless, or unable to sit and do nothing
- tired, even after a night’s sleep
- tense in the neck, shoulders or jaw
- short-tempered with people you love
- unable to keep your mind on a page
- awake at night, or awake too early

Many people go to a doctor about the headaches, the stomach or the tiredness, and never mention the worry.` },
      { heading: "When worry has a name", body: `Everybody worries. Doctors use the words generalised anxiety disorder when worry is about many different things, is there on most days for several months, is hard to stop, and gets in the way of your life.

“Generalised” means that it is not about one thing, such as spiders or flying. It moves.

It is common. In a study of 26 countries, about four in every hundred people had it at some point. Many had never had any treatment for it. Some had been told all their lives that they were “just a worrier”.

Only a professional can tell you whether you have it. But you do not need a name for it before you are allowed to ask for help.` },
      { heading: "How it is different from other things", body: `Anxiety comes in several shapes, and the help differs a little:
- If fear comes in sudden waves, with a pounding heart and a feeling that you might die, it may be panic.
- If it is mostly about being judged by other people, it may be social anxiety.
- If it is nearly always about illness, it may be health anxiety.
- If unwanted thoughts make you check, wash or repeat things, it may be OCD.

Many people have more than one. Low mood often comes along too. You do not have to work out which it is. Describe what happens, and let a professional do the sorting.

Some physical things can also feel like anxiety, such as an overactive thyroid, some medicines, and a lot of caffeine. That is a good reason to start with a doctor.` },
      { heading: "Why it stays", body: `No single thing causes it. It can run in families. It can follow years of stress, illness, loss, or a childhood in which you had to be on the watch. Sometimes nobody can say where it came from.

What keeps it going is better understood. If not knowing feels dangerous, you try to get rid of it by thinking, checking and asking. Each time, you feel better for a moment, and your mind learns that the thinking was necessary. So it starts sooner the next time.

Many people also have a quiet belief that worry helps: that it prepares them, or that stopping would be careless. Good treatment looks at that belief as well.` },
      { heading: "What treatment is like", body: `Two kinds of treatment have good evidence. You can have either one, or both.

Talking therapy. Cognitive behavioural therapy, or CBT, is the best tested. In a review of 65 studies with about 5,000 people, it helped, and it was the only kind that still clearly did so months after it had ended. It usually means weekly meetings for a few months. You will not only talk. You will try things between meetings, such as leaving a question open for a day, or testing if a worry comes true. Many services begin with a guided course on paper or online, and for some people that is enough.

Medicine. The first choice is usually a type of antidepressant, which works on anxiety too. It takes some weeks to work, and you may feel more anxious or a little sick at the start. Tell your doctor if that happens, and straight away if you begin to have thoughts of harming yourself. Do not stop suddenly. Your doctor will help you come off it slowly.

Tablets that calm you at once, such as diazepam, are only for short use. The body gets used to them, and they can be hard to stop.

If the first thing does not help, that is not the end. Ask what comes next.` },
      { heading: "How to ask for help", body: `It can be hard to find the words in a short appointment. You can read this out, or show it on your phone:

“I worry on most days, and I find it hard to stop. It has been going on for about … months. It affects my sleep, and it makes … difficult. I would like to know what help there is, and if I could have CBT.”

It also helps to take:
- a list of what you notice in your body
- any medicines, and how much coffee and alcohol you drink
- what you have already tried
- someone you trust, if you would like company

If the person you see does not take it seriously, you can ask to see someone else. That says something about the appointment, not about you.` },
      { heading: "What you can do while you wait", body: `Waiting lists can be long. None of this replaces treatment, but it is the same kind of work:
- Sort your worries into real problems and what ifs. “How to stop worrying so much” shows you how.
- Give worry 15 minutes a day, not close to bedtime.
- Leave one small thing uncertain each day. Send a message without reading it again.
- Keep the basics steady: meals, a walk, a regular time for getting up, less caffeine.
- Do one thing a week only because you like it. Worry takes those first.
- Tell one person how it really is.` },
      { heading: "An example", body: `Teresa had been going to the doctor for two years, first about headaches and then about her stomach. All the tests were clear. At the end of one visit the doctor asked, “And how much do you worry?” She laughed. Then she could not stop crying.

She was offered a course of CBT. The task she hated most was to send her reports after reading them once. She was sure there would be complaints. In three months there was one, about a date.

She began to take a medicine as well, because she was sleeping so badly. It made her feel sick for ten days, and then that passed.

She still worries more than her sister does. But she has headaches once a month now, not once a day, and last summer she went away without leaving a list for the neighbours.

This is a made-up example.` },
      { heading: "Getting better, and staying better", body: `Getting better does not mean that you never worry. It means that worry no longer decides what you do.

It rarely goes in a straight line. A hard month, an illness or a change at work can bring it back for a while. That is not the same as starting again. You know what helped the last time.

Write it down while you are well: the first signs that it is creeping back, the two or three things that helped, and who you would call. Keep the page where you can find it.` },
      { heading: "When to get help sooner", body: `Do not wait for an ordinary appointment if:
- you are thinking about ending your life or harming yourself
- you cannot eat, sleep or look after yourself
- you are drinking or using drugs to get through the day

Open Get help now, or call your local emergency number if you are in danger.

If you have chest pain that is new or severe, faint, or cannot get your breath, treat it as a medical emergency. Do not assume that it is anxiety.` },
    ],
    faq: [
      { q: "Will I have it for ever?", a: "Many people get much better. For some it comes back at hard times, and then the same things usually help again, often faster." },
      { q: "Is it my fault?", a: "No. Nobody chooses this, and it is not a sign of a weak character. Many people with it are the ones everybody else relies on." },
      { q: "Do I have to take medicine?", a: "No. Therapy is a good first choice, and so is medicine. What matters is which one you would rather do, and which one you can get." },
      { q: "Can I be treated while I am pregnant or breastfeeding?", a: "Yes. Talk to your doctor or midwife about which treatment suits you. If you already take a medicine, do not stop it on your own." },
    ],
    references: [
      "Ruscio, A. M. et al. (2017). Cross-sectional comparison of the epidemiology of DSM-5 generalized anxiety disorder across the globe. JAMA Psychiatry, 74(5), 465 to 475.",
      "Papola, D. et al. (2024). Psychotherapies for generalized anxiety disorder in adults: a systematic review and network meta-analysis. JAMA Psychiatry, 81(3), 250 to 259.",
      "National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).",
    ],
  },
  {
    id: "waiting-for-news",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "Waiting for news: how to get through not knowing",
    summary: "For test results, a job, an exam or a decision. What makes waiting so hard, and how to get through the days.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I'm waiting for news\" Moment", to: "/moments/waiting-for-news" },
    sections: [
      { heading: "What it can feel like", body: `You have done everything you can, and now it depends on someone else. You look at your phone before you are properly awake. Each time it rings, your stomach drops. When it is only a friend, you are cross with them, and then sorry.

You try to work out what the silence means. No news is good news. Or they are finding it hard to tell you. You can prove both.

The rest of life goes on around you, and it seems strange that people are buying bread.` },
      { heading: "Why waiting is so hard", body: `With bad news, there is something to do. You can cry, ring someone, make a plan. While you wait there is nothing to do, and your body is ready for action all the same.

That is why many people say that the waiting was worse than the answer, even when the answer was not the one they wanted.

Researchers followed law graduates through the four months before their exam results. Most of the things they did to feel better did not help much. So if you have tried everything and it is still hard, you are not doing it wrong. The aim is not to feel fine. It is to get through the days without making them harder.` },
      { heading: "Find out what can be known", body: `Some of the not knowing can be cleared up. Ask now, while you can think:
- When will I hear, at the latest?
- How will I hear: a call, a letter, a message?
- If I have heard nothing by then, who do I ring, and on what number?
- Is there anything that I should watch for, or do, in the meantime?

Write the answers on one piece of paper. When your mind starts again at night, the paper knows.

If you are waiting for medical results and you get worse, or something new appears, do not wait for the date. Ring your doctor.` },
      { heading: "Decide how often you will check", body: `Each time you look and there is nothing, you go through it once more.

Choose two times a day, and check then. Turn on the sound for the call that matters, and turn off the rest. If you are waiting for an email, take it off the first page of your phone.

Searching online is the same kind of checking. It can tell you what happens to other people, but not what is in your envelope. If you want to read something, ask the people treating you which page they would trust, read it once, and stop.` },
      { heading: "Make the days full enough", body: `In later studies by the same researchers, people felt better while they waited if they were absorbed in something: something a little difficult, with a clear next step. Lying on the sofa leaves your mind too much room.

Think of things that make you forget the time. It may be a game, a garden bed, baking something complicated, a sport, a shelf that needs putting up. Put one on each day, before the day starts.

Keep the ordinary things too. Eat at mealtimes even if you are not hungry. Go outside. Get up at your usual time.

And do not save everything for afterwards. If you would like to see a friend, see them this week.` },
      { heading: "Plan for both answers, once", body: `A plan can calm you. Going through the worst every evening does not.

Take a pen and fifteen minutes. Write two short lists:
- If it is good news, what will I do first?
- If it is not, what will I do in the first hour? Who do I ring? What would I need that week?

The second list is the important one. You do not have to believe it will happen. You only have to know that there is a first hour, and that you will not be alone in it.

Then put the lists away. When your mind begins again, you can say, “That is already written down.”` },
      { heading: "Hope and fear at the same time", body: `You may feel that you should not hope, so that you will not be disappointed. Or that you must think positively, because anything else will bring bad luck.

Your thoughts do not change what is in the letter. You are allowed to hope, and you are allowed to be afraid, even in the same minute. Saying “I do not know yet” is honest, and it takes less strength than deciding on one.` },
      { heading: "Tell people what you need", body: `People mean well. They say, “I am sure it will be fine,” and you feel more alone. They ask every day, and each time you have to say that there is no news.

You can make it easier for both of you:
- “I will tell you as soon as I know. Please do not ask until then.”
- “Could we talk about something else tonight?”
- “I do not need advice. Could you just sit here with me?”

Choose one person who may hear all of it. If you can, ask them to keep the day free when the answer is due.` },
      { heading: "The day the news comes", body: `Decide beforehand where you would like to be, and who with. If it is a call, have a pen and your questions in front of you. You are allowed to say, “Could you say that again, slowly?” and “What happens next?”

If it is good, you may feel nothing at first, or cry, or be very tired. That is the tension leaving.

If it is bad, you do not need to decide anything today. Look at the list for the first hour. Ring the person you wrote down. Everything else can wait until tomorrow.` },
      { heading: "An example", body: `Elena was told that the result would take two weeks. In the first three days she rang the clinic four times and read until two in the morning.

On the fourth day she asked the nurse two questions. The latest day was the 14th. If nobody had rung by noon, she should ring this number. She wrote it on a card and put it on the fridge.

She checked her phone at lunch and at six. In the evenings she made a patchwork cushion, badly, from a video. Twice she cried over it. Her husband was allowed to say, “The card knows,” and nothing else.

On the 13th they rang. She sat down on the stairs to listen. It was something that needed treating, and it could be treated. She was frightened. But she noticed that she had known what to do: she rang her sister, and they wrote down the next date.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Ask for help while you wait, not only afterwards. Hospitals and clinics often have someone you can talk to, and your doctor will want to know if you are not sleeping or not eating.

If the waiting goes on for months, as it can with a court case, a visa or treatment for having a child, you need more than a way through a week. A therapist can help you to live in the meantime.

If the not knowing becomes too much and you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Should I prepare for the worst?", a: "Once, on paper, with a first step. Going through it again every night does not soften it. You only live it more often." },
      { q: "Is it a bad sign that it is taking so long?", a: "Usually it says more about how busy they are. If the latest date has passed, ring. You are not a nuisance." },
      { q: "Why am I angry with everybody?", a: "Your body is on guard, and there is nobody to fight. Tell people, “I am waiting for something and I am short-tempered.” Most will understand." },
      { q: "I got good news. Why do I feel empty?", a: "You were tense for weeks. It takes days for that to go. Rest, and do not expect to celebrate at once." },
    ],
    references: [
      "Sweeny, K. et al. (2016). Two definitions of waiting well. Emotion, 16(1), 129 to 143.",
      "Rankin, K., Walsh, L. C. & Sweeny, K. (2019). A better distraction: exploring the benefits of flow during uncertain waiting periods. Emotion, 19(5), 818 to 828.",
      "Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.",
    ],
  },
  {
    id: "when-someone-you-love-worries",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "When someone you love worries all the time",
    summary: "How to be kind without answering the same question again and again, what to say instead, and how to look after yourself.",
    minutes: 6,
    updated: '2027-01-02',
    alsoIn: [{ category: 'parenting', subtopic: 'Caring for others' }],
    tryIt: { label: "Swap reassurance for something that lasts", to: "/tools?tool=reassurance-swap" },
    sections: [
      { heading: "What it can be like for you", body: `“Do you think she is angry with me?” You say no. Ten minutes later: “But are you sure?”

You want to help, so you answer. You ring when you arrive. You check the door, because then they will sleep. You say no to the trip, because it would only mean three weeks of questions.

It is hard to watch someone you love be frightened of so much. It can also be tiring and a little lonely, and you can be cross and then ashamed of being cross. All of that is ordinary.` },
      { heading: "What is happening for them", body: `They are not doing it for attention, and they are not stupid. Most people who worry a lot know that it is unlikely. Their body does not know it.

What they find so hard is not being sure. To you, “probably fine” is enough. To them, the word “probably” is the whole problem.

Telling them to relax does not help. If they could, they would have done it long ago. It tells them only that you do not understand, and next time they may not say anything.` },
      { heading: "Why your answers do not last", body: `When you say, “It will be fine,” they feel better. That is real, and it is why you both keep doing it. But the relief is short. A new doubt comes, and now they need to hear it again.

Without meaning to, you are both teaching the worry that it was right to ask.

Almost everyone does this. In a study of people being treated for constant worry, every one of them said that their partner helped in ways like these, and the most common was giving reassurance. The couples in which this became less also tended to have better results from treatment.

So this is not about being hard. It is about helping in a way that lasts longer than ten minutes.` },
      { heading: "Answer the feeling, not the question", body: `The question is, “Are you sure it will be all right?” Underneath is, “I am frightened, and I do not want to be alone with it.” That part you can always answer.

You could say:
- “I can see how worried you are. Come and sit here.”
- “We have talked about this one. I do not think that my answer will help a second time.”
- “That sounds like the worry asking. What would you like to do while it is there?”
- “I do not know. But if it happens, we will deal with it together.”

Say it warmly. The same words can sound like a door closing if you are looking at your phone.

Answer a new question, or a real one, properly. If they ask what time the train goes, tell them.` },
      { heading: "Agree on it together first", body: `Do not simply stop one evening. To them it would feel like being dropped.

Choose a calm moment, not the middle of a worry. You could begin: “I have noticed that when I say it will be fine, it helps for a few minutes and then it comes back. I do not think I am really helping. Could we try something else?”

Then decide together:
- What will I say when you ask the same thing again? Let them choose the words.
- What would help in that moment? A hug, a walk, tea, being left alone?
- Where do we start? Take one small thing, not everything.
- What will we do on a bad day?

Write it down. It is much easier to say “We agreed on this” than “No”.` },
      { heading: "Do less, slowly", body: `Think of everything you do because of the worry. Perhaps you ring from every stop, read their emails before they send them, do the driving, or speak for them on the phone.

Choose the easiest and do a little less of it. Ring when you arrive, but not on the way. Read every second email. Go along, and let them ask the question.

They will probably be more anxious at first. That usually passes, and they find out that they could do it. Tell them that you saw it: “You sent it without me.”

Leave the hard things until the easy ones are boring.` },
      { heading: "If it is your child", body: `Children learn from your face how dangerous something is. You do not have to hide every worry of your own, but let them see what you do with it: “I am a bit nervous about this, and I am going anyway.”

Do not promise that nothing will ever happen. Try, “I think you can manage this, and I will be here afterwards.”

Keep them doing the ordinary things, such as school, parties and sleeping in their own bed, in small steps if needed. Staying at home makes the fear bigger.

If worry keeps your child from school, food, sleep or friends for more than a few weeks, talk to a doctor, or to the school. There is good help for children, and much of it works through the parents.` },
      { heading: "Suggest help without pushing", body: `Most people wait years. What moves them is rarely an argument.

Talk about what you see, not about what they are. “You have not slept properly since October, and I miss you” is easier to hear than “You have a problem.”

Offer something you can do: find three names, make the call while they sit beside you, or wait in the car. If they say no, leave it. “All right. I will ask you again after the holidays.” Then do.` },
      { heading: "Look after yourself too", body: `You cannot be the only thing that keeps somebody calm. It is too much for you, and it makes their world smaller.

Keep your own friends, your own evening and your own sleep. You are allowed to say, “I love you, and I cannot talk about this any more today.”

Notice what you have given up since this began. Take one of those things back this month.

If you are frightened of what will happen when you say no, that is something else. Worry can explain a great many questions. It does not explain controlling who you see, going through your phone against your will, or threats. If that is happening, please talk to someone who can help you to be safe.` },
      { heading: "An example", body: `Every time Goran drove to work, Ines asked him to ring when he got there. Then from the halfway point too. Then she rang if he was four minutes late.

They talked about it on a Sunday, on a walk. Ines chose the first step. He would ring when he arrived, and not from the road. If she rang before that, he would say, “I am driving, and I love you,” and nothing more.

On the first Tuesday she cleaned the whole oven. By the third week she noticed at ten o’clock that she had not looked at the time.

Goran had his own part to learn. He had liked being the one who could calm her. It was odd, at first, not to be needed for it. Later they used the time to have breakfast.

Ines also went to see someone. Goran had not asked her to. She told him in the car.

This is a made-up example.` },
      { heading: "When to get help quickly", body: `If the person you love talks about wanting to die, or about being a burden, ask them directly: “Are you thinking about ending your life?” Asking does not put the idea there. Stay with them, and open Get help now together.

Get medical help if they have new chest pain, faint, or cannot get their breath, even if they have had anxiety for years.` },
    ],
    faq: [
      { q: "Is it cruel not to answer?", a: "Not if they know why, and you stay kind. You are still there. You are only leaving out the part that does not last." },
      { q: "What if they are right to worry this time?", a: "Look at the facts together, once. If there is something to do, do it. If there is not, it is a “what if”." },
      { q: "I have answered for twenty years. Is it too late?", a: "No. Say so openly: “I have always done this, and I would like to try something else with you.”" },
      { q: "What if they get angry?", a: "That can happen in the first weeks. Stay with what you agreed, and do not argue about the worry itself. If you are ever afraid of them, get help for yourself." },
    ],
    references: [
      "Malivoire, B. L. et al. (2024). Partner symptom accommodation in generalized anxiety disorder: a preliminary examination of correlates with symptoms and cognitive behavioural therapy outcome. Behavioural and Cognitive Psychotherapy.",
      "National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).",
      "Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.",
    ],
  },
  {
    id: "living-with-uncertainty",
    category: 'acceptance',
    title: "Living with uncertainty",
    summary: "Why not knowing feels like danger, what we do to get rid of it, and how to get better at leaving a question open.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Living with maybe", to: "/tools?tool=living-with-maybe" },
    sections: [
      { heading: "What it can feel like", body: `You would rather have bad news than no news. You read the whole menu online before you agree to a restaurant. You ask, “Are you sure?” and when they say yes, you look at their face to see if they mean it.

Small things can take up as much room as big ones. Will it rain on Saturday? Did I word that right? What did he mean by “we will see”?

While a question is open, you cannot quite settle to anything else. You tell yourself that you will relax when you know. Then you know, and the next question is already there.` },
      { heading: "Why not knowing feels like danger", body: `Your mind is built to guess what comes next. A gap in the picture makes it uneasy, and that is useful: it makes you look twice before you cross the road.

For some people the alarm goes off at every gap. Not knowing feels the same as something being wrong. Researchers call this intolerance of uncertainty. It is found in many kinds of anxiety, and in OCD.

It often has a history. If you grew up with moods that could change in a second, or if your life once fell apart without a warning, watching for signs made sense. You learned it for a reason. You can also learn that you do not need it everywhere.` },
      { heading: "How we try to be sure", body: `See which of these you know:
- Asking other people, and then asking someone else.
- Checking: the door, the message, the account, the forecast.
- Looking things up until late.
- Planning for everything, with a plan for the plan.
- Putting off a decision until you feel certain.
- Doing it all yourself, because then you know that it is done.
- Saying no to anything new.

Each one works for a moment. That is the trouble. Your mind learns that you got through it because you checked, so next time it wants you to check again. You never find out that you could have managed without.` },
      { heading: "You already live with maybe", body: `You have had breakfast without testing it. You have got into a car. You have loved people without a guarantee.

In all of these you do not know, and you go ahead. You are not careless. You have decided that the small chance of something going wrong is a fair price for having a life.

So the skill is not new to you. You already have it in a hundred places. What you are practising is using it in one more.` },
      { heading: "Practise in small amounts", body: `Being able to leave a question open grows with practice, the way a muscle does. Talking yourself into it does not work nearly so well. In one trial, people with long-lasting anxiety spent twelve weeks doing small experiments with not knowing, and a year later most of what they had gained was still there.

Start with something where the worst result would only be annoying:
- Send a message after reading it once.
- Order something you have never had.
- Let someone else plan the evening, and do not ask about it.
- Leave your phone at home for a short walk.
- Choose a film in one minute.
- Ask a question, and do not ask it again.

Before you start, write down what you think will happen. Afterwards, write down what did, and if it went wrong, how you dealt with it. That second part is the one that matters most.

Do one a day. When it gets boring, take one that is a little harder. Leave out anything where being unsure could really hurt somebody, such as medicine, driving or a child’s safety.` },
      { heading: "What to do when the urge comes", body: `The urge to check or ask feels as if it will grow until you give in. It does not. It rises, stays for a while, and goes down again, even if you do nothing.

- Notice it: “I want to be sure.”
- Say what is open: “I do not know if she is annoyed.”
- Add: “Maybe she is, maybe she is not.”
- Wait ten minutes before you do anything. Do something with your hands.
- Then decide again. If you still check, you waited ten minutes first, and that counts.` },
      { heading: "Deciding without being sure", body: `Many people wait for the moment when a decision feels certain. For most decisions that moment does not exist.

Ask if you could undo it. If you can, decide today. If you cannot, take the time it deserves: ask two people who know something about it, sleep on it, and set a day.

Then go by what you know on that day. If it turns out badly, that does not mean it was a bad decision. You could only use what you had.` },
      { heading: "When life itself is uncertain", body: `Sometimes the not knowing is large and real: an illness, a job that may go, a relationship that hangs in the air, or a country that is not safe.

Then it is not about experiments. It is about solid ground under your feet:
- Make the part of time you look at smaller. What is needed this week?
- Keep two or three things the same every day, such as the morning coffee, the walk, the call.
- Read the news at one fixed time, and not before bed.
- Put your strength into the part that is yours, however small.
- Be with people who can stand not knowing either, without filling the gap with advice.

You do not have to accept it or find a meaning in it. It is enough to get through today decently.` },
      { heading: "An example", body: `Robin had to know everything beforehand. Where they would park. Who else was coming. If there would be something they could eat.

They began with lunch. On Mondays they walked into the first place on the left and took what was written on the board. The first Monday it was liver. Robin ate the potatoes.

After six weeks they had had two bad lunches, three ordinary ones and the best soup of their life. They had also noticed that nobody died from liver.

In the spring a friend said, “Come away for the weekend, I am not telling you where.” Robin asked one question, if they needed boots, and then did not ask another. On the Thursday they typed a message twice and deleted it twice.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Look for help if checking, asking or putting things off takes up hours, or if your life has become small because you only do what is certain. Cognitive behavioural therapy works on exactly this.

If you have to check or repeat things in a fixed way, and it is frightening to leave it out, tell a doctor or therapist. That may be OCD, and it has its own treatment.

If living with this has made you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Is it not sensible to plan?", a: "Yes. Plan once, for the things that are likely. It has gone too far when the plan makes you more anxious, or when you cannot change it." },
      { q: "Do I have to like not knowing?", a: "No. Hardly anyone does. It is enough that you can carry on while it is there." },
      { q: "What if the worst does happen, because I did not check?", a: "Keep the checks that anyone sensible would do, once: the stove, the medicine, the seat belt. What you leave out is the fifth time." },
      { q: "How long does it take?", a: "The first tries are the hardest. Many people notice a difference after a few weeks of doing something small every day." },
    ],
    references: [
      "Dugas, M. J. et al. (2022). Behavioral experiments for intolerance of uncertainty: a randomized clinical trial for adults with generalized anxiety disorder. Behavior Therapy, 53(6), 1147 to 1160.",
      "Carleton, R. N. (2016). Into the unknown: a review and synthesis of contemporary models involving uncertainty. Journal of Anxiety Disorders, 39, 30 to 43.",
      "Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.",
    ],
  },
  {
    id: "thinking-traps",
    category: 'thinking',
    title: "Thinking traps and how to step out of them",
    summary: "The ten shortcuts a worried or low mind takes, how to spot yours, and how to find a fairer thought.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Find your thinking trap", to: "/tools?tool=cognitive-distortions" },
    sections: [
      { heading: "What a thinking trap is", body: `Your mind has to make sense of things quickly, so it takes shortcuts. Mostly that works well. When you are tired, anxious or low, it takes the same few shortcuts again and again, and they all lead to the same place: something is wrong, and it is probably you.

Therapists call these thinking traps. Everybody has them. They do not mean that you are unreasonable. They are only hard to see, because from the inside a trap does not look like a trap. It looks like the truth.

If you know the names, you have a better chance of noticing while you are in one.` },
      { heading: "The ten most common ones", body: `- All or nothing. “If it is not perfect, I have failed.” Everything in between disappears.
- It is always like this. One thing goes wrong, and it becomes “always” or “never”.
- Only the bad counts. Nine people were pleased. You think about the tenth.
- The good does not count. “They were only being polite.”
- I know what they think. “They find me boring.” Nobody has said so.
- It will go wrong. You treat a guess about the future as if it were news.
- Making it huge. From a mistake in an email to losing your home, in four steps.
- I feel it, so it is true. “I feel guilty, so I must have done something.”
- I should. “I should be over this by now.” Says who?
- It is my fault. You take all of the blame for something that had many causes.

You will probably know two or three of them very well. Those are yours. You do not need to learn the others by heart.` },
      { heading: "How to notice that you are in one", body: `You rarely notice the thought first. You notice that something has changed: your stomach drops, your face gets hot, or you suddenly want to leave.

Use that as the signal, and ask, “What just went through my mind?” Write down the exact words, even if they are embarrassing. “I am an idiot” is more useful than “I had negative thoughts”.

Listen for certain words, too. Always, never, everyone, nobody, should, and “I just know” often stand at the entrance to a trap.

Then give it its name: “That is me knowing what they think again.”` },
      { heading: "How to find a fairer thought", body: `You are not looking for a nice thought. You are looking for one that would hold up if someone else checked it.

1. Write the thought down.

2. What supports it? Only things that a camera would have recorded.

3. What does not fit? Look properly. This is the part the trap leaves out.

4. What would you say to a friend who told you this?

5. Write one sentence that has room for both sides. “I made a mistake in front of everyone, and the rest of it went well.”

Read the new sentence aloud. If you do not believe it, it is too cheerful. Make it more modest until you can say, “Yes, that is probably true.”` },
      { heading: "Help for each trap", body: `- All or nothing: What would be good enough here?
- Always like this: Find one time when it was different.
- Only the bad counts: Write down three things that were all right.
- The good does not count: Say “thank you”, and stop there.
- I know what they think: What did they really say? If it matters, ask.
- It will go wrong: What is most likely? And if it did go wrong, what would I do first?
- Making it huge: Will it matter in a year?
- I feel it, so it is true: Wait until tomorrow and look again.
- I should: Say “I would like to”. Is it still true?
- It is my fault: Who or what else had a part in it?` },
      { heading: "When the thought is true", body: `Sometimes you check, and the thought is right. You did hurt someone. The money will not last. They are treating you badly.

Then you do not need a better thought. You need to do something about it, or you need someone beside you. Looking for the mistake in your thinking would only keep you from that.

Be careful with this if someone keeps telling you that you imagine things or are too sensitive. What you see and hear may be exactly what is happening. Talk to somebody outside it.` },
      { heading: "When checking does not help", body: `Checking a thought once or twice is useful. If you go over the evidence for the twentieth time, you have moved into another trap, because now you are going round.

Then let the thought stay as it is. Say, “I am having the thought that I am a failure,” and carry on with what you were doing. You do not have to win against a thought before you can hang out the washing.

This is usually the better way with frightening thoughts that come out of nowhere, too. Arguing makes them more important.` },
      { heading: "An example", body: `Kezia had given a talk at work. In the middle of it, a man in the second row looked at his phone. By the evening she was sure that everyone had been bored and that nobody would ask her again.

She wrote it down: “Everyone thought it was terrible. I am useless at this.” Then she looked for what a camera would have seen. One man, one phone, perhaps ten seconds. Four people had asked questions. Her manager had said, “That was clear.” She had wanted to leave that out, and laughed when she noticed.

The new sentence was: “One person looked at his phone. Most people seemed interested. I talked too fast at the end.”

It did not make her proud. But she could eat dinner. The next time she wrote “SLOWER” on the last page.

This is a made-up example.` },
      { heading: "How to practise", body: `Take one trap, the one you know best, for a week. Do not try to change anything at first. Only count it. Many people are surprised how often it turns up.

In the second week, write down one thought a day and find the fairer sentence. It takes about five minutes. Begin with small things, such as an unfriendly look in a shop, and not with the hardest thing in your life.

After a few weeks it gets faster, and some of it happens in your head. The feeling often changes later than the thought does, so do not be put off if you understand it and still feel bad.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you have been hard on yourself for weeks, if the same thoughts come back whatever you do, or if you have stopped doing things because of them. Looking at thoughts like this is a central part of cognitive behavioural therapy, and it is easier with someone who does not share your traps.

If your thoughts tell you that you are a burden, that there is no hope, or that you should not be here, please do not check them on your own. Open Get help now.` },
    ],
    faq: [
      { q: "Is this the same as positive thinking?", a: "No. A positive thought can be just as wrong as a dark one. This is about seeing all of it." },
      { q: "Why do I still feel bad when I know it is not true?", a: "Feelings are slower than thoughts. Your body needs time, and it needs to see a few times that it turned out differently." },
      { q: "Can I do this with someone else’s thoughts?", a: "Only if they ask you to. “That is just one of your thinking traps” rarely makes anybody feel better." },
      { q: "Do I have to write it down?", a: "At first, yes, if you can. In your head, the trap does the writing. You can also say it into your phone." },
    ],
    references: [
      "Beck, A. T. (1979). Cognitive Therapy and the Emotional Disorders. Penguin.",
      "Burns, D. D. (1980). Feeling Good: The New Mood Therapy. William Morrow.",
      "Hofmann, S. G. et al. (2012). The efficacy of cognitive behavioral therapy: a review of meta-analyses. Cognitive Therapy and Research, 36(5), 427 to 440.",
    ],
  },
  {
    id: "anxiety-body",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "Why anxiety lives in the body",
    summary: "What each feeling in your body is for, what to do while it is there, and which signs need a doctor.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "See your anxiety circle", to: "/tools?tool=anxiety-cycle" },
    sections: [
      { heading: "What it can feel like", body: `Your heart is beating in your throat. Your hands are cold, your stomach has turned to water, and you have yawned four times although you are not tired. You are only standing in a queue.

For many people, anxiety is not a thought at all at first. It is a tight chest, a lump in the throat, a jaw that hurts in the morning, or the feeling that the room is slightly further away than it should be. So they look for an illness, and that is sensible. It is good to have it checked once.` },
      { heading: "Check first if you are not sure", body: `Do not assume that it is anxiety if you have:
- chest pain or pressure that is new or severe, does not ease, or spreads to your arm, back, neck or jaw
- trouble breathing that is new or bad
- fainting, or a sudden weakness, numbness or trouble speaking

Call your local emergency number for any of these.

See a doctor, without rushing, if you lose weight without trying, if your heart often races or misses beats, or if the feelings are new and you cannot explain them. An overactive thyroid, low iron, some medicines and the change of life can all feel very much like anxiety.

If you have been checked and it was anxiety, the rest of this read is for you.` },
      { heading: "What is happening", body: `When your mind sees danger, your body gets ready to run or to fight. It does not wait until you have thought about it. Adrenaline goes into your blood, and within seconds everything changes.

That is a very good system if a car comes towards you. But it also starts for an email, a memory, or a thought about next month. Your body cannot tell the difference between something you see and something you imagine clearly.

It would rather be wrong too often than too late. So a false alarm does not mean that something in you is broken. It means that the alarm is set too finely just now.` },
      { heading: "What each feeling is for", body: `- A racing heart sends blood to your legs and arms.
- Fast breathing brings in more air. If you do not run, it can make you dizzy and make your fingers and lips tingle.
- Tense muscles are ready to move. If it goes on, you get a stiff neck, a sore jaw or a headache.
- A churning stomach, or having to go to the toilet, comes from digestion being put on hold.
- Cold hands come from blood going where it is needed more.
- Sweating cools you before you have even started.
- Feeling far away, or as if things are not real, can happen when your mind turns things down because it is too much. It is unpleasant, and it passes.
- Shaking is strength that has nowhere to go.

None of these is a sign that you are losing control. They are signs that your body is doing what it has practised for thousands of years, at the wrong time.` },
      { heading: "How it goes round in a circle", body: `You notice your heart. You think, “Something is wrong with me.” That thought is frightening, so your heart beats faster. Now there is even more to notice.

Listening closely to your body makes this stronger. If you pay attention to your tongue for half a minute, it will feel odd too.

You can step out of the circle at two places. You can give the feeling another meaning: “This is the alarm, and I know what it is for.” Or you can turn your attention outwards, to something you can see or do.` },
      { heading: "What to do while it is there", body: `You do not have to make it go away. It goes down by itself, even if you do nothing. These can make the time easier:
- Say what it is: “This is my alarm. It is uncomfortable, and it will pass.”
- Put both feet on the floor. Let your shoulders and your jaw go.
- Breathe gently, and let the breath out be a little longer than the breath in. Do not take big, deep breaths, and do not hold your breath. If breathing exercises make you more anxious, leave them out.
- Move. Go up the stairs, walk round the block, shake out your arms. Your body has got ready for it.
- Hold something cold or warm, and describe it to yourself.
- Carry on slowly with what you were doing.

Do not check if it is working. Looking every ten seconds is another way of listening to the alarm.` },
      { heading: "Why it helps to stay", body: `If you leave the shop as soon as your heart beats faster, it gets better at once. Your mind then believes that leaving saved you. Next time it starts at the door.

If you stay and it goes down by itself, your mind learns something else: it was uncomfortable, and nothing happened. It needs to see that more than once.

So go back to the places you have begun to avoid, in small steps, and stay until it gets a little easier. If a great many things are on that list, do it with a therapist.

It is different if the place or the person really is dangerous. Then your body is right, and you should go.` },
      { heading: "What helps over time", body: `- Move your body on most days, in a way that you do not hate. You get used to a fast heartbeat that means nothing bad.
- Look at caffeine. For two weeks, have half as much, and see what changes. Cut down slowly, or you may get a headache.
- Be careful with alcohol. It calms you tonight, and the next day the alarm is set finer.
- Eat regularly. Low blood sugar feels surprisingly like fear.
- Look after your sleep. After a bad night everything sounds louder.
- Loosen your muscles once a day, before they hurt. Tense your shoulders, hold for five seconds, and let go.

These are not cures. They turn the volume down, so that you have more room for everything else.` },
      { heading: "An example", body: `It always got Mateo in the supermarket, by the yoghurts. His heart raced, his hands tingled, and he left the basket where it was. His doctor examined him, did a heart test and said that his heart was healthy.

He still did not quite believe it. But he wrote on his shopping list, under the milk: “Heart racing = legs ready to run. I do not need to run. I need yoghurt.”

The next time, he stayed and read the list of ingredients on a pot, all of it. His heart raced. After a while it raced less. He paid with wet hands.

He went every day that week, at quiet times. On the Friday he was annoyed because there was a long queue, and only on the way home did he notice that he had been nothing but annoyed.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if your body is on alert on most days, if the feelings come in sudden strong waves, or if you stay away from places because of them. Cognitive behavioural therapy works well for this, and medicine helps some people too.

Say how it affects your life, not only what hurts. “I have not been on a train since May” helps them more than “I have a tight chest”.

If you feel so bad that you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Can anxiety damage my heart?", a: "A racing heart from anxiety is not dangerous if your heart is healthy. If you have a heart condition, ask your doctor what is right for you." },
      { q: "Why does it come when I am relaxing?", a: "While you are busy, you do not notice it. When it is quiet, you do. Tension can also take a while to go, even when the hard part is over." },
      { q: "Can it cause pain?", a: "Yes. Muscles that are tense for hours hurt, and a tense stomach does as well. The pain is real. A new pain still needs to be looked at." },
      { q: "How long does it last?", a: "A strong wave usually passes within minutes. Feeling shaky or tired can last for some hours afterwards." },
    ],
    references: [
      "McEwen, B. S. (1998). Protective and damaging effects of stress mediators. New England Journal of Medicine, 338(3), 171 to 179.",
      "Clark, D. M. (1986). A cognitive approach to panic. Behaviour Research and Therapy, 24(4), 461 to 470.",
      "National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).",
    ],
  },
  {
    id: "why-do-i-feel-anxious-for-no-reason",
    category: 'anxiety',
    subtopic: 'Worry',
    title: "Why do I feel anxious for no reason?",
    summary: "The hidden reasons behind anxiety that seems to come from nowhere, and how to find yours.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "See your anxiety circle", to: "/tools?tool=anxiety-cycle" },
    sections: [
      { heading: "What it can feel like", body: `It is an ordinary Tuesday. Nothing has happened. And still there is this feeling in your stomach, as if you had forgotten something important.

You go through your day, looking for the reason. Work is all right. Everyone is well. Not finding anything makes it worse. “If there is no reason, something must be wrong with me.”

People ask what the matter is, and you say, “I do not know.” That is true, and it is a perfectly good answer.` },
      { heading: "It rarely comes from nowhere", body: `Anxiety usually has a cause. Often it is only not in plain sight. It can be something in your body, something you have not let yourself think about, or a great many small things that no longer fit in one day.

It can also be that nothing new has happened, but your alarm has been set finely for a long time and now goes off at very little.

You do not have to find the reason before you can feel better. Looking calmly is useful. Searching in a hurry is another kind of worry.` },
      { heading: "First look at your body", body: `Start here, because this is the easiest to change. Ask yourself:
- How did I sleep in the last three nights?
- When did I last eat something proper?
- How much coffee, tea, cola or energy drink have I had?
- Did I drink alcohol yesterday? Anxiety the next day is very common.
- Have I started, stopped or forgotten a medicine?
- Where am I in my cycle? Am I pregnant, or have I just had a baby? Am I in the years around the menopause?
- Am I getting ill, or have I been ill?
- Have I smoked or taken anything? Cannabis and stopping nicotine can both do this.

If you find something, you have not “only” found something. Your body is a real reason.` },
      { heading: "Then look at what you have put aside", body: `Sometimes the feeling knows something that you have been too busy for. Try finishing these sentences, without thinking for long:
- “Something I have been putting off is …”
- “I do not really want to go to …”
- “I have not told … that …”
- “This time last year …”

The last one is easy to miss. The date of a death, a break-up or an accident can sit in your body before you have looked at the calendar. A smell, a song or a part of town can do the same.

If something comes up, you do not have to deal with it today. Write it down and give it a day.` },
      { heading: "Small things that add up", body: `There may not be one reason. There may be fourteen. A letter that needs an answer, a cough, a noisy neighbour, a child who does not want to go to school, a phone that never stops.

None of them is worth mentioning. Together they are a lot.

Write them all down on one page. Cross out what does not need you. Choose one thing that takes less than ten minutes, and do it now. The page does not get much shorter, but it is no longer in your stomach.` },
      { heading: "Keep a short record for a week", body: `If it happens often, a pattern is easier to see on paper. Each time, write four things:
- When was it, and where?
- What was happening in the hour before?
- What had I eaten, drunk and slept?
- What went through my mind, if anything?

Do not write long texts. Four words are enough.

After a week, read it all at once. It may be Sunday evenings, or days without lunch. It may be after calls with one particular person. If you find nothing, you have something useful to show a doctor.` },
      { heading: "What to do while it is here", body: `- Say, “I am anxious, and I do not know why yet.” That is enough.
- Stop searching for now. Give it a time, for instance this evening at six.
- Eat something and drink water. Go outside for ten minutes.
- Do something ordinary with your hands, such as washing up or sorting a drawer.
- Do not cancel everything. Do the next thing on your list, a little more slowly.
- Tell someone, “I am a bit off today.” You do not have to explain it.` },
      { heading: "An example", body: `Samir woke up with it three days running. He checked his money, his girlfriend’s mood and a mole on his arm.

His sister told him to write it down. On the Thursday he read the page aloud to her over the phone: “Tuesday, seven in the morning, bed. Coffee the evening before, because of the report. Four hours’ sleep.” Wednesday was the same. So was Thursday.

“And what is on Friday?” she asked. There was nothing on Friday. Then he looked. On Friday it would be a year since their father had gone into hospital.

They went to eat at his favourite place, and talked about him, and a bit about football. Samir stopped drinking coffee after three in the afternoon.

The feeling still comes sometimes. He no longer looks at the mole first.

This is a made-up example.` },
      { heading: "When you find no reason at all", body: `Some days there is none to be found. Feelings have weather too.

It can also be that you have been anxious for so long that it has become the background. Then it is less important what set it off today. What helps is treating the anxiety itself, as “When you worry most days” explains.

And sometimes the reason is so familiar that you do not count it. If you live with someone whose mood you have to watch, or if you do not feel safe at home, your alarm is not wrong. Please tell somebody about it.` },
      { heading: "When to look for more support", body: `See a doctor if it is there on most days for several weeks, if it stops you from working, sleeping or seeing people, or if it began after you started a new medicine. Ask if a blood test would make sense. It is easy to check the thyroid and your iron.

If you have chest pain that is new or severe, faint, or cannot get your breath, call your local emergency number.

If you feel that you cannot go on, or think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Why am I anxious when I wake up?", a: "Your body wakes you with a small rise in stress hormones, and you have not eaten for hours. If worries are waiting, they get there first. Get up, have something to eat, and give it half an hour." },
      { q: "Can I have anxiety without worrying thoughts?", a: "Yes. For some people it is nearly all in the body. “Why anxiety lives in the body” explains it." },
      { q: "Is it my gut feeling warning me?", a: "It may be. Ask what it is warning you of. If you can name something you have seen or heard, take it seriously. If you cannot, wait a day and ask again." },
      { q: "Should I find the cause in my childhood?", a: "You do not have to, in order to feel better. If you would like to understand it, a therapist is a good person to do that with." },
    ],
    references: [
      "National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).",
      "Barlow, D. H. (2002). Anxiety and Its Disorders (2nd ed.). Guilford Press.",
      "Craske, M. G. & Stein, M. B. (2016). Anxiety. The Lancet, 388(10063), 3048 to 3059.",
    ],
  },
  {
    id: "sunday-dread-before-work",
    category: 'work-and-money',
    title: "Sunday dread before work",
    summary: "Why Sunday evening feels so heavy, how to get it back, and how to hear what it may be telling you.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"Dreading something\" Moment", to: "/moments/dreading" },
    sections: [
      { heading: "What it can feel like", body: `It is four o’clock. The light changes, and something in you changes with it. You are still on the sofa with the people you like, but a part of you has already gone to work.

You become short with everyone. You look at your email “only for a second”. You go to bed early to be fit, and lie awake. In the end you have been at work since Sunday afternoon, without getting anything done and without being paid.

Some people have it on the last day of a holiday as well, or on the evening before a shift, whatever day that is.` },
      { heading: "Why it comes on Sunday", body: `Your mind likes to prepare. At the weekend there is finally room for it, and so it goes through the week ahead: the full inbox, the meeting, the person who sighs.

It cannot do anything about any of it on a Sunday evening. So it does not become a plan. It becomes a mood.

Two things make it heavier. One is work that you left half finished on Friday, because open tasks keep knocking. The other is the contrast. The further your weekend is from your week, the harder the step back.` },
      { heading: "Find out what you are really dreading", body: `“Work” is too big to do anything about. Get a piece of paper and finish this sentence as precisely as you can: “I do not want to …”

Perhaps it is, “I do not want to open the email from Friday.” Or “sit next to him”. Or “explain why it is late”.

Most people end up with two or three things, not with the whole week. Next to each, write one line: what you will do about it, and when. If there is nothing to do about it, write “will be over by Tuesday at eleven”.

It takes ten minutes. Do it before dinner, and then put the paper in your work bag.` },
      { heading: "Close the week on Friday", body: `The best time to do something about Sunday is Friday. Take the last fifteen minutes:
- Write down what is not finished, and for each thing the next step and the day you will do it. Studies show that an unfinished task keeps bothering us less once there is a clear plan for it.
- Choose what you will start with on Monday. Make it something small that you can finish.
- Lay it out, or leave the page open.
- If something is worrying you, put ten minutes for it in the diary on Monday.
- Say out loud, “That is it for this week.” It sounds silly. Do it anyway.

If you work shifts, do the same at the end of your last one.` },
      { heading: "Give Sunday evening something of its own", body: `If nothing is planned, work moves in.

Put something there that you look forward to a little, and that is the same each week. A film with the same person. Pancakes for dinner. A phone call, a bath, a game of cards.

Get the practical things out of the way early: clothes, bag, lunch, by five o’clock. Then the evening belongs to you.

Do not save all your housework for Sunday, or the day before work is a day of work as well. And go to bed at your usual time. If you go earlier, you only lie awake for longer.` },
      { heading: "Keep work out", body: `Looking at your email on Sunday rarely calms you. You see something you can do nothing about, and take it to bed.

Turn off the notifications on Friday. If your job lets you, take the account off your phone. If you really do have to look, choose one time, for instance eleven in the morning, and answer nothing that can wait.

If your manager writes on Sundays, you could ask, “When you write at the weekend, is Monday soon enough?” Often the answer is yes, and they did not know that it was a question.` },
      { heading: "Make Monday a little easier", body: `- Do not plan a full Monday. Leave the first hour free if you can.
- Start with the small thing you chose on Friday.
- Do the thing you dread before ten, if it is in your hands. Waiting for it is usually worse.
- Arrange something nice for Monday as well: lunch with someone, a class, your favourite dinner.
- On the way there, listen to something that has nothing to do with work.` },
      { heading: "When it is telling you something", body: `A bit of Sunday feeling is ordinary, even in a job you like. Listen more closely if it comes every week, if it starts on Saturday, or if you feel ill.

Ask yourself when it began. Was there a change: a new manager, more work, a colleague who left?

- Is it too much? Write down everything you do in a week, and ask your manager what should come first.
- Is it a person? If someone humiliates, threatens or pesters you, that is not dread. It is a problem at work. Write down what happens, with dates, and talk to someone you trust, to personnel, or to a union.
- Is it the work itself? You do not have to resign tomorrow. But you can begin to look, and for some people that alone makes Sundays lighter.
- Are you worn out? If a weekend is no longer enough to recover, it may be burnout.` },
      { heading: "An example", body: `Every Sunday at five, Ruta started to clean. Her children knew it and went to their rooms.

Her husband asked her what exactly was so bad about Monday. She said, “Everything.” He waited. “The meeting at nine,” she said. “I never know what he will ask me.”

On Friday she began to send her manager three lines: what was done, what was open, and what she would like to talk about on Monday. He started to answer, “Good, then let us talk about the second one.” The meeting had been the same for two years. Now she knew what was coming.

They have pizza on Sundays at six. The bathroom is not as clean as it used to be.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor if you sleep badly most weeks because of work, if you feel sick or panicky in the mornings, if you drink to get through Sunday evening, or if nothing gives you pleasure any more. Some employers also pay for a few confidential talks with a counsellor.

If you think about having an accident so that you would not have to go, take that seriously and tell someone this week. If you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "I like my job. Why do I still have it?", a: "Because you like being free too. Starting is an effort, and your mind prepares for it. It is usually over an hour after you arrive." },
      { q: "Would it be better to work a little on Sunday?", a: "For some people half an hour of planning helps. If it turns into three hours, or if you think about it all day beforehand, leave it out and plan on Friday." },
      { q: "Should I call in sick?", a: "If you are ill, yes, and being ill in your mind counts. If it is the dread, a day off helps on that day and makes the next Monday harder. Talk to a doctor if you are not sure which it is." },
      { q: "My child has this about school.", a: "Ask what exactly is hard, in a calm moment. Pack the bag together in the afternoon and plan something nice for the evening. If there are tears or stomach aches every week, talk to the school." },
    ],
    references: [
      "Sonnentag, S. (2012). Psychological detachment from work during leisure time: the benefits of mentally disengaging from work. Current Directions in Psychological Science, 21(2), 114 to 118.",
      "Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.",
    ],
  },
  {
    id: "how-to-stop-worrying-about-what-people-think",
    category: 'self-esteem',
    title: "How to stop worrying about what people think",
    summary: "Why other people’s opinions weigh so much, how often you are wrong about them, and how to go by your own again.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Test a worry", to: "/tools?tool=test-a-worry" },
    sections: [
      { heading: "What it can feel like", body: `You say something at dinner, and on the way home you take it apart. You change your clothes twice before you go to the shop. You say yes, and while you are saying it you are already tired.

Before you do anything, there is a small audience in your head. They have their arms crossed. It may be your mother, people from school, or a neighbour you hardly know.

It can make you very considerate. It can also mean that you no longer know which restaurant you would choose yourself.` },
      { heading: "Why it matters so much", body: `People have always needed other people. For most of our history, being sent away from the group was dangerous. So it hurts to be rejected, and your mind keeps a look-out for it. You cannot switch that off, and you do not need to.

It gets too loud if being liked once really did decide how your day would go. Perhaps love at home depended on behaving well. Perhaps you were bullied. Perhaps you were the only one of your kind in the room, and people did look.

In some families and places, what others say has real consequences, too. Then being careful is not a mistake in your thinking. You know best what is safe for you.` },
      { heading: "They notice less than you think", body: `In a well-known experiment, students had to walk into a room full of people wearing a T-shirt that embarrassed them. They guessed that about half the others would remember what was on it. It was closer to a quarter.

It is the same with your voice shaking, the stain and the joke that did not work. You were there for all of it. The others saw a second of it, between two thoughts about themselves.

Try it the other way round. What was the most embarrassing thing that somebody else did last week? Most people have to think about it for quite a while.` },
      { heading: "You cannot read minds", body: `When someone is quiet, your mind fills the gap, and nearly always with something about you.

Take one situation and write in two columns. On the left, what you saw and heard: “She said hello and went on quickly.” On the right, what you made of it: “She does not like me.”

Then find three other explanations for the left side. She was late. She had toothache. She was thinking about what you might think of her.

You do not have to decide which one is right. It is enough to see that there are four.

If it matters to you, ask. “You were quiet yesterday. Was something wrong?” is a good sentence. Ask it once.` },
      { heading: "Whose opinion counts?", body: `Not everybody can have a vote in your life. There are too many of them, and they do not agree.

Take a small piece of paper, no bigger than a playing card. Write on it the names of the people whose opinion really matters to you: people who know you, wish you well, and tell you the truth. For most people it is three to five.

If you are worrying about what someone thinks, look if they are on the card. If they are, talk to them. If not, they are allowed to have their opinion, and you are allowed to let them.` },
      { heading: "And if somebody really does not like you?", body: `That will happen. Some people will not like you, and some will misjudge you, even if you do everything right. You do not like everybody either.

Being disliked is uncomfortable. It is not an emergency. You can say, “They may think that,” and make dinner.

If someone criticises you, ask yourself two things. Is there something in it that I can use? And did they want to help me, or to hurt me? You can take the first and leave the second.

If several people who care about you say the same thing, listen. That is not what this read is about.` },
      { heading: "Find your own opinion again", body: `If you have gone by others for a long time, “What do I want?” can be a surprisingly empty question. Start with things that do not matter:
- Choose first, before you ask what the others are having.
- Say “I did not like the film” when everyone else did.
- Before you say yes, say, “I will let you know tomorrow.”
- Ask yourself, “What would I do if nobody ever heard about it?”

Then once a week do something a little bigger, according to your own answer.

It will not feel brave. It will feel wrong, at first, and you may have a bad conscience. That does not mean that you have done something bad. It means that it is new.` },
      { heading: "Test it on purpose", body: `You can think for years about what would happen. An afternoon of trying it out tells you more.

Choose something small that might be a little embarrassing, and that harms nobody: ask in a shop for something they clearly do not sell. Wear the loud jacket. Ask a question in the meeting. Leave a small mistake in a message to a friend.

Write down beforehand, “They will …” Look up, and not at the floor, or you will not see what really happens. Write that down as well.

After five or six of these, most people notice two things. Hardly anyone reacts. And when somebody does, it is survivable.` },
      { heading: "An example", body: `Jamal had wanted to sing in a choir for eleven years. He sang in the car, with the windows closed.

What would they think? “That man cannot sing, and he does not notice.” He wrote it on the back of a parking ticket.

He went on a rainy Wednesday, because he hoped there would be fewer people. In the second song he came in alone, one bar too early, loudly. It was quiet. The woman next to him whispered, “I do that every week.”

On the way home he looked at the parking ticket. Nobody had said that he could not sing. They had asked if he could bring biscuits.

He still sings quietly in new songs. The list of people on his card has got one name longer. She is an alto.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if fear of what people think keeps you from working, studying, eating with others, making a phone call or seeing a doctor. That may be social anxiety, and there is a treatment made for it that works well.

Get help, too, if there is one person whose opinion you are afraid of, because they punish you for the wrong one. That is not about your self-confidence.

If shame or other people’s words have made you think about ending your life, open Get help now.` },
    ],
    faq: [
      { q: "Do I have to stop caring completely?", a: "No, and you would not want to. Caring what the right people think makes you a good friend. It is about the other four hundred." },
      { q: "How do I stop going over it afterwards?", a: "Ask if there is anything to put right. If there is, do it, briefly. If there is not, say “I have already looked at this”, and do something with your hands." },
      { q: "What about people online?", a: "They see one second of you, and they write things they would never say in a kitchen. Block, mute, and do not read on. You do not owe anybody an answer." },
      { q: "Is it selfish to go by what I want?", a: "You can want something and still be kind. Selfish is when only your wishes count. At the moment yours do not seem to count at all." },
    ],
    references: [
      "Gilovich, T., Medvec, V. H. & Savitsky, K. (2000). The spotlight effect in social judgment. Journal of Personality and Social Psychology, 78(2), 211 to 222.",
      "Clark, D. M. & Wells, A. (1995). A cognitive model of social phobia. In R. Heimberg et al. (Eds.), Social Phobia: Diagnosis, Assessment, and Treatment. Guilford Press.",
    ],
  },
];
