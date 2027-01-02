import type { LibraryGuide } from './libraryGuides';

/**
 * The reads on stress, work, rest and burnout, written as one set so that each answers
 * a different question. The ones they replaced are in src/lib/retired.ts. They
 * are complete as they are: no shared paragraphs are added to them.
 */
export const STRESS_READS: LibraryGuide[] = [
  {
    id: "wellbeing-stress-overwhelm",
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: "Stress, and how to bring it down",
    summary: "Why stress builds even when nothing terrible has happened, and the order that works: lighten, come down, then deal with the rest.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I'm overwhelmed\" Moment", to: "/moments/overwhelmed" },
    sections: [
      { heading: "What it can feel like", body: `Nothing is on fire. You are just always slightly late for your own life. You answer a message while stirring a pan and thinking about Thursday. Someone asks a small question and you answer as if they had thrown something at you.

In the shower you remember the thing you forgot. In bed you are tired and wide awake. On your day off you get a headache, or a cold.

Many people do not call this stress, because there is no big reason for it. They say it is just a busy time. If you have been saying that since last spring, this read is for you.` },
      { heading: "What stress is", body: `Stress is what happens when what is being asked of you is more than what you feel you have to meet it with. Both halves count. The same week can be fine when you have slept, have money in the bank and have someone to call, and far too much when you have none of those.

That is why comparing yourself with others does not help. You can see what they are carrying. You cannot see what they are carrying it with.

Some stress is useful. It wakes you up for an exam and gets you to the airport. It becomes a problem when it does not go down again. The body is made for a push and then a rest. It is not made for a push that lasts until spring.` },
      { heading: "How it builds up", body: `One hard day is rarely the cause. What wears people down is a row of ordinary days without a gap between them: the child with the cough, the meeting that moved, the form, the noise from next door, the friend who needs you. Each is small. None of them gets finished with before the next one comes.

Then the things that would have brought you down again are the first to go. You skip the walk because there is no time. You see your friends next month. You sleep less, and everything weighs more the day after.

From the inside it feels as though you have become weaker. Mostly you have become someone with no gaps.` },
      { heading: "The order that works", body: `When people are stressed they usually begin with a way to cope: an app, a bath, an earlier alarm. Those can help, but a bath does not do your accounts. Try it in this order.

1. Lighten. Take something off before you add anything.
2. Come down. Give your body one real gap each day.
3. Deal with what is left, one thing at a time.

Most of us do it backwards. We push through what is left, hope to rest at the end, and never ask whether all of it had to be there.` },
      { heading: "First, lighten", body: `Write down everything that is on you at the moment, the small things too. Then look for one thing in each of these groups:

- Something that can stop. Nobody would notice, or they would notice and live.
- Something that can be done worse. A shorter report, a shop-bought cake, a floor that waits.
- Something that can move to a later date. Move it properly, with a day, and tell whoever is waiting.
- Something that someone else could do. Not perfectly. Just do.

You may find that you look at the list and nothing can go. That is often a sign that you have been deciding alone. Show it to somebody else and ask what they would take off. People are much braver with other people’s lists.` },
      { heading: "Then, come down", body: `A gap is a time when nothing is being asked of you, not even by your telephone. Twenty minutes counts. Ten counts.

What works is different for everyone, but the things with good evidence are plain ones: moving your body, being outside, being with someone you do not have to perform for, doing something that takes all your attention, and sleeping. Scrolling fills the time, but for many people it does not feel like a break afterwards. Notice how you feel when you put the phone down, and let that decide.

Put the gap in the day where it is hardest to lose. After work, before you go in through the door, is a good place. “When I have time” is not.` },
      { heading: "Then, one thing at a time", body: `There are two kinds of stress, and they need different things.

Some of it you can do something about. Pick one of those, decide the first step and when you will take it, and leave the rest alone until then.

Some of it you can’t. Your mother is ill. The result comes in March. Working harder at those only makes you tired. What helps there is company, a little kindness towards yourself, and something in the day that is not about it.

If you are not sure which kind it is, ask: “Is there something I could do about this before Friday?” If the answer is no, it belongs to the second kind for this week.` },
      { heading: "An example", body: `Mirela looked after two children and a small shop, and her father had just come out of hospital. She thought she needed to get better at mornings. She bought a planner.

Her sister-in-law asked to see it. She read it through and said, “Who is the cake for?” There was a cake on Thursday, for a school fair. Mirela laughed, and then she cried, which surprised both of them.

They took off the cake, the ironing and one of three visits a week, which her brother now makes. It did not solve anything big. But on Tuesday there was an hour with nothing in it. She sat in the car outside the shop with the radio on and did not start the engine until the song had ended.

This is a made-up example.` },
      { heading: "What to watch out for", body: `- Waiting for it to calm down. It may not. Make the gap now, while it is still busy.
- Using drink, or something else, to come down. It works for an hour, and then you sleep badly and start the next day lower.
- Adding five good habits at once. That is five more things on the list.
- Being proud of managing. Ask what it costs, and who pays.` },
      { heading: "When to look for more support", body: `Speak to a doctor or therapist if you have felt like this most days for a few weeks, if you are not sleeping, if you need alcohol or anything else to get through, or if your body is giving you signs that are new. Chest pain or trouble breathing should be looked at straight away, even if you think it is stress.

If you cannot go on, or you think about hurting yourself, open Get help now. You do not need to have tried everything first.` },
    ],
    faq: [
      { q: "Is stress an illness?", a: "No. It is a normal response to too much. But if it goes on for a long time it can lead to illness, and it makes anxiety and depression more likely." },
      { q: "Why do I get ill as soon as I stop?", a: "Many people notice this. You may also have been ignoring signs for weeks, and only feel them once it is quiet. Shorter and more frequent breaks tend to be kinder than one long one." },
      { q: "Do breathing exercises help?", a: "They can take the edge off for a while. They do not make the load any smaller, so use them together with taking something off." },
    ],
    references: [
      "World Health Organization (2026). Stress: questions and answers.",
      "World Health Organization (2020). Doing What Matters in Times of Stress.",
      "Lazarus, R. S. & Folkman, S. (1984). Stress, Appraisal, and Coping. Springer.",
      "Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.",
    ],
  },
  {
    id: "too-much-to-do",
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: "When there is too much to do",
    summary: "How to get it out of your head, find what is really urgent, and start, when you don’t know where to begin.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Sort an overwhelming workload", to: "/tools?tool=work-workload-sort" },
    sections: [
      { heading: "What it can feel like", body: `You open the list, you read it, and you close it again. You make tea. You answer the easiest message, then another easy one, and an hour has gone. The big thing has not moved, and now you are behind and annoyed with yourself.

Or you begin five things. Each of them reminds you of another. By the evening everything has been touched and nothing is done.

This is not laziness. Lazy people are not this tired.` },
      { heading: "Why you freeze", body: `Your mind can hold only a few things at once. When twenty of them are asking for a place, there is no room left to do any of them. You spend the energy on holding them.

Stress makes it worse, because it makes it harder to plan and to choose. So just when you most need to decide, deciding becomes difficult. And when everything seems equally important, any place you start feels like the wrong one.

The way out is to do the holding somewhere else, on paper, and to choose by a simple rule instead of by how loud something is.` },
      { heading: "Step one: put it all down", body: `Take a sheet of paper and write everything that is on your mind. Work, home, the birthday present, the sound the car makes. Do not sort it. Do not stop at the first page. Most people find that it slows down after about ten minutes, and that there are fewer things than it felt like.

You have not done anything yet, and you may feel a bit better already. In experiments, unfinished tasks stopped interrupting people once they had written down a clear plan for them. The mind seems to let go when it believes that something is being looked after.` },
      { heading: "Step two: what is really urgent?", body: `Beside each thing, answer one question: what happens if this is not done by tomorrow night?

- Something real, such as a fine, a missed deadline, someone without their medicine: mark it with a star.
- Somebody would be a bit annoyed: no star.
- Nothing: no star.

People are drawn to things that look urgent, even when something else matters more and would give them more. In experiments, many people chose the hurried task even when the other one clearly paid better. A ringing phone wins against a letter from the bank every time. So do not trust the feeling of hurry. Trust the answer to the question.

If you have more than three stars, ask the question again. If you still have more than three, you need help with them, not a better method.` },
      { heading: "Step three: choose one", body: `Take one star. If there are no stars, take the thing that would give you the most relief to have behind you.

Now make it so small that you can see yourself doing it. “Do the tax” is not a task, it is a whole project with a frightening name. “Find last year’s letter” is a task. A good first step has a verb in it, takes less than fifteen minutes, and can be done with what you have in front of you.

Then say when and where: “After lunch, at the kitchen table, I will find the letter.” People who decide the when and the where are a good deal more likely to do it than people who only mean to.` },
      { heading: "When you still can’t start", body: `- Set a timer for ten minutes and promise yourself that you may stop when it rings. Often you will go on. If you do stop, you have done ten minutes.
- Do it badly on purpose. Write the awful first version. It is much easier to mend something than to begin.
- Have someone in the room, or on a call, doing their own work. It is odd how well this helps.
- Ask what you are really avoiding. Sometimes it is not the task but the feeling in it, such as being afraid of what the letter says. Then the first step is to open it with somebody there.` },
      { heading: "When other people’s hurry becomes yours", body: `Much of what fills a day is somebody else’s urgency. You are allowed to ask about it.

- “When do you need it by?” Often the answer is next week.
- “I can do this or that today. Which matters more to you?” Let the person who is asking choose.
- “I can’t this week. I could look at it on Tuesday.”

Looking at messages at a few set times instead of all day helps too. Being interrupted does not always make people slower, but in one study it left them more stressed and more pressed for time.` },
      { heading: "An example", body: `Kwabena had a report to finish, a leaking tap, a cousin’s wedding in another city and forty-one unread messages. He had been “about to start” since Monday.

On Wednesday he wrote it all down on the back of an envelope, and then on a second envelope. He asked what would happen by tomorrow night. Only the tap got a star, because of the neighbour below.

He rang a plumber, which took four minutes. Then he wrote the first paragraph of the report so badly that he laughed at it. The next morning he mended it, and wrote the second.

The wedding was still in another city. But it was on the envelope, and not in the shower with him.

This is a made-up example.` },
      { heading: "When the list will never fit", body: `Sometimes you do all of this properly, and the honest answer is that there is more on the paper than one person can do. Then it is not a question of planning. No method makes thirty hours fit into twelve.

What helps then is a conversation. Take the paper with you, to your manager, your partner or your family, and say: “This is what is on me. I can do these four well. What should happen with the others?” It is much easier to talk about a list than about feeling overwhelmed.` },
      { heading: "When to look for more support", body: `If you have been unable to start things for weeks, have stopped opening letters, or can’t decide even small things, speak to a doctor or therapist. It can be a sign of depression, anxiety or burnout. If you have had trouble with starting and finishing since you were a child, it may be worth asking about ADHD.

If the letters you don’t open are about money, a free debt adviser will open them with you. They have seen worse.` },
    ],
    faq: [
      { q: "Should I do the hardest thing first?", a: "Only if you do your best work at that time. If the hard thing stops you from starting at all, begin with something small that is real, and go to the hard one while you are moving." },
      { q: "Is it better to use an app or paper?", a: "Whichever you will look at tomorrow. Paper is good for the first emptying, because it has no messages in it." },
      { q: "What if I finish one thing and feel nothing?", a: "That is common when you are worn out. Cross it out anyway. It is one less thing to hold." },
    ],
    references: [
      "Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.",
      "Zhu, M., Yang, Y. & Hsee, C. K. (2018). The mere urgency effect. Journal of Consumer Research, 45(3), 673 to 690.",
      "Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69 to 119.",
      "Arnsten, A. F. T. (2009). Stress signalling pathways that impair prefrontal cortex structure and function. Nature Reviews Neuroscience, 10(6), 410 to 422.",
      "Mark, G., Gudith, D. & Klocke, U. (2008). The cost of interrupted work: more speed and stress. Proceedings of the SIGCHI Conference on Human Factors in Computing Systems, 107 to 110.",
    ],
  },
  {
    id: "decision-fatigue",
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: "When every decision feels heavy",
    summary: "Why “What’s for dinner?” can be the question that breaks you, and how to have fewer things to decide.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Solve one problem", to: "/tools?tool=solve-one-problem" },
    sections: [
      { heading: "What it can feel like", body: `You have been making decisions since half past six. Who goes where, which email first, whether to say something about it or let it go. At seven in the evening someone you love asks, “What shall we eat?” and you could cry.

Or you stand in the shop with a jar in each hand, reading the labels for the third time. Or you have had eleven tabs open for two weeks, all of them washing machines.

It looks silly from outside, and that makes it worse. It is not silly. You have run out of something, and it is not intelligence.` },
      { heading: "Why it gets so heavy", body: `A decision is more than the moment of choosing. You have to keep the possibilities in mind, guess how each will turn out, and live with not knowing. Doing that while tired, hungry, worried or interrupted is hard work.

You may have read that willpower is like a muscle that runs out during the day. When many laboratories tested that idea together, they found almost no effect. So you do not have a tank that is empty by the evening. What we can say is simpler: choosing is harder when you have slept badly, when you are under stress, and when the last ten hours have not had a break in them.

There is good news in that. If it is not a tank, you do not have to wait for the morning to refill it. Food, a pause or someone else’s help can change it the same evening.` },
      { heading: "The decisions nobody sees", body: `In many homes one person carries the thinking. They notice that the shoes are too small, know when the dentist closes, and remember that one guest does not eat eggs. They may share the work evenly with someone and still do nearly all of the noticing and deciding. Research on couples has found that this hidden part often falls on women.

If that is you, “just tell me what to do” does not help, because telling is the job. What helps is giving away a whole area, with the noticing included: “Could you have everything to do with school shoes and clothes? I don’t want to think about it again.” And then not checking.` },
      { heading: "Have fewer things to decide", body: `Every decision that you make once and then keep is one less tomorrow.

- Make some things always the same. Porridge in the week. Pasta on Mondays. The same three outfits for work.
- Make rules, so you do not have to argue with yourself. “I don’t lend money to people at work.” “I don’t answer after eight.”
- Let something else choose. The first one on the list that is under this price. Whoever’s turn it is.
- Keep a short list of meals that everyone will eat, on the fridge. When you are tired you are only reading, not thinking.

It can feel a little dull. Dull is restful.` },
      { heading: "Good enough is a real choice", body: `Some people look for the best one. Others decide what it has to be able to do and take the first that can. In studies, the people who always look for the best tend to be less happy with what they get, and to regret more, even when they have chosen well. They go on comparing after they have paid.

So decide first what is enough: “It has to fit in the corner, cost less than this, and get good marks for reliability.” When you find one that does, buy it, and close the tabs. Do not read the reviews afterwards.` },
      { heading: "How big is it really?", body: `Before you give a decision an evening, ask two questions.

Can I change it later? If you can, decide quickly. You will learn more from a week of trying it than from a week of thinking about it.

Will it matter in a year? If not, give it five minutes, or toss a coin. Coins are useful in another way too. If it lands and you feel a small disappointment, you know what you wanted.

Keep your slow thinking for the few that are both large and hard to undo.` },
      { heading: "When it is a big one", body: `- Do not decide late at night, or on the worst day of the week.
- Give it an end. “I will decide by the 20th.” Without a date, a decision can live with you for years.
- Write down what you would say to a friend who was in exactly this place.
- Imagine that you have already chosen one. Live as if it were true for a day, and notice whether your shoulders go up or down. Then do the same with the other.
- Ask one or two people who know you, not nine. After that you are collecting opinions so that you will not have to choose.

There may not be a right answer. There may be two reasonable lives, and you get to have one of them. Being a little sad about the other does not mean that you chose badly.` },
      { heading: "When you keep asking “What if it’s wrong?”", body: `Sometimes it is not the number of decisions that is the trouble but the fear of making a mistake. Then you look for more and more information, ask for reassurance, or put it off until someone else decides or the chance has gone.

It helps to practise on small things. Order the first dish that looks nice. Send the email after reading it once. Notice what happens. You are not trying to choose better. You are finding out that you can stand not being sure. The reads on worry say more about this.` },
      { heading: "An example", body: `Anneke managed a ward of twenty-eight beds and never hesitated. At home she could not pick a lampshade. Her husband thought that she did not care about the flat, and she began to think so too.

One evening he asked which film she would like, and she said, much too loudly, “I can’t decide one more thing.”

They made a few rules. He chose on weekdays, anything at all, and she was not allowed an opinion. Meals went round in a list of ten. On Saturdays, after a walk, they decided one thing for the flat together.

The lampshade took four Saturdays. She does not love it. She has stopped looking at it, which is what a lampshade is for.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you can’t decide even very small things on most days, and you also feel low, empty or tired all the time, tell a doctor. Trouble with deciding is one of the common signs of depression, and it can get better with treatment. If fear of getting it wrong is running your life, a therapist can help with exactly that.

If you can, leave big and final decisions until you have had help. They are rarely as urgent as they feel when you are worn out.` },
    ],
    faq: [
      { q: "Should I make important decisions in the morning?", a: "If mornings are when you feel clearest, yes. But having slept and eaten matters more than what the clock says." },
      { q: "I decide and then I change my mind again. What can I do?", a: "Write down what you chose and your reasons. Agree with yourself not to open it again unless something new has happened. Feeling doubtful is not something new." },
    ],
    references: [
      "Hagger, M. S. et al. (2016). A multilab preregistered replication of the ego-depletion effect. Perspectives on Psychological Science, 11(4), 546 to 573.",
      "Schwartz, B. et al. (2002). Maximizing versus satisficing: happiness is a matter of choice. Journal of Personality and Social Psychology, 83(5), 1178 to 1197.",
      "Daminger, A. (2019). The cognitive dimension of household labor. American Sociological Review, 84(4), 609 to 633.",
      "Arnsten, A. F. T. (2009). Stress signalling pathways that impair prefrontal cortex structure and function. Nature Reviews Neuroscience, 10(6), 410 to 422.",
    ],
  },
  {
    id: "work-stress",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "When work is too much",
    summary: "How to find out what exactly is too much, and how to talk about it at work so that something changes.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Plan a hard conversation at work", to: "/tools?tool=work-conversation" },
    sections: [
      { heading: "What it can feel like", body: `You eat lunch with one hand. You say “sorry, just a second” to your children so often that they have begun to say it to each other. You used to be good at this job, and now you read an email three times and still miss the question in it.

Perhaps you have started to count: days until the holiday, years until the house is paid for. Perhaps you sit in the toilet at work for five minutes, because there is a lock on the door.

It is easy to conclude that you can’t cope. Before you do, look at what you are being asked to cope with.` },
      { heading: "It is not only how much", body: `People can work very hard and be well. What makes work harmful is usually a mix of a few things. Read this list and notice where you stop.

- Too much to do, or too little time for it
- Little say in how or when you do it
- Not enough support from your manager or colleagues
- Conflict, or being treated badly
- Not being clear about what your job is
- Changes that come without warning or reason

High demands together with very little say is a particularly bad pair. In studies that followed large groups of people for years, those in such jobs had somewhat more heart disease.

Most of these are about how the work is organised. So is most of what helps.` },
      { heading: "Find the thing itself", body: `“Work is too much” is true, but nobody can do anything with it. For one week, write down a few words each time your stomach tightens: what happened, and when. It takes a minute a day.

At the end of the week you will probably see a pattern. It is not everything. It is the Tuesday meeting, or never knowing what the next day looks like, or one customer, or the two hours of admin that nobody counted when they gave you the job.

Now you have something that can be talked about.` },
      { heading: "What you can change yourself", body: `- Choose the two things that must be done today before you open your messages.
- Protect one hour. Put it in the calendar with a name that sounds like work, because it is.
- Ask “What should I leave, to make room for this?” each time something new comes. Ask it kindly, every time.
- Take your breaks. They are part of the work, and the afternoon is usually better for it.
- Have a fixed end to the day on at least two days a week. Tell someone, so that it is harder to let it slip.

These are worth doing. But be honest with yourself about what they can do. If you need all of them, every day, merely to survive, the job is too big for one person.` },
      { heading: "Talking to your manager", body: `Many people wait until they are crying in the office, or have another job. Go sooner. Ask for half an hour and say what it is about, so that neither of you is surprised.

Then say four things:

1. What is happening: “I have had three projects with the same deadline since September.”
2. What it does: “I am making mistakes, and I am working most evenings.”
3. What you need: “I need one of them to move or to go to someone else.”
4. When you will look at it again: “Can we see how it is in two weeks?”

Bring a list of what you are working on, with roughly how long each thing takes. It is hard to argue with a list. If you get a vague answer, such as “we’ll see what we can do”, ask gently: “What could we decide today?” Afterwards send a short email with what you agreed.

You decide how much to say about your health. “This is affecting my health” is enough. You do not have to say the name of anything.` },
      { heading: "If it does not help", body: `Write down what you asked for, when, and what was answered. Then go to someone else: your manager’s manager, HR, occupational health, a safety representative or a union. In many countries an employer has a duty to deal with risks to health at work, and stress is one of them. What exactly applies to you depends on where you live, so ask somebody who knows.

If you are being bullied, threatened or discriminated against, that is not stress. That is something that is being done to you, and it needs more than good routines.` },
      { heading: "When work and home both pull", body: `Sometimes neither of them is too much on its own. It is the sum. You are needed in a meeting at four and at a school gate at four, and whichever you choose you are letting someone down.

Here it helps to look at both lists as one. Most weeks have three or four points where they crash into each other. Solve those, rather than the whole week: someone else collects on Tuesdays, the Thursday call is at ten. And say aloud at home what is happening. “It is hard until the 15th, and then it gets easier” is easier to live with than a silent person with a laptop.` },
      { heading: "An example", body: `Farid drove for a delivery company and had been promoted to planning the routes. Everyone congratulated him. He had not slept properly since.

He wrote down his bad moments for a week and expected a long list. It was nearly the same line every day: “17.30, changes for tomorrow.” Every evening, when he was about to leave, sales sent changes, and he did the whole plan again at home.

He took the page to his boss. “I don’t mind the work. I can’t do it twice.” They agreed on a limit: changes after three o’clock went out the day after. Sales complained for a fortnight.

He still has days that are too long. But it was one line, and he had been about to hand in his notice because of it.

This is a made-up example.` },
      { heading: "Should I stay?", body: `When you are worn out, leaving can look like the only answer, or like something you could never do. Both can be the tiredness talking. If it is possible, try first to change one thing, or take some time off, and see whether the job looks different when you have slept.

If you have asked clearly and nothing has changed, and you are getting worse, it is not weak to go. It can still be wise to look for the next thing before you leave, so that money does not become the next stress.` },
      { heading: "When to look for more support", body: `See a doctor if you dread going in on most days, if you are not sleeping, if you cry easily or feel nothing, or if you drink to come down in the evening. Time off is a treatment, and you do not have to have collapsed to be given it. A therapist can help you with the conversations, and with the part of you that says yes before you have thought.

If you think about ending your life, no job matters in comparison. Open Get help now and talk to someone today.` },
    ],
    faq: [
      { q: "Could I lose my job if I say that I am stressed?", a: "It depends on where you live and on your contract. Talk about the work first: what is too much and what would solve it. If you are unsure of your rights, ask a union or an advice service before the meeting." },
      { q: "Everyone else here manages. Why don’t I?", a: "You do not know that they do. Many people are surprised, when one of them finally says it, by how many were only waiting for somebody to begin." },
      { q: "Does stress management training work?", a: "It can help individuals to feel better, at least for a while. It works best when what causes the stress is changed too." },
    ],
    references: [
      "World Health Organization (2022). Guidelines on mental health at work.",
      "National Institute for Health and Care Excellence (2022). Mental wellbeing at work (NG212).",
      "Health and Safety Executive (2019). Tackling work-related stress using the Management Standards approach.",
      "Karasek, R. A. (1979). Job demands, job decision latitude, and mental strain. Administrative Science Quarterly, 24(2), 285 to 308.",
      "Kivimäki, M. et al. (2012). Job strain as a risk factor for coronary heart disease: a collaborative meta-analysis of individual participant data. The Lancet, 380(9852), 1491 to 1497.",
      "Richardson, K. M. & Rothstein, H. R. (2008). Effects of occupational stress management intervention programs: a meta-analysis. Journal of Occupational Health Psychology, 13(1), 69 to 93.",
    ],
  },
  {
    id: "switching-off-after-work",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "Switching off after work",
    summary: "Why your body comes home before your head does, and how to end a day so that it stays ended.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I can't switch off from work\" Moment", to: "/moments/switch-off-work" },
    sections: [
      { heading: "What it can feel like", body: `You are at the table. Someone is telling you about their day, and you are nodding, and you are still in the meeting. You think of the answer you should have given. You look at your phone, only to see if anything has come, and now something has.

Or you have no phone in your hand, but your jaw is tight and you are short with everybody. At ten you finally relax. At eleven you don’t want to go to bed, because these are the only hours that have been yours.` },
      { heading: "Why it is hard to stop", body: `Two things keep a day going after it has ended.

The first is whatever was left unfinished. Open tasks have a way of calling. In one study, people who left work on a Friday with more things undone slept worse that weekend, and part of the reason was that they kept going over them.

The second is that for many of us there is no longer an edge. Work used to have a door, a walk and a bus. Now it is in your pocket, and sometimes on the kitchen table, next to the salt.

Being able to let go of work in your mind, not only in your body, is one of the clearest signs of recovering well. People who manage it in the evening tend to sleep better and to be less worn out. The unfair part is that it is hardest on exactly the days when you need it most. So it cannot be left to chance. It needs a small ceremony.` },
      { heading: "End the day on purpose", body: `Take the last ten minutes of work, before you are too tired to do it.

1. Write down what is not finished. All of it, with half a line each.
2. Beside the most important one, write the first thing you will do with it tomorrow. Make it so clear that someone else could do it: “Ring Lena about page four.”
3. Put the paper, or close the program, where you will meet it in the morning.
4. Say something that means the end. “That’s it for today” will do. It sounds foolish, and people who do it tend to keep doing it.

It works because you are not telling your mind to forget. You are showing it that somebody is taking care of things.` },
      { heading: "Make an edge", body: `Your body needs a sign that one thing has ended and another has begun. Choose one and do it every working day:

- Walk round the block before you go in, also if you have worked at home.
- Change your clothes. Shoes count.
- Wash your hands and face slowly, as if the day were on them.
- Sit in the car for the length of one song.
- Put the computer in a cupboard and shut it.

Try to have the edge before you meet the people you live with. Ten minutes in which you are late for them is better than an evening in which you are not really there.` },
      { heading: "What to do with the evening", body: `What restores people most is not always the sofa. Studies of recovery point to four things: letting go of work, relaxing, learning or mastering something, and deciding for yourself what to do. That is why an hour of choir, football or mending a bicycle can leave you with more energy than three hours of television, although you were too tired to go.

You do not need to do it every night. Two evenings a week with something in them that needs your hands or your whole attention is plenty. And some evenings the sofa is exactly right. Choose it, then, instead of ending up there.` },
      { heading: "The phone", body: `Most work messages in the evening are not urgent. But each of them opens the door, and you can read in ten seconds something that takes two hours to put down.

- Take work mail off your phone, or at least off the first screen and with no sounds.
- If you can’t, look once, at a time you have chosen, and not in the last hour before bed.
- If people expect an answer at night, ask about it. “Is it all right if I answer the next morning? Ring me if it can’t wait.” You will usually find out that hardly anything can’t wait.
- If you are the one who writes at night, set it to be sent in the morning.` },
      { heading: "When work comes back at bedtime", body: `Keep paper beside the bed. When a thought about work arrives, write down three words and tell it “tomorrow”. Do not solve it. You are not at your best at midnight, and you will only have to solve it again.

If you are thinking in circles, leave the bed for a little while and do something quiet in a low light. Your bed should not become the place where you have meetings. The reads on sleep say more.` },
      { heading: "If your work follows you for good reason", body: `Some jobs can’t be left at the door. You have seen something terrible, or somebody’s life depended on you, or you are on call. A notebook is not enough for that.

What helps is having somewhere to put it: a colleague who was there, regular supervision, or a few honest minutes before you go home. Tell the people at home something short too, such as “It was a hard shift. I don’t want to talk about it, but I would like to sit with you.” If pictures from work come back against your will, or you dream about them, speak to a doctor or therapist.` },
      { heading: "An example", body: `Sunniva taught thirteen-year-olds and worked at home from four until the children were asleep, and then from nine. She was not working much. She was never not working.

She chose half past five. At twenty past she wrote down what was left and the first thing for the morning. She put the bag in the boot of the car, and locked the car, which she knew was ridiculous. Then she cycled to the lake and back, in bad weather too.

In the first week she went out twice and fetched the bag. In the second week, once. After a month her son said at dinner, “You’re listening,” as if it were something that he had seen on the news.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you have not been able to let go of work for several weeks, also on days off, or if you need a drink to do it, talk to someone. The cause may be the amount of work rather than your evenings, and no edge in the world can hold that back. The read “When work is too much” is the next step.

See a doctor if you hardly sleep, or if you have begun to feel empty or hopeless.` },
    ],
    faq: [
      { q: "Is it bad to think about work in my free time?", a: "Not always. Thinking with pleasure about something you want to try does not seem to do harm. It is the going over what went wrong that wears you out." },
      { q: "I work shifts. How do I do this?", a: "In the same way, at whatever hour your day ends. The edge matters more when the clock does not help you." },
    ],
    references: [
      "Syrek, C. J. et al. (2017). Zeigarnik’s sleepless nights: how unfinished tasks at the end of the week impair employee sleep on the weekend. Journal of Occupational Health Psychology, 22(2), 225 to 238.",
      "Wendsche, J. & Lohmann-Haislah, A. (2017). A meta-analysis on antecedents and outcomes of detachment from work. Frontiers in Psychology, 7, 2072.",
      "Sonnentag, S. (2018). The recovery paradox: portraying the complex interplay between job stressors, lack of recovery, and poor well-being. Research in Organizational Behavior, 38, 169 to 185.",
      "Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.",
      "Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.",
    ],
  },
  {
    id: "sunday-dread-before-work",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "Sunday dread",
    summary: "The sinking feeling before the week begins: what it is made of, how to get your Sunday back, and when it is telling you something.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I can't switch off from work\" Moment", to: "/moments/switch-off-work" },
    sections: [
      { heading: "What it can feel like", body: `It comes at about four. The light changes, somebody mentions school bags, and something heavy sits down on your chest. Nothing has happened. It is still the weekend, strictly speaking.

You get quiet, or you get irritable. You open the work mail “just to be prepared” and close it with a worse stomach. You stay up too late, because going to bed brings Monday closer, and then Monday gets someone who has slept five hours.

Some people feel it from Saturday night. They have one day off a week, and they spend half of it waiting for it to end.` },
      { heading: "Why Sundays", body: `Dread is the body getting ready for something before it is there. During the week there is no time for it, because you are in the middle of things. On Sunday there is time, and all of Monday arrives at once in one big shapeless lump: everything that could happen, without any of the small ordinary moments that make a real Monday bearable.

It is also a contrast. The freer the weekend, the steeper the step down. If Friday ended in chaos, with things left half done, they will have been calling to you since.

Most people who feel this find that Monday at eleven is better than Sunday at six. If that is true for you, it is worth knowing. What you are suffering from on Sunday is a prediction.` },
      { heading: "Ask what it is about", body: `“Work” is too big to do anything about. Try to finish this sentence, in writing: “On Monday I don’t want to…”

- “…open the inbox.” That is about not knowing what is in there.
- “…see him.” That is about a person.
- “…explain why it isn’t finished.” That is about one conversation.
- “…have to be that version of me for five days.” That is about something larger.
- “…get up at six.” That may simply be about sleep.

Each of these wants something different. When people write it down, it is often one thing, and not the whole week.` },
      { heading: "Begin on Friday", body: `The best cure for a Sunday evening takes place on Friday afternoon. Keep the last fifteen minutes.

- Write down what is left.
- Decide the first thing you will do on Monday, and make it a small and pleasant one, or at least a clear one.
- Put whatever you need for it on top.
- If there is something that you are dreading to open, open it now and write one line about what it needs. You will not have to imagine it for two days.

If you can, do not put the week’s worst meeting at nine on Monday. Many people do it to have it over with. What they get is a weekend with a meeting in it.` },
      { heading: "Take Sunday back", body: `- Do the preparing at a fixed time, and early. Bags, clothes, food and a look at the calendar, for half an hour before lunch. Then it is done, and the rest of the day has nothing to do with Monday.
- Put something into Sunday evening that you look forward to, and that does not ask much: soup and a series with a friend, a bath, a phone call with your sister. An empty evening is where dread likes to sit.
- Be somewhere else at four o’clock. Outside is good. With people is good.
- Go to bed at about your usual time, even if you are not sleepy, and get up at the usual time on Monday. Lying in very late on both days makes Sunday night harder.
- Leave the work mail alone. If you know that you can’t, look once, at a set time, and write down what you will do about it. Then close it.` },
      { heading: "When you feel it coming", body: `Say what it is. “This is Sunday. It does this.” You do not have to get rid of it, and you do not have to believe it.

Then do something with your hands: peel something, mend something, go out with the bin and walk once round the building. Dread is mostly pictures, and pictures get weaker when your eyes and hands are busy with something real.

If your mind insists on going through Monday, let it, but all the way. Go past the worst moment to the one after it, when you are getting coffee, and then to five o’clock, when you are going home. We usually stop the film in the middle.` },
      { heading: "Make Monday a bit better", body: `Put one good thing into every Monday, and keep it. Lunch with the colleague you like. The good coffee. Leaving on time. It should not be a reward for having managed. It should happen in any case.

If Monday morning is always a shock, see if it can begin more gently: half an hour with the door closed before the first conversation, or a walk for the last part of the way.` },
      { heading: "When it is telling you something", body: `Almost everyone would rather have another day off. That is not a message. But dread is worth listening to if it is there every week, if it begins earlier and earlier, if it does not ease when you are actually at work, or if you feel sick or cry before you go.

Keep a simple note for four weeks. On Sunday write what you dread. On Monday evening write how it really was. Then look at the two.

If Mondays are mostly better than Sundays, you have a problem with Sundays, and this read is enough. If Mondays are as bad as you feared, you have a problem with work. “When work is too much” and “A difficult manager” are about that.` },
      { heading: "An example", body: `Lorenzo worked in a bank and loved Saturdays. From three o’clock on Sunday he was, as his boyfriend said, “already at the office”.

He finished the sentence. He had expected to write something about his career. He wrote: “On Monday I don’t want to ring the people who are behind with their loans.” He had put all of those calls on Monday morning, years ago, to get them out of the way.

He moved them to Tuesday at ten. On Mondays he now begins by answering the nice letters. Sunday at three is still a little grey, but he cooks with the radio on, and last week he forgot to notice it.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if the dread is spreading into the rest of the week, if you have panic attacks before work, if you can’t sleep on most nights, or if weekends no longer feel good at all. That can be anxiety, depression or burnout, and it can be treated.

If you find yourself wishing for an accident or an illness so that you would not have to go, take it seriously. Many people think it, few say it, and it is a sign that something has to change now. If you think about hurting yourself, open Get help now.` },
    ],
    faq: [
      { q: "Is it normal to feel like this every Sunday?", a: "It is very common. Common does not mean that you have to put up with it, and a strong feeling every single week is worth looking into." },
      { q: "Would it help to work a little on Sunday, to get ahead?", a: "For one evening it may calm you. But it teaches you that Sunday is a working day, and then the dread moves to Saturday. If you must, give it one fixed hour in the morning." },
      { q: "I feel it at the end of holidays too. What helps?", a: "Come home a day before you start, if you can. Keep the first day back free of meetings. And book something small to look forward to in the second week." },
    ],
    references: [
      "Syrek, C. J. et al. (2017). Zeigarnik’s sleepless nights: how unfinished tasks at the end of the week impair employee sleep on the weekend. Journal of Occupational Health Psychology, 22(2), 225 to 238.",
      "Sonnentag, S. & Fritz, C. (2015). Recovery from job stress: the stressor-detachment model as an integrative framework. Journal of Organizational Behavior, 36(S1), S72 to S103.",
      "Wendsche, J. & Lohmann-Haislah, A. (2017). A meta-analysis on antecedents and outcomes of detachment from work. Frontiers in Psychology, 7, 2072.",
    ],
  },
  {
    id: "wellbeing-work-purpose-workplace-anxiety-and-difficult-managers",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "A difficult manager",
    summary: "How to tell a hard boss from a harmful one, what to say, what to write down, and how to keep them out of your head.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open A difficult person at work", to: "/tools?tool=work-difficult-colleague" },
    sections: [
      { heading: "What it can feel like", body: `You know their footsteps. You see their name on your phone and your heart is already going. You read “Can we talk?” and spend two hours going through everything you may have done.

You have started to check your work four times, and still you make mistakes you never used to make. At home you retell what they said, and your partner says, “You told me.” You used to be good at this. You are beginning to wonder if you were.

Few things affect a working day as much as the person you report to. It is not a small thing to be bothered by, and you are not being oversensitive.` },
      { heading: "What kind of difficult?", body: `It helps to know what you are dealing with, because it changes what will work.

- Unclear. They change their mind, forget what they said, or want “something better” without saying what.
- Too close. They check everything and can’t let go.
- Not there. They do not answer, decide or support you.
- Hot-headed. They snap, and have forgotten it by lunch. You have not.
- Harmful. They humiliate you in front of others, threaten you, shut you out, lie about you, or treat you worse because of who you are. Over and over.

The first four can often be improved, at least a bit. Many such managers are badly trained, or frightened of someone above them. That explains it. It does not mean that you have to carry it.

The last one is something else. Research on that kind of leadership links it to more distress and exhaustion in the people under it. It is not a matter of finding the right tone. There is a section on it below.` },
      { heading: "If they are unclear, or too close", body: `Get there before them. People who check a lot are often anxious about what they don’t know.

- Send three lines every Monday: “This week I am doing A and B. C waits until Thursday. Tell me if you would like it otherwise.”
- Repeat back what was said: “So you want the short version by Wednesday, and the figures can wait. Is that right?”
- Ask for a picture of finished: “Is there an earlier one that you liked?”
- When you get criticism that you can’t use, ask for one example. “What would you have wanted it to say here?”

Put it in writing afterwards, in a friendly way: “Just so that I have understood you correctly…” This helps both of you. And if they say on Friday that they never asked for it, you have the email.` },
      { heading: "If they snap", body: `In the moment, you do not need a clever answer. You need to get through it without making it worse. Put both feet on the floor. Speak a little more slowly than they do. Then use something short:

- “I want to solve this. I’d like to come back to it in an hour.”
- “I hear that you’re not happy with it. Which part should I begin with?”
- “I can take the criticism. I find it hard to take it in front of everyone.”

That last one is best said afterwards and in private, when you have both eaten. Say what happened, what it does, and what you would like instead: “Yesterday you called it useless in the meeting. I stop thinking when that happens. Could you tell me that kind of thing on my own?”

Some people will surprise you. Many have never been told.` },
      { heading: "If they are harmful", body: `Do not try to manage this by becoming perfect. It was never about your work.

1. Write it down the same day: date, time, place, the exact words, who was there. Keep it at home, not on a work computer. Facts, not conclusions.
2. Save messages and emails, if you are allowed to.
3. Tell somebody. A colleague you trust, a union or safety representative, HR, or an advice service outside the company. Ask first what will happen with what you say.
4. Find out what the rules are, both in your workplace and where you live. Discrimination and harassment are against the law in many countries, and there can be time limits.
5. See a doctor if it is affecting your health, and say what the cause is, so that it is noted.

It is not always safe or wise to confront the person alone. You do not owe them that conversation.

If you are threatened with violence, or have been touched against your will, get help now. You can go to the police, and you don’t need to ask anybody at work for permission.` },
      { heading: "Keep them out of your head", body: `A bad manager takes up far more hours than the ones you are paid for. You can’t always change them. You can make them smaller.

- Give it a time. Talk about it at home for fifteen minutes, and then it is over for the evening. Ask the others to hold you to it.
- Notice whose words you are using. “I’m useless.” Is that your opinion, or theirs in your voice?
- Ask two people who know your work what you do well. Write down what they say, and read it before the meetings.
- Do something every week where you are good at something and they are not in the room.

Before you meet them, decide on one thing you want to have said. Not five. After it, go outside for five minutes before you do anything else.` },
      { heading: "Is it them, or is it me?", body: `It is a fair question, and people who ask it are seldom the whole problem. Look at a few things. Do others have the same experience? How were you with managers before? What exactly was said, if you leave out how it was said?

Sometimes there is something for you to learn, badly wrapped. You can take the one useful sentence and leave the wrapping.

And sometimes a manager wakes up someone older, such as a parent or a teacher who was never satisfied. Then you get the fear from both of them at once. It is worth noticing. It does not make what happens now all right, but it can explain why your colleague shrugs and you don’t sleep. A therapist can help you to take the two apart.` },
      { heading: "An example", body: `Oluwaseun’s new manager answered every draft with “Not quite there”. He rewrote one of them six times. He began to work on Sundays, and his stomach hurt.

A friend asked, “Not quite where?” He did not know. So the next time he asked. “Could you show me one that is there?” The manager looked for a while, and could not find one. Then she said that her own boss had been sending everything back to her as well.

They made a list together of what the boss wanted. It was five lines long. She still says “Not quite there” from time to time. Now he says, “Which line?”

This is a made-up example.` },
      { heading: "Should I go?", body: `If you have said it clearly, asked others for help, and it is still making you ill, then looking for something else is not giving up. It is allowed to be simply too expensive.

If you can, do it from a place of some calm. Put a date on it: “If nothing has changed by June, I will start applying.” Strangely, many people find that it gets easier to stand once they know that they can leave.` },
      { heading: "When to look for more support", body: `Speak to a doctor or therapist if you feel sick or panicky before work on most days, if you can’t sleep, if you have begun to believe the worst that is said about you, or if you drink to calm down.

If you feel trapped, or think about ending your life, open Get help now and talk to someone today. There are more ways out of a job than it seems from inside it.` },
    ],
    faq: [
      { q: "Should I go to HR?", a: "Often, yes, but know what they are for. HR works for the organisation. Some are very good. Go with dates and facts, say what you would like to happen, and ask for a written note of the meeting." },
      { q: "Can I record a conversation?", a: "The rules are different from country to country, and it can be illegal. Notes written straight afterwards are safe and carry weight. Ask an adviser before you record anyone." },
      { q: "What do I say in an interview about why I left?", a: "Something true and short that looks forward: “I learned a lot there, and I want to work somewhere with more cooperation.” You do not owe a stranger the whole story." },
    ],
    references: [
      "Mackey, J. D., Frieder, R. E., Brees, J. R. & Martinko, M. J. (2017). Abusive supervision: a meta-analysis and empirical review. Journal of Management, 43(6), 1940 to 1965.",
      "World Health Organization (2022). Guidelines on mental health at work.",
      "National Institute for Health and Care Excellence (2022). Mental wellbeing at work (NG212).",
      "Health and Safety Executive (2019). Tackling work-related stress using the Management Standards approach.",
    ],
  },
  {
    id: "exam-and-deadline-anxiety",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "Exams and deadlines",
    summary: "Studying in a way that sticks, calming down enough to show what you know, and what to do if it goes wrong.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Revision that works", to: "/tools?tool=study-exam-plan" },
    sections: [
      { heading: "What it can feel like", body: `You have read the page. You are sure that you have read it, because your eyes are at the bottom. Nothing has stayed.

You count the days and then the chapters, and they do not fit. Everybody else seems to have started in October. At night you lie there practising for failure: the face of whoever will be disappointed, and the life that will now not happen.

And then there is the blank. You turn over the paper, and it might as well be in another language, although you could do it at the kitchen table yesterday.` },
      { heading: "What the nerves do", body: `Some nerves help. They get you out of bed and make you sharp. Too much of them gets in the way, because worry uses the same space in your mind that you need for thinking. “What if I fail?” takes up room, and there is less left for the question in front of you.

Studies of many thousands of pupils and students show that strong test anxiety goes together with somewhat lower results. That is not because anxious people know less. It is partly that they can’t get to what they know. So there are two jobs here: learning it well, and being calm enough to fetch it.` },
      { heading: "Learn so that it stays", body: `What feels like learning and what is learning are not the same. Reading through your notes once more feels good, because you recognise everything. But in the exam nobody asks whether you recognise it.

Two ways of studying come out on top when researchers compare them:

- Test yourself. Close the book and write or say what you remember. Then look. Old exam papers, cards, or explaining it to your grandmother all work. It feels worse than reading, and it works better.
- Spread it out. Half an hour on four days beats two hours on one.

Marking with a yellow pen and reading again do much less than people think. If you have only a little time, use it to answer questions.` },
      { heading: "A plan that survives real life", body: `- Write down what you have to know, in pieces that take about half an hour each.
- Mark them: I can do it, I can nearly do it, I have no idea. Begin with “nearly”. That is where an hour gives you the most.
- Put the pieces into the days you have, and leave every fourth day empty. Something will happen. It always does.
- Work for 25 to 45 minutes, and then get up. Leave the phone in another room, not on its face beside you.
- Decide when you stop for the day. After that you are off, and allowed to be.

If there are more pieces than days, drop some now, on purpose. Choosing what you will not learn is better than finding out on the last night.` },
      { heading: "The day before, and the morning", body: `- Sleep comes before the last chapter. Your memory needs the night in order to keep what you have put in.
- Go through one page of the most important things, not the whole book.
- Lay everything out: pens, card, water, the way there, the time. Then it is out of your head.
- In the morning, eat what you usually eat. It is not the day for a third coffee.
- Stay away from the people outside the door who are asking each other questions. Go round the corner, and put on music if you like.` },
      { heading: "When your mind goes blank", body: `It is a wave, and it passes. Do this, in this order:

1. Put the pen down. Press your feet into the floor and let your breath out slowly, longer than you breathe in. Three times.
2. Read the questions and find the easiest one. Not the first one. The easiest.
3. Write anything that has to do with it: a word, a formula, a name. One thing tends to pull another with it.
4. Come back to the hard one later. You will often find that something has been working on it in the meantime.

You can practise this at home. Do an old paper with a clock running, and when you get stuck, do the four steps. Then your body knows the way when it matters.` },
      { heading: "When the deadline is near and you have nothing", body: `Write a bad version first. All of it, from beginning to end, with holes and “something about costs here”. A bad whole can be improved in an evening. A perfect first page can’t be handed in.

Tell somebody early. Teachers and managers hear about problems on the day after, all the time, and by then they can do little. A message like this is enough: “I have got stuck and I will not be finished by Friday. This is what I have. Could I have until Tuesday, or hand in what there is?” Many places have rules for extra time if you have been ill, have a disability, or something has happened at home. Ask.` },
      { heading: "If people are counting on you", body: `Perhaps your family has given up things so that you could study. Perhaps you are the first. Then it is not only an exam, and “Just do your best” does not help much.

Say it to one person: “I’m afraid of letting you down.” Most parents are more worried about you than about the mark, and bad at showing it. If the one you would say it to makes things worse, choose somebody else. A teacher, a school counsellor or a student service has heard it before.

What an exam measures is what you could show on a certain day. It does not know who you are, and it does not know how you will be at forty.` },
      { heading: "An example", body: `Yusuf had failed the theory test twice. He had read the book three times and could nearly sing it. On the morning of the second test he had thrown up.

His aunt asked him what was written on page forty. He had no idea. “So you’ve been looking at it,” she said. “You haven’t been doing it.”

They did questions. Twenty a day, at the bus stop, out loud, and only the ones that he got wrong went back in the pile. He also practised going blank. She would shout “Blank!” and he had to put the phone down, breathe out and find an easy one. They laughed so much that a man moved to the other bench.

He was still nervous the third time. On question eleven it went empty. He breathed out and went on to twelve.

This is a made-up example.` },
      { heading: "If it goes wrong", body: `Give yourself the evening. Be sad, or angry, with someone who will not immediately begin to talk about solutions.

The next day, find out what is actually possible: retake it, have it looked at again, another route, another year. There are nearly always more doors than it seems in the corridor outside the results. Then look at what happened as you would for a friend. Was it the knowledge, the time, or the nerves? Each has a different answer.` },
      { heading: "When to look for more support", body: `Ask for help if the anxiety makes you miss exams, if you have panic attacks, if you have stopped sleeping or eating properly, or if you use something to stay awake. Therapy for test anxiety works well for many people, and it does not take years.

If you think that your life is over if you fail, or that the others would be better off without you, tell someone today. Open Get help now. It feels true tonight. People who have been exactly there are glad that they told someone.` },
    ],
    faq: [
      { q: "Should I study the whole night before?", a: "No, if you can avoid it. You lose more in the morning than you won in the night. Go through the most important page, and sleep." },
      { q: "Do I have to be completely calm to do well?", a: "No. A bit of nerves is fine, and your hands are allowed to shake. You only need to be calm enough to read the next question." },
      { q: "Does it help to listen to music?", a: "For easy, boring work, perhaps. For things you have to understand, music with words tends to disturb. Try it with a few test questions and see." },
    ],
    references: [
      "von der Embse, N. et al. (2018). Test anxiety effects, predictors, and correlates: a 30-year meta-analytic review. Journal of Affective Disorders, 227, 483 to 493.",
      "Dunlosky, J. et al. (2013). Improving students’ learning with effective learning techniques. Psychological Science in the Public Interest, 14(1), 4 to 58.",
      "Putwain, D. W. & von der Embse, N. P. (2021). Cognitive-behavioral intervention for test anxiety in adolescent students. Anxiety, Stress and Coping, 34(1), 22 to 36.",
    ],
  },
  {
    id: "wellbeing-study-learning-procrastination-and-coursework-overload",
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: "Putting things off",
    summary: "Why you avoid what matters to you, why being hard on yourself makes it worse, and how to begin today.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Getting unstuck", to: "/tools?tool=task-deescalator" },
    sections: [
      { heading: "What it can feel like", body: `The kitchen has never been so clean. You have answered people you have not spoken to for a year. You know exactly what you ought to be doing, and you are doing everything else.

It is not even pleasant. You can’t enjoy the film, because of the thing. You can’t do the thing, because… You do not really know. Then it is ten in the evening, and you promise yourself that tomorrow will be different. Tomorrow has heard that before.

After a while you draw a conclusion about your character. Lazy, childish, hopeless. This read has a different suggestion.` },
      { heading: "It is not about time", body: `People who put things off are often given advice about calendars. But most of them know very well how long it takes and when it is due. What they are avoiding is not the work. It is the feeling that comes with the work.

It could be boredom. It could be not knowing how. It could be the fear that it will not be good, and that everyone will see it. Or resentment, because it was never your idea.

When you turn away from the task, that feeling goes at once. It is a real reward, and your mind remembers it. So next time it suggests the same thing, a bit faster. Researchers describe it as mending your mood now, and sending the bill to yourself later.` },
      { heading: "Find out what the feeling is", body: `Sit in front of the thing for one minute without doing it, and finish the sentence: “When I look at this, I feel…”

- Lost. Then the next step is not to do it but to find out. Ask someone, look at an example.
- Bored. Then make it shorter and give it company: music, a café, a friend on the phone who is also doing something dull.
- Afraid that it won’t be good. Then make a version that is meant to be bad.
- Angry. Then decide if you are going to do it at all. If you are, do it for your own reason.
- Too tired. Then sleep may be the next step, honestly. But say so, and give it a time tomorrow.
- It is so big. Then you have not found the first piece yet.

You do not need to make the feeling go away. You only need to know what you will do while it is there.` },
      { heading: "Begin smaller than is reasonable", body: `Nobody can “write the essay”. You can open the document and write the title. Nobody can “get fit”. You can put your shoes by the door.

Make the first step so small that it would be embarrassing to say no to it. Two minutes. One sentence. The point is not what you will get done in two minutes. The point is that starting is the steep part, and it is flatter on the other side.

Then give it a place in the day, tied to something that happens anyway: “When I have poured the coffee, I will open the document.” That sort of sentence, with a when and a then, has been tested in many studies, and it helps people do what they had already decided to do.` },
      { heading: "Make it harder to run", body: `You will want to leave. Everyone does. So make the way out a bit longer.

- Phone in another room. Not on silent. In another room.
- Only the one window open.
- Tell someone what you will do by when, and send them a picture when it is done.
- Work beside someone. At a library, or on a call where nobody talks.
- Keep a piece of paper next to you. When you think of something else that you simply must do, write it there. It will still be true in half an hour.` },
      { heading: "Be on your own side", body: `You may believe that you have to be strict, or you would do nothing at all. It seems to be the other way round. In one study, students who forgave themselves for having put off studying before the first exam did so less before the next. Those who went on blaming themselves did not improve in the same way.

It makes sense. If the task is soaked in shame, it is an even worse place to go back to.

So, if you have lost a day, or a month: “I put it off. It was unpleasant, and I didn’t want to feel that. Now I’m going to do ten minutes.” No trial. Just the next ten minutes.` },
      { heading: "When there is too much of it", body: `Sometimes what looks like putting it off is a sensible reaction to a pile that no one could get through. You have four courses, a job and a child, and everything is due in the same week. You are not avoiding it. You are frozen in front of it.

Then you have to make the pile smaller before you do anything else. Write down what is due and when. Mark what you can hand in late, hand in shorter, or leave out. Then talk to whoever is in charge of the course, and do it before the deadline rather than after. “When there is too much to do” goes through it step by step.` },
      { heading: "An example", body: `Henrike had not opened the letter from the pension office. She had not opened it since March. It lay under the fruit bowl, and she had stopped buying fruit.

She sat down and finished the sentence. “When I look at this, I feel stupid.” Not worried about money, as she had thought. Stupid, because she would not understand it and would have to ring, and the person on the phone would sigh.

She asked her neighbour, who liked forms, to come over for cake. The first step was “put the letter on the table”. It was about a change of address. The second letter under the bowl was the same.

Later she wrote on the calendar, every first Monday of the month: “Post, with Irmgard. Cake.”

This is a made-up example.` },
      { heading: "For those who work best under pressure", body: `Perhaps you always manage in the last night, and perhaps it goes quite well. Then ask what it costs. How are the two weeks before? How are the two days after? And would it have been better if you had been able to sleep on it once?

You do not have to change completely. Try moving only the first hour. Do one hour in the week when you get it, and then put it away if you like. Your mind will have something to chew on, and the last night will be a good deal shorter.` },
      { heading: "When to look for more support", body: `If putting things off has cost you a course, a job or a lot of money, or if it has been like this since childhood and in every part of your life, it is worth seeing a doctor or therapist. ADHD, depression and anxiety can all look like this, and all of them can be helped. It may be a relief to find out that it has a name.

If you have stopped opening the post, washing, or getting up, go soon. That is no longer about discipline.` },
    ],
    faq: [
      { q: "Am I just lazy?", a: "Someone who is lazy does not do it and feels fine. If it bothers you every hour of the day, it is something else." },
      { q: "Should I promise myself a reward?", a: "It can help, if it is small and comes straight afterwards. A cup of coffee after the first page works better than a holiday after the whole thing." },
      { q: "I got going and then I stopped after three days. Now what?", a: "Begin again with the two minutes. Starting again is the skill. Nobody manages it without gaps." },
    ],
    references: [
      "Sirois, F. & Pychyl, T. (2013). Procrastination and the priority of short-term mood regulation: consequences for future self. Social and Personality Psychology Compass, 7(2), 115 to 127.",
      "Steel, P. (2007). The nature of procrastination: a meta-analytic and theoretical review of quintessential self-regulatory failure. Psychological Bulletin, 133(1), 65 to 94.",
      "Wohl, M. J. A., Pychyl, T. A. & Bennett, S. H. (2010). I forgive myself, now I can study. Personality and Individual Differences, 48(7), 803 to 808.",
      "Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69 to 119.",
    ],
  },
  {
    id: "rest-without-guilt",
    category: 'pressure-and-overload',
    subtopic: 'Rest, guilt and burnout',
    title: "Resting without guilt",
    summary: "Why sitting down can feel like doing something wrong, and how to rest before you have earned it.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I feel guilty for resting\" Moment", to: "/moments/rest-guilt" },
    sections: [
      { heading: "What it can feel like", body: `You sit down, and within a minute you are up again. There was a cup. Then there was a shelf. You say “I’ll just”, and it is half past nine.

Or you do stay on the sofa, but you do it badly. You are reading the same line while a voice reads out the list. You have not done anything, and you have not rested either. When somebody comes in, you get up quickly and look busy.

On holiday it takes you five days to stop, and on the sixth you get a cold.` },
      { heading: "Where the guilt comes from", body: `Guilt is meant to tell you that you have done something wrong. So ask it: what, exactly? Who has been hurt by these twenty minutes?

Usually nobody. What you have broken is not a promise to anyone but an old rule. Perhaps one of these:

- “First work, then rest.” It was a good rule when work had an end. Now it doesn’t.
- “Others have it harder.” That may be true. They are not helped by your being tired.
- “If I stop, I’ll never start again.” Usually said by people who have never been able to test it.
- “I’m only worth something when I’m useful.” Many of us learned that very early, from people who were tired themselves.

You did not choose the rule. You learned it. That means that the guilt is not proof. It is a habit that goes off when you sit down, like a light with a sensor.` },
      { heading: "What rest is for", body: `Rest is not the prize at the end. It is part of how the work gets done, just as breathing in is part of speaking.

People who properly let go of work in their free time tend to sleep better, feel better, and have more energy for the next day. Short breaks during the day help too. Those who never stop do not get more done for long. They make more mistakes, lose their patience, and in the end they are stopped by something that does not ask first.

But careful. If you rest only in order to work better afterwards, the old rule has found its way back in. You are also allowed to rest because you are alive, and it is nice.` },
      { heading: "What kind of tired are you?", body: `Sleep is one kind of rest. It does not help with everything.

- If your body is tired, lie down.
- If your head is full, do something with your hands, or go outside.
- If you have been with people all day, be alone for a while.
- If you have been alone all day, be with someone.
- If you have been looking after others, be somewhere where nobody needs you.
- If it is the noise and the screens, sit in a room with neither.
- If everything is the same every day, do something you have not done before.

Someone who has sat still at a computer for nine hours does not always need to sit still on a sofa. That is why an evening can go by, and you are just as tired.` },
      { heading: "How to rest when you feel guilty", body: `You do not have to wait until the guilt has gone. Rest with it in the room.

1. Decide how long. Twenty minutes, with a timer. Then you do not need to keep watch.
2. Write down the three things that are calling you. They will be there. That is the point of them.
3. Say what is happening: “There is the guilt. It comes when I sit down.”
4. Stay until the timer rings, even if it is uncomfortable. Especially then.

What you are teaching yourself is not how to relax. You are teaching yourself that you can sit down without anything bad happening. It needs to be learned by doing it, a number of times. The first ones may be horrible. After a couple of weeks most people notice that the voice has become a bit quieter, or that they argue with it less.` },
      { heading: "The list will never be finished", body: `If you wait until everything is done, you will wait for the rest of your life. There will always be washing. So decide what is enough for today before you begin: two or three things. When they are done the day is done, even if it is four o’clock. What is left is not a failure. It is tomorrow.

If unfinished things follow you to the sofa, give them a place. Write down what is left and the next step for each. It quietens more quickly when it knows that someone has made a plan.` },
      { heading: "If slowing down is hard for your body", body: `Some people get restless, or even frightened, when it gets quiet. If you have been running for a long time, your body does not know that it is allowed to stop. Begin with rest that moves: walking, swimming, cooking something slow, sorting buttons. Then a few minutes of sitting down afterwards.

And sometimes something comes up when it is quiet: a loss, a worry, a question about your life. Perhaps being busy has been keeping it away. That does not mean that rest is bad for you. Take it in small portions, and tell somebody what comes.` },
      { heading: "If you have small children, or look after someone", body: `“Put your feet up” can sound like a joke then. You can’t make the time out of nothing. It has to come from someone.

Ask for something exact: “Could you take him from four to five on Wednesdays?” It is easier to say yes to that than to “I need more help.” And when you get the hour, do not clean. That is hard, and it is the whole exercise.

If there is nobody to ask, look for what is offered where you live: respite care, a family centre, a group for carers. To need it is ordinary.` },
      { heading: "An example", body: `Maribel’s mother had never sat down. It was what they said about her, with pride, at the funeral. “I never saw her sit.”

Maribel was fifty-one and had a bad hip, and she ironed tea towels. One afternoon she put the timer on for twenty minutes and sat down in the good chair by the window. After four minutes she was so uneasy that she held on to the arms.

She did it each day that week. On the Thursday her daughter came in, stopped in the doorway, and asked if she was ill.

“No,” said Maribel. “I’m sitting.” The daughter stood there for a moment. Then she fetched a stool and sat down too. Neither of them said anything about it. But Maribel thought about it for a long time: what the girl had now seen.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you can’t rest at all, if you are exhausted however much you sleep, or if you feel worthless as soon as you are not achieving something, talk to a doctor or therapist. Long tiredness can have physical causes that should be checked. And the old rule about having to be useful is something that therapy is good at.

If you feel that you do not deserve to be looked after, or to be here, do not stay alone with it. Open Get help now.` },
    ],
    faq: [
      { q: "How much rest do I need?", a: "There is no right number. A good sign is that you wake up rested on most days, and look forward to something. If not, try a little more for two weeks, and see." },
      { q: "Does television count as rest?", a: "It can. Ask yourself how you feel when you turn it off. If you feel better, it was rest." },
      { q: "My partner says that I am lazy when I rest. What do I do?", a: "Talk about it at a quiet time, and about the tasks as well as the words: who does what, and when each of you is off. If it is part of a pattern in which you are put down or controlled, take it seriously, and talk to someone outside." },
    ],
    references: [
      "Bennett, A. A., Bakker, A. B. & Field, J. G. (2018). Recovery from work-related effort: a meta-analysis. Journal of Organizational Behavior, 39(3), 262 to 275.",
      "Sonnentag, S. (2012). Psychological detachment from work during leisure time: the benefits of mentally disengaging from work. Current Directions in Psychological Science, 21(2), 114 to 118.",
      "Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.",
      "Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.",
    ],
  },
  {
    id: "not-doing-enough",
    category: 'pressure-and-overload',
    subtopic: 'Rest, guilt and burnout',
    title: "Never doing enough",
    summary: "When the finish line moves each time you get near it: how to see what you did, and decide what enough is.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I'm not doing enough\" Moment", to: "/moments/not-enough" },
    sections: [
      { heading: "What it can feel like", body: `Someone asks what you have done today and you say, “Nothing, really.” Then you think about it. You got two people out of the house, answered a difficult email, rang about the boiler, and listened to a friend who was crying. But that does not count, apparently, because of what you did not do.

When something goes well, it takes about four seconds before your mind says, “Yes, but.” Praise slides off. Criticism you can still quote, with the date.

You may be known as somebody who gets a lot done. You may also be somebody who can’t get much done right now. The feeling is the same for both. That is the first clue that it is not about how much you do.` },
      { heading: "Why it never adds up", body: `The sum is rigged in three ways.

First, you count only what is missing. What is done disappears from view, because it no longer needs you. What is not done stays there and waves.

Secondly, the bar moves. Yesterday’s success is today’s minimum. If you reach it, it was obviously too low.

Thirdly, you compare the wrong things. You put your whole day, with the tired parts and the lost half-hour, next to somebody else’s best moment.

Nobody could win at that. If a friend’s employer counted in that way, you would tell them to leave.` },
      { heading: "Where it comes from", body: `Many people who feel like this learned to be good early on. Perhaps praise came for results, and not much came otherwise. Perhaps somebody was ill, or angry, or worn out, and being useful was how you kept the peace. Perhaps you are the first in the family to have had the chance, and it has to be worth what it cost.

Then being enough becomes something that you have to prove, again, every day. Researchers who have studied people whose self-worth hangs on achieving find that success gives them a lift, but a short one, and that failures hurt more. So they have to keep going. It is like drinking salt water.

It is not foolish. It once worked. But you are allowed to ask whether it still does.` },
      { heading: "Keep a done list", body: `For one week, write down in the evening what you did. Not what you had planned. What you did.

Include the things that no one sees: keeping your temper, waiting on the phone, getting up after a bad night, saying sorry. Include rest. Include things that you started.

Do not comment on it. If your hand writes “only”, cross out that word.

It may feel silly or boastful for the first few days. Carry on. Most people are surprised by around the third. You are not trying to flatter yourself. You are trying to get the accounts right.` },
      { heading: "Decide what enough is, in the morning", body: `If you do not say what enough is, the answer will always be “more”. So decide before the day begins, while you are still fair.

“Today is enough when I have sent the offer and been outside.” One or two things. On a bad day it may be: “when I have showered and eaten something warm”. That is not a lower standard. It is the right size for the day that you actually have.

Then comes the difficult part. When you have done it, say so, out loud if you can: “That was enough for today.” What you do after that is extra. Your mind will object. Let it, and put the kettle on.` },
      { heading: "When somebody praises you", body: `You will want to hand it back: “Oh, it was nothing”, “You should have seen the kitchen.” Try saying only “Thank you”, and then be quiet for as long as it takes to breathe out.

Write down what they said, word for word. You have been keeping the other kind for years.` },
      { heading: "Whose voice is it?", body: `Listen to how it says it. “You could have done that better.” “Is that all?” “Other people manage.” Does it sound like you? Or like someone who stood in a doorway, a long time ago?

If you know who it is, you can answer that person in your mind, and not yourself. “I know that you were worried about me. I’m grown up now. I’ve done what I could today.”

And if it is your own voice, ask whether you would say it, in that tone, to somebody you love who had had the same day.` },
      { heading: "When you really do less than before", body: `Perhaps you are ill, or grieving, or have a small baby, or have got older. You measure yourself against someone who no longer exists: you, before.

You did not get lazy. The same things cost more now. If carrying a bag up the stairs takes all that you have, then it is a big thing to have carried a bag up the stairs. Measure with the energy that there was, and not with the energy that there used to be.

It is also all right to grieve over it. Missing what you could do is not the same as blaming yourself because you can’t.` },
      { heading: "When somebody else says that it is not enough", body: `Sometimes the voice is not in your head. It is a partner, a parent or a boss who always finds the one thing. Then a list of what you have done will not help, because they do not want to be convinced.

You can say: “I have done what I can today.” You do not have to add reasons. If you are regularly being put down, and have begun to arrange your days to avoid it, talk to somebody outside the home or the workplace. That is not about how much you do.` },
      { heading: "An example", body: `Babak had been off work for two months after an operation. In the evening his husband asked how the day had been, and Babak said, “I’ve done nothing.”

His husband started to put a sheet of paper on the fridge. He wrote on it what he could see: “Dishwasher. Beard trimmed. Mum rung, 50 min.” Babak thought it was childish.

On the Thursday he was alone at home and walked to the post box and back, and it took half an hour. He stood in the kitchen with his coat on. Then he took the pen and wrote, “Post box.” He looked at it. He added an exclamation mark, crossed it out, and then wrote it again.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you feel worthless much of the time, if you can’t take any pleasure in what you have done, or if you work until you are ill, talk to a doctor or therapist. Feeling that you are never good enough often goes together with depression, and with very high demands on yourself. Therapy helps with both.

If you think that the others would be better off without you, it is not true, and it is a sign that you need help now. Open Get help now.` },
    ],
    faq: [
      { q: "If I stop pushing myself, won’t I get worse at everything?", a: "Most people fear that. What they tend to lose is the last, most expensive bit that nobody had asked for. Try it for two weeks on one thing, and look at what actually happens." },
      { q: "Isn’t it good to be ambitious?", a: "Yes, when it is about something that you want. Look at what happens when you reach it. If you are glad for a while, it is ambition. If you are only relieved, it is probably fear." },
    ],
    references: [
      "Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.",
      "Shafran, R., Cooper, Z. & Fairburn, C. G. (2002). Clinical perfectionism: a cognitive-behavioural analysis. Behaviour Research and Therapy, 40, 773 to 791.",
      "Gilbert, P. (2010). The Compassionate Mind. Constable.",
    ],
  },
  {
    id: "burnout-rest",
    category: 'burnout',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Rest, guilt and burnout' }],
    title: "Burnout: the signs and recovery",
    summary: "How burnout differs from being tired, why a holiday does not cure it, and what getting better really looks like.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open the burnout check", to: "/tools?tool=burnout-check" },
    sections: [
      { heading: "What it can feel like", body: `You sleep for ten hours and wake up as if you had been carrying furniture. You sit in front of something simple, like an email or a zip, and can’t work out how it begins.

You have stopped caring, and that frightens you more than the tiredness. You, who cared so much. You hear yourself say something cold about a customer, a patient, a pupil. Or you hear nothing, because you have put a pane of glass between you and them.

And you think that everyone can see how bad you have become at it.` },
      { heading: "The three signs", body: `Burnout is described by the World Health Organization as something that comes from long-lasting stress at work that has not been dealt with. It has three sides:

- You are exhausted, and rest does not put it right.
- You have distanced yourself from the work. You have become cynical or numb.
- You feel that you no longer manage it, whatever you do.

Officially it is about work. But people who care for somebody, run a home with no relief, or study under pressure for years describe much the same thing, and much the same things help.

WHO does not count it as an illness of its own. That does not mean that it is not real, or not serious. It means that a doctor will also look for other things.` },
      { heading: "Tired, burnt out or depressed?", body: `If you are tired, a few good nights and a quiet weekend make a difference. If you are burnt out, they hardly do. The first week of a holiday goes by without your noticing it, and the thought of going back takes the second.

Burnout and depression are more alike, and you can have both. A rough guide: in burnout it is often the work that has lost its colour, and you can still be glad about something else, at least at first. In depression it is most things, and you often feel worthless or guilty as well.

You do not have to work out which it is. Go to a doctor. Long exhaustion can also come from your thyroid, low iron, trouble with sleep, an infection, the menopause or medicines, and that is worth finding out.` },
      { heading: "How you get there", body: `Hardly anyone burns out from laziness, or from being weak. Often it happens to those who carried the most and were asked again because they did it so well.

It is usually more than long hours. It is doing too much with too little say, too little thanks, too little fairness, too little company, or doing things that go against what you believe is right. And it goes slowly. You first give up what you liked, then the friends, then lunch. You say, “After this it will calm down”, and the sentence is two years old.

Look at it that way round. It is not that something is wrong with you. Something was wrong with the sum for a long time.` },
      { heading: "Why rest alone does not cure it", body: `You do need rest. But if you rest for three weeks and then go back to precisely the same thing, you will be in the same place by spring. Rest gives you back some strength. It does not change what used it up.

So there are two tracks, and you need both: get your strength back, and change what took it.` },
      { heading: "The first weeks: get some strength back", body: `- Tell a doctor. Ask about time off. You don’t need to have fallen over.
- Sleep at regular times. It may be poor at first. Keep the times anyway.
- Eat something at breakfast, in the middle of the day and in the evening, also if you are not hungry.
- Go outside each day, slowly. Ten minutes. This is not training.
- Turn off everything that is connected with work. Someone else can answer.
- See one person at a time, for a short while, and say beforehand that you may have to go.
- Don’t decide anything big. Not about the job, and not about the marriage.

Many people get worse for a little while when they stop. What has held you up lets go. It is unpleasant and it usually passes, but tell your doctor about it.` },
      { heading: "Then: a little more than nothing", body: `When you have a bit more energy, it is tempting to use it all at once. You have a good day, clean the whole flat, and lie there for three days. Most people do that a few times.

Instead, stop while you still have some left. Do half of what you think you can manage. Increase it by a little each week, and not by a little each day.

Begin with things that give you something back, and not only with duties. People often find that the first sign that they are getting better is not energy. It is that they are curious about something, or irritated by something, or that they laugh.` },
      { heading: "And: change what took it", body: `When you can think for an hour at a time, take a sheet of paper. On the left: what drained me? On the right: what gave me something? Be exact. “Work” is not an answer. “Being alone with complaints on Fridays” is.

Then mark the two things on the left that used up the most. What would have to be different? Some of it you can change yourself. Some of it needs a conversation with somebody who can decide. Some of it is a rule of your own, such as never saying no.

It is best to have this talk before you go back. “Going back after burnout” shows how.` },
      { heading: "How long does it take?", body: `Longer than you would like. Some feel better after a few weeks. For those who have been badly burnt out it is often a matter of many months, and concentration and memory tend to come back last. It goes up and down. A bad week in the fourth month is not the beginning again.

What helps is not to compare yourself with how you were before, but with how you were three weeks ago. Write two lines on Sundays, so that you have something to compare with. Your memory will tell you that nothing has changed.` },
      { heading: "If you live with someone who is burnt out", body: `- Take over things without asking how they should be done.
- Do not plan surprises. Quiet is a present.
- Say, “You don’t have to talk.” And then stay.
- See that you have someone to talk to yourself. It goes on for a while, and you count too.` },
      { heading: "An example", body: `Tereza had been a midwife for nineteen years. On a Tuesday in February she stood outside the locker room and could not remember the code. She had typed it several thousand times.

She sat down on the floor. A colleague sat down beside her, which was the best thing that anyone could have done.

She was away for five months. For the first two she mostly slept, and walked to a bench and back. Her sister rang every evening at seven and talked about her hens. In the third month Tereza asked a question about the hens.

When she came back it was for two days a week, and no nights until the autumn. She had asked for it herself, with a list. She never did remember the code. They gave her a new one.

This is a made-up example.` },
      { heading: "When to get help now", body: `Speak to a doctor soon if you have been exhausted for more than a couple of weeks, if you feel nothing, or if you need alcohol, tablets or anything else to get through the day.

If you think about ending your life, or wish that you could just not wake up, do not wait until you have the energy. Open Get help now, or ask somebody to do it for you. Burnout can make everything look finished. It is not.` },
    ],
    faq: [
      { q: "Do I have to leave my job?", a: "Not necessarily. Many go back, often to fewer hours or other tasks. It depends mostly on whether the thing that wore you out can be changed. Wait with that decision until you have slept." },
      { q: "Why can’t I do anything, now that I have time at last?", a: "Because you have been running on something other than energy. It is normal for the first weeks to be empty. You are not wasting them." },
      { q: "Will I ever be as I was?", a: "Many people get their strength back. Quite a few say that they would not want to go back to how they lived before, and that they notice the signs much sooner." },
    ],
    references: [
      "World Health Organization (2019). Burn-out an “occupational phenomenon”: International Classification of Diseases.",
      "Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience: recent research and its implications for psychiatry. World Psychiatry, 15(2), 103 to 111.",
      "Salvagioni, D. A. J. et al. (2017). Physical, psychological and occupational consequences of job burnout: a systematic review of prospective studies. PLOS ONE, 12(10), e0185781.",
      "Perski, O. et al. (2017). A systematic review and meta-analysis of tertiary interventions in clinical burnout. Scandinavian Journal of Psychology, 58(6), 551 to 561.",
    ],
  },
  {
    id: "wellbeing-burnout-recovery-returning-without-recreating-the-overload",
    category: 'burnout',
    alsoIn: [{ category: 'pressure-and-overload', subtopic: 'Rest, guilt and burnout' }],
    title: "Going back after burnout",
    summary: "What to agree before your first day, how to take the first months, and what to do at the first sign that it is starting again.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Plan a hard conversation at work", to: "/tools?tool=work-conversation" },
    sections: [
      { heading: "What it can feel like", body: `You are better. You have slept, you have laughed at something, you have read a whole book. Then a message comes from work, a kind one even, and your stomach drops as if somebody had opened a hatch.

You want to go back, and you are afraid to. You wonder what they have been saying. You think that you must make up for it. And you wonder whether the person who could do that job still exists.

To be frightened does not mean that it is too early. It means that you remember.` },
      { heading: "Are you ready?", body: `You will probably never feel completely ready. These are good signs:

- You sleep on most nights.
- You can concentrate on something for an hour or two.
- You can think about work without panic, at least most of the time.
- You have had a few ordinary weeks, with some things to do, without paying for it afterwards.

Talk it over with your doctor. If none of them is true yet, it is usually better to wait a little, or to begin with very little, than to go back and have to stop again.` },
      { heading: "Agree it before you begin", body: `This is the most important part. “Take it easy at first” is friendly, but it is not a plan. Nobody knows what it means, and by Wednesday it has been forgotten.

Ask for a meeting before your first day. Settle these six things:

1. Hours. Which days, how long, and how it increases.
2. What you will do.
3. What you will not do, and who does it instead.
4. What is to be different from before. At least one thing that used you up.
5. Who you go to if it becomes too much.
6. When you will look at it again. In two weeks, and not “along the way”.

Write it down and send it to your manager: “This is how I have understood it.” If fewer hours have been agreed but no tasks have been taken away, you have agreed to do the same work in less time. Ask that question aloud.` },
      { heading: "What the research says", body: `A review of programmes for people who were on sick leave with burnout found that they could help people to get back to work, although the studies were very different from one another. Those that included the workplace, with advice and talks about what had to change, looked the most promising. They did little for the exhaustion itself.

Two things follow from that. The conversation with your manager is not something on the side. It is part of the treatment. And being back at work is not the same as being well. Go on taking care of yourself after you have started.` },
      { heading: "Practise first", body: `In the week before, have a rehearsal. Get up at the time that you will have to. Travel there, have a coffee nearby, and go home. Do an hour of something that needs your head. Notice how you are in the evening.

If you can, drop in for half an hour and say hello before your first real day. Then the worst moment, which is going in through the door, has already happened.` },
      { heading: "What to say to the others", body: `You decide. Something short, with a full stop after it, is best:

- “I’ve been ill, and it’s good to be back.”
- “I had too much for too long. I’m starting gently.”
- “I’d rather not go into it, but thank you for asking.”

Have the sentence ready, because someone is going to ask beside the coffee machine. Most people are not curious. They are unsure of what they are allowed to say. If you help them, it is over in a minute.` },
      { heading: "The first months", body: `- Stop on time, especially on good days. That is when it goes wrong.
- Have something after work that is not work, and not housework, at least twice a week.
- Keep one thing from the time when you were away. The walk, the early night, the phone call with your sister. Don’t trade it for anything.
- Expect to be very tired in the first weeks. New noise and many faces cost a lot.
- Say, “I’ll get back to you tomorrow” to everything new. Decide at home.
- Concentration often comes back last. Write things down, and do one at a time.

You don’t have to make up for anything. You were ill. Nobody pays back a broken leg.` },
      { heading: "Know your own early signs", body: `Write down the first three things that went wrong last time, in the order in which they happened. Not the collapse. The beginning. Perhaps you stopped having lunch with the others. Perhaps you woke up at four, or began to speak badly about people you like.

Next to each, write what you will do when you see it, and whom you will tell. Give the list to someone who sees you often and say, “If you notice this, you may say so, and I won’t be angry.” You will be a little angry. Agree that it does not count.` },
      { heading: "If it starts again", body: `Act on the first sign and not on the fifth. Take something off the same week. Tell your manager before it is a crisis: “I’m getting the early signs. I need to go back to three days for a while.” Ring your doctor.

A dip that is caught early is often only a dip. It does not mean that it has all been for nothing. Last time you did not see it until you were on the floor.` },
      { heading: "If nothing has changed there", body: `Perhaps they promised, and then it is the same as before. Remind them once, in writing, of what was agreed. Take someone with you to the next meeting, from occupational health, a union or HR.

If nothing happens even then, you have learned something important about the place, and not about yourself. Begin to look around while you still have strength. It is allowed to protect something that it took you months to get back.` },
      { heading: "An example", body: `Ines had been away from her design job for two months. Her manager said, “Take it easy at first.” It was meant kindly, and it meant nothing in particular.

So Ines asked for three things in writing: mornings only for the first two weeks, no new clients until June, and twenty minutes together every Friday. They wrote down who would do the rest.

In the third week somebody asked her to “just have a look at” a new project. Her heart began to race. She said, “Can we take that on Friday?” And on Friday they agreed that it should go to someone else.

She thinks that she came back on that day, and not on the first.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Speak to your doctor before you go back if you still feel hopeless, or panic when you think about work. A therapist can help you to practise the conversations, and to find the old rule that made you go on for so long.

If you begin to think that you can’t go on, open Get help now. No job is worth that.` },
    ],
    faq: [
      { q: "Do I have to tell them that it was burnout?", a: "Usually you only have to say what you can and can’t do for now. What an employer is allowed to ask differs from country to country. A doctor, a union or an advice service can tell you." },
      { q: "Should I go back to the same place, or start somewhere new?", a: "If what wore you out can be changed, a familiar place is often gentler. If it can’t, something new may be better. Starting a new job takes strength too, so give yourself time." },
      { q: "My colleagues had to do my work. How do I face them?", a: "You can say, “Thank you for covering for me.” Once. It was the employer’s job to arrange it, and not yours." },
    ],
    references: [
      "Perski, O. et al. (2017). A systematic review and meta-analysis of tertiary interventions in clinical burnout. Scandinavian Journal of Psychology, 58(6), 551 to 561.",
      "World Health Organization (2022). Guidelines on mental health at work.",
      "National Institute for Health and Care Excellence (2022). Mental wellbeing at work (NG212).",
      "Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience: recent research and its implications for psychiatry. World Psychiatry, 15(2), 103 to 111.",
    ],
  },
  {
    id: "stress-and-your-body",
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: "What stress does to your body",
    summary: "The headache, the stomach, the heart, the colds: what is going on, what to have checked, and how to help your body down.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Progressive Muscle Relaxation", to: "/toolkit?view=practise&skill=Progressive%20Muscle%20Relaxation" },
    sections: [
      { heading: "What it can feel like", body: `Your shoulders live up by your ears. You have toothache, and the dentist says that you grind your teeth. Your stomach has opinions about Mondays. You get up at night to go to the toilet, although you have drunk nothing.

You may have been to the doctor. They took samples, and everything was fine, and you were relieved and a little insulted. It is not nothing, after all. You can feel it.

You are right. It is not nothing, and you are not imagining it. Stress happens in the body at least as much as in the mind.` },
      { heading: "What happens in the moment", body: `When something feels like a threat, your body gets you ready to run or to fight. It takes seconds, and it does not ask you first.

- Your heart beats faster and harder, to send blood to your muscles.
- You breathe faster.
- Your muscles tighten.
- Your stomach and bowel are put on hold, or emptied.
- Sugar is released into your blood.
- Your attention narrows to the danger.

It is a brilliant arrangement if a car is coming towards you. It is less useful when the danger is an email, because the email does not go away when you have run from it, and you have not run anywhere. You are sitting completely still, with everything switched on.` },
      { heading: "What happens when it goes on", body: `The same hormones that help you for an hour wear on you if they are never allowed to settle. Your body does not fall apart. But it has to work with the engine running, day and night, and that can be felt:

- Pain in the head, neck, back or jaw
- Stomach ache, heartburn, diarrhoea or constipation
- Sleep that is light and broken
- A racing heart, sweating, trembling
- Less interest in sex, or changes in your periods
- Eating more, or hardly at all
- Skin trouble that flares up
- More colds. In one well-known study, people were given cold viruses in the nose. Those who were more stressed fell ill more often.

Over many years, severe stress is connected with a somewhat higher risk of heart disease, among other things. It is one reason among several, together with smoking, blood pressure and genes. It is not a sentence. It is a reason to take your tiredness seriously.` },
      { heading: "What to have checked", body: `Do not decide by yourself that it is “only stress”. Many illnesses feel like stress, and you can have both.

Get help straight away if you have:

- pain or pressure in the chest, especially if it spreads to your arm, jaw or back
- trouble breathing
- sudden weakness, a drooping face, or trouble speaking
- a sudden headache that is worse than any you have had
- fainting

Call your local emergency number. Nobody will be annoyed if it turns out to be stress.

Make an ordinary appointment if something is new, has lasted for more than a few weeks, wakes you at night, or if you are losing weight without trying, see blood in your stool, or have a fever that keeps returning.

If you have been examined and it is all right, believe it for a while. Having it checked again and again makes you more frightened, and not less.` },
      { heading: "How to help your body down", body: `You can’t order your heart to slow down. But you can do things that it answers to.

- Move. Your body has made itself ready to use its muscles. Use them. Walk quickly for ten minutes, take the stairs, shake out your arms and legs. Regular movement makes you less tense in the days that follow too.
- Breathe out slowly. Let the breath out take longer than the breath in, for a couple of minutes. If concentrating on your breath makes you dizzy or anxious, leave it, and do something else.
- Tighten and let go. Clench your hands hard for five seconds, and release. Shoulders, face, stomach, legs. It is easier to let go of a muscle that you have just tightened. Leave out anything that hurts.
- Get warm. A shower, a hot-water bottle, a cup to hold.
- Be near somebody. A hug from someone you like, a cat on your lap, a friend beside you on a bench. Bodies calm down next to other calm bodies.

Choose the one that you like the most. It is not medicine that has to taste bad.` },
      { heading: "Small things that add up", body: `- Eat at about the same times. A body that does not know when the next meal is coming gets more nervous.
- Be careful with coffee after lunch. It imitates stress very well.
- Alcohol calms you for an hour, and then makes your sleep worse and your heart faster in the night.
- Put your shoulders down every time you open a door. It sounds silly. You open a lot of doors.
- Go to the toilet when you need to, drink when you are thirsty, and put on a jumper when you are cold. Stressed people stop noticing. Listening to the small signals is how you hear the larger ones.` },
      { heading: "When you get afraid of the signals", body: `It is easy to start listening inwards. Was that a beat too many? You take your pulse, and then it goes up, because you are frightened. Then it was true, after all.

If you have been examined, try saying: “This is my body being stressed. It is unpleasant, and it is not dangerous. It will go down.” Then do something that needs your hands or your eyes, and check again in half an hour, and not in half a minute.

If you think about illness for much of the day, or often look for your symptoms on the internet, that can be helped. The reads on health worries are about exactly this.` },
      { heading: "An example", body: `Goran was a lorry driver, and he had had a stomach ache since Easter. He thought it was the food at the service stations. His wife thought that it was cancer, but only said so to her sister.

The doctor examined him properly and took samples. Everything was fine. Then she asked, “When is it at its best?” He had to think. “On Saturdays. When I’m out with the boat.”

“And what’s different then?” He was quiet for a while, and then said, “Nobody is ringing me.”

They rang him while he was driving, eleven or twelve times a day, to ask where he was. He talked to the office, and they put in a system in which they could see it for themselves. His stomach still gives him trouble now and then. He has started to use it as a sort of gauge.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you have had trouble from your body for several weeks, see a doctor, even if you are fairly sure what it is. If you have been examined, and it goes on, ask about help with the stress itself. A therapist, a physiotherapist or a course can all do good.

And if the body’s signals have made you so tired that you don’t want to live, tell someone today. Open Get help now.` },
    ],
    faq: [
      { q: "Can stress make my hair fall out?", a: "After a period of severe stress or illness some people lose more hair than usual, often two or three months later. It usually grows back. Other things can cause it, so ask a doctor if it goes on." },
      { q: "Can stress give me a stomach ulcer?", a: "Most ulcers are caused by a bacterium or by certain painkillers, and not by stress. But stress can make the pain worse. Stomach pain that does not go away should be examined." },
      { q: "If it’s caused by stress, is it in my head?", a: "No. The muscles really are tight, and the stomach really is upset. The cause being stress does not make the pain any less real." },
    ],
    references: [
      "McEwen, B. S. (1998). Protective and damaging effects of stress mediators. New England Journal of Medicine, 338(3), 171 to 179.",
      "Cohen, S., Tyrrell, D. A. J. & Smith, A. P. (1991). Psychological stress and susceptibility to the common cold. New England Journal of Medicine, 325(9), 606 to 612.",
      "Kivimäki, M. et al. (2012). Job strain as a risk factor for coronary heart disease: a collaborative meta-analysis of individual participant data. The Lancet, 380(9852), 1491 to 1497.",
      "World Health Organization (2026). Stress: questions and answers.",
    ],
  },
  {
    id: "stress-not-going-away",
    category: 'pressure-and-overload',
    subtopic: 'Overwhelm and too much to do',
    title: "When the stress isn’t going away",
    summary: "For when it is not a busy period but your life: an illness, money, a child who needs you, a case that drags on.",
    minutes: 7,
    updated: '2027-01-02',
    tryIt: { label: "Open Solve one problem", to: "/tools?tool=solve-one-problem" },
    sections: [
      { heading: "What it can feel like", body: `Most advice about stress seems to be written for someone with a full calendar and a bathtub. “Say no more often.” To whom? To the hospital?

Perhaps you look after a child who will never manage alone. Perhaps you are waiting for a residence permit, or a court date, or are paying off something that is not yours. Perhaps the pain is there every morning. There is no “when this is over”.

You have probably become good at it. People say that they don’t know how you do it. You don’t know either. You only know that nobody has asked whether you want to.` },
      { heading: "Why this is another kind of stress", body: `With ordinary stress you can hold out, because it ends. Holding your breath works for one length of the pool. You can’t cross the sea that way.

So the question is not “How do I get through this?” but “How do I live, while this goes on?” It is a sadder question at first. But it has better answers. It lets you stop saving everything good for afterwards.` },
      { heading: "Sort it into two piles", body: `Take one thing at a time, and ask: can this be changed, even by a little?

If it can, treat it as a problem. Say exactly what it is, think of five things that you could do, also the daft ones, choose one, do it, and see what happened. Learning to do this in a fixed order has helped people with low mood in many studies. It is most useful when everything feels like one large lump.

If it can’t, treat it as weather. You do not discuss with the rain. You dress for it. That is not to give up. It is to stop using your strength in a place where it does nothing, so that there is some left for the rest of your life.

Most long-lasting troubles have something in both piles. The illness can’t be changed. Who drives you to the hospital can.` },
      { heading: "Find out what you are entitled to", body: `People who have been under pressure for a long time often stop asking, either because they have been turned down or because there is no strength left for the form. Yet this is where the load can actually become lighter.

Make one phone call this week, or ask somebody to make it for you:

- a social worker, at the hospital or the local council
- an advice service about money, housing, or residence
- a patient organisation, or a group for carers
- the school, if it is about a child

You can begin with: “I don’t know what to ask for. This is our situation. What do other people in the same position get?” That last question is a good one. It often opens drawers.` },
      { heading: "Small islands", body: `You may not get a week off. But look at whether there can be something in every day that is not about it. Ten minutes. Coffee on the steps before the others are awake. The crossword. One song, loud, in the car.

Have it at the same time every day, so that you do not have to fight for it each time. And when you are there, be there. You may find that the thoughts come with you. Let them sit there too, without serving them anything.

It is not disloyal to have a nice moment while somebody else is in pain. You are not taking it from them.` },
      { heading: "Don’t do it alone", body: `When something goes on for a long time, people go quiet. In the first weeks there was soup outside the door. Now they no longer ask, because they are afraid to, or because they think that you have got used to it.

Help them. Say what it is like, briefly, and ask for one thing: “It’s the same as before, and I get tired. Could you ring me on Sundays?” Choose somebody who can hear it without immediately solving it.

Look for others in the same position too, in a group or online. Not having to explain is a kind of rest that nobody else can give you.` },
      { heading: "The feelings that you are not supposed to have", body: `You may be angry with the one who is ill. You may be envious of a friend who complains about her kitchen. You may have thought, “I wish it were over”, and then been frightened by what that means.

Most people who have been in something for a long time think such things. They are not plans, and not proof that you don’t love anyone. They tell you that it has been too much, for too long. Say them to somebody who can take it. They get smaller when they come out into the light.

If you are afraid that you could actually hurt someone, or yourself, get help at once. That is not shameful. It is exactly the right thing to do.` },
      { heading: "Look after the one who has to last", body: `The advice about sleep, food and moving is not less important because your trouble is big. It is more important. But make it small enough to be possible:

- Something with protein in it before noon.
- Ten minutes outside.
- The same bedtime, four nights out of seven.
- Your own doctor’s appointments. Many people who look after others have not been to a dentist for years.

Watch out for what you use to come down. If there is a bit more in the glass than last winter, you have noticed it yourself. Say it to someone while it is still easy to say.` },
      { heading: "Things that matter, while it goes on", body: `When a trouble gets large, it can push out everything that made you you. Ask: “If this is going to go on, what do I still want to be able to say about how I lived?”

Perhaps that you were funny. That you sang. That you were on the side of somebody who had nobody. Choose one such thing and do a tiny piece of it this week. Programmes that teach people in very hard situations to act on what they care about, and to make room for hard feelings instead of fighting them, have lowered distress, even in refugee camps. It did not make the camps good. It made people a bit less alone inside themselves.` },
      { heading: "An example", body: `Nadifa’s son was eight, and did not speak. She had a folder of letters from the school and the council that was as thick as a brick. Each night she read forums until two, in case there was something she had missed.

At a meeting a nurse asked what she did for herself. Nadifa said, “I have been asked that before. It makes me so angry.” The nurse was silent, and then said, “What would make the folder thinner?”

They got a coordinator, who took over the letters. It took four months and three applications. On Thursdays her cousin comes, and Nadifa goes to the swimming baths. She doesn’t swim. She sits in the warm water with her eyes closed.

Her son is still eight, and does not speak. Last week he put his hand on her cheek, and she was awake enough to notice it.

This is a made-up example.` },
      { heading: "When to look for more support", body: `You do not have to wait until you break down. If you have been under pressure for months, it is reason enough to ask for someone to talk to. Tell the doctor about yourself, and not only about the one you are taking care of.

Go soon if you sleep badly on most nights, feel empty or hopeless, or no longer care what happens to you. If you are not safe at home, or if somebody controls or frightens you, that is not stress. Get help now has people who know about it.

And if you think about ending your life, open Get help now today. You have carried this for a long time. Someone else can hold it with you tonight.` },
    ],
    faq: [
      { q: "Is it wrong to want it to be over?", a: "No. You want the pain to be over, or the waiting, or the worry. Almost everyone in your position has thought it." },
      { q: "I don’t have time for therapy. Is there anything shorter?", a: "Often, yes. Ask about phone or online sessions, a group, or guided self-help. Even a few talks can be worth it. Say at the start how much you can manage." },
      { q: "How do I answer when people ask how I am?", a: "Have two answers. One for the shop: “We’re getting by.” And one for those who can take it: “It’s hard at the moment. Have you got ten minutes?”" },
    ],
    references: [
      "World Health Organization (2020). Doing What Matters in Times of Stress.",
      "Tol, W. A. et al. (2020). Guided self-help to reduce psychological distress in South Sudanese female refugees in Uganda: a cluster randomised trial. The Lancet Global Health, 8(2), e254 to e263.",
      "Cuijpers, P. et al. (2018). Problem-solving therapy for adult depression: an updated meta-analysis. European Psychiatry, 48, 27 to 37.",
      "Lazarus, R. S. & Folkman, S. (1984). Stress, Appraisal, and Coping. Springer.",
    ],
  },
];
