import type { GuideDepth } from './libraryDepth1';

/**
 * Second batch of extra depth for the shortest Library reads. Same shape as
 * GUIDE_DEPTH_1: sections are added before "When to look for more support".
 */
export const GUIDE_DEPTH_2: Record<string, GuideDepth> = {
  'healing-after-trauma': {
    sections: [
      {
        heading: 'What the research says',
        body: `Most people who go through a traumatic event recover without lasting problems, often over weeks to months. For a smaller group, symptoms such as flashbacks, nightmares, avoidance and feeling constantly on guard continue, and this is when specialist help makes the biggest difference.

Trauma-focused cognitive behavioural therapy and EMDR (eye movement desensitisation and reprocessing) are the treatments with the strongest evidence. Clinical guidelines in the UK and US recommend them as first choices. NICE guidance describes a typical course of trauma-focused CBT as 8 to 12 sessions, with more when needed, for example after several traumas.

Good trauma care usually works in phases. The first phase is about safety and steadiness: sleep, routine, grounding skills and support. Only when someone feels steady enough does therapy turn towards the memories themselves, at a pace the person agrees to.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I was really affected, I would have fallen apart straight away." Reactions can be delayed by months or even years, often until life feels safer.
- "Talking about it will make it worse." Unstructured retelling can feel overwhelming, but guided trauma therapy is designed to reduce distress, not increase it.
- "It wasn't bad enough to count." Trauma is about how an event affected you, not how it compares with someone else's experience.
- "I should be over it by now." Healing has no deadline. Needing help years later is common and treatable.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What helps me feel even slightly safer in my body?
- Which situations do I avoid because of what happened, and what has that cost me?
- Who is one person I could tell a little about how I am doing?
- If I looked for therapy, what would I want the therapist to know first?

You do not need answers to all of these. Noticing one is a start.`,
      },
    ],
    extraReferences: [
      'NICE NG116 (2018). Post-traumatic stress disorder.',
      'Herman, J. L. (1992). Trauma and Recovery. Basic Books.',
    ],
  },
  'avoidance-and-exposure': {
    sections: [
      {
        heading: 'What the research says',
        body: `Exposure is one of the most studied methods in psychology. Reviews show it is effective for phobias, panic, social anxiety, obsessive-compulsive difficulties and post-traumatic stress. It does not work for everyone, and fear can sometimes return, which is why practising in different places and over time helps.

Modern research suggests exposure works through new learning, not by simply wearing fear out. Each time you stay in a feared situation and the feared outcome does not happen, or is more manageable than expected, your brain stores a new memory: "I can cope with this." Over time that new memory competes with the old fear.

This is also why safety behaviours matter. Holding on to a rail, carrying water "just in case" or rehearsing every sentence can stop the new learning, because you credit the safety behaviour rather than yourself.`,
      },
      {
        heading: 'Common myths',
        body: `- "Exposure means being thrown in at the deep end." Good exposure is gradual, planned and agreed by you.
- "I have to wait until I feel ready." Readiness usually follows action. A small step taken with fear present is still progress.
- "If my anxiety goes up, it isn't working." Rising anxiety at the start is expected. What matters is staying long enough to learn something new.
- "Avoiding it is just being sensible." Avoiding real danger is sensible. Avoiding things that are uncomfortable but safe keeps fear growing.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What have I stopped doing because of fear?
- What do I predict will happen if I try a small version of it?
- Which safety behaviours do I rely on, and could I drop one?
- What would my life look like if this fear had less control?

Write your prediction down before a step and check it afterwards. The gap between the two is often the most useful part.`,
      },
    ],
    extraReferences: [
      'Craske, M. G. et al. (2014). Maximizing exposure therapy: an inhibitory learning approach. Behaviour Research and Therapy, 58, 10 to 23.',
    ],
  },
  'attachment-relationships': {
    sections: [
      {
        heading: 'What the research says',
        body: `Attachment theory began with John Bowlby and Mary Ainsworth's work on how infants respond to separation from caregivers. Later researchers, including Cindy Hazan and Phillip Shaver, showed that similar patterns appear in adult romantic relationships.

Research usually describes attachment on two dimensions rather than fixed types. Attachment anxiety is worry about rejection and a strong need for reassurance. Attachment avoidance is discomfort with closeness and a strong pull towards independence. Everyone sits somewhere on both.

Attachment patterns are fairly stable, but they do change. Long-term studies show people can become more secure through supportive relationships and through therapy. This is sometimes called "earned security".`,
      },
      {
        heading: 'Common myths',
        body: `- "My attachment style is fixed for life." Patterns can shift with new experiences and reflection.
- "Anxious and avoidant people should never be together." These pairings can be hard, but with awareness and communication many work well.
- "Secure people never feel insecure." Secure people still feel worried at times. They are usually better at saying so and asking for reassurance directly.
- "It's all my parents' fault." Early care matters, but temperament, later relationships and life events shape attachment too.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- When I feel distant from someone I love, do I tend to move closer or pull away?
- What do I most fear in a close relationship?
- What helps me feel secure with another person?
- What would I like a partner or friend to understand about how I react under stress?`,
      },
    ],
    extraReferences: [
      'Hazan, C. & Shaver, P. (1987). Romantic love conceptualized as an attachment process. Journal of Personality and Social Psychology, 52(3), 511 to 524.',
      'Mikulincer, M. & Shaver, P. R. (2016). Attachment in Adulthood (2nd ed.). Guilford Press.',
    ],
  },
  'grief-has-no-timeline': {
    sections: [
      {
        heading: 'What the research says',
        body: `Large studies of bereaved people, including work by George Bonanno, show that grief follows different paths. Many people experience intense grief that gradually eases over the first year or two while they continue to function. Some feel less acute distress than they expected, and this is not a sign that they did not care. A smaller group, often estimated at around one in ten, experience grief that stays intense and disabling for a long time.

The well-known "five stages" model was based on people facing their own death, not on bereavement. Researchers now see grief as moving back and forth between feeling the loss and engaging with life, rather than moving through stages in order.

Prolonged grief is now recognised as a condition that can be treated. Specific therapies help people who remain stuck in intense yearning and disbelief long after a loss.`,
      },
      {
        heading: 'Common myths',
        body: `- "The first year is the worst, then it gets better." For some people the second year is harder, once support has faded and the reality has settled in.
- "If I stop crying, it means I've forgotten them." Grief changes shape. Less pain does not mean less love.
- "Keeping their things means I'm stuck." There is no right time to sort belongings. Do it when you are ready.
- "Grief should follow stages." Most people do not experience neat stages, and that is normal.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What does my grief look like this week, compared with a few months ago?
- Who do I feel I can still talk to about the person I lost?
- Which days or places tend to bring the strongest waves?
- What would the person I lost want for me on a hard day?`,
      },
    ],
    extraReferences: [
      'Bonanno, G. A. (2009). The Other Side of Sadness. Basic Books.',
      'Stroebe, M. & Schut, H. (1999). The dual process model of coping with bereavement. Death Studies, 23(3), 197 to 224.',
    ],
  },
  'understanding-trauma-responses': {
    sections: [
      {
        heading: 'What the research says',
        body: `The body's threat response is controlled largely by parts of the brain that act faster than conscious thought. When danger is detected, the amygdala signals the release of stress hormones and the body prepares to fight, run or freeze. This happens in fractions of a second, before you have time to choose.

Researchers studying survivors of assault have found that freezing, sometimes called tonic immobility, is very common. In a Swedish study of 298 women seen at an emergency clinic after rape, 70 percent reported significant freezing during the assault. Freezing is an automatic survival response, not consent and not a failure to resist.

After trauma, the threat system can stay sensitive. Ordinary reminders such as a smell, a tone of voice or a time of year can trigger the same body response, even when you know you are safe now.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I didn't fight back, I must have wanted it." Freezing is automatic and very common. It says nothing about what you wanted.
- "Being jumpy means I'm weak." Hypervigilance is your survival system trying to protect you.
- "I should be able to think my way out of it." Trauma responses start in the body, so body-based skills such as grounding often help more than reasoning alone.
- "Fawning is just being nice." Fawning, trying to please or appease a threat, can be a survival strategy learned in unsafe situations.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which response do I notice most in myself: fight, flight, freeze or fawn?
- What tends to set it off?
- What helps my body feel safe again afterwards?
- What would I say to a friend who reacted the same way?`,
      },
    ],
    extraReferences: [
      'Möller, A. et al. (2017). Tonic immobility during sexual assault. Acta Obstetricia et Gynecologica Scandinavica, 96(8), 932 to 938.',
    ],
  },
  'healthy-boundaries': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on assertiveness shows that clear, respectful communication of needs is linked with lower stress, better wellbeing and healthier relationships. Assertiveness training is a long-standing part of cognitive behavioural therapy and has been shown to reduce anxiety and depression in several groups.

Research on recovery from work suggests that being able to switch off and protect time for rest helps people feel less exhausted. Boundaries are one practical way to make that time.

Boundaries are also linked with self-respect. When people set limits and see that relationships survive, their confidence that their needs matter tends to grow.`,
      },
      {
        heading: 'Common myths',
        body: `- "Boundaries are selfish." Boundaries protect your ability to keep caring for others.
- "If someone gets upset, I was wrong." Disappointment is a normal response to a limit. It does not mean the limit was unfair.
- "Boundaries are about controlling other people." A boundary is about what you will do, not what others must do.
- "Good relationships don't need boundaries." Healthy relationships rely on them. They make it safe for both people to be honest.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Where in my life do I most often feel resentful or drained?
- What limit would protect my energy there?
- What am I afraid will happen if I set it?
- How could I say it in one kind, clear sentence?`,
      },
    ],
    extraReferences: [
      'Speed, B. C., Goldstein, B. L. & Goldfried, M. R. (2018). Assertiveness training: a forgotten evidence-based treatment. Clinical Psychology: Science and Practice, 25(1).',
    ],
  },
  'grief-process': {
    sections: [
      {
        heading: 'What the research says',
        body: `The dual process model, developed by Margaret Stroebe and Henk Schut, describes healthy grieving as moving between two kinds of activity. Loss-oriented coping means facing the loss: crying, remembering, yearning. Restoration-oriented coping means dealing with the changes that follow: new routines, new roles, and taking breaks from grief.

Both are needed. People who only focus on the loss can become stuck in it, and people who only avoid it can find grief returns later with more force. Moving back and forth, sometimes several times in one day, is a sign of healthy grieving rather than inconsistency.

Research on continuing bonds shows that staying connected to the person who died, through memories, rituals or carrying on their values, is common and often comforting. It used to be thought that people needed to "let go". Many now see a changed but continuing relationship as a normal part of grief.`,
      },
      {
        heading: 'Common myths',
        body: `- "Taking a break from grief means I didn't love them." Breaks are part of healthy grieving.
- "I should keep busy so I don't think about it." Distraction helps sometimes, but grief usually needs time to be felt too.
- "Talking to them or visiting their grave is unhealthy." Continuing bonds are common and can bring comfort.
- "Everyone in my family should grieve the same way." People grieve very differently, even for the same person.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Have I given myself time to feel the loss this week?
- Have I also had any breaks from it?
- What small new routine is helping me get through the days?
- How do I want to stay connected to the person I lost?`,
      },
    ],
    extraReferences: [
      'Klass, D., Silverman, P. R. & Nickman, S. (1996). Continuing Bonds: New Understandings of Grief. Taylor & Francis.',
    ],
  },
  'trust-after-being-let-down': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on trust describes it as a willingness to be vulnerable based on expectations about how another person will behave. It is built from repeated experiences of someone being reliable, honest and caring, and it can be damaged quickly by a single serious breach.

Rebuilding trust after a betrayal, such as infidelity, takes time, and there is no fixed timetable. It usually depends on the person who broke trust taking responsibility, being open, and showing consistent change over time. Apologies alone are rarely enough without changed behaviour.

Being let down repeatedly, especially in childhood, can make it harder to trust anyone. This is a protective response, not a character flaw, and it can soften with safe relationships and support.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I forgive, I have to trust them again." Forgiveness and trust are different. You can let go of resentment without giving someone access to hurt you again.
- "Trusting again means pretending it didn't happen." Rebuilt trust usually includes honest talk about what happened.
- "I should be able to trust everyone equally." Trust is earned and can differ between people.
- "Being cautious means I'm damaged." Caution after being hurt is understandable.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What would this person need to do, consistently, for me to feel safer?
- Have they shown any of that so far?
- Who in my life has been reliable, and what do they do that helps?
- Am I avoiding closeness with everyone because of one person?`,
      },
    ],
    extraReferences: [
      'Rempel, J. K., Holmes, J. G. & Zanna, M. P. (1985). Trust in close relationships. Journal of Personality and Social Psychology, 49(1), 95 to 112.',
    ],
  },
  'fear-of-failure': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by David Conroy and colleagues found that fear of failure is often less about failing itself and more about what failure might mean: shame, losing others' respect, an uncertain future, or letting important people down.

Carol Dweck's work on mindset suggests that people who see ability as something that can grow tend to cope better with setbacks than people who see ability as fixed. Later studies found the effects are smaller than first reported, but the underlying idea, that treating mistakes as information helps learning, is widely supported.

Fear of failure is closely linked with procrastination and avoidance. By not starting, or by holding back effort, people protect themselves from the painful conclusion that they were not good enough. This is sometimes called self-handicapping.`,
      },
      {
        heading: 'Common myths',
        body: `- "Fear of failure keeps my standards high." It more often leads to avoidance, holding back and poorer results.
- "Successful people don't fail." Most successful people have failed many times. They kept trying.
- "If I fail, it proves I'm not good enough." A failure says something about one attempt, not about your worth.
- "I'll try once I'm sure I'll succeed." Certainty rarely comes before trying.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What exactly am I afraid will happen if I fail?
- How likely is that, and how would I cope if it did?
- What would I try if I knew failing would be okay?
- What have I learned from a past failure?`,
      },
    ],
    extraReferences: [
      'Conroy, D. E. (2001). Progress in the development of a multidimensional measure of fear of failure. Anxiety, Stress and Coping, 14(4), 431 to 452.',
      'Dweck, C. S. (2006). Mindset: The New Psychology of Success. Random House.',
    ],
  },
  'thinking-traps': {
    sections: [
      {
        heading: 'What the research says',
        body: `Aaron Beck developed cognitive therapy in the 1960s after noticing that his patients with depression had automatic thoughts that were consistently negative and often distorted. David Burns later popularised the idea of thinking traps, or cognitive distortions, in his book Feeling Good.

Hundreds of studies support cognitive behavioural therapy for anxiety and depression. Reviews of meta-analyses find it is one of the best-supported psychological treatments. Learning to spot and test thoughts is one of its core skills.

The aim is not positive thinking. It is more accurate, balanced thinking. A balanced thought can still recognise a real problem, but without adding catastrophe or self-blame on top.`,
      },
      {
        heading: 'Common myths',
        body: `- "Challenging thoughts means pretending everything is fine." It means checking the evidence, which sometimes confirms a real problem.
- "If I think it, it must be true." Thoughts are mental events, and many are inaccurate, especially when we are stressed.
- "Only people with depression have thinking traps." Everyone falls into them, especially when tired or upset.
- "I should be able to stop negative thoughts." The aim is to notice and question them, not to stop them appearing.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What is the thought that is bothering me most right now?
- Which thinking trap might it be?
- What evidence supports it, and what does not?
- What would a fair-minded friend say about it?`,
      },
    ],
  },
  'people-pleasing': {
    sections: [
      {
        heading: 'What the research says',
        body: `Psychologists sometimes describe people-pleasing as sociotropy: a strong need for others' approval and fear of rejection. Research links high sociotropy with depression and anxiety, especially after conflict or rejection.

People-pleasing often develops as a sensible strategy. Children who grew up with unpredictable or critical adults may have learned that keeping others happy kept them safe. Trauma researchers sometimes call this the "fawn" response.

Studies on assertiveness show that people can learn to express needs and set limits, and that doing so lowers stress without damaging most relationships. Often the relationships that matter most become closer, because they are based on more honest contact.`,
      },
      {
        heading: 'Common myths',
        body: `- "People-pleasers are just kind." Kindness is a choice. People-pleasing is often driven by fear.
- "If I say no, people will leave." Most people accept a kind no. Those who leave over a reasonable limit may not have been safe.
- "My needs don't matter as much." Your needs matter as much as anyone else's.
- "I'll stop once I feel confident." Confidence usually grows after you start practising small nos.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- When did I last say yes when I meant no?
- What was I afraid would happen if I said no?
- What did saying yes cost me?
- What is one small no I could practise this week?`,
      },
    ],
    extraReferences: [
      'Beck, A. T. (1983). Cognitive therapy of depression: new perspectives. In Clayton, P. J. & Barrett, J. E. (Eds.), Treatment of Depression. Raven Press.',
    ],
  },
  'anniversaries-and-hard-days': {
    sections: [
      {
        heading: 'What the research says',
        body: `Researchers describe "anniversary reactions" as a return of grief or distress around significant dates: the day of a death, a birthday, a diagnosis or a traumatic event. These reactions are common and can appear even years later, sometimes before you consciously remember the date.

Studies of bereaved people show that the days leading up to an anniversary are often harder than the day itself. Anticipation can bring tension, poor sleep and low mood. Planning ahead, and deciding in advance how to spend the day, can reduce that build-up.

Rituals help many people. Lighting a candle, visiting a meaningful place, cooking a favourite meal or sharing memories gives the feelings somewhere to go and can turn a dreaded day into one of remembrance.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I still struggle on the anniversary, I haven't healed." Strong feelings on meaningful dates are normal, even many years on.
- "Ignoring the date is easier." For some people it is. For others, ignoring it makes the feelings come out unexpectedly.
- "I should spend the day the way others expect." You can choose what feels right for you.
- "Other people have forgotten, so I should too." Others may simply not know how to mention it.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which dates in the coming months might be hard?
- How would I like to spend the next one?
- Who would I like to be with, or hear from?
- What small ritual might help me mark it?`,
      },
    ],
  },
  'friendship-drift': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Jeffrey Hall estimated that it takes around 50 hours of time together to move from acquaintance to casual friend, and around 200 hours to become close friends. This helps explain why friendships often fade when people stop seeing each other regularly through school, work or shared activities.

Robin Dunbar's research suggests that most people have around five very close relationships and around fifteen close friends. Friendships need regular contact to stay at the same level of closeness, and without it they tend to drift down a level over months or years.

Friendship strongly affects wellbeing. Studies link good social connections with better mental health, better physical health and longer life. Loneliness, by contrast, has been compared with other well-known health risks.`,
      },
      {
        heading: 'Common myths',
        body: `- "If they wanted to be friends, they'd reach out." Many people wait for someone else to make contact. Reaching out first is often welcomed.
- "Friendships should be easy." Even good friendships need time and effort.
- "It's too late to reconnect." Many lapsed friendships can be revived with one message.
- "Adults can't make new close friends." It takes time and regular contact, but it happens at every age.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which friendship do I miss most?
- What would a small first step towards reconnecting look like?
- Where could I meet people regularly enough for friendship to grow?
- Which friendships leave me feeling better, and which leave me drained?`,
      },
    ],
    extraReferences: [
      'Hall, J. A. (2019). How many hours does it take to make a friend? Journal of Social and Personal Relationships, 36(4), 1278 to 1296.',
      'Holt-Lunstad, J., Smith, T. B. & Layton, J. B. (2010). Social relationships and mortality risk: a meta-analytic review. PLoS Medicine, 7(7), e1000316.',
    ],
  },
  'asking-for-what-you-need': {
    sections: [
      {
        heading: 'What the research says',
        body: `Studies by Vanessa Bohns and Francis Flynn found that people consistently underestimate how willing others are to help. In several experiments, participants expected to need to ask noticeably more people than they actually did before getting a yes.

Research also shows that people who help often feel good about it. Helping is linked with a sense of connection and meaning, so asking can strengthen relationships rather than burden them.

Clear requests are more likely to be met than hints. In relationship research, partners who express needs directly, without criticism, tend to report more satisfaction than those who expect the other person to guess.`,
      },
      {
        heading: 'Common myths',
        body: `- "If they cared, they would know what I need." Even people who love us cannot read our minds.
- "Asking makes me a burden." Many people are glad to be asked.
- "Needing help is a weakness." Everyone needs help. Asking is a skill.
- "If they say no, it means they don't care." A no to one request is usually about that request, not about you.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What do I need right now that I haven't asked for?
- Who could I ask?
- How could I say it in one clear sentence?
- What is the worst that would realistically happen if I asked?`,
      },
    ],
    extraReferences: [
      'Flynn, F. J. & Lake, V. K. B. (2008). If you need help, just ask. Journal of Personality and Social Psychology, 95(1), 128 to 143.',
    ],
  },
  rumination: {
    sections: [
      {
        heading: 'What the research says',
        body: `Susan Nolen-Hoeksema's research showed that rumination, repeatedly focusing on distress and its causes, is linked with depression. It seems to predict new episodes more reliably than how long they last. People who ruminate after a stressful event tend to feel worse for longer than those who use distraction or problem-solving.

Edward Watkins distinguishes between two styles of repetitive thinking. Abstract "why" thinking ("Why does this always happen to me?") tends to deepen low mood. Concrete "how" thinking ("What happened, step by step, and what could I do next?") is more helpful. Rumination-focused CBT teaches people to shift from one to the other.

Rumination often feels like problem-solving, which is why it is hard to stop. The test is whether it leads to a decision or action. If you have been over something many times and nothing has changed, it is probably rumination.`,
      },
      {
        heading: 'Common myths',
        body: `- "If I think about it enough, I'll figure it out." Rumination rarely produces new answers.
- "Rumination means I care." Caring can be shown through action. Rumination mostly adds distress.
- "I can't stop thinking about it." You can learn to notice rumination and shift attention, even if thoughts return.
- "Distraction is avoidance." Short, deliberate distraction can break a rumination loop.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Have I thought about this before without reaching an answer?
- Am I asking "why" or "how"?
- Is there a concrete step I could take?
- What would absorb my attention for the next 15 minutes?`,
      },
    ],
    extraReferences: [
      'Nolen-Hoeksema, S., Wisco, B. E. & Lyubomirsky, S. (2008). Rethinking rumination. Perspectives on Psychological Science, 3(5), 400 to 424.',
      'Watkins, E. R. (2016). Rumination-Focused Cognitive-Behavioral Therapy for Depression. Guilford Press.',
    ],
  },
  'too-much-to-do': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on cognitive load shows that working memory can hold only a few things at once. When a long list of tasks lives in your head, it competes for that limited space, which makes it harder to concentrate and adds to the feeling of overwhelm.

Studies by E. J. Masicampo and Roy Baumeister found that unfinished tasks keep intruding on attention, but making a specific plan for them, even without completing them, reduces that intrusion. Writing a plan frees the mind.

Long periods of overwhelm keep the stress response switched on. Over time this is linked with poor sleep, irritability and exhaustion, which in turn make tasks feel even bigger.`,
      },
      {
        heading: 'Common myths',
        body: `- "I just need to work harder." When you are overwhelmed, working harder often makes things worse. Prioritising helps more.
- "Everything is equally urgent." Usually only a few tasks truly are.
- "Rest is a waste of time when there's so much to do." Short breaks restore focus and help you get more done.
- "Making a list is procrastinating." A clear plan reduces mental load and helps you start.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What absolutely has to happen today?
- What could wait, be done to a lower standard, or be dropped?
- Who could help?
- What is the smallest next step on the most important task?`,
      },
    ],
    extraReferences: [
      'Masicampo, E. J. & Baumeister, R. F. (2011). Consider it done! Plan making can eliminate the cognitive effects of unfulfilled goals. Journal of Personality and Social Psychology, 101(4), 667 to 683.',
    ],
  },
  perfectionism: {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Thomas Curran and Andrew Hill found that perfectionism has risen among young people since the late 1980s, especially the belief that others expect perfection.

Psychologists often distinguish between perfectionistic striving (high personal standards) and perfectionistic concerns (fear of mistakes, harsh self-criticism and worry about others' judgement). The concerns side is strongly linked with anxiety, depression, burnout and eating difficulties.

CBT for perfectionism, developed by researchers including Tracey Wade and Sarah Egan, has good evidence. It helps people loosen rigid rules, test what happens when things are not perfect, and judge their worth by more than achievement.`,
      },
      {
        heading: 'Common myths',
        body: `- "Perfectionism makes me more successful." It often leads to procrastination, burnout and missed opportunities.
- "Lowering my standards means I'll stop caring." Flexible standards usually lead to better, more sustainable work.
- "Perfectionists are just organised." Perfectionism can show up as chaos when fear of imperfection stops you starting.
- "I'm not a perfectionist because I'm not perfect." Perfectionism is about the pressure you put on yourself, not the results.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which of my standards help me, and which hurt me?
- What am I afraid will happen if something is only good enough?
- How would I judge a friend's work if it were like mine?
- What is one experiment I could try this week?`,
      },
    ],
    extraReferences: [
      'Curran, T. & Hill, A. P. (2019). Perfectionism is increasing over time. Psychological Bulletin, 145(4), 410 to 429.',
      'Egan, S. J., Wade, T. D. & Shafran, R. (2011). Perfectionism as a transdiagnostic process. Clinical Psychology Review, 31(2), 203 to 212.',
    ],
  },
  'family-tension': {
    sections: [
      {
        heading: 'What the research says',
        body: `Family systems theory, developed by Murray Bowen and others, suggests that families work as connected systems. When one person changes, others often react to restore the old balance. This is why setting a new boundary can bring pushback at first.

Research on adult relationships with parents shows that tension is common and often increases at transitions: leaving home, marriage, becoming a parent, or a parent's illness. Many families find a new balance after a period of adjustment.

Studies also show that chronic family conflict is linked with stress and poorer mental health. Distance, whether partial or complete, is sometimes a healthy choice when relationships are harmful.`,
      },
      {
        heading: 'Common myths',
        body: `- "Family should always come first." Your wellbeing matters too. Healthy families make room for that.
- "If I set a boundary, I'm being disloyal." Boundaries can protect relationships by making them more sustainable.
- "Things will never change." Families can and do change, often slowly.
- "Taking space means I don't love them." You can love people and still need distance.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What role do I tend to play in my family?
- What would I like to do differently in the next family interaction?
- What can I change, and what is outside my control?
- How much contact feels healthy for me right now?`,
      },
    ],
    extraReferences: [
      'Kerr, M. E. & Bowen, M. (1988). Family Evaluation. Norton.',
    ],
  },
  'burnout-and-exhaustion': {
    sections: [
      {
        heading: 'What the research says',
        body: `Christina Maslach's research, which shaped the World Health Organization's definition of burnout, describes three parts: exhaustion, cynicism or distance from work, and a reduced sense of effectiveness. Burnout is classed as an occupational phenomenon, not a medical condition, but it can lead to health problems if it continues.

Maslach and Michael Leiter identified six workplace factors that drive burnout: workload, control, reward, community, fairness and values. Burnout often comes from a mismatch in one or more of these areas, not from personal weakness.

Recovery research suggests that psychological detachment from work, rest, relaxation and activities that bring a sense of mastery all help. Changing the conditions that caused burnout is usually needed for recovery to last.`,
      },
      {
        heading: 'Common myths',
        body: `- "Burnout is just being tired." Burnout involves exhaustion, detachment and feeling ineffective, and rest alone may not fix it.
- "Only weak people burn out." Burnout is common in committed, caring people.
- "A holiday will fix it." Holidays help briefly, but burnout often returns if nothing changes.
- "It's all about the job." Caring, parenting and studying can cause burnout too.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which of the six areas (workload, control, reward, community, fairness, values) is most out of balance for me?
- What drains me most each week?
- What, even briefly, refills me?
- What one change would make the biggest difference?`,
      },
    ],
    extraReferences: [
      'Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience. World Psychiatry, 15(2), 103 to 111.',
      'World Health Organization (2019). Burn-out an occupational phenomenon: International Classification of Diseases.',
    ],
  },
  'defusion-values': {
    sections: [
      {
        heading: 'What the research says',
        body: `Acceptance and commitment therapy (ACT) was developed by Steven Hayes and colleagues. Reviews show it is effective for anxiety, depression, chronic pain and other difficulties, with results similar to other established therapies.

Research on thought suppression, including Daniel Wegner's "white bear" experiments, found that trying not to think about something often makes it come back more. ACT uses this finding: instead of fighting thoughts, it teaches people to notice them and let them pass.

Studies suggest that psychological flexibility, the ability to stay present with difficult feelings while acting on your values, is linked with better mental health across many situations.`,
      },
      {
        heading: 'Common myths',
        body: `- "Acceptance means giving up." Acceptance means making room for feelings so they have less control over what you do.
- "If I accept a thought, I agree with it." Noticing a thought is different from believing it.
- "Values are the same as goals." Goals can be completed. Values are directions you keep moving in.
- "I need to feel better before I can act on my values." You can act on your values with hard feelings present.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which thought hooks me most often?
- What happens when I try to push it away?
- What matters most to me, deep down?
- What is one small step towards that value I could take today, even with the thought present?`,
      },
    ],
  },
  'burnout-rest': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Sabine Sonnentag on recovery from work identified four experiences that help people recover: psychological detachment (mentally switching off), relaxation, mastery (learning or achieving something unrelated to work) and control (choosing how to spend your time).

People who manage to detach from work in the evening report less exhaustion and better mood the next day. Checking work messages at home makes detachment harder.

Sleep is central. Ongoing short or poor sleep is linked with lower mood, poorer concentration and higher risk of burnout. Protecting sleep is one of the most effective forms of rest.`,
      },
      {
        heading: 'Common myths',
        body: `- "Scrolling on my phone is resting." It can feel restful but often keeps the mind busy and delays sleep.
- "Rest has to be earned." Rest is a basic need, not a reward.
- "Doing nothing is the only real rest." Active rest, such as a walk, a hobby or time with friends, can restore you just as well.
- "I'll rest when things calm down." Waiting often means rest never comes.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Which kind of rest do I need most: sleep, quiet, connection, creativity or time outdoors?
- When do I switch off from work or duties, if at all?
- What gets in the way of rest?
- What is one restful thing I could protect this week?`,
      },
    ],
    extraReferences: [
      'Sonnentag, S. & Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
    ],
  },
  'self-compassion': {
    sections: [
      {
        heading: 'What the research says',
        body: `Kristin Neff describes self-compassion as having three parts: kindness towards yourself, recognising that struggle is part of being human, and mindful awareness of painful feelings without being swept away by them.

Reviews of many studies link self-compassion with lower anxiety and depression and greater wellbeing. Studies also show self-compassionate people are more likely to take responsibility for mistakes and try again, not less.

Compassion-focused therapy, developed by Paul Gilbert, is especially aimed at people with high shame and self-criticism. It helps build a kinder inner voice, which can feel unfamiliar or even uncomfortable at first.`,
      },
      {
        heading: 'Common myths',
        body: `- "Self-compassion is self-pity." Self-compassion recognises shared human struggle. Self-pity tends to feel isolating.
- "Being kind to myself will make me lazy." Research suggests the opposite: kindness makes it easier to try again.
- "Self-compassion is the same as self-esteem." Self-esteem often depends on success. Self-compassion is there when you fail too.
- "It's selfish." Treating yourself kindly often makes it easier to be kind to others.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- How do I speak to myself when I make a mistake?
- Would I speak to a friend that way?
- What would a kind, wise friend say to me now?
- What do I need right now?`,
      },
    ],
    extraReferences: [
      'MacBeth, A. & Gumley, A. (2012). Exploring compassion: a meta-analysis of the association between self-compassion and psychopathology. Clinical Psychology Review, 32(6), 545 to 552.',
      'Gilbert, P. (2010). Compassion Focused Therapy. Routledge.',
    ],
  },
  'triggers-and-flashbacks': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on trauma memory suggests that traumatic memories are often stored differently from ordinary memories. They can be fragmented and closely linked with sights, sounds, smells and body sensations, without a clear sense of time. This is why a reminder can make it feel as if the event is happening now.

Anke Ehlers and David Clark's model of post-traumatic stress explains that flashbacks are triggered by reminders that may be outside conscious awareness. Learning to spot triggers and tell "then" from "now" is one of the aims of trauma-focused CBT.

Grounding techniques, such as using the senses, naming the date and noticing your surroundings, help bring attention back to the present. They are widely used in trauma care and often help people feel steadier during a flashback.`,
      },
      {
        heading: 'Common myths',
        body: `- "Flashbacks mean I'm going mad." Flashbacks are a common, understandable response to trauma.
- "I should be able to control them." They are automatic, but grounding and therapy can make them less frequent and less intense.
- "Avoiding all triggers is the answer." Some avoidance helps in the short term, but avoiding too much can shrink life and keep fear going.
- "Flashbacks are always visual." They can also be sounds, smells, feelings or body sensations.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What tends to set off a flashback or strong reaction?
- Which grounding skill helps me most?
- What helps me afterwards?
- Who could I tell about this, or ask for specialist help?`,
      },
    ],
    extraReferences: [
      'Ehlers, A. & Clark, D. M. (2000). A cognitive model of posttraumatic stress disorder. Behaviour Research and Therapy, 38(4), 319 to 345.',
    ],
  },
  'healthy-vs-unhealthy-relationships': {
    sections: [
      {
        heading: 'What the research says',
        body: `John Gottman's research on couples found that healthy relationships are not those without conflict, but those where partners repair after arguments, show regular appreciation and treat each other with respect. He identified criticism, contempt, defensiveness and stonewalling as strong predictors of relationship breakdown.

Evan Stark's work on coercive control showed that abuse is often a pattern of controlling behaviour rather than isolated incidents: monitoring, isolating someone from friends and family, controlling money, and making threats. Coercive control is now a criminal offence in several countries.

Research shows abuse happens across all ages, genders, sexualities, cultures and income levels. It is never the fault of the person experiencing it.`,
      },
      {
        heading: 'Common myths',
        body: `- "If they don't hit me, it isn't abuse." Emotional, financial and controlling behaviour can be abuse too.
- "Jealousy shows how much they love me." Intense jealousy and checking up on you are signs of control, not love.
- "Healthy couples never argue." All couples argue. What matters is how they argue and repair.
- "I would just leave if it were bad." Leaving can be hard and sometimes dangerous. Support services can help plan safely.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Do I feel safe and respected in this relationship?
- Can I see friends and family freely?
- Can I disagree without fear?
- If a friend described this relationship to me, what would I think?

If you feel afraid of a partner, a domestic abuse helpline can talk things through confidentially.`,
      },
    ],
    extraReferences: [
      'Gottman, J. M. & Silver, N. (1999). The Seven Principles for Making Marriage Work. Crown.',
      'Stark, E. (2007). Coercive Control: How Men Entrap Women in Personal Life. Oxford University Press.',
    ],
  },
  'self-esteem-evidence': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research by Joanne Wood and colleagues found that people with low self-esteem often felt worse after repeating positive statements such as "I am a lovable person". The statements clashed with what they believed, which drew attention to the gap.

Melanie Fennell's cognitive model of low self-esteem describes a "bottom line": a core negative belief such as "I am not good enough". This belief leads to rules for living and to anxious predictions or self-critical thoughts. CBT for low self-esteem helps people test the bottom line with evidence and build a more balanced view.

Collecting real evidence, such as noticing small achievements, kind acts and positive feedback, tends to work better than affirmations because it is believable.`,
      },
      {
        heading: 'Common myths',
        body: `- "I need to love myself before anyone else will." People with low self-esteem can still have loving relationships.
- "High self-esteem means thinking I'm better than others." Healthy self-esteem means seeing yourself as worthwhile, not superior.
- "Affirmations are the best way to build self-esteem." Evidence-based approaches tend to work better.
- "My self-esteem will improve once I achieve more." Achievements help briefly, but worth based only on achievement stays fragile.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- What is my bottom line about myself?
- What evidence goes against it?
- What did I do today that I would respect in someone else?
- What would change if I believed I was worthwhile?`,
      },
    ],
    extraReferences: [
      'Wood, J. V., Perunovic, W. Q. E. & Lee, J. W. (2009). Positive self-statements: power for some, peril for others. Psychological Science, 20(7), 860 to 866.',
      'Fennell, M. J. V. (2016). Overcoming Low Self-Esteem (2nd ed.). Robinson.',
    ],
  },
  'pressure-to-succeed': {
    sections: [
      {
        heading: 'What the research says',
        body: `Research on achievement pressure, including studies by Suniya Luthar, found that young people in highly competitive environments often show higher rates of anxiety, depression and substance use than their peers. Pressure to excel, especially when love or approval feels conditional on success, is a strong factor.

Studies on self-criticism show that a harsh inner critic is linked with depression and anxiety, and it does not reliably improve performance. People who respond to setbacks with self-compassion tend to recover faster and try again.

Basing your worth on achievement, sometimes called contingent self-worth, makes self-esteem unstable. It rises with success and falls sharply with failure.`,
      },
      {
        heading: 'Common myths',
        body: `- "Pressure brings out my best." A little pressure can help, but too much harms performance and wellbeing.
- "My inner critic keeps me motivated." Self-criticism often leads to fear, avoidance and exhaustion.
- "If I'm not the best, I'm a failure." Most meaningful lives involve being good at some things and average at others.
- "Success will make me happy." Success brings brief satisfaction, but lasting wellbeing comes from relationships, meaning and rest too.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Whose expectations am I trying to meet?
- What does my inner critic say, and whose voice does it sound like?
- What would I do differently if my worth did not depend on success?
- What matters to me apart from achievement?`,
      },
    ],
    extraReferences: [
      'Luthar, S. S., Kumar, N. L. & Zillmer, N. (2020). High-achieving schools connote risks for adolescents. American Psychologist, 75(7), 983 to 995.',
      'Crocker, J. & Wolfe, C. T. (2001). Contingencies of self-worth. Psychological Review, 108(3), 593 to 623.',
    ],
  },
  shame: {
    sections: [
      {
        heading: 'What the research says',
        body: `June Tangney's research distinguishes shame from guilt. Guilt focuses on a behaviour ("I did something bad"), while shame focuses on the self ("I am bad"). Guilt tends to motivate repair, while shame is linked with hiding, anger, depression and anxiety.

Shame is closely linked with many mental health difficulties, including depression, social anxiety, eating difficulties, addiction and the effects of trauma. It often keeps people from seeking help.

Compassion-focused therapy and other approaches aim to reduce shame by helping people relate to themselves with warmth and recognise that difficulties are part of being human. Talking about shame with someone safe often reduces its power.`,
      },
      {
        heading: 'Common myths',
        body: `- "Shame keeps me in line." Shame tends to lead to hiding rather than change. Guilt and self-compassion are more helpful.
- "If people knew, they'd reject me." Many people respond to honest sharing with empathy.
- "Feeling shame means I am bad." Shame is a feeling, not a fact about your worth.
- "Shame is the same as embarrassment." Embarrassment passes quickly. Shame is deeper and lasts longer.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Is this feeling about something I did, or about who I am?
- What would I say to a friend feeling this way?
- Who is one safe person I could tell?
- What would self-compassion look like here?`,
      },
    ],
    extraReferences: [
      'Tangney, J. P., Stuewig, J. & Mashek, D. J. (2007). Moral emotions and moral behavior. Annual Review of Psychology, 58, 345 to 372.',
    ],
  },
  'saying-yes-meaning-no': {
    sections: [
      {
        heading: 'What the research says',
        body: `Studies by Vanessa Bohns found that people often agree to requests they would rather refuse because saying no feels socially awkward. People also underestimate how easily others accept a refusal.

Research on time pressure shows that overcommitting is linked with stress, poorer sleep and less time for things that matter. Gal Zauberman and John Lynch found that people expect to have more spare time in the future than they do today. This helps explain why we agree to things weeks ahead and regret it when the day comes.

Assertiveness training helps people say no in a clear, respectful way and is linked with lower stress and better wellbeing.`,
      },
      {
        heading: 'Common myths',
        body: `- "Saying no will damage the relationship." Most relationships survive a kind no, and many become more honest.
- "I need a good excuse to say no." A simple "I can't this time" is enough.
- "I'll have more time later." Future time fills up just like today's.
- "Good people always help." You can be good and still have limits.`,
      },
      {
        heading: 'Questions to ask yourself',
        body: `- Would I say yes to this if it were happening tomorrow?
- What will I have to give up if I say yes?
- What am I afraid will happen if I say no?
- How could I say no kindly in one sentence?`,
      },
    ],
    extraReferences: [
      'Zauberman, G. & Lynch, J. G. (2005). Resource slack and propensity to discount delayed investments of time versus money. Journal of Experimental Psychology: General, 134(1), 23 to 37.',
    ],
  },
};
