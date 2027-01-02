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
