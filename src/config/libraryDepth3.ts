import type { GuideDepth } from './libraryDepth1';

/**
 * Third batch of extra depth, for the pressure, self-worth and expectations
 * reads. Same shape as GUIDE_DEPTH_1.
 */
export const GUIDE_DEPTH_3: Record<string, GuideDepth> = {
  'carrying-expectations': {
    sections: [
      {
        heading: 'What the research says',
        body: `Self-determination theory, developed by Edward Deci and Richard Ryan, distinguishes between goals we choose because they matter to us and goals we pursue to win approval or avoid guilt. Decades of research show that self-chosen goals bring more wellbeing, persistence and satisfaction, even when the outcome is the same.

Studies of young people from families or cultures with strong expectations show that pressure itself is not always harmful. What matters is whether expectations come with warmth and support, and whether there is room to disagree. Expectations combined with conditional approval are most strongly linked with anxiety and low mood.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I disappoint them, I'm ungrateful." You can be grateful and still choose a different path.
- "Their expectations are just love." Often they are, and you can still decide which ones fit you.
- "I have to choose between my family and myself." Many people find a middle way that honours both.
- "I'll know what I want once I've met everyone's expectations." It usually works the other way round.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which expectations did I choose, and which did I inherit?
- If no one were watching, what would I do differently?
- Which expectation feels heaviest right now?
- What would a kind conversation about it sound like?`,
      },
    ],
    extraReferences: [
      'Ryan, R. M. & Deci, E. L. (2017). Self-Determination Theory. Guilford Press.',
    ],
  },
  'carrying-something-unsaid': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Michael Slepian found that the burden of a secret comes less from hiding it in conversation and more from how often the mind returns to it when we are alone. People typically carry many secrets at once, and those that feel shameful or isolating weigh the most.

James Pennebaker's expressive writing studies asked people to write about difficult experiences for 15 to 20 minutes on a few days. Later reviews found benefits on average, though they are usually small and vary from person to person. Writing privately can be a first step before telling anyone.

Telling a safe person often brings relief, especially when they respond with understanding. Confiding in a therapist is protected by confidentiality, with limited exceptions around serious risk of harm.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I tell anyone, everything will fall apart." Sharing with one safe person is usually much less dramatic than we fear.
- "Keeping it in protects everyone." It may protect others for a while, but the cost often falls on you.
- "I have to tell everyone or no one." You can choose exactly who, when and how much.
- "It's been too long to bring it up." There is no time limit on telling someone.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- How often does my mind return to this when I am alone?
- What am I most afraid will happen if I tell someone?
- Who is one person who would likely respond with care?
- Could I write about it privately first?`,
      },
    ],
    extraReferences: [
      'Slepian, M. L., Chun, J. S. & Mason, M. F. (2017). The experience of secrecy. Journal of Personality and Social Psychology, 113(1), 1 to 33.',
      'Pennebaker, J. W. (1997). Writing about emotional experiences as a therapeutic process. Psychological Science, 8(3), 162 to 166.',
    ],
  },
  'proving-yourself': {
    sections: [
      {
        heading: 'What the research says',
        body: `Jennifer Crocker's research on contingent self-worth found that when people base their worth on a particular domain, such as academic success or appearance, their self-esteem rises and falls sharply with every result. They also feel more stress, more anger after setbacks and less able to learn from mistakes.

The need to prove yourself is often linked with early experiences of conditional approval, being compared with siblings, or belonging to a group that was underestimated. In these situations, constant proving can be an understandable response.

Studies suggest that pursuing goals for learning or contribution, rather than to prove worth, leads to steadier wellbeing and often better results.`,
      },
      {
        heading: 'Common myths',
        body: `- "Once I prove myself, I'll be able to relax." The goalposts usually move.
- "If I stop proving, I'll fall behind." Many people find they do better work when they are less afraid.
- "Others can see my worth only through results." People value kindness, honesty and presence too.
- "Needing to prove myself is just ambition." Ambition can be healthy. Proving is often driven by fear.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Who am I trying to prove myself to?
- What would be enough?
- What would I do if I did not need to prove anything?
- Which of my qualities have nothing to do with achievement?`,
      },
    ],
    extraReferences: [
      'Crocker, J. & Park, L. E. (2004). The costly pursuit of self-esteem. Psychological Bulletin, 130(3), 392 to 414.',
    ],
  },
  'all-or-nothing-thinking': {
    sections: [
      {
        heading: 'What the research says',
        body: `All-or-nothing thinking, also called dichotomous or black-and-white thinking, was one of the thinking patterns described by Aaron Beck in his early work on depression. Research links it with depression, anxiety, perfectionism and eating difficulties.

Studies on goal pursuit show the "what-the-hell effect": when people break a strict rule, such as a diet, they often abandon the goal completely rather than getting back on track. Flexible goals, which allow for a bad day, tend to lead to better long-term results.

Learning to think in shades of grey is a core CBT skill. Rating things on a scale from 0 to 100, instead of success or failure, is one simple method with good support.`,
      },
      {
        heading: 'Common myths',
        body: `- "If it's not perfect, it's worthless." Most things in life are somewhere in the middle, and still valuable.
- "One slip ruins everything." A slip is one moment, not the whole journey.
- "Seeing the middle ground means lowering my standards." It means seeing things more accurately.
- "People are either good or bad." Most people, including you, are a mix.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Where would this be on a scale from 0 to 100?
- What would 70 percent look like?
- Am I using words like "always", "never" or "ruined"?
- What would I say if a friend had the same day?`,
      },
    ],
  },
  'worth-is-not-performance': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research distinguishes between contingent self-worth, which depends on meeting certain standards, and non-contingent self-worth, a basic sense of being acceptable as a person. People with more contingent self-worth experience bigger mood swings with success and failure, more anxiety and more defensive reactions to feedback.

Carl Rogers described "unconditional positive regard", being accepted as a person regardless of behaviour, as a foundation for healthy development. Later studies support the idea that children who receive conditional regard from parents are more likely to struggle with self-worth as adults.

Self-compassion offers a steadier base. Studies show it is linked with emotional stability that does not depend on outcomes, unlike self-esteem built on performance.`,
      },
      {
        heading: 'Common myths',
        body: `- "If my worth doesn't depend on performance, I'll stop trying." Many people try harder, because failing feels less frightening.
- "I'll feel worthwhile once I achieve enough." Achievement brings brief relief, then the bar rises.
- "Rest has to be earned." Your worth does not change on days you rest.
- "Other people only value me for what I do." People who care about you usually value who you are.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- On a bad day at work or study, how do I feel about myself as a person?
- Who values me for who I am, not what I do?
- What would I do differently if my worth were steady?
- What is one thing I value about myself that has nothing to do with performance?`,
      },
    ],
    extraReferences: [
      'Assor, A., Roth, G. & Deci, E. L. (2004). The emotional costs of parents\u2019 conditional regard. Journal of Personality, 72(1), 47 to 88.',
    ],
  },
  'struggling-to-ask-for-help': {
    sections: [
      {
        heading: 'Common myths',
        body: `- "Asking for help is a sign of weakness." It takes courage and is a normal part of coping.
- "I should be able to handle this on my own." Nobody handles everything alone.
- "People will think less of me." Most people think more of someone who asks honestly.
- "I'll ask once things are really bad." Asking earlier usually means problems are easier to solve.
- "My problem isn't serious enough." You do not need to be in crisis to deserve support.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What am I most afraid of if I ask?
- When someone asks me for help, how do I feel about them?
- What is one small thing I could ask for this week?
- Who would be easiest to ask first?`,
      },
    ],
  },
  'fear-of-disappointing-people': {
    sections: [
      {
        heading: 'What the research says',
        body: `Studies on social anxiety and approval-seeking show that people who fear disappointing others tend to overestimate how strongly others will react and how long the reaction will last. Others usually move on far sooner than we expect.

Research on the "spotlight effect", by Thomas Gilovich and colleagues, found that people overestimate how much others notice and remember their actions. Most people are busy with their own lives.

Being able to tolerate others' disappointment is a key part of assertiveness. Assertiveness training reduces anxiety and improves relationships, partly because it helps people see that relationships survive honest limits.`,
      },
      {
        heading: 'Common myths',
        body: `- "If they're disappointed, I've done something wrong." Disappointment is often about unmet expectations, not wrongdoing.
- "I can prevent all disappointment if I try hard enough." No one can please everyone all the time.
- "Disappointment will damage the relationship." Strong relationships handle disappointment.
- "Their feelings are my responsibility." You can be kind without managing everyone's feelings.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What do I predict will happen if I disappoint this person?
- How did it actually go last time someone was disappointed in me?
- What does avoiding disappointment cost me?
- What would I want if I knew they would be okay?`,
      },
    ],
    extraReferences: [
      'Gilovich, T., Medvec, V. H. & Savitsky, K. (2000). The spotlight effect in social judgment. Journal of Personality and Social Psychology, 78(2), 211 to 222.',
    ],
  },
  'comparison-keeping-up': {
    sections: [
      {
        heading: 'What the research says',
        body: `Leon Festinger's social comparison theory proposed that people judge themselves by comparing with others. Comparing upwards, with people who seem better off, can motivate but more often leads to envy and lower mood. Comparing downwards can bring brief relief but rarely lasting contentment.

Research on social media is mixed. Passive scrolling was once thought to be harmful for most people, but newer studies find small effects that differ a lot from person to person. What matters is how it leaves you feeling.

Studies on materialism, including work by Tim Kasser, found that placing a high value on wealth, status and image is linked with lower wellbeing. Values such as relationships, growth and contribution are linked with higher wellbeing.`,
      },
      {
        heading: 'Common myths',
        body: `- "Everyone else is doing better than me." You are comparing your inside with their outside.
- "Comparison keeps me motivated." It more often leads to discouragement.
- "Once I catch up, I'll feel content." There is usually someone further ahead.
- "Contentment means giving up on goals." You can grow and appreciate what you have at the same time.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Who do I compare myself with most, and how do I feel afterwards?
- What would I want if no one could see my life?
- What am I grateful for that does not show on social media?
- Which values matter more to me than keeping up?`,
      },
    ],
    extraReferences: [
      'Festinger, L. (1954). A theory of social comparison processes. Human Relations, 7(2), 117 to 140.',
      'Kasser, T. (2002). The High Price of Materialism. MIT Press.',
    ],
  },
  'overthinking-exhaustion': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on repetitive negative thinking, which includes both worry and rumination, shows it is linked with anxiety, depression, poor sleep and fatigue. It uses a lot of mental energy while rarely leading to answers.

Studies on worry by Thomas Borkovec found that worry is mostly verbal and abstract, which keeps the mind busy but can stop people from fully processing feelings. Studies of setting a fixed "worry time" each day have had mixed results, but many people find this helps.

Susan Nolen-Hoeksema's research showed that rumination, going over distress and its causes again and again, is linked with depression. People who ruminate after something stressful tend to feel worse for longer than those who use distraction or problem-solving.

Edward Watkins describes two styles of repetitive thinking. Abstract "why" thinking ("Why does this always happen to me?") tends to deepen low mood. Concrete "how" thinking ("What happened, step by step, and what could I do next?") is more helpful. Rumination-focused CBT teaches people to shift from one to the other.

Mental fatigue from overthinking can feel like physical tiredness. Activities that absorb attention, such as exercise, time in nature or creative tasks, help restore mental energy.`,
      },
      {
        heading: 'Common myths',
        body: `- "Overthinking helps me prepare." Planning helps. Going over the same ground again and again usually does not.
- "If I stop thinking about it, something bad will happen." Worry does not prevent bad events.
- "I can think my way out of overthinking." Changing what you do, not just what you think, often helps more.
- "Some people just overthink." It is a habit, and habits can change.
- "Distraction is avoidance." Short, deliberate distraction can break the loop.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Is this thinking leading to a decision or action?
- Am I asking "why" or "how"?
- How many times have I been over this?
- What would help me shift my attention for a while?
- Could I save this for a set worry time?`,
      },
    ],
    extraReferences: [
      'Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.',
      'Ehring, T. & Watkins, E. R. (2008). Repetitive negative thinking as a transdiagnostic process. International Journal of Cognitive Therapy, 1(3), 192 to 205.',
    ],
  },
  'where-self-worth-comes-from': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on self-esteem across the lifespan, including large studies by Ulrich Orth and Richard Robins, found that self-esteem usually rises through adolescence and adulthood, peaks in late middle age and declines in old age. It is not fixed, and it can grow at any age.

Early experiences matter. Children who receive warmth, consistent care and acceptance tend to develop steadier self-worth. Criticism, neglect, bullying and discrimination can all leave lasting effects.

Later relationships also matter. Studies suggest supportive friendships and partners can strengthen self-worth over time, and therapy can help people revise long-held beliefs about themselves.`,
      },
      {
        heading: 'Common myths',
        body: `- "My self-worth was set in childhood." Early experiences matter, but self-worth continues to change.
- "Self-worth comes from achievement." Achievements help briefly. Steady worth comes from acceptance and self-respect.
- "Some people are just born confident." Temperament plays a part, but confidence also grows through experience.
- "If I had high self-worth, I'd never doubt myself." Everyone doubts themselves sometimes.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What messages about my worth did I take in growing up?
- Which of those do I still believe?
- Who in my life helps me feel worthwhile?
- What would I like to believe about myself instead?`,
      },
    ],
    extraReferences: [
      'Orth, U. & Robins, R. W. (2014). The development of self-esteem. Current Directions in Psychological Science, 23(5), 381 to 387.',
    ],
  },
  'decision-fatigue': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on choice by Barry Schwartz describes the "paradox of choice": having many options can make decisions harder and leave people less satisfied with what they choose. He distinguished between "maximisers", who try to find the best option, and "satisficers", who choose something good enough. Satisficers tend to report more wellbeing.

Early research suggested that willpower is like a muscle that tires after many decisions. Later studies found weaker effects than first reported, but many people still notice that decisions feel harder when they are tired, stressed or overloaded.

Reducing the number of small decisions, through routines, defaults and simple rules, frees energy for the decisions that matter.`,
      },
      {
        heading: 'Common myths',
        body: `- "There's always a perfect choice." Most decisions have several good-enough options.
- "More information will make it easier." Past a point, more information adds confusion.
- "A wrong choice is a disaster." Most decisions can be adjusted later.
- "I'm just indecisive." Decision fatigue often comes from overload, not personality.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which decisions could I make once and repeat, like meals or clothes?
- Is this decision reversible?
- What would "good enough" look like here?
- What would I choose if I had to decide in two minutes?`,
      },
    ],
    extraReferences: [
      'Schwartz, B. et al. (2002). Maximizing versus satisficing: happiness is a matter of choice. Journal of Personality and Social Psychology, 83(5), 1178 to 1197.',
    ],
  },
  'future-anxiety': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Michel Dugas and colleagues found that intolerance of uncertainty, finding it very hard to live with not knowing, is a key driver of worry. People who are less tolerant of uncertainty worry more, even about unlikely events.

In one small study, people with generalised anxiety wrote down their worries and tracked what happened. About nine in ten of those worries did not come true.

Treatments that help people gradually tolerate uncertainty, rather than trying to remove it, reduce worry and anxiety.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I worry, I'll be prepared." Planning prepares you. Worry mainly adds distress.
- "I need to know what will happen." No one can know the future. Learning to live with uncertainty helps.
- "Not worrying would be irresponsible." You can care about the future without constant worry.
- "Big world events are mine to solve." You can stay informed and act where you can, without carrying it all.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Is there something I can do about this today?
- How have I coped with uncertainty before?
- How likely is this outcome, really?
- What would I focus on if I trusted myself to cope?`,
      },
    ],
    extraReferences: [
      'Dugas, M. J. & Robichaud, M. (2007). Cognitive-Behavioral Treatment for Generalized Anxiety Disorder. Routledge.',
      'LaFreniere, L. S. & Newman, M. G. (2020). Exposing worry\u2019s deceit: percentage of untrue worries in generalized anxiety disorder treatment. Behavior Therapy, 51(3), 413 to 423.',
    ],
  },
  'not-knowing-where-to-start': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on implementation intentions by Peter Gollwitzer found that deciding exactly when, where and how you will start ("At 9am at my desk I will open the document") makes people much more likely to follow through than simply intending to do something.

Starting also helps in itself. A 2025 review of studies found that people tend to go back to a task once they have begun it and been interrupted. This is known as the Ovsiankina effect.

Breaking a big task into very small steps reduces the feeling of threat and makes starting more likely, especially when people feel anxious or low.`,
      },
      {
        heading: 'Common myths',
        body: `- "I need a full plan before I start." A first small step is often enough.
- "I should start with the hardest part." Starting with an easy part builds momentum.
- "If I can't do it all, there's no point starting." Partial progress counts.
- "I'm just lazy." Freezing often comes from overwhelm, not laziness.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What is the smallest possible first step?
- When and where will I do it?
- What would make starting easier?
- What will I tell myself if it doesn't go perfectly?`,
      },
    ],
    extraReferences: [
      'Ghibellini, R. & Meier, B. (2025). Interruption, recall and resumption: a meta-analysis of the Zeigarnik and Ovsiankina effects. Humanities and Social Sciences Communications, 12.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis. Advances in Experimental Social Psychology, 38, 69 to 119.',
    ],
  },
  'not-doing-enough': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on "hustle culture" and overwork links constant busyness with stress, burnout and poorer health. Long working hours are associated with higher risk of depression, anxiety and heart disease.

Studies on self-criticism show that people who constantly feel they are not doing enough tend to be more critical of themselves, more anxious and less satisfied, regardless of how much they achieve.

Rest is not the opposite of getting things done. Time to switch off helps people recover their energy for the next day.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I'm not busy, I'm wasting time." Rest is part of doing well.
- "Others are doing more than me." You see their highlights, not their whole lives.
- "Feeling guilty keeps me productive." Guilt tends to drain energy.
- "I'll feel I've done enough once I finish my list." The list rarely ends.`,
      },
    ],
  },
  'losing-motivation': {
    sections: [
      {
        heading: 'What the research says',
        body: `Self-determination theory suggests that lasting motivation comes from three needs: autonomy (choosing for yourself), competence (feeling capable) and relatedness (feeling connected). When these needs are met, motivation tends to be stronger and steadier.

Behavioural activation research shows that action often comes before motivation, especially in low mood. Doing small, planned activities tends to lift mood and energy, which then makes the next action easier.

Long-lasting loss of interest and motivation can be a sign of depression or burnout. If it lasts for weeks and affects daily life, it is worth speaking to a professional.`,
      },
      {
        heading: 'Common myths',
        body: `- "Motivated people feel like it all the time." Most people act without feeling motivated.
- "I need to find my passion first." Passion often grows from doing.
- "Losing motivation means I don't care." It can mean you are tired, stressed or burnt out.
- "Willpower is the answer." Habits, routines and support work better than willpower alone.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which of my needs, choice, capability or connection, is least met right now?
- What is one tiny action I could take today?
- When did I last feel motivated, and what was different?
- Could tiredness, stress or low mood be behind this?`,
      },
    ],
  },
  'feeling-behind': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on "social clocks", beginning with Bernice Neugarten, found that people carry ideas about when life events should happen, such as finishing education, marrying or having children. Feeling "off time" is linked with stress and lower wellbeing, even when the timing suits the person.

Studies show that life paths have become much more varied. People now marry, have children, change careers and buy homes at a wider range of ages than in previous generations.

Research on wellbeing finds that progress towards personally meaningful goals matters more than meeting external timelines.`,
      },
      {
        heading: 'Common myths',
        body: `- "Everyone else is on schedule." Many people feel behind, even those who seem ahead.
- "It's too late for me." People start careers, relationships and new chapters at every age.
- "There is a right order for life." There are many ways to live a good life.
- "Being behind means I failed." Different timelines often reflect different circumstances.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Whose timeline am I comparing myself to?
- What do I want, apart from what is expected?
- What have I done that I am proud of, even if it is off schedule?
- What is one step towards what matters to me now?`,
      },
    ],
    extraReferences: [
      'Neugarten, B. L., Moore, J. W. & Lowe, J. C. (1965). Age norms, age constraints, and adult socialization. American Journal of Sociology, 70(6), 710 to 717.',
    ],
  },
  'not-your-responsibility': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on inflated responsibility, by Paul Salkovskis and others, shows that believing you are responsible for preventing harm to others is linked with anxiety, guilt and obsessive-compulsive difficulties.

Studies of young carers and adults who grew up looking after a parent, sometimes called parentification, show that taking on adult responsibilities early is linked with anxiety, depression and difficulty setting boundaries later in life.

Learning to separate what you can influence from what you cannot is central to many therapies, including CBT and acceptance-based approaches.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I don't fix it, no one will." Others can often take responsibility when given space.
- "Caring means carrying." You can care deeply without carrying everything.
- "Stepping back is abandoning them." Stepping back can help others grow.
- "If something goes wrong, it's my fault." Many outcomes are outside your control.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What part of this is truly mine?
- What part belongs to someone else?
- What would happen if I put one thing down?
- How can I care without carrying?`,
      },
    ],
    extraReferences: [
      'Salkovskis, P. M. et al. (2000). Responsibility attitudes and interpretations are characteristic of obsessive compulsive disorder. Behaviour Research and Therapy, 38(4), 347 to 372.',
    ],
  },
  'life-figured-out': {
    sections: [
      {
        heading: 'What the research says',
        body: `Jeffrey Arnett's research on "emerging adulthood" describes the late teens and twenties, especially ages 18 to 25, as a time of exploration, instability and uncertainty. Feeling unsure about career, relationships and identity during this time is normal, not a sign of failure.

It can help to treat this time as a series of small experiments. Trying something and changing your mind is a way of learning what suits you.

Research on career paths shows that most people change jobs and even careers several times. Very few follow a straight line from school to retirement.`,
      },
      {
        heading: 'Common myths',
        body: `- "Everyone else has it figured out." Most people are still working it out.
- "If I don't have a plan now, I never will." Plans form and change throughout life.
- "Changing direction means I wasted time." Experience from every path adds up.
- "I need certainty to move forward." Small steps work even without a full plan.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What do I want to explore next?
- What do I already know about what matters to me?
- What would I try if I did not need it to be permanent?
- Who could I talk to about different paths?`,
      },
    ],
    extraReferences: [
      'Arnett, J. J. (2000). Emerging adulthood: a theory of development from the late teens through the twenties. American Psychologist, 55(5), 469 to 480.',
    ],
  },
  'unrealistic-expectations': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on the "planning fallacy", described by Daniel Kahneman and Amos Tversky, shows that people consistently underestimate how long tasks will take, even when they know similar tasks took longer in the past. This leads to overpacked days and constant feelings of falling short.

Studies on goal-setting show that goals that are challenging but achievable improve motivation and performance, while impossible goals lead to frustration and giving up.

Self-compassion research suggests that being kind to yourself when you fall short makes it easier to adjust expectations and keep going.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I expect less, I'll achieve less." Realistic expectations often lead to more steady progress.
- "Everyone else manages more." You may not see what they drop or how they struggle.
- "I should be able to do it all." No one can.
- "Adjusting my expectations means giving up." It means planning with what is actually possible.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- How long did similar tasks really take last time?
- What would I expect of a friend in my situation?
- Which expectation could I loosen this week?
- What would a kind but realistic day look like?`,
      },
    ],
    extraReferences: [
      'Buehler, R., Griffin, D. & Ross, M. (1994). Exploring the "planning fallacy". Journal of Personality and Social Psychology, 67(3), 366 to 381.',
    ],
  },
};
