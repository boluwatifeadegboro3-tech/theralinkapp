import type { LibraryGuide } from './libraryGuides';

/**
 * The reads on love, arguments, trust and endings, written as one set so that each
 * answers a different question. The ones they replaced are in src/lib/retired.ts. They
 * are complete as they are: no shared paragraphs are added to them.
 */
export const RELATIONSHIP_READS: LibraryGuide[] = [
  {
    id: "wellbeing-relationships-love",
    category: 'relationships',
    subtopic: 'Conflict and communication',
    title: "What makes a relationship work",
    summary: "It is rarely the big things. What keeps two people close, what quietly wears it down, and where to begin if yours feels tired.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Ask for what you need", to: "/tools?tool=ask-for-what-you-need" },
    sections: [
      { heading: "What it can feel like", body: `You love each other, and you are not sure it is going well. Nobody has done anything terrible. But you talk about the bins and the weekend, and it has been a while since either of you asked a real question.

Or the opposite: it is loud, and passionate, and you are often in tears in the bathroom, and your friends have stopped asking how it is going.

Or it is good, and you keep waiting for somebody to take it away.

Most of us were never taught what a good relationship looks like from the inside. We saw one at home, for better or worse, and hundreds in films that stop at the first kiss.` },
      { heading: "What matters most", body: `When researchers put together the results of more than forty studies that had followed couples over time, one thing stood out. How happy people were depended less on what kind of person they had chosen, and more on how the relationship itself felt: whether they thought the other was committed to them, whether they felt valued, whether they were satisfied with their sex life, and how they handled conflict.

That is good news. You cannot change your partner's character. You can change a fair amount of what happens between you on a Tuesday.

Under most of it lies one question that both of you are asking all the time, usually without words: "If I need you, will you be there?" Every day gives it small answers.` },
      { heading: "The small answers", body: `Someone says, "Look at that dog." It is not about the dog. They are asking whether you are with them. You can look up, you can go on reading, or you can say "I'm busy" in a certain voice.

Nobody looks up every time. But when it is mostly not looking up, for months, people stop pointing at dogs.

The same goes for good news. How you answer when something went well for the other person matters at least as much as how you answer when it went badly. "That's great, tell me how you did it" gives more than "Nice. Did you ring the dentist?"

If you want to change one thing this week, change this one. It costs seconds.` },
      { heading: "What wears it down", body: `- Talking about someone's character when you are really annoyed about a cup. "You never think of anyone" lands somewhere that "Could you rinse your cup?" does not.
- Contempt: rolling your eyes, mocking, speaking as if the other were stupid. Of everything that happens in arguments, this does the most harm.
- Keeping score in silence. The other person does not know there is a match on, and you are losing it for both of you.
- Waiting to be understood without having said anything.
- Everyone else getting your best hours, and the one at home getting what is left.

You will find yourself on this list. Everybody does. What matters is whether you come back afterwards and say, "That came out wrong."` },
      { heading: "You don't have to agree about everything", body: `Much of what couples argue about never gets settled. One likes order and the other likes calm. One wants people round and the other wants the door shut. Studies of long relationships find the same disagreements there after many years.

The couples who do well are not the ones who solved them. They found a way to talk about them without either person having to be wrong. Often there is a bit of humour in it.

So when you are tired of having the same argument, ask something else. Not "How do we finally solve this?" but "How can we have this difference, and still like each other?"` },
      { heading: "What a good one is not", body: `It is not that you never feel lonely, never fancy anyone else, or never think about the life you did not choose. Ordinary people in good relationships do all three.

It is not that the other person gives you everything. One person cannot be your best friend, your lover, your therapist, your business partner and the only one who understands your mother. Having other people is no threat to the two of you. It takes some of the weight off.

It is also not that it is hard all the time. People sometimes say that love is work. Some weeks it is. If it is mostly work, month after month, then that is information too.` },
      { heading: "Try this", body: `1. Once a day, ask one question that is not about plans. "What was the best bit of today?" will do.
2. Say one thing you noticed and liked, out loud. "You were kind to your brother on the phone."
3. Say hello and goodbye properly. Look up, get up, touch them if you both like that.
4. Put one hour in the week when neither of you is looking at a screen, and do something you have not done before. New things together do more for closeness than pleasant habits do.
5. When something bothers you, say it within a few days, while it is still small.

Do it for two weeks before you judge it. It may feel a little artificial to begin with. So did learning to drive.` },
      { heading: "An example", body: `Teodora and Mikkel had been together for eleven years. In February she counted, on the way home on the bus, how many things they had said to each other that day. It came to nine, and seven of them were about the car.

She did not say, "We need to talk." She had tried that in the autumn, and he had gone pale. She sat down next to him while he was mending a lamp and asked how he had learned to do that. It turned out that his grandfather had taught him, and she had never heard about the grandfather's workshop, or the radio there that could only get one station.

It was not a turning point. The car still had to go in on Thursday. But on Saturday he asked her something, and then waited for the answer.

This is a made-up example.` },
      { heading: "When it takes more than small things", body: `Small things help a relationship that is tired. They do not fix one where someone is afraid. If you are careful about what you say because of what might happen, if somebody decides what you may wear, spend or whom you may see, or if you have ever been hurt or threatened, this is not about communication. Read "Healthy, unhealthy or unsafe" or open Get help now.

Couples therapy can help when you keep getting stuck in the same place, and it helps more when people come early. Many wait for years. You do not need to be about to split up. And if your partner does not want to come, one person who does something differently can still change a good deal.` },
    ],
    faq: [
      { q: "Is it normal for the feeling of being in love to fade?", a: "The intense part settles for nearly everyone. Warmth and wanting to be near each other can last, and can come back, especially when you do new things together." },
      { q: "Can a relationship work if we are very different?", a: "Yes. Being alike matters less than most people think. Being treated with respect when you differ matters more." },
      { q: "What if I am the only one trying?", a: "Say it once, clearly and kindly: \"I miss us, and I need you to do this with me.\" Then watch what happens over some weeks, and not just that evening." },
    ],
    references: [
      "Joel, S. et al. (2020). Machine learning uncovers the most robust self-report predictors of relationship quality across 43 longitudinal couples studies. Proceedings of the National Academy of Sciences, 117(32), 19061 to 19071.",
      "Gottman, J. M. & Silver, N. (2015). The Seven Principles for Making Marriage Work (revised ed.). Harmony.",
      "Gable, S. L., Reis, H. T., Impett, E. A. & Asher, E. R. (2004). What do you do when things go right? Journal of Personality and Social Psychology, 87(2), 228 to 245.",
      "Aron, A. et al. (2000). Couples' shared participation in novel and arousing activities and experienced relationship quality. Journal of Personality and Social Psychology, 78(2), 273 to 284.",
    ],
  },
  {
    id: "conflict-without-damage",
    category: 'relationships',
    subtopic: 'Conflict and communication',
    title: "Arguing without doing damage",
    summary: "How to start, how to stop when it boils over, how to calm down afterwards, and how to find your way back to each other.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"After an argument\" Moment", to: "/moments/after-argument" },
    sections: [
      { heading: "What it can feel like", body: `It started with the dishwasher. Twenty minutes later you are both talking about a holiday four years ago, and somebody has said "always", and somebody has said "your family".

Your heart is going. You have three good arguments ready and you are not hearing a word. Or you have gone completely quiet, and everything in you wants to get out of the room.

Afterwards you lie there and think of what you should have said. Then of what you did say.` },
      { heading: "First: is this an argument?", body: `An argument is when two people disagree, and both can say so. It can be loud and unfair and still be an argument.

If you are afraid of the other person, it is something else. If they threaten you, block the door, break things, hurt you, or punish you for days, no technique in this read will make it safe, and it is not your job to find better words. The same goes if you are the one who frightens somebody. Open Get help now, or read "Healthy, unhealthy or unsafe".` },
      { heading: "Why it boils over", body: `When you feel attacked, your body gets ready to fight or to get away. Your pulse goes up, and your hearing narrows. You notice the tone and miss the words. In that state nobody is good at being fair, or curious, or funny.

Some people get louder. Others shut down. The one who gets louder thinks, "They don't care." The one who goes quiet thinks, "Whatever I say will make it worse." Each of them then does more of what is frightening the other. Many couples have this one argument all their lives, and only the subject changes.` },
      { heading: "How to begin", body: `The first minute often decides how the rest goes. Choose the moment: not when someone has just come in, not at eleven at night, not by message.

Then say what happened, how it was for you, and what you would like. In that order, and briefly.

- Instead of "You're so selfish": "I ate alone three times this week, and I felt forgotten. Can we eat together on Thursday?"
- Instead of "You never help": "I'm worn out. Can you take the bedtime tonight?"
- Instead of "We need to talk": "There's something about Sunday I'd like to sort out. Is now all right, or after dinner?"

One thing at a time. The holiday four years ago can have its own evening.` },
      { heading: "When you are in the middle of it", body: `- Say back what you heard before you answer it. "So you thought I'd forgotten. Is that right?" It slows both of you down, and you will be surprised how often you heard it wrong.
- Find the part that is true. "You're right that I didn't ring." You are not giving in. You are taking away one thing to fight about.
- Ask, "What is the worst bit about this for you?" That usually gets nearer to it than anything you say about the dishwasher.
- Watch for eye-rolling, sarcasm and names. If one of them slips out, take it back at once: "Sorry. That was mean."` },
      { heading: "Stopping in time", body: `When your heart is racing and you have stopped listening, take a break. How you do it matters. Walking out without a word feels to the other person like being left.

Say three things: that you need to stop, that you care, and when you are coming back. "I'm too angry to be fair. I want to sort this out. Can we go on at eight?" Then come back at eight, even if you would rather not.

Take at least twenty minutes, because it takes that long for the body to come down. Don't spend it making your case in your head, or the clock starts again. Walk, wash up, feed the cat.` },
      { heading: "Calming down afterwards", body: `If it is over and you are still shaking:

1. Move. Go round the block, or up and down some stairs. Your body got ready for something and needs to finish it.
2. Send nothing for half an hour.
3. Write down the sentence that hurt most, and then what you needed just then. "I needed you to take my side."
4. Ask what the other person may have needed. You do not have to think they were right.

It is fine to go to bed angry. Being tired makes everything worse, and a great deal looks smaller by breakfast. Say, "I'm still cross, and I still love you. Tomorrow."` },
      { heading: "Finding your way back", body: `Couples who do well argue too. What they have is a way back. It can be small: a cup of tea put down beside you, a hand, a silly voice. When the other person tries it, clumsily, let them.

If you did something wrong, a good apology has few words in it. Say what you did. Say that you can see what it did to them. Say what you will do next time. Leave out "but", and leave out "if you were hurt".

Then, when you are both calm, ask: "What set us off? What could each of us do differently?" Ten minutes, and each of you only talks about your own part.` },
      { heading: "An example", body: `Rafael slammed the kitchen door, and the picture beside it fell down. Ines went out and sat on the back step. He wanted to follow her and explain. Instead he swept up the glass.

After half an hour he went out. "I slammed the door. That was horrible, and you jumped. I was ashamed about the money, and I got angry instead." She said nothing for a bit. Then she said, "I was scared about the money too. I made it sound as if it was your fault."

They did not solve the money that night. They agreed to look at it on Saturday, with coffee. The picture is still in the drawer.

This is a made-up example.` },
      { heading: "When to look for more support", body: `If you have the same argument again and again and come out of it further apart, a couples therapist can help you see the pattern. If your anger frightens you, or other people, talk to a doctor or therapist about that on your own. It is something that can be worked on, and asking is a strong thing to do.

If children are in the house: they can manage that you disagree. What they need is not to be in the middle, not to be frightened, and to see that you make up again.` },
    ],
    faq: [
      { q: "Is it bad that we argue a lot?", a: "How you argue matters more than how often. If there is respect in it and you find your way back, a good many arguments can be fine. If you leave them feeling small, that matters even when they are few." },
      { q: "What if they won't talk about it?", a: "Some people need more time. Try \"I don't need an answer now. Can we take it on Sunday?\" If the answer is never, every time, then that is the thing to talk about." },
      { q: "Should I say sorry when I don't think I was wrong?", a: "Say sorry for your part, if you have one. \"I'm sorry I shouted\" is true even if you still disagree about the rest." },
    ],
    references: [
      "Gottman, J. M. & Levenson, R. W. (1999). Rebound from marital conflict and divorce prediction. Family Process, 38(3), 287 to 292.",
      "Overall, N. C. & McNulty, J. K. (2017). What type of communication during conflict is beneficial for intimate relationships? Current Opinion in Psychology, 13, 1 to 5.",
      "Lewicki, R. J., Polin, B. & Lount, R. B. (2016). An exploration of the structure of effective apologies. Negotiation and Conflict Management Research, 9(2), 177 to 196.",
      "Finkel, E. J. et al. (2013). A brief intervention to promote conflict reappraisal preserves marital quality over time. Psychological Science, 24(8), 1595 to 1601.",
    ],
  },
  {
    id: "feeling-disconnected",
    category: 'relationships',
    subtopic: 'Closeness and distance',
    title: "When you feel distant from someone you love",
    summary: "Why two people who care about each other can end up like polite flatmates, and how to find the way back without a big talk.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Ask for what you need", to: "/tools?tool=ask-for-what-you-need" },
    sections: [
      { heading: "What it can feel like", body: `You are in the same room. You could tell a stranger everything about how the week was organised. You could not say when you last laughed together.

Perhaps you have stopped telling them things. Not as a punishment. You thought of it, and then it felt like too much trouble to explain, and you told a friend.

Being lonely next to someone is a particular kind of lonely. From the outside you have company. You may even feel you have no right to complain.` },
      { heading: "How it happens", body: `Hardly anyone decides to grow apart. It happens while you are doing something else: a baby, a new job, an illness, a parent who needs you, a house full of boxes. You both go into getting-through-it mode. You share out the jobs, and you are good at it. Then the hard time is over, and the sharing-out is the only thing left.

Sometimes there is a hurt underneath. Something was said, or something was not said at a moment when it was badly needed, and since then one of you has been a little further off. It may have been long ago. The other may not know that it happened.

And sometimes it is not about the two of you. Being low, exhausted or anxious puts glass between you and everybody. If you feel distant from your friends and your music too, begin there.` },
      { heading: "The two ways of handling it", body: `When people feel a distance, they tend to do one of two things. Some go closer: they ask, they push, they say "What's wrong?" for the fourth time. Others go further away: they wait, they work, they hope it will pass.

Each of them makes the other one worse. The more you ask, the more they go away. The more they go away, the more you have to ask.

It helps to see that both are trying to look after the relationship. One is afraid that it is going. The other is afraid of making it worse. When you can say, "There we go again, I chase and you hide," it becomes something the two of you have, and not something one of you is.` },
      { heading: "Start smaller than a big talk", body: `"We need to talk about us" frightens nearly everyone, and you seldom get closer by being frightened together. Start with something that takes two minutes.

- Sit beside them instead of opposite.
- Ask about something you really don't know. "What are you thinking about when you drive to work?"
- Tell them something small and true about your own day, a thing that didn't go well or that made you happy.
- Look up when they talk.
- Thank them for something they always do. It has probably been a long time.

Side by side is easier than face to face. Walk, cook, drive. People say things to the windscreen that they would never say across a table.` },
      { heading: "Saying it out loud", body: `When there is a little warmth again, say it. Begin with what you miss, and not with what they do wrong.

"I miss you. I know we see each other every day."

"We've been so good at coping that I think we've lost each other a bit. Do you feel that too?"

Then ask for one thing, which can be done this week: "Could we go for a walk on Sunday, just us?" Be ready for them to be surprised, or to hear it as criticism at first. You can say, "I'm not cross. I want more of you."` },
      { heading: "Making a place for it", body: `Closeness does not come back because you decided it once. It needs a place in the week that other things cannot take. It does not have to be long or expensive.

1. Ten minutes a day without screens, when you both ask and both answer. After dinner, or in bed with the light off.
2. Something regular that is only yours: the Saturday market, a series you don't watch without each other.
3. Now and then, something new to both of you. When you are both beginners, you meet each other again.

If you have small children, or are caring for someone, ten minutes may be all there is. It still counts. Tell each other that it is this time in your lives, and not the two of you.` },
      { heading: "An example", body: `After their second child, Amina and Jonas were very well organised. They had a shared calendar with colours. One evening Amina put an entry into it for the next day: "20.30 Nothing (15 min)".

Jonas asked if it was a mistake. She said no.

The first time they sat on the sofa and nobody could think of anything, and they both laughed, and then he said that he was worried about his job. He had been worried since August. She had thought that he was tired of her.

They kept the entry. They miss it about half the time.

This is a made-up example.` },
      { heading: "When it isn't a partner", body: `It can be your sister, your grown-up son, or the friend you once told everything. The same things work, only slower. Send something small without asking for anything: "I walked past the café with the terrible chairs and thought of you." Wait. Do it again in some weeks.

Sometimes the distance is how it is now. People change, and a friendship can get smaller without anyone having done wrong. You may be sad about that, and still keep what is left.` },
      { heading: "When to look for more support", body: `If nothing changes after a couple of months when you have both tried, or if every attempt ends in a quarrel, a couples therapist can help you hear each other. If only you are trying, a therapist of your own can help you work out what you want to do.

If one of you has lost interest in nearly everything, sleeps badly, or says that nothing matters, think about depression and talk to a doctor.

And if you keep a distance because it is safer that way, because you never know what mood they will be in, take that seriously. "Healthy, unhealthy or unsafe" is for you.` },
    ],
    faq: [
      { q: "Does feeling distant mean it is over?", a: "Not by itself. Most long relationships have periods like this. What tells you more is whether there is any warmth when one of you reaches out." },
      { q: "What if they say everything is fine?", a: "They may mean it. People notice distance at different times. Say what you would like more of, rather than trying to make them agree that there is a problem." },
      { q: "How long does it take to get close again?", a: "There is no fixed time. Small daily things usually change how it feels before they change what you talk about." },
    ],
    references: [
      "Gottman, J. M. & DeClaire, J. (2001). The Relationship Cure. Crown.",
      "Johnson, S. M. (2008). Hold Me Tight. Little, Brown.",
      "Algoe, S. B. (2012). Find, remind, and bind: the functions of gratitude in everyday relationships. Social and Personality Psychology Compass, 6(6), 455 to 469.",
      "Aron, A. et al. (2000). Couples' shared participation in novel and arousing activities and experienced relationship quality. Journal of Personality and Social Psychology, 78(2), 273 to 284.",
    ],
  },
  {
    id: "needs-in-relationships",
    category: 'relationships',
    subtopic: 'Conflict and communication',
    title: "Asking for what you need",
    summary: "Why it can be so hard to ask, how to work out what you need, and words that make it easier to say and easier to hear.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Ask for what you need", to: "/tools?tool=ask-for-what-you-need" },
    sections: [
      { heading: "What it can feel like", body: `They ask, "Are you okay?" You say, "I'm fine." You are not fine, and you are now also cross that they believed you.

Or you have asked, and it came out as a complaint, in the car, when you were both late. They defended themselves. You thought: there, that's what happens when I ask.

Or you truly don't know what you need. You only know that you are carrying plates to the sink much louder than necessary.` },
      { heading: "Why we don't ask", body: `Somewhere most people learned that needing things was risky. Perhaps the grown-ups were tired, and you were praised for being easy. Perhaps you asked, and somebody sighed or laughed. A child works out very quickly what it costs to ask, and stops.

Then there is the idea that if they loved me, they would know. It is a lovely thought, and it makes a great many people unhappy. Your partner sees your face. They cannot see what is behind it. They are often guessing just as anxiously as you are.

And asking is a risk. If you hint, you can always say you didn't mean it. If you ask, they can say no.` },
      { heading: "What happens when you don't", body: `The need doesn't go away. It comes out somewhere else: as sarcasm, as a headache, as a list you keep of everything you have done. One day somebody forgets to buy milk, and you say something that is not about milk at all.

The other person meanwhile feels that they are always getting it wrong, without knowing what "it" is. After a while they stop trying. Then you have proof that they don't care.

Nobody in this story is bad. Somebody needed to say a sentence.` },
      { heading: "Finding out what it is", body: `Go from the outside in. Three questions:

1. When did I last feel hurt or angry with them? What exactly had happened?
2. What did I wish they had done instead? Picture it, like a film.
3. What would that have given me?

The last answer is the need. They are usually quite ordinary: to be listened to, to be held, to have help, to have some peace, to be seen for what you do, to be able to trust that they will come when they said they would.

What you ask for is the second answer. "I need to feel valued" is true, but nobody can do that on Wednesday. "When I've cooked, would you put the phone away and eat with me?" is something a person can do.` },
      { heading: "How to say it", body: `Keep it short enough to say in one breath or two.

- What happened: "You were on the phone when I told you about the interview."
- How it was: "I felt a bit alone with it."
- What you would like: "Could I tell you again tonight, and have all of you for ten minutes?"

Say it when you are both fairly calm, and when nobody is on the way out of the door. If you find it very hard, write it first. You may even read it out.

Two small things make a big difference. Leave out "always" and "never". And ask for what you want, not for what you want less of. "Ring me if you'll be late" is easier to do than "Stop treating me like this."` },
      { heading: "If they say no", body: `A need is yours. A request can have several answers. If they say no to Thursday, it is not no to you.

Ask, "What would work for you?" They have needs too, and some of them will collide with yours. One of you needs to talk when something is wrong, and the other needs an hour first. Then you are not looking for who is right. You are looking for something like: an hour, and then we talk, and you come and find me.

Nobody can meet all your needs. Some belong with friends, with a sister, or with yourself. That is no failure for the two of you.` },
      { heading: "An example", body: `When Oluwaseun's mother was ill, he told his partner Daniel every day that it was fine, he could manage. Daniel believed him and went to football.

Three weeks later Oluwaseun threw a wet towel at the wall. Daniel stood there and looked at the towel.

"I wanted you to offer to come with me to the hospital," Oluwaseun said. "I didn't want to have to ask." "I thought you wanted to be alone with her," Daniel said. "I've been sitting at football feeling useless."

They agreed on a word. If Oluwaseun says "towel", it means that he is not fine. He has used it four times. Once was about a parking ticket.

This is a made-up example.` },
      { heading: "What to watch out for", body: `- Testing them. "Let's see if they notice" is an exam that nobody has told them about.
- Saying it ten times in different words. Say it once and leave a gap. Silence often means that they are thinking.
- Apologising for asking. "Sorry, I know I'm being silly" tells them how to take it.
- Asking for a feeling. "I want you to want to" is understandable. But begin with what they do. The wanting often comes afterwards.

If they do it, say that it meant something to you. Not as a reward. It tells them that they got it right, and that is what most people are longing to hear.` },
      { heading: "When your needs are met with something else", body: `If you ask calmly and are laughed at, ignored or punished, again and again, then the problem is not how you put it. You have a right to take up space in your own relationship.

If you are afraid of how they will react, don't practise on them. Talk first to somebody outside it. "Healthy, unhealthy or unsafe" can help you think, and Get help now has people you can ring.

And if you always lose your words, even with people who are kind to you, a therapist is a good place to practise. It is one of the things that people most often get better at there.` },
    ],
    faq: [
      { q: "Am I being needy?", a: "Everyone has needs. People who feel safe to lean on someone are usually more independent, not less. It is worth looking at only if nothing that they do is ever enough." },
      { q: "What if they only do it because I asked?", a: "They did it because you asked, and because you matter to them. That counts." },
      { q: "What if I cry when I try to say it?", a: "Then you cry and say it. You can tell them beforehand: \"I may cry. I'm all right, just let me finish.\"" },
    ],
    references: [
      "Rosenberg, M. B. (2015). Nonviolent Communication (3rd ed.). PuddleDancer Press.",
      "Feeney, B. C. (2007). The dependency paradox in close relationships: accepting dependence promotes independence. Journal of Personality and Social Psychology, 92(2), 268 to 285.",
      "Johnson, S. M. (2019). Attachment Theory in Practice. Guilford Press.",
    ],
  },
  {
    id: "wellbeing-relationships-love-trust-jealousy-and-attachment",
    category: 'relationships',
    subtopic: 'Trust and betrayal',
    title: "Jealousy and trust",
    summary: "What jealousy is trying to tell you, why checking makes it grow, and how to talk about it without starting a trial.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I feel jealous\" Moment", to: "/moments/jealous" },
    sections: [
      { heading: "What it can feel like", body: `They laugh at something on their phone, and your stomach drops. You ask, lightly, "Who's that?" It doesn't come out lightly.

Or you already know who it is. You have looked at the photographs. You know where she went on holiday in 2021, and you hate that you know it.

Jealousy is one of the feelings people are most ashamed of. It makes you feel small, and like a policeman, at the same time. It is also very common. Most people feel it at some time, and feeling it does not make you a bad partner.` },
      { heading: "Jealousy or envy?", body: `They get mixed up. Jealousy is being afraid that someone will take what you have: your partner, your best friend, your place in the family. There are three people in it.

Envy is wanting what somebody else has: their job, their ease, their relationship. There are only two.

They need different things. Envy tells you what you long for, and it may be worth going after. This read is about jealousy.` },
      { heading: "What it is for", body: `Jealousy is an alarm. It goes off when something that matters to you seems to be at risk. An alarm is useful, and it cannot tell the difference between a burglar and toast.

So when it rings, there are three possibilities:

- Something is happening. They are hiding things, and the stories don't fit together.
- Something is missing. Nobody is being unfaithful, but you have not felt chosen for a long time.
- Something is old. You were left, lied to or compared before, by a parent or a partner, and now the alarm is set to very sensitive.

It can be two of them at once. The feeling is the same strength whichever it is. That is why you can't use how strong it is as proof.` },
      { heading: "What you know and what you are guessing", body: `Take a piece of paper, and make two lists.

What I know: "He was forty minutes late. He said the meeting ran over. He put the phone face down."

What I am guessing: "He was with her. He's bored with me. Everyone knows except me."

The second list is longer, and it is written with much more certainty. You don't have to decide that it is wrong. You only need to see which list a thing belongs to before you act on it.` },
      { heading: "Why checking makes it worse", body: `Checking their phone, where they are, or who has liked what brings the fear down for about a minute. Then you think of something else that you haven't checked.

You never find what you need, because you can't find proof that nothing is going on. And there is always something that could be misunderstood. Studies of people looking at their partner's pages have found just this circle: jealous people look more, and looking gives them more to be jealous about.

It costs you twice. If they find out, they trust you less. If they don't, you are alone with it.

You don't need to stop for ever. Put it off for twenty minutes, and do something with your hands. Write down what you were about to look for, and what you hoped to feel. That is often what you need to ask for.` },
      { heading: "Talking about it", body: `Choose a time when nothing has just happened. Talk about yourself, and not about the other person in the story.

"When you stayed on talking to Kim on Saturday, I got scared. I know you hadn't done anything. I think I need to hear that we're okay."

Then ask for something that can be done. "Would you send me a line if it gets late?" is fair. "You're not allowed to talk to Kim" is not. The first looks after you. The second decides over them, and it does not work anyway: the fear only finds somebody new.

It helps if you agree on what being faithful means to the two of you. People assume that it is obvious. Is it all right to write to an ex? To flirt at a party? You may think differently, and it is better to find out on an ordinary Tuesday.` },
      { heading: "If your partner is the jealous one", body: `Be kind about the feeling and clear about the limits. "I can hear that you got scared. I love you, and there's nothing going on. I'm not going to show you my phone."

You can offer things freely: a message when you're late, an introduction to the people you work with. But you can't make another person's fear go away by making your life smaller. If you have begun to leave things out, see friends less, or dress so as not to be questioned, it has gone beyond jealousy. Being watched and controlled is not love that has got a bit too strong. Read "Healthy, unhealthy or unsafe".` },
      { heading: "An example", body: `Lucia found out that her boyfriend Emre had had lunch with his ex. He hadn't hidden it. He had mentioned it while he was looking for his keys.

She didn't sleep much. At four in the morning she wrote two lists. On the first it said: "They had lunch. He told me." The second filled a page, and at the bottom of it she had written, "Papa said he was at work." She looked at that for some time. Her father had been at work a great deal, the year that she was nine.

The next day she said to Emre, "When you said that about lunch, I turned nine." He put the keys down.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a therapist if the thoughts take up hours of your day, if you can't stop checking, if you have lost more than one relationship to it, or if you feel it even though you truly believe them. It can be treated, and often it gets easier faster than people expect.

If you have threatened, followed or hurt somebody, or feel close to it, get help today. If you are the one who is being threatened, open Get help now.

And if it turns out that the alarm was right, "After infidelity" is for the time after that.` },
    ],
    faq: [
      { q: "Is a bit of jealousy a sign of love?", a: "It is a sign that you are afraid of losing something. Love can be there with it or without it. How much someone is jealous tells you nothing about how much they love you." },
      { q: "Should we share our passwords?", a: "Some couples do and are happy with it. If it is done to calm a fear, it seldom lasts long. Trust is when you could look, and don't need to." },
      { q: "How do I know if it is my gut feeling or my fear?", a: "You often can't, from the inside. Look at the list of what you know. If it is getting longer, ask directly. If only the other list is growing, look after the fear." },
    ],
    references: [
      "White, G. L. & Mullen, P. E. (1989). Jealousy: Theory, Research, and Clinical Strategies. Guilford Press.",
      "Leahy, R. L. (2018). The Jealousy Cure. New Harbinger.",
      "Muise, A., Christofides, E. & Desmarais, S. (2009). More information than you ever wanted: does Facebook bring out the green-eyed monster of jealousy? CyberPsychology and Behavior, 12(4), 441 to 444.",
      "Simpson, J. A. (2007). Psychological foundations of trust. Current Directions in Psychological Science, 16(5), 264 to 268.",
    ],
  },
  {
    id: "attachment-relationships",
    category: 'relationships',
    subtopic: 'Closeness and distance',
    title: "Why you love the way you do",
    summary: "How what you learned about closeness as a child shows up now, why we sometimes choose what hurts, and how it can change.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Attachment styles", to: "/tools?tool=attachment-styles" },
    sections: [
      { heading: "What it can feel like", body: `You promised yourself that this time would be different. Now you are sitting with the phone in your hand again, waiting for somebody who answers when it suits them. Your friends know the story, and only the name is new.

Or somebody is kind to you, and on time, and asks how you are. And something in you wants to get away.

It is tempting to think that there is something wrong with you. More often you are doing something you learned very early, and learned well.` },
      { heading: "What you learned first", body: `A small child can't look after itself. It needs to keep the grown-ups near, whatever they are like. So it learns what works in this house.

If somebody mostly came when you cried, you learned that people come. If they came sometimes, you learned to cry louder and to keep watch. If they got annoyed, you learned not to cry. If the one who was supposed to comfort you was the one who frightened you, there was nothing that worked.

Nobody sat down and decided it. It went into the body, before you had words. As a grown-up you don't remember learning it. You only notice that you can't breathe when somebody doesn't reply.` },
      { heading: "Two directions", body: `Researchers have found that it is mainly about two things, and that everyone has some of both.

The first is worry about being left. When it is high, you notice every change of tone. You need to hear that everything is all right, and the calm doesn't last. You may hold on hard, test people, or get angry when you are really frightened.

The second is discomfort with getting close. When it is high, you like people best with a little air in between. When someone needs you, you feel trapped. You go quiet, work late, or find faults. You may be told that you are cold. Often you feel a good deal, and have learned to do it alone.

People who are low on both are usually called secure. They get hurt and jealous too. They find it easier to say so, and to believe the answer.

These are not types, and it is not a diagnosis. You can be one way with a partner and another with a friend, and it can change over the years.` },
      { heading: "Why we choose what hurts", body: `When you grew up having to earn love, a person who simply gives it can seem dull, or not quite real. Someone you have to win feels like home. The heart beats faster, and we have been told that this is what love is.

Some of that is excitement, and some of it is alarm. From the inside they are hard to tell apart.

You are not looking for pain. You may be looking for the old story with a better ending: this time the cold one will turn round and see me. It is a very human hope. But the person in front of you does not know that they have been given the part, and it is rarely they who can give you the ending.

None of this means that it is your fault if somebody has treated you badly. The one who does it is responsible for it.` },
      { heading: "When you meet each other", body: `Somebody who is afraid of being left often meets somebody who needs air. To begin with it fits. One brings warmth and the other brings calm. Then something happens, and one comes closer, and the other steps back, and each of them confirms what the other was always afraid of.

If you recognise this, give it a name together. "There's the dance again." Then each of you can do a small thing that goes against habit. The one who wants to ring for the fourth time waits for an hour. The one who wants to go off says, "I need an hour to myself. I'm coming back, and I'm not angry." That last sentence costs nothing, and for the other person it is everything.` },
      { heading: "How it changes", body: `What has been learned can be learned again. People become more secure over time, and most often through other people: a partner who stays, a friend who rings back, a therapist who is there every Tuesday. It goes slowly, because the body needs to be shown it many times.

What you can do yourself:

1. Notice the first sign. A pressure in the chest, an urge to check, a sudden need to tidy the garage.
2. Say to yourself what it is. "This is the old alarm. It is not necessarily about today."
3. Do something a little different from what you usually do. Not the opposite, just a little.
4. Tell someone who can bear it. "When you go quiet, I think you're leaving. Are you?"
5. Let it land when they give you a good answer. Stay with it for a moment before you start to look for the catch.` },
      { heading: "An example", body: `Farid had been seeing Anna for three months, and she was, as he told his brother, "nice". He said it as if it were a fault. She rang when she had said she would. He had begun to notice that she chewed loudly.

"Was it better with Sofie?" asked his brother. Farid remembered how he used to sit in the car outside Sofie's flat and wait to see whether the light would go on. "It was more," he said.

He didn't break up with Anna that week. He decided to give it until spring, and to tell her one true thing every time they met. The first one was, "I get restless when people are good to me." She thought about it. "I can slow down," she said, "but I'm not going to stop."

This is a made-up example.` },
      { heading: "What to watch out for", body: `- Using it as an excuse. "I'm just like that" closes the door. "I'm like that, and I'm working on it" leaves it open.
- Diagnosing your partner. Telling somebody in the middle of a quarrel that they are avoidant has never brought anyone closer.
- Looking for somebody to blame. Your parents learned it somewhere too. You can understand them, and still think that you should have had something better.
- Explaining away what isn't all right. If someone lies to you or frightens you, then your alarm is working.` },
      { heading: "When to look for more support", body: `If you keep ending up in the same place, or if closeness makes you panic or go numb, a therapist can help. Some work especially with this, with one person or with couples.

If you were frightened or hurt as a child, you don't need to dig into it on your own. Tell the therapist that it is there, and take it at your own pace.

If you are with someone who hurts you now, begin with your safety. The understanding can come later. Open Get help now.` },
    ],
    faq: [
      { q: "Can I find out which kind I am?", a: "The exercise \"Attachment styles\" gives you something to think about. Use it as a description of right now, and not as a label." },
      { q: "Do I have to talk to my parents about it?", a: "No. Some people find it a relief, and others do not. You can change what you do now without anyone else agreeing about what happened then." },
      { q: "Will I pass it on to my children?", a: "Not automatically. Children do not need perfect parents. They need someone who comes back and makes it right after getting it wrong." },
    ],
    references: [
      "Hazan, C. & Shaver, P. (1987). Romantic love conceptualized as an attachment process. Journal of Personality and Social Psychology, 52(3), 511 to 524.",
      "Mikulincer, M. & Shaver, P. R. (2007). Attachment in Adulthood: Structure, Dynamics, and Change. Guilford Press.",
      "Fraley, R. C. (2019). Attachment in adulthood: recent developments, emerging debates, and future directions. Annual Review of Psychology, 70, 401 to 422.",
      "Arriaga, X. B., Kumashiro, M., Simpson, J. A. & Overall, N. C. (2018). Revising working models across time: relationship situations that enhance attachment security. Personality and Social Psychology Review, 22(1), 71 to 96.",
    ],
  },
  {
    id: "trust-after-being-let-down",
    category: 'relationships',
    subtopic: 'Trust and betrayal',
    title: "Trust after being let down",
    summary: "What a broken promise does to you, how to tell whether someone can be trusted again, and how to open up without closing your eyes.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Trusting again after being hurt", to: "/tools?tool=dating-after-hurt" },
    sections: [
      { heading: "What it can feel like", body: `You used to take people at their word. Now you hear yourself asking for the receipt.

Somebody says, "You can count on me," and you smile and make a plan for when they don't. You read a friendly message three times to find out what they want. And somewhere there is a question that is worse than all the others: "How did I not see it?"

It may have been a partner, a parent, a friend, a business partner. It may have been one big thing, or a hundred small ones. Being let down by someone you leaned on hurts in a different way from being hurt by a stranger. You lose the person, and some of the ground as well.` },
      { heading: "What it does to you", body: `After something like this the mind does what it is made to do: it tries to see to it that it never happens again. So it watches. It keeps some distance. It tests people without telling them. It expects the worst, because then at least you will not be surprised.

For a while that is wise. You have been hurt, and you need to be inside.

The trouble comes when the door stays locked for everyone. Then it costs more than it protects. People who would have been kind never get the chance to show it, and you never get to find out that they exist.` },
      { heading: "Trust is not all or nothing", body: `We talk about trust as if it were a switch. It is more like lending money. You don't lend someone your savings on the first day, and you don't refuse a colleague who needs a coffee.

You can trust your sister with your child and not with a secret. You can trust a friend's heart and not their timekeeping. So "Can I trust them?" is too big a question. Try "What can I trust them with, from what I have seen?"

Most of what you need is in the last words. Trust that lasts is built on what people do, over and over, in small things, when it is a little inconvenient for them.` },
      { heading: "Letting someone in again", body: `1. Begin with something small. Tell them a little, or ask for a little.
2. See what they do with it. Do they remember it? Do they pass it on? Do they turn up?
3. If it went well, give a bit more. If it did not, stay where you are, or take a step back.
4. When you notice that you expect the worst, ask, "What have I actually seen this person do?"

It feels slow. It is supposed to be slow. Someone who means well can wait. If a person gets annoyed because you need time, you have learned something useful.` },
      { heading: "The one who let you down", body: `You may want to try again. It can be done, but not by you alone. Look for these things:

- They say what they did in plain words, without "but" and without your part in it.
- They can hear how it was for you without becoming the one who needs comforting.
- They do something differently, and not only for the first two weeks.
- They understand that you will ask again, and answer again.

If most of it is missing, you can be as patient and generous as you like, and it will not hold.

It is hard for the other person as well to live with being doubted. It helps if you can both say what would be a sign of progress, and talk about it now and then, rather than every evening.` },
      { heading: "Forgiving is something else", body: `Forgiving and trusting are often mixed up. Forgiving is something you do inside yourself: you stop letting it take up so much room. You can do that without the other person knowing it, and without ever seeing them again.

Trusting is about what may happen tomorrow. You can forgive someone with all your heart and still keep your keys.

And you don't have to forgive. Some people find peace in it, and others find peace in something else. If somebody tells you that you must, ask who it is that it would be easier for.` },
      { heading: "Trusting yourself again", body: `"I should have known." Perhaps there were signs. There usually are, when you look back with the ending in your hand. At the time, you had a person you were fond of and an explanation that made sense.

People who deceive others are often good at it. Being believed was the whole point. You did not fail an exam.

Ask instead: "What did I notice, and what did I do with it?" Maybe you felt it in your stomach and talked yourself out of it. Then that is what you take with you. Not "Trust nobody", but "When my stomach says something, I ask."

You can practise. Make small decisions and stand by them. Say no to something small. Say, "I'd like to think about it."` },
      { heading: "An example", body: `Imran and Claes had run a small firm together for six years when Imran found the letters from the bank. Claes had hidden them in a folder marked "Warranty".

Afterwards Imran checked everything. He counted the boxes that the new driver had already counted. He noticed that the driver had started to sigh.

His wife asked him what the driver had done. "Nothing," he said. "Then it's Claes you're counting," said his wife.

He went on checking the accounts himself. That was sensible, and he still does it. But he stopped with the boxes. The first week he lay awake. The driver said nothing about it, but one Friday he left a bun on the counter.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a therapist if you have shut almost everyone out, if you go over it every day after many months, or if you were let down by the very people who should have looked after you when you were small. That goes deep, and you deserve company with it.

If you see it in front of you as if it were happening again, or if you have nightmares about it, tell them that too. There are treatments that help with precisely that.

If the one who let you down has also frightened or hurt you, don't begin with trust. Begin with being safe. Open Get help now.` },
    ],
    faq: [
      { q: "How long does it take to trust again?", a: "There is no normal time. It depends on what happened and on what happens now. Months are common, and after a serious betrayal it may take a year or more." },
      { q: "Do I have to tell a new person what happened?", a: "Not at once, and not everything. \"I've been let down before, so I'm a bit careful\" is enough to begin with." },
      { q: "What if I never trust as easily as before?", a: "Perhaps you won't. Trusting with your eyes open is not worse than trusting with them closed." },
    ],
    references: [
      "Rousseau, D. M., Sitkin, S. B., Burt, R. S. & Camerer, C. (1998). Not so different after all: a cross-discipline view of trust. Academy of Management Review, 23(3), 393 to 404.",
      "Simpson, J. A. (2007). Psychological foundations of trust. Current Directions in Psychological Science, 16(5), 264 to 268.",
      "Lewicki, R. J., Polin, B. & Lount, R. B. (2016). An exploration of the structure of effective apologies. Negotiation and Conflict Management Research, 9(2), 177 to 196.",
    ],
  },
  {
    id: "infidelity-and-betrayal",
    category: 'relationships',
    subtopic: 'Trust and betrayal',
    title: "After infidelity",
    summary: "For the first days when nothing is real, for the long time after, and for the one who was unfaithful and wants to put it right.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open After a betrayal", to: "/tools?tool=after-betrayal" },
    sections: [
      { heading: "What it can feel like", body: `There was a before, and now there is an after. You may have found a message, or they told you, or someone else did. Since then you have hardly eaten. You are ice cold, and an hour later you want them to hold you. You go through old photographs and wonder what was true.

You may feel sick, shake, wake at three. Pictures come that you never asked for. You can't remember what you went to the shop for.

Many people react much as you do after a shock, because it is one. You are not going mad, and you are not weak.` },
      { heading: "The first days", body: `You don't have to decide anything now. Not whether you are leaving, and not whether you forgive.

1. Look after your body as if you were ill. Eat something small. Drink water. Lie down even if you don't sleep.
2. Tell one person. Choose someone who can listen without deciding for you. If you tell ten people while you are at your angriest, you may have to live with ten opinions later.
3. Get some space if you need it. They can sleep at a friend's house for a few days. It does not mean anything about the future.
4. Send nothing at night. Write it, and read it in daylight.
5. If you have had sex with them lately, get tested. It is a practical thing and it is quickly done.

If you think about hurting yourself, or about hurting somebody else, don't stay alone with it. Open Get help now.` },
      { heading: "How much do you want to know?", body: `You want to know everything, and every answer hurts. That is how it is for most people.

It can help to sort the questions. Some of them you need in order to decide: Is it over? How long did it go on? Who knows? Did you use protection? Others give you pictures that you can't get rid of again: what they did, where, what she was wearing.

Ask the first kind now. Write the other kind down and wait a week. If you still need to know, you can ask then. Nothing is lost by waiting, and what you have heard you can't unhear.` },
      { heading: "\"Was it my fault?\"", body: `No. There may have been things in your relationship that were not good, and that the two of you share. What they did about it, they chose alone. There were other things to do: say something, ask for help, leave.

You will probably compare yourself with the other person. It is hard not to. But people are unfaithful in happy relationships too, and with people who are less than what they have at home. It says much more about what was going on in them than about what you are worth.` },
      { heading: "If you want to try again", body: `Some couples don't get through it, and some do. Among those who do, it usually takes longer than either of them had thought. A year or two is not unusual.

Those who help couples after infidelity often talk about three parts. First the shock has to calm down. Then you need to understand how it could happen, without it being excused. Only then can you decide what you want.

What has to be there:

- It is over, with no "we're only friends".
- The one who was unfaithful answers the questions, also the fourth time.
- There is some openness for a while, which they offer and you don't have to beg for.
- You have times when you don't talk about it. Agree on half an hour in the evening, and then put it away.

You are allowed to try, and change your mind. You are allowed to leave, even if they do everything right.` },
      { heading: "If you were the one who was unfaithful", body: `If you want to put it right, it is mostly about being able to stay in the room.

End it completely, and say how you did it. Tell the truth, and all of it that they ask for. What comes out a bit at a time does more harm than what is said at once, because each time it starts again from the beginning.

Don't explain until you are asked why. Don't say, "It didn't mean anything." Don't ask when they will be over it. Your shame is real, but take it to a friend or a therapist. They can't both be hurt and comfort you.

And find out why, for your own sake. "I don't know" may be true today. It is not enough in the long run.` },
      { heading: "An example", body: `Helena found out in October. In November she threw his grandmother's dish at the wall, and then she glued it together, and cried over that too.

People wanted her to leave him, or to forgive him. She did neither. On the fridge she had a piece of paper that said "Not before March." Every time she had to decide, she looked at it.

Per slept in the study. He answered when she asked. One evening he said, before she had asked, "She rang today. I said she mustn't do it again. I wanted you to know." It was the first time that she had taken a whole breath.

In March she hadn't decided. But she took down the paper, because she no longer needed it.

This is a made-up example.` },
      { heading: "Children, family and the phone", body: `Children notice that something is wrong. They don't need to know what it is. "We've had a bad time, it's a grown-up thing, and it isn't because of you" is enough. Don't use them as messengers, and don't let them be the ones who comfort you.

Going through the phone at night gives you a minute of quiet and a worse tomorrow. If you find yourself doing it, tell them: "I looked. I need to hear something from you."

And be careful with publishing it. It feels good for an evening, and it stays there for years.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if after some weeks you still can't sleep or eat, if the pictures keep coming, if you can't manage work or the children, or if it reminds your body of something older.

A couples therapist can help you, whether you want to stay together or to part decently. Choose one who has worked with this before, and ask about it.

If there has been violence or threats in the relationship, don't go to couples therapy together. Get help on your own first. Open Get help now.` },
    ],
    faq: [
      { q: "Once unfaithful, always unfaithful?", a: "No. Some do it again, and many don't. What they do now, over many months, tells you more than the saying does." },
      { q: "Does it count if it was only messages?", a: "If it was hidden from you, and you would have minded, then something has been broken. You don't have to win a discussion about the word." },
      { q: "Am I stupid if I stay?", a: "No. And you are not cold if you go. The people who know best what it is like are the two of you." },
    ],
    references: [
      "Baucom, D. H., Snyder, D. K. & Gordon, K. C. (2009). Helping Couples Get Past the Affair. Guilford Press.",
      "Gordon, K. C., Baucom, D. H. & Snyder, D. K. (2004). An integrative intervention for promoting recovery from extramarital affairs. Journal of Marital and Family Therapy, 30(2), 213 to 231.",
      "Warach, B. & Josephs, L. (2021). The aftershocks of infidelity: a review of infidelity-based attachment trauma. Sexual and Relationship Therapy, 36(1), 68 to 90.",
      "Glass, S. P. (2003). Not \"Just Friends\". Free Press.",
    ],
  },
  {
    id: "wellbeing-relationships-love-dating-rejection-and-uncertainty",
    category: 'relationships',
    subtopic: 'Closeness and distance',
    title: "Dating, rejection and not knowing",
    summary: "For when they stop answering, when nobody will say what this is, and when you are tired of starting again.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"They haven't replied\" Moment", to: "/moments/no-reply" },
    sections: [
      { heading: "What it can feel like", body: `You had a good evening. They laughed at the right places, and said, "Let's do this again." That was on Thursday. Now it is Tuesday, and you know at what times they have been online.

Or you have been seeing each other for five months, and you don't know what to call it. When your friend asked, you said, "It's complicated." It isn't complicated. You just don't dare to ask.

Or you have deleted the app again. You have told the story of your job and your siblings so many times that you are bored by your own life.

Dating asks you to be open with strangers, and to take it lightly when it comes to nothing. That is a good deal to ask.` },
      { heading: "Why not knowing is so hard", body: `The mind would rather have bad news than no news. When there is a gap, it fills it, and it seldom fills it with something nice. "They're busy" becomes "They're tired of me" becomes "Everybody gets tired of me."

And when somebody answers now and then, with warmth one day and nothing for four, it gets a stronger hold on you than if they had been steadily kind. You start to work for it. It can feel like being very much in love. Sometimes it is mainly about waiting.` },
      { heading: "When somebody says no", body: `Being turned down hurts, physically too. People are made to belong somewhere, and a no gets under the skin even when you hardly knew them.

What makes it worse is what you make it mean. "They didn't want to see me again" is what happened. "I'm not someone people want" is something you have added.

They met you for two hours. They don't know how you are when a friend is ill, or how you laugh when you are really tired. They have said no to an evening, and to what they believed about it. Perhaps they had someone else in mind, or an ex, or a life that did not have room.

Be sad about it for a day. You had begun to hope, and that deserves a little sadness.` },
      { heading: "When they just stop answering", body: `Many people have had it happen, and many have done it. It is usually because the other person found it uncomfortable to say so, and chose the way that was easiest for them. It is not a message in code about you.

You may send one line, if you haven't already. "I liked meeting you. I take it that you don't want to go on, and that's all right. Take care." Then you have ended it yourself, and you don't have to go on waiting.

After that, no answer is an answer. You don't need to understand why in order to put it away.

If you are worried that something has happened to them, and you know somebody who knows them, ask. Otherwise don't go looking.` },
      { heading: "Asking what this is", body: `You are allowed to ask. You will not ruin something good by asking. You may find out sooner that it wasn't what you hoped for, and that is a different thing.

First find out what you want yourself. Then:

"I like you, and I've noticed that I'd like this to be something. How is it for you?"

Listen to what they say, and then to what they do. "I'm not ready for a relationship" means what it says. It does not mean, "Wait, and be wonderful." If someone is unclear for month after month, that is fairly clear.

It is not too much to want to know. People who want the same as you will be relieved that one of you said it.` },
      { heading: "Looking after yourself on the way", body: `- Have a life that is not waiting. Keep the evening with your friends, even if that message comes.
- Meet fairly soon. You can fall in love with somebody who exists only in your phone.
- Two people at a time is enough. More than that, and nobody is real.
- Notice how you are afterwards, and not only how charming they were. Were you yourself? Did they ask you anything?
- Take breaks before you hate it. A month without the apps is not giving up.
- Be one of those who say it. "I had a nice time, but I don't feel it's going further." It takes a minute, and it makes dating a bit better for everyone.` },
      { heading: "Keeping safe", body: `Meet in a public place the first times, get there and home by yourself, and tell a friend where you are. Your address can wait.

Someone who pushes when you say no, who wants to know where you are all the time, or who says after a week that you were made for each other and that they can't live without you, is going too fast. It may feel wonderful. Slow down and see what they do about it.

Never send money to somebody you have not met, whatever has happened to them. And if somebody threatens to share pictures of you, don't pay. Keep the messages, tell somebody and report it. It is they who have done something wrong.` },
      { heading: "An example", body: `Nadia had written to him on Friday and again on Sunday, a picture of a dog with a hat. Nothing. On Monday evening she had the phone in the bathroom with her.

Her flatmate knocked. "What do you know?" she asked through the door. "That he's read it," said Nadia. "And what else?" Nadia thought. She knew that he liked olives, and that he had been late.

She wrote, "I don't think this is going anywhere, and that's okay. Have a good spring!" Then she gave the phone to her flatmate until ten o'clock. They ate toast. She was sad, and not in the way she had been sad on Sunday.

He answered on Thursday, as it happens. She didn't.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to somebody if a no throws you off balance for weeks, if you avoid meeting people although you long to, or if you say yes to things you don't want so as not to be left. A therapist can help with that, and it is a very common reason to come.

If somebody has made you do something you did not want, it was not a bad date. It was not your fault, and there is help, also if it was a long time ago. Open Get help now.` },
    ],
    faq: [
      { q: "How long should I wait for an answer?", a: "There is no rule. But if you have written last, twice, it is their turn." },
      { q: "Is there something wrong with me since it never leads to anything?", a: "Most first meetings lead nowhere, for nearly everyone. If the same thing happens every time at the same point, it may be worth looking at with someone who knows you." },
      { q: "Should I play it cool?", a: "You will then be chosen by somebody who likes the cool version. It is tiring to be that person in the long run." },
    ],
    references: [
      "Leary, M. R. (2015). Emotional responses to interpersonal rejection. Dialogues in Clinical Neuroscience, 17(4), 435 to 441.",
      "LeFebvre, L. E., Allen, M., Rasner, R. D., Garstad, S., Wilms, A. & Parrish, C. (2019). Ghosting in emerging adults' romantic relationships: the digital dissolution disappearance strategy. Imagination, Cognition and Personality, 39(2), 125 to 150.",
      "Mikulincer, M. & Shaver, P. R. (2007). Attachment in Adulthood: Structure, Dynamics, and Change. Guilford Press.",
    ],
  },
  {
    id: "intimacy-and-closeness",
    category: 'relationships',
    subtopic: 'Closeness and distance',
    title: "When closeness or sex becomes difficult",
    summary: "Wanting different amounts, pain, worry and long breaks are common. What tends to help, and how to talk about it without anybody losing face.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Talk about sex and closeness", to: "/tools?tool=intimacy-talk" },
    sections: [
      { heading: "What it can feel like", body: `You go to bed a little before them, or a little after. You have stopped stroking their back, because it might be taken as an invitation. Nobody has said anything about it. It has been since the summer.

Or you are the one who has given up asking, because you can't bear that little pause before they answer.

Or you want to, and your body doesn't. Or it hurts. Or your head is at work the whole time.

Hardly anyone talks about it, and so everyone thinks that they are the only ones. In a large British study of people who had had sex in the past year, about half of the women and four out of ten of the men had had some trouble with it that lasted three months or more.` },
      { heading: "It is often not about desire", body: `When sex disappears, people tend to think that love has gone too, or that they are no longer attractive. Usually there is something else, and often several things at the same time:

- Tiredness, small children, stress, money
- Illness, pain, hormones, the time after a birth, the menopause
- Medicines. Some antidepressants and blood pressure pills, among others, can affect desire
- Drink or other substances
- Being low or anxious
- Something between you that hasn't been said
- Something that was done to you once, and that your body remembers

So begin with what is going on in the rest of life. And don't stop a medicine on your own. Tell the doctor. There is often something that can be changed.` },
      { heading: "Two ways of wanting", body: `Some people want to, and then begin. For others it is the other way round: they don't feel like it, they begin with something pleasant, and the wanting comes along. Both are normal, and both can be found in the same person at different times.

If you are the second kind and wait until you feel like it, you can wait for a long time. That does not mean that you should do things that you don't want to. It means that the question may be "Would I like to lie close for a bit and see?" and that "and then not go on" has to be a perfectly good answer.

When two people want different amounts, neither of them is wrong. The one who wants more is not demanding, and the one who wants less is not broken.` },
      { heading: "Talking about it", body: `Not in bed, and not just after a no. Go for a walk.

Begin with something good. "I like it when you hold my hand in the car." Then yourself: "I've missed being close to you, and I haven't known how to say it without it sounding like criticism."

Ask, and be able to take the answer. "What is it like for you?" "Is there something you'd like more of, or less of?" "Is there anything that hurts?"

If you get embarrassed, say so. "This is awkward" helps more than you would think. Couples who can talk about sex tend to be happier with it, and it does not have to be well put.

And don't make it into one big talk. Ten minutes, and then you can talk about something else.` },
      { heading: "Take the pressure off", body: `When every touch may lead to sex, people stop touching. So separate them.

Agree that for two weeks it is not going to lead to anything. Then you can lie close, be stroked, sleep back to back, kiss in the kitchen, and nobody needs to wonder what comes next. Sex therapists often begin like this. It takes away the exam.

After that, go slowly. Say what feels nice. Give it a time if you have to. It sounds unromantic, and you also make a date for dinner.

Don't count. How often other people have sex says nothing about you, and in studies more is not always better. What matters is whether you are both content with how you have it.` },
      { heading: "When it hurts, or the body won't", body: `Pain during sex is not something you should put up with. There is usually a reason, and it can often be treated. Stop when it hurts, and see a doctor. If you are not taken seriously the first time, go to another.

Trouble with getting or keeping an erection is common, and everyone has it at times. If it happens often, see a doctor, and not only for the sake of sex. It can be an early sign of something with the heart or the blood vessels. Be careful with pills from the internet.

Worrying about it happening again is often what makes it happen again. So say it aloud, and do something else that is nice. A body that is being watched does not do well.` },
      { heading: "Yes, and no", body: `You never owe anyone sex. Not because you are married, because it is a long time ago, because you said yes earlier, or because they will be in a bad mood.

A yes that comes after someone has sulked, begged or threatened is not a yes. If you go along with it to keep the peace, it is time to talk to someone outside the relationship. If you have been forced, it was an assault, also when it was your partner. Open Get help now.

And if you hear a no, take it well. "Okay. Come here anyway." A yes is worth more when a no was safe to say.` },
      { heading: "An example", body: `Karin and Lars had been married for twenty-six years. After her operation they had slept in separate rooms, because she needed space. That was two winters ago. She could hear him snore through the wall.

She didn't dare to say anything about sex. One evening she said, "I miss your feet." He looked at her. "They're cold," he said. "I know," said Karin.

He moved back in with his pillow. For a long time that was all there was, cold feet and his hand on her hip. In the spring she told him what had hurt, and why she had been afraid, and that she wanted to ask the doctor about it. He came with her and sat in the corridor.

This is a made-up example.` },
      { heading: "When to look for more support", body: `See a doctor if there is pain, bleeding, a change that came suddenly, or trouble that won't go away. See a sex therapist or a couples therapist if you have got stuck and it has become something that you both walk around.

If you have been through abuse, a therapist who knows about that can go slowly with you. You don't need to tell everything for it to help.

And if you are both fine with little sex, or none, there is nothing that needs to be fixed. Some people have never felt much desire, and that is one way of being.` },
    ],
    faq: [
      { q: "Will it come back by itself?", a: "Sometimes, when what was weighing on you lets go. If a silence has settled around it, it usually needs someone to say something first." },
      { q: "Is it wrong to watch porn?", a: "People think differently about it. It is worth talking about if it is hidden, if it takes the place of each other, or if you can't stop." },
      { q: "What if I don't find them attractive any more?", a: "It can change with the mood between you, and it can come back when you see each other in a new light. If it does not, you deserve to think about it honestly, perhaps with a therapist." },
    ],
    references: [
      "Mitchell, K. R. et al. (2013). Sexual function in Britain: findings from the third National Survey of Sexual Attitudes and Lifestyles (Natsal-3). The Lancet, 382(9907), 1817 to 1829.",
      "Muise, A., Schimmack, U. & Impett, E. A. (2016). Sexual frequency predicts greater well-being, but more is not always better. Social Psychological and Personality Science, 7(4), 295 to 302.",
      "Basson, R. (2000). The female sexual response: a different model. Journal of Sex and Marital Therapy, 26(1), 51 to 65.",
      "Mallory, A. B. (2022). Dimensions of couples' sexual communication, relationship satisfaction, and sexual satisfaction: a meta-analysis. Journal of Family Psychology, 36(3), 358 to 371.",
    ],
  },
  {
    id: "healthy-vs-unhealthy-relationships",
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    title: "Healthy, unhealthy or unsafe",
    summary: "How to tell the difference between a hard time, a relationship that is bad for you, and one that is dangerous. And what to do about each.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Get help now", to: "/get-help" },
    sections: [
      { heading: "If you are afraid right now", body: `If you are in danger, call your local emergency number. If you can't talk, go somewhere where there are other people: a shop, a neighbour, a staircase.

If you are not in danger this minute, but are often afraid at home, Get help now has people you can ring, and it costs nothing to talk. You don't have to have decided anything, and you don't have to be sure that it is "bad enough".

If someone goes through your phone, read this somewhere else, or on another person's phone, and remember that the page may be visible in the history.` },
      { heading: "What it can feel like", body: `You are wondering, or you would hardly be reading this. Maybe a friend said something. Maybe you read a list somewhere and could tick three of the boxes, and then you thought of everything that is good.

It is hard to see from the inside. It seldom begins badly, it is seldom bad every day, and the person who hurts you may also be the one who knows how you like your eggs. You can love someone and be afraid of them.

So don't ask only, "Is it that bad?" Ask, "What am I like when I hear their key in the door?"` },
      { heading: "What is healthy", body: `No one is like this all the time. But most of it should be there, most of the time, for both of you:

- You can say what you think, and disagree, without paying for it afterwards.
- You have your own friends, your own money or a say in it, and your own time.
- You are glad when something goes well for the other.
- A no is a no, the first time.
- When someone has done something wrong, they say so, and it changes.
- You are more yourself with them, and not less.

Healthy couples argue, get bored and are sometimes unfair. What makes it healthy is that both of you have room.` },
      { heading: "What is unhealthy", body: `There is no fear here, but it is not good for you. You quarrel in ways that leave marks. One of you carries everything. You lie so as not to have to discuss it. Someone drinks too much, or you bring out the worst in each other.

It can get better, if both of you want that and do something about it. Talk about it when it is calm, and be exact about what has to change. Get help from a couples therapist. Give it a date, when you will look at whether anything has happened.

It is also allowed to end a relationship that isn't dangerous. "It isn't good for me" is reason enough.` },
      { heading: "What is unsafe", body: `Here one person has power, and the other one adapts. It doesn't need to have come to blows. Look at the whole pattern, and not only at single events.

- They decide whom you see, what you wear, what you spend, when you sleep.
- They follow your phone or where you are, and you have to account for your time.
- They make you small in front of others or alone, and say that it was a joke.
- They blame you for what they do. "Look what you made me do."
- They threaten: to take the children, to tell your secrets, to hurt you, a pet or themselves.
- They destroy things, drive dangerously to frighten you, block the door.
- They make you have sex when you don't want to.
- They have hit, pushed or held you. If someone has ever put their hands around your neck, it is very dangerous, even if there were no marks. See a doctor, and tell somebody who works with this.
- Afterwards they are sorry and lovely, and it is like the beginning again. And then it isn't.

It can happen to anyone: to men and women, in same-sex couples, to the young and the old, and to people who are strong everywhere else. It is never because of something you did.` },
      { heading: "What doesn't help", body: `If it is unsafe, you can't make it better by being calmer, by explaining better, or by loving more. Trying is what most people do, for a long time, and it isn't stupid. But the one who does it is the one who has to change it.

Don't go to couples therapy together as long as you are afraid. What you say there, you may have to pay for at home.

And don't tell them that you are thinking of leaving before you have spoken with somebody who knows about this. The time around leaving is often the most dangerous. It is a reason to plan it, and not a reason to stay.` },
      { heading: "Three things you can do now", body: `1. Tell one person. "I'm not all right at home. You don't need to do anything now, but I want you to know."
2. Ring a helpline, and say as much or as little as you like. They are used to people who are not sure.
3. Think about what you would need to take with you if you had to go quickly: identity papers, money, medicine, keys, a charger, something for the children. If it is safe, put it with somebody you trust.

Theralink has an exercise called "A safety plan". Nothing that you write in it is saved.` },
      { heading: "An example", body: `Sunniva's husband had never hit her. She said that to her sister, and she heard how it sounded.

Her sister didn't say, "Leave him." She asked, "What would happen if you stayed for dinner?" Sunniva looked at the clock. He knew how long the drive took. She began to explain that he only worried about her, and then she stopped.

"I don't know what would happen," she said. "I never do."

She drove home that evening. But her passport stayed in her sister's desk, and on Monday, in the car park at work, she rang a number. The woman at the other end said, "You're not the first one to start with 'he's never hit me'."

This is a made-up example.` },
      { heading: "If you recognise yourself as the other one", body: `If it is you who shouts, checks, threatens or hits, it is good that you read on to here. It is you who can stop it. Being stressed, jealous or drunk may explain something, but not excuse it.

Leave the room before it happens. Tell a doctor or a helpline what you have done, in plain words. There is treatment for people who use violence, and it is made for those who want to stop. Do it even if the other person has said that it is fine now.` },
      { heading: "If it is somebody you know", body: `Ask when you are alone with them. "I'm a bit worried about you. Are you all right at home?" Believe what they say. Don't tell them what to do, and don't talk to the other person about it.

They may not leave, or they may go back. Don't give up on them. "I'm here whatever you decide, and I'm not angry" may be what makes them ring one night. If a child is in danger, you have to tell somebody who can protect it.` },
    ],
    faq: [
      { q: "Is it abuse if there is no violence?", a: "It can be. Being controlled, threatened and made small over time does serious harm, and in many countries it is against the law." },
      { q: "What if they say they will hurt themselves if I go?", a: "Take it seriously and call for help for them. It is not your task to stay in order to keep them alive." },
      { q: "What if it was only once?", a: "Tell somebody about it. Once is enough for you to be allowed to take it seriously, and to get advice." },
    ],
    references: [
      "World Health Organization (2021). Violence Against Women Prevalence Estimates, 2018.",
      "Stark, E. (2007). Coercive Control: How Men Entrap Women in Personal Life. Oxford University Press.",
      "Dutton, M. A. & Goodman, L. A. (2005). Coercion in intimate partner violence: toward a new conceptualization. Sex Roles, 52(11 to 12), 743 to 756.",
      "Glass, N. et al. (2008). Non-fatal strangulation is an important risk factor for homicide of women. Journal of Emergency Medicine, 35(3), 329 to 335.",
    ],
  },
  {
    id: "codependency",
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    alsoIn: [{ category: 'addiction-and-recovery', subtopic: 'Family and friends' }],
    title: "Losing yourself in someone else",
    summary: "When you know exactly how they are feeling and have no idea how you are. How it happens, and how to care for someone and still be there yourself.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Boundary builder", to: "/tools?tool=boundary-builder" },
    sections: [
      { heading: "What it can feel like", body: `You hear from the way they put their keys down what kind of evening it will be. You have already changed your plans.

You know what they have eaten, whether they have slept, whom they have quarrelled with. If someone asks how you are, you answer with how they are. If someone asks what you would like to do on Saturday, there is a small silence inside you.

And you are tired. You may be angry as well, and ashamed of it, because they have a hard time and you are only the one who helps.` },
      { heading: "What people mean by it", body: `It is often called codependency. The word came from families where somebody drank, and it is used for a great many things now. It is not a diagnosis, and researchers do not agree on exactly what it covers. But those who describe it usually mention the same things: you put the other person's needs first as a habit, you feel responsible for how they are, and you have lost contact with who you are yourself.

There is nothing wrong with caring a lot. Loving someone who is ill, and being there, is not codependency. Ask instead: do I choose this, and could I stop for a day without the world ending? Is there still a me in it?` },
      { heading: "How it begins", body: `For many people it began early. Somebody in the house drank, was ill, or was unpredictable, and you became the one who kept an eye on things. You got good at it. You were told how grown up you were.

For others it began with love for a person who got ill or became dependent on something. First you did a little. Then you did what they could no longer do. Then what they could have done themselves. There was no day when you decided it.

It gives you something, too. You are needed. As long as you are needed, nobody leaves you. And you don't have to feel what you feel yourself, because you haven't got the time.` },
      { heading: "What it costs", body: `- You: your sleep, your friends, your money, your body. Relatives of people with addiction often become ill from it themselves.
- Them: when somebody always picks up what they drop, they don't find out that it falls.
- The two of you: it becomes a parent and a child, or a nurse and a patient. It is hard to be lovers, or sisters, in that.

It is important to say this clearly: if somebody drinks, uses or is ill, you did not cause it, and you can't cure it. You can influence it a bit. But you are not the reason.` },
      { heading: "Helping, or taking over?", body: `When you are about to do something for them, stop for a second and ask three things:

1. Can they do it themselves, perhaps more slowly or worse than I would?
2. Did they ask?
3. What happens if I don't, and is it dangerous or just uncomfortable?

If it is dangerous, do it. If it is uncomfortable, try not to.

Driving someone to the doctor is helping. Ringing their boss to say that they have the flu, when they haven't, is taking over. Listening is helping. Going round for three days making sure that no one says anything that could upset them is taking over.` },
      { heading: "Finding yourself again", body: `Start ridiculously small. You are out of practice.

- Ask yourself three times a day, "What do I want right now?" Water. To sit down. To be left alone. Do it, if it can be done.
- Decide something without asking: what you will have for dinner, what you will listen to.
- Take back one thing that used to be yours. A choir, a friend, Sunday mornings.
- Tell one person how it is for you, and when they ask about the other, say, "Just now I'd like to talk about me."
- Say a small no. "I can't tonight." You needn't explain.

You will feel selfish. That is not a sign that you are doing something wrong. It is what it feels like when you do something that you are not used to doing.` },
      { heading: "What you can say", body: `You don't need to stop loving them, or give them an ultimatum. Say what you are going to do, and not what they must do.

"I love you, and I won't ring work for you any more."

"I'll gladly go with you on Thursday. I'm not going to lie awake waiting for you tonight."

"I'm going to my sister's on Sundays from now on. I'll be back at six."

They may be angry, or hurt, or worse for a while. People around you were used to the old you. Say it again, in the same words, and keep to it. Choose only limits that you can keep.

If you are afraid of what they will do when you set a limit, talk to somebody first. Open Get help now.` },
      { heading: "An example", body: `For nine years Margit had poured out bottles. She knew eleven places in the house. Then she found a twelfth, behind the paint, and sat down on the floor of the garage.

She didn't pour it out. She put it on the kitchen table, and went to bed.

At the meeting for relatives on Thursday she said that she felt as if she had let him down. A man with a beard asked her what she liked doing. She opened her mouth and shut it again. "I used to swim," she said at last. It was as though she was talking about somebody she had once shared a flat with.

Her husband still drinks. He has rung the clinic once and hung up. On Tuesdays and Fridays Margit's swimsuit hangs in the bathroom, dripping.

This is a made-up example.` },
      { heading: "When to look for more support", body: `There are groups for relatives of people with addiction in most countries, and many of them online. You don't need to say anything the first time. It does you good to hear somebody else tell your story.

A therapist can help you if you no longer know what you feel, if you are exhausted or low, or if this keeps happening, with new people. There is also help for families that works with how you can support somebody without going under yourself.

And if you think about hurting yourself, or if you think that they would be better off without you, tell somebody today. Open Get help now.` },
    ],
    faq: [
      { q: "Am I letting them down if I do less?", a: "You are giving back what is theirs. You can still be warm, and there. Many people find that they have more love to give when they are not worn out." },
      { q: "Do I have to leave?", a: "No. Some people do, and others stay and live differently. Get yourself back first. Then you will see more clearly." },
      { q: "What if something happens to them because I said no?", a: "It is a heavy fear, and many carry it. If there is real danger, get help for them. But you can't be awake for the rest of your life, and it isn't you who decides what they do." },
    ],
    references: [
      "Dear, G. E., Roberts, C. M. & Lange, L. (2004). Defining codependency: a thematic analysis of published definitions. In S. Shohov (Ed.), Advances in Psychology Research, Volume 34 (pp. 189 to 205). Nova Science Publishers.",
      "Bacon, I., McKay, E., Reynolds, F. & McIntyre, A. (2020). The lived experience of codependency: an interpretative phenomenological analysis. International Journal of Mental Health and Addiction, 18(3), 754 to 771.",
      "Orford, J., Velleman, R., Natera, G., Templeton, L. & Copello, A. (2013). Addiction in the family is a major but neglected contributor to the global burden of adult ill-health. Social Science and Medicine, 78, 70 to 77.",
    ],
  },
  {
    id: "why-breakups-hurt",
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: "The first weeks after a breakup",
    summary: "Why it hurts in the body, what gets you through the worst hours, and what to do about contact, shared friends and the things left behind.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"After a breakup\" Moment", to: "/moments/heartbreak" },
    sections: [
      { heading: "What it can feel like", body: `You wake up, and for two seconds everything is as usual. Then you remember.

The coffee is in the cupboard on the shelf that was theirs. Somebody says something funny, and you reach for the phone to tell them, and stop. Your chest hurts, really hurts. You can't eat, or you eat standing up, at night.

People say that there are plenty of others. You don't want others. You want Tuesday back.` },
      { heading: "Why it hurts so much", body: `When you live close to someone, your body begins to count on them. You sleep to the sound of their breathing. They are in your plans for tonight and for when you are seventy. When they go, everything that leaned on them loses its balance.

Researchers who have looked at the brains of people who had just been left found activity in areas that are also involved in craving, and in physical pain. So when you can't stop wanting to write to them, you are not weak. Something in you has been cut off from what it is used to getting.

And you lose more than a person. You lose someone who knew what you meant, a place to celebrate Christmas, a future that you had already begun to furnish.

It hurts if you were the one who left, too. You can miss someone and be certain. And you may feel that you have no right to be sad. You do.` },
      { heading: "The worst hours", body: `They are often the same: when you wake up, when you come home, when it gets dark, and on Sundays. That is useful, because then you can prepare for them.

Write down your two worst hours and decide beforehand what you will do in them. Not something that is good for you. Something that can be done. "At six I ring my brother, and he's allowed to talk about his car." "On Sunday I go to the swimming pool at ten, whatever I feel like."

Sleep on the other side of the bed, or in the middle. Change the sheets. Put the radio on. Small things, and they make a difference.` },
      { heading: "Only look after the basics", body: `For the first weeks, these are enough:

1. Eat something three times a day. Toast counts.
2. Get up at about the same time.
3. Go out once a day.
4. Talk to one person who is not them.
5. Be careful with drink. It gives you two easier hours, and then it comes back with interest, and with your phone in its hand.

Everything else can wait. Don't make any big decisions that you can put off. And don't set a date for when you have to be over it.` },
      { heading: "To write or not to write", body: `The pull to write is strongest at night. It usually gives you one of two things: no answer, or an answer that you will read forty times.

For most people it is easier to have no contact for a while. Say it, if you can: "I need not to hear from you for some time. It isn't to punish you." Mute them, so that you don't have to decide it every day. Ask a friend to tell you if there is something you really need to know.

If you have children, a home or a job together, keep to what is practical: short, friendly messages about one thing. Nothing after nine in the evening.

If you have written anyway, you have written. You are not back at the start. Don't send another to explain the first.

If they keep writing after you have asked them to stop, or turn up, or threaten you, keep the messages and get help. Get help now shows you who to ring.` },
      { heading: "What to do with everything else", body: `The things: put them in a box, and put the box where you can't see it. You don't have to throw anything away while you're angry, or while you're crying.

The friends: you don't need to share them out. Say, "You can see us both. But don't tell me how they are."

The pictures on your phone: move them to a folder. They will be there when you can laugh at the one with the tent.

The question "Why?": you may never get an answer that is good enough. Sometimes the other person doesn't know it themselves. Write your own, one that you can live with for now. You can change it later.` },
      { heading: "How it gets better", body: `It doesn't go in a straight line. You have a good day and think that it is over, and then somebody is wearing the same perfume on the bus. That isn't a step backwards. That is what it is like.

People tend to believe that it will last longer than it does. In a small study of students, people got over a breakup in about half the time they had expected. It varies a great deal, and it may take much longer after a long relationship.

One day you will notice that you have gone a whole morning without thinking about it. You may even be a bit sad about that.` },
      { heading: "An example", body: `For the first ten days Yusuf slept on his sister's sofa. On the eleventh he went home. The toothbrush was there. He stood and looked at it as if it might say something.

His worst hour was seven, when they used to cook. So at seven he went to the launderette, where it was warm and somebody was always quarrelling about a dryer. He had no washing with him the first time. The woman who worked there asked if she could help, and he said no, he was only going to sit for a bit. "That's what that bench is for," she said.

He went there for three weeks. After that he sometimes forgot.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if after several weeks you still can't sleep, eat or work, if it is getting worse and not better, or if you drink or take something to get through the evening. A breakup can set off a depression, and that can be treated.

If you think that life is not worth living without them, don't be alone with that thought tonight. Ring someone, or open Get help now. It is a feeling that is enormous just now, and it does not stay like that.

If you miss somebody who hurt you, that does not mean you should go back. Talk to somebody who knows about it.` },
    ],
    faq: [
      { q: "Can we be friends?", a: "Perhaps, later. If you are hoping that it will turn into something more, it isn't friendship yet." },
      { q: "Should I start dating to get over it?", a: "It can be nice, and it can make you lonelier. See how you feel the morning after. There is no rule about how long you have to wait." },
      { q: "Is it normal to dream about them?", a: "Yes, very. It doesn't mean that you made a mistake." },
    ],
    references: [
      "Fisher, H. E., Brown, L. L., Aron, A., Strong, G. & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1), 51 to 60.",
      "Kross, E. et al. (2011). Social rejection shares somatosensory representations with physical pain. Proceedings of the National Academy of Sciences, 108(15), 6270 to 6275.",
      "Sbarra, D. A. & Emery, R. E. (2005). The emotional sequelae of nonmarital relationship dissolution: analysis of change and intraindividual variability over time. Personal Relationships, 12(2), 213 to 232.",
      "Eastwick, P. W., Finkel, E. J., Krishnamurti, T. & Loewenstein, G. (2008). Mispredicting distress following romantic breakup: revealing the time course of the affective forecasting error. Journal of Experimental Social Psychology, 44(3), 800 to 807.",
    ],
  },
  {
    id: "how-to-stop-thinking-about-someone",
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: "When you can't stop thinking about someone",
    summary: "An ex, someone you can't have, or someone who doesn't know it. Why the mind goes on, and how to let it have a little less room.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Try the \"I can't stop thinking about them\" Moment", to: "/moments/thinking-about-them" },
    sections: [
      { heading: "What it can feel like", body: `You are at work, you are reading an email, and you have been reading it for ten minutes, because in your head you are having a conversation with someone who isn't there. You are very good in it. They say just the right thing.

It may be someone you were with. It may be a person you have never been with: a colleague, a friend's husband, somebody you met for three days in June. It may be someone who doesn't know it.

And you are tired of it. You have told yourself to stop. You have told yourself many times.` },
      { heading: "Why \"stop\" doesn't work", body: `In a well-known study, people were asked not to think about a white bear. They thought about it more than once a minute, and afterwards they thought about it more than those who had been allowed to from the start. In order not to think of something, you have to keep checking that you aren't.

So you can't throw the thought out. You can stop giving it dinner.

It also keeps coming because it is unfinished. Something that got a proper ending lets go of us more easily than something that only stopped. And hope feeds it best of all: a like, a maybe, a look. A tiny bit now and then is enough to keep it going for months.` },
      { heading: "What feeds it", body: `Be honest, and see which of these you do:

- Look at their page, or a friend's, where they may turn up
- Go past the place where they usually are
- Talk about them every time you meet your friends
- Listen to those songs
- Keep up a small contact "just to be friends"
- Read old messages
- Imagine how you will meet by chance, and what you will have on

You don't need to stop all of it. Choose the one that gives you most afterwards, in the bad way. For many it is the looking. People who keep an eye on their ex online tend to have a harder time getting over them.

Mute is enough. You don't have to make a point of it.` },
      { heading: "Seeing the whole person", body: `When we long for someone, we edit. Out goes the time they forgot your birthday, and how you felt in the car on the way home. What is left is a sort of advertisement.

Write a list of two kinds. What you truly miss. And what was hard, or what you didn't get. Be fair, and be exact. Not "He was selfish", but "He never asked how it had gone with Mum."

If you never were together, write: "What do I actually know about them?" Often it is surprisingly little. The rest you have made up yourself, and made it well.

Studies suggest that thinking about the other person's less good sides can take some of the strength out of being in love. It may also make you sad or angry for a while. So have something nice planned for afterwards.` },
      { heading: "What is it that you miss?", body: `Often it is not only them. It is what you were when you were with them: funny, chosen, twenty-six. Or it is something that is lacking now: someone to tell things to, being touched, being looked forward to.

Ask, "If I had what I dream about, what would I have then that I haven't got today?"

That part you can do something about. Not all of it, and not tonight. But being looked forward to can be found at a choir practice. Being touched can be a massage, a friend who hugs properly, a dog.` },
      { heading: "Giving the thoughts a place", body: `1. Set aside ten minutes a day, at the same time, not in bed. Then you are allowed to think about them, write, cry, look at one picture.
2. When they come at other times, say, "Yes. At half past five." And go back to what you were doing. You will have to do it forty times to begin with.
3. When the time is over, get up and do something that needs your hands or your legs.
4. At night, when it is worst: put the light on, write down the thought in one line, and read something that you have read before.

You are not trying to win. You want it to take up half the day instead of the whole day, and then an hour.` },
      { heading: "An example", body: `Bea had never kissed him. They had sat next to each other at a conference, and had talked until the staff began to put the chairs on the tables. He lived in Ghent with someone called Lotte. It had been seven months.

When she wrote down what she knew about him, it came to nine lines. One of them was "has a green scarf".

Then she wrote down how she had been that evening. That was a whole page. She had been quick, and had argued for something, and someone had written it down. At home nobody had asked her what she thought for a long time, and she hadn't either.

She signed up for an evening course. She thinks about the green scarf now and then, mostly when it is windy.

This is a made-up example.` },
      { heading: "When you see them every day", body: `It is harder if it is a colleague, a neighbour or the other parent of your child. Then it isn't the distance that you can change, only what you do with it.

Be friendly and brief. Keep to what it is about. Choose another way to the coffee, and someone else to eat lunch with. Don't tell them how you feel just to get rid of it, unless you want an answer and can bear a no.

If they are with someone, or you are, then it does not mean that you are a bad person. You don't choose whom you think about. You choose what you do.` },
      { heading: "When to look for more support", body: `Talk to a therapist if it takes up most of your day after several months, if you can't work or sleep, if you have lost interest in everything else, or if you do things that you don't want to, such as following them, or writing when they have asked you not to. If they have asked you to stop, stop, and get help with what it feels like.

If the thoughts are about someone who has hurt you, and they come as pictures or nightmares, it may be a reaction to something frightening. There is good treatment for that.

If you don't want to live without them, open Get help now and talk to someone today.` },
    ],
    faq: [
      { q: "How long will it last?", a: "It varies a lot. It tends to get shorter when nothing feeds it. If you have no contact and don't look, most people notice a difference within some weeks." },
      { q: "Does it mean that we were meant for each other?", a: "It means that they matter to you, or that what they stood for does. You can think about somebody all the time who would not be good for you." },
      { q: "Is it unfair to my partner?", a: "Thoughts are not being unfaithful. If you do something to keep them going, and hide it, it is worth asking yourself what you are missing at home." },
    ],
    references: [
      "Wegner, D. M., Schneider, D. J., Carter, S. R. & White, T. L. (1987). Paradoxical effects of thought suppression. Journal of Personality and Social Psychology, 53(1), 5 to 13.",
      "Marshall, T. C. (2012). Facebook surveillance of former romantic partners: associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10), 521 to 526.",
      "Langeslag, S. J. E. & Sanchez, M. E. (2018). Down-regulation of love feelings after a romantic break-up: self-report and electrophysiological data. Journal of Experimental Psychology: General, 147(5), 720 to 733.",
    ],
  },
  {
    id: "rebuilding-after-a-breakup",
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: "Finding yourself again after a breakup",
    summary: "When the worst is over and it is mostly quiet. Who you are without them, what you take with you, and how to know if you are ready.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Remember the whole relationship", to: "/tools?tool=breakup-whole-picture" },
    sections: [
      { heading: "What it can feel like", body: `You no longer cry on the bus. You have moved the furniture. People have stopped asking, and that is all right, for the most part.

But on Saturday morning you stand in the shop and don't know what kind of cheese you like. You always bought the one that they liked. It is only cheese. You stand there for quite some time.

This is a different phase from the first one. Then it was about getting through. Now it is about what there is on the other side.` },
      { heading: "Why you feel a little blurred", body: `When two people are close, they grow into each other. You got their friends, their words, their way of folding towels. You thought of yourself as "we". Research on breakups has found just this: afterwards people are less sure of who they are, and that uncertainty is a large part of what hurts.

So if you feel that you don't quite know who you are, nothing has gone wrong. Part of what you called "me" was made by two people, and now you are sorting it.

It is a bit like going through a wardrobe. This is mine. This was theirs, but it suits me, and I'll keep it. This I have never liked.` },
      { heading: "Three lists", body: `Take half an hour, and something nice to drink.

1. What I put away. What did you use to do, like or believe before, or during, that there wasn't room for? The guitar, the friend they didn't like, sleeping with the window open.
2. What I got. What did you learn with them that you want to keep? Perhaps you can make a real risotto now. You don't need to give it back.
3. What I'm glad to be rid of. You are allowed to write this one too, also if you loved them.

Choose one thing from the first list and do it this week, in a small way. It doesn't need to feel like you straight away. You are trying things on.` },
      { heading: "What was it that happened?", body: `You need a story about it that you can live in. To begin with it is usually one of two: "It was all my fault" or "They were a monster." Both are easy to tell, and both keep you there.

Try writing it as somebody would who was fond of you both. What was good? What was hard from the beginning? What did they do, and what did you do? When did you know it?

Then finish this sentence: "Next time I want to…" One thing that you want to do yourself. Not what they must be like.

Don't spend months on it. When you have a version that makes you a bit wiser and not a bit smaller, it's finished.

If they hurt or frightened you, then don't look for your part in that. There isn't one.` },
      { heading: "Days that are only yours", body: `An empty weekend can be frightening. Put one thing into it that you are looking forward to, and one that gets you out of the door. Leave the rest empty.

Do something for the first time without them: the café, the cinema, a night away. The first time is usually strange. The second time it is a cinema.

Look up the people you lost sight of. Most of them will be happier than you think. "I've been bad at keeping in touch. Do you want to get a coffee?" is all you need to write.

And do something where you aren't the one who has just been through a breakup. A course, a team, helping somebody else with something. It's a relief to be someone who is merely bad at pottery.` },
      { heading: "The setbacks", body: `They find someone new. It is their birthday. You find a note in a winter coat.

It can throw you right back, and it usually passes faster than last time. Have a plan for it: whom you will ring, what you will do for the rest of the day, and what you won't do (look at pictures of the new person at midnight).

If you get jealous of someone whom you no longer even want, you are in good company. It is about being replaced, and not about wanting them back.` },
      { heading: "Are you ready for someone new?", body: `You don't have to be finished. Nobody is. But ask yourself:

- Can I have a nice evening alone?
- Could I talk about my ex for two minutes, and then about something else?
- Do I want to get to know someone, or do I want it to stop hurting?
- Would I dare to say no to someone who was almost right?

If you can say yes to most of it, try. If not, then it's not bad to wait. And it isn't wrong to find that you like it as it is. Some of those who get out of a relationship that wasn't good for them find that they have grown by it.` },
      { heading: "An example", body: `After Paul, Ioana bought a yellow lamp. He would have hated it. For some days she thought it was a statement, and then that it was ugly, and then she noticed that she read under it every evening.

She had not read for four years. She didn't know when she had stopped. He had never said anything. It was only that the television was on.

In May she met somebody at a friend's, and he asked what she did when she wasn't working. She had dreaded that question. "I read," she said, "and I've got a horrible lamp."

This is a made-up example.` },
      { heading: "When to look for more support", body: `If it has been more than half a year, and it still feels as it did at the beginning, or if you have no wish to see people or do anything you used to like, talk to a doctor or therapist. It can be a depression, and then it isn't enough to pull yourself together.

A therapist can also help if this is the third time that it has ended in the same way, and you want it to be different.

If you were controlled or hurt in the relationship, it can take longer before you trust your own judgement. Find someone who knows about that. You don't have to start with the worst.` },
    ],
    faq: [
      { q: "Is there something wrong with me since they moved on so quickly?", a: "People do it in different ways. Some begin to say goodbye long before they leave, and some can't be alone. It doesn't measure what you were to them." },
      { q: "Should I ask for a last talk?", a: "If there is something practical or something you need to say, perhaps. If you are hoping for an explanation that will make it stop hurting, you will most likely be disappointed." },
      { q: "What if I regret it?", a: "Missing and regretting feel alike. Wait a few weeks, and read what you wrote about what was hard. If you still feel the same in daylight, you can think about what you want to do." },
    ],
    references: [
      "Slotter, E. B., Gardner, W. L. & Finkel, E. J. (2010). Who am I without you? The influence of romantic breakup on the self-concept. Personality and Social Psychology Bulletin, 36(2), 147 to 160.",
      "Larson, G. M. & Sbarra, D. A. (2015). Participating in research on romantic breakups promotes emotional recovery via changes in self-concept clarity. Social Psychological and Personality Science, 6(4), 399 to 406.",
      "Lewandowski, G. W. & Bizzoco, N. M. (2007). Addition through subtraction: growth following the dissolution of a low quality relationship. The Journal of Positive Psychology, 2(1), 40 to 54.",
    ],
  },
  {
    id: "breakup-or-divorce",
    category: 'relationships',
    subtopic: 'Breakups and endings',
    title: "Separation and divorce",
    summary: "When a shared home, money and perhaps children have to be taken apart while you are grieving. What to do first, and what children need.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Solve one problem", to: "/tools?tool=solve-one-problem" },
    sections: [
      { heading: "What it can feel like", body: `You cry, and then you ring the bank. You find a folder for the papers. Somebody asks who gets the dog.

A divorce is a grief with forms to fill in. You have to be at your clearest at the very time when you can't remember what day it is. And the person you would usually have asked for advice is sitting on the other side of the table.

You may also feel relieved. Or ashamed, or like a teenager. You can feel all of it before breakfast.` },
      { heading: "Two separations at once", body: `It helps to see that two things are going on, and that they go at different speeds.

One is about feelings: that it is over, that you are hurt or guilty, that the future looks different. It takes the time it takes.

The other is practical: where you will live, the money, the children, the papers. It has dates.

Most of the trouble comes when they get mixed up. Then it isn't a sofa that you are arguing about. When you notice it, say to yourself, "This is the other one," and take it somewhere else: to a friend, a therapist, a page that you write. Leave the sofa to be a sofa.

Often one of you has been thinking about it for a year, and the other heard it in March. You are not at the same place, and you can't be.` },
      { heading: "What to do first", body: `1. Be safe. If you are afraid of what they might do when you leave, talk to somebody who knows about that before you say anything. Get help now has numbers.
2. Get advice early about your rights, before you sign anything or move out. Rules about homes, money and children differ from one country to another. There is often free or cheap legal help.
3. Get an overview. What comes in, what goes out, what do you owe, in whose name is it? Take copies of important papers.
4. Decide what has to be settled this month. It is usually only three or four things. Put the rest on a list called "later".
5. Choose one person who helps you with the papers, and another with whom you can cry.

Don't make big decisions at night, or in order to be finished with it.` },
      { heading: "Talking to each other now", body: `You are no longer going to be understood by each other. You are going to get things done. Think of it as working with someone at another firm.

- Write rather than ring if you end up quarrelling. Short, friendly, about one thing, with a clear question.
- Wait until the next day before you answer something that made you angry.
- Leave out the past. "Can you take them on Friday?" and not "Since you never could be bothered…"
- Mediation can help you agree, and is often cheaper and gentler than a fight through lawyers. It isn't suitable if one of you is afraid of the other.` },
      { heading: "What children need", body: `Most children whose parents separate do well. What is hardest on them is not the separation itself. It is when the quarrelling goes on, when they are caught in the middle, when they lose touch with one of the parents for no good reason, or when the grown-ups are so worn out that nobody sees them.

Tell them together if you can, when you know what is going to happen in the near future. Something like this: "Mum and I are not going to live together any more. It isn't because of you, and there is nothing you could have done. We'll both go on being your parents. You are going to live here during the week, and with me at weekends."

Then:

- Answer the same question many times.
- Keep as much as you can as it was: school, bedtime, football.
- Say nothing bad about the other one. Half of the child is from there.
- Don't send messages through them.
- Let them miss the one who isn't there.
- Cry if you have to, and say, "I'm sad, and I'm looking after myself. You don't have to."

Talk to a doctor or the school if a child changes a good deal and it doesn't pass.` },
      { heading: "Looking after yourself", body: `A divorce is among the heaviest things that can happen in an ordinary life, and it is felt in the body. Most people get through it and are well again. Some have a harder time, more often those who were low before.

So treat it as something large. Say yes when someone offers dinner. Ask at work if you can do a bit less for some weeks. Go to bed, even if you don't sleep. Be careful with drink on the evenings when the children are away.

Those evenings are often the worst. Decide beforehand what you will do with the first two hours after they have gone. And after a while let one of those evenings be for something that you actually like.` },
      { heading: "What people say", body: `"I thought you two were so happy." "There are two sides to everything." "You'll find someone else."

Make a sentence that you can use: "We're separating, it's sad, and we're managing. Tell me how you are." You don't owe anyone the story.

If it isn't accepted in your family or your faith to get divorced, it's heavier still. Look for one person, in there or outside, who can bear it with you. You are not the first, although it can look like it.` },
      { heading: "An example", body: `Marta and Ivan agreed on everything except a blue pot. They had written eleven messages about it. Her lawyer charged by the quarter of an hour.

"What is it about that pot?" asked her mother. It was from the first flat, where the kitchen was so small that one of them had to sit down if the other was cooking. Marta cried over the pot for a whole evening, and that was the evening when she understood that she wasn't going to live with him again.

The next day she wrote, "You can have the blue pot. Can you take the children on the 14th?" He could. Her daughter told her later that there was soup in it at Dad's, and that it was quite a good soup.

This is a made-up example.` },
      { heading: "When to look for more support", body: `Talk to a doctor or therapist if you can't manage your days, if you are drinking more, if you are angry in a way that frightens you, or if it hasn't eased after several months. There are groups for people who are going through a divorce, and many find it good to be with others who know what it is like.

If you can't see a future, or think about hurting yourself, tell someone today. Open Get help now.

If the other person threatens you, follows you or uses the children to control you, keep everything in writing and get advice from a service that works with abuse.` },
    ],
    faq: [
      { q: "Should we stay together for the children's sake?", a: "There is no simple answer. Children do best where it is calm. A home with a great deal of quarrelling can be harder for them than two homes without it." },
      { q: "How long does it take?", a: "The papers often take months. The feelings usually take longer, and for many it is a year or two before it feels like an ordinary life." },
      { q: "When can I introduce someone new to the children?", a: "When it is fairly steady, and they have had time to get used to the first change. Go slowly, and let it be a friend at first." },
    ],
    references: [
      "Amato, P. R. (2010). Research on divorce: continuing trends and new developments. Journal of Marriage and Family, 72(3), 650 to 666.",
      "Kelly, J. B. & Emery, R. E. (2003). Children's adjustment following divorce: risk and resilience perspectives. Family Relations, 52(4), 352 to 362.",
      "Sbarra, D. A., Hasselmo, K. & Bourassa, K. J. (2015). Divorce and health: beyond individual differences. Current Directions in Psychological Science, 24(2), 109 to 113.",
    ],
  },
  {
    id: "should-i-stay-or-go",
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    title: "Should I stay or should I go?",
    summary: "For when you have been going round it for months. This read won't decide for you. It helps you find out what you already know, and what you still need to.",
    minutes: 6,
    updated: '2027-01-02',
    tryIt: { label: "Open Solve one problem", to: "/tools?tool=solve-one-problem" },
    sections: [
      { heading: "What it can feel like", body: `On Monday you are leaving. On Wednesday they make you laugh, and you think that you must be mad. On Friday night you lie there and do sums: the rent, the children, your age.

You have a tab open with flats. You have also booked the summer holiday.

Being undecided is tiring in its own way. You are not really there, and you are not anywhere else either. And you can't talk about it with the person you usually talk to.` },
      { heading: "First: are you safe?", body: `If you are afraid of them, this is not the usual question of whether it is good enough. Then you need to talk with someone who knows about it, before you say that you are thinking of leaving, because that can be a dangerous time. Read "Healthy, unhealthy or unsafe", or open Get help now.

The rest of this read is for you if you are not afraid, but not happy.` },
      { heading: "It is normal to want both", body: `When researchers asked people who were thinking of leaving, they named plenty of reasons to go, and plenty of reasons to stay as well. You can have both lists, and mean both. So having doubts isn't a sign that you should leave, and not a sign that you should stay. It's a sign that it matters.

People leave for reasons such as trust that is gone, distance, constant quarrelling, or wanting different lives. They stay because of closeness, and hope, and what they have built up together, and also because of duty, money, children and fear of being alone.

Look at your own reasons. Some of them pull you towards something, and some only hold you back. Both kinds are real. But it is good to know which is which.` },
      { heading: "Questions that help", body: `Write, and don't show it to anybody. You don't need to answer all of them.

- When was I last glad that they came home?
- If I knew that nothing would change, could I live with it for five years?
- What have I actually said out loud, in plain words? What do they not know?
- Have I tried? Have they?
- Am I unhappy with them, or am I unhappy, and they are the one who is nearest?
- Who am I becoming here?
- If a friend told me my story, what would I ask?
- If I woke up tomorrow and it was already over, in a good way, what would I feel in the first second?

Look for what comes up more than once.` },
      { heading: "What is hard to fix, and what isn't", body: `A good deal can change when both of you want it to: how you quarrel, distance, sex, sharing the work, even trust that has been broken.

Other things rarely change because you wait: one wants children and the other doesn't. One doesn't want to be there. Contempt that has set hard. Someone who drinks or gambles and doesn't want help. You can love them, and it can still not work.

Don't stay for who they might become. Look at who they are on an ordinary Thursday.` },
      { heading: "Before you decide", body: `1. Say it. Not "I'm leaving", but "I'm not happy, and I'm thinking about us. I need you to know how serious it is." Many people are left without having known that it was that bad.
2. Say what would have to be different, as exactly as you can. Two or three things.
3. Agree on a time, such as three months, when you both really try. You don't threaten with leaving, and you don't go looking for flats.
4. Get somebody to help you. Some couples therapists offer a few sessions just for couples where one is on the way out and the other wants to go on. The aim is not to save it, but to get clear.
5. When the time is up, look at what has happened. Not at what was promised.

If you can't bring yourself to try, then that is an answer too.` },
      { heading: "What to watch out for", body: `- Waiting for certainty. You may never be completely sure. You can decide while some doubt is left.
- Waiting for them to do something bad enough. You don't need their permission, or a crime.
- Somebody new. If you have met someone, you are comparing everyday life with a holiday. Try to answer the question as though that person didn't exist.
- Asking everyone. They will tell you about themselves.
- Deciding when you haven't slept, in the middle of a grief, or just after having a baby, if it can wait.
- What you have already put in. Twelve years are a reason to think carefully. They are not in themselves a reason for the thirteenth.` },
      { heading: "An example", body: `Hanne had a spreadsheet. It had a tab for the money, and one for the children, and one called "Him", where there were forty-one points and a formula. It always came out at fifty-two to forty-eight, and not always the same way.

The therapist asked if she might see it. She read it, and gave it back. "What does it say on the last line?" she asked. Hanne looked. In the last cell she had written, one night, "I want him to ask me why I have a spreadsheet."

She went home and told him that. It was not a pleasant evening. But in the morning he asked to see the tab called "Him", and he read it all, and the only thing that he said was, "Number nine is right."

This is a made-up example. It doesn't say what they decided, because that isn't the point.` },
      { heading: "When you have decided", body: `If you stay, then stay. Put the flats away. Tell them that you have chosen this. Half a decision is hard for both of you to live in.

If you go, say it clearly and kindly, and face to face if it's safe. "I've decided that I don't want to go on. I've thought about it for a long time." Don't give them hope so as to make it easier tonight. "Separation and divorce" helps with what comes next.

You may grieve over what you didn't choose, whichever it was. It doesn't mean that you were wrong.` },
      { heading: "When to look for more support", body: `Talk to a therapist on your own if you have been going round it for more than half a year, if it keeps you awake, or if you no longer know what you feel. They won't tell you what to do, and it helps to hear yourself say it.

If you are low, and everything looks grey, not only the relationship, see a doctor first. It's hard to see another person clearly through a depression.

If you think of hurting yourself because you see no way out, open Get help now. There are more ways than can be seen from where you are standing.` },
    ],
    faq: [
      { q: "How do I know if I've fallen out of love?", a: "Look at whether you still wish them well, whether you are curious about them, and whether there is anything you would like to do together. If it is only quiet, try first. If you feel nothing at all, and have for a long time, take that seriously." },
      { q: "Is it selfish to leave when nothing is wrong?", a: "You don't need to have a villain. It's hard to be left, and it's also hard to be with someone who doesn't want to be there." },
      { q: "Should we have a break?", a: "It can give you peace to think if you agree on how long it is, whether you will have contact, and whether you are free to see others. Without that it is often only a slower way of leaving." },
    ],
    references: [
      "Joel, S., MacDonald, G. & Page-Gould, E. (2018). Wanting to stay and wanting to go: unpacking the content and structure of relationship stay/leave decision processes. Social Psychological and Personality Science, 9(6), 631 to 644.",
      "Doherty, W. J., Harris, S. M. & Wilde, J. L. (2016). Discernment counseling for \"mixed-agenda\" couples. Journal of Marital and Family Therapy, 42(2), 246 to 255.",
      "Amato, P. R. (2010). Research on divorce: continuing trends and new developments. Journal of Marriage and Family, 72(3), 650 to 666.",
    ],
  },
];
