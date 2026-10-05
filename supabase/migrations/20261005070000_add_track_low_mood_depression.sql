-- New Library track: Understanding Low Mood & Depression. Part of expanding
-- the Tracks/Modules library well past its prior ~3-module ceiling, using
-- the already-proven rich "lessons" JSON format (see the earlier migrations
-- 20260101233324 through 20260102002329, which converted 9 existing modules
-- to this format). Non-diagnostic, CBT/behavioral-activation-informed
-- psychoeducation. The track name deliberately contains "depression" so it
-- is picked up by TrackDetailView.tsx's isDepressionTrack() keyword match,
-- which automatically shows the existing crisis/safety banner pointing to
-- /get-help — no code change needed for that.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags) VALUES (
  '95500f7b-5764-466e-8e67-c5f6a6de0310',
  'Understanding Low Mood & Depression',
  'A grounded look at what low mood and depression actually are, why they keep themselves going, and the small, concrete steps that genuinely help.',
  'brain',
  'By the end of this track you will understand the cycle that keeps depression going, and have a set of small, specific actions you can use on the days it is hardest to start.',
  ARRAY['depression', 'low mood', 'mental health basics']
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  'f20b4286-7a54-4a09-b53b-bb68c14617db',
  '95500f7b-5764-466e-8e67-c5f6a6de0310',
  'What Low Mood and Depression Actually Are',
  1,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "The Difference Between Sadness and Depression",
      "content": "Sadness is an emotion. It arrives in response to something, it is felt fully, and it passes.\n\nDepression is different. It is not one feeling but a state that colors everything: energy, motivation, concentration, sleep, appetite, and the way the past and future are seen.\n\nSadness says this hurts.\nDepression says nothing matters.\n\nA person can be depressed without feeling sad at all. Some people describe depression as numbness, or as a heaviness with no clear emotion attached to it.\n\nThis distinction matters because treating depression like ordinary sadness, something to simply wait out, often does not work. Depression usually needs active steps, not just time."
    },
    {
      "number": 2,
      "title": "How Depression Affects the Body, Not Just the Mind",
      "content": "Depression is not purely psychological. It has real physical effects.\n\nCommon physical signs include:\n\nChanges in sleep, too much or too little\nChanges in appetite\nFatigue that rest does not fix\nSlowed movement or speech\nUnexplained aches or digestive changes\n\nThese are not signs of weakness or laziness. They reflect real changes in how the nervous system and body are functioning.\n\nRecognizing depression as a whole-body state, not just a mood, makes it easier to respond to with the right kind of care rather than self-criticism.",
      "exercise": {
        "name": "Body Check-In",
        "purpose": "Notice how low mood is showing up physically, not just emotionally.",
        "instructions": [
          "Pause and scan your body from head to feet.",
          "Notice tension, heaviness, or fatigue without judging it.",
          "Name one physical sensation out loud or in writing.",
          "Ask: has this changed since my mood changed?"
        ]
      }
    },
    {
      "number": 3,
      "title": "Why Depression Lies About Motivation",
      "content": "One of the most common depression traps is waiting to feel motivated before acting.\n\nDepression often removes motivation first and only returns it after action has already started. This means waiting for motivation can mean waiting indefinitely.\n\nThe more accurate order is usually: small action, then a small shift in mood, then a little more motivation.\n\nThis is uncomfortable because it means acting while still feeling nothing. But it is also the most reliable way out of a depressive low, because it does not depend on a feeling that depression is actively suppressing."
    },
    {
      "number": 4,
      "title": "The Role of Energy in Depression",
      "content": "Depression often reduces available energy to a fraction of what it normally is.\n\nThis changes what a reasonable day looks like. Tasks that used to take no thought, replying to a message, making a meal, taking a shower, can require real effort.\n\nThe goal during a depressive period is not to push through at a normal pace. It is to work with a smaller energy budget without judging it as laziness.\n\nThinking in terms of energy, not willpower, reduces the shame that often makes depression worse.",
      "exercise": {
        "name": "Energy Budget",
        "purpose": "Set realistic expectations based on actual available energy today.",
        "instructions": [
          "Rate your energy today from 1 to 10.",
          "List one task that fits that number, not your usual standard.",
          "Do only that task.",
          "Notice that completing it still counts, even if it is small."
        ]
      }
    },
    {
      "number": 5,
      "title": "Depression and Time Distortion",
      "content": "Depression changes how time feels. A bad day can feel like it will never end. A low period can feel permanent, even when it is not.\n\nThis is a known feature of depression, not an accurate forecast. The nervous system in a depressed state is poor at imagining things improving, because depression suppresses the systems involved in anticipating reward.\n\nIt helps to treat statements like this will always feel this way as a symptom to notice, not a fact to believe. Depression narrows the sense of time; it does not predict the future."
    },
    {
      "number": 6,
      "title": "Common Myths About Depression",
      "content": "A few common myths make depression harder to manage:\n\nMyth: Depression means being sad all the time.\nReality: Numbness, irritability, and physical fatigue are just as common as sadness.\n\nMyth: People with depression just need to think positively.\nReality: Depression is a real shift in brain and body functioning, not a thinking error alone.\n\nMyth: If someone can still function, they are not really depressed.\nReality: Many people manage work and family while depressed. Functioning does not rule it out.\n\nMyth: Depression always needs a reason.\nReality: Depression can appear without an obvious trigger.\n\nUnlearning these myths reduces the extra layer of guilt that often sits on top of depression itself."
    },
    {
      "number": 7,
      "title": "What Recovery From Depression Actually Looks Like",
      "content": "Recovery from depression is rarely a straight line. It usually looks like a slow widening of good days and a shortening of bad ones, with setbacks along the way.\n\nProgress often shows up first in small, boring ways: getting up slightly earlier, replying to one message, eating something without forcing it. These are not small. They are the early signs of the cycle loosening its grip.\n\nThe modules ahead in this track focus on two things that reliably help: breaking the cycle that keeps depression going, and taking small, concrete actions even without motivation.",
      "exercise": {
        "name": "One Small Sign",
        "purpose": "Build awareness of early, easy-to-miss signs of improvement.",
        "instructions": [
          "Think of the last few days.",
          "Name one moment, however small, that was slightly easier than expected.",
          "Write it down.",
          "Keep this list and add to it over the coming weeks."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  'd5f85852-5c32-4377-b10c-23432f7542df',
  '95500f7b-5764-466e-8e67-c5f6a6de0310',
  'The Cycle That Keeps Depression Going',
  2,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "The Withdrawal Trap",
      "content": "When low mood hits, the instinct is often to withdraw: cancel plans, stop replying to messages, stay in bed longer.\n\nWithdrawal brings short-term relief. It also removes the exact things, activity, contact, structure, that normally support mood.\n\nThis creates a trap: the behavior that feels protective in the moment is often what keeps the low mood going longer than it needed to.\n\nNoticing this pattern is the first step. The aim is not to stop withdrawing completely overnight, but to see it clearly enough to make a different choice sometimes."
    },
    {
      "number": 2,
      "title": "How Avoidance Deepens Depression",
      "content": "Avoidance is not only about big decisions. It shows up in small ways: leaving messages unread, letting tasks pile up, skipping meals because deciding what to eat feels like too much.\n\nEach avoided task can feel like a small relief. But avoided tasks do not disappear. They accumulate, and the growing pile becomes its own source of dread.\n\nThis is why avoidance often makes depression worse over time, even though every single act of avoidance felt easier in the moment it happened.",
      "exercise": {
        "name": "Name One Avoided Thing",
        "purpose": "Build awareness of what is quietly piling up.",
        "instructions": [
          "List one task you have been avoiding.",
          "Notice any relief tied to avoiding it.",
          "Notice any weight it is adding by being unfinished.",
          "Decide on the smallest possible first step toward it, not the whole task."
        ]
      }
    },
    {
      "number": 3,
      "title": "The Rumination Loop",
      "content": "Rumination is repetitive, circular thinking about problems, mistakes, or feelings, without reaching any new insight or action.\n\nIt often feels productive, like problem-solving, but it rarely is. Depression-linked rumination tends to loop over the same ground: why do I feel this way, what is wrong with me, why cannot I just get better.\n\nRumination keeps attention locked inward and away from the present moment, which both maintains low mood and blocks the kind of action that would actually help.\n\nInterrupting rumination is not about forcing positive thoughts. It is about shifting attention toward something concrete and present."
    },
    {
      "number": 4,
      "title": "Why Rest Can Backfire",
      "content": "Rest is necessary, but in depression, rest can tip into something else: extended time in bed, scrolling for hours, or sleeping far more than the body needs.\n\nThis kind of rest often leaves people feeling worse, not better, because it removes the activity and light exposure that support mood regulation.\n\nA useful distinction: restorative rest leaves you with slightly more capacity. Depressive withdrawal leaves you with less. Noticing which one is happening helps decide whether to lean into the rest or gently interrupt it.",
      "exercise": {
        "name": "Rest Check",
        "purpose": "Distinguish restorative rest from depressive withdrawal.",
        "instructions": [
          "After resting, ask: do I feel slightly more capable, or slightly more stuck?",
          "If more stuck, choose one small action to do next, even a short walk to another room.",
          "If more capable, continue resting without guilt."
        ]
      }
    },
    {
      "number": 5,
      "title": "The Role of Isolation",
      "content": "Depression often tells people that others would rather not be bothered, or that there is nothing worth saying. This leads to pulling away from contact at exactly the point contact would help most.\n\nIsolation removes a key source of perspective. Other people often notice changes, strengths, and options that are hard to see from inside a depressive state.\n\nReaching out does not need to be a long conversation. A short message, a brief call, or simply being in the same room as someone else can be enough to interrupt the isolating pull of depression."
    },
    {
      "number": 6,
      "title": "How Depression Reinforces Itself",
      "content": "Put together, withdrawal, avoidance, rumination, excess rest, and isolation form a self-reinforcing loop:\n\nLow mood leads to withdrawal.\nWithdrawal leads to fewer positive experiences.\nFewer positive experiences confirm the belief that nothing helps.\nThat belief deepens the low mood.\n\nEach part of the cycle makes the others more likely. This is why depression can feel so stuck: it is not one problem but a loop of several reinforcing each other.\n\nThe way out is not to break the entire cycle at once. It is to interrupt it at one point, consistently, until the loop loosens.",
      "exercise": {
        "name": "Map Your Cycle",
        "purpose": "See your own personal version of the cycle clearly.",
        "instructions": [
          "Write down what you tend to do when low mood starts.",
          "Write down what usually happens next.",
          "Circle the single step that feels most possible to change first."
        ]
      }
    },
    {
      "number": 7,
      "title": "Breaking One Link in the Cycle",
      "content": "You do not need to fix everything to interrupt this cycle. Changing one link is often enough to start loosening the whole loop.\n\nPossible single changes include: replying to one message, stepping outside for five minutes, eating something even without appetite, or setting a short time limit on rest.\n\nThe next module focuses specifically on small, concrete actions that counteract depression, the practical side of interrupting this cycle on the days it matters most.",
      "exercise": {
        "name": "Pick One Link",
        "purpose": "Choose a single, specific point to interrupt the cycle today.",
        "instructions": [
          "From your cycle map, choose one link to change today.",
          "Make it as small as possible.",
          "Do it once, today, without expecting it to fix everything."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '921146ab-d697-4fb1-a35b-c275345999c3',
  '95500f7b-5764-466e-8e67-c5f6a6de0310',
  'Small Actions That Counteract Depression',
  3,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why Action Comes Before Motivation",
      "content": "Behavioral activation is one of the most well-supported approaches to depression. Its core idea is simple: action usually has to come before motivation, not after.\n\nDepression suppresses the brain systems involved in anticipating reward, which is part of why nothing sounds appealing in advance. But many people find that once an activity is actually underway, some enjoyment or relief does appear, even if it was not expected beforehand.\n\nThis is why waiting to feel like doing something often fails. The feeling tends to arrive during or after the action, not before it."
    },
    {
      "number": 2,
      "title": "Choosing Achievable Actions",
      "content": "The actions that help most in depression are specific and small enough to actually complete.\n\nVague goals like be more active or get my life together are too large to act on directly. Specific actions like walk to the end of the street or wash one dish are concrete enough to start.\n\nA useful test: if an action feels overwhelming to imagine, it is too big for right now. Shrink it until it feels almost too small to matter, then do that instead.",
      "exercise": {
        "name": "Shrink the Task",
        "purpose": "Make a goal small enough to actually complete today.",
        "instructions": [
          "Name one thing you want to do but have been avoiding.",
          "Cut it down to a version that takes under five minutes.",
          "Do only that smaller version.",
          "Notice that it still counts as progress."
        ]
      }
    },
    {
      "number": 3,
      "title": "Mastery and Pleasure Activities",
      "content": "Behavioral activation distinguishes between two kinds of activities: mastery activities, which give a sense of accomplishment, and pleasure activities, which give a sense of enjoyment.\n\nDepression tends to reduce both. Rebuilding mood often means intentionally including a mix of each, rather than waiting for either to happen naturally.\n\nA mastery activity might be finishing a small task. A pleasure activity might be listening to a favorite song or stepping outside briefly. Neither needs to be large to count.",
      "exercise": {
        "name": "One of Each",
        "purpose": "Balance accomplishment and enjoyment in a low-energy day.",
        "instructions": [
          "Choose one small mastery activity, something you can finish.",
          "Choose one small pleasure activity, something mildly enjoyable.",
          "Do both today, in any order.",
          "Notice which felt easier to start."
        ]
      }
    },
    {
      "number": 4,
      "title": "Scheduling Instead of Waiting",
      "content": "Leaving activity to how I feel usually means it does not happen in depression, because the feeling of wanting to do it rarely arrives first.\n\nScheduling activities in advance, even loosely, removes the need to decide in the moment. A simple plan like after lunch, I will step outside for five minutes removes the decision point where depression usually wins.\n\nThe schedule does not need to be followed perfectly. Its purpose is to lower the barrier to starting, not to create a new source of pressure."
    },
    {
      "number": 5,
      "title": "Starting Absurdly Small",
      "content": "When energy is very low, even a shrunk task can feel too big. In that case, go smaller than seems reasonable.\n\nInstead of clean the kitchen, try put one item away.\nInstead of go for a walk, try put on shoes and open the door.\nInstead of reply to messages, try open one message.\n\nStarting absurdly small often creates enough momentum to continue. And if it does not, the smaller version was still completed, which matters on a day when very little feels possible.",
      "exercise": {
        "name": "The Absurdly Small Step",
        "purpose": "Lower the starting bar until action becomes possible.",
        "instructions": [
          "Pick a task you are avoiding.",
          "Shrink it until it feels almost silly, like open the laptop, not do the work.",
          "Do only that tiny step.",
          "Stop there if nothing more feels possible. That is still a success."
        ]
      }
    },
    {
      "number": 6,
      "title": "Movement and Mood",
      "content": "Physical movement, even brief and gentle, is one of the more consistently helpful actions for low mood. It does not need to be exercise in the traditional sense.\n\nStanding up, stretching, walking to another room, or stepping outside for a few minutes can shift both energy and mood slightly. The effect is usually modest, not dramatic, but it is real and it adds up.\n\nThe goal is not fitness. It is interrupting stillness, which depression often deepens."
    },
    {
      "number": 7,
      "title": "Tracking What Actually Helps",
      "content": "It is easy to assume nothing helps when depressed, because depression itself distorts memory toward the negative. Tracking small actions and their effects counters this distortion with real evidence.\n\nA simple log, what I did and how I felt before and after, builds a personal record of what actually shifts mood, even slightly. Over time this becomes a more reliable guide than memory alone.\n\nThe next module turns to the thinking patterns that often accompany depression, and how to work with them directly.",
      "exercise": {
        "name": "Before and After",
        "purpose": "Collect real evidence of what helps, rather than relying on memory.",
        "instructions": [
          "Before an activity, rate your mood from 1 to 10.",
          "Do the activity.",
          "Rate your mood again afterward.",
          "Write down the activity and both numbers."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '6b1b5a95-4486-4566-bc3a-a935b7236ffe',
  '95500f7b-5764-466e-8e67-c5f6a6de0310',
  'Thoughts, Self-Criticism, and Depression',
  4,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "How Depression Distorts Thinking",
      "content": "Depression does not just lower mood. It changes the content and style of thinking itself.\n\nCommon shifts include: seeing situations in all-or-nothing terms, assuming the worst outcome, and discounting anything positive as not counting.\n\nThese are not character flaws. They are a known feature of depressed mood, and they tend to ease as mood improves. Recognizing a thought as depression-flavored, rather than simply true, is the first step toward working with it differently."
    },
    {
      "number": 2,
      "title": "Common Depressive Thought Patterns",
      "content": "A few patterns show up often in depression:\n\nAll-or-nothing thinking: either I do this perfectly or I have failed completely.\nOvergeneralizing: one bad moment means everything is bad.\nMind reading: assuming others see you negatively without evidence.\nDiscounting the positive: good things do not count, bad things confirm the problem.\n\nNaming a thought as one of these patterns, rather than treating it as fact, creates a small but useful distance from it.",
      "exercise": {
        "name": "Name the Pattern",
        "purpose": "Practice spotting distorted thinking as it happens.",
        "instructions": [
          "Notice a difficult thought from today.",
          "Check it against the patterns above.",
          "Say to yourself: this is the pattern talking, not necessarily the full truth."
        ]
      }
    },
    {
      "number": 3,
      "title": "The Inner Critic",
      "content": "Depression often comes with a harsh internal voice: you are lazy, you are failing, you should be doing more.\n\nThis voice can feel like it is being honest or realistic, but it is rarely accurate. It tends to apply standards that would be considered unreasonably harsh if said to someone else.\n\nA useful check: would you say this exact sentence to a friend in the same situation. If not, it is worth treating the thought with real suspicion rather than automatic belief."
    },
    {
      "number": 4,
      "title": "Questioning a Depressive Thought",
      "content": "A simple way to work with a harsh thought is to question it directly, rather than trying to force a more positive one.\n\nUseful questions include:\n\nWhat is the actual evidence for this thought?\nWhat is the evidence against it?\nWhat would I tell a friend who said this about themselves?\nIs there a more balanced way to see this?\n\nThe goal is not forced positivity. It is a more accurate, balanced view that accounts for evidence the depressed mind tends to skip.",
      "exercise": {
        "name": "Thought Record",
        "purpose": "Examine a harsh thought with real evidence instead of accepting it automatically.",
        "instructions": [
          "Write down one self-critical thought from today.",
          "List any real evidence for it.",
          "List any evidence against it.",
          "Write a more balanced version of the thought."
        ]
      }
    },
    {
      "number": 5,
      "title": "Self-Compassion as a Skill",
      "content": "Self-compassion is often mistaken for self-pity or letting yourself off the hook. It is neither. It is treating yourself with the same basic decency you would offer someone else who was struggling.\n\nResearch consistently links self-compassion to lower depression and faster recovery, not to reduced motivation. Being harsh with yourself does not reliably produce better effort; it more often produces shutdown and avoidance.\n\nSelf-compassion can be practiced as a skill, even without feeling it at first. The practice tends to come before the feeling, the same as behavioral activation."
    },
    {
      "number": 6,
      "title": "Thoughts Are Not Facts",
      "content": "One of the most useful shifts in managing depressive thinking is separating a thought from a fact.\n\nI am a failure is a thought. It is not automatically true simply because it occurred.\n\nThis does not mean ignoring thoughts or pretending they do not matter. It means holding them more loosely: noticing a thought, naming it as a thought, and choosing how much weight to give it, rather than treating every thought as an accurate report on reality.",
      "exercise": {
        "name": "Thought Labeling",
        "purpose": "Create distance between yourself and a difficult thought.",
        "instructions": [
          "Notice a harsh self-judgment.",
          "Rephrase it starting with I am having the thought that...",
          "Notice if this creates even slight distance from the thought."
        ]
      }
    },
    {
      "number": 7,
      "title": "Building a Kinder Internal Voice",
      "content": "A kinder internal voice is built gradually, through repeated small choices, not through one insight.\n\nEach time a harsh thought is questioned, each time a small action is taken despite low motivation, each time a mistake is met with a more balanced response, the internal voice shifts slightly.\n\nThis track has covered what depression is, the cycle that keeps it going, concrete actions that counteract it, and the thought patterns that often come with it. None of these alone fixes depression, but together they form a practical, evidence-based starting point.",
      "exercise": {
        "name": "A Kinder Sentence",
        "purpose": "Practice replacing a harsh internal statement with a fair one.",
        "instructions": [
          "Write down a harsh thing you said to yourself recently.",
          "Rewrite it the way you would say it to someone you cared about.",
          "Read the kinder version out loud once."
        ]
      }
    }
  ]
}'
);
