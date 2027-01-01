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
  /** Optional subtopic to group the rewritten guide under. */
  subtopic?: string;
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
    summary: 'Low mood makes you do less, and doing less makes mood lower. Small, planned actions are one of the best-tested ways to start feeling better.',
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

  'understanding-trauma-responses': {
    summary: 'Fight, flight, freeze and fawn are the body\'s automatic ways of surviving danger. After trauma they can keep firing, and understanding them can ease a lot of shame.',
    sections: [
      {
        heading: 'What is happening',
        body: `When we face danger, the body reacts automatically, often before we have time to think. These survival responses are usually described as:
- Fight: pushing back, feeling angry or defensive.
- Flight: wanting to escape, feeling restless or panicky.
- Freeze: going still, numb, blank or unable to move or speak.
- Fawn: trying to please or calm the threat, going along with things to stay safe.

None of these is a choice, and none is better or worse than another. They are the body doing its best to protect you in that moment.`,
      },
      {
        heading: 'Why they keep firing',
        body: `After a traumatic experience, the brain's alarm system can stay set to high alert. Reminders of the event, even small or unconscious ones, can trigger the same responses long after the danger is over.

Many people feel guilty or ashamed about how they reacted at the time, for example freezing instead of fighting back. Knowing that these responses are automatic, and that freezing or fawning are common and often protective, can help to lift some of that self-blame.

Afterwards, these responses can show up as irritability, jumpiness, avoiding situations, feeling shut down or cut off, or finding it very hard to say no.`,
      },
      {
        heading: 'Things to try',
        body: `- Learn your own signs. Notice which response you tend to have, and what it feels like in your body: heat and tension, a racing heart, heaviness, blankness, or an urge to keep everyone happy.
- When you notice a response starting, name it: "This is my freeze response. I'm safe right now."
- Orient to the present: look around the room, name what you see, and notice today's date and where you are.
- Use your body to settle: press your feet into the floor, breathe out slowly, or hold something with a strong texture.
- For a freeze response, gentle movement can help, such as wiggling your fingers and toes or slowly turning your head.
- For a fawn response, practise a pause before agreeing: "Let me think about it."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `These responses are deeply wired, so they will not disappear with willpower. Over time, with practice and safe experiences, they usually become less frequent and less intense. Be patient with yourself, and stop any technique that makes you feel worse.

It can help to share what you are learning with someone you trust, so they can support you when a response is triggered.`,
      },
      {
        heading: 'When to look for more support',
        body: `If trauma responses are affecting your daily life, sleep, work or relationships, or lasting longer than a month after an event, talk to your GP or a trauma-informed therapist. Trauma-focused CBT and EMDR are recommended treatments.

If you are in danger now, or having thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'triggers-and-flashbacks': {
    summary: 'A trigger can make the past feel like it is happening now. Grounding yourself in the present, and planning for known triggers, helps bring you back.',
    sections: [
      {
        heading: 'What is happening',
        body: `A trigger is something that reminds your brain of a past threat and sets off a strong reaction. It might be a sound, smell, place, time of year, tone of voice, physical sensation or feeling. Sometimes you know what it is; sometimes it is not obvious.

A flashback is when a memory comes back so vividly that it feels as if it is happening again. It might be images, sounds, body sensations or emotions, without a clear picture. Some people have emotional flashbacks, where they are suddenly flooded with old feelings, such as terror or shame, without a memory attached.`,
      },
      {
        heading: 'Why it happens',
        body: `During overwhelming events, the brain stores memories differently. They can be stored as fragments of sensation and emotion, without a clear sense of time and place. Later, when something similar is detected, the alarm system reacts as if the danger is present.

This is not a sign that you are going mad or weak. It is a well-understood effect of trauma, and it can improve.`,
      },
      {
        heading: 'Things to try',
        body: `During a flashback:
- Remind yourself: "This is a memory. It is not happening now. I am safe."
- Name the date, where you are, and what you can see around you.
- Use your senses: hold something cold or textured, smell something strong and pleasant, or describe the room out loud.
- Plant your feet, feel the chair under you, and breathe out slowly.
- Keep your eyes open and move gently if that helps you stay present.

Afterwards:
- Rest, and do something comforting and ordinary.
- Note what may have triggered it, if you can, without blaming yourself.

Planning ahead:
- Keep a small grounding kit with you, such as a smooth stone, a scent or a photo.
- Plan for known triggers, like anniversaries, and who you could contact.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Flashbacks can be very frightening, and grounding may not stop them immediately. Even if it does not, it can shorten them or make them feel a little less intense. It often helps to practise grounding when you are calm, so it comes more naturally when you need it.

Avoiding every trigger can shrink your life over time. A therapist can help you gradually reduce their power, at a pace that feels safe.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you have frequent flashbacks, nightmares or strong reactions to reminders, please talk to your GP or a trauma-informed therapist. These are common features of post-traumatic stress, which is very treatable.

If a flashback leaves you feeling unsafe, or you have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'healing-after-trauma': {
    summary: 'Healing from trauma is possible, and it does not mean forgetting. It usually happens in stages, starting with safety, at a pace that is right for you.',
    sections: [
      {
        heading: 'What is happening',
        body: `After trauma, many people feel their world has changed. They may feel less safe, trust people less, see themselves differently, or feel that part of their life was taken from them. Recovery is not about going back to exactly how things were, but about finding a way to live well with what happened.

Healing often happens in three broad stages, though not always in a straight line:
1. Safety and stability: managing symptoms, feeling safer day to day.
2. Processing: making sense of what happened, often with professional support.
3. Reconnection: rebuilding relationships, meaning and a sense of who you are.`,
      },
      {
        heading: 'Why it takes time',
        body: `Trauma affects the body, the mind and relationships, so recovery involves all three. The nervous system needs repeated experiences of safety to calm down, and that cannot be rushed.

Talking about what happened before you feel stable can sometimes make things feel worse. This is why good trauma support puts safety first and lets you control the pace.

Many people also experience growth after trauma, such as a clearer sense of what matters, deeper relationships or greater compassion. This does not make what happened acceptable, and it is not something you have to find.`,
      },
      {
        heading: 'Things to try',
        body: `- Build safety and routine: regular sleep, meals and daily structure help your body feel more settled.
- Learn a few grounding skills and practise them when you are calm.
- Identify people, places and activities that help you feel safe and calm, and include them in your week.
- Notice small signs of progress, such as sleeping a little better or doing something you had been avoiding.
- Choose carefully who you share your story with, and how much. You are in charge of that.
- Be kind to your body: gentle movement, rest and things that feel soothing.
- When you are ready, look for a trauma-informed therapist.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Healing is rarely steady. Stressful times, anniversaries or new events can bring symptoms back for a while, and that does not mean you have lost your progress. Each time you get through a difficult period, you are building evidence that you can cope.

If self-help is not enough, that is not a failure. Trauma often needs specialist support.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP or a trauma-informed therapist if symptoms are affecting your life, or if you feel stuck. Trauma-focused CBT and EMDR have strong evidence, and many services offer support specifically for people who have experienced abuse, assault or violence.

If you are in danger now, or having thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'window-of-tolerance': {
    summary: 'Everyone has a zone where they can feel emotions and still think clearly. Knowing your zone, and how to get back to it, is a powerful everyday skill.',
    sections: [
      {
        heading: 'What is happening',
        body: `The window of tolerance describes the zone in which you can experience stress and emotion while still thinking, connecting and functioning. Inside the window, you may feel upset or anxious, but you can cope.

Outside the window, things change:
- Above it (hyperarousal): feeling panicky, angry, overwhelmed, restless or on high alert. Thoughts race and it is hard to calm down.
- Below it (hypoarousal): feeling numb, flat, shut down, disconnected or exhausted. It is hard to think or move.`,
      },
      {
        heading: 'Why it changes',
        body: `Your window can be wider or narrower depending on what is going on in your life. Stress, lack of sleep, illness, hunger and pain can narrow it. So can trauma, which can leave the nervous system more easily pushed out of the window.

A narrow window is not a personal flaw. It means your body has learned to be on alert, and it can be widened gradually.`,
      },
      {
        heading: 'Things to try',
        body: `First, notice where you are: in the window, above it, or below it.

If you are above the window (too activated):
- Breathe out slowly, longer than you breathe in.
- Splash cool water on your face or hold something cool.
- Press your feet into the floor and notice the contact.
- Slow your movements and lower your voice.

If you are below the window (shut down):
- Move gently: stand up, stretch, walk.
- Use stronger sensory input, such as a strong taste, a cold drink or music.
- Name what you can see and hear, out loud.
- Reach out to someone.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Coming back into the window can take time, and some days it will be harder than others. Over time, your window can widen through regular sleep, movement, supportive relationships, practising grounding skills, and therapy if needed.

Try to notice early signs that you are moving towards the edge, so you can act before you are far outside it.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are often outside your window, or it feels very narrow, a therapist can help, particularly one who uses trauma-informed or body-based approaches.

If you feel unsafe or unable to cope, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Ogden, P., Minton, K. and Pain, C. (2006). Trauma and the Body: A Sensorimotor Approach to Psychotherapy. W. W. Norton.',
    ],
  },

  'grief-has-no-timeline': {
    summary: 'There is no deadline for grief. It often softens with time, but it can return in waves for years, and that is a normal part of loving someone.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people feel pressure, from others or from themselves, to be "over" a loss by a certain point. In reality, grief does not follow a schedule. The first year can be very hard, but some people find the second year harder, as the support around them fades and the reality sinks in.

Grief often changes shape rather than ending. The pain may become less constant and sharp, but still come back strongly at times.`,
      },
      {
        heading: 'Why it does not run to a schedule',
        body: `Grief is shaped by the relationship you had, how the loss happened, what else is going on in your life, your culture and beliefs, and the support you have. A sudden or traumatic loss, or a complicated relationship, can make grief harder to process.

Grief can show up as sadness, but also as tiredness, irritability, difficulty concentrating, physical aches, or feeling flat. Reminders, such as a song, a smell or a date, can bring it back unexpectedly.`,
      },
      {
        heading: 'Things to try',
        body: `- Let go of the idea that you should be further on. Your timeline is yours.
- Notice what your grief needs today. Some days it may need tears; others, distraction or company.
- Keep a way of staying connected that feels right, such as talking about the person, looking at photos, or doing things they enjoyed.
- Tell people what helps. Others may assume you are fine, or avoid mentioning the person for fear of upsetting you.
- Look after your body: regular meals, some movement, and rest.
- Plan for difficult dates, so they do not catch you completely off guard.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `It is common to feel you have taken a step back after a good period. This is part of how grief moves, not a sign that you are doing it wrong.

Over the longer term, many people find their life grows around the grief, rather than the grief shrinking. The loss stays, but there is more room for other things too.`,
      },
      {
        heading: 'When to look for more support',
        body: `If, many months after a loss, grief is still so intense that you cannot function day to day, you feel life has lost all meaning, or you cannot accept the death at all, talk to your GP or a bereavement service. This can be a sign of prolonged grief, which responds well to specialist support.

If you have thoughts of ending your life or of joining the person who died, please use Get help now.`,
      },
    ],
  },

  'grief-for-living-losses': {
    summary: 'You can grieve things that are not deaths: a relationship, your health, a hoped-for future, a person who is still alive but changed. These losses are real, even when others do not see them.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some losses do not involve a death but still bring grief. Examples include:
- A relationship or friendship ending
- A diagnosis or loss of health or ability
- A loved one with dementia, addiction or mental illness who is still alive but changed
- Infertility or pregnancy loss
- Losing a job, home, country or community
- Estrangement from family
- A future you hoped for that will not happen

These are sometimes called ambiguous or disenfranchised losses, because they are not always recognised or understood by others.`,
      },
      {
        heading: 'Why it can feel so isolating',
        body: `With these losses, there is often no funeral, no time off and no clear end. Other people may not realise you are grieving, or may expect you to move on quickly. When the person is still alive, you may feel guilty for grieving at all.

This lack of recognition can make the grief harder to process. It can also come with mixed feelings, such as relief, anger and love at the same time.`,
      },
      {
        heading: 'Things to try',
        body: `- Name the loss. Saying "I am grieving the life I thought I would have" can make the feeling clearer and more valid.
- Allow mixed feelings. Grief and relief, love and anger can exist together.
- Create your own way of marking the loss, such as writing a letter, keeping something meaningful, or a small ritual.
- Find people who understand. Support groups for specific losses, such as carers' groups, can be especially helpful.
- Tell a trusted person what you are going through, even if they did not realise.
- Look after yourself as you would after any other loss.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Losses without a clear ending can bring waves of grief over a long time, especially if the situation keeps changing, such as with a progressive illness. Many people find it helps to hold two things at once: grieving what has been lost while valuing what remains.`,
      },
      {
        heading: 'When to look for more support',
        body: `If a loss like this is affecting your mood, sleep or ability to cope for weeks, talk to your GP or a therapist. Many charities offer support for carers and for people facing specific losses.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Boss, P. (1999). Ambiguous Loss: Learning to Live with Unresolved Grief. Harvard University Press.',
      'Doka, K. J. (Ed.) (1989). Disenfranchised Grief: Recognizing Hidden Sorrow. Lexington Books.',
    ],
  },

  'anniversaries-and-hard-days': {
    summary: 'Anniversaries, birthdays and holidays can bring grief or painful memories back sharply. Planning ahead and giving yourself permission to feel it can make these days more bearable.',
    sections: [
      {
        heading: 'What is happening',
        body: `Certain days can be especially hard: the anniversary of a death or traumatic event, a birthday, a wedding anniversary, holidays, Mother's or Father's Day, or the first day of a season that brings back memories.

Many people notice their mood dropping in the days or weeks before, sometimes without realising why. This is sometimes called an anniversary reaction.`,
      },
      {
        heading: 'Why these days are harder',
        body: `Dates, seasons and rituals are strongly linked to memories. Your body may remember the time of year, the weather or the light even before your mind makes the connection.

Holidays and celebrations can also highlight who or what is missing, and bring pressure to feel happy or join in.`,
      },
      {
        heading: 'Things to try',
        body: `- Mark the date in your calendar so it does not take you by surprise.
- Decide in advance how you want to spend the day. You might want company, solitude, a ritual or something completely ordinary.
- Plan something comforting for the day and for the days around it.
- Let people know it is a hard day for you, and what would help.
- Consider a small way of honouring the person or the experience, such as visiting a place, lighting a candle, cooking a favourite meal or writing a letter.
- Give yourself permission to change plans on the day if you need to.
- Have a plan for if it gets very hard: who you could call, and what helps you feel safer.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Even with planning, these days can be painful, and that is understandable. The anticipation is often harder than the day itself. Many people find that, over time, anniversaries become days of remembering rather than only of pain.`,
      },
      {
        heading: 'When to look for more support',
        body: `If difficult dates lead to long periods of low mood, flashbacks, or not coping, talk to your GP, a bereavement service or a therapist.

If you have thoughts of harming yourself on or around a difficult date, please use Get help now.`,
      },
    ],
  },

  'carrying-something-unsaid': {
    summary: 'Keeping something private can be wise and protective. But if a secret is weighing on you, there are ways to lighten it, and you decide if, when and who to tell.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people carry something they have not told anyone: an experience, a feeling, a mistake, part of their identity, something that happened to them, or a worry. Keeping things private is normal and often wise. You do not owe anyone your whole story.

Sometimes, though, what you are carrying can feel heavy. You might notice it on your mind a lot, feel isolated, or worry about being found out.`,
      },
      {
        heading: 'Why it can weigh on you',
        body: `Research on secrets suggests that what wears people down is often not the act of hiding something, but how often their mind returns to it when they are alone. Repeatedly thinking about a secret is linked with lower wellbeing.

Shame also tends to grow in isolation. When you have not told anyone, it is easy to believe you are the only person who has ever felt or done this, which is rarely true.`,
      },
      {
        heading: 'Things to try',
        body: `- Write it down privately. Putting it into words, even just for yourself, can reduce how much it circles in your mind. You can destroy the page afterwards.
- Notice what you believe about it, such as "if anyone knew, they would reject me". Ask whether that belief is fair.
- Read about other people's experiences of something similar. Knowing you are not alone can loosen shame.
- If you decide to tell someone, choose a person who has shown they can be trusted and kind. Pick a calm time and place.
- You can start small: "There's something I've been finding hard. I'm not ready to share all of it."
- Consider a professional, such as a therapist or helpline, who will listen confidentially and without judgement.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `You decide if, when and with whom to share. There is no right timeline, and choosing not to tell is valid. If sharing does not go as you hoped, that reflects the other person's limits, not your worth.`,
      },
      {
        heading: 'When to look for more support',
        body: `If what you are carrying is affecting your mood, sleep or relationships, or involves something that happened to you, a therapist can help in confidence. If you are being harmed by someone, or you are a child or young person and someone is hurting you, please contact a specialist service or Get help now.

If carrying it has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Slepian, M. L., Chun, J. S. and Mason, M. F. (2017). The experience of secrecy. Journal of Personality and Social Psychology, 113(1), 1 to 33.',
    ],
  },

  'fear-of-failure': {
    summary: 'Fear of failing is your mind trying to protect you from pain or judgement. You can acknowledge it and still take small, reversible steps towards what matters.',
    sections: [
      {
        heading: 'What is happening',
        body: `Fear of failure can show up as putting things off, over-preparing, avoiding new challenges, setting low goals so you cannot fall short, or feeling sick with nerves before anything that will be judged.

Underneath, the fear is usually not about the task itself but about what failing would mean: embarrassment, letting people down, being seen as not good enough, or confirming a painful belief about yourself.`,
      },
      {
        heading: 'Why it grips so tightly',
        body: `If you learned that mistakes led to criticism, punishment or loss of approval, your mind may treat failure as a serious threat. It then tries to protect you by avoiding risk.

Avoidance brings short-term relief, but it also means you never get to find out that you could cope with a setback, so the fear stays strong. Linking your worth to outcomes makes every attempt feel high-stakes.`,
      },
      {
        heading: 'Things to try',
        body: `- Ask what the fear is guarding. "If I fail, it will mean..." Finish the sentence honestly.
- Separate the outcome from you. "This piece of work didn't go well" is different from "I am a failure."
- Plan for the worst honestly. What is the realistic worst case? How likely is it? What would you do if it happened? Fear often shrinks when the worst case has a plan.
- Make it a trial, not a test. Choose a small, reversible first step: a rough draft, a practice attempt, or asking one question.
- Focus on what you will learn rather than how you will be judged.
- Notice past times you failed and coped. You have more evidence of resilience than you think.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The fear may not go away before you act, and that is normal. Courage usually means acting while still afraid. Each small step you take with fear present teaches your mind that you can handle uncertainty.

If something does not go well, treat it as information, and be as kind to yourself as you would be to a friend.`,
      },
      {
        heading: 'When to look for more support',
        body: `If fear of failure stops you from doing things that matter to you, or is linked to strong anxiety, perfectionism or low mood, a therapist can help. CBT is often effective.

If a setback has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'feeling-behind': {
    summary: 'Feeling behind usually comes from comparing your life with a timeline that was never yours. Your own direction matters more than where you are on someone else\'s schedule.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people feel they should have reached certain milestones by now: a career, a relationship, a home, children, financial security, or simply having it all worked out. When life does not match, it can bring shame, panic or a sense of falling behind everyone else.

This feeling is especially common in your twenties and thirties, after setbacks such as illness or job loss, and around birthdays and big life events.`,
      },
      {
        heading: 'Why it happens',
        body: `The timeline we measure ourselves against comes from family expectations, culture, friends and social media, not from any rule about how life should unfold. Social media in particular shows other people's highlights, not their doubts, debts or detours.

Comparison only ever sees the outside of other people's lives. It also tends to pick the person who is ahead in whatever area you feel worst about.`,
      },
      {
        heading: 'Things to try',
        body: `- Write down the timeline you feel you should be on. Where did each item come from? Is it actually yours?
- Notice how far you have come. List things you have learned, survived or built in the last few years.
- Ask what you would want your life to be about if nobody were watching. What values do you want to guide your choices?
- Choose one small step that moves you in that direction this week.
- Limit time on apps that leave you feeling worse, or unfollow accounts that trigger comparison.
- Talk to people a little further along. Most will tell you their path was far less straight than it looks.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The feeling of being behind can return often, especially at milestones. When it does, try returning to your values rather than other people's timelines. Many meaningful things happen later, or differently, than planned.`,
      },
      {
        heading: 'When to look for more support',
        body: `If feeling behind is linked to persistent low mood, anxiety or a sense that life has no point, talk to your GP or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'pressure-to-succeed': {
    summary: 'Pressure to succeed can come from family, culture or inside your own head. Learning to hear the inner critic, and swap it for a fairer coach, makes progress less exhausting.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people live with a strong sense that they must succeed: at school, at work, financially, or in the eyes of their family or community. A healthy amount of drive can be motivating. Too much pressure can lead to anxiety, exhaustion, fear of failure and difficulty enjoying anything you achieve.

The pressure often comes with an inner critic, a voice that says things like "That's not good enough", "Everyone else is doing better" or "You'll let everyone down".`,
      },
      {
        heading: 'Why the pressure builds',
        body: `Pressure to succeed can come from family hopes and sacrifices, cultural expectations, school and work systems that reward constant achievement, money worries, or a belief that your worth depends on what you accomplish.

The inner critic usually developed to keep you safe and motivated. But research suggests harsh self-criticism tends to increase anxiety and avoidance, while a kinder, more encouraging voice supports learning and persistence.`,
      },
      {
        heading: 'Things to try',
        body: `- Hear the critic. When you notice a harsh thought, write it down word for word. Ask: whose voice does this sound like?
- Ask what you would say to a friend in your position, and write that down instead.
- Switch from critic to coach. A good coach is honest about what needs work but also encouraging: "That part needs more practice. You've improved a lot already."
- Define success your own way. What would a good life look like to you, not only to others?
- Notice achievements. At the end of each week, write down what went well, however small.
- Protect rest. Rest is part of doing well, not the opposite of it.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The critic will not disappear overnight, and a kinder voice may feel strange or unconvincing at first. Keep practising. Over time, you can still have high hopes for yourself without them crushing you.

If expectations come from family or culture, it can also help to talk openly about the pressure, where that feels safe.`,
      },
      {
        heading: 'When to look for more support',
        body: `If pressure to succeed is causing anxiety, low mood, sleep problems or burnout, talk to your GP, a student support service, or a therapist.

If the pressure has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'worth-is-not-performance': {
    summary: 'When your worth depends on how well you do, every task becomes a test. Separating who you are from what you achieve makes life steadier and often helps you do better.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some people feel worthwhile only when they are performing well: getting good results, being productive, being praised or being needed. When things go well, they feel okay. When things go badly, they feel worthless.

This can show up as:
- Working long hours and finding it hard to stop
- Feeling anxious or low after mistakes or criticism
- Finding it hard to rest without guilt
- Struggling to enjoy achievements, because there is always the next one`,
      },
      {
        heading: 'Why it happens',
        body: `This pattern often grows from childhood experiences where love, approval or attention seemed to depend on doing well. It can also be reinforced by schools, workplaces and cultures that reward constant achievement.

Research on "contingent self-worth" suggests that basing your worth on performance makes self-esteem fragile and increases stress, because each result feels like a verdict on you as a person.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the link. When you feel good or bad about yourself, ask: is this about who I am, or about how I did?
- Separate the two in your language. "That presentation didn't go well" rather than "I'm useless."
- Spend time on things you do just for enjoyment, not to be good at them.
- Notice the qualities you value in friends. Are they about achievement, or about kindness, humour and loyalty? Apply the same standard to yourself.
- Practise resting without earning it: a short break with no productive purpose.
- Try this short exercise: write down three things about yourself that you value which have nothing to do with performance.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `This is a deep pattern, and it often feels uncomfortable to loosen it, as if you might stop trying altogether. In practice, people who feel secure in their worth often perform better, because mistakes feel less threatening.

Change usually comes through many small experiences of being okay without proving anything.`,
      },
      {
        heading: 'When to look for more support',
        body: `If your sense of worth swings sharply with results, or you are heading for burnout, a therapist can help you explore where this comes from and build a steadier base.

If you feel worthless or unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Crocker, J. and Knight, K. M. (2005). Contingencies of self-worth. Current Directions in Psychological Science, 14(4), 200 to 203.',
    ],
  },

  'where-self-worth-comes-from': {
    summary: 'Self-worth is your basic sense that you matter. It is shaped by early experiences, but it can be strengthened by how you treat yourself now.',
    sections: [
      {
        heading: 'What is happening',
        body: `Self-worth is the underlying sense that you are valuable and deserve care and respect, simply because you are a person. It is different from confidence in specific skills.

When self-worth is low, people often feel they have to earn their place, by being helpful, successful, attractive or easy to be around. They may find it hard to accept kindness, ask for what they need, or believe positive feedback.`,
      },
      {
        heading: 'Why it happens',
        body: `Self-worth begins in early relationships. Children who are treated with warmth and consistency tend to learn "I matter". Children who experience criticism, neglect, bullying or conditional love may learn "I matter only if..." or "I don't matter".

These beliefs can carry into adult life and filter how we see ourselves. Later experiences, such as rejection, failure or discrimination, can deepen them.

The good news is that self-worth is not fixed. It can grow through new experiences and a different way of relating to yourself.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice your conditions. Finish the sentence "I'm only worth something if I..." What rules have you been living by?
- Question them. Would you apply these rules to someone you love?
- Treat yourself as someone who matters, even before you feel it: eat properly, rest, keep promises to yourself.
- Spend more time with people who treat you well, and less with those who leave you feeling small.
- Keep a record of moments when you were kind, brave or honest. Over time, this builds evidence.
- When old beliefs show up, try labelling them: "That's the old story that I don't matter."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Building self-worth is usually slow and uneven. On hard days the old beliefs may feel completely true again. That is normal. Over the longer term, consistent small acts of self-respect tend to shift how you feel about yourself.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low self-worth is affecting your relationships, choices or mood, or is linked to past abuse or neglect, a therapist can help. Compassion-focused therapy, CBT and schema therapy all work with these beliefs.

If you feel worthless to the point of thinking about harming yourself, please use Get help now.`,
      },
    ],
  },

  'proving-yourself': {
    summary: 'Feeling you must constantly prove yourself is exhausting. It often comes from old experiences of not being believed or valued, and it can ease.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some people feel they always have to show they are good enough: at work, in their family, in relationships or in their community. They may over-prepare, overwork, find it hard to say no, or feel they cannot afford a single mistake.

It can feel like being on trial all the time, with no point at which you are allowed to relax.`,
      },
      {
        heading: 'Why it happens',
        body: `This feeling often comes from experiences of being doubted, overlooked, compared or treated as less capable, whether in childhood, at school or work, or because of prejudice and discrimination. Being one of very few people like you in a setting can also bring extra pressure to represent others or overperform.

Sometimes the pressure is real, from systems or people who do judge unfairly. Sometimes it has become an internal habit that runs even when no one is watching. Often it is both.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice who you are proving yourself to. Is it someone in front of you, someone from the past, or a voice in your own head?
- Ask what "enough" would look like. If there is no answer, that is a sign the goalposts keep moving.
- Collect evidence of what you have already done, and read it on hard days.
- Choose one area where you can do a "good enough" job instead of an exceptional one, and see what happens.
- Find people and spaces where you feel accepted without performing, and spend more time there.
- If unfairness is real, seek allies, support networks or formal routes to challenge it, rather than carrying it alone.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Slowing down can feel risky if you have relied on effort to stay safe or respected. Try small experiments rather than big changes, and notice the results honestly.

Over time, many people find they can keep their drive while letting go of the constant need for approval.`,
      },
      {
        heading: 'When to look for more support',
        body: `If proving yourself is leading to exhaustion, anxiety or burnout, a therapist can help. If you are facing discrimination at work or study, HR, unions or specialist advice services can help.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'wasting-your-potential': {
    summary: 'The fear of wasting your potential can paralyse you. Focusing on values and next steps, rather than an imagined best possible life, makes it easier to move.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people carry a worry that they are not living up to their potential: that they should be doing more, achieving more, or using their talents better. This can bring guilt, restlessness, regret and comparison with others.

Ironically, the fear can make it harder to act, because every choice feels like it has to be the right one.`,
      },
      {
        heading: 'Why it happens',
        body: `The idea of potential often comes from teachers, family or cultural messages that you were "gifted" or "destined" for something. It can also come from comparing yourself with peers.

Potential is an imagined future, not a fixed thing you are wasting. Treating it as a debt you owe can turn life into a constant test, and make ordinary contentment feel like failure.`,
      },
      {
        heading: 'Things to try',
        body: `- Ask whose idea of potential you are measuring yourself against.
- Shift from potential to values. What matters to you? Creativity, connection, learning, helping others, adventure?
- Choose one small step this week that fits those values. Action builds direction more than planning does.
- Notice what you are already doing that is meaningful, even if it is not impressive.
- Remember that most paths can change. Few decisions are permanent.
- Limit comparison triggers, such as certain social media accounts.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The worry may come back, especially at milestones. When it does, ask: "What would be a meaningful next step?" rather than "Am I living up to my potential?" The first question has an answer; the second rarely does.`,
      },
      {
        heading: 'When to look for more support',
        body: `If this worry is linked to persistent low mood, anxiety or feeling stuck, a therapist or career coach can help you explore what you want.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'comparison-keeping-up': {
    summary: 'Comparing yourself with others is natural, but it rarely shows the full picture. Noticing it, and turning back to your own life, can ease the pressure to keep up.',
    sections: [
      {
        heading: 'What is happening',
        body: `Comparison is a normal human habit. We use it to understand where we stand. But when it becomes constant, especially online, it can lead to envy, shame, anxiety and a sense that your own life is never enough.

It can show up as checking what others are doing, feeling worse after scrolling, spending money to keep up, or dismissing your own achievements because someone else has done more.`,
      },
      {
        heading: 'Why it happens',
        body: `Research suggests people tend to compare themselves with those who seem slightly better off, especially in areas they care about. Social media makes this much easier, because it shows a constant stream of other people's best moments, edited and selected.

We compare our insides, including doubts and difficulties, with other people's outsides. That comparison is never fair.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice when you are comparing, and name it: "I'm comparing again."
- Ask what you are actually seeing: a full picture, or a highlight?
- Notice what the comparison tells you about what you value. Envy can point to something you want; can you take one small step towards it in your own way?
- Curate your feeds. Mute or unfollow accounts that consistently leave you feeling worse.
- Set limits on scrolling, especially late at night or when you are already low.
- Keep a note of what you are grateful for or proud of in your own life.
- Spend more time with people face to face, where you see a fuller picture.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Comparison is a habit, so it will not disappear quickly. Each time you notice it and gently turn back to your own life, you weaken it a little.

If keeping up is causing money worries, it can help to speak honestly with friends about what you can afford.`,
      },
      {
        heading: 'When to look for more support',
        body: `If comparison is linked to low mood, anxiety, disordered eating or debt, talk to your GP, a therapist or a free debt advice service.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'too-much-to-do': {
    summary: 'When everything feels like too much, your brain struggles to choose where to start. Getting it out of your head and making it smaller turns overwhelm back into a plan.',
    sections: [
      {
        heading: 'What is happening',
        body: `Overwhelm happens when the demands in front of you feel bigger than your capacity to deal with them. It can look like freezing, jumping between tasks without finishing any, forgetting things, snapping at people, or wanting to hide under the duvet.

It is not a sign that you are bad at coping. It is a sign that your system is overloaded.`,
      },
      {
        heading: 'Why it happens',
        body: `Your working memory can only hold a few things at once. When you are trying to keep many tasks, worries and deadlines in your head, there is little space left for planning or focusing. Stress also narrows attention, making everything seem equally urgent and making it harder to think flexibly.

The result can be a loop: you feel overwhelmed, so you avoid starting, so the list grows, so you feel more overwhelmed.`,
      },
      {
        heading: 'Things to try',
        body: `1. Get it out of your head. Write down everything you are carrying, big and small, in any order.
2. Cross off or postpone anything that does not need to happen this week.
3. Circle the few things that genuinely matter most, or that have real consequences if missed.
4. Choose one, and break it into the smallest possible first step: "open the email", "find the form".
5. Do that one step, then pause and breathe before choosing the next.

Other tips:
- Ask for help or delegate where you can.
- Tell people about delays early, rather than hoping to catch up.
- Look after the basics: eat, drink water, and take short breaks.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If even the smallest step feels impossible, make it smaller still, or start by settling your body with a few slow breaths or a short walk. Overwhelm often eases once you have done one thing.

If the list keeps growing faster than you can manage, that is a sign the demands themselves may need to change, through a conversation with a manager, tutor, family member or partner.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel overwhelmed most days for weeks, or it is affecting your sleep, health or relationships, talk to your GP. Long-term overwhelm can lead to burnout, anxiety and low mood, all of which are treatable.

If you feel you cannot cope or are unsafe, please use Get help now.`,
      },
    ],
  },

  'what-is-urgent': {
    summary: 'When everything shouts for attention, it is hard to tell what really matters. A few simple questions help separate what is urgent from what only feels it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Under pressure, many tasks start to feel equally urgent: emails, messages, requests, chores and deadlines. You may spend the day reacting, feel busy all the time, and still not get to the things that matter most.

Urgent and important are not the same. Urgent things demand attention now. Important things have real consequences for your goals, health or relationships, even if they are not shouting.`,
      },
      {
        heading: 'Why everything feels urgent',
        body: `Notifications, messages and other people's requests are designed to feel urgent. Stress also makes the brain favour quick, reactive tasks, which bring a sense of relief, over slower, more important ones.

Without a way to sort tasks, it is easy to let whatever is loudest decide how you spend your time.`,
      },
      {
        heading: 'Things to try',
        body: `For each task, ask three questions:
1. What actually happens if this waits until tomorrow, or next week?
2. Does it matter for my health, safety, money, or someone who depends on me?
3. Is this mine to do, or could someone else do it?

Then sort, without judging yourself:
- Do now: urgent and important
- Schedule: important but not urgent
- Delegate or decline: urgent to someone else, but not important to you
- Drop: neither

Other tips:
- Protect one focus block each day, even 30 minutes, for something important.
- Turn off non-essential notifications during that time.
- Check messages at set times rather than constantly.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Sorting takes practice, and you may find many things you thought were urgent can safely wait. If almost everything genuinely is urgent and important, that suggests your workload is too high, and it may be worth discussing with whoever sets it.`,
      },
      {
        heading: 'When to look for more support',
        body: `If constant pressure is affecting your sleep, mood or health, talk to your GP. If it is linked to work or study, employee assistance programmes or student support services can help.

If you feel overwhelmed to the point of feeling unsafe, please use Get help now.`,
      },
    ],
  },

  'decision-fatigue': {
    summary: 'Making lots of choices wears down your energy. Deciding some things once, accepting "good enough", and choosing at better times of day can lighten the load.',
    sections: [
      {
        heading: 'What is happening',
        body: `Decision fatigue is the feeling of being worn out by choices. After a long day of decisions, even simple ones, such as what to eat or what to reply, can feel heavy. People may put decisions off, make impulsive choices, or go with whatever is easiest.

It is especially common for parents, carers, managers, people with chronic illness, and anyone juggling a lot.`,
      },
      {
        heading: 'Why choices tire you',
        body: `Each decision takes attention and effort: weighing options, predicting outcomes and dealing with uncertainty. Stress, tiredness and hunger make this harder.

Researchers continue to debate exactly how decision fatigue works, but most people recognise the experience: choices feel easier when fresh and harder when depleted. Worrying about making the "right" choice adds even more weight.`,
      },
      {
        heading: 'Things to try',
        body: `- Decide once. Create simple routines for repeated choices, such as a weekly meal plan, a set bedtime, or a regular day for chores.
- Allow good enough. For most everyday decisions, a reasonable choice is better than a perfect one that takes ages.
- Limit options. Choose between two or three, not ten.
- Make important decisions when you are fresher, often earlier in the day, and after eating.
- Set a time limit: "I'll decide by the end of this cup of tea."
- Share decisions with others where you can, or ask someone to choose for you sometimes.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If you still feel stuck, notice whether the difficulty is really about the decision, or about worry about getting it wrong. For big decisions, writing down the options and what matters most to you can help. For small ones, flipping a coin and noticing how you feel about the result can reveal what you actually prefer.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find almost every decision exhausting or impossible, or feel unable to cope with daily life, it may be linked to low mood, anxiety or burnout. Talk to your GP.

If you feel overwhelmed or unsafe, please use Get help now.`,
      },
    ],
  },

  'unrealistic-expectations': {
    summary: 'Many of us expect far more of ourselves than we would ever ask of a friend. Noticing those rules and rewriting them more fairly can ease a lot of pressure.',
    sections: [
      {
        heading: 'What is happening',
        body: `Unrealistic expectations are standards that are very hard, or impossible, to meet consistently. They often sound like rules: "I should always be productive", "I must never let anyone down", "I should be able to handle this on my own."

When you cannot meet them, it can lead to guilt, frustration, exhaustion and feeling like a failure, even if you are doing a lot.`,
      },
      {
        heading: 'Why we hold them',
        body: `These rules usually come from somewhere: family, school, work culture, social media or past experiences. They may once have helped you stay safe or get approval. But they rarely make room for being human, with limited time, energy and capacity.

They often involve all-or-nothing thinking: if something is not done perfectly, it does not count.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the rule. When you feel guilty or frustrated with yourself, ask: "What rule have I broken?" Write it down.
- Ask: would I ask this of a friend in my situation?
- Rewrite the rule more gently and realistically. "I should always be productive" might become "I'd like to get important things done, and I also need rest."
- Watch for all-or-nothing words like always, never, must and should, and try replacing them with "sometimes", "where I can" or "I'd prefer".
- Set realistic daily goals: two or three priorities, not ten.
- Notice what you did manage, not only what you did not.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Old rules can feel very convincing, and lowering your standards may feel uncomfortable or even wrong at first. That does not mean the new rule is less valid. It takes repeated practice for kinder expectations to feel natural.`,
      },
      {
        heading: 'When to look for more support',
        body: `If unrealistic expectations are linked to burnout, anxiety, low mood or perfectionism, a therapist can help you explore where they come from and build more flexible ones.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'not-your-responsibility': {
    summary: 'Carrying other people\'s problems as if they were yours is exhausting. Sorting what is genuinely yours from what is not lets you support others without sinking.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some people feel responsible for everything and everyone: other people's moods, problems, choices and happiness. They may rush to fix things, feel guilty when others are upset, or find it hard to rest while someone else is struggling.

This often comes from caring deeply. But over time, carrying too much can lead to exhaustion, resentment and burnout.`,
      },
      {
        heading: 'Why it happens',
        body: `Many people learned early on to take responsibility for others, perhaps as a young carer, the eldest sibling, or in a family where keeping the peace was their role. Others feel it because of their job or personality.

Feeling responsible can be a way of feeling in control, or of avoiding guilt. But other people's feelings and choices are, ultimately, theirs.`,
      },
      {
        heading: 'Things to try',
        body: `- Sort it. Draw two columns: "Mine" and "Not mine". Your actions, words, choices and wellbeing go in the first. Other people's feelings, choices and reactions go in the second.
- Support without rescuing. Ask "How can I help?" rather than jumping in to fix. Let people lead their own lives.
- Notice the urge to step in, and pause before acting on it.
- Let one thing go this week that is not yours to carry, and notice what happens.
- Remind yourself: "I can care about them without being responsible for how they feel."
- Look after your own needs as a priority, not a luxury.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Letting go of responsibility can bring guilt, worry and an urge to step back in. Those feelings usually ease as you see that others can cope, or find other support.

If you are a carer, some responsibility is genuinely yours. In that case, getting practical support and respite for yourself is especially important.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel overwhelmed by responsibility, are caring for someone without enough help, or are heading towards burnout, talk to your GP, a carers' service, or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'rest-without-guilt': {
    summary: 'Rest is not a reward for working hard enough. It is maintenance that keeps your body and mind working, and guilt about it often fades with practice.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people find it hard to rest without feeling lazy, unproductive or guilty. They may fill every gap with tasks, rest only when exhausted, or spend downtime thinking about what they should be doing.

Productivity guilt can make rest feel stressful rather than restorative.`,
      },
      {
        heading: 'Why rest feels wrong',
        body: `Messages from family, school, work and culture often link worth to busyness and achievement. Rest can then feel like something you have to earn.

In reality, rest is a basic need, like food and sleep. Research on recovery suggests that regular breaks and time away from work improve wellbeing, mood and performance. Without enough rest, people become more irritable, less focused and more likely to burn out.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the guilt, and rest anyway. Say to yourself: "I'm feeling guilty, and I'm choosing to rest because it's good for me."
- Schedule rest as you would a meeting, so it feels planned rather than stolen.
- Try different kinds of rest: physical (sleep, gentle stretching, lying down), mental (a walk away from problem-solving), sensory (less noise, light and screen time), social (time alone or with easy company) and creative (music, art or nature).
- Start small: ten minutes with no productive purpose.
- Notice how you feel afterwards. Often you have more energy, not less.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Guilt about resting is a habit, and it tends to fade with repetition. At first, rest may feel restless or uncomfortable. That is common, especially if you are used to being busy. Keep going with small, regular breaks.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you cannot rest even when exhausted, or guilt about resting is linked to anxiety, low mood or burnout, talk to your GP or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'resting-without-earning': {
    summary: 'You do not have to finish everything, or prove you have worked hard enough, to deserve a break. Rest that is not earned is still rest.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some people only allow themselves to rest once every task is done, or after a big effort. Because there is always more to do, rest rarely comes, or it comes with conditions: "I can sit down after I've cleaned the kitchen."

This can show up as:
- Feeling you have not "done enough" to stop
- Resting only when ill or exhausted
- Filling breaks with chores or emails
- Feeling anxious or unsettled when you are not busy`,
      },
      {
        heading: 'Why it happens',
        body: `This pattern often grows from beliefs like "rest is lazy" or "I'm only worthwhile when I'm useful". It can also come from experiences where rest was criticised, or where being busy kept you safe or valued.

The difficulty is that rest is what makes effort sustainable. Waiting until you have earned it means waiting too long.`,
      },
      {
        heading: 'Things to try',
        body: `- Try resting before the list is finished. Set aside a short break in the middle of the day, not just at the end.
- Use a timer: ten minutes of doing nothing productive, then decide what to do next.
- Notice the "I'll rest when..." thoughts, and gently question them.
- Choose restful activities that genuinely help you recover, not just scrolling.
- Treat rest as part of your plan, not a reward at the end of it.
- Try this short exercise: sit somewhere comfortable for three minutes, let your shoulders drop, and notice your breathing, without trying to change anything.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Unearned rest may feel uncomfortable at first, and you may feel a strong pull to get up and do something. That pull is the old habit. Over time, regular small rests can make it easier to stop without guilt.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it almost impossible to rest, or you are heading towards burnout, talk to your GP or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'learning-to-slow-down': {
    summary: 'Always rushing keeps your body on alert. Slowing down, even in small moments, gives your nervous system a chance to settle.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people live in a constant hurry: rushing between tasks, eating on the go, checking phones and feeling restless when things are still. Slowing down can feel uncomfortable, even impossible.

Signs you may need to slow down include feeling tense or wired most of the time, finding it hard to switch off, forgetting things, or feeling as if life is passing in a blur.`,
      },
      {
        heading: 'Why it is hard',
        body: `Being busy can feel productive, important or safe. For some people, slowing down brings difficult feelings or thoughts to the surface, so staying busy keeps them at bay.

Constant rushing keeps the body's stress response switched on, which over time affects sleep, mood, digestion and concentration. Slowing down, even briefly, helps activate the body's calming system.`,
      },
      {
        heading: 'Things to try',
        body: `- Choose one everyday activity to do slowly, such as drinking a cup of tea, brushing your teeth or walking to the shop. Notice the details.
- Take three slow breaths before starting something new.
- Leave a little extra time between appointments or tasks.
- Put your phone in another room for part of the day.
- Do one thing at a time, rather than several at once.
- Spend a few minutes outside without a goal, noticing what you can see and hear.
- Try the 5-4-3-2-1 grounding exercise when you notice yourself rushing.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Slowing down is a skill, and it may feel awkward or boring at first. If difficult feelings come up when you are still, that is understandable. Start with very short pauses, and be gentle with yourself.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you cannot slow down even when you want to, or stillness brings up overwhelming feelings or memories, a therapist can help. If constant restlessness is new or comes with other changes in mood or energy, talk to your GP.

If you feel overwhelmed or unsafe, please use Get help now.`,
      },
    ],
  },

  'body-image': {
    summary: 'Body image is how you think and feel about your body. You do not have to love how you look to treat your body with care and spend less time worrying about it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Body image includes the thoughts, feelings and beliefs you have about your body, and how you act because of them. Negative body image is very common. It can show up as frequent mirror-checking or avoiding mirrors, comparing yourself to others, hiding parts of your body, avoiding activities like swimming or photos, or a harsh inner voice about your appearance.

It can affect anyone, of any size, age, gender or background.`,
      },
      {
        heading: 'Why it happens',
        body: `Body image is shaped by many things: comments from family and peers, bullying, media and social media, cultural beauty standards, changes in your body through puberty, pregnancy, illness, ageing or disability, and your general mood. When you feel low or anxious, appearance worries often get louder.

Thoughts about your body can feel like facts, but they are often influenced by these pressures rather than by how you actually look.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice body-critical thoughts and label them: "I'm having a critical thought about my body." This creates a little distance.
- Shift focus to what your body does, not just how it looks: it carries you, lets you hug people, taste food and feel the sun.
- Try body neutrality. You do not have to feel positive about your body; aiming for neutral or accepting can be more realistic.
- Curate what you see. Unfollow accounts that leave you feeling worse, and follow people with a range of bodies.
- Reduce checking behaviours gradually, such as weighing or mirror-checking.
- Wear clothes that are comfortable and fit you now.
- Notice what you would say to a friend who talked about their body the way you talk about yours.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Body image often improves slowly, and bad body image days will still happen. On those days, try to treat your body kindly anyway: eat regularly, move in ways that feel good, and rest.

If appearance worries are linked to low mood or anxiety, addressing those can help body image too.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP if worries about your appearance take up a lot of time, affect your daily life, or lead to avoiding people or places. If you are restricting food, bingeing, making yourself sick, over-exercising or using laxatives to control weight, please seek help early from your GP or an eating disorder service. Help works best sooner.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'comparing-bodies': {
    summary: 'Comparing your body to others usually leaves you feeling worse, especially online. Noticing the moment and changing what you do next can break the habit.',
    sections: [
      {
        heading: 'What is happening',
        body: `Body comparison is when you measure your appearance against other people's, whether in real life, in photos or on social media. It often happens automatically: you scroll, notice someone's body, and feel a drop in mood or a surge of criticism towards yourself.

Over time, frequent comparison is linked to lower body satisfaction and lower mood.`,
      },
      {
        heading: 'Why it happens',
        body: `Comparison is a natural human habit, but online images make it much harder. Many images are edited, filtered, posed, lit carefully or chosen from dozens of attempts. Even unedited photos show a single moment, not how someone looks all the time.

When you compare, you tend to pick people who seem better off in the area you feel worst about, which makes the comparison unfair from the start.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the moment. When you feel a drop after looking at someone, name it: "I'm comparing again."
- Remind yourself what you are seeing: a selected, possibly edited moment.
- Ask what you need right now. Often comparison shows up when you are tired, lonely or low.
- Use kinder words. Replace "I look terrible compared to her" with something neutral: "My body is different, and it is doing its job."
- Change your feed. Mute or unfollow accounts that trigger comparison, and follow ones that show a range of real bodies.
- Set time limits on apps that leave you feeling worse.
- Spend time doing things where your body is useful, not looked at: walking, dancing, swimming, playing.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Comparison is a strong habit and will not stop overnight. Each time you notice it and turn your attention elsewhere, you weaken it a little. Some people find a short break from social media helps reset their baseline.`,
      },
      {
        heading: 'When to look for more support',
        body: `If comparison is leading to restricting food, bingeing, over-exercising or avoiding people, please talk to your GP or an eating disorder service early. If body worries take up a lot of your day, a therapist can help.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'eating-and-emotions': {
    summary: 'Eating is tied up with feelings for almost everyone. Being curious rather than critical, and eating regularly, tends to help more than strict rules.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people eat for reasons other than hunger: for comfort, to cope with stress, boredom or loneliness, to celebrate, or out of habit. Others lose their appetite when upset. This is normal and very common.

It can become a problem when eating feels out of control, leads to guilt and shame, or becomes the main way of coping with difficult feelings.`,
      },
      {
        heading: 'Why food and feelings are linked',
        body: `Food can genuinely soothe, at least for a short time, and many of us learned early to associate food with comfort or reward.

Strict rules and dieting can make emotional eating worse. When food is heavily restricted, the body and mind become more focused on it, and a "slip" can lead to feeling you have blown it and eating much more. Guilt and shame then add to the difficult feelings that started the cycle.

Food is not a moral choice. Eating a biscuit does not make you bad, and eating salad does not make you good.`,
      },
      {
        heading: 'Things to try',
        body: `- Eat regularly. Three meals and a couple of snacks, at roughly regular times, help keep hunger and cravings steadier.
- Pause and ask before eating outside of meals: "Am I physically hungry, or am I feeling something else?" There is no wrong answer; the aim is to notice.
- If it is a feeling, name it, and consider whether something else might also help, such as a walk, a call, a bath, or a few slow breaths.
- If you do decide to eat for comfort, try to sit down and enjoy it, without guilt.
- Drop the labels of good and bad foods, and the idea of "starting again on Monday".
- Be curious rather than critical about patterns. When do you tend to eat emotionally? What is going on?`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Changing how you relate to food takes time, and there will be days when old patterns return. Treat those days as information, not failures, and return to regular eating at the next meal rather than skipping to compensate.`,
      },
      {
        heading: 'When to look for more support',
        body: `Please talk to your GP or an eating disorder service early if you are restricting food, bingeing regularly, making yourself sick, using laxatives or exercise to compensate, or if thoughts about food, weight or shape take up much of your day. Eating disorders can affect anyone, and help works best when it starts early.

If you feel unsafe, or are physically unwell, please use Get help now or seek medical help.`,
      },
    ],
  },

  'movement-and-mood': {
    summary: 'Moving your body has a real effect on mood, stress and sleep. It does not need to be formal exercise, and starting very small counts.',
    sections: [
      {
        heading: 'What is happening',
        body: `Physical activity is one of the most reliable ways to support mental wellbeing. Research shows that regular movement can reduce symptoms of depression and anxiety, improve sleep, ease stress and boost energy.

But when you feel low, tired or anxious, moving can feel like the last thing you want to do.`,
      },
      {
        heading: 'Why it helps',
        body: `Movement affects the body and brain in several ways. It uses up stress hormones, releases chemicals linked with mood and pain relief, helps regulate sleep, and can give a sense of achievement. Being outdoors, or moving with others, can add extra benefits.

You do not need intense workouts. Walking, gardening, dancing in the kitchen, cleaning, stretching or playing with children all count.`,
      },
      {
        heading: 'Things to try',
        body: `- Start smaller than you think: a five-minute walk, a few stretches, or one song to dance to.
- Attach it to something you already do: a walk after lunch, stretching after brushing your teeth.
- Choose something you enjoy, or at least do not hate. Enjoyment matters more than intensity.
- Get outside when you can, especially in daylight.
- Move with someone else, if that helps motivation.
- Notice how you feel before and after, even briefly. A small lift counts.
- Listen to your body. On low-energy days, gentle movement still helps.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The mood benefits of movement often build over weeks rather than showing up after one session. Try to keep going with small, regular amounts. If you miss days, just start again; there is no need to make up for it.

If a type of activity does not suit you, try another.`,
      },
      {
        heading: 'When to look for more support',
        body: `Check with your GP before starting new activity if you have a heart condition, chest pain, dizziness, a long-term illness, or if you are pregnant. If low mood or anxiety continues despite moving more, talk to your GP; some areas offer exercise referral schemes and talking therapies.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Singh, B. et al. (2023). Effectiveness of physical activity interventions for improving depression, anxiety and distress: an overview of systematic reviews. British Journal of Sports Medicine, 57(18), 1203 to 1209.',
    ],
  },

  'after-a-bad-night': {
    summary: 'One bad night of sleep is unpleasant but manageable. How you handle the next day can make the following night easier.',
    sections: [
      {
        heading: 'What is happening',
        body: `After a poor night's sleep, you may feel foggy, irritable, emotional or anxious. Things can feel harder than usual. It is easy to worry that the whole day, or even the week, will be ruined.

In reality, most people cope better on less sleep than they fear. Your body is good at catching up, and the next night's sleep is often deeper.`,
      },
      {
        heading: 'Why the next day matters',
        body: `It is tempting to lie in, nap for a long time, or cancel everything. But these can throw your body clock out and make it harder to sleep the next night, leading to a cycle of poor sleep.

Worrying about the effects of poor sleep can also make you more tired and more likely to sleep badly again.`,
      },
      {
        heading: 'Things to try',
        body: `- Get up at your usual time, even if you slept badly. This protects your body clock.
- Get daylight early, ideally outside, for at least ten minutes.
- If you need a nap, keep it short (around 20 minutes) and before mid-afternoon.
- Go easy on caffeine: a normal morning amount is fine, but avoid having more later to compensate.
- Prioritise. Do the essential things, and postpone tasks that need sharp focus where you can.
- Move a little: a walk can lift energy and mood.
- Eat regular meals, and avoid relying on sugar to keep going.
- Go to bed when you feel sleepy that evening, rather than very early.
- Be kind to yourself. You may feel more emotional than usual, and that is understandable.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `You may still feel tired, and that is okay. Try not to judge the day by how you feel in the first hour. Many people find energy picks up later in the morning.

If one bad night turns into several, the guide on sleep has more ideas.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are sleeping badly most nights for more than a month, or your tiredness makes it unsafe to drive or operate machinery, talk to your GP.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'coping-with-a-new-diagnosis': {
    summary: 'A new diagnosis can bring shock, fear, relief or grief, sometimes all at once. Letting the practical and emotional sides move at their own pace can help.',
    sections: [
      {
        heading: 'What is happening',
        body: `Being told you have a physical or mental health condition can bring many reactions. Some people feel shocked or numb, as if the news is not real. Others feel scared, angry, sad or overwhelmed. Some feel relief at finally having an explanation.

You might also worry about the future, treatment, work, money, relationships or how other people will react.`,
      },
      {
        heading: 'Why it can feel so big',
        body: `A diagnosis can change how you see yourself and your future. It often comes with uncertainty, about how the condition will progress, how treatment will go, and what you can expect. Living with uncertainty is hard for most people.

A diagnosis is information, not a verdict on your whole life. It does not define who you are, even if it changes some things.`,
      },
      {
        heading: 'Things to try',
        body: `- Give yourself time. It is normal to need days or weeks to take it in.
- Write down questions as they come up, and take them to appointments. It is fine to ask for things to be explained again.
- Bring someone with you to appointments if you can, to help remember what is said.
- Find reliable information from your healthcare team or recognised charities, and be cautious with online forums and searches.
- Let the practical and emotional move at different speeds. You might handle appointments well and still feel upset at home.
- Choose who to tell, and when. You do not have to tell everyone.
- Look for support groups for people with the same condition.
- Keep some normal routines and enjoyable activities going where you can.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Feelings about a diagnosis can come and go, and may come back at key moments, such as starting treatment or getting test results. That is normal.

Learning to live with uncertainty is its own skill. It can help to focus on what you can influence today, such as rest, food, movement and connection, rather than trying to predict everything.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are feeling very low, anxious or unable to cope for more than a couple of weeks, tell your GP or healthcare team. Many services have psychologists or counsellors who specialise in supporting people with health conditions.

If you feel hopeless or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'exam-and-deadline-anxiety': {
    summary: 'Some nerves help you focus. Too much makes it hard to think. Planning in small pieces and keeping one result in perspective can bring it down.',
    sections: [
      {
        heading: 'What is happening',
        body: `Exams, interviews, presentations and deadlines are common triggers for anxiety. You might notice trouble sleeping, a racing heart, stomach upset, going blank, procrastinating, or worrying constantly about failing.

A moderate amount of nerves can actually help performance by sharpening focus. Problems start when anxiety becomes so strong that it gets in the way.`,
      },
      {
        heading: 'Why it builds',
        body: `Performance anxiety often grows when a lot seems to depend on one result, when you doubt your preparation, or when you link the outcome to your worth. Worrying can then make it harder to concentrate on revision or work, which adds to the worry.

Your body's stress response is trying to get you ready. It is uncomfortable, but it is not dangerous.`,
      },
      {
        heading: 'Things to try',
        body: `Before:
- Plan in small pieces: short study or work blocks with clear end points, such as 25 to 45 minutes with a short break.
- Mix revision methods, such as practice questions, explaining to someone, and summarising in your own words.
- Protect sleep, meals and movement. They help memory and concentration more than late nights.
- Set a worry time each day, and write down worries rather than going over them constantly.

On the day:
- Breathe out slowly: in for four, out for six, for a few minutes.
- Remind yourself: "This is my body getting ready."
- Read instructions carefully, and start with a question you feel more confident about.
- If you go blank, pause, breathe, and move on to another question before coming back.

Afterwards:
- Avoid going over every answer. One result is information about one moment, not a verdict on you.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If anxiety is still very high, talk to your tutor, teacher or manager. Many institutions offer extra time, a separate room or other adjustments for people with anxiety or other conditions.

Remember that most outcomes can be improved or worked around later, through resits, extensions or other routes.`,
      },
      {
        heading: 'When to look for more support',
        body: `If exam or deadline anxiety is affecting your sleep, eating or wellbeing for weeks, or you are avoiding study or work altogether, talk to student support services, your GP or a therapist.

If pressure has left you feeling hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'switching-off-after-work': {
    summary: 'When your mind keeps working after you stop, rest never quite arrives. A clear ending to the day helps your brain let go.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people find it hard to stop thinking about work or study once the day is over. You might check emails in the evening, replay conversations, plan tomorrow in bed, or feel guilty when you are not being productive.

Without real time off, your body and mind do not get the chance to recover, which can lead to tiredness, irritability and burnout over time.`,
      },
      {
        heading: 'Why it is hard to switch off',
        body: `Unfinished tasks tend to stay active in the mind, which is why they pop up when you are trying to relax. Working from home, phones and flexible hours have also blurred the line between work and rest.

Research on recovery suggests that psychologically detaching from work, not just being physically away from it, is one of the most important parts of rest.`,
      },
      {
        heading: 'Things to try',
        body: `- Close the day. Before you finish, write down what is unfinished and the first step for tomorrow. Your mind can let go once it is on paper.
- Create a clear ending: shut the laptop, tidy your desk, change clothes, or go for a short walk to mark the transition.
- If you work from home, keep work things out of sight in the evening if you can.
- Turn off work notifications after hours, or set your status to show when you are offline.
- Protect some hours each evening and at weekends for non-work activities.
- Do something absorbing that uses your mind differently, such as cooking, sport, music or a hobby.
- If work thoughts pop up later, jot them down and tell yourself you will deal with them tomorrow.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Switching off is a habit that takes time to build, especially if you have been always available for a long time. Start with one boundary, such as no emails after a certain time, and keep it consistently.

If the workload means you genuinely cannot finish within working hours, that may need to be discussed with your manager or tutor.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you cannot switch off most evenings, are sleeping badly, or feel exhausted all the time, talk to your GP. Burnout is real and treatable. Employee assistance programmes can also offer confidential support.

If you feel overwhelmed or unsafe, please use Get help now.`,
      },
    ],
  },

  'fear-of-disappointing-people': {
    summary: 'Worrying about letting people down can lead you to overcommit, overexplain and lose sight of your own needs. Other people\'s disappointment is survivable, for them and for you.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people feel a strong fear of disappointing others: family, friends, managers, teachers or partners. They may agree to things they do not want to do, work extra hard to meet every expectation, or feel sick with worry when they think they have let someone down.

This can show up as:
- Saying yes automatically
- Over-apologising and over-explaining
- Avoiding honest conversations
- Feeling responsible for how others feel
- Replaying conversations, worrying you upset someone`,
      },
      {
        heading: 'Why it happens',
        body: `This fear often comes from experiences where disappointing someone led to criticism, anger, withdrawal of love or conflict. It can also come from cultural or family expectations, or from caring a great deal about others.

The fear protects relationships in the short term, but over time it can lead to exhaustion, resentment and a sense of losing yourself.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the fear, and name it: "I'm worried they'll be disappointed."
- Ask: what would actually happen if they were disappointed? Often, the honest answer is "they'd feel let down for a while, and then it would pass."
- Name one honest limit, kindly: "I care about this, and this is what I can manage."
- You can acknowledge their feelings without fixing them: "I know that's not what you hoped for."
- Practise small honest conversations in lower-stakes situations first.
- Notice that you are allowed to be disappointed in others sometimes, and still love them. The same is true in reverse.
- Short exercise: think of someone you love who has disappointed you in a small way. Did it end the relationship? Usually, it did not.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Disappointing someone may still feel very uncomfortable at first. The feeling usually fades with practice, and you are likely to find that most relationships can handle honest limits. If a relationship cannot handle any disappointment at all, that is important information.`,
      },
      {
        heading: 'When to look for more support',
        body: `If fear of disappointing people is causing you significant anxiety, exhaustion or difficulties in relationships, a therapist can help. If someone's reaction to disappointment makes you feel afraid or unsafe, please contact a domestic abuse service or use Get help now.`,
      },
    ],
  },

  'not-doing-enough': {
    summary: 'The feeling of never doing enough can follow you however much you do. Looking at what is genuinely essential, and counting what you already manage, can quieten it.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people go to bed thinking about everything they did not get done. However much they do, there is a constant sense that it should have been more: more productive, more helpful, more organised.

This can lead to guilt, restlessness, difficulty resting and a sense of never being good enough.`,
      },
      {
        heading: 'Why it happens',
        body: `The feeling often comes from comparing yourself with an ideal version of yourself, or with other people who seem to do it all. It can also come from very long to-do lists, workplaces or families that expect constant availability, or a belief that your worth depends on being productive.

When the standard keeps moving, "enough" is never reached, no matter how much you do.`,
      },
      {
        heading: 'Things to try',
        body: `- At the end of the day, write down what you did do, including small and invisible tasks such as caring for others, managing worries and getting through a hard day.
- Ask what is genuinely essential today. Choose two or three priorities, and treat anything beyond them as a bonus.
- Let one non-urgent task wait, on purpose, and notice what happens.
- Count basic needs as achievements. Eating, resting and looking after yourself matter, even if the list is unfinished.
- Question the standard. Who decided how much is enough? Would you expect this of someone you love?
- Short exercise: finish the sentence "Today was enough because..." even on hard days.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The habit of feeling behind can be strong, and it may keep coming back. Each time you notice it and choose to count what you did, you weaken it a little. If your load is genuinely too heavy, it may be time to drop, share or delay some of it.`,
      },
      {
        heading: 'When to look for more support',
        body: `If the feeling of never doing enough is linked to burnout, anxiety or low mood, talk to your GP or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'all-or-nothing-thinking': {
    summary: 'All-or-nothing thinking sees things as total success or total failure. Looking for the middle ground makes it easier to keep going when things are not perfect.',
    sections: [
      {
        heading: 'What is happening',
        body: `All-or-nothing thinking, also called black-and-white thinking, means seeing things in extremes: perfect or useless, success or failure, always or never. There is little room for "partly", "somewhat" or "good enough".

It can sound like:
- "If I can't do it properly, there's no point."
- "I ate one biscuit, so the whole day is ruined."
- "I made a mistake, so I'm a failure."
- "They didn't reply, so they must hate me."`,
      },
      {
        heading: 'Why it happens',
        body: `This is one of the most common thinking traps. Under stress, the mind tends to simplify things into clear categories, because it feels quicker and more certain. It can also come from perfectionism or high expectations learned early in life.

The problem is that very few things in life are truly all or nothing. Thinking this way can lead to giving up after small setbacks, harsh self-judgement, and missing the progress you are making.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the extreme words: always, never, totally, completely, ruined, perfect, useless.
- Ask: is there a middle ground? Where on a scale from 0 to 100 would this really be?
- Look for partial versions: write one rough line, do one part of the task, or take a pause without abandoning the plan.
- Replace "I've blown it" with "That didn't go to plan. What's the next small step?"
- Ask what would be useful rather than what would be perfect.
- Short exercise: draw a line from 0 to 100. Mark where you put yourself today, then where a kind friend would put you. Notice the difference.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Black-and-white thinking can feel very convincing in the moment. It helps to practise spotting it when you are calmer, so it is easier to catch when stressed. Writing thoughts down often makes the extremes easier to see.`,
      },
      {
        heading: 'When to look for more support',
        body: `If all-or-nothing thinking is linked to perfectionism, low mood, anxiety or eating difficulties, a therapist can help. CBT is particularly effective for working with thinking patterns.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'too-hard-on-yourself': {
    summary: 'Being hard on yourself can feel like it keeps you on track, but it usually wears you down. Fairer words, even if not yet kind ones, are a good place to start.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people speak to themselves far more harshly than they would ever speak to anyone else. After a mistake or a hard day, the inner voice may say "You're useless", "Why can't you just cope?" or "You always mess things up."

Being too hard on yourself can show up as harsh self-talk, difficulty accepting compliments, dwelling on mistakes, and feeling you do not deserve rest or kindness.`,
      },
      {
        heading: 'Why it happens',
        body: `Self-criticism often develops as a way of staying safe: avoiding criticism from others by getting there first, or pushing yourself to do better. Many people fear that if they are kinder to themselves, they will become lazy or careless.

Research suggests the opposite: harsh self-criticism is linked to anxiety, low mood and avoiding challenges, while a kinder approach supports motivation and learning from mistakes.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice the voice. Write down exactly what it says when you are struggling.
- If kind words feel too hard, try fair ones: "This is difficult. I made a mistake or faced a limit. I can decide what to do next without insulting myself."
- Ask what you would say to a friend who was in your situation.
- Separate the behaviour from the person: "I missed that deadline" rather than "I'm hopeless."
- Notice one thing you handled well today, however small.
- Short exercise: put a hand on your chest, take a slow breath, and say "This is hard right now, and I'm doing what I can."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Being gentler with yourself may feel unnatural or even uncomfortable at first, especially if you have been self-critical for a long time. That is normal. Keep practising with small steps. Over time, the harsh voice tends to get a little quieter.`,
      },
      {
        heading: 'When to look for more support',
        body: `If self-criticism is constant, or linked to shame, low mood or feelings of worthlessness, a therapist can help. Compassion-focused therapy is designed for this.

If you have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'overthinking-exhaustion': {
    summary: 'Overthinking can be as tiring as physical work. Giving your attention somewhere to rest, and setting limits on going over things, helps your mind recover.',
    sections: [
      {
        heading: 'What is happening',
        body: `Overthinking means going over the same thoughts again and again: replaying conversations, analysing decisions, imagining what might happen, or trying to work out why something went wrong. It can feel like trying to solve a problem, but it rarely leads anywhere.

Over time, it can leave you mentally exhausted, irritable, unable to concentrate, and struggling to sleep.`,
      },
      {
        heading: 'Why it is so tiring',
        body: `Repetitive thinking, sometimes called rumination when it is about the past and worry when it is about the future, keeps your mind and body in a state of alert. It uses attention and energy without giving the satisfaction of a decision or a solution.

Overthinking is linked to anxiety and low mood, and it tends to increase when you are tired, stressed or alone.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice when you are overthinking, and name it: "I'm going round in circles."
- Ask: is this helping me solve something, or am I just going over it?
- If there is a real problem, write down one next step and when you will do it.
- If there is not, set aside a short "thinking time" later in the day, and postpone the thought until then.
- Rest your attention on one ordinary thing: a familiar object, the view from a window, or a quiet sound.
- Do something absorbing with your hands or body, such as cooking, gardening, a puzzle, or a walk.
- Short exercise: for two minutes, describe what you can see around you in detail, out loud or in your head.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `The thoughts will probably keep coming back at first. That is expected. Each time you notice and gently redirect your attention, you are practising a skill. Over time, it becomes easier to step out of the loop sooner.`,
      },
      {
        heading: 'When to look for more support',
        body: `If overthinking takes up a lot of your day, affects your sleep or is linked to anxiety or low mood, talk to your GP or a therapist. CBT and approaches focused on rumination can help.

If your thoughts turn to harming yourself, please use Get help now.`,
      },
    ],
  },

  'saying-yes-meaning-no': {
    summary: 'Saying yes when you mean no often avoids discomfort in the moment but leads to resentment and exhaustion. A kind no is still kind.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people automatically say yes to requests, even when they do not have the time, energy or wish to do them. They may agree to extra work, social plans, favours or responsibilities, and then feel stressed, overwhelmed or resentful.

This can show up as:
- Agreeing before you have thought about it
- Feeling a sinking feeling after saying yes
- Making excuses to cancel later
- Feeling taken for granted`,
      },
      {
        heading: 'Why it happens',
        body: `Saying yes avoids the discomfort of disappointing someone or facing conflict. It can come from wanting to be liked, fear of rejection, feeling responsible for others, or habits learned in families or workplaces where saying no was not accepted.

In the long run, though, saying yes when you mean no can damage your wellbeing and even your relationships, because resentment builds.`,
      },
      {
        heading: 'Things to try',
        body: `- Buy time: "Let me check and get back to you." This gives you space to decide.
- Ask yourself: if I didn't feel guilty, would I want to do this? Do I have the time and energy?
- Try simple, kind words: "Thanks for asking, I can't this time."
- Offer a smaller yes if that fits: "I can't do all of it, but I can do this part."
- Keep it short. You do not need to give long explanations.
- Practise in low-stakes situations first.
- Short exercise: write down one request you said yes to recently but wished you had not. Write how you might have answered differently.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Saying no may feel awkward and bring guilt at first. That is normal, and it usually fades with practice. Most people respect a clear, kind no more than you might expect.

If you are worried about the consequences at work, it can help to frame it around priorities: "If I take this on, what should I deprioritise?"`,
      },
      {
        heading: 'When to look for more support',
        body: `If you find it almost impossible to say no, or it is linked to anxiety, low self-worth or burnout, a therapist can help. If saying no to someone could put you at risk, please seek support rather than confronting them alone, and use Get help now if you feel unsafe.`,
      },
    ],
  },

  'losing-motivation': {
    summary: 'Motivation often comes after action, not before it. Small wins, linked to what matters to you, can rebuild it gradually.',
    sections: [
      {
        heading: 'What is happening',
        body: `Losing motivation can feel like having no energy or interest in things you used to care about, or knowing what you need to do but being unable to start. It is common during stressful times, after setbacks, during low mood, or when goals feel too big or too far away.

It can show up as procrastination, scrolling, feeling flat, or wondering what the point is.`,
      },
      {
        heading: 'Why it happens',
        body: `Motivation depends on many things: energy, mood, interest, a sense that effort will pay off, and seeing progress. When any of these drop, motivation tends to drop too.

Waiting to feel motivated before acting often means waiting a long time. For many people, especially when mood is low, motivation follows action rather than leading it.`,
      },
      {
        heading: 'Things to try',
        body: `- Start with a tiny step: two minutes of the task, one email, one page.
- Link tasks to what matters to you. Ask: why does this matter to me? Who or what does it serve?
- Break big goals into small, visible steps, and tick them off.
- Notice small wins and give yourself credit for them.
- Change your environment: work somewhere different, or remove distractions.
- Do something with someone else, or tell someone your plan.
- Look after the basics: sleep, food, movement and daylight all affect energy.
- Short exercise: write down one small win from today, however minor.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Motivation tends to return gradually, and some days will be harder than others. If you are consistently unmotivated about almost everything, and have lost interest in things you used to enjoy, it may be a sign of low mood or burnout rather than a motivation problem.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you have lost interest in most things for more than two weeks, feel low most days, or are struggling to look after yourself, talk to your GP. These can be signs of depression, which is treatable.

If you feel hopeless or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'not-knowing-where-to-start': {
    summary: 'When a task or problem feels too big, it is hard to know where to begin. Writing it down and finding the very first step can get you moving.',
    sections: [
      {
        heading: 'What is happening',
        body: `Sometimes a task, project or life problem feels so big or unclear that you freeze. You might know something needs to happen but have no idea where to begin. This can lead to avoidance, procrastination and feeling stuck.

It is especially common with complex tasks, big life decisions, or when you are already tired or stressed.`,
      },
      {
        heading: 'Why it happens',
        body: `When a task is vague or large, your brain cannot easily see the path from here to done. This uncertainty feels uncomfortable, so the mind often avoids it.

Stress also reduces your ability to plan and break things down, making everything seem more overwhelming than it is.`,
      },
      {
        heading: 'Things to try',
        body: `1. Write it all down. Put everything about the task or problem on paper, without organising it.
2. Ask: what would "done" look like? Even a rough picture helps.
3. Find the very first physical step, something you could do in five minutes. "Open a new document", "find the phone number", "ask someone one question".
4. Do just that step.
5. Then ask: what is the next small step?

Other tips:
- Ask someone who has done something similar how they started.
- Use a worry tree: is this something I can act on now? If yes, plan the first step. If not, set it aside for now.
- Accept that the first step does not need to be the perfect one.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If you still feel stuck, the first step may still be too big. Make it smaller. Sometimes the first step is simply asking for help or information.

Starting often brings clarity that planning cannot. Once you begin, the next steps usually become easier to see.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you often feel stuck and unable to start things, it may be linked to low mood, anxiety, burnout or attention difficulties. Talk to your GP, who can explore what might help.

If you feel overwhelmed or unsafe, please use Get help now.`,
      },
    ],
  },

  'carrying-expectations': {
    summary: 'Expectations from family, culture or others can quietly shape your choices. Noticing which ones are yours, and which you carry for others, gives you more freedom.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people live with expectations from others about how they should live: what job to have, who to marry, where to live, how to behave, or what success looks like. These might come from parents, wider family, community, religion, culture, teachers or partners.

Some expectations fit well. Others can feel heavy, especially when they clash with what you want. This can show up as guilt, pressure, feeling torn, or living a life that looks right from outside but does not feel right inside.`,
      },
      {
        heading: 'Why it happens',
        body: `Expectations are often rooted in love, hope, sacrifice or tradition. People who care about you may want security, pride or belonging for you. You may also carry expectations you have absorbed over years without ever deciding they are yours.

The pull between honouring others and following your own path can be especially strong for children of immigrants, first-generation students, eldest children and people from close-knit communities.`,
      },
      {
        heading: 'Things to try',
        body: `- Write down the expectations you feel. Next to each, note where it comes from.
- Ask which ones you genuinely share, which you are unsure about, and which you do not want.
- Identify your own values. What matters most to you, whatever others think?
- Look for overlap. Sometimes you can honour a family value, such as security or community, in a way that fits your own choices.
- Talk about it where it feels safe, perhaps starting with someone who is likely to understand.
- Allow mixed feelings. You can love your family and still disagree with them.
- Short exercise: finish the sentence "If no one else's opinion mattered, I would..."`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Going against expectations can bring guilt, conflict or fear of losing belonging. These feelings are real, and decisions may take time. Small steps and honest conversations are often more sustainable than sudden big changes.`,
      },
      {
        heading: 'When to look for more support',
        body: `If expectations are causing significant distress, conflict or feelings of being trapped, a therapist, ideally one who understands your culture or background, can help you explore your options.

If you are being forced into decisions, such as marriage, or are at risk of harm, please contact a specialist service or use Get help now.`,
      },
    ],
  },

  'guilt-unfinished-tasks': {
    summary: 'Guilt about what you have not done can follow you everywhere. Deciding consciously what will wait turns vague guilt into a plan.',
    sections: [
      {
        heading: 'What is happening',
        body: `Unfinished tasks, emails, chores and promises can create a background hum of guilt. You might feel it when trying to relax, at night, or every time you see a reminder.

This guilt rarely helps you get things done. More often, it drains energy and makes it harder to start.`,
      },
      {
        heading: 'Why it happens',
        body: `Your brain tends to keep unfinished tasks active, which is why they keep popping into your mind. When there are many of them, it can feel as if you are always behind.

Guilt also often comes from unrealistic expectations of how much one person can do, or from believing that resting before everything is done is wrong.`,
      },
      {
        heading: 'Things to try',
        body: `- Write every unfinished task down, so your mind does not have to hold it.
- For each one, decide: do it, schedule it, delegate it, or let it go. A conscious decision to postpone removes much of the guilt.
- Choose one small task and finish it. Completing something brings relief.
- Tell people about delays early, rather than avoiding them.
- Accept that some things will never be finished, and that is normal.
- Notice guilt that is about unrealistic standards, and question it.
- Short exercise: pick one task to consciously "let go" this week, and notice what happens.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Guilt may still come up, especially at first. When it does, remind yourself: "I've decided when I'll deal with this." If the list is genuinely too long, it may be time to look at reducing commitments.`,
      },
      {
        heading: 'When to look for more support',
        body: `If guilt about unfinished tasks is linked to burnout, anxiety or low mood, talk to your GP or a therapist.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'trying-to-control-everything': {
    summary: 'Trying to control every outcome is exhausting and often impossible. Separating what you can influence from what you cannot frees up energy for what matters.',
    sections: [
      {
        heading: 'What is happening',
        body: `Some people feel a strong need to control situations, plans, other people's actions or outcomes. They may over-plan, check things repeatedly, find it hard to delegate, or feel very anxious when things are uncertain.

This often comes from a wish to keep yourself and others safe, but it can lead to exhaustion, tension in relationships and constant worry.`,
      },
      {
        heading: 'Why it happens',
        body: `The need for control often grows from experiences of chaos, unpredictability, loss or trauma, where being in control felt like the only way to stay safe. It is also linked to anxiety, which finds uncertainty very uncomfortable.

The difficulty is that many things, such as other people's choices, health and the future, are outside our control. Trying to control them uses a lot of energy and rarely brings lasting peace.`,
      },
      {
        heading: 'Things to try',
        body: `- Draw two circles: what you can influence (your actions, words, preparation, how you look after yourself) and what you cannot (others' choices, outcomes, the weather, the past).
- Focus your energy on the first circle.
- Choose one useful action, then pause the checking or planning.
- Notice the urge to control, and name it: "I'm feeling uncertain and trying to make it safe."
- Practise tolerating small uncertainties, such as letting someone else choose the restaurant or the route.
- Remind yourself: "I can prepare for this. I can't guarantee how it turns out."
- Short exercise: write down one thing you are trying to control. Ask what part of it is yours to influence, and what is not.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Letting go of control can raise anxiety at first. That is normal, and it usually settles as you see that things turn out okay, or that you can cope when they do not.`,
      },
      {
        heading: 'When to look for more support',
        body: `If the need for control is linked to strong anxiety, obsessive checking, or past trauma, a therapist can help. CBT is effective for anxiety and intolerance of uncertainty.

If you feel overwhelmed or unsafe, please use Get help now.`,
      },
    ],
  },

  'struggling-to-ask-for-help': {
    summary: 'Many people find it very hard to ask for help, even when they need it. Asking for one specific thing, from someone safe, is a good place to start.',
    sections: [
      {
        heading: 'What is happening',
        body: `Struggling to ask for help can look like trying to manage everything alone, saying "I'm fine" when you are not, waiting until things are very bad before reaching out, or feeling ashamed or guilty about needing support.

This is very common, especially for people who are used to being the strong one, the helper or the person others rely on.`,
      },
      {
        heading: 'Why it happens',
        body: `People may avoid asking for help because they fear being a burden, being judged, being rejected, or appearing weak. Some learned early that their needs were not welcome, or that relying on others was not safe. Cultural messages about independence and strength can add to this.

Yet most people are glad to help when asked, and asking often strengthens relationships rather than straining them.`,
      },
      {
        heading: 'Things to try',
        body: `- Ask for one specific kind of help. "Could you listen for ten minutes?" or "Could you help me decide the first step?" Specific requests are easier to say yes to.
- Choose someone safe: a person who has been kind and reliable before.
- Start small, with something low-stakes, to build confidence.
- Remember that you would likely want to help a friend in your position.
- If talking is hard, write a message instead.
- Consider professional or anonymous support, such as helplines, a GP or a therapist, if it feels easier than asking people you know.
- Short exercise: write down one thing you need help with and the name of one person you could ask.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If someone cannot help, it is not a judgement on your needs. They may be busy or struggling themselves. Try someone else, or a professional service.

Asking for help is a skill that gets easier with practice.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are struggling and do not feel able to ask anyone, please talk to your GP or a helpline. If you are in crisis or have thoughts of harming yourself, please use Get help now. You do not have to be at breaking point to deserve support.`,
      },
    ],
  },

  'life-figured-out': {
    summary: 'The pressure to have your life figured out can make every choice feel huge. Bringing the question back to this week, and to your values, makes it more manageable.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people feel they should know exactly what they want from life: the right career, relationship, home and direction. When they do not, it can bring anxiety, comparison, and a sense of being lost or behind.

This pressure often peaks in early adulthood, after leaving education, during career changes, or after big life events.`,
      },
      {
        heading: 'Why it happens',
        body: `Messages from family, school, culture and social media often suggest there is a clear path and a right time to reach each milestone. Seeing others' announcements online can make it seem as if everyone else knows what they are doing.

In reality, most people's lives involve many changes of direction, and few people have it all worked out. Uncertainty is a normal part of life, not a sign of failure.`,
      },
      {
        heading: 'Things to try',
        body: `- Bring the question back to this week. What would support your wellbeing this week? One conversation, some rest, or exploring one option is enough for now.
- Focus on values rather than a fixed plan. What matters to you: creativity, helping others, security, adventure, connection?
- Try small experiments: a short course, volunteering, talking to someone in a field you are curious about.
- Notice that most decisions can be changed later.
- Limit comparison with others' highlights online.
- Short exercise: write down three things you enjoy or care about, and one small way to include one of them this week.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Not knowing can feel uncomfortable, but it also leaves room for discovery. Many people find their direction gradually, by trying things rather than by thinking it all through first.`,
      },
      {
        heading: 'When to look for more support',
        body: `If uncertainty about your life is linked to persistent low mood, anxiety or a sense that nothing matters, talk to your GP or a therapist. A careers adviser can also help with work or study decisions.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'starting-again-after-setbacks': {
    summary: 'Setbacks are part of any change. Starting again without harshness, and making the next attempt a little easier, is what keeps progress going.',
    sections: [
      {
        heading: 'What is happening',
        body: `Whether you are building a new habit, recovering from illness, working towards a goal or managing your mental health, setbacks are normal. You might miss a week, slip back into old patterns, or face something that knocks you off course.

After a setback, it is common to feel disappointed, ashamed or tempted to give up altogether.`,
      },
      {
        heading: 'Why setbacks feel so big',
        body: `All-or-nothing thinking can turn a setback into proof that "I've failed" or "there's no point". Harsh self-criticism then makes it harder to try again.

Research on behaviour change shows that progress is rarely a straight line. Lapses are expected, and what matters most is how you respond to them.`,
      },
      {
        heading: 'Things to try',
        body: `- Name it as a setback, not a failure: "I've had a setback. That's part of change."
- Be kind to yourself. Ask what you would say to a friend in the same position.
- Look at what made it hard: tiredness, stress, an unexpected event, a plan that was too ambitious?
- Change one thing that made it hard: make the next attempt shorter, ask someone to join you, or remove one obstacle.
- Restart with the smallest version of the habit or goal.
- Notice what you have learned and what you did manage before the setback.
- Short exercise: write one sentence about what got in the way, and one small change for next time.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Starting again can feel harder than starting the first time, because disappointment is in the mix. Be patient. Each restart adds to your experience of resilience.

If setbacks keep happening in the same way, the goal or plan may need adjusting rather than more willpower.`,
      },
      {
        heading: 'When to look for more support',
        body: `If a setback has left you feeling very low or hopeless, or is linked to your mental health or substance use, please talk to your GP, therapist or a specialist service.

If you feel unsafe, please use Get help now.`,
      },
    ],
  },

  'burnout-and-exhaustion': {
    summary: 'Burnout is deep exhaustion from long-term stress without enough recovery. Recognising the signs early and reducing the load matters more than pushing through.',
    sections: [
      {
        heading: 'What is happening',
        body: `Burnout is a state of physical, emotional and mental exhaustion caused by long-term stress, often from work, caring or study. It is more than ordinary tiredness and does not go away with a weekend off.

Common signs include:
- Feeling drained most of the time
- Feeling detached, cynical or numb about things you used to care about
- Struggling to concentrate or get things done
- Irritability, poor sleep and getting ill more often
- Feeling that nothing you do makes a difference`,
      },
      {
        heading: 'Why it happens',
        body: `Burnout tends to develop when demands stay high for a long time and there is not enough support, control, reward or rest. It is not a personal weakness. It often affects conscientious, caring people who keep going long after their reserves are low.

Without enough recovery, the body's stress response stays switched on, which affects energy, mood, sleep and health.`,
      },
      {
        heading: 'Things to try',
        body: `- Notice where your energy goes. An energy audit, listing what drains you and what restores you, can show where to make changes.
- Reduce demands where you can: drop, delegate, delay or lower standards on some tasks.
- Protect recovery time each day, even short breaks without screens or work.
- Set clearer boundaries around work hours or caring time.
- Look after the basics: sleep, regular meals and gentle movement.
- Reconnect with things that give you meaning or joy outside your main source of stress.
- Talk to someone: a manager, HR, family member, carers' service or GP.
- Short exercise: list three things that drained you this week and three that helped, and choose one change.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Recovery from burnout usually takes weeks to months, not days. Small changes may not be enough if the underlying demands do not change. You may need a bigger adjustment, such as time off, reduced hours, a change of role or more help at home.

Needing that is not failure. It is a reasonable response to an unsustainable situation.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP if exhaustion is affecting your health, mood or ability to function. Burnout can overlap with depression and anxiety, which are treatable, and your GP can discuss time off if needed.

If you feel hopeless or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'quiet-confidence': {
    summary: 'Confidence does not have to be loud. Quiet confidence comes from knowing your values, keeping small promises to yourself, and acting even when you feel unsure.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people think confidence means being outgoing, certain and never nervous. But real confidence is often quieter: a steady sense that you can handle things, that your voice matters, and that you are okay even when you make mistakes.

People who struggle with confidence may avoid speaking up, doubt their decisions, seek reassurance often, or hold back from opportunities.`,
      },
      {
        heading: 'Why it is built, not found',
        body: `Confidence usually grows from experience, not before it. Each time you try something and cope, whatever the outcome, you build evidence that you can manage. Avoidance does the opposite: it protects you in the short term but keeps doubt alive.

Past criticism, comparison and perfectionism can all knock confidence. But it can be rebuilt at any age.`,
      },
      {
        heading: 'Things to try',
        body: `- Keep small promises to yourself, such as a short walk or going to bed on time. Following through builds self-trust.
- Act before you feel ready. Confidence often follows action.
- Prepare for situations that worry you, then let the preparation be enough.
- Notice and write down times you coped, including small ones.
- Speak up once in a situation where you would usually stay quiet.
- Know your values. Acting in line with what matters to you feels steadier than trying to impress.
- Short exercise: write down one thing you did this week that took a little courage.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Confidence builds slowly, and nerves may never disappear completely. That is normal; even confident people feel nervous. The goal is to act in line with what matters to you, with or without the nerves.`,
      },
      {
        heading: 'When to look for more support',
        body: `If low confidence is linked to social anxiety, low self-esteem or low mood, and is stopping you from living the life you want, a therapist can help.

If you feel hopeless or unsafe, please use Get help now.`,
      },
    ],
  },

  'future-anxiety': {
    summary: 'Worrying about the future can steal the present. Separating real problems from "what ifs", and giving worry a set time, helps you live more in today.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people worry a lot about the future: money, health, work, relationships, the world, or simply what might go wrong. Worry can feel like preparing, but it often leaves you tense and tired without changing anything.

It can show up as "what if" thoughts, difficulty enjoying the present, trouble sleeping, or constantly planning for every possibility.`,
      },
      {
        heading: 'Why it happens',
        body: `The mind is designed to look ahead for danger. When life feels uncertain, it tends to work harder, imagining possible problems to feel prepared. Unfortunately, it often treats unlikely possibilities as if they were certain.

Uncertainty is uncomfortable for most people, and worry can feel like a way of reducing it. But no amount of worrying can make the future certain.`,
      },
      {
        heading: 'Things to try',
        body: `- Ask: is this a problem I can act on now, or a "what if"?
- If it is a real problem, choose one small step and when you will take it.
- If it is a "what if", notice it, name it, and postpone it to a set worry time later in the day.
- During worry time, write worries down, then close the notebook when time is up.
- Come back to today: notice what you can see, hear and feel, or focus on what you are doing now.
- Limit news and social media if they feed your worries.
- Remind yourself of times you coped with uncertainty before.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Worry is a strong habit, so it may keep coming back. Each time you notice and gently redirect your attention, you weaken it a little. If worry about the future is linked to a specific decision, talking it through with someone can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `If worry takes up much of your day, is hard to control and has lasted for months, it may be generalised anxiety, which responds well to CBT. Talk to your GP.

If you feel hopeless about the future or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'feeling-stuck': {
    summary: 'Feeling stuck is often a sign of low energy or low mood, not laziness. Shrinking the start and tracking what helps can get things moving again.',
    sections: [
      {
        heading: 'What is happening',
        body: `Feeling stuck can mean knowing things need to change but being unable to move, or feeling flat and unmotivated about most things. You might spend a lot of time on your phone, put things off, or feel like you are waiting for something to shift.

It is common during low mood, after setbacks, during long periods of stress, or when you are not sure what you want.`,
      },
      {
        heading: 'Why it happens',
        body: `When mood and energy are low, starting anything takes more effort. Avoiding tasks brings short-term relief but often deepens the stuck feeling. Waiting for motivation to arrive tends not to work, because motivation usually follows action.

Being stuck is not forever. Small changes can start to shift things, even when they do not feel like much.`,
      },
      {
        heading: 'Things to try',
        body: `- Shrink the start. Choose something that takes two minutes: open the curtains, wash one cup, step outside.
- Choose between two small options: "Would it help more to rest or to ask for support?" Pick what is manageable now.
- Track what you do and how it feels, roughly, for a few days. Notice which activities lift your mood even slightly.
- Do more of what helps, in small amounts.
- Link activities to what matters to you, such as connection, health or learning.
- Get daylight and some movement if you can.
- Talk to someone about how you are feeling.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Progress may be slow and uneven. Some days you will manage more than others. That is normal. Each small step counts, even if your mood does not change immediately.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you have felt stuck, flat or unmotivated most days for more than two weeks, or have lost interest in most things, talk to your GP. These can be signs of depression, which is treatable.

If you feel hopeless or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'defusion-values': {
    summary: 'Fighting hard thoughts often makes them louder. Learning to step back from them, and letting your values guide what you do, can make life feel bigger than the struggle.',
    sections: [
      {
        heading: 'What is happening',
        body: `Everyone has difficult thoughts and feelings: self-doubt, worry, sadness, regret. A common response is to try to push them away, argue with them, or avoid situations that trigger them.

Acceptance and commitment therapy (ACT) suggests that this struggle often makes things worse. The more we fight a thought, the more attention it gets, and the more our lives can shrink around avoiding it.`,
      },
      {
        heading: 'Why struggling makes it louder',
        body: `When you are "fused" with a thought, it feels like the truth and tells you what to do. "I'll embarrass myself" becomes a reason not to go. Defusion means stepping back so you can see the thought as a thought: words and images in your mind, not necessarily facts or instructions.

Values are the things that matter most to you, such as kindness, learning, connection or courage. They can guide your actions even when difficult thoughts and feelings are present.`,
      },
      {
        heading: 'Things to try',
        body: `Defusion:
- Add "I'm having the thought that..." in front of a difficult thought. "I'm having the thought that I'm not good enough."
- Imagine placing each thought on a leaf floating down a stream, and watching it drift away.
- Say the thought slowly, or in a silly voice, to notice it is just words.
- Thank your mind: "Thanks, mind, for trying to protect me."

Values:
- Ask: what do I want to stand for? How do I want to treat others and myself?
- Choose one small action this week that fits a value, even if difficult thoughts come along.
- Notice that you can feel anxious and still act on what matters.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Defusion is not about making thoughts go away, and it may feel odd at first. The aim is to give the thoughts less power over what you do. With practice, many people find they can carry hard thoughts more lightly.`,
      },
      {
        heading: 'When to look for more support',
        body: `If difficult thoughts and feelings are affecting your daily life, a therapist trained in ACT or CBT can help.

If your thoughts are telling you to harm yourself, please use Get help now.`,
      },
    ],
  },

  'parenting-when-stretched-thin': {
    summary: 'Parenting while tired, stressed or short on support is hard. Feeling depleted is not the same as failing, and small changes can protect both you and your children.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many parents and carers feel stretched thin: juggling work, money, housework, children's needs and their own wellbeing, often with little time or support. You might feel irritable, guilty, exhausted, or that you are not the parent you want to be.

This can be especially hard for single parents, parents of babies or children with additional needs, parents in conflict with a co-parent, and parents dealing with their own health difficulties.`,
      },
      {
        heading: 'Why it feels like failing',
        body: `Parenting comes with high expectations, from yourself, others and social media, that rarely match real life. When you are exhausted, it is harder to be patient, playful and calm, and that can feel like failing.

Feeling depleted is a sign that you need more support and rest, not that you are a bad parent. Children benefit from parents who are good enough, not perfect, and who repair after difficult moments.`,
      },
      {
        heading: 'Things to try',
        body: `- Lower the bar where you can: simple meals, fewer activities, less tidying.
- Pause before reacting: one slow breath can make a difference.
- Repair after hard moments: "I'm sorry I shouted. I was tired, and it wasn't your fault."
- Protect a sliver of time for yourself each day, even ten minutes.
- Ask for and accept help from family, friends, school or local services.
- Share load with a partner or co-parent where possible, and try to keep conflict away from the children.
- Connect with other parents. Knowing others struggle too can ease guilt.
- Look after your basic needs: food, sleep where possible, and some movement.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Some seasons of parenting are simply hard, and no strategy will make them easy. On difficult days, focus on getting through, keeping everyone safe, and being kind to yourself.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP, health visitor or a parenting support service if you feel unable to cope, persistently low or anxious, or after having a baby. Postnatal depression and anxiety are common and treatable, and can affect any parent.

If you are worried about your safety or your child's safety, or you have thoughts of harming yourself or your child, please use Get help now or contact emergency services.`,
      },
    ],
  },

  'who-am-i-right-now': {
    summary: 'Life changes can shake your sense of who you are. Exploring your values, rather than demanding a fixed answer, can help you feel more like yourself.',
    sections: [
      {
        heading: 'What is happening',
        body: `Many people go through times when they are not sure who they are any more. This often happens during big changes, such as becoming a parent, ending a relationship, leaving a job, retiring, illness, moving country, or exploring identity, gender, sexuality or faith.

It can feel unsettling, lonely or even frightening, as if the ground has shifted.`,
      },
      {
        heading: 'Why it feels loudest during change',
        body: `Identity is not one fixed thing. It is made up of roles, relationships, values, interests and beliefs. When a big role changes or ends, it can feel as if part of you has gone too.

These times can be painful, but they can also be an opportunity to discover what really matters to you now.`,
      },
      {
        heading: 'Things to try',
        body: `- Explore rather than demand an answer. It is okay not to know yet.
- Notice what you value. Values, such as kindness, curiosity or loyalty, often travel better than roles.
- Try new things, or return to old interests, and notice how they feel.
- Write about who you were, who you are now, and who you might like to become.
- Spend time with people who accept you as you are.
- Look for communities of people going through similar changes.
- Be patient. Identity often becomes clearer through living, not just thinking.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Feeling unsure of yourself can last for a while, and that is normal during big transitions. Many people find a new sense of self forms gradually.`,
      },
      {
        heading: 'When to look for more support',
        body: `If questions about identity are causing significant distress, isolation or low mood, a therapist can help. If you are exploring gender, sexuality or other parts of your identity, affirming services and communities can offer support.

If you feel rejected, unsafe or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
  },

  'avoidance-and-exposure': {
    summary: 'Avoiding what scares you brings relief now but more fear later. Facing it gradually, one step at a time, teaches your brain that you can cope.',
    sections: [
      {
        heading: 'What is happening',
        body: `When something makes us anxious, avoiding it feels natural. You might avoid places, people, conversations, tasks or physical sensations. This brings quick relief.

The problem is that avoidance tends to keep fear going, and often makes it grow. Over time, life can become smaller as more and more things are avoided.`,
      },
      {
        heading: 'Why avoidance keeps fear alive',
        body: `When you avoid something, your brain never gets the chance to learn that it is safer than you feared, or that you can cope with the discomfort. The relief from avoiding also reinforces the habit.

Exposure, gradually and repeatedly facing feared situations, is one of the most effective ways to reduce anxiety. It works by giving your brain new learning: "I faced it, and I coped."

Safety behaviours, such as always carrying medication, avoiding eye contact, or having an escape route, can also keep fear going, because you may believe they were the only reason you were okay.`,
      },
      {
        heading: 'Things to try',
        body: `Build an exposure ladder:
1. Write down the situation you fear.
2. List smaller steps towards it, from least to most scary.
3. Rate each step from 0 to 100 for how anxious it would make you.
4. Start with a step around 30 to 40.
5. Stay in the situation until your anxiety starts to come down, or for long enough to notice what happens.
6. Repeat each step several times before moving up.

Other tips:
- Try to gradually drop safety behaviours.
- Expect anxiety to rise at first; that is part of the process.
- Celebrate each step, however small.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Exposure can feel hard and uncomfortable, especially at first. If a step is too big, add smaller steps in between. Progress often comes in waves, and it is normal to have setbacks.

It can help to work through an exposure ladder with a therapist, especially for strong fears or phobias.`,
      },
      {
        heading: 'When to look for more support',
        body: `If avoidance is limiting your life, or fears are linked to panic, phobias, social anxiety, obsessive-compulsive disorder or trauma, talk to your GP or a therapist. CBT with exposure is highly effective for these.

Do not use exposure for situations that are genuinely dangerous. If you feel unsafe, please use Get help now.`,
      },
    ],
  },
};
