/**
 * Full-length rewrites of core Library guides. Each replaces the guide's
 * summary and sections (title, links and talk prompt stay as they are) and
 * adds any extra sources. Bodies use blank lines for paragraphs and "- "
 * lines for lists; the reader renders them through toLessonBlocks.
 *
 * Every rewrite follows the same shape so guides feel consistent:
 * what is happening, why, things to try, if it does not help, and when to
 * look for more support.
 */
export interface GuideRewrite {
  summary: string;
  sections: { heading: string; body: string }[];
  extraReferences?: string[];
}

export const GUIDE_REWRITES: Record<string, GuideRewrite> = {
  'anxiety-body': {
    summary: 'Anxiety often arrives in the body before it arrives as a thought. Understanding the alarm system makes it less frightening, and gives you ways to switch it back down.',
    sections: [
      {
        heading: 'What is happening',
        body: `Anxiety is your body's threat system switching on. When your brain decides something might be dangerous, it releases adrenaline and cortisol within seconds. Your heart beats faster, your breathing quickens, your muscles tense and your digestion slows.

This is the same system that would help you run from danger. The difficulty is that it also fires for things that are not physically dangerous: an email from your manager, a worry about money, a memory, or simply not knowing what will happen next.

Common body signs include:
- A racing or pounding heart
- A tight chest or shallow breathing
- A churning stomach, nausea or needing the toilet
- Shaky hands, tense shoulders or a clenched jaw
- Feeling hot, sweaty, dizzy or light-headed`,
      },
      {
        heading: 'Why it feels so strong',
        body: `The alarm is built to be fast rather than accurate. It is better, from your body's point of view, to react to ten false alarms than to miss one real danger. So the feelings can be intense even when the situation is manageable.

Noticing the sensations can then make them grow. A fast heartbeat can lead to the thought "something is wrong with me", which sends another signal of threat, which makes the heart beat faster. Knowing that these feelings are the stress response, and that they pass, can interrupt that loop.`,
      },
      {
        heading: 'Things to try',
        body: `You do not have to win an argument with anxious thoughts first. Settling the body often makes the thoughts easier to look at afterwards.

- Breathe out for longer than you breathe in. Try in for four and out for six, for two or three minutes. Do not hold your breath, and return to normal breathing if you feel dizzy.
- Drop your shoulders and unclench your jaw. Tension feeds back to the brain as a sign of danger.
- Put your feet flat on the floor and notice the contact. Name five things you can see.
- Rinse your hands or face with cool (not icy) water. This can slow the heart for some people.
- Move. A brisk walk uses up some of the adrenaline your body has released.
- Say to yourself, "This is my alarm system. It is uncomfortable, and it will pass."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Anxiety usually rises, peaks and falls over several minutes, even if you do nothing. The aim of these techniques is to help you ride the wave, not to make it vanish instantly. If one approach does not help today, try another, or simply let the feelings be there while you do something ordinary.

Over time, avoiding the things that make you anxious tends to keep the alarm sensitive. Gently and gradually facing them, with support if you need it, teaches the alarm that it can stand down.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP or a therapist if anxiety is stopping you from doing things you need or want to do, lasts most days for several weeks, or comes with panic attacks. Cognitive behavioural therapy (CBT) is well supported by research for anxiety, and many areas offer it free.

Some physical symptoms need checking by a doctor, especially chest pain, fainting, or breathlessness that is new or severe. If you have chest pain or pressure, cannot catch your breath, or feel faint, call emergency services. If you feel unsafe, use Get help now.`,
      },
    ],
    extraReferences: [
      'National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
    ],
  },

  'panic-attacks': {
    summary: 'A panic attack feels like an emergency, but it is the body\'s alarm going off at full volume. Knowing how it works, and how it ends, takes away much of its power.',
    sections: [
      {
        heading: 'What a panic attack is',
        body: `A panic attack is a sudden rush of intense fear with strong physical feelings. It usually builds to a peak within about ten minutes and then eases, although you may feel shaken or tired for a while afterwards.

During an attack people often notice:
- A pounding or racing heart
- Breathlessness or a feeling of choking
- Chest tightness, dizziness or tingling in the hands and lips
- Feeling detached or unreal
- A strong sense that they are dying, losing control or going mad`,
      },
      {
        heading: 'Why it happens',
        body: `Panic is the body's fight or flight response firing when there is no physical danger to fight or run from. Breathing fast can lower carbon dioxide in the blood, which causes tingling and dizziness. Those sensations are then read as more danger, and the alarm turns up further.

Attacks can come "out of the blue", often during a stressful period, after poor sleep, caffeine or alcohol, or in places where a previous attack happened. Fear of the next attack can become a problem in itself, leading people to avoid shops, transport or exercise.`,
      },
      {
        heading: 'During an attack',
        body: `- Remind yourself: "This is panic. It is frightening, but it is not dangerous, and it will pass."
- Let your out-breath be slow and long. Do not try to take big deep breaths in, which can make dizziness worse.
- Plant your feet, hold something solid, and name what you can see and hear.
- If you can, stay where you are rather than escaping. Letting the wave peak and fall on its own teaches your body that you are safe.
- Afterwards, be kind to yourself. Rest, drink some water and eat if you need to.`,
      },
      {
        heading: 'Between attacks',
        body: `What helps most in the longer term is reducing the fear of the sensations themselves. Gradually returning to places and activities you have avoided, one step at a time, shows your brain that they are safe. Some therapists also use gentle exercises that bring on mild versions of the sensations, such as spinning or running on the spot, so they become familiar rather than frightening.

Cutting down on caffeine, keeping regular sleep and eating at regular times also lowers how easily the alarm fires.`,
      },
      {
        heading: 'When to look for more support',
        body: `If panic attacks keep happening, or you have started avoiding places because of them, speak to your GP or a therapist. CBT for panic disorder has strong evidence and often works within a few months.

The first time you have symptoms like these, or if they ever feel different from your usual panic, get checked by a doctor to rule out a physical cause. If you have chest pain or pressure, cannot catch your breath, or feel faint, call emergency services now.`,
      },
    ],
    extraReferences: [
      'Clark, D. M. (1986). A cognitive approach to panic. Behaviour Research and Therapy, 24(4), 461 to 470.',
    ],
  },

  sleep: {
    summary: 'You cannot force sleep, but you can make it easier for sleep to arrive. These are the changes with the best evidence behind them.',
    sections: [
      {
        heading: 'What is happening when sleep will not come',
        body: `Sleep depends on two things working together. "Sleep pressure" builds the longer you are awake, and your body clock tells you when it is the right time. Stress, worry and irregular routines can pull these out of line, so you feel tired but wired.

After a few bad nights, many people start to dread bedtime. Lying in bed trying hard to sleep then becomes linked with frustration, which keeps the brain alert. This is why sleep problems can continue long after the original stress has passed.`,
      },
      {
        heading: 'Why trying harder backfires',
        body: `Sleep is something that happens to you when you stop trying. Effort, clock-watching and calculating how many hours are left all signal to the brain that something important is at stake, which keeps you awake.

The approach with the strongest evidence for long-term sleep problems, CBT for insomnia (CBT-I), works by rebuilding the link between bed and sleep, and by steadying your body clock.`,
      },
      {
        heading: 'Things to try',
        body: `- Get up at the same time every day, including weekends. This is the single most useful anchor for your body clock.
- Go to bed when you feel sleepy, not just tired or because it is a certain time.
- If you have been awake for what feels like twenty minutes, get up. Do something calm in dim light, such as reading or listening to quiet audio, and go back when sleepy.
- Keep the bed for sleep and sex. Scroll, work and worry somewhere else.
- Get daylight in the morning, ideally outside, for at least ten minutes.
- Stop caffeine after midday and avoid using alcohol to fall asleep. It breaks up sleep later in the night.
- Turn the clock away from you so you cannot check it.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `These changes often make sleep feel a little worse for a week or two before it improves, because you are rebuilding a habit. Keep the wake-up time steady even after a poor night, and avoid long daytime naps; a short nap of twenty minutes before mid-afternoon is fine if you need it.

One bad night does not undo your progress. Most people cope better on less sleep than they fear, and worrying about the effect of poor sleep is often more tiring than the lost sleep itself.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP if poor sleep lasts more than a month, affects your daytime life, or comes with loud snoring, gasping in your sleep, restless legs, or low mood. CBT-I is recommended as the first treatment for long-term insomnia, and is available in person, in groups and through approved digital programmes.

If you are not sleeping because you feel unsafe, or your thoughts at night turn to harming yourself, use Get help now.`,
      },
    ],
    extraReferences: [
      'Riemann, D. et al. (2017). European guideline for the diagnosis and treatment of insomnia. Journal of Sleep Research, 26(6), 675 to 700.',
    ],
  },

  'racing-mind-at-night': {
    summary: 'When the lights go off, your mind switches on. Here is why night-time thinking feels so loud, and how to give it somewhere else to go.',
    sections: [
      {
        heading: 'What is happening',
        body: `During the day, your attention is taken up by tasks, people and noise. At night, with nothing else to do, unfinished business comes forward: conversations you replay, plans for tomorrow, worries about things you cannot fix right now.

Tiredness also makes the brain worse at putting things in perspective. Problems that feel manageable at 2pm can feel overwhelming at 2am. That does not mean they have become bigger, only that your brain is less able to judge them.`,
      },
      {
        heading: 'Why it keeps going',
        body: `The more you try to stop a thought, the more it tends to return. Lying still and trying to switch off can make the mind work harder. Racing thoughts also keep your body slightly alert, and a slightly alert body makes thoughts race more.`,
      },
      {
        heading: 'Things to try',
        body: `Earlier in the evening:
- Set aside ten minutes, a few hours before bed, to write down what is on your mind. For each item, add one next step or "nothing to do tonight".
- Write tomorrow's to-do list before you finish work, so your brain does not hold it for you.
- Have a wind-down hour with lower lights and calmer activities.

In bed:
- Keep a notepad nearby. If a thought arrives, write one line and tell yourself you will look at it in the morning.
- Breathe in for four and out for six, letting your body get heavier on each out-breath.
- Give your mind something gentle and boring to do, such as picturing a familiar walk in detail or thinking of a fruit for each letter of the alphabet.
- If you are still wide awake after what feels like twenty minutes, get up and do something calm in dim light until you feel sleepy.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Some nights will still be busy in your head, and that is normal. Instead of fighting the thoughts, try noticing them with a label such as "planning" or "worrying" and letting them pass like cars on a road. Rest with your eyes closed still helps your body recover, even if sleep takes a while.`,
      },
      {
        heading: 'When to look for more support',
        body: `If night-time thinking is affecting your sleep most nights for several weeks, or the thoughts are about the same worry over and over, talking to a GP or therapist can help. Worry and insomnia both respond well to CBT.

If your thoughts at night turn to not wanting to be here or harming yourself, please do not wait until morning. Use Get help now.`,
      },
    ],
    extraReferences: [
      'Harvey, A. G. (2002). A cognitive model of insomnia. Behaviour Research and Therapy, 40(8), 869 to 893.',
    ],
  },

  'low-mood-action': {
    summary: 'Low mood makes you do less, and doing less makes mood lower. Small, planned actions are one of the most reliable ways to break that loop.',
    sections: [
      {
        heading: 'What is happening',
        body: `When mood drops, energy and motivation usually drop with it. It makes sense to rest, cancel plans and wait until you feel better before doing things. The trouble is that withdrawing tends to remove the very things that lift mood: connection, a sense of achievement, enjoyment, daylight and movement.

Over time, life can shrink. Fewer good moments lead to lower mood, which leads to doing even less. This is sometimes called the low mood cycle.`,
      },
      {
        heading: 'Why waiting to feel motivated does not work',
        body: `With low mood, motivation tends to come after action, not before it. If you wait to feel like doing something, you may wait a long time. Behavioural activation, a well-researched approach for depression, works by planning small actions first and letting mood follow, slowly.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice what you are doing now. For a few days, jot down roughly what you did each hour and rate your mood from 0 to 10. Patterns often appear.
- Choose a mix of activities: some that give pleasure (a favourite song, a warm drink outside), some that give a sense of achievement (washing up, replying to one email), and some that connect you to others.
- Make each one smaller than you think you need to. "Walk to the end of the road" rather than "go for a run".
- Put it in your day at a specific time, as you would an appointment.
- Afterwards, notice how you feel, even if the change is tiny. A move from 3 to 4 counts.
- Do it whether or not you feel like it, and be kind to yourself on days you cannot.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Mood often lags behind action by days or weeks. Early on, the main sign of progress is that you did the activity, not that you enjoyed it. If something feels too hard, make it smaller again, rather than giving up on the idea.

It can also help to link activities to what matters to you, such as being a good friend, looking after your health or learning something. Actions with meaning tend to last longer than ones done just because you should.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP or a therapist if low mood lasts most days for more than two weeks, if you have lost interest in most things, or if it is affecting sleep, appetite, work or relationships. Depression is common and treatable, and help works better the earlier you reach for it.

If you are having thoughts of ending your life, or feel you cannot keep yourself safe, please use Get help now, or contact emergency services.`,
      },
    ],
    extraReferences: [
      'Martell, C. R., Dimidjian, S. and Herman-Dunn, R. (2010). Behavioral Activation for Depression: A Clinician\'s Guide. Guilford Press.',
    ],
  },

  'worry-vs-problem-solving': {
    summary: 'Worry feels like thinking a problem through, but it rarely gets you anywhere. Learning to tell the difference lets you act on what you can and set down what you cannot.',
    sections: [
      {
        heading: 'What is happening',
        body: `Worry is a chain of "what if?" thoughts about things that might go wrong. It often feels useful, as if going over a problem will help you prepare. But worry tends to jump from one possibility to the next without landing on anything you can actually do.

Problem-solving is different. It focuses on a real, current problem, looks at options, and ends with a decision about a next step.`,
      },
      {
        heading: 'Why worry keeps going',
        body: `Many people hold quiet beliefs that worry helps, such as "if I worry, I won't be caught out" or "worrying shows I care". When the feared thing does not happen, it can seem as though worrying worked, which strengthens the habit.

Worry also lets the mind stay with the idea of a problem rather than the uncomfortable feelings underneath. That brings short-term relief, but keeps anxiety high over time.`,
      },
      {
        heading: 'Things to try',
        body: `When you notice yourself worrying, ask: "Is this a problem I can do something about right now?"

If yes, switch to problem-solving:
1. Write the problem down in one sentence.
2. List every possible option, even unlikely ones.
3. Pick one that seems good enough, not perfect.
4. Decide the first small step and when you will take it.
5. Do it, then look at how it went.

If no, because it is a "what if" or something outside your control:
- Notice it and name it: "This is a hypothetical worry."
- Set aside fifteen minutes later in the day as worry time, and postpone it until then.
- Bring your attention back to what you are doing, using your senses.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Postponing worry feels strange at first, and the thoughts will keep returning. That is expected. Each time you gently move your attention back, you are practising a skill. Many people find that by the time worry time comes, the worry feels less urgent or has gone.`,
      },
      {
        heading: 'When to look for more support',
        body: `If worry takes up a lot of your day, is hard to control, and has lasted for six months or more, it may be generalised anxiety, which responds well to CBT. Your GP can tell you about free talking therapy in your area.

If worrying has made you feel hopeless or unsafe, use Get help now.`,
      },
    ],
    extraReferences: [
      'Borkovec, T. D. et al. (1983). Stimulus control applications to the treatment of worry. Behaviour Research and Therapy, 21(3), 247 to 251.',
      'D\'Zurilla, T. J. and Nezu, A. M. (2010). Problem-solving therapy. In K. S. Dobson (Ed.), Handbook of Cognitive-Behavioral Therapies (3rd ed.). Guilford Press.',
    ],
  },

  'burnout-rest': {
    summary: 'Burnout is more than being tired. It comes from long-term stress without enough recovery, and getting better needs real rest, not just a weekend off.',
    sections: [
      {
        heading: 'What is happening',
        body: `Burnout usually builds slowly, after months of high demands with too little support, control or recovery. It is most often described in relation to work or caring, but it can come from any long-term pressure.

Three things tend to show up together:
- Exhaustion that sleep does not fix
- Feeling detached, cynical or numb about things you used to care about
- Feeling less effective, as if nothing you do is enough`,
      },
      {
        heading: 'Why rest has stopped working',
        body: `When stress is constant, the body can stay in a low-level state of alert even when you stop. Evenings and weekends become recovery time that never quite catches up, so you return each week a little more depleted.

Many people also confuse switching off with resting. Scrolling or watching something while still thinking about work keeps the mind busy. Real recovery tends to involve detaching from the source of stress, relaxing, doing something absorbing, and having some control over your time.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice where your energy goes. For a week, note what drains you and what gives a little back.
- Protect one small daily recovery habit, such as a walk without your phone, a meal away from your desk, or twenty minutes of something absorbing.
- Create a clear end to your working day. Write tomorrow's list, close the laptop, and change something physical such as your clothes or your room.
- Look at demands, not only at yourself. Which tasks could be dropped, shared, delayed or done less perfectly?
- Talk to someone about the load: a manager, HR, a family member, or a carers' service.
- Protect sleep, regular meals and movement, even in small amounts. They are the base everything else rests on.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Recovery from burnout often takes months rather than weeks, and progress is rarely a straight line. If small changes are not enough, it may be the situation itself that needs to change. That might mean reduced hours, a change of role, time off, or more help at home.

Needing time to recover is not a personal failing. It is a sign that the demands have been more than one person can sustain.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP if exhaustion is affecting your health, if you feel low or anxious most days, or if you are struggling to function. Burnout can overlap with depression and anxiety, and both are treatable. Your GP can also discuss time off work.

If you feel hopeless or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Maslach, C. and Leiter, M. P. (2016). Understanding the burnout experience: recent research and its implications for psychiatry. World Psychiatry, 15(2), 103 to 111.',
      'Sonnentag, S. and Fritz, C. (2007). The Recovery Experience Questionnaire. Journal of Occupational Health Psychology, 12(3), 204 to 221.',
    ],
  },

  'work-stress': {
    summary: 'Stress at work or study is a signal about demands and resources, not a sign that you are failing. Looking at both sides gives you more options than just trying harder.',
    sections: [
      {
        heading: 'What is happening',
        body: `Work and study stress builds when what is asked of you is more than the time, skills, support or control you have to meet it. It can show up as trouble switching off, irritability, poor sleep, headaches, putting things off, or dreading Sunday evenings.

A little pressure can help you focus. Problems start when the pressure is high for a long time and there is little chance to recover.`,
      },
      {
        heading: 'Why it builds up',
        body: `Research on workplace stress consistently finds that it is not just the amount of work that matters. Stress is highest when demands are high and you have little say over how or when things are done, and lower when people have some control and good support from colleagues or managers.

That is useful to know, because it means there are two sides to work on: reducing demands, and increasing control and support.`,
      },
      {
        heading: 'Things to try',
        body: `- Write down everything you are carrying. Seeing it on paper often makes it feel more manageable, and shows where the real pressure is.
- Sort it: what must be done this week, what can wait, what could someone else do, and what could be done to a lower standard?
- Look for one area where you can take more control, such as the order you do tasks or when you check emails.
- Break large tasks into short blocks with a clear end. Start with the first ten minutes.
- Take short breaks between pieces of work. They protect focus better than pushing through for hours.
- Tell someone how stretched you are. Managers, tutors and colleagues often do not know until you say so.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Sometimes the workload really is too much for any one person. If you have tried organising and prioritising and things are still unmanageable, that is information, not a failure. It may be time for a more formal conversation about workload, adjustments or deadlines.

Many workplaces have employee assistance programmes, and colleges and universities have student support and wellbeing services. These are confidential and are there for exactly this.`,
      },
      {
        heading: 'When to look for more support',
        body: `See your GP if stress is affecting your sleep, health or mood for more than a few weeks, or if you are using alcohol or other substances to cope. Your GP can also talk with you about time off if you need it.

If you feel overwhelmed to the point of feeling unsafe, use Get help now.`,
      },
    ],
    extraReferences: [
      'Health and Safety Executive. Management Standards for work-related stress. https://www.hse.gov.uk/stress/standards/',
    ],
  },

  'thinking-traps': {
    summary: 'When you feel bad, your mind tends to fall into the same few patterns. Spotting them, and testing them gently, can take the sting out of a thought.',
    sections: [
      {
        heading: 'What is happening',
        body: `Thoughts arrive automatically and often feel like facts. When you are anxious, low or stressed, they tend to follow predictable patterns that make things look worse than they are. Psychologists call these thinking traps or cognitive distortions.

Common ones include:
- Catastrophising: jumping to the worst possible outcome. "If I mess this up, I'll lose my job."
- Mind reading: assuming you know what others think. "They think I'm useless."
- All-or-nothing thinking: seeing things as total success or total failure.
- Overgeneralising: one bad event becomes "always" or "never".
- Should statements: rigid rules about how you or others must behave.
- Discounting the positive: "That went well, but it doesn't count."`,
      },
      {
        heading: 'Why it happens',
        body: `These patterns are shortcuts. When your brain senses threat, it favours speed over accuracy and leans towards the negative, because missing a danger used to be more costly than worrying too much. Mood makes this stronger: when you feel low, memories and interpretations that match the low mood come to mind more easily.

The traps are not a sign of weakness or of being irrational. Everyone falls into them. The difference is whether you notice and question them, or treat them as the truth.`,
      },
      {
        heading: 'Things to try',
        body: `When you notice a strong feeling, try this:
1. Write down the thought, exactly as it sounds in your head.
2. Rate how much you believe it, from 0 to 100.
3. Name the trap, if there is one. Just naming it creates some distance.
4. Ask: what is the evidence for this thought, and what is the evidence against it?
5. Ask: what would I say to a friend who had this thought?
6. Write a more balanced version that takes all the evidence into account. It does not need to be positive, just fair.
7. Rate your belief in the original thought again.

Even a small drop, from 90 to 70, is meaningful. The aim is not to force yourself to feel good, but to see the situation more accurately.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Some thoughts feel true no matter how much evidence you gather, especially when they are about your worth. If arguing with a thought just makes you go round in circles, try stepping back from it instead: "I'm having the thought that I'm useless." This does not try to prove the thought wrong; it just reminds you that it is a thought, not a fact.

Like any skill, this gets easier with practice. Writing it down works better than doing it in your head, particularly at first.`,
      },
      {
        heading: 'When to look for more support',
        body: `If negative thoughts are constant, hard to step back from, and affecting your mood or daily life for more than a couple of weeks, talk to your GP or a therapist. Cognitive behavioural therapy is built on these ideas and has strong evidence for anxiety and depression.

If your thoughts are telling you that you would be better off not here, or you have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'big-emotions': {
    summary: 'Sometimes feelings rise so fast that thinking clearly is not possible. These skills help your body come down first, so you can choose what to do next.',
    sections: [
      {
        heading: 'What is happening',
        body: `Everyone has a range in which they can feel strong emotions and still think, talk and make decisions. This is sometimes called the window of tolerance. When something pushes you above it, you may feel overwhelmed, panicky, furious or out of control. When something pushes you below it, you may feel numb, shut down or far away.

Outside the window, the thinking parts of the brain have less influence. That is why advice like "just calm down" or "think it through" rarely helps in the moment.`,
      },
      {
        heading: 'Why it happens',
        body: `Your window can be narrower when you are tired, hungry, ill, stressed for a long time, or when something reminds you of past hurt. Some people have a narrower window because of their history or temperament; this is not a flaw, it just means they need more support to come back into it.

Strong emotions also build on themselves. A spike of anger or panic sends physical signals, which the brain reads as more danger, which raises the emotion further. Interrupting that loop through the body is often quicker than trying to reason with it.`,
      },
      {
        heading: 'Things to try',
        body: `When the feeling is very high, start with the body. These skills come from dialectical behaviour therapy (DBT), where they are known as TIPP:
- Temperature: splash cool water on your face or hold a cool pack to your cheeks for 20 to 30 seconds. Avoid extreme cold, and skip this if you have a heart condition.
- Intense exercise: a short burst of brisk movement, such as fast walking or star jumps, uses up some of the stress energy.
- Paced breathing: breathe out for longer than you breathe in, around in for four and out for six.
- Paired muscle relaxation: tense a muscle group as you breathe in, then let it go as you breathe out.

Once you have come down a little:
- Name the feeling as precisely as you can: "frustrated", "humiliated", "scared". Putting feelings into words reduces their intensity.
- Check whether the urge it brings (to shout, hide, quit) fits the facts and would help. If not, try opposite action: do the opposite of the urge, gently and on purpose.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Emotions come in waves, and even the strongest ones rise and fall if you do not act on them. If a skill does not help, try another, or focus simply on not making things worse: step away, stay safe, and wait for the wave to pass.

Practising these skills when you are calm makes them much easier to use when you are not.`,
      },
      {
        heading: 'When to look for more support',
        body: `If intense emotions often lead to actions you regret, harm to yourself, or problems in relationships, a therapist can help. DBT is designed specifically for this and has good evidence.

If you are at risk of harming yourself or someone else right now, use Get help now or contact emergency services.`,
      },
    ],
  },

  'self-compassion': {
    summary: 'Being harsh with yourself can feel like it keeps you in line, but research suggests the opposite. Treating yourself as you would a friend tends to help you cope and improve.',
    sections: [
      {
        heading: 'What is happening',
        body: `Most people have an inner critic: a voice that points out mistakes, compares you to others and predicts failure. It often speaks far more harshly than you would ever speak to someone you care about. "You're so stupid." "Everyone else manages."

Self-compassion means responding to your own difficulties with the same warmth and understanding you would offer a friend. It is not the same as letting yourself off the hook or pretending everything is fine.`,
      },
      {
        heading: 'Why the critic is so loud',
        body: `The inner critic usually developed to protect you, perhaps by trying to avoid criticism from others, or by pushing you to do well. Many people worry that without it they would become lazy or careless.

Research suggests self-criticism tends to increase anxiety and low mood and make people more likely to avoid challenges. Self-compassion, by contrast, is linked with greater resilience, more willingness to learn from mistakes and better wellbeing. When you are not afraid of your own reaction, it is easier to look honestly at what went wrong.

Self-compassion is usually described as having three parts:
- Kindness: speaking to yourself warmly rather than harshly.
- Common humanity: remembering that struggle and imperfection are part of being human, not proof that something is wrong with you.
- Mindfulness: noticing painful feelings without ignoring them or getting swept away.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the critic. When you catch a harsh thought, write it down word for word. Seeing it on paper often shows how unfair it is.
- Ask what you would say to a friend in the same situation, and write that down too. Then try saying it to yourself.
- Try a self-compassion break when something is hard. Say, silently or aloud: "This is a moment of difficulty. Difficulty is part of life. May I be kind to myself right now." Use words that feel natural to you.
- Place a hand on your chest or another comforting spot. Gentle touch can help the body feel safer.
- After a mistake, ask "What do I need right now?" and "What can I learn from this?" rather than "What is wrong with me?"`,
      },
      {
        heading: 'If it does not help straight away',
        body: `For many people, kindness towards themselves feels uncomfortable, fake or even upsetting at first. That is common, especially if you have been criticised a lot in the past. Start with something neutral if warmth is too hard: "This is difficult, and I am doing my best with it." Small, repeated practice matters more than getting it right.`,
      },
      {
        heading: 'When to look for more support',
        body: `If self-criticism is constant, linked to feelings of shame or worthlessness, or affecting your mood most days, a therapist can help. Compassion-focused therapy (CFT) was developed for people with high levels of shame and self-criticism.

If your inner critic tells you that you do not deserve to live, or you have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'self-esteem-evidence': {
    summary: 'Telling yourself you are great rarely sticks. Steadier self-esteem comes from small, real evidence and from treating your worth as something you do not have to earn every day.',
    sections: [
      {
        heading: 'What is happening',
        body: `Low self-esteem is a consistently negative view of yourself: feeling not good enough, less capable or less likeable than others. It often shows up as harsh self-talk, avoiding challenges, finding compliments hard to accept, or working very hard to keep others happy.

Many people try to fix this with positive affirmations. Research suggests that for people with low self-esteem, statements like "I am lovable" can sometimes make them feel worse, because the mind immediately argues back.`,
      },
      {
        heading: 'Why it is hard to shift',
        body: `Low self-esteem usually has roots in earlier experiences, such as criticism, bullying, neglect or not fitting in. From these, people form core beliefs like "I'm not good enough" or "I'm unlikeable".

Once a belief is in place, the mind tends to notice information that fits it and dismiss information that does not. A mistake becomes proof; a success becomes luck. Self-esteem that depends on constant achievement or approval is also fragile: it rises and falls with each result.`,
      },
      {
        heading: 'Things to try',
        body: `- Keep a daily evidence log. Each evening, write down three things you did, however small, that show a quality you value: you were kind, you kept going, you were honest. Over weeks, this builds a record your mind cannot easily dismiss.
- Write down your negative belief, then gather evidence that does not fit it. Ask: would I judge a friend this harshly on this evidence?
- Notice when you discount positives ("anyone could do that") and try simply saying "thank you" to a compliment.
- Act in line with your values, even in small ways. Doing things that matter to you builds respect for yourself more reliably than achievements.
- Look after your basic needs. Rest, food and time with people who treat you well are not rewards for being good enough.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Beliefs built over years take time to shift, and progress is usually gradual. Some days the old belief will feel completely true again. That does not mean nothing has changed. Keep adding to your evidence log, especially on those days.

Aim for self-acceptance rather than high self-esteem: a steady sense that you are a person of worth, with strengths and flaws, whose value does not depend on how today goes.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low self-esteem is holding you back in relationships, work or study, or is linked to low mood, anxiety or eating difficulties, talk to your GP or a therapist. CBT for low self-esteem is well established.

If you feel worthless to the point of thinking about harming yourself, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Fennell, M. J. V. (1997). Low self-esteem: a cognitive perspective. Behavioural and Cognitive Psychotherapy, 25(1), 1 to 26.',
    ],
  },

  'loneliness-connection': {
    summary: 'Loneliness is a signal that you need more connection, not proof that something is wrong with you. Small, regular contact tends to help more than waiting for one big change.',
    sections: [
      {
        heading: 'What is happening',
        body: `Loneliness is the painful gap between the connection you have and the connection you need. It is different from being alone: some people are content with little company, while others feel lonely in a crowd, in a relationship or in a busy family.

It is very common, especially during changes such as moving, starting university, becoming a parent, retiring, bereavement or illness. Feeling lonely does not mean you are unlikeable.`,
      },
      {
        heading: 'Why it can keep going',
        body: `Humans evolved in groups, so being cut off feels unsafe. Loneliness acts like hunger: an uncomfortable signal designed to push us back towards others.

The difficulty is that loneliness also makes the brain more alert to social threat. Lonely people tend to notice rejection more, expect it more, and feel more cautious with others. That can lead to withdrawing, which makes loneliness worse. Breaking the cycle usually starts small.`,
      },
      {
        heading: 'Things to try',
        body: `- Think "small and repeated" rather than "big and perfect". Regular low-pressure contact builds connection more reliably than one big social event.
- Send one message today to someone you have not spoken to in a while. Two lines is plenty: "Saw this and thought of you. How are you doing?"
- Say a little more than usual to people you see anyway, such as a neighbour, colleague or shop assistant.
- Join something with a shared activity, such as a class, a volunteering role, a walking group or a faith or community group. Doing something side by side takes the pressure off conversation.
- Notice the thoughts that hold you back ("they won't want to hear from me") and treat them as guesses to test, not facts.
- Look after yourself in the meantime. Routine, daylight and movement help you feel more able to reach out.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Friendships usually take time and repeated contact to grow, so early efforts may feel awkward or unrewarded. That is normal, not a sign that connection is impossible for you. Try to keep going for a few weeks before judging how it is working.

If reaching out feels too hard today, start with something lower-pressure, such as an online community about something you enjoy, or simply being around people in a library or café.`,
      },
      {
        heading: 'When to look for more support',
        body: `Long-term loneliness affects both mental and physical health, so it is worth taking seriously. If it is linked to low mood, social anxiety or a big life change, your GP or a therapist can help, and many areas have befriending services or social prescribing link workers who can connect you with local groups.

If loneliness has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'grief-process': {
    summary: 'Grief does not follow neat stages. It comes in waves, mixes with ordinary life, and changes shape over time. There is no right way to do it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Grief is the natural response to losing someone or something important. It can include sadness, longing, anger, guilt, relief, numbness, and physical feelings such as tiredness, aches and changes in sleep and appetite. It can come after a death, but also after a relationship ends, a pregnancy loss, a diagnosis, or the loss of a home, job or way of life.

You may have heard of the five stages of grief. They were never meant as a fixed path, and most people do not move through them in order. Grief is more often like waves: sometimes calm, sometimes sudden and overwhelming, often set off by small reminders.`,
      },
      {
        heading: 'Why it moves back and forth',
        body: `One well-supported way of understanding grief describes people moving between two kinds of coping. Sometimes they face the loss directly: remembering, crying, longing. Other times they turn towards rebuilding daily life: working, seeing friends, learning new roles, or simply taking a break from the pain.

Moving back and forth between the two is healthy. Needing breaks from grief does not mean you did not care, and having painful days months later does not mean you are going backwards.

Many people also find they do not "let go" so much as find a new way to stay connected: through memories, rituals, conversations, or carrying forward what the person valued.`,
      },
      {
        heading: 'Things to try',
        body: `- Let the waves come when they come. If you can, give yourself a little time to feel them rather than pushing them away.
- Take breaks too. Time with friends, a walk or a film is not a betrayal.
- Look after the basics: regular meals, some movement, and as much rest as you can.
- Find a way to stay connected that feels right, such as writing a letter, keeping a memory box, visiting a meaningful place, or marking anniversaries.
- Tell people what helps. Many want to support you but do not know how. "Could you just come round and sit with me?" is a fine request.
- Expect hard days around birthdays, anniversaries and holidays, and plan something gentle for them.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `There is no timetable for grief. For many people, the intensity eases slowly over months and years, and the loss becomes something they carry rather than something that fills everything. It can still return sharply at times, and that is normal.

If you feel stuck, or guilt and "what ifs" keep you awake, talking it through with someone outside your situation can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a bereavement service if, after many months, grief is still so intense that you cannot function day to day, you feel life has no meaning, or you are using alcohol or drugs to cope. Specialist bereavement charities and counsellors can help, as can support groups for particular kinds of loss.

If you are thinking about joining the person who died, or about ending your life, please use Get help now.`,
      },
    ],
  },

  'anger-secondary-emotion': {
    summary: 'Anger is often a protector, standing in front of feelings that are harder to show. Understanding what is underneath gives you more choice about what to do with it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Anger is a normal emotion that tells you something feels unfair, threatening or blocked. It brings a surge of energy: a hot face, a tight jaw, a pounding heart and an urge to act.

Anger is often described as a secondary emotion. That means it frequently arrives on top of something more vulnerable, such as hurt, fear, embarrassment, shame, helplessness or grief. Anger feels stronger and safer than those feelings, so it steps in front of them.`,
      },
      {
        heading: 'Why it takes over so quickly',
        body: `The body reacts to a perceived threat before the thinking brain has caught up. By the time you notice you are angry, you may already be raising your voice or clenching your fists.

Tiredness, hunger, pain, stress and alcohol all lower the threshold. So do thoughts such as "they did that on purpose" or "they never listen". Anger can also become a habit if it has worked in the past to get people to back off or take you seriously.`,
      },
      {
        heading: 'Things to try',
        body: `In the moment:
- Notice your early warning signs: heat in your face, tight shoulders, faster speech.
- Pause before acting. Step away if you can, saying something like "I need ten minutes, I'll come back to this".
- Breathe out slowly, loosen your hands and let your shoulders drop.
- Move. A brisk walk can burn off some of the energy safely.

Once things have settled:
- Ask: what else was I feeling just before the anger? Hurt, scared, ignored, ashamed?
- Ask: what did I need in that moment? Respect, rest, support, fairness?
- Decide how to ask for that directly and calmly, using "I" statements. "I felt dismissed when that happened, and I need us to talk it through properly."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Anger is still a real and sometimes important signal. It can point to a boundary being crossed or an injustice that needs action. The aim is not to stop feeling angry, but to choose what you do with it so it does not harm you or others.

If you keep getting angry about the same situation, that is information. It may be a situation that needs to change, not just your reaction to it.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP or a therapist if anger is damaging your relationships, work or health, if you often regret what you say or do, or if you have been aggressive or violent. Anger management courses and CBT can help.

If you are worried you might hurt someone, or someone else's anger makes you feel unsafe, please use Get help now or contact emergency services.`,
      },
    ],
  },

  perfectionism: {
    summary: 'High standards can be helpful. Perfectionism is different: it ties your worth to never falling short, which tends to cause more stress and less progress.',
    sections: [
      {
        heading: 'What is happening',
        body: `Perfectionism is not simply having high standards. It is when your sense of worth depends on meeting very demanding standards, and you keep pursuing them even when it costs your wellbeing.

It often shows up as:
- Checking and redoing work many times
- Finding it hard to start or finish things
- Focusing on mistakes rather than what went well
- Moving the goalposts as soon as you reach them
- Feeling like a failure if things are less than excellent`,
      },
      {
        heading: 'Why it backfires',
        body: `Perfectionism seems to promise success and safety from criticism. In practice, it often leads to procrastination (because starting means risking imperfection), exhaustion (because nothing is ever finished) and low mood (because success never feels like enough).

Rigid rules, such as "I must never make a mistake" or "If it's not perfect, it's worthless", keep the cycle going. Each time you meet a standard, it feels like a narrow escape rather than an achievement, and each time you miss one, it feels like proof that you need to try even harder.`,
      },
      {
        heading: 'Things to try',
        body: `- Write down your rules. What do you believe you must or should do? Seeing them written out often shows how extreme they are.
- Ask: what does this standard cost me? Time, sleep, relationships, enjoyment?
- Run a "good enough" experiment. Choose a low-stakes task and deliberately do it to 80 percent: send the email after one check, leave a small imperfection in a tidy room. Notice what actually happens.
- Set limits on time rather than quality: "I will work on this for 45 minutes and then stop."
- When you finish something, name one thing that went well before looking for what could be better.
- Practise talking to yourself as a supportive coach rather than a harsh judge.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Doing things to a "good enough" standard can feel very uncomfortable at first, and anxiety may rise before it falls. That discomfort is the old rule being challenged, not a sign that something bad will happen. Most people find that others notice far less than they expected.

Change is often gradual. Each small experiment adds evidence that you are acceptable without being perfect.`,
      },
      {
        heading: 'When to look for more support',
        body: `If perfectionism is causing you significant stress, affecting your sleep or relationships, or linked to low mood, anxiety, obsessive checking or eating difficulties, talk to your GP or a therapist. CBT for perfectionism has good evidence.

If falling short has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  procrastination: {
    summary: 'Putting things off is rarely about laziness. It is usually a way of avoiding an uncomfortable feeling, which is why being kinder to yourself helps more than being harder.',
    sections: [
      {
        heading: 'What is happening',
        body: `Procrastination means delaying something you intended to do, even though you expect to be worse off for it. Most people do it sometimes, and for some it becomes a regular pattern that leads to stress, guilt and late nights.

The tasks we put off are usually ones that bring up uncomfortable feelings: boredom, confusion, fear of failure, fear of judgement, or simply feeling overwhelmed by where to start.`,
      },
      {
        heading: 'Why it happens',
        body: `Research suggests procrastination is mainly about managing feelings, not time. Avoiding the task brings instant relief from the uncomfortable feeling, and that relief rewards the habit. The cost, more stress later, is paid by your future self.

Being hard on yourself afterwards tends to make it worse, because it adds more bad feelings to the task. Studies have found that people who forgave themselves for procrastinating were less likely to do it again.`,
      },
      {
        heading: 'Things to try',
        body: `- Name the feeling. Ask: what am I avoiding feeling right now? Bored, anxious, unsure? Naming it often takes away some of its power.
- Make the first step tiny: "open the document", "write one sentence", "find the form". Aim to start, not to finish.
- Use a short timer. Commit to ten minutes, then allow yourself to stop. Often you will want to carry on.
- Plan when and where: "At 10am, at the kitchen table, I will write the opening paragraph." Specific plans make follow-through more likely.
- Reduce distractions for that block, such as putting your phone in another room.
- Forgive yourself for past delays. "I put it off. That's human. What's the next small step?"`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If you still cannot start, the task may be too vague or too big. Break it down further until the first step feels almost too easy. It can also help to work alongside someone, even online, or tell someone what you are going to do and when.

If you procrastinate on almost everything, it may be linked to low mood, anxiety, perfectionism or attention difficulties, and it is worth exploring those directly.`,
      },
      {
        heading: 'When to look for more support',
        body: `If procrastination is seriously affecting your work, study, finances or health, or you have long-standing difficulties with focus and organisation, talk to your GP. They can explore whether something like depression, anxiety or ADHD might be involved, and what support is available.

If the pressure of things you have put off has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'healthy-boundaries': {
    summary: 'A boundary is a clear statement of what you will and will not do. It protects your time, energy and wellbeing, and it can be kind as well as firm.',
    sections: [
      {
        heading: 'What a boundary is',
        body: `A boundary is a limit you set on what you will do, accept or take on. It is about your own actions, not about controlling someone else. "I can't take on extra shifts this month" is a boundary. "You need to stop asking me" is a demand.

Boundaries show up everywhere: how much you work, how you are spoken to, how much you lend, how available you are by phone, and what you share about yourself.

Signs your boundaries may need attention:
- You often say yes and then feel resentful
- You feel drained after time with certain people
- You find it hard to rest without guilt
- You regularly put others' needs before your basic needs`,
      },
      {
        heading: 'Why it feels so uncomfortable',
        body: `Setting a boundary can bring up fear of conflict, rejection or being seen as selfish, especially if you grew up in a setting where your needs came last or saying no was not safe. Guilt after setting a boundary is common, and it does not mean you did something wrong. Often it just means you are doing something unfamiliar.

Other people may also be used to the old arrangement. Some pushback is normal when something changes, even when the change is fair.`,
      },
      {
        heading: 'Things to try',
        body: `A simple structure, adapted from DBT's DEAR MAN skill:
1. Describe the situation in plain facts. "I've been asked to cover three weekends in a row."
2. Express how it affects you. "I'm finding it hard to rest."
3. Ask clearly for what you need, or say clearly what you will do. "I can do one weekend this month, not three."
4. Reinforce why it helps both of you. "That way I'll actually be useful when I'm here."

Other tips:
- Start with small, lower-stakes boundaries to build confidence.
- Keep it short. Long explanations invite debate.
- Buy time when you need it: "Let me check and get back to you."
- Repeat calmly if someone pushes. You do not need a new reason each time.
- Follow through. A boundary only works if your actions match your words.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Some people will respect your boundary straight away; others may test it, sulk or argue. Expect some pushback and stay calm and consistent. If someone repeatedly ignores your limits, that tells you something about the relationship, and you may need to decide how much time and energy to give it.

Remember you can be warm and firm at the same time: "I care about you, and I'm not able to do this."`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find boundaries almost impossible to set, or feel very anxious or guilty every time you try, a therapist can help you understand why and practise assertiveness safely.

If setting a boundary with someone could put you at risk, for example in a controlling or abusive relationship, do not confront them alone. Speak to a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'people-pleasing': {
    summary: 'People-pleasing keeps others happy at your own expense. Learning to pause, say small noes and tolerate others\' feelings lets you be kind without disappearing.',
    sections: [
      {
        heading: 'What is happening',
        body: `People-pleasing is a pattern of putting other people's wishes, comfort or approval ahead of your own needs, often automatically. It can look like agreeing to things you do not want to do, apologising a lot, avoiding disagreement, or feeling responsible for everyone's mood.

People who do this are often caring, reliable and easy to get on with. The cost is that they can end up exhausted, resentful, and unsure what they actually want.`,
      },
      {
        heading: 'Why we people please',
        body: `People-pleasing usually starts as a way to stay safe or accepted. If disagreement once led to criticism, rejection or conflict, keeping others happy made sense. Over time, it becomes a habit that runs even when the original danger has gone.

It is also reinforced in the moment: saying yes avoids the discomfort of someone's disappointment, so the relief makes the habit stronger.`,
      },
      {
        heading: 'Things to try',
        body: `- Pause before saying yes. "Let me check and get back to you" gives you time to notice what you actually want.
- Ask yourself: if there were no guilt involved, would I want to do this?
- Practise small noes in low-stakes situations, such as declining a second coffee, picking the restaurant, or saying you prefer a different time.
- Offer a smaller yes when that fits: "I can't do all of it, but I can do this part."
- Notice when you are taking responsibility for someone else's feelings. Their disappointment is allowed, and it is theirs to manage.
- Keep a short note of what you said no to and what happened. Most people find the feared consequences rarely arrive.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Saying no will probably feel uncomfortable for a while, and you may feel a strong urge to explain, apologise or change your mind. That discomfort fades with practice. Start with people who feel safest, and build from there.

You do not have to stop being helpful or kind. The aim is for your kindness to be a choice, not something you feel unable to stop.`,
      },
      {
        heading: 'When to look for more support',
        body: `If people-pleasing is linked to anxiety, low self-esteem or relationships where you feel controlled or afraid, a therapist can help. If saying no to someone could put you in danger, do not do it alone. Seek support from a domestic abuse service, or use Get help now.`,
      },
    ],
  },

  'trauma-informed-support': {
    summary: 'Trauma can leave the body and mind on high alert long after the danger has passed. Feeling safe in the present comes first; talking about what happened can come later, at your pace.',
    sections: [
      {
        heading: 'What is happening',
        body: `Trauma is the lasting effect of experiences that felt overwhelming or threatening, such as accidents, violence, abuse, sudden loss, medical emergencies, or long periods of fear or neglect. Not everyone who goes through these things is traumatised, and there is no single right reaction.

Afterwards, people may notice:
- Feeling on edge, jumpy or easily startled
- Unwanted memories, nightmares or flashbacks
- Avoiding reminders, places or conversations
- Feeling numb, cut off or far away
- Trouble sleeping or concentrating
- Strong guilt, shame or anger

These are understandable responses to something that overwhelmed your ability to cope at the time. They are not signs of weakness.`,
      },
      {
        heading: 'Why the body keeps reacting',
        body: `During threat, the brain's alarm system takes over and stores the experience in a way that is quick to trigger. Later, sounds, smells, places, dates or feelings can set the alarm off again, as if the danger were happening now. The body may react before you have any thought about it.

This is why "just don't think about it" does not work, and why feeling safe in your body often needs to come before talking about what happened.

Trauma-informed support means services and people that recognise this. It focuses on safety, choice, trust, collaboration and respect, and avoids pushing people to retell their story before they are ready.`,
      },
      {
        heading: 'Things to try',
        body: `These are ways to steady yourself in the present. They do not involve going over what happened.
- Ground through your senses: name five things you can see, four you can touch, three you can hear.
- Press your feet into the floor and notice the contact. Remind yourself where you are and what today's date is.
- Breathe out slowly, a little longer than you breathe in.
- Hold something comforting or with a strong texture or smell.
- Keep a list of people, places and activities that help you feel safer, and use them on hard days.
- Build routines. Predictable days can help an alarmed nervous system settle.
- Choose what you share and with whom. You do not owe anyone your story.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Grounding is a skill, and it may feel awkward or not help much at first. If a technique makes you feel worse, stop and try another. Some people find closing their eyes, focusing on breathing or lying still increases distress; keeping your eyes open and moving gently is often easier.

Recovery is not about forgetting. It is about the memories having less power over your present life, and that usually happens gradually.`,
      },
      {
        heading: 'When to look for more support',
        body: `If symptoms like these last more than a month, or are affecting your daily life, sleep or relationships, talk to your GP or a therapist. Trauma-focused CBT and EMDR are recommended treatments for post-traumatic stress, and they are designed to be paced so you stay within what you can manage.

If you are in danger now, or having thoughts of harming yourself, please use Get help now. If you are being harmed by someone, specialist services can help you plan for your safety.`,
      },
    ],
    extraReferences: [
      'National Institute for Health and Care Excellence (2018). Post-traumatic stress disorder (NG116).',
    ],
  },

  'life-transitions': {
    summary: 'Big changes unsettle us even when we chose them. Knowing that a transition has a messy middle, and anchoring what stays the same, makes it easier to get through.',
    sections: [
      {
        heading: 'What is happening',
        body: `Life transitions include moving home, starting or leaving a job or course, becoming a parent, a relationship starting or ending, retirement, illness, children leaving home, or moving country. Even welcome changes can bring stress, sadness, irritability and a sense of not quite knowing who you are any more.

One way to understand this is that every change ends something before it begins something new. You may be losing routines, roles, people and familiar places, even as you gain others.`,
      },
      {
        heading: 'Why it can feel so unsettling',
        body: `Between the old way and the new one, there is often a "neutral zone": a period when the old routines have gone and the new ones have not formed yet. It can feel confusing, flat or anxious, and it is easy to assume that something has gone wrong.

In reality, this in-between stage is a normal part of adjusting. It is also a time when people are often more open to rethinking what matters to them.

How hard a transition feels depends partly on how much you chose it, how much support you have, how many other things are changing at the same time, and your own past experience of change.`,
      },
      {
        heading: 'Things to try',
        body: `- Name what you are losing as well as what you are gaining. It is fine to grieve parts of the old life, even if you wanted the change.
- Anchor what stays the same: a morning routine, a weekly call with a friend, a regular walk, a favourite meal.
- Keep the next few weeks simple where you can. Avoid adding extra changes if they can wait.
- Break the change into small, concrete steps, and focus only on the next one.
- Find people who have been through something similar. They can tell you what helped and remind you it gets easier.
- Be patient with yourself. Most people need months, not weeks, to feel settled after a big change.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Feeling unsettled for a while is normal, and it often comes in waves. You might feel fine for weeks, then suddenly miss the old life. That does not mean the change was wrong.

If you are not ready for a change that is coming anyway, it can help to focus on what you can influence, such as how you prepare, who you ask for help and how you look after yourself, rather than the change itself.`,
      },
      {
        heading: 'When to look for more support',
        body: `If a transition has left you feeling low, anxious or stuck for more than a few weeks, or you are finding it hard to function, talk to your GP or a therapist. Changes such as becoming a parent, retirement or a serious diagnosis are recognised times of higher risk for low mood, and support is available.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'breakup-or-divorce': {
    summary: 'The end of a relationship can mean many losses at once: a person, a routine, a future you imagined, and sometimes part of who you were. Grief, relief and anger can all be part of it.',
    sections: [
      {
        heading: 'What is happening',
        body: `A breakup or divorce is rarely a single loss. You may be losing a partner, a shared home, daily routines, friends or family connected to them, financial security, and plans for the future. If you have children, you may also be adjusting to new arrangements and their reactions.

It is common to feel sadness, anger, anxiety, loneliness, guilt, shame or relief, sometimes all in the same day. Sleep, appetite and concentration often suffer for a while.`,
      },
      {
        heading: 'Why it hurts so much',
        body: `Close relationships become part of how our brains manage stress and feel safe. When that bond is broken, the body can react much as it does to other kinds of grief: with longing, restlessness and preoccupation with the other person.

Many people also find their sense of identity shaken. Research has found that people who felt their sense of self was closely tied to the relationship often feel more lost afterwards, and that rebuilding a clear sense of who they are helps recovery.

Even when ending the relationship was the right decision, or brings relief, grief can still be part of it.`,
      },
      {
        heading: 'Things to try',
        body: `- Let yourself grieve. Crying, feeling angry or missing the person are part of adjusting, not signs of weakness.
- Limit checking their social media or messages for now. It tends to keep the wound open.
- Look after the basics: regular meals, some movement, and as much sleep as you can.
- Reconnect with people and activities that were yours before or outside the relationship.
- Try one new small thing that is just for you, such as a class, a new route for a walk or a change to your space.
- Write down what you have learned and what you want in the future, when you feel ready. There is no rush.
- If you have children, keep their routines steady, reassure them it is not their fault, and avoid involving them in adult conflict.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Recovery after a breakup is not a straight line. Good days can be followed by hard ones, often set off by anniversaries, songs, places or news about the other person. Most people find the intensity eases gradually over months.

If you keep going over what went wrong, try setting aside a limited time to think about it, and then turning your attention back to the present.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP, a counsellor or a relationship support service if low mood or anxiety lasts for weeks, if you are struggling to function, or if you are drinking more to cope. Legal and mediation services can help with practical arrangements, and many offer a free first conversation.

If the relationship involved abuse or control, or you are afraid of your former partner, contact a domestic abuse service. If you feel unsafe or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'financial-stress': {
    summary: 'Money worries can take up a huge amount of mental space. Looking at the facts in small, planned steps, and getting free advice early, usually makes them feel more manageable.',
    sections: [
      {
        heading: 'What is happening',
        body: `Financial stress is the worry and pressure that come from not having enough money, debt, unpredictable income or fear about the future. It is very common and it can affect sleep, concentration, relationships and physical health.

It often shows up as avoiding opening letters or checking your bank account, lying awake doing sums, arguments at home, or a constant background sense of dread.`,
      },
      {
        heading: 'Why it drains so much',
        body: `Research suggests that money worries take up mental "bandwidth", leaving less attention for everything else. That is not a personal failing; it is what happens to anyone under that kind of pressure.

Avoidance is a natural response, because looking at the problem brings anxiety. But unopened letters and unchecked balances tend to make the worry bigger and vaguer, and problems can grow while they are hidden. Many people also carry shame about money, which makes it harder to ask for help.`,
      },
      {
        heading: 'Things to try',
        body: `- Set a short, specific time to look at your finances, such as 20 minutes on Saturday morning with a cup of tea. Stop when the time is up.
- Write down the facts: what comes in, what goes out, and what you owe. Facts are usually less frightening than the vague version in your head.
- Separate the facts from the catastrophe. "I owe £600 on my card" is a fact; "I'll lose everything" is a fear.
- Prioritise essential bills, such as housing, energy and council tax, over other debts.
- Contact a free, non-profit debt advice service early. In the UK, for example, Citizens Advice, StepChange and National Debtline offer free, confidential help. Avoid companies that charge for debt advice.
- Check whether you are entitled to any benefits, grants or discounts you are not claiming.
- Choose one small, concrete step for this week, such as opening one letter or making one phone call.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Sorting money problems often takes time, and some situations will not be fixed quickly. Advice services deal with these situations every day and can often negotiate with creditors on your behalf. Taking the first step usually brings some relief, even before the problem is solved.

Look after your wellbeing alongside the practical steps. Sleep, connection and some time away from the worry help you think more clearly.`,
      },
      {
        heading: 'When to look for more support',
        body: `If money worries are affecting your mood, sleep or relationships, talk to your GP as well as a debt adviser. If you are being pressured by lenders or are worried about losing your home, get advice as soon as possible.

If financial stress has left you feeling hopeless, or you are having thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Richardson, T., Elliott, P. and Roberts, R. (2013). The relationship between personal unsecured debt and mental and physical health: a systematic review and meta-analysis. Clinical Psychology Review, 33(8), 1148 to 1162.',
    ],
  },

  'habits-that-stick': {
    summary: 'Habits form through repetition in a stable context, not through willpower. Attaching a small action to something you already do makes it far more likely to last.',
    sections: [
      {
        heading: 'What is happening',
        body: `A habit is an action that happens almost automatically in response to a cue, such as brushing your teeth after breakfast. Once something is a habit, it takes much less effort and motivation to keep doing it.

You may have heard that a habit takes 21 days to form. Research suggests it varies widely: in one well-known study, it took from about 18 to over 250 days, with an average of around two months. Simple actions become automatic faster than complex ones.`,
      },
      {
        heading: 'Why habits are hard to start',
        body: `New behaviours rely on motivation and memory at first, and both are unreliable, especially when you are tired, stressed or low. That is why plans like "I'll exercise more" often fade after a few days.

What builds a habit is repeating the same action in the same situation until the situation itself starts to prompt it. Missing a day now and then does not undo this, but long gaps can.`,
      },
      {
        heading: 'Things to try',
        body: `- Start small. Choose a version so easy you could do it on a bad day: one push-up, one line in a journal, one minute of breathing.
- Attach it to something you already do every day. "After I put the kettle on, I will do two minutes of stretching."
- Make an if-then plan for obstacles: "If it's raining, I'll walk around the house instead."
- Keep the time and place consistent where you can.
- Make it easy and visible. Put your trainers by the door or your journal on your pillow.
- Track it simply, such as a tick on a calendar. Seeing a run of ticks is motivating.
- Once it feels automatic, you can gradually make it bigger.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `New habits feel fragile at first, and missing a day can trigger an "I've failed" feeling. Missing once is not failure. Get back to it the next day, and avoid missing twice in a row if you can.

If you keep missing, the habit is probably too big or the cue is not reliable. Make it smaller, or attach it to a different part of your day.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it very hard to start or keep any routine, it can be linked to low mood, anxiety, ADHD or exhaustion, and it is worth talking to your GP. If you are trying to stop a habit that is harmful, such as drinking or gambling, specialist services can help, and the guide on riding out urges may also be useful.

If you are struggling to look after yourself or feel unsafe, please use Get help now.`,
      },
    ],
  },

  'urges-and-cravings': {
    summary: 'Urges rise, peak and fall like waves. Learning to ride one out, rather than fighting it or giving in, weakens its pull over time.',
    sections: [
      {
        heading: 'What is happening',
        body: `An urge or craving is a strong pull to do something, often something that brings quick relief, such as drinking, smoking, using drugs, gambling, bingeing, checking your phone, or self-harming. Urges can be triggered by feelings, places, people, times of day or physical sensations.

Urges are temporary. Even strong ones usually peak and begin to ease within about 20 to 30 minutes if you do not act on them.`,
      },
      {
        heading: 'Why urges feel so powerful',
        body: `When an action has brought relief or pleasure in the past, the brain learns to expect it. Cues then trigger a strong sense of wanting, along with thoughts like "just this once" or "I can't cope without it".

Each time you act on an urge, the link gets stronger. Each time you ride one out, the link weakens a little. Fighting an urge head-on can make it feel bigger, while noticing it with curiosity tends to help it pass.`,
      },
      {
        heading: 'Things to try',
        body: `Urge surfing, a technique from mindfulness-based relapse prevention:
1. Notice the urge and name it: "I'm having an urge to drink."
2. Notice where you feel it in your body, such as tension, restlessness or a pull in your chest or stomach.
3. Breathe slowly and imagine the urge as a wave. Watch it rise, peak and start to fall, without acting on it.
4. Notice how it changes from moment to moment.

Other ways to buy time:
- Delay: tell yourself you will wait 15 minutes before deciding.
- Change your surroundings: go for a walk, step outside, or move to another room.
- Distract: call someone, do something with your hands, or play a game.
- Remind yourself why you want to change, using a note on your phone.
- Plan ahead for high-risk times and places.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Some urges will win, especially early on. A slip is not a failure or a reason to give up; it is information about what triggered it and what you might try differently. Be patient with yourself. Harsh self-criticism after a slip tends to make the next one more likely.

Urges usually become less frequent and less intense the longer you go without acting on them.`,
      },
      {
        heading: 'When to look for more support',
        body: `If urges are hard to resist, or the behaviour is harming your health, relationships, money or work, talk to your GP or a specialist service for alcohol, drugs, gambling or eating difficulties. Stopping some substances suddenly, especially alcohol or certain medicines, can be dangerous, so get medical advice first.

If the urge is to harm yourself, or you feel unable to keep yourself safe, please use Get help now.`,
      },
    ],
  },

  'conflict-without-damage': {
    summary: 'Disagreements are part of every close relationship. How you start, pause and repair matters more than whether you argue at all.',
    sections: [
      {
        heading: 'What is happening',
        body: `All couples, families and friends disagree. Conflict in itself is not a sign that a relationship is failing. What tends to cause damage is the way arguments unfold: harsh openings, criticism of the person rather than the problem, contempt, defensiveness, and shutting down.

Arguments often follow familiar loops. One person pushes for a conversation, the other withdraws, which makes the first push harder, and so on.`,
      },
      {
        heading: 'Why arguments escalate',
        body: `When an argument heats up, the body's stress response can take over. Heart rate rises, and it becomes much harder to listen, think flexibly or remember that you care about the other person. Relationship researchers call this "flooding".

Underneath many arguments are softer feelings and needs, such as feeling unimportant, unappreciated, worried or alone. When those come out as blame, the other person tends to defend themselves rather than respond to the need.`,
      },
      {
        heading: 'Things to try',
        body: `- Start softly. Describe the situation and how you feel, then what you need: "I felt left out when plans were made without me. Could we decide things together?"
- Complain about the issue, not the person. "The dishes were left again" rather than "You're so lazy".
- Notice when you are flooded, and take a break of at least 20 minutes. Say when you will come back to it, and do something calming in between rather than rehearsing your case.
- Try to understand before trying to be understood. Summarise what you heard: "So you're saying you felt rushed?"
- Make and accept repair attempts: a joke, a touch, "I'm sorry, that came out wrong", or "Can we start again?"
- Look for something to agree on, even a small part.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Many arguments are about long-running differences that will never be fully solved, such as tidiness, money or how much time to spend with family. With these, the aim is to understand each other's position and find workable compromises, rather than to win.

If the same argument keeps coming back, it can help to talk about it at a calm time, not in the middle of it.`,
      },
      {
        heading: 'When to look for more support',
        body: `Couples counselling or family therapy can help when arguments feel stuck, frequent or very painful. Many services offer sessions online.

Conflict is different from abuse. If you feel afraid of the other person, are being threatened, controlled or hurt, or have to change your behaviour to avoid their anger, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'feeling-disconnected': {
    summary: 'Feeling distant from someone you love is common, especially during busy or stressful times. Small, everyday moments of turning towards each other often rebuild closeness.',
    sections: [
      {
        heading: 'What is happening',
        body: `Even in close relationships, people can drift into feeling like flatmates, colleagues or strangers. Conversations become about logistics, time together is spent on screens, and it gets harder to know what the other person is feeling.

This often happens gradually, during demanding periods such as new jobs, young children, caring responsibilities, illness or stress. It does not necessarily mean the relationship is in trouble, but it is worth noticing.`,
      },
      {
        heading: 'Why it happens',
        body: `Relationship research suggests that closeness is built in small moments, which researchers call bids for connection: a comment, a question, a look, a joke. When bids are noticed and responded to, connection grows. When they are often missed or brushed aside, people stop making them.

Stress and tiredness make it easier to miss bids, and hurt or resentment can make it harder to respond warmly even when you notice them.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice bids. When the other person shares something, even small, try to turn towards it: look up, respond, ask a question.
- Name it gently, without blame: "I've been missing you lately. I think we've both been so busy." This invites them in rather than putting them on the defensive.
- Create small rituals: a cup of tea together after work, a walk at the weekend, ten minutes of phone-free conversation before bed.
- Ask open questions about their inner world, such as "What's been on your mind this week?" or "What are you looking forward to?"
- Share something of your own, too, such as a worry or a hope.
- Show appreciation out loud for small things.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Connection can take time to come back, especially if there has been hurt or a long period of distance. One person reaching out may feel unbalanced at first. Keep it light and consistent rather than expecting a big conversation to fix everything.

If the distance is linked to a specific hurt, it may need to be talked about directly, at a calm time.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel persistently disconnected, are having the same painful conversations repeatedly, or one of you is considering ending the relationship, couples counselling can help. If the distance comes with low mood or withdrawal from life more generally, it is worth talking to your GP.

If you feel unsafe in your relationship, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'family-tension': {
    summary: 'Family can bring out old roles and old hurts in minutes. Deciding your limits ahead of time, and knowing you can love people and still step back, makes it more manageable.',
    sections: [
      {
        heading: 'What is happening',
        body: `Family relationships can be some of the most rewarding and the most difficult. Tension may come from long-standing disagreements, different values, old resentments, caring responsibilities, money, or simply spending a lot of time together, for example during holidays.

Many people notice they feel younger, smaller or more reactive around family, slipping back into roles such as the peacemaker, the responsible one, or the one who gets criticised.`,
      },
      {
        heading: 'Why old patterns return',
        body: `Patterns in families are learned over many years and are reinforced by everyone involved. When you are back in the same setting, the same cues trigger the same reactions, often before you have time to think.

It is also hard to change a pattern on your own, because other family members may push, often without meaning to, for things to stay as they were.`,
      },
      {
        heading: 'Things to try',
        body: `- Decide your limits before you go. How long will you stay? Which topics will you not discuss? What will you do if a familiar argument starts?
- Prepare a few calm phrases: "I'd rather not talk about that today" or "Let's agree to disagree."
- Plan breaks: a walk, a trip to the shop, or time with a supportive person.
- Notice when you are slipping into an old role, and choose one small thing to do differently.
- Lower your expectations of others. It may help to accept that some people are unlikely to change, and focus on what you can control.
- Have something to look forward to afterwards, and someone to debrief with.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `You can love your family and still step back from situations that harm you. That might mean shorter visits, meeting in neutral places, or less contact for a while. Choosing distance is not the same as not caring.

If you are caring for a family member, it is also important to get support for yourself and to accept help where you can.`,
      },
      {
        heading: 'When to look for more support',
        body: `If family tension is affecting your mood, sleep or other relationships, talking to a therapist can help you understand the patterns and decide what you want. Family therapy can help when several people are willing to take part.

If a family member is abusive, controlling or makes you feel unsafe, please contact a domestic abuse service or use Get help now. This applies whatever your age and whoever the person is.`,
      },
    ],
  },

  'attachment-relationships': {
    summary: 'The way we learned to seek comfort as children often shapes how we act in close relationships now. Understanding your pattern can help you respond rather than react.',
    sections: [
      {
        heading: 'What is happening',
        body: `Attachment theory describes how, from early on, we learn what to expect from the people we depend on. If caregivers were mostly available and responsive, we tend to learn that others can be trusted and that our needs are acceptable. If care was unpredictable, distant or frightening, we may learn other ways of staying safe.

These early lessons can show up in adult relationships, especially romantic ones. Researchers often describe broad patterns:
- Secure: generally comfortable with closeness and with independence.
- Anxious: wanting closeness but worrying about being let down or left, and needing a lot of reassurance.
- Avoidant: valuing independence and feeling uneasy when others get too close or need a lot.
- Disorganised (sometimes called fearful-avoidant): wanting closeness but also fearing it, often linked to frightening early experiences.`,
      },
      {
        heading: 'Why patterns show up in adult life',
        body: `Attachment patterns are strategies that once helped you cope. Anxiously attached people may have learned that staying alert to signs of rejection kept them close to others. Avoidantly attached people may have learned that relying on themselves was safer than asking for help.

Under stress, these strategies switch on automatically. Two people with different patterns can easily set each other off: one seeks closeness, the other pulls back, which makes the first seek closeness more urgently.

Most people do not fit neatly into one category, and patterns can differ between relationships.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice your pattern in real time. What happens in your body and mind when someone does not reply, needs space, or gets very close?
- Pause before acting on the urge, whether it is to send another message or to withdraw.
- Name the need underneath: "I'm feeling insecure and want reassurance" or "I'm feeling crowded and need a little space."
- Ask for what you need clearly and kindly, rather than through hints or protest.
- Notice the other person's pattern with curiosity, not blame. Their behaviour may come from their own history.
- Spend time with people who are consistent and reliable. Steady relationships can help you learn new expectations.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Attachment patterns are not a life sentence. Research shows that people can move towards greater security over time, through supportive relationships, therapy and self-awareness. It is usually a gradual process, and old patterns may return under stress.

Be careful not to use attachment labels to judge yourself or others. They are a way of understanding, not a diagnosis.`,
      },
      {
        heading: 'When to look for more support',
        body: `If relationship patterns are causing you a lot of distress, or you keep finding yourself in relationships that hurt you, a therapist can help. Approaches such as emotionally focused therapy, schema therapy and psychodynamic therapy often work with attachment directly.

If a relationship makes you feel afraid, controlled or unsafe, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'trust-after-being-let-down': {
    summary: 'Being hurt by someone can make it hard to trust anyone. Trust can rebuild, slowly, by testing it in small steps and watching what actually happens.',
    sections: [
      {
        heading: 'What is happening',
        body: `Trust means being willing to rely on someone, accepting that they could let you down. After betrayal, broken promises, rejection or abuse, it is natural to protect yourself by trusting less. You might find yourself expecting the worst, checking, keeping people at a distance, or finding it hard to believe kind words.

This can apply to the person who hurt you, but it often spreads to others too.`,
      },
      {
        heading: 'Why distrust spreads',
        body: `After being hurt, your mind tries to prevent it happening again. It may generalise from one person to many ("people can't be trusted") because, from a safety point of view, being too careful seems less risky than being hurt again.

Over time, though, this can lead to loneliness and missed chances for supportive relationships, and it can make it hard to notice when people do behave in trustworthy ways.`,
      },
      {
        heading: 'Things to try',
        body: `- Think of trust as something built in small steps, not an all-or-nothing feeling.
- Start with low-risk tests: share something small, ask for a minor favour, or make a simple plan. Notice what the other person does.
- Look at actions over time, not single moments or promises. Are they consistent? Do they follow through?
- Notice when your mind jumps from one hurt to "everyone". Ask: what is the evidence about this particular person?
- Talk openly with people you are building trust with about what helps you feel safe.
- If you are rebuilding trust with the person who hurt you, it usually needs them to take responsibility, be transparent, and show change over time.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Trust rebuilds slowly, and it is normal to feel wary even when someone is doing everything right. Staying open does not mean ignoring evidence. If someone repeatedly lets you down, it is reasonable to trust them less.

You can choose how much to trust different people, in different areas. Someone may be reliable for practical help but not for emotional support, for example.`,
      },
      {
        heading: 'When to look for more support',
        body: `If difficulty trusting others is affecting your relationships, work or wellbeing, or is linked to trauma or abuse, a therapist can help. Trauma-focused therapies and relationship therapy can both be useful.

If someone in your life is currently harming or controlling you, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'needs-in-relationships': {
    summary: 'People cannot meet needs they do not know about. Saying clearly what you need, without blame, gives a relationship the best chance of meeting it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Everyone has needs in close relationships, such as time together, affection, reassurance, help, space, respect or fun. Problems often arise not because needs are unreasonable, but because they are not said clearly. Instead, they come out as hints, sulking, criticism or hoping the other person will just know.

This can show up as:
- Feeling resentful when someone "should have known"
- Complaining about what they do rather than asking for what you want
- Saying "it's fine" when it is not
- Feeling guilty or needy for wanting anything at all`,
      },
      {
        heading: 'Why it is hard',
        body: `Many people were taught, directly or indirectly, that their needs were too much, unimportant or a burden. Others fear that asking will lead to rejection, conflict or disappointment. Hinting feels safer, because if the other person does not respond, you have not been fully turned down.

The difficulty is that hints are easy to miss, and complaints tend to make people defensive. Clear requests are more likely to be met.`,
      },
      {
        heading: 'Things to try',
        body: `A simple structure, adapted from nonviolent communication:
1. Observation: describe what happened without judging. "This week we've had dinner apart every night."
2. Feeling: say how you feel. "I've been feeling a bit lonely."
3. Need: name what matters to you. "I need some time to connect with you."
4. Request: ask for something specific and doable. "Could we eat together on Thursday and Sunday?"

Other tips:
- Start with "I", not "you".
- Ask for what you want, not what you do not want.
- Make one request at a time.
- Choose a calm moment, not the middle of an argument.
- Be open to their response, and to a different solution that meets the same need.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Clear requests are not guarantees. The other person may have different needs or limits, and some negotiation is normal. If you ask clearly and repeatedly and your needs are consistently ignored or mocked, that is important information about the relationship.

Over the longer term, it helps to know your own needs well. Try noticing, at the end of each day, when you felt most and least connected, and what made the difference.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it very hard to know or express your needs, or conversations about needs often turn into conflict, individual or couples therapy can help.

If expressing a need leads to threats, punishment or fear, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'healthy-vs-unhealthy-relationships': {
    summary: 'All relationships have ups and downs. Some patterns, though, signal that a relationship is harming you. Knowing the difference can help you decide what to do.',
    sections: [
      {
        heading: 'What is happening',
        body: `A healthy relationship, whether with a partner, friend or family member, usually involves respect, trust, honesty, support, and the freedom to be yourself. Both people can disagree safely, have time apart, and say no.

Unhealthy patterns can creep in gradually and be hard to see from the inside. Warning signs include:
- Feeling afraid of the other person's reactions
- Being criticised, mocked or put down regularly
- Being checked on, tracked or told who you can see
- Having money, your phone or your time controlled
- Being pressured into sexual activity
- Being blamed for their behaviour, or told you are imagining things
- Being threatened, pushed, hit or hurt in any way`,
      },
      {
        heading: 'Why it can be hard to see',
        body: `Unhealthy relationships rarely start that way. Early on, the other person may be very attentive and loving. Control often builds slowly and may be presented as care or jealousy ("I just worry about you").

Over time, people may lose confidence, become isolated from friends and family, and start to doubt their own judgement. This pattern, sometimes called coercive control, can be just as harmful as physical violence. It is never the fault of the person being controlled.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice how you feel around the person. Do you feel relaxed and yourself, or on edge and careful?
- Ask yourself whether you could say no, disagree, or spend time with others without fear of consequences.
- Talk to someone you trust outside the relationship about what is happening. Others may see patterns you cannot.
- Keep in touch with friends and family, even briefly, if you can do so safely.
- If you are worried, contact a domestic abuse helpline for confidential advice. You do not need to be sure it is abuse to call, and you do not have to leave to get support.
- If you are thinking of leaving, plan with a specialist service first. Leaving can be a time of increased risk, and they can help you do it safely.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Deciding what to do about a relationship that is harming you can take time, and it is common to have mixed feelings, especially if you love the person, share children, or depend on them financially. Specialist services understand this and will not pressure you.

If the relationship is unhealthy but not abusive, such as one where you both fall into hurtful habits, couples counselling may help, as long as both people feel safe.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel afraid of someone you are close to, are being controlled, threatened or hurt, or are worried about a friend or family member, please contact a domestic abuse service. If you are in immediate danger, call emergency services. Use Get help now to find urgent support.

Couples counselling is generally not recommended where there is abuse, because it can increase risk.`,
      },
    ],
  },

  'friendship-drift': {
    summary: 'Friendships change as lives change. Some drift and can be revived; others end. Both can hurt, and both are a normal part of adult life.',
    sections: [
      {
        heading: 'What is happening',
        body: `Friendships often drift during big life changes, such as moving, starting a new job, having children, starting or ending a relationship, or illness. Messages become less frequent, plans fall through, and one day you realise you have not spoken for months.

Sometimes friendships end more suddenly, through a falling out or one person pulling away. The loss of a friendship can be painful and confusing, and it is often less openly talked about than other losses.`,
      },
      {
        heading: 'Why it happens',
        body: `Friendships rely on time, shared experiences and regular contact. Research suggests that building a close friendship takes many hours spent together, and when circumstances change, that time can be hard to find.

People also change. Values, interests and priorities shift, and a friendship that fitted one stage of life may not fit another. Drift is usually nobody's fault, though it can feel personal.`,
      },
      {
        heading: 'Things to try',
        body: `If you want to revive a friendship:
- Send a short, low-pressure message: "I've been thinking about you. How are things?"
- Suggest something specific and easy, such as a short call or a walk.
- Accept that it might take a few attempts, and that the friendship may look different now.

If a friendship has ended:
- Let yourself feel the loss. It is valid to grieve a friend.
- Write down what you valued about the friendship and what you learned.
- Avoid blaming yourself entirely. Most endings involve both people and changing circumstances.

For new connections:
- Put yourself in places where you will see the same people regularly, such as a class, team, volunteering or community group.
- Say yes to small invitations and follow up.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Not every friendship can or should be revived, and not every message will get a warm reply. That says more about the other person's circumstances than your worth.

Over the longer term, it helps to have a few different sources of connection, so the loss of one does not leave you isolated.`,
      },
      {
        heading: 'When to look for more support',
        body: `If losing a friendship has left you feeling very low, lonely or anxious about reaching out to anyone, talking to a therapist or your GP can help. The guide on loneliness may also be useful.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },
};
