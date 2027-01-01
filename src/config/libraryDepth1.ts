/**
 * Extra depth for Library reads that were complete but short. Each entry adds
 * sections to an existing read (its own sections stay as they are), placed
 * just before "When to look for more support" so that stays last. Bodies use
 * blank lines for paragraphs and "- " lines for lists.
 */
export interface GuideDepth {
  sections: { heading: string; body: string }[];
  extraReferences?: string[];
}

export const GUIDE_DEPTH_1: Record<string, GuideDepth> = {
  procrastination: {
    sections: [
      {
        heading: 'What the research says',
        body: `Studies by Fuschia Sirois and Tim Pychyl describe procrastination as a short-term mood repair. Delaying the task lowers discomfort now, and the cost is passed to your future self. That is why willpower alone rarely works: the problem is how the task feels, not how much you care about it.

Procrastination is linked with higher stress, poorer sleep and more health problems over time. It is also linked with harsh self-criticism. In one well-known study of university students, those who forgave themselves for procrastinating before the first exam procrastinated less before the next one. Kindness made it easier to try again, not easier to give up.`,
      },
      {
        heading: 'Common myths',
        body: `- "I work better under pressure." Most people feel more focused near a deadline, but the work is usually rushed and stress is higher. The feeling of focus is relief, not better work.
- "I just need to feel motivated first." Motivation usually follows action. Starting for a few minutes often brings the motivation you were waiting for.
- "I'm lazy." Lazy people do not usually feel guilty and anxious about tasks. Procrastination is an avoidance problem, and avoidance can be changed.
- "Once I start, I have to finish." Giving yourself permission to stop after ten minutes makes starting far easier.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `When you notice yourself putting something off, try asking:
- If this task felt easy, what would I do first?
- What is the smallest version of this I could do in five minutes?
- What would I tell a friend who was stuck on this?
- What will future me be glad I did today?

Write the answer to one of these down. Making the next step concrete is often enough to begin.`,
      },
    ],
    extraReferences: [
      'Sirois, F. & Pychyl, T. (2013). Procrastination and the priority of short-term mood regulation. Social and Personality Psychology Compass, 7(2), 115 to 127.',
      'Wohl, M. J. A., Pychyl, T. A. & Bennett, S. H. (2010). I forgive myself, now I can study: how self-forgiveness for procrastinating can reduce future procrastination. Personality and Individual Differences, 48(7), 803 to 808.',
    ],
  },

  'living-with-uncertainty': {
    sections: [
      {
        heading: 'Intolerance of uncertainty',
        body: `Psychologists use the term intolerance of uncertainty for finding "not knowing" especially hard to bear. Research by Michel Dugas and colleagues found it sits underneath a lot of persistent worry: people who find uncertainty intolerable tend to worry more, check more and seek more reassurance.

It shows up in everyday ways:
- Needing to know exactly how a plan will go before agreeing to it
- Re-reading messages to work out what someone meant
- Avoiding decisions until you can be sure
- Doing things yourself because others might not do them "right"
- Asking several people the same question

These habits feel protective. Over time they make uncertainty feel more dangerous, because you never get to learn that you can cope with it.`,
      },
      {
        heading: 'Small experiments with not knowing',
        body: `Tolerance for uncertainty grows through practice, in small, safe steps. Some ideas:
- Order something new from a menu without reading reviews.
- Send a message and do not check for a reply for an hour.
- Go for a walk without planning the route.
- Make a small decision quickly and stick with it.

After each one, notice what happened. Was it as bad as you expected? How did you cope? These experiments are part of cognitive behavioural treatment for generalised anxiety, and they work by giving your brain new evidence.`,
      },
      {
        heading: 'Helping someone who struggles with uncertainty',
        body: `If someone you care about keeps asking for reassurance, it is natural to keep answering. Answering brings relief for a moment, then the doubt returns.

You can help by responding warmly while gently not giving the same reassurance again: "I can see you're worried. I've answered that, and I think you can sit with not knowing for a bit. Shall we do something together?" This is kinder in the long run, because it helps the worry lose its grip.`,
      },
    ],
    extraReferences: [
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.',
    ],
  },

  'exam-and-deadline-anxiety': {
    sections: [
      {
        heading: 'Helpful and unhelpful nerves',
        body: `Some nerves before an exam or deadline are useful. Moderate arousal sharpens attention and helps you prepare. Problems start when anxiety is strong enough to take over: when you cannot revise because you are too worried, or your mind goes blank in the exam.

Research on test anxiety separates two parts: worry, the thoughts about failing and what it will mean, and emotionality, the racing heart, nausea and tension. Worry is the part most linked with lower performance, because it uses up the working memory you need for the task. That is why calming the body helps, but so does answering the thoughts.`,
      },
      {
        heading: 'Study methods that lower anxiety',
        body: `Feeling unprepared fuels anxiety, and some study methods give a much stronger sense of being ready than others. A large review by John Dunlosky and colleagues found two methods stand out:
- Practice testing: past papers, flashcards and writing out what you remember from memory.
- Spaced practice: shorter sessions spread over days, rather than one long cram.

Re-reading and highlighting feel productive but help much less. Testing yourself can feel harder, and that difficulty is what builds memory. It also gives you real evidence of what you know, which is calming.`,
      },
      {
        heading: 'Supporting a student',
        body: `If you are a parent, partner or friend of someone with exam anxiety, what helps most is steady, calm support rather than pressure. Ask how they are, not only how revision is going. Help with practical things like meals and a quiet space. Remind them that a result is information, not a verdict on who they are.

Avoid comparisons with siblings or friends, and avoid catastrophising about what a poor result would mean. If anxiety is severe, encourage them to speak to their school, college or university wellbeing service.`,
      },
    ],
  },

  'switching-off-after-work': {
    sections: [
      {
        heading: 'Four kinds of recovery',
        body: `Research by Sabine Sonnentag and Charlotte Fritz describes four experiences that help people recover after work:
- Detachment: not thinking about work, mentally as well as physically.
- Relaxation: low-effort activities that calm the body, such as a bath, music or a slow walk.
- Mastery: something absorbing and a little challenging that is not work, like learning a language, cooking or a sport.
- Control: choosing how you spend your own time.

People who get more of these tend to have lower burnout, better sleep and more energy the next day. Most people need a mix: not only rest, but something that gives a sense of achievement outside work.`,
      },
      {
        heading: 'When you work from home',
        body: `Working from home can blur the line between work and rest. Without a commute, there is no natural moment where work ends.

It helps to create one:
- Keep work in one place, and put it away at the end of the day if you can.
- Change clothes or go for a short walk to mark the end.
- Turn off work notifications on your phone outside working hours.
- Write tomorrow's top three tasks before you stop, so your mind does not have to hold them.`,
      },
      {
        heading: 'When thoughts about work keep coming',
        body: `Even with good routines, work thoughts can intrude in the evening or at night. Trying to push them away often makes them louder.

Try writing them down instead: a short list of what is on your mind and what you will do about it tomorrow. If a thought comes back, remind yourself it is on the list. If worry about work is keeping you awake most nights, it may be a sign that demands are too high, and worth talking to your manager or GP about.`,
      },
    ],
  },

  'loneliness-connection': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research led by John Cacioppo suggested loneliness works like hunger or thirst: an uncomfortable signal that pushes us towards something we need, in this case connection. When loneliness lasts, though, it can change how we see others. Lonely people tend to become more alert to rejection, notice more negative social signals, and expect less from others. This makes reaching out feel riskier, which can keep loneliness going.

Long-term loneliness is linked with poorer sleep, higher stress, low mood and poorer physical health. That is not a reason to feel alarmed, but it is a reason to take it seriously and act on it kindly.`,
      },
      {
        heading: 'Loneliness is not the same as being alone',
        body: `Some people live alone and rarely feel lonely. Others are surrounded by people and feel deeply lonely. Loneliness is about the gap between the connection you have and the connection you want.

There are different kinds:
- Emotional loneliness: missing a close, trusted person.
- Social loneliness: missing a wider network or sense of belonging.
- Existential loneliness: feeling fundamentally alone or not understood.

Knowing which kind you feel can help you choose what to do. A wider network will not fill the gap left by a close relationship, and the reverse is also true.`,
      },
      {
        heading: 'Small steps that build connection',
        body: `Connection usually grows through repeated small contacts rather than one big step. Ideas include:
- Going to the same class, café or group regularly, so faces become familiar.
- Sending one short message a week to someone you have lost touch with.
- Volunteering, which gives shared purpose and easy conversation.
- Saying yes to one invitation you would usually turn down.

It is normal for early contacts to feel awkward. That does not mean they are not working.`,
      },
    ],
    extraReferences: [
      'Cacioppo, J. T. & Patrick, W. (2008). Loneliness: Human Nature and the Need for Social Connection. W. W. Norton.',
    ],
  },

  'work-stress': {
    sections: [
      {
        heading: 'Demands, control and support',
        body: `One of the best-tested ideas in work psychology, first described by Robert Karasek, is that stress is highest when demands are high and control is low. Later research added support: good backing from managers and colleagues protects people even when work is demanding.

This gives three places to look:
- Demands: Is the workload realistic? Are deadlines clear?
- Control: Do you have any say in how and when you work?
- Support: Is there someone to ask for help, and do they respond?

Even a small change in one of these can make a real difference. Asking for a clearer priority, a little flexibility, or a regular check-in can reduce strain more than working harder.`,
      },
      {
        heading: 'Burnout',
        body: `When work stress goes on for a long time without enough recovery, it can lead to burnout. The World Health Organization describes burnout as resulting from chronic workplace stress that has not been successfully managed, with three main features:
- Exhaustion: feeling drained, with no energy left.
- Distance from work: feeling cynical, detached or negative about your job.
- Reduced effectiveness: feeling you can no longer do your job well.

Burnout is not a personal failing. It is a sign that demands and resources have been out of balance for too long. Recovery usually needs changes at work as well as rest.`,
      },
      {
        heading: 'Keeping a record',
        body: `If you are struggling with workload, unclear expectations or a difficult manager, keeping a simple record helps. Note what was asked of you, when, and what happened. This makes conversations with managers or HR clearer, and protects you if things escalate.

If you are being bullied, harassed or discriminated against, a record is especially important. You do not have to manage that on your own: speak to HR, a union representative or an employment advice service.`,
      },
    ],
    extraReferences: [
      'World Health Organization (2019). Burn-out an "occupational phenomenon": International Classification of Diseases.',
    ],
  },

  'comparing-bodies': {
    sections: [
      {
        heading: 'Upward and downward comparison',
        body: `Comparing ourselves with others is a normal part of how humans make sense of ourselves. Comparing with someone we see as better off is called upward comparison. With bodies, upward comparison is very common, and a large review of studies found it is consistently linked with feeling worse about your own body.

Comparison online is especially unhelpful because what we see is selected, posed, lit, filtered and sometimes edited. We compare our everyday selves with other people's best moments. Research has found that even a short time looking at idealised images can lower body satisfaction.`,
      },
      {
        heading: 'Curating your feed',
        body: `You have more control over what you see than it can feel like. Studies suggest that seeing a wider range of bodies, and content that is not about appearance at all, can improve how people feel about themselves.

Try this for two weeks:
- Unfollow or mute accounts that leave you feeling worse about your body.
- Follow people with a range of body sizes, ages, abilities and skin colours.
- Follow accounts about interests that have nothing to do with appearance.
- Notice how you feel after scrolling, and adjust again.`,
      },
      {
        heading: 'What your body does for you',
        body: `A body image approach called functionality appreciation focuses on what your body does rather than how it looks. Studies by Jessica Alleva and colleagues found that writing about body functionality improved body satisfaction.

Try writing a few sentences about what your body allows you to do: move, hug someone, taste food, laugh, heal, rest. This is not about forcing yourself to love how you look. It is about giving your body credit for more than its appearance.`,
      },
    ],
    extraReferences: [
      'Alleva, J. M. et al. (2015). Expand Your Horizon: a programme that improves body image and reduces self-objectification by training women to focus on body functionality. Body Image, 15, 81 to 89.',
    ],
  },

  'life-transitions': {
    sections: [
      {
        heading: 'Endings, the in-between and new beginnings',
        body: `William Bridges, who wrote about change for decades, described transitions as having three phases:
- An ending: letting go of how things were, even if the change is welcome.
- A neutral zone: an in-between time when the old has gone but the new is not settled.
- A new beginning: when the new situation starts to feel like yours.

The neutral zone is often the hardest. People can feel lost, unmotivated or anxious, and wonder if they made a mistake. Knowing this phase is normal can make it easier to get through. It is often also a creative time, when new possibilities open up.`,
      },
      {
        heading: 'What helps people adapt',
        body: `Research on adapting to change points to a few things that help:
- Keeping some routines steady, such as meals, sleep and exercise, while other things change.
- Staying connected with people who know you.
- Making meaning of the change: how it fits your values or story.
- Focusing on what you can control, and letting go of what you cannot.
- Giving yourself time. Most people need months, not weeks, to settle after a big change.`,
      },
      {
        heading: 'Questions for a time of change',
        body: `Writing about these can help you understand what you are going through:
- What am I leaving behind, and what do I miss about it?
- What am I glad to leave behind?
- What do I want to carry with me into the next chapter?
- What is one small thing that would help me feel more settled this week?`,
      },
    ],
    extraReferences: [
      'Bridges, W. (2004). Transitions: Making Sense of Life\'s Changes (2nd ed.). Da Capo Press.',
    ],
  },

  'worry-vs-problem-solving': {
    sections: [
      {
        heading: 'Why worry keeps going',
        body: `Worry often feels useful. People say it helps them prepare, stops them being caught off guard, or shows they care. Researchers call these positive beliefs about worry, and they help keep it going.

In practice, worry rarely leads to solutions. It tends to circle the same questions without reaching an answer. Research by Thomas Borkovec found that worry is mostly verbal thinking, which keeps us in our heads and can stop us fully processing the feelings underneath. That is one reason it can feel endless.`,
      },
      {
        heading: 'Worry time',
        body: `Another way is to set aside a short, fixed time each day to worry, for example fifteen minutes in the early evening. Studies of it have had mixed results, but many people find this helps.

How it works:
- When a worry comes during the day, write it down and tell yourself you will think about it at worry time.
- Return to what you were doing.
- At worry time, look at your list. Some worries will no longer matter.
- For the rest, sort them: can you act on this? If so, plan one step. If not, practise letting it go.
- When the time is up, stop, even if you have not finished.

Over a few weeks, many people find worry takes up much less of the day.`,
      },
      {
        heading: 'An example of problem-solving',
        body: `Problem: "I can't keep up with my bills."

- Define it: two bills are overdue and I'm short £200 this month.
- List options: call the companies to ask for a payment plan, look for free debt advice, cut back on a subscription, ask family for a short-term loan.
- Weigh them up: a payment plan and free advice seem most realistic.
- Choose and plan: I'll call the energy company on Monday morning and book a debt advice appointment.
- Review: on Friday, check what happened and what to do next.

Breaking a problem down like this turns a looping worry into a set of steps.`,
      },
    ],
    extraReferences: [
      'Borkovec, T. D., Alcaine, O. M. & Behar, E. (2004). Avoidance theory of worry and generalized anxiety disorder. In Heimberg, R. G. et al. (Eds.), Generalized Anxiety Disorder: Advances in Research and Practice. Guilford Press.',
    ],
  },

  'habits-that-stick': {
    sections: [
      {
        heading: 'How long habits take',
        body: `A popular idea says habits take 21 days. A study by Phillippa Lally and colleagues tracked people forming a new daily habit and found it took on average about 66 days for the behaviour to become automatic, with a wide range from around 18 days to over 250, depending on the person and the habit.

The same study found that missing a day now and then did not undo progress. What mattered was coming back to it. So if a habit feels slow to stick, that is normal, not a sign you are doing it wrong.`,
      },
      {
        heading: 'Cues, routines and rewards',
        body: `Habits form when a behaviour is repeated in the same situation, so the situation starts to trigger it automatically. A cue (a time, place or previous action) leads to a routine (the behaviour), followed by a reward (something that feels good).

To build a habit:
- Choose a clear cue, such as "after I brush my teeth" or "when I sit on the train".
- Make the behaviour small enough to do even on a bad day.
- Notice something rewarding afterwards, even just a moment of satisfaction.

To break one, change the cue (avoid it, or make it harder to reach), or replace the routine with something else that gives a similar reward.`,
      },
      {
        heading: 'Making it easier',
        body: `Research on behaviour change shows that the environment often matters more than willpower. Small changes that make good habits easier and unwanted habits harder are surprisingly powerful:
- Leave running shoes by the door.
- Keep fruit on the counter and snacks out of sight.
- Put your phone in another room at night.
- Keep a book on your pillow.

Ask yourself: how can I make the thing I want to do the easiest option?`,
      },
    ],
    extraReferences: [
      'Lally, P. et al. (2010). How are habits formed: modelling habit formation in the real world. European Journal of Social Psychology, 40(6), 998 to 1009.',
      'Wood, W. & Neal, D. T. (2007). A new look at habits and the habit-goal interface. Psychological Review, 114(4), 843 to 863.',
    ],
  },

  'grief-for-living-losses': {
    sections: [
      {
        heading: 'Why these losses are so hard',
        body: `Grief researcher Kenneth Doka coined the term disenfranchised grief for losses that are not openly acknowledged or supported, such as the end of a friendship, a miscarriage, infertility, a pet, an estranged family member, a job, or a person who is still alive but changed by illness.

Without the usual rituals and recognition, people can feel they are not allowed to grieve, or that they should be over it. They may grieve alone, which can make the pain heavier and longer lasting. Naming the loss, to yourself and to others, is often the first step in letting yourself grieve it.`,
      },
      {
        heading: 'Holding two things at once',
        body: `Pauline Boss, who developed the idea of ambiguous loss, suggests a helpful way of thinking: "both/and" rather than "either/or". For example:
- My parent is both here and not here.
- I am both relieved and sad that the relationship ended.
- I can both grieve the life I planned and build a new one.

Holding both sides can ease the pressure to resolve feelings that do not have a neat answer.`,
      },
      {
        heading: 'Creating your own ritual',
        body: `When a loss has no funeral or ceremony, creating a small ritual can help. This might be writing a letter you do not send, planting something, lighting a candle on a meaningful date, or spending time in a place connected to what you lost.

Rituals give the loss a shape and a place. They can be private or shared with people who understand.`,
      },
    ],
    extraReferences: [
      'Doka, K. J. (Ed.) (2002). Disenfranchised Grief: New Directions, Challenges, and Strategies for Practice. Research Press.',
      'Boss, P. (2006). Loss, Trauma, and Resilience: Therapeutic Work with Ambiguous Loss. W. W. Norton.',
    ],
  },

  'window-of-tolerance': {
    sections: [
      {
        heading: 'Where the idea comes from',
        body: `The window of tolerance was described by psychiatrist Daniel Siegel. It is used widely in trauma-informed care because it gives people a simple, non-judgemental way to understand their reactions.

Above the window is hyperarousal: anxious, angry, panicky, on edge, unable to settle. Below it is hypoarousal: numb, flat, shut down, foggy, far away. Inside the window, you can feel strong emotions and still think, connect and respond. Stress, trauma, poor sleep and illness can all narrow the window, so it takes less to push you out of it.`,
      },
      {
        heading: 'Signs you are leaving the window',
        body: `Learning your early signs helps you act sooner. Common signs of moving above the window include a faster heart, clenched jaw, talking quickly, irritability and racing thoughts. Common signs of moving below it include heaviness, yawning, staring, feeling unreal, difficulty speaking and wanting to hide.

Try writing down your own signs for each. Share them with someone close, so they can notice too.`,
      },
      {
        heading: 'Different tools for different states',
        body: `What helps depends on where you are:
- Above the window, calming tools help: slow breathing with a long out-breath, pressing your feet into the floor, cool water on your face, a slow walk.
- Below the window, gently energising tools help: standing up, moving, strong tastes or smells, naming things you can see, splashing water, talking to someone.

Using a calming tool when you are already shut down can make you feel more distant, so it is worth knowing the difference.`,
      },
    ],
    extraReferences: [
      'Siegel, D. J. (1999). The Developing Mind: Toward a Neurobiology of Interpersonal Experience. Guilford Press.',
    ],
  },

  'trauma-informed-support': {
    sections: [
      {
        heading: 'Questions to ask a service or therapist',
        body: `If you are looking for support, these questions can help you work out whether a service is trauma-informed:
- How do you make sure I feel safe and in control during sessions?
- Can I choose what to talk about, and when?
- Can I bring someone with me, or stop a session if I need to?
- What experience do you have working with trauma?
- How will you explain what we are doing and why?

A good service will welcome these questions and answer them clearly.`,
      },
      {
        heading: 'Treatments with good evidence',
        body: `For post-traumatic stress, clinical guidelines recommend trauma-focused psychological therapies. The most widely recommended are trauma-focused cognitive behavioural therapy, including cognitive processing therapy and prolonged exposure, and eye movement desensitisation and reprocessing (EMDR).

For complex or long-term trauma, treatment often starts with stabilisation: building safety, skills for managing emotions, and trust, before working directly on memories. Going at a pace that feels manageable is part of good care, not a delay.`,
      },
      {
        heading: 'Trauma-informed relationships at home',
        body: `The same principles can help in everyday relationships: offering choices, being predictable, explaining before you act, respecting a no, and repairing after conflict. For someone who has been through trauma, small things like knocking before entering, not surprising them from behind, or giving warning before plans change can make a big difference to feeling safe.`,
      },
    ],
    extraReferences: [
      'National Institute for Health and Care Excellence (2018). Post-traumatic stress disorder (NG116).',
    ],
  },

  'imposter-feelings': {
    sections: [
      {
        heading: 'Where the idea comes from',
        body: `Psychologists Pauline Clance and Suzanne Imes first described the "imposter phenomenon" in 1978, after noticing that many high-achieving women they worked with believed they were not really capable, despite clear evidence of success. Later research showed imposter feelings are common across genders, ages and professions.

It is not a diagnosis. It is a pattern of thinking: attributing success to luck, timing or other people's mistakes, while attributing any difficulty to a lack of real ability. This pattern can lead to overworking, avoiding new challenges and anxiety about being "found out".`,
      },
      {
        heading: 'The imposter cycle',
        body: `Clance described a cycle that keeps imposter feelings going:
- A new task brings anxiety and self-doubt.
- You either over-prepare or put it off, then rush.
- The task goes well.
- You put it down to the extra effort or luck, not ability.
- You feel briefly relieved, then the doubt returns with the next task.

Breaking the cycle means noticing how you explain your successes, and practising giving yourself fair credit.`,
      },
      {
        heading: 'When the feeling is about belonging',
        body: `For people who are the first in their family to go to university, or one of few people like them in a workplace, imposter feelings can be tangled up with real experiences of not being made welcome, or of bias.

In that case, the problem is not only in your thinking. Finding others with similar experiences, mentors who understand, and naming unfair treatment when it happens can matter as much as working on self-doubt.`,
      },
    ],
    extraReferences: [
      'Clance, P. R. & Imes, S. A. (1978). The imposter phenomenon in high achieving women: dynamics and therapeutic intervention. Psychotherapy: Theory, Research and Practice, 15(3), 241 to 247.',
      'Bravata, D. M. et al. (2020). Prevalence, predictors, and treatment of impostor syndrome: a systematic review. Journal of General Internal Medicine, 35(4), 1252 to 1275.',
    ],
  },

  'feeling-disconnected': {
    sections: [
      {
        heading: 'Turning towards',
        body: `John Gottman's research with couples found that small everyday moments matter a great deal. A "bid" is any attempt to connect: a comment, a question, a touch, a joke. Partners can turn towards the bid (respond with interest), turn away (ignore it) or turn against it (respond with irritation).

In his studies, couples who stayed together turned towards each other's bids much more often than couples who later separated. The good news is that turning towards is a skill anyone can practise: looking up from your phone, responding to a small comment, asking a follow-up question.`,
      },
      {
        heading: 'Talking about distance without blame',
        body: `Raising disconnection can feel risky. It helps to start gently, speak about your own feelings, and make a clear, positive request:
- "I've been missing you lately. Could we have an evening together this week without phones?"
- "I feel like we've been passing each other. Can we go for a walk on Sunday and catch up?"

Avoid starting with criticism, such as "You never make time for me", which tends to lead to defensiveness rather than closeness.`,
      },
      {
        heading: 'Rebuilding closeness',
        body: `Closeness often comes back through small, regular rituals rather than big gestures:
- A proper greeting and goodbye each day.
- A short daily check-in about each other's day.
- A regular time together that is protected from interruptions.
- Noticing and thanking each other for small things.

Research on gratitude in relationships suggests that expressing appreciation helps both partners feel more connected.`,
      },
    ],
  },

  'financial-stress': {
    sections: [
      {
        heading: 'Money and mental health go both ways',
        body: `Research has found a strong two-way link between money problems and mental health. Debt and financial insecurity increase the risk of anxiety, depression and poor sleep. In turn, low mood, anxiety and some mental health conditions can make it harder to manage money, open bills or keep track of spending.

This can become a cycle. Breaking it often needs action on both sides: practical steps on money, and support for wellbeing.`,
      },
      {
        heading: 'Avoidance and the ostrich effect',
        body: `When money is a worry, it is common to avoid looking: leaving bills unopened, not checking your bank balance, ignoring calls. Researchers call this the ostrich effect. Avoidance brings short-term relief, but problems usually grow, and the fear of what you might find often turns out to be worse than the reality.

A gentle way to start is to set aside a short, fixed time, with a drink and some music if it helps, to open one or two letters or check one account. Then do something kind for yourself afterwards.`,
      },
      {
        heading: 'Free help is available',
        body: `In many countries, free, confidential debt advice charities can help you list what you owe, prioritise debts, contact creditors and set up manageable repayment plans. They can also check whether you are entitled to benefits, grants or discounts you are not claiming.

Be cautious about companies that charge fees for debt help or offer quick fixes. Free, regulated advice is usually the safest first step.`,
      },
    ],
  },

  'conflict-without-damage': {
    sections: [
      {
        heading: 'The four patterns to watch',
        body: `Gottman's research identified four patterns in conflict that predict relationship breakdown, which he called the four horsemen:
- Criticism: attacking the person rather than the behaviour. "You're so selfish."
- Contempt: mockery, eye-rolling, sarcasm or disgust. This was the strongest predictor of all.
- Defensiveness: deflecting responsibility. "It's not my fault, you…"
- Stonewalling: shutting down and withdrawing from the conversation.

Each has an antidote: a gentle start-up instead of criticism, appreciation instead of contempt, taking some responsibility instead of defensiveness, and a short break to calm down instead of stonewalling.`,
      },
      {
        heading: 'Taking a break the right way',
        body: `When a conversation gets heated, the body's stress response can make it almost impossible to listen. Gottman called this flooding. A short break helps, but how you take it matters.

Say you need a break and when you will come back: "I'm getting too worked up. Can we take twenty minutes and come back to this?" During the break, do something calming rather than rehearsing your argument. Then return as promised. Leaving without saying when you will be back can feel like rejection to the other person.`,
      },
      {
        heading: 'Phrases that help',
        body: `- "I can see this really matters to you."
- "Can I try saying that again, more calmly?"
- "I think I got defensive there. What I meant was…"
- "What would help right now?"
- "I'm on your side, even though we disagree."

These are small repair attempts. Research shows that couples who make and accept repair attempts during conflict do much better over time.`,
      },
    ],
  },

  'breakup-or-divorce': {
    sections: [
      {
        heading: 'Why breakups hurt so much',
        body: `Brain imaging studies have found that seeing a photo of an ex after a breakup activates brain areas involved in physical pain and in craving. This helps explain why a breakup can feel physical, and why the urge to check their social media or get in touch can be so strong.

The pain is real, and it usually eases with time and distance. Reducing reminders, such as muting or unfollowing for a while, can help the urges fade more quickly.`,
      },
      {
        heading: 'Rumination after a breakup',
        body: `It is common to go over and over what went wrong. Some reflection helps you learn and move on. Endless replaying usually keeps the pain fresh without bringing new understanding.

Try writing about the relationship for twenty minutes, once or twice, with the aim of making sense of it rather than finding someone to blame. Research on expressive writing suggests this can help people process difficult experiences. Then, when thoughts loop, gently bring your attention back to the present.`,
      },
      {
        heading: 'Questions for reflection',
        body: `When you feel ready, these questions can help you take what is useful from the relationship:
- What did I value in this relationship?
- What did I learn about what I need?
- What would I want to do differently next time?
- What parts of myself do I want to reconnect with now?`,
      },
    ],
    extraReferences: [
      'Kross, E. et al. (2011). Social rejection shares somatosensory representations with physical pain. Proceedings of the National Academy of Sciences, 108(15), 6270 to 6275.',
    ],
  },

  'anxiety-body': {
    sections: [
      {
        heading: 'Common body signs, explained',
        body: `Each body sign of anxiety has a purpose in the alarm system:
- A racing heart pumps blood to the muscles, ready for action.
- Fast breathing brings in more oxygen, which can cause tingling and light-headedness if it goes on.
- Tense muscles prepare you to move quickly, which can cause aches and headaches.
- A churning stomach happens because digestion slows when the body is on alert.
- Sweating cools the body in case you need to run.
- Feeling unreal or spaced out can happen when the brain narrows attention to a threat.

Understanding why each sign happens can make them less frightening. They are uncomfortable, but they are your body trying to protect you.`,
      },
      {
        heading: 'Why calming the body works',
        body: `The nervous system has a calming branch, sometimes called the rest-and-digest system. Slow breathing, especially with a longer out-breath than in-breath, activates it and helps slow the heart.

Other ways to switch on the calming system include gentle muscle relaxation, warmth, a slow walk, and spending time with people who make you feel safe. Regular exercise also helps, because it trains your body to recover from a raised heart rate.`,
      },
      {
        heading: 'Getting used to the sensations',
        body: `Sometimes people become frightened of the body sensations themselves. A racing heart becomes a sign of danger, which makes anxiety rise further. Cognitive behavioural therapy sometimes uses gentle exercises, such as running on the spot to raise the heart rate, to help people learn that the sensations are safe.

If you have a heart or breathing condition, or are unsure whether symptoms are anxiety, check with your doctor first.`,
      },
    ],
  },

  'needs-in-relationships': {
    sections: [
      {
        heading: 'Needs, wants and requests',
        body: `It can help to separate three things:
- A need is something important for your wellbeing, such as feeling respected, having time alone, or feeling close.
- A preference is something you would like, but could manage without.
- A request is a specific action that would help meet a need.

For example, the need might be feeling valued, and the request might be "Could you ask about my day when you get home?" Clear, specific requests are much easier for others to respond to than general complaints.`,
      },
      {
        heading: 'Where hiding needs comes from',
        body: `Many people learned early on that having needs was risky. In some families, needs were met with irritation, mockery or not being met at all. Children adapt by becoming very independent, keeping quiet about what they want, or focusing on others' needs instead.

These patterns made sense at the time. As adults, they can lead to resentment, loneliness and feeling unseen. Noticing where the pattern came from can make it easier to try something different.`,
      },
      {
        heading: 'A simple script',
        body: `This structure, adapted from nonviolent communication, can help:
- When: describe the situation without blame. "When we didn't talk all weekend…"
- I feel: name your feeling. "…I felt lonely…"
- Because I need: name the need. "…because I need to feel connected to you."
- Would you: make a clear request. "Would you be up for a walk together on Sunday?"

It may feel stiff at first. Over time you can make it your own.`,
      },
    ],
    extraReferences: [
      'Rosenberg, M. B. (2015). Nonviolent Communication: A Language of Life (3rd ed.). PuddleDancer Press.',
    ],
  },
};
