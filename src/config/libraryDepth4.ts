import type { GuideDepth } from './libraryDepth1';

/**
 * Fourth and fifth batches of extra depth, for the 36 topic overviews
 * ("wellbeing-…"). Research sections state only what the listed source
 * reports, with its limits. The new sections go before the closing part about
 * choosing support.
 */
export const topicDepth = (
  signs: string, research: string, tries: string, example: string, myths: string, ...extraReferences: string[]
): GuideDepth => ({
  sections: [
    { heading: 'What it can feel like', body: signs },
    { heading: 'What the research says', body: research },
    { heading: 'Things to try', body: tries },
    { heading: 'An example', body: `${example}\n\nThis is a composite example.` },
    { heading: 'Common myths', body: myths },
  ],
  extraReferences,
});

export const GUIDE_DEPTH_4: Record<string, GuideDepth> = {
  'wellbeing-anxiety-fear': topicDepth(
    `- Your mind runs ahead to what could go wrong
- A tight chest, a churning stomach, or muscles that never quite let go
- Checking, asking for reassurance, or planning for every outcome
- Avoiding places, calls or people, and feeling relieved, then smaller
- Being tired, because being on guard is work

Anxiety is a normal alarm. It becomes a problem when it goes off too often, too loudly, or when there is no danger, and when your life begins to shrink around it.`,
    `Cognitive behavioural therapy has been tested against placebo treatments, which is a demanding comparison. A review of 41 of these trials, with 2,843 people, found a moderate benefit for anxiety disorders and related conditions. The benefit was smaller for some conditions than for others, and not everybody improved.

A common thread in effective treatment is meeting what you fear, gradually and with support, for long enough to learn something new. Avoiding it brings relief today and keeps the fear in place.`,
    `Name the prediction. Not "I feel anxious" but "I think they will laugh at me." You can test a prediction.

Take one step towards it. Choose something that is uncomfortable but possible, and repeat it until it becomes duller. Then take the next one.

Give worry an appointment. Choose fifteen minutes in the afternoon. When a worry arrives at another time, write it down and tell it when you will be back.

Drop one safety behaviour. Go without checking, rehearsing or holding your phone, once, and see what happens.

Look at the basics. Caffeine, too little sleep and alcohol can all turn the alarm up.`,
    `Priya had stopped using the motorway after a frightening moment in the rain. The detour added forty minutes to each day. She told people that she liked the scenery.

She began with one junction, on a dry Sunday, with her brother beside her. Her hands were wet the whole way. She did the same junction six times that month. By the summer she was driving to work, still tense at the slip road, and home in time for dinner.`,
    `"I have to feel calm before I can do it." It is usually the other way round. Calm tends to follow doing.

"If I stop worrying, something bad will happen." Worry feels like protection, but it is planning that protects you.

"Anxiety means that I am weak." It is a body system doing its job too eagerly.`,
    'Carpenter, J. K. et al. (2018). Cognitive behavioral therapy for anxiety and related disorders: a meta-analysis of randomized placebo-controlled trials. Depression and Anxiety, 35(6), 502 to 514.',
  ),
  'wellbeing-thought-patterns': topicDepth(
    `- Playing a conversation again and again, looking for the moment it went wrong
- Asking "why am I like this?" and never arriving at an answer
- Lying awake with tomorrow already happening in your head
- Asking several people the same question
- Feeling busy in your mind, and finding that nothing has been decided

Thinking and overthinking can feel the same from inside. One test is movement. Useful thinking ends in a decision, a plan or acceptance. Overthinking goes round.`,
    `A systematic review of treatments for rumination and worry concluded that mindfulness-based and cognitive behavioural approaches may reduce both, whether they were given in person or online.

What these approaches share is a change in your relationship with thoughts, and not a cleverer argument with each one. You learn to notice that you are in a loop, and to step out of it into something concrete.`,
    `Change "why" to "how" or "what". "Why did I say that?" tends to circle. "What would I like to do differently on Thursday?" can be answered.

Set a limit. Give the question ten minutes with a pen. At the end, write a next step, or write "nothing to do today".

Name the loop. "This is the one about my manager." A name puts a little space between you and it.

Move to something that needs your senses. Cook, walk, repair or play something. You are giving your attention a place to go, not running away.

Notice the hour. Problems at three in the morning are often larger than the same problems at breakfast. Write it down and look at it in daylight.`,
    `Tomasz sent a message to a friend and got back "ok". He read it eleven times. By bedtime he had been through everything he had said since March.

He tried writing down only what he knew: she had answered, with one word, at 5.40. Everything else was a guess. He asked her the next day if she was all right. She had been on a bus with her hands full.

He still gets the loops. He says that they are shorter now, because he recognises the first turn.`,
    `"If I think about it long enough, I will find the answer." Some questions do not have one, and some need information that you do not yet have.

"I should be able to stop my thoughts." Nobody can. You can change how long you stay with them.

"Overthinkers are just careful people." Care leads to a decision. Loops tend to put it off.`,
    'Querstret, D. & Cropley, M. (2013). Assessing treatments used to reduce rumination and/or worry: a systematic review. Clinical Psychology Review, 33(8), 996 to 1009.',
  ),
  'wellbeing-low-mood': topicDepth(
    `- Heavy, flat or empty, and not always sad
- Things you used to like feel like tasks
- Sleeping too much or too little, and waking up tired
- Being short with people, and then guilty about it
- Slow thinking, and trouble with small decisions
- A voice that says you are a burden, or that it will always be like this

Low mood passes for many people. If it has been there most of the day, on most days, for two weeks or more, it is worth speaking to a doctor.`,
    `One of the simplest treatments is called behavioural activation. It helps people to plan and do small activities that matter to them, before they feel like doing them. A review of 26 randomised trials with 1,524 people found that it eased depression compared with control conditions. The authors noted that many of the studies were of low quality and had short follow-up, so it is promising and not a promise.

The idea underneath it is useful for anyone: when mood drops, we do less, and doing less gives mood fewer reasons to rise.`,
    `Lower the bar, and then lower it again. Not "tidy the kitchen" but "wash one cup".

Plan by the clock and not by the feeling. "At eleven I will stand outside for five minutes." Go even if you do not want to.

Mix three kinds of thing: something that needs doing, something that connects you with a person, and something that once gave you pleasure.

Write down how it was. Low mood is a poor forecaster. Many people find that things were slightly better than they had expected.

Tell one person. "I have been low for a while. You do not need to fix it. I wanted you to know."`,
    `Marcus, 45, had stopped going to football on Tuesdays. He told his friends that his knee was bad. On Tuesday evenings he lay on the bed with his coat on.

His doctor asked what he would do if he only had to manage ten minutes. He said that he could stand by the pitch. He went, said almost nothing, and left at half-time. He went again the next week. It was some months, and some therapy, before he played. He says that the turning point was allowing himself to be bad at it.`,
    `"You need a reason to be depressed." Sometimes there is one, and sometimes there is not. It is real in both cases.

"Being grateful will fix it." You can be grateful and unwell at the same time.

"If I was really ill, I could not go to work." Many people hold up the outside for a long time while the inside goes dark.`,
    'Ekers, D. et al. (2014). Behavioural activation for depression: an update of meta-analysis of effectiveness and sub group analysis. PLoS ONE, 9(6), e100100.',
  ),
  'wellbeing-stress-overwhelm': topicDepth(
    `- Everything feels equally urgent
- You begin five things and finish none
- Forgetting words, names, and why you came into the room
- Snapping, crying, or feeling nothing at all
- Headaches, a sore jaw, a stomach that objects
- Resting without feeling rested

Stress is what happens when demands are bigger than the time, energy or help you have. This means there are two sides to work on: how you cope, and how much there is.`,
    `A review brought together 36 studies, with 55 different programmes for stress at work and 2,847 people in total. On average, people who took part had less strain afterwards than people who did not.

This is encouraging, but most of these programmes taught individuals to cope. Coping skills help. They do not repair a job, a household or a system that asks for more than one person can give, and it is fair to say so.`,
    `Empty your head on to paper. Everything, in any order. It is easier to look at a list than to carry one.

Sort it into three: this week, later, and not mine. Most people find something for the last one.

Choose one thing and make it small enough to begin in two minutes.

Take something away. Before you add a relaxing habit, ask what could be cancelled, shared, delayed or done less well.

Give your body an ending. After a hard stretch, walk, stretch, shower or change your clothes. It tells your body that this part is over.`,
    `Lucía had a new job, a father in hospital and a boiler that had stopped working. She bought a planner. It became one more thing that she was behind on.

A friend sat with her and asked about each thing, "What happens if this does not get done this week?" For eleven things out of nineteen, the answer was "nothing much". She rang her sister about the hospital visits, which she had not wanted to do. Her sister said that she had been waiting to be asked.`,
    `"Everyone else is managing." You see their outside and your own inside.

"I will rest when it is finished." It is rarely finished. Rest is part of how things get done.

"Some stress is good, so more is better." A short challenge can sharpen you. Months without a break wear you down.`,
    'Richardson, K. M. & Rothstein, H. R. (2008). Effects of occupational stress management intervention programs: a meta-analysis. Journal of Occupational Health Psychology, 13(1), 69 to 93.',
  ),
  'wellbeing-emotional-regulation': topicDepth(
    `- Feelings that arrive at full volume, with no warning
- Going numb, and not knowing what you feel
- Saying things that you regret, or saying nothing for days
- Being told that you are "too sensitive" or "cold"
- Eating, drinking, scrolling or working to make a feeling stop

Managing emotions does not mean having fewer of them. It means being able to feel something, understand what it is telling you, and choose what you do next.`,
    `A review of 114 studies compared the habits people use with their feelings. Rumination, avoidance and suppression were linked with more symptoms of anxiety, depression and other difficulties. Problem solving and looking at a situation in a new way were linked with fewer, although those links were weaker.

These studies show a link, and not that one causes the other. They do suggest that pushing feelings down is rarely as harmless as it seems.`,
    `Name it exactly. "Bad" is hard to work with. "Embarrassed, and a bit jealous" tells you something.

Ask what it wants. Fear often wants safety. Anger wants something to be fair. Sadness wants comfort. You can listen without obeying.

Turn down the body first if the feeling is above a seven out of ten. Cold water on your hands, slow steps, or a few minutes alone. Think afterwards.

Give it a little time. "I will feel this for five minutes, and then I will make dinner." Feelings that are allowed in often move on by themselves.

Repair. If you got it wrong, go back and say so. This is a skill too.`,
    `Kofi's partner said that he "disappeared" in arguments. He would go quiet, tidy something, and be cheerful the next day. He believed that he was being calm.

He began to notice that his stomach went tight about a minute before he stopped speaking. The next time it happened he said, "I am going quiet. I am not leaving. I need ten minutes." It felt ridiculous. His partner cried, because nobody had ever told them that he was coming back.`,
    `"Strong people do not show their feelings." Hiding a feeling takes effort, and other people often sense it anyway.

"If I let it out, it will never stop." Most waves of feeling rise and fall. If yours do not, that is a reason to get help and not to hold on tighter.

"Some emotions are bad." Some are painful. All of them carry information.`,
    'Aldao, A., Nolen-Hoeksema, S. & Schweizer, S. (2010). Emotion-regulation strategies across psychopathology: a meta-analytic review. Clinical Psychology Review, 30(2), 217 to 237.',
  ),
  'wellbeing-anger-conflict': topicDepth(
    `- Heat in your face, a tight jaw, a louder voice
- Rehearsing what you should have said
- Keeping score
- Being icy or sarcastic instead of saying that you are hurt
- Feeling powerful for a minute, and ashamed for a week

Anger often stands in front of something softer, such as fear, hurt or shame. It can also be a clear message that a line has been crossed. Both deserve attention.`,
    `Many of us were told to "let it out". A review of 154 studies with more than 10,000 people looked at what lowers anger. Activities that calm the body, such as slow breathing, relaxation and mindfulness, reduced anger and aggression. Activities that rev the body up did not help overall, and that includes venting.

So the first job is to turn down the heat. The second job, once you are calm, is to deal with what the anger was about. Skipping the second part is how resentment grows.`,
    `Learn your first sign. It comes before the shouting. For one person it is a hot neck, for another it is talking faster.

Leave well. "I am too angry to do this fairly. I will be back at eight." Then be back at eight.

Say it in one sentence. "When the plan changed without me, I felt that I did not matter. Next time, please ring me first."

Choose one subject. A row about the dishes cannot also settle last Christmas.

Check the need before the blame. Tired, hungry or frightened people fight about things that are not the thing.`,
    `Denise and her adult son argued every Sunday, and always about how he parked. One week she went to the garden before she answered him. In the cold air she knew quite suddenly that it was not the car. He came for an hour and looked at his phone for most of it.

She went back in and said, "I miss you, and you are sitting there." There was a long silence. He put the phone in his coat. They still argue about the parking.`,
    `"Hitting a pillow gets it out." It tends to keep the body in fighting mode.

"If I do not get angry, people will walk over me." You can be calm and immovable.

"Anger is dangerous." Anger is a feeling. Harm is a behaviour. If you are frightened of what you might do, or of what someone does to you, please get help now.`,
    'Kjærvik, S. L. & Bushman, B. J. (2024). A meta-analytic review of anger management activities that increase or decrease arousal: what fuels or douses rage? Clinical Psychology Review, 109, 102414.',
  ),
  'wellbeing-self-worth': topicDepth(
    `- Compliments slide off and criticism sticks
- Saying sorry for taking up space
- Working hard so that nobody finds out
- Choosing people who treat you as you treat yourself
- Not trying, because failing would prove it

Low self-worth usually has a history. It is something that was learned, often early, often from people who were struggling themselves. What has been learned can be looked at again.`,
    `Trying to convince yourself that you are wonderful can feel false. A gentler route is self-compassion, which means treating yourself as you would treat a friend who is having a hard time. A review of 27 randomised trials found that programmes which taught it improved a wide range of outcomes compared with control groups, including depression, anxiety, stress and self-criticism.

The authors asked for more research on how it works, and other elements of the programmes may have played a part.`,
    `Catch the tone. When you make a mistake, notice how you speak to yourself. Would you say it to a child, or to a friend?

Answer it plainly. Not "I am brilliant" but "I made a mistake, and I can put it right."

Collect evidence. Each night write one thing that you did which needed some courage, patience or skill. Small counts.

Practise taking a compliment. "Thank you." Then stop talking.

Do one thing for its own sake, where nobody gives a mark.

Look at the company you keep. It is very hard to grow worth beside someone who keeps reducing it.`,
    `Aisha, 27, had been promoted twice and kept a folder of her mistakes. She called it "staying honest".

Her therapist asked if there was a folder for the other side. There was not. She felt foolish making one. In the first week it held a thank-you card and a sentence from her manager. By the third month, she noticed that she was reading it before difficult meetings instead of the first folder. She has not thrown the first one away. She says that it does not need to be on her desk.`,
    `"Self-compassion makes you lazy." Being kinder to yourself after a mistake can make it easier to face it.

"Confident people have no doubts." Many do. They act with the doubt in the room.

"I will feel worthy when I have achieved it." If worth depends on the next thing, it will always be the next thing.`,
    'Ferrari, M. et al. (2019). Self-compassion interventions and psychosocial outcomes: a meta-analysis of RCTs. Mindfulness, 10(8), 1455 to 1473.',
  ),
  'wellbeing-body-image': topicDepth(
    `- Checking mirrors, or avoiding them
- Dressing to hide, or saying no to photographs, beaches and dates
- A good or bad day decided by the scales
- Comparing yourself with people on a screen
- Touching, pinching or measuring a part of your body
- Being distracted by how you look during moments that you wanted to enjoy

These thoughts can affect people of every gender, size and age. They can also come after illness, surgery, pregnancy, menopause or a change in ability.`,
    `A review of 62 tests of programmes to improve body image found a real but small benefit, once the authors had allowed for bias in the studies. They also found that some techniques seemed to help more than others, and that a few might make things worse.

So be wary of anything that promises to make you love your body in a week. Small changes in how you treat it, and what you look at, are a realistic place to begin.`,
    `Try neutral before positive. "These are my legs. They got me up the stairs." You do not have to love a body to be fair to it.

Clean up your feed. For one week, mute any account that leaves you feeling worse. See what you miss.

Wear clothes that fit you today. Give away or put away the ones that are waiting for another body.

Do one thing you have postponed until you look different. Swim, dance, be in the picture.

Notice what your body does. Taste, hold, carry, laugh, heal.

Change the subject. You can say, "I am trying not to talk about bodies at the table."`,
    `Ingrid, 52, had been behind the camera at every family party for ten years. After her mother died she looked for pictures of the two of them together. There were three.

She did not begin to like her photographs. She decided to be in them. At her niece's wedding she handed the camera to somebody else. She thinks that her arms look large. Her niece has the picture on the wall.`,
    `"If I changed how I look, I would be happy." Some people do feel better after a change. For many, the worry moves to another part.

"Only young women feel like this." Men, older people and people of all backgrounds do too, and often say less about it.

"Criticising my body keeps me healthy." Shame more often leads people away from care.

If you are restricting food, bingeing, vomiting, or spending hours on one part of your appearance, please speak to a doctor. These can be treated.`,
    'Alleva, J. M. et al. (2015). A meta-analytic review of stand-alone interventions to improve body image. PLoS ONE, 10(9), e0139177.',
  ),
  'wellbeing-relationships-love': topicDepth(
    `- Waiting for a message, and reading meaning into its length
- Being someone's choice, but not their priority
- Having the same argument in different clothes
- Feeling lonely beside someone
- Being so afraid of losing a person that you lose yourself
- Wondering if this is love, habit or hope

Every relationship has difficult weeks. It helps to look at the pattern over months: do you feel mostly safe, mostly respected and mostly yourself?`,
    `We often judge a relationship by how it handles bad news. Researchers have also looked at good news. In a well-known set of studies, people who shared something good with others felt better for it. When a partner responded with real interest and warmth, the relationship tended to be stronger. A flat "that is nice", or a list of problems, did not have the same link.

It is a small thing that you can use tonight.`,
    `Turn towards. When they say something small, look up. "Really? What did she say then?"

Ask for something you can see. "I want more love" is hard to give. "Could we eat together on Wednesdays, without phones?" is not.

Begin softly. The first sentence often decides the conversation. "I miss you" opens more than "You never".

Keep your own life. Friends, interests and money of your own make it possible to choose the relationship, instead of needing it.

If you are dating, go by what they do. Interest is usually visible. If you need to be a detective, that is information.`,
    `Yusuf got the job on a Friday and told his girlfriend from the car park. She said, "Is it not a long way?" He said it did not matter. That evening he told a friend on the phone, and heard his own voice become excited again.

He nearly left it there. On Sunday he said, "I wanted you to be happy with me first." She said she had been frightened that he would move away. They had both been right, about different things. She asked him to tell her again, from the beginning.`,
    `"If it is right, it will be easy." Good relationships still need work. The work should not be to feel safe.

"Jealousy proves love." It proves fear. What people do with it matters.

"I can change them." You can ask. You cannot do it for them.

If you are afraid of your partner, controlled, or hurt, this is not a communication problem. Please use Get help now.`,
    'Gable, S. L., Reis, H. T., Impett, E. A. & Asher, E. R. (2004). What do you do when things go right? The intrapersonal and interpersonal benefits of sharing positive events. Journal of Personality and Social Psychology, 87(2), 228 to 245.',
  ),
  'wellbeing-family-childhood': topicDepth(
    `- Going home and turning into your fifteen-year-old self
- Being the one who keeps the peace, or the one who gets the blame
- Missing a parent who is alive
- Feeling guilty for being angry, and angry for feeling guilty
- Hearing your parent's words come out of your own mouth

You can love your family, be grateful, and still have been hurt. You do not have to decide that it was all good or all bad.`,
    `Hard things in childhood can leave a mark on health. A review of 37 studies, with more than 250,000 people, found that those who had been through four or more kinds of adversity as children had a higher risk of every health problem that was studied, compared with those who had none. The links were strongest for drug problems and for violence.

This is a picture of large groups. It does not say what will happen to you. Many people with a painful childhood live full lives, and support at any age can make a difference.`,
    `Name your old role. The helper, the clown, the invisible one, the problem. Ask if you still want the job.

Choose the length of the visit. Two good hours can be better than two bad days.

Prepare a sentence. "I am not going to talk about that today." You can say it more than once, in the same calm voice.

Grieve for what you did not get. Waiting for a different childhood can keep you tied to the old one.

Find other elders. A neighbour, a teacher, an aunt or a friend's mother can give you some of what was missing.

If you were abused, you never owe anyone contact, forgiveness or silence.`,
    `At every family lunch, Rosa's father asked about her weight. She laughed each time. On the drive home she would shout in the car.

One Easter she said, "Dad, I will not talk about my body. How is the allotment?" He asked again an hour later. She said the same sentence. Her sister stared at her plate. He sulked, and then he talked about beans for a long time.

He has forgotten twice since. She has not laughed.`,
    `"Blood is thicker than water." Family can be the people who have cared for you, in whatever way they came.

"They did their best, so I cannot be hurt." Both can be true.

"Talking about it is disloyal." Speaking to a therapist or a friend about your own life is not a betrayal.`,
    'Hughes, K. et al. (2017). The effect of multiple adverse childhood experiences on health: a systematic review and meta-analysis. The Lancet Public Health, 2(8), e356 to e366.',
  ),
  'wellbeing-friendships': topicDepth(
    `- Having many contacts, and nobody to ring
- Always being the one who suggests it
- Growing apart, and not knowing if you are allowed to be sad about it
- Being left out of a group that you thought was yours
- Wanting friends and dreading plans

Friendship is one of the few close bonds with no contract, no ceremony and very little advice. Many people think that they are the only ones who find it hard.`,
    `One researcher asked how long it takes. In his studies of adults who had moved and of new students, it took roughly 50 hours together to go from acquaintance to casual friend, about 90 hours to become a friend, and more than 200 hours to become close.

The numbers are estimates. The point is comforting: if you have met someone three times and are not yet close, nothing has gone wrong. The kind of time matters as well. Relaxing, joking and talking counted for more than only working side by side.`,
    `Go where the same people are, every week. A class, a choir, a team, a place of worship, a volunteer shift. Repetition does much of the work.

Be the one who suggests the next thing, and make it specific. "I am going to the market on Saturday at ten. Come with me?"

Say a little more than usual. One honest sentence gives the other person permission.

Mend small cracks. "I have been bad at replying, and it was not about you."

Allow friendships to have seasons. Some are for a time, some are for a subject, and one or two may be for everything.

If it always leaves you smaller, you can step back without a trial.`,
    `When Mei-Ling moved cities she counted the evenings on her own. She went to a pottery class and nobody spoke to her for three weeks. In the fourth, she and another woman broke the same shelf.

They had coffee. Then nothing happened for a month. Mei-Ling thought about it far too much, and then wrote, "I am going to buy a new shelf. Do you want to come?" That was two years ago. They are still not very good at pottery.`,
    `"It is too late to make friends." People do so at every age. It asks for more planning than it did at school.

"Real friends stay for ever." Some do. A friendship that ended could still have been real.

"If they liked me, they would ask." They may be at home, thinking exactly the same thing.`,
    'Hall, J. A. (2019). How many hours does it take to make a friend? Journal of Social and Personal Relationships, 36(4), 1278 to 1296.',
  ),
  'wellbeing-loneliness-connection': topicDepth(
    `- Being with people and feeling behind glass
- Having news and nobody to tell first
- Being the listener whom nobody asks
- Weekends that are too long
- Assuming that people are only being polite

Loneliness is the gap between the connection you have and the connection you want. It is a signal, like thirst. It does not say that there is something wrong with you.`,
    `Connection matters for the body as well as for the mind. A review of 148 studies, with more than 300,000 people, found that those with stronger relationships were more likely to survive over the period of the study.

Another review looked at what eases loneliness. Among the most carefully designed studies, the approach that helped most was not simply meeting more people. It was working on the thoughts that loneliness brings, such as "they do not want me here." Loneliness makes us watch for rejection, and we usually find what we watch for.`,
    `Check the thought before you leave. "They are only being nice" is a guess. What would you do if it was not true?

Start with small contact. Say good morning to the same person each day. Ask the shopkeeper one question. These exchanges count.

Reach back. Write to somebody you have lost touch with: "I saw this and thought of you." You do not have to explain the gap.

Do something beside people, not in front of them. Walking, cooking and repairing are easier than sitting opposite each other.

Be useful to someone. Being needed is a form of belonging.

Tell one person the word. "I have been lonely" is harder to say than "I have been busy", and it opens more.`,
    `Harold, 68, ate his lunch in the car park of the garden centre because he liked to see people come and go. He would not have called it loneliness.

A member of staff asked if he knew about roses. He knew a great deal about roses. Now he waters the display on Mondays and Thursdays, and people ask him about black spot. In the first weeks he was sure that they were only being kind. He went anyway. He eats his lunch at the staff table.`,
    `"Lonely people are alone." Many are married, popular or surrounded by colleagues.

"It is an old person's problem." Young adults often report it too.

"I should not need anyone." People do. It is how we are made.`,
    'Holt-Lunstad, J., Smith, T. B. & Layton, J. B. (2010). Social relationships and mortality risk: a meta-analytic review. PLoS Medicine, 7(7), e1000316.',
    'Masi, C. M. et al. (2011). A meta-analysis of interventions to reduce loneliness. Personality and Social Psychology Review, 15(3), 219 to 266.',
  ),
  'wellbeing-boundaries': topicDepth(
    `- Saying yes with a sinking feeling
- Explaining your no for ten minutes
- Doing it, and resenting them for having asked
- Knowing what everybody needs except you
- Being called selfish the first time that you are not available

A boundary is what you will do, and not what you make others do. "Do not shout at me" is a request. "If you shout, I will end the call and ring you tomorrow" is a boundary.`,
    `Assertiveness means saying what you think, want or need with respect for yourself and for the other person. Psychologists have reviewed decades of studies on teaching it. They concluded that it is linked with many difficulties, including anxiety, depression, low self-esteem and unhappy relationships, and that learning it is a useful treatment which has been forgotten.

Much of that evidence is old, and newer studies are needed. But it is a skill. This means that you can practise it, badly at first, like any other.`,
    `Buy time. "Let me check, and I will tell you tomorrow." You do not have to answer in the moment.

Keep it short. "I cannot do Saturday." The more reasons you give, the more there is to argue with.

Expect the guilt. It shows that you are doing something new, and not something wrong. See if it is smaller after a day.

Offer what is true. "I cannot lend you money. I can help you to ring the bank."

Repeat, and do not raise your voice. The second and third times are where most boundaries are made.

Begin with an easy person. Practise on the café that got your order wrong, before you practise on your mother.`,
    `Every Friday, Ben's colleague sent him something "quick". It took his Friday evening. He was known as a really nice person.

He wrote his sentence on a card and put it beside the screen: "I can look at that on Monday." He sent it, and then he felt ill for an hour. The answer was a thumbs-up.

Nothing more happened. It annoyed him a little, to think of all the Fridays.`,
    `"Boundaries push people away." They often keep people close, because there is less resentment.

"If they loved me, they would know." They cannot see it unless you say it.

"I need them to agree." You do not. They may be disappointed, and you will both live.

Setting a limit with someone who frightens or controls you can be dangerous. Speak to a domestic abuse service first.`,
    'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1), e12216.',
  ),
  'wellbeing-vulnerability-trust': topicDepth(
    `- Telling people things only after they are solved
- Joking when it gets close
- Sharing everything at once, and then hiding for a week
- Testing people instead of asking them
- Wanting to be known, and being terrified of being seen

If trusting someone once hurt you, being careful makes sense. The aim is not to open up to everybody. It is to be able to choose.`,
    `In seven studies, researchers compared how people see their own vulnerable moments with how they see the same moments in others. These were things like asking for help, admitting a mistake or saying "I love you" first. People judged their own openness more harshly than other people did. What feels like weakness from inside can look like courage from outside. The researchers called it the "beautiful mess effect".

It is an average, and it does not mean that everyone will respond well. That is why it helps to go step by step.`,
    `Go in small steps. Share something that matters a little. See what they do with it. Then decide about the next step.

Notice what trustworthy people do. They keep it private. They do not use it later. They are the same when others are there. They can say sorry.

Say what you need. "I do not need advice. Could you only listen?"

Allow for clumsiness. A person can care about you and still say the wrong thing.

Mind your timing. Someone who is late for a train cannot hold your secret.

Trust yourself first. "If this goes badly, I will be hurt, and I will be able to look after myself."`,
    `Nikhil had been sober for five months and had told nobody at work. When the team went out he said that he was driving. He did not own a car.

One evening a colleague asked, quite gently, about the car. He could have made another joke. He said, "I do not drink any more. It was becoming a problem." It was quiet for about two seconds. She said, "My brother too," and ordered two ginger beers.

He was awake half the night, sure that he had said too much. In the morning there was a message with a picture of a very small toy car.`,
    `"Being vulnerable means telling everyone everything." It means letting the right person see something true.

"I was betrayed, so I cannot judge people." You may be able to judge them better now, if you go slowly.

"They should earn my trust before I give any." It usually grows in turns, a little from each.`,
    'Bruk, A., Scholl, S. G. & Bless, H. (2018). Beautiful mess effect: self-other differences in evaluation of showing vulnerability. Journal of Personality and Social Psychology, 115(2), 192 to 205.',
  ),
  'wellbeing-grief-loss': topicDepth(
    `- Waves that come without warning, often in supermarkets
- Forgetting for a second, and then remembering
- Being angry with the person, the doctors, yourself, or people who still have theirs
- Relief, and shame about the relief
- Not being able to read, plan or care about small talk

People grieve for a person, and also for a pregnancy, a pet, a marriage, a country, their health, or the life that they had expected.`,
    `Most people do not need treatment for grief. They need time, company and practical help. For some, the pain stays as sharp as in the first weeks and life stands still. A review of 14 studies suggested that this happens to about one bereaved adult in ten. The authors asked for caution, because the studies were very different from one another.

It has a name, prolonged grief disorder, and there are specific therapies for it. It does not mean that you loved more, or that you are grieving in the wrong way.`,
    `Let it come and go. You can cry in the morning and laugh at lunch. Moving between the two is how many people get through it.

Accept the lasagne. When people ask what they can do, give them a job: the bins, the forms, the school run.

Keep a link. Cook their dish, wear the watch, talk to them in the car. You do not have to let go in order to go on.

Prepare for the dates. Birthdays, anniversaries and the first of everything. Decide beforehand where you will be and with whom, and keep the right to change your mind.

Lower your expectations of your memory and energy for a good while.

Eat something and lie down, even if you do not sleep.`,
    `Anneke's husband died in February. In June, people stopped asking. She was still setting out two cups.

A neighbour who had lost her own husband said, "I set out two for three years. Then one day it was one. I cried more about that." It was the first thing that had helped. Anneke did not feel that she was mending. She felt that she was not strange.

She still has the second cup. Sometimes her granddaughter uses it.`,
    `"There are five stages." Grief does not follow an order, and it is not an exam.

"After a year you should be over it." Most people learn to live with it. Few get over it.

"Do not mention them, it will upset her." She has not forgotten. Most people are glad to hear the name.

If grief is as heavy after many months, if you cannot take part in life, or if you wish that you had died too, please speak to a doctor or use Get help now.`,
    'Lundorff, M. et al. (2017). Prevalence of prolonged grief disorder in adult bereavement: a systematic review and meta-analysis. Journal of Affective Disorders, 212, 138 to 149.',
  ),
  'wellbeing-trauma-recovery': topicDepth(
    `- Your body reacts before you know why
- Pictures, smells or sounds that bring it back
- Avoiding streets, films, dates or subjects
- Being on guard, or far away, as if behind glass
- Shame, even though it was done to you
- Feeling fine for years, and then not

These are the ways a nervous system tries to protect you after something overwhelming. They made sense then. They may no longer be needed now.`,
    `Researchers have looked at 54 studies which followed people over time after something potentially traumatic. The most common path was resilience, which means that people stayed fairly steady. Others struggled and then recovered. Some went on struggling, and in some the difficulties came later.

Nobody chooses their path. If you are one of those who are still struggling, it is not because you did something wrong. There are therapies for trauma that have been well tested, including trauma-focused CBT and EMDR, and it is never too late to begin.`,
    `Come back to now. Say the date, your age and where you are. Name five things you can see. "That was then. This is my kitchen."

Know your triggers, and plan for them. You are allowed to leave, sit by the door or see the film another time.

Keep a routine. Regular meals, sleep and movement help a body to learn that it is safe.

Do not force the story. You can get better without telling everyone everything. If you do tell it, choose a safe person and stop when you want to.

Go gently with alcohol and drugs. They can bring relief, and make sleep and fear worse.

Look for a professional who is trained in trauma. You can ask, "How would we make sure that I am ready?"`,
    `For eleven years Samuel sat facing the door in every restaurant. His children thought that all fathers did.

What took him to therapy was not the accident itself but his daughter, who had begun to look for the door too. The first sessions were not about the accident at all. They were about sleeping, and about noticing when his shoulders went up.

Later, he did tell it, and it was as bad as he had thought. It was also finished, by the end of the hour, which it had never been before. He still likes the seat by the wall.`,
    `"If I do not think about it, it will go away." Avoiding it brings short relief, and often keeps it alive.

"Others had it worse." Pain is not a competition.

"I should have fought back." Freezing is an automatic survival response. It is not consent, and it is not weakness.

"I am broken for ever." Many people get better, and many live well with what remains.`,
    'Galatzer-Levy, I. R., Huang, S. H. & Bonanno, G. A. (2018). Trajectories of resilience and dysfunction following potential trauma: a review and statistical evaluation. Clinical Psychology Review, 63, 41 to 55.',
  ),
  'wellbeing-life-transitions': topicDepth(
    `- Not knowing how to introduce yourself any more
- Missing a life that you chose to leave
- Being congratulated, and wanting to cry
- Changing your mind every morning
- Being tired from having to think about everything, because nothing is a habit yet

Even a change that you wanted involves losing something: a routine, a role, a street, a version of yourself. It is fair to be excited and sad on the same day.`,
    `A review of long-term data from 188 publications, with almost 66,000 people, looked at how wellbeing changes after events such as marriage, divorce, bereavement, having a child, losing a job and retiring. The events affected how people judged their lives more clearly than how they felt from day to day. The effect also did not depend simply on whether an event was meant to be good or bad.

In other words, it is normal if a "happy" change is hard, and if a "sad" one brings some relief.`,
    `Keep something the same. Your Sunday call, your running route, your breakfast. When a lot is moving, a few fixed points hold you.

Write two lists. What am I losing? What is beginning? Read both of them.

Decide in the right size. For something you can undo, choose and try it for a month. For something you cannot, take longer, and talk to people who have done it.

Imagine both. Live for one day as if you had chosen A, and for the next as if you had chosen B. Notice your body and not only your arguments.

Say goodbye. Have a last meal, take a photograph, write a letter. Endings that are marked are easier to leave.

Allow a clumsy middle. Most people are bad at a new life for a while.`,
    `Olena had wanted to move for years. In the new flat she stood in the kitchen and could not find the light switch, and that was what made her cry.

She told her friends that it was wonderful. Then she told one of them that it was wonderful and awful. They made a list of what she missed, and near the top was the man at the bakery who had known her order.

She went to the same café every morning for a month. She did not especially like the coffee. On the twenty-third day, the woman behind the counter said, "The usual?"`,
    `"If it was the right decision, I would feel sure." Doubt comes with most big decisions, including good ones.

"I should be settled by now." Nobody can tell you how long it takes.

"There is one right path." There are often several that you could make into a good life.`,
    'Luhmann, M. et al. (2012). Subjective well-being and adaptation to life events: a meta-analysis. Journal of Personality and Social Psychology, 102(3), 592 to 615.',
  ),
  'wellbeing-identity-belonging': topicDepth(
    `- Being too much of one thing in one room, and not enough of it in the next
- Changing your voice, your clothes or your name to fit
- Not knowing what you like, after years of being useful
- Being asked where you are really from
- Finding a place where you do not have to translate yourself, and noticing how tired you were

You do not have to be one thing. Most people are several, and it can change over a life.`,
    `The wish to belong is one of the strongest that we have, and doubt about it can colour everything. In a well-known experiment, new university students took part in a short exercise which showed them that nearly everyone worries about fitting in at first, and that it usually gets better. Over the next three years, the African American students who had done it had better marks and reported better health than those in the comparison groups.

That was a small study, with 92 students. A much larger one, with almost 27,000 students at 22 universities, found that the exercise helped most where the university gave people a real chance to belong. A change of thinking cannot replace a welcoming place. Still, "I am struggling, so I do not belong here" is worth questioning.`,
    `Notice where you breathe out. Which people, places and languages make your shoulders come down? Go there more.

Try things without announcing them. A name with one friend, a style for a weekend, a class. You are allowed to find out that it is not for you.

Keep a list of what you know. "I like mornings. I hate being hurried. I care about fairness." Identity is often built from small, certain things.

Choose who gets the explanation. You do not owe everyone your story.

Look for people who are a few years further on.

If it is not safe to be open, protect yourself first. Being private is not being false.`,
    `Tariq was "the English one" at his grandmother's house and "the other one" at school. He became very good at being funny in both.

At twenty-six he joined a cooking group for people whose families came from several places. Somebody made his grandmother's soup, and got it wrong in exactly the way he did. He did not need to be funny. He says that he is not half of anything now. He says that he is twice.`,
    `"You must find your true self." You can also make it, a little at a time.

"If I change, I was pretending before." You can have been honest then, and be honest now.

"Belonging means being the same." It means being missed when you are not there.`,
    'Walton, G. M. & Cohen, G. L. (2011). A brief social-belonging intervention improves academic and health outcomes of minority students. Science, 331(6023), 1447 to 1451.',
    'Walton, G. M. et al. (2023). Where and with whom does a brief social-belonging intervention promote progress in college? Science, 380(6644), 499 to 505.',
  ),
};
