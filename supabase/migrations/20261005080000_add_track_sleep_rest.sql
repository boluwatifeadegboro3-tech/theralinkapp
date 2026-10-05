-- New Library track: Sleep & Rest. Second track in the Library expansion
-- (see 20261005070000 for the depression track and the shared rationale).
-- CBT-for-insomnia (CBT-I) informed psychoeducation: sleep drive and
-- circadian rhythm basics, common disruptors, wind-down routines, and
-- working with a racing mind at night.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags) VALUES (
  '4bd3376e-44d2-4d01-9a9a-cb1036300e7c',
  'Sleep & Rest',
  'Understand how sleep actually works, what gets in its way, and how to build a wind-down routine and a quieter mind at night.',
  'book-open',
  'By the end of this track you will understand your own sleep patterns, have a practical wind-down routine, and have real tools for a mind that will not settle at night.',
  ARRAY['sleep', 'rest', 'mental health basics']
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  'd8c85802-addf-46a1-9e64-c0a818942beb',
  '4bd3376e-44d2-4d01-9a9a-cb1036300e7c',
  'Why Sleep Works the Way It Does',
  1,
  'published',
  'evening',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Two Systems That Control Sleep",
      "content": "Sleep is governed mainly by two systems working together.\n\nThe first is sleep drive, a pressure that builds the longer you are awake, similar to hunger building between meals. The second is the circadian rhythm, an internal clock that signals alertness and sleepiness at roughly the same times each day, based mostly on light exposure.\n\nWhen these two systems are aligned, falling asleep feels natural. When they are out of sync, for example from irregular sleep times or too much light in the evening, sleep becomes harder even when you are tired.\n\nUnderstanding these two systems explains why consistency often matters more than total hours in bed."
    },
    {
      "number": 2,
      "title": "What Sleep Drive Actually Is",
      "content": "Sleep drive builds from the moment you wake up. The longer you are awake, the stronger the pressure to sleep becomes.\n\nNaps, especially long or late ones, release some of this pressure, which can make it harder to fall asleep later. This is not a moral failing; it is simply how the system works.\n\nIf falling asleep at night is difficult, one of the most reliable levers is protecting sleep drive during the day: staying awake until a consistent bedtime, and keeping naps short and early if used at all.",
      "exercise": {
        "name": "Track Your Drive",
        "purpose": "Notice how daytime choices affect nighttime sleepiness.",
        "instructions": [
          "Note your wake-up time today.",
          "Note any naps, including length and time of day.",
          "Tonight, notice how sleepy you feel at your usual bedtime.",
          "Compare this to a day without naps."
        ]
      }
    },
    {
      "number": 3,
      "title": "The Circadian Rhythm and Light",
      "content": "The circadian rhythm is strongly influenced by light, particularly morning light and evening light.\n\nBright light in the morning helps set the clock toward daytime alertness. Bright light, especially blue-toned light from screens, in the evening can delay the signal to feel sleepy.\n\nThis does not mean screens must be avoided entirely. It means the timing and brightness of light exposure is one of the more controllable factors in sleep difficulty, and adjusting it is often more effective than most people expect."
    },
    {
      "number": 4,
      "title": "Why Consistency Matters More Than Hours",
      "content": "A fixed wake-up time, even on days off, is one of the strongest tools for stable sleep. This is more effective for most people than trying to force a fixed bedtime, because bedtime naturally shifts with how much sleep drive has built up.\n\nIrregular wake times confuse the circadian rhythm in a way similar to jet lag, even without travel. This is sometimes called social jet lag, and it is a common hidden contributor to poor sleep quality.\n\nPicking one wake-up time and holding it, even imperfectly, tends to improve sleep more than most other single changes.",
      "exercise": {
        "name": "Pick One Wake Time",
        "purpose": "Anchor your circadian rhythm with a consistent wake-up time.",
        "instructions": [
          "Choose one realistic wake-up time.",
          "Commit to it for the next seven days, weekends included.",
          "Allow bedtime to vary naturally based on tiredness.",
          "Notice any change in how sleep feels by the end of the week."
        ]
      }
    },
    {
      "number": 5,
      "title": "Why Lying Awake Can Make Things Worse",
      "content": "Lying in bed awake, especially while frustrated, teaches the brain to associate the bed with wakefulness and distress rather than sleep.\n\nOver time, this association can make the bed itself a trigger for alertness, even when genuinely tired. This is one reason insomnia can persist even after the original cause has passed.\n\nA common recommendation, used carefully, is to get out of bed after roughly twenty minutes of being unable to sleep, do something calm and low-stimulation elsewhere, and return to bed only when sleepy again."
    },
    {
      "number": 6,
      "title": "Common Sleep Myths",
      "content": "Myth: Everyone needs exactly eight hours.\nReality: Sleep needs vary by person, typically between seven and nine hours for adults.\n\nMyth: Lying still with eyes closed is almost as good as sleeping.\nReality: Rest without sleep provides some benefit but does not replace sleep itself.\n\nMyth: Catching up on weekends fixes weekday sleep debt.\nReality: It helps somewhat, but it also disrupts the circadian rhythm, often making the following week harder.\n\nMyth: Alcohol helps sleep.\nReality: Alcohol can bring on sleep faster but fragments it later in the night, reducing overall quality."
    },
    {
      "number": 7,
      "title": "Building a Realistic Picture of Your Sleep",
      "content": "Before changing anything, it helps to see your actual sleep pattern clearly, rather than relying on how bad it felt in the moment, which tends to be an unreliable guide.\n\nA short sleep log over several nights, bedtime, approximate time asleep, wake-ups, and wake time, gives a more accurate picture to work from.\n\nThe modules ahead cover common disruptors to sleep, building a wind-down routine, and working with a mind that will not quiet down at night.",
      "exercise": {
        "name": "Start a Sleep Log",
        "purpose": "Build an accurate picture of your current sleep pattern.",
        "instructions": [
          "Each morning this week, write down last night bedtime.",
          "Estimate roughly how long it took to fall asleep.",
          "Note any wake-ups during the night.",
          "Write down your final wake time."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '53cd02d7-7dcb-4d78-a8e4-135ed950e6eb',
  '4bd3376e-44d2-4d01-9a9a-cb1036300e7c',
  'What Disrupts Sleep',
  2,
  'published',
  'evening',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Caffeine Lasts Longer Than Expected",
      "content": "Caffeine has a half-life of roughly five to six hours, meaning half of an afternoon cup is often still active in the body at bedtime.\n\nSensitivity to caffeine varies significantly between people, which is part of why advice on cutoff times differs so much.\n\nA practical approach is to track your own afternoon caffeine intake against how sleep feels that night, rather than relying on a generic rule, and adjust your personal cutoff based on what you observe."
    },
    {
      "number": 2,
      "title": "Alcohol and Fragmented Sleep",
      "content": "Alcohol is sedating, which is why it can feel like it helps with falling asleep. But as it is metabolized overnight, it tends to cause lighter, more fragmented sleep in the second half of the night.\n\nThis often shows up as waking in the early hours and struggling to fall back asleep, without an obvious cause.\n\nReducing alcohol close to bedtime, even without stopping entirely, is one of the more effective and underused adjustments for sleep quality."
    },
    {
      "number": 3,
      "title": "Screens, Stimulation, and the Evening",
      "content": "The issue with screens before bed is only partly about light. It is also about mental stimulation: scrolling, news, or emotionally engaging content can keep the mind alert well past the point of physical tiredness.\n\nA useful test is not whether a screen is used, but what state of mind it leaves you in. Calm, low-stimulation content is less disruptive than content that sparks strong reactions, worry, or prolonged focus.\n\nThe next module covers building a wind-down routine that works with this, rather than relying on willpower alone.",
      "exercise": {
        "name": "Evening Content Check",
        "purpose": "Notice how different evening activities affect your mental state before bed.",
        "instructions": [
          "Notice what you did in the hour before trying to sleep last night.",
          "Rate how calm or activated you felt afterward, from 1 to 10.",
          "Tonight, try a lower-stimulation alternative and compare."
        ]
      }
    },
    {
      "number": 4,
      "title": "Stress and the Nervous System at Night",
      "content": "Unresolved stress from the day often surfaces at night, when there are fewer distractions to keep it at bay.\n\nThis is not random. The nervous system uses quiet moments to process what was pushed aside during a busy day, which is part of why racing thoughts commonly appear right at bedtime.\n\nAddressing stress earlier in the day, even briefly, often reduces how much surfaces at night. This is covered in more detail in the final module of this track."
    },
    {
      "number": 5,
      "title": "Irregular Schedules and Shift Patterns",
      "content": "Irregular work hours, shift work, or inconsistent daily routines put real strain on the circadian rhythm, independent of how disciplined someone is about sleep habits.\n\nIf a fully consistent schedule is not possible, the next best option is often protecting as much consistency as the situation allows, for example a stable wind-down routine even when the clock time varies.\n\nThis is a situation where sleep difficulty is not a personal failing but a predictable result of circumstances, and self-criticism about it is rarely accurate or useful."
    },
    {
      "number": 6,
      "title": "Physical Discomfort and Environment",
      "content": "Temperature, noise, light, and an uncomfortable mattress or pillow are easy to overlook but have a real, measurable effect on sleep quality.\n\nA cooler room, roughly sixteen to nineteen degrees Celsius for most people, tends to support sleep better than a warm one, because body temperature naturally drops as part of falling asleep.\n\nSmall environmental changes, blackout curtains, earplugs, adjusting room temperature, often produce noticeable improvement with very little effort.",
      "exercise": {
        "name": "One Environment Fix",
        "purpose": "Make one concrete change to your sleep environment.",
        "instructions": [
          "Identify one environmental factor that might disrupt your sleep: light, noise, or temperature.",
          "Make one small change tonight to address it.",
          "Notice any difference tomorrow morning."
        ]
      }
    },
    {
      "number": 7,
      "title": "Putting the Pieces Together",
      "content": "Most sleep difficulty comes from a combination of factors, not one single cause: some caffeine too late, an inconsistent wake time, a stimulating evening, and unresolved stress can all stack together.\n\nRather than trying to fix everything at once, it is usually more effective to address one or two factors that seem most relevant to your own pattern, based on what you noticed in your sleep log.\n\nThe next module turns to building an evening routine that supports sleep more reliably.",
      "exercise": {
        "name": "Identify Your Top Factor",
        "purpose": "Choose the single most relevant disruptor to address first.",
        "instructions": [
          "Review the disruptors covered in this module.",
          "Identify the one most present in your own routine.",
          "Choose one specific change to make this week."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '424d0a55-0273-477d-95c2-bb6aa4ce067d',
  '4bd3376e-44d2-4d01-9a9a-cb1036300e7c',
  'Building a Wind-Down Routine',
  3,
  'published',
  'evening',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why a Routine Signals Safety to the Body",
      "content": "A consistent wind-down routine works partly through repetition: doing the same sequence of calm activities each night teaches the nervous system to associate that sequence with approaching sleep.\n\nThis is similar to how a young child learns a bedtime routine, the specific steps matter less than the consistency and predictability of the pattern.\n\nAn effective routine does not need to be elaborate. It needs to be repeatable most nights, and calm rather than stimulating."
    },
    {
      "number": 2,
      "title": "Choosing a Start Time",
      "content": "A wind-down routine works best when it starts thirty to sixty minutes before the intended bedtime, giving the body time to shift out of daytime alertness gradually.\n\nStarting too late often means trying to fall asleep while still mentally and physically activated. Starting earlier gives the circadian and stress-response systems time to settle.\n\nPicking a specific start time, and treating it as seriously as an appointment, makes the routine far more likely to actually happen.",
      "exercise": {
        "name": "Set a Start Time",
        "purpose": "Give your wind-down routine a fixed, protected starting point.",
        "instructions": [
          "Choose a wind-down start time, thirty to sixty minutes before bed.",
          "Set a reminder if useful.",
          "Tonight, begin your routine at that time, even briefly."
        ]
      }
    },
    {
      "number": 3,
      "title": "What Belongs in a Wind-Down Routine",
      "content": "Useful elements for a wind-down routine include: dimming lights, a warm shower or bath, light stretching, reading something calm, or a brief written reflection on the day.\n\nWhat to avoid: intense exercise, emotionally charged conversations, work tasks, and bright or stimulating screens.\n\nThe goal is a gradual step down in both physical and mental activation, not an abrupt switch from busy to asleep."
    },
    {
      "number": 4,
      "title": "A Brain Dump Before Bed",
      "content": "A common reason sleep is delayed is a mind still holding onto unfinished tasks or unresolved thoughts from the day.\n\nWriting these down before bed, a brief list of tasks, worries, or thoughts, gives the mind permission to let them go for the night, since they are now recorded somewhere outside your head.\n\nThis does not need to be long or organized. A few lines are often enough to notably reduce racing thoughts at bedtime.",
      "exercise": {
        "name": "Evening Brain Dump",
        "purpose": "Offload unfinished thoughts before trying to sleep.",
        "instructions": [
          "Keep paper or notes nearby during your wind-down.",
          "Write down anything on your mind: tasks, worries, reminders.",
          "Do not try to solve anything, just record it.",
          "Set it aside once written."
        ]
      }
    },
    {
      "number": 5,
      "title": "The Bed Is Only For Sleep",
      "content": "Using the bed for work, scrolling, or watching shows weakens the association between bed and sleep over time.\n\nWhere possible, reserving the bed for sleep, and intimacy, helps the brain treat getting into bed as a strong cue for sleep rather than one activity among many.\n\nThis single change, used consistently, is one of the more effective adjustments in sleep research, even though it can feel inconvenient at first."
    },
    {
      "number": 6,
      "title": "Handling an Imperfect Night",
      "content": "Some nights the routine will not happen, or sleep will not come easily despite doing everything right. This is normal and does not mean the approach has failed.\n\nOne disrupted night rarely causes lasting harm. The problems usually come from how a bad night is handled afterward: anxious anticipation of the next night, or compensating heavily the following day, which can disrupt the pattern further.\n\nTreating an occasional bad night as just one data point, not a crisis, protects the overall pattern."
    },
    {
      "number": 7,
      "title": "Making the Routine Sustainable",
      "content": "A wind-down routine only works if it is realistic enough to repeat most nights. An elaborate routine that is abandoned after a week helps less than a simple one that continues for months.\n\nStart with two or three elements, not an entire checklist. Add more only if the simple version becomes consistent first.\n\nThe final module in this track addresses what to do when the mind specifically will not quiet down, even with a good routine in place.",
      "exercise": {
        "name": "Simplify to Three",
        "purpose": "Build a wind-down routine realistic enough to actually keep.",
        "instructions": [
          "Choose three elements for your wind-down routine.",
          "Write them down in order.",
          "Try this exact sequence for the next three nights."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '3dfa11da-b98f-45da-9bf8-27707d7904a3',
  '4bd3376e-44d2-4d01-9a9a-cb1036300e7c',
  'When the Mind Will Not Quiet Down',
  4,
  'published',
  'evening',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why Trying Harder to Sleep Backfires",
      "content": "Sleep is not something that can be forced through effort. In fact, actively trying hard to fall asleep tends to increase alertness, the opposite of what is needed.\n\nThis creates a frustrating pattern: the harder you try, the more awake you feel, which increases frustration, which increases alertness further.\n\nThe more effective stance is often one of passive willingness rather than active effort, allowing sleep to come rather than forcing it."
    },
    {
      "number": 2,
      "title": "Racing Thoughts and the Spotlight Effect",
      "content": "At night, with fewer distractions, thoughts that were manageable during the day can feel much larger and more urgent. This is sometimes called the spotlight effect: the same thought receives far more attention in a quiet, dark room than it did during a busy day.\n\nRecognizing this pattern does not make racing thoughts disappear, but it does help separate how urgent a thought feels at 2am from how urgent it actually is.\n\nMany concerns that feel critical at night look considerably smaller again by morning."
    },
    {
      "number": 3,
      "title": "The Twenty-Minute Rule",
      "content": "If lying awake for roughly twenty minutes without sleep, getting out of bed and doing something calm elsewhere, then returning when sleepy, helps prevent the bed from becoming associated with frustration and wakefulness.\n\nThis can feel counterintuitive, since leaving a warm bed seems like the opposite of what should help. But over time, it protects the bed-sleep association covered in the previous module, which matters more for long-term sleep quality than any single night.",
      "exercise": {
        "name": "Plan Your Twenty-Minute Response",
        "purpose": "Decide in advance what to do if sleep does not come.",
        "instructions": [
          "Choose one calm, low-stimulation activity for if you cannot sleep.",
          "Keep it ready, book nearby, or a notepad.",
          "If needed tonight, use it after roughly twenty minutes awake."
        ]
      }
    },
    {
      "number": 4,
      "title": "Paradoxical Intention",
      "content": "A technique used in some sleep therapies is paradoxical intention: intentionally trying to stay awake rather than trying to fall asleep.\n\nThis removes the pressure and anxiety tied to forcing sleep, which is often what was blocking it in the first place. Some people fall asleep faster specifically because they stop trying to make it happen.\n\nThis will not suit everyone, but it illustrates a broader point: reducing the pressure around sleep often helps more than increasing the effort toward it."
    },
    {
      "number": 5,
      "title": "A Simple Breathing Pattern for Bedtime",
      "content": "Slow, extended-exhale breathing activates the parasympathetic nervous system, the body calming response, and can be used quietly while lying in bed without needing to get up.\n\nThis is not about controlling thoughts directly. It works on the body first, which often brings the mind down with it.\n\nUsed consistently, even a few minutes of slow breathing before attempting sleep can measurably reduce the time it takes to fall asleep.",
      "exercise": {
        "name": "Extended Exhale for Sleep",
        "purpose": "Calm the nervous system through breath rather than willpower.",
        "instructions": [
          "Lying in bed, inhale gently through the nose for a count of four.",
          "Exhale slowly through the mouth for a count of six or more.",
          "Repeat for five to ten breaths.",
          "Let your mind wander without forcing focus."
        ]
      }
    },
    {
      "number": 6,
      "title": "When Worry Needs Daytime Attention",
      "content": "If the same worries return every night, the real solution may not be a nighttime technique at all, but giving that worry proper attention during the day.\n\nSetting aside a short, specific worry time earlier in the day, writing out the concern and any possible next steps, can reduce how much it resurfaces at night, because the mind has already had a chance to process it.\n\nThis does not resolve every worry, but it often reduces how much weight it carries specifically at bedtime."
    },
    {
      "number": 7,
      "title": "Bringing the Track Together",
      "content": "This track has covered how sleep drive and the circadian rhythm work together, common disruptors like caffeine, alcohol, and irregular schedules, how to build a realistic wind-down routine, and specific tools for a mind that will not settle.\n\nSleep rarely improves overnight. Small, consistent changes, a steady wake time, a simple routine, and a calmer relationship with wakeful nights, tend to produce real improvement over several weeks.\n\nIf sleep difficulty continues to significantly affect daily life despite these changes, it is worth discussing with a therapist or doctor, since some sleep difficulties benefit from more structured, individual support.",
      "exercise": {
        "name": "Your Next Small Step",
        "purpose": "Choose one concrete change to carry forward from this track.",
        "instructions": [
          "Review the ideas across all four modules in this track.",
          "Choose the single change that feels most relevant to you.",
          "Commit to trying it consistently for the next two weeks."
        ]
      }
    }
  ]
}'
);
