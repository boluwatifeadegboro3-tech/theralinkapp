-- Six new courses so more of what people bring to therapy has a full programme:
-- long-term illness and pain, panic, health worries, intrusive thoughts and OCD,
-- betrayal, and separation. Each is added only if no course with that name
-- exists, so this is safe to run twice.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '8737fc74-569a-5f55-be06-6e351fbd693a', 'Living well with long-term illness and pain', 'Understand how long-term illness and pain affect mood, pace your energy, work with pain rather than against it, and rebuild a life that fits the body you have now.', 'book-open', 'By the end of this course you will understand how pain and mood feed each other, have a pacing plan that cuts down boom-and-bust days, have practical ways to soften pain flare-ups, and have a clearer sense of what still matters to you and how to make room for it.', ARRAY['chronic illness', 'pain', 'fatigue', 'health']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living well with long-term illness and pain');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '2c2b75a6-a5fa-515e-8180-8c6cc9eeec0c', (SELECT id FROM public.tracks WHERE name = 'Living well with long-term illness and pain' LIMIT 1), 'When your body changes the plan', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Living with a body that does not cooperate",
      "content": "Living with a long-term illness or persistent pain is not only a physical experience. It changes how you plan, how you work, how you see yourself and how other people treat you. Many people describe a constant background effort: calculating energy, predicting symptoms, explaining themselves.\n\nIt is common to feel grief for the life you expected, frustration with your body, worry about the future, and guilt about what you cannot do. These feelings are not a sign that you are coping badly. They are a normal response to a hard situation that does not go away.\n\nThis course draws on approaches with good evidence for people living with long-term conditions: pain education, activity pacing, cognitive behavioural therapy for pain, and acceptance and commitment therapy. None of them ask you to pretend the illness is not real. They aim to reduce how much the illness runs your life."
    },
    {
      "number": 2,
      "title": "How pain and mood feed each other",
      "content": "Pain is produced by the nervous system, which weighs up signals from the body alongside stress, sleep, mood, memory and attention. That is why the same injury can hurt more on a day when you are exhausted or frightened. This does not mean the pain is imagined. It means the brain and body are working together, and that gives you more than one place to make a difference.\n\nA common cycle looks like this: pain leads to less activity and poorer sleep, which leads to weaker muscles, low mood and more worry, which turns up the volume on pain. The cycle can also run the other way. Small improvements in sleep, movement, mood or worry can turn the volume down.\n\nYou cannot always change the pain directly. You can often change what is feeding it.",
      "exercise": {
        "name": "Map your cycle",
        "purpose": "See what feeds your symptoms on a bad day.",
        "instructions": [
          "Think of a recent hard day with your symptoms.",
          "Write what happened to your sleep, activity, mood and worries around it.",
          "Draw arrows between them to show what seemed to make what worse.",
          "Circle one link in the chain you might be able to change, even slightly."
        ]
      }
    },
    {
      "number": 3,
      "title": "Grieving the life you expected",
      "content": "Many people with long-term conditions carry a quiet grief: for the career, sport, travel, parenting or independence they imagined. This grief often goes unrecognised, because nobody has died and the loss keeps changing.\n\nGrief here tends to come in waves. It may return with a new symptom, a cancelled plan, or a birthday. Pushing it away usually makes it heavier. Letting yourself name what you have lost, and feel sad about it, tends to make room for what can still be built.\n\nAcknowledging loss is not giving up. It is the honest starting point for a life that fits the body you have now.",
      "exercise": {
        "name": "Name what changed",
        "purpose": "Give the loss words so it weighs less.",
        "instructions": [
          "Write three things the illness has taken or changed.",
          "For each, write how you feel about it in a word or two.",
          "Write one thing you still have, or have found, since becoming unwell.",
          "Notice that both lists can be true at once."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living well with long-term illness and pain')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '2c2b75a6-a5fa-515e-8180-8c6cc9eeec0c');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'c4fd13d0-bafb-55e5-87fe-dcd493318cac', (SELECT id FROM public.tracks WHERE name = 'Living well with long-term illness and pain' LIMIT 1), 'Pacing your energy', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Boom and bust",
      "content": "On a good day it is natural to do everything you have been putting off. Then the body pays for it with a crash that can last days. This is called the boom-and-bust cycle, and it is one of the most common patterns in long-term illness, pain and fatigue conditions.\n\nOver time, boom and bust tends to shrink what you can do, because each crash teaches you to fear activity, and each good day is spent catching up. Pacing is a way to break the cycle by doing roughly the same amount on good days and bad days, then building up slowly.\n\nPacing can feel frustrating at first, because it means stopping before you feel you need to. That is the point: you stop while you still have something left."
    },
    {
      "number": 2,
      "title": "Finding your baseline",
      "content": "Your baseline is the amount of an activity you can do on a bad day without making things worse afterwards. It is often less than you expect.\n\nTo find it, choose an activity such as walking, standing, typing or housework, and keep a simple diary for a week: how long you did it and how you felt over the next 24 to 48 hours. Your baseline is around 80 per cent of what you can manage on an average day without a flare.\n\nOnce you know your baseline, you plan activity in chunks of that size, with rest between them. Rest means real rest: lying down, quiet, low stimulation, not scrolling or worrying.",
      "exercise": {
        "name": "A one-week activity diary",
        "purpose": "Find a safe starting point for one activity.",
        "instructions": [
          "Choose one activity that often triggers a flare.",
          "Each day, note how long you did it in one go.",
          "Note how you felt that evening and the next day.",
          "At the end of the week, find the amount you could do without paying for it. That is your baseline."
        ]
      }
    },
    {
      "number": 3,
      "title": "Building up slowly",
      "content": "Once your baseline is steady for a week or two, increase it by a small amount, around 10 per cent. Hold the new level for another week or two before increasing again. If you have a flare, drop back to the previous level rather than stopping altogether.\n\nPacing also applies to thinking work, social time and emotional effort, which use energy too. A difficult phone call or a busy shop can cost as much as a walk.\n\nPlan your week with a mix of activity, rest and things you enjoy. People who include enjoyable activity in their pacing tend to stick with it, because life feels less like a list of restrictions.",
      "exercise": {
        "name": "Plan a paced day",
        "purpose": "Spread energy across a day instead of spending it all at once.",
        "instructions": [
          "List what you need or want to do tomorrow.",
          "Break each task into chunks at or below your baseline.",
          "Put a rest between each chunk.",
          "Include one thing you enjoy, and one thing you will leave for another day."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living well with long-term illness and pain')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'c4fd13d0-bafb-55e5-87fe-dcd493318cac');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'eb33dde0-663f-5fb5-afe8-efd8d13500e7', (SELECT id FROM public.tracks WHERE name = 'Living well with long-term illness and pain' LIMIT 1), 'Working with pain and flare-ups', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Turning down the volume",
      "content": "Because pain is shaped by the nervous system, things that calm the nervous system can reduce how intense pain feels. These include slow breathing, gentle heat, relaxation, absorbing activities and contact with people who make you feel safe.\n\nAttention also matters. When we brace against pain, scan for it and worry about it, the brain treats it as more of a threat. Practising broadening attention, noticing the parts of the body that feel neutral, the sounds in the room, the task in front of you, does not make the pain disappear, but it can stop it filling the whole picture.\n\nThese are skills. They work better with practice on calmer days, so they are ready when a flare comes.",
      "exercise": {
        "name": "Widen the spotlight",
        "purpose": "Practise noticing more than the pain.",
        "instructions": [
          "Sit or lie comfortably and notice where the pain is.",
          "Now notice a part of your body that feels neutral or comfortable.",
          "Notice three sounds and one thing you can feel against your skin.",
          "Let your attention move between these for two minutes."
        ]
      }
    },
    {
      "number": 2,
      "title": "Thoughts that make pain heavier",
      "content": "Some thoughts are common with long-term pain: ''this will never get better'', ''I cannot cope'', ''something must be badly wrong''. Researchers call this pattern catastrophising, and it is linked with higher pain and lower mood. It is not a personal failing. It is what a frightened, tired mind does.\n\nCBT for pain teaches you to notice these thoughts and test them. Has a flare ever passed before? What helped then? What would you say to a friend in this situation? The aim is not to think positively, but to think accurately and kindly.",
      "exercise": {
        "name": "Answer the flare thought",
        "purpose": "Find a steadier thought for a flare.",
        "instructions": [
          "Write the thought that comes most often during a flare.",
          "Write what has actually happened in past flares: how long they lasted and what helped.",
          "Write a balanced thought, for example: ''This is a bad flare. It has passed before, and I know two things that help.''",
          "Keep this somewhere you can find it during the next flare."
        ]
      }
    },
    {
      "number": 3,
      "title": "A flare-up plan",
      "content": "Flares are a normal part of most long-term conditions, even when you are managing well. Having a written plan made on a calmer day means you do not have to think clearly in the middle of one.\n\nA good flare plan includes early warning signs, what to drop or delegate, what helps physically, what helps emotionally, who to tell, and when to seek medical advice. Many people also include a reminder that the flare is temporary and does not undo their progress.\n\nShare the plan with someone close to you, so they know how to help.",
      "exercise": {
        "name": "Write your flare plan",
        "purpose": "Have a plan ready before the next flare.",
        "instructions": [
          "List your early warning signs.",
          "List what you will cancel, postpone or ask others to do.",
          "List three things that help your body and two that help your mood.",
          "Write who you will tell, and the signs that mean you should contact your doctor."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living well with long-term illness and pain')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'eb33dde0-663f-5fb5-afe8-efd8d13500e7');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '11d93fdb-0654-5a16-9b5c-39e48d9d0ca7', (SELECT id FROM public.tracks WHERE name = 'Living well with long-term illness and pain' LIMIT 1), 'A life that fits your body', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "What still matters",
      "content": "Long-term illness often narrows life down to managing symptoms. Acceptance and commitment therapy suggests a different question: what matters to you, and how can you move towards it with the body you have now?\n\nValues are directions, not goals. Being a caring parent, a curious learner or a good friend can be lived in many ways, including small ones that fit a limited energy budget. Someone who can no longer run might still value being outdoors, and find that in a short walk or sitting in a park.\n\nPeople who stay connected to their values tend to have better quality of life, even when their symptoms do not change.",
      "exercise": {
        "name": "Values within reach",
        "purpose": "Find small ways to live what matters.",
        "instructions": [
          "Write three things that matter to you, such as family, creativity or learning.",
          "For each, write how you used to live it.",
          "For each, write one smaller way you could live it now, within your energy.",
          "Choose one to try this week."
        ]
      }
    },
    {
      "number": 2,
      "title": "Talking to others about your illness",
      "content": "Many people with invisible or fluctuating conditions find others do not understand. You may be told you look well, or that you were fine yesterday. This can be lonely and exhausting.\n\nIt can help to decide in advance what you want to share and with whom. A short, clear explanation, for example ''I have a condition that affects my energy. Some days I can do more than others, and I need to plan'', often works better than a long one. You do not owe everyone a full medical history.\n\nAt work or in education, you may be entitled to reasonable adjustments. Asking for them is not asking for special treatment; it is asking for a fair chance.",
      "exercise": {
        "name": "Your short explanation",
        "purpose": "Have words ready when people ask.",
        "instructions": [
          "Write two or three sentences that explain your condition simply.",
          "Write one thing you would like people to do, or stop doing.",
          "Choose one person you would like to share this with.",
          "Practise saying it aloud once."
        ]
      }
    },
    {
      "number": 3,
      "title": "Working with your health team",
      "content": "Appointments can feel rushed, and it is easy to come away without saying what mattered. Preparing a short list helps: your main concern, how symptoms affect daily life, what you have tried, and what you want to ask. Bringing someone with you can help you remember.\n\nIf low mood or anxiety are building, tell your GP or specialist. Depression and anxiety are common with long-term conditions and are treatable. Many areas offer psychological support designed for people with physical health conditions.\n\nThis course has covered the link between pain and mood, pacing, managing flares and living by your values. Come back to any part of it whenever your health changes.",
      "exercise": {
        "name": "Prepare your next appointment",
        "purpose": "Make the most of a short appointment.",
        "instructions": [
          "Write your single most important concern.",
          "Write how your symptoms affect sleep, work, relationships and mood.",
          "List what you have tried and what helped.",
          "Write one or two questions you want answered before you leave."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living well with long-term illness and pain')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '11d93fdb-0654-5a16-9b5c-39e48d9d0ca7');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '3b48a883-2f6a-5fa7-9687-6876ccc70b1e', 'Understanding and easing panic attacks', 'Learn what a panic attack is, why it feels so frightening, how fear of panic keeps it going, and how to face the sensations and places you have started to avoid.', 'book-open', 'By the end of this course you will understand the body''s alarm system, know how to ride out a panic attack without fighting it, have tested your most frightening panic thoughts, and have a step-by-step plan for getting back to places and activities you have been avoiding.', ARRAY['panic', 'anxiety', 'fear']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Understanding and easing panic attacks');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '05b24972-db43-5617-beab-8cb8ab1811a2', (SELECT id FROM public.tracks WHERE name = 'Understanding and easing panic attacks' LIMIT 1), 'What panic is', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "The body''s alarm going off",
      "content": "A panic attack is a sudden surge of intense fear with strong physical sensations: racing or pounding heart, breathlessness, dizziness, tingling, chest tightness, sweating, shaking, feeling unreal, or feeling you must escape. It usually peaks within ten minutes and then fades.\n\nThese sensations come from the fight-or-flight response, the body''s alarm system. It is designed to prepare you to escape danger quickly: the heart pumps faster, breathing speeds up, and blood moves to the muscles. In a panic attack the alarm goes off when there is no danger.\n\nPanic attacks are very common. Around one in ten people have one in any year. They are frightening, but they are not dangerous, and panic responds well to treatment. Cognitive behavioural therapy is the most effective approach, and this course follows its main steps."
    },
    {
      "number": 2,
      "title": "Why it feels like something terrible is happening",
      "content": "During a panic attack, people often believe they are having a heart attack, cannot breathe, are about to faint, are losing control or going mad. These thoughts feel completely real in the moment.\n\nThey come from misreading the alarm''s sensations as signs of catastrophe. A racing heart becomes ''heart attack''. Dizziness becomes ''I''m going to collapse''. Feeling unreal becomes ''I''m losing my mind''. The frightening thought makes the alarm louder, which makes the sensations stronger, which seems to confirm the thought. This loop is the engine of panic.\n\nIt helps to know the facts. A healthy heart is built to beat fast for long periods. Fainting usually happens when blood pressure drops, while panic raises it. Panic does not cause madness or loss of control.",
      "exercise": {
        "name": "Catch the loop",
        "purpose": "See how your own panic builds.",
        "instructions": [
          "Think of your last panic attack.",
          "Write the first sensation you noticed.",
          "Write what you thought it meant.",
          "Write what happened to the sensations after that thought."
        ]
      }
    },
    {
      "number": 3,
      "title": "Fear of fear",
      "content": "After a few panic attacks, many people start to fear the attacks themselves. They watch their body closely for any sign of one, which makes them notice normal sensations and read them as warnings. This is sometimes called fear of fear.\n\nIt often leads to safety behaviours: carrying water or medication ''just in case'', sitting near exits, avoiding coffee, exercise or heat, or only going out with someone. These feel helpful, but they stop you learning that panic passes and you are safe without them.\n\nThe rest of this course works on the two things that keep panic going: frightening beliefs about the sensations, and avoidance and safety behaviours.",
      "exercise": {
        "name": "List your safety behaviours",
        "purpose": "See what might be keeping panic going.",
        "instructions": [
          "List places or activities you avoid because of panic.",
          "List things you do or carry to feel safe, such as water, sitting near the door or checking your pulse.",
          "Next to each, write what you fear would happen without it.",
          "Keep this list. You will use it later in the course."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Understanding and easing panic attacks')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '05b24972-db43-5617-beab-8cb8ab1811a2');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '8bf14896-3e0e-58be-b49e-cdd0327caace', (SELECT id FROM public.tracks WHERE name = 'Understanding and easing panic attacks' LIMIT 1), 'Riding out a panic attack', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Stop fighting the wave",
      "content": "The natural response to panic is to fight it: to try to stop the sensations, to escape, to breathe hard into a bag. Fighting usually makes panic stronger, because it tells the brain there is an emergency.\n\nA more helpful approach is to let the wave come and pass. This means noticing the sensations, naming them (''this is panic, it is my alarm going off''), and staying where you are if you can, while breathing gently. It feels counterintuitive. It is also one of the most effective things you can learn.\n\nEach time you let a panic attack rise and fall without escaping, your brain learns that the sensations are uncomfortable but not dangerous.",
      "exercise": {
        "name": "The wave practice",
        "purpose": "A short script for the next attack.",
        "instructions": [
          "Say to yourself: ''This is panic. It feels awful, and it is not dangerous.''",
          "Notice the sensations without trying to push them away.",
          "Let your breathing slow a little, without forcing it.",
          "Stay where you are, if you can, and notice the wave start to fall."
        ]
      }
    },
    {
      "number": 2,
      "title": "Breathing without forcing it",
      "content": "Fast, shallow breathing during panic can cause tingling, dizziness and breathlessness. Slower breathing can help, but trying hard to breathe correctly can become another way of fighting.\n\nAim for gentle, slightly slower breathing with a longer out-breath, for example in for four, out for six. Breathe from low in the belly. If you feel you cannot get enough air, remember you are getting plenty; the feeling comes from breathing too fast, not too little.\n\nUse breathing as a way to stay with the panic, not as a way to make it stop immediately."
    },
    {
      "number": 3,
      "title": "Grounding in the moment",
      "content": "Panic often pulls attention inwards to frightening sensations and thoughts. Grounding brings it back to the world around you.\n\nTry naming five things you can see, four you can touch, three you can hear, two you can smell and one you can taste. Or press your feet into the floor and describe the room to yourself. Grounding is not a way to escape the panic; it is a way to stay present while it passes.\n\nPractise grounding when you are calm, so it is familiar when you need it.",
      "exercise": {
        "name": "Practise grounding",
        "purpose": "Make grounding familiar before you need it.",
        "instructions": [
          "Once a day for a week, practise five-four-three-two-one when calm.",
          "Notice how long it takes and which senses are easiest.",
          "Choose the version that works best for you.",
          "Write it on a card or in your phone for the next panic attack."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Understanding and easing panic attacks')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '8bf14896-3e0e-58be-b49e-cdd0327caace');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '5ecd7699-5feb-570d-9739-a410766cd07c', (SELECT id FROM public.tracks WHERE name = 'Understanding and easing panic attacks' LIMIT 1), 'Testing the fear', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Checking the evidence",
      "content": "Panic thoughts feel certain, but they can be tested. If you have had many panic attacks and believed each time you were dying or about to faint, it is worth looking at what actually happened.\n\nMost people find that the feared outcome never happened, despite many attacks. They may have explained this by their safety behaviours: ''I only didn''t faint because I sat down.'' Testing this belief is the next step.",
      "exercise": {
        "name": "Look at the record",
        "purpose": "Weigh your panic thought against what happened.",
        "instructions": [
          "Write your strongest panic thought, such as ''I''ll faint''.",
          "Rate how much you believe it, from 0 to 100.",
          "Count how many panic attacks you have had, and how many times it happened.",
          "Re-rate your belief, and write what this tells you."
        ]
      }
    },
    {
      "number": 2,
      "title": "Bringing on the sensations on purpose",
      "content": "One of the most effective parts of CBT for panic is interoceptive exposure: bringing on the feared sensations deliberately, in a safe way, so the brain learns they are harmless.\n\nExamples include spinning in a chair to bring on dizziness, running on the spot to raise your heart rate, breathing through a thin straw to feel breathless, or staring at a light then looking away to feel unreal. You do the exercise, notice the sensations, and stay with them without doing anything to stop them.\n\nCheck with your doctor first if you have a heart or breathing condition, are pregnant, or have other health concerns.",
      "exercise": {
        "name": "A sensation experiment",
        "purpose": "Show your brain the sensations are safe.",
        "instructions": [
          "Choose one exercise that brings on a sensation you fear.",
          "Predict what will happen and how anxious you will feel, from 0 to 10.",
          "Do it for 30 to 60 seconds, then sit and notice the sensations fade.",
          "Write what actually happened, and repeat it until it bothers you less."
        ]
      }
    },
    {
      "number": 3,
      "title": "Dropping safety behaviours",
      "content": "Safety behaviours stop you learning that you are safe without them. Dropping them is one of the most powerful ways to weaken panic.\n\nStart with the safety behaviour that feels least important. Go without it, and notice what happens. Then move to the next. You might sit in the middle of the row instead of by the exit, leave the water bottle at home, or stop checking your pulse.\n\nYou may feel more anxious at first. That is expected. It usually settles, and each time it does, your confidence grows.",
      "exercise": {
        "name": "Drop one safety behaviour",
        "purpose": "Learn you are safe without it.",
        "instructions": [
          "Choose one safety behaviour from your earlier list.",
          "Write what you fear will happen without it.",
          "Go without it in a situation this week.",
          "Write what actually happened."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Understanding and easing panic attacks')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '5ecd7699-5feb-570d-9739-a410766cd07c');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '8b309b82-d09c-5293-9f87-351a5afba4d4', (SELECT id FROM public.tracks WHERE name = 'Understanding and easing panic attacks' LIMIT 1), 'Getting your life back', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Your step-by-step plan",
      "content": "Avoidance shrinks life. Getting back to places and activities you have avoided works best gradually, using a ladder of steps from easiest to hardest.\n\nFor example, someone who avoids supermarkets might start by sitting in the car park, then go in for two minutes, then buy one item, then do a small shop at a quiet time, then a full shop at a busy time. Stay at each step until anxiety starts to fall, and repeat it until it feels manageable before moving up.\n\nThe aim is not to feel no anxiety, but to learn that you can cope with it.",
      "exercise": {
        "name": "Build your ladder",
        "purpose": "Plan a way back to something you avoid.",
        "instructions": [
          "Choose one place or activity you avoid because of panic.",
          "Write eight to ten steps, from easiest to hardest.",
          "Rate how anxious each step would make you, from 0 to 10.",
          "Choose a time this week to try the first step."
        ]
      }
    },
    {
      "number": 2,
      "title": "When panic comes back",
      "content": "Panic can return during stressful times, illness or big life changes, even after you have made good progress. This is a lapse, not a relapse. It does not mean you are back at the start.\n\nIf panic returns, go back to what worked: name the sensations, let the wave pass, drop safety behaviours, and face what you have started to avoid again. The sooner you do this, the quicker panic usually settles.\n\nIf panic attacks are frequent, if you have started avoiding a lot, or if you also feel very low, speak to your GP. CBT for panic is widely available and works well."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how panic works, why the sensations feel so frightening, how to ride out an attack, how to test your fears, and how to get back to what you avoid.\n\nThe key ideas are simple, though they take practice: panic sensations are uncomfortable but not dangerous; fighting and avoiding keep panic going; facing the sensations and situations weakens it.\n\nCome back to this course whenever you need a reminder.",
      "exercise": {
        "name": "My panic plan",
        "purpose": "Keep what works in one place.",
        "instructions": [
          "Write what you will say to yourself when panic starts.",
          "Write one thing you will do to ride it out.",
          "Write the next step on your ladder.",
          "Write who you will talk to if panic starts to take over again."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Understanding and easing panic attacks')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '8b309b82-d09c-5293-9f87-351a5afba4d4');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '34f28d34-e272-5da9-938e-df2d7d12863c', 'Health worries that won''t settle', 'Understand health anxiety, why checking and reassurance keep it going, how to live with uncertainty about your body, and how to get appropriate care without being ruled by fear.', 'book-open', 'By the end of this course you will understand what keeps health worry going, have cut back checking, searching and reassurance-seeking, be better able to sit with uncertainty, and have a clear plan for when to seek medical advice.', ARRAY['health anxiety', 'anxiety', 'worry', 'illness']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Health worries that won''t settle');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'cab44dda-b55a-5d54-bf8f-3cc13987c4ed', (SELECT id FROM public.tracks WHERE name = 'Health worries that won''t settle' LIMIT 1), 'Understanding health anxiety', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When normal body worries take over",
      "content": "Everyone worries about their health sometimes. Health anxiety is when that worry becomes frequent, intense and hard to switch off, even after tests or reassurance. People often focus on one or two feared illnesses, such as cancer, heart disease or a neurological condition.\n\nCommon signs include checking your body for lumps or changes, searching symptoms online, seeking reassurance from doctors, family or friends, avoiding health information or appointments, and feeling only briefly relieved after a normal result.\n\nHealth anxiety is common and treatable. Cognitive behavioural therapy is the best-supported approach, and this course follows its main ideas. It does not tell you to ignore your body. It helps you respond to it in proportion."
    },
    {
      "number": 2,
      "title": "How the worry cycle works",
      "content": "Health anxiety usually follows a cycle. You notice a sensation, which is often normal, such as a twinge, a headache, a skipped beat or a lump. You interpret it as a sign of serious illness. You feel anxious, and anxiety itself causes more sensations: tension, a racing heart, stomach upset. You check, search or seek reassurance, feel briefly better, and then the doubt comes back.\n\nEach turn of the cycle teaches the brain that the sensation was dangerous and that checking kept you safe. Over time you notice more sensations, and the relief from checking lasts less long.",
      "exercise": {
        "name": "Map one worry",
        "purpose": "See the cycle in your own experience.",
        "instructions": [
          "Write the most recent sensation that worried you.",
          "Write what you feared it meant.",
          "Write what you did next: checking, searching or asking someone.",
          "Write how long the relief lasted."
        ]
      }
    },
    {
      "number": 3,
      "title": "Body noise",
      "content": "Healthy bodies make a lot of noise. Hearts skip beats, muscles twitch, stomachs churn, heads ache, skin changes, joints click. Most of these sensations are harmless and pass.\n\nWhen you are anxious about your health, you scan your body more, and the more you look, the more you find. Attention acts like a spotlight, making ordinary sensations feel bigger and more worrying.\n\nThis is why reassurance that ''it''s nothing'' rarely feels enough: the sensations are real, and you are paying close attention to them. The goal is not to stop noticing your body, but to stop treating every sensation as an emergency.",
      "exercise": {
        "name": "The attention test",
        "purpose": "See how attention changes sensations.",
        "instructions": [
          "For one minute, focus closely on your left hand.",
          "Notice any tingling, warmth, pulsing or itching.",
          "Now spend one minute focusing on sounds in the room.",
          "Notice what happened to the sensations in your hand when your attention moved."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Health worries that won''t settle')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'cab44dda-b55a-5d54-bf8f-3cc13987c4ed');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '3ea4f819-8706-567c-b9ec-cbc869d04802', (SELECT id FROM public.tracks WHERE name = 'Health worries that won''t settle' LIMIT 1), 'Checking and reassurance', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why checking backfires",
      "content": "Checking feels like it should help. If you check the lump, take your pulse or look in the mirror, you will know. But checking usually leads to more uncertainty: was it bigger yesterday? Is that normal? Pressing and prodding can also make an area sore, which feels like more evidence.\n\nOnline searching is especially unhelpful, because search results and forums tend to show the rarest, most serious possibilities.\n\nCutting down checking is one of the most important steps in recovery. It often feels harder at first, then gets easier.",
      "exercise": {
        "name": "Count your checks",
        "purpose": "See how often you check, so you can cut back.",
        "instructions": [
          "For three days, keep a tally of each time you check your body, search a symptom or ask someone.",
          "Note how anxious you were before and after each one.",
          "Notice how long the relief lasted.",
          "Choose one type of checking to reduce first."
        ]
      }
    },
    {
      "number": 2,
      "title": "Reassurance: why it never feels enough",
      "content": "Asking a doctor, partner or friend whether you are all right brings relief for a while. Then doubt creeps back: did they really look properly? What if they missed something? So you ask again.\n\nReassurance-seeking works like checking. It keeps the worry going by teaching you that you need someone else to make the uncertainty go away. It can also strain relationships, as people grow tired of answering.\n\nIt can help to agree a plan with the people close to you: they respond kindly but do not give repeated reassurance. Something like: ''I can see you''re worried. We agreed I wouldn''t answer that. Shall we go for a walk?''",
      "exercise": {
        "name": "A reassurance plan",
        "purpose": "Agree a kinder response with someone close.",
        "instructions": [
          "Write the questions you most often ask others about your health.",
          "Choose one person who often answers them.",
          "Agree with them a kind phrase they will use instead of reassuring you.",
          "Try it for a week and notice what changes."
        ]
      }
    },
    {
      "number": 3,
      "title": "Delaying the urge",
      "content": "When the urge to check or search comes, you do not have to decide never to do it again. You can practise delaying it.\n\nStart with a short delay, such as fifteen minutes. Notice the urge, name it (''this is the urge to check''), and do something else in the meantime. Often the urge fades. If you still want to check after the delay, you can choose to, but many people find they no longer need to.\n\nGradually lengthen the delay. Each time you ride out an urge, you weaken the habit."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Health worries that won''t settle')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '3ea4f819-8706-567c-b9ec-cbc869d04802');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '5cfb332b-256c-58af-8b5f-d79a1e2bbcc6', (SELECT id FROM public.tracks WHERE name = 'Health worries that won''t settle' LIMIT 1), 'Living with uncertainty', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "You cannot be completely sure",
      "content": "At the heart of health anxiety is difficulty living with uncertainty. Nobody can be completely certain they do not have a serious illness. Tests can rule things out to a high degree, but not to 100 per cent. Most people live with this without thinking about it. Health anxiety makes the uncertainty feel unbearable.\n\nThe aim of treatment is not to become certain, which is impossible, but to become more able to live well without certainty. This is a skill, and it grows with practice.",
      "exercise": {
        "name": "Notice everyday uncertainty",
        "purpose": "See how much uncertainty you already live with.",
        "instructions": [
          "Write five things in your life you cannot be certain about, such as whether a plane will be delayed.",
          "For each, write how you live with that uncertainty.",
          "Write what is different about health uncertainty for you.",
          "Write one way you could borrow from how you handle the others."
        ]
      }
    },
    {
      "number": 2,
      "title": "Testing the worry",
      "content": "Health worries often involve predictions: ''if I do not check, I will miss something''; ''this headache means a brain tumour''. These can be tested.\n\nOne way is to look at past worries. How many health scares have you had? How many turned out to be serious? Another is to weigh the evidence for and against the feared explanation, and list other, more common explanations.\n\nA third is to run an experiment: stop checking for a week and see whether the feared outcome happens, and whether your anxiety rises or falls overall.",
      "exercise": {
        "name": "Other explanations",
        "purpose": "Widen the possibilities beyond the worst case.",
        "instructions": [
          "Write the symptom that worries you most right now.",
          "Write the serious illness you fear it means.",
          "List at least four more common explanations.",
          "Rate how likely each one is, and notice where the feared illness sits."
        ]
      }
    },
    {
      "number": 3,
      "title": "Worry time",
      "content": "Health worries can fill the whole day. Setting aside a short, fixed worry time, for example fifteen minutes in the early evening, can contain them.\n\nWhen a worry comes during the day, note it and tell yourself you will think about it at worry time. When worry time arrives, look at the list. Many worries will have faded. For the rest, ask whether there is anything useful to do, such as booking an appointment you genuinely need, and then let the rest go until tomorrow.\n\nThis is a well-tested technique for persistent worry, and it gives you back much of your day."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Health worries that won''t settle')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '5cfb332b-256c-58af-8b5f-d79a1e2bbcc6');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '2370ebf8-fc2c-546f-ab7c-085b2e9f15be', (SELECT id FROM public.tracks WHERE name = 'Health worries that won''t settle' LIMIT 1), 'Getting the right care', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When to see a doctor",
      "content": "Health anxiety does not mean you should never see a doctor. It means making appointments based on agreed, sensible guidelines rather than fear.\n\nIt can help to agree a plan with your GP: regular, scheduled check-ins rather than appointments driven by each new worry, and clear signs that mean you should seek help sooner. Many GPs are familiar with health anxiety and will work with you on this.\n\nNew, persistent or worsening symptoms, or symptoms your doctor has told you to watch for, should still be checked.",
      "exercise": {
        "name": "Your appointment rule",
        "purpose": "Decide in advance when to seek medical advice.",
        "instructions": [
          "Write the symptoms that, in general medical guidance, need prompt attention.",
          "Write the symptoms you tend to worry about that are not on that list.",
          "Write a rule, for example: ''If a new symptom lasts more than three weeks, I will book an appointment.''",
          "Share it with your GP or someone you trust."
        ]
      }
    },
    {
      "number": 2,
      "title": "Making room for life",
      "content": "Health anxiety takes up time and attention that could go to other things. As you cut back checking and worry, it helps to fill that space with things that matter: people, interests, work, rest, enjoyment.\n\nPeople often notice that absorbing activities, where your attention is fully on something outside your body, bring the most relief. Exercise can be especially useful, as it helps you get used to a racing heart and breathlessness in a safe, healthy context.",
      "exercise": {
        "name": "Fill the space",
        "purpose": "Put time back into what matters.",
        "instructions": [
          "Estimate how much time health worry took up last week.",
          "List three things you would like to spend that time on.",
          "Choose one to do this week.",
          "Notice how your body feels while you are absorbed in it."
        ]
      }
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how health anxiety works, why checking and reassurance keep it going, how to live with uncertainty, and how to get appropriate care.\n\nRecovery is gradual. Worries may return during stressful times or after hearing about someone else''s illness. When they do, go back to what works: notice the urge, delay checking, look at other explanations, and return your attention to life.\n\nIf health anxiety is taking up a lot of your time or causing you distress, speak to your GP about CBT. It is effective and widely available.",
      "exercise": {
        "name": "My health worry plan",
        "purpose": "Keep what works in one place.",
        "instructions": [
          "Write the checking or reassurance habit you will keep cutting down.",
          "Write your rule for when to see a doctor.",
          "Write one thing you will say to yourself when a worry starts.",
          "Write one activity that helps you get out of your head."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Health worries that won''t settle')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '2370ebf8-fc2c-546f-ab7c-085b2e9f15be');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '30d87461-cc0f-5673-b4b5-c1c32b1efd09', 'Intrusive thoughts and OCD', 'Understand intrusive thoughts and obsessive-compulsive disorder, why compulsions and reassurance keep them going, and how exposure and response prevention helps you take your life back.', 'book-open', 'By the end of this course you will understand why unwanted thoughts stick, recognise your own compulsions including hidden mental ones, have practised exposure and response prevention with a step-by-step plan, and know how to handle setbacks and when to seek specialist help.', ARRAY['ocd', 'intrusive thoughts', 'anxiety', 'compulsions']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Intrusive thoughts and OCD');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'cf71be3f-3386-520f-9bf6-04fbde98d90c', (SELECT id FROM public.tracks WHERE name = 'Intrusive thoughts and OCD' LIMIT 1), 'Understanding intrusive thoughts', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Everyone has unwanted thoughts",
      "content": "Almost everyone has thoughts, images or urges that pop into their mind uninvited and feel disturbing: harming someone they love, shouting something offensive, doubting whether they locked the door, or a sexual or blasphemous image that goes against everything they believe. Research shows that over 90 per cent of people have these intrusive thoughts.\n\nFor most people they pass quickly. In obsessive-compulsive disorder, the thoughts feel significant and dangerous, cause intense anxiety, guilt or disgust, and lead to repeated actions or mental rituals to neutralise them.\n\nHaving an intrusive thought says nothing about who you are or what you want. In fact, people with OCD tend to have thoughts that go against their values, which is exactly why the thoughts are so distressing."
    },
    {
      "number": 2,
      "title": "Why some thoughts stick",
      "content": "Thoughts become sticky when we treat them as important, dangerous or meaningful. If you believe that having a thought about harm means you might act on it, or that thinking something makes it more likely to happen, the thought becomes a threat. You then try to push it away, which makes it come back more often.\n\nTry not to think of a white bear for the next minute. Most people find the bear keeps appearing. The same thing happens with intrusive thoughts: the harder you try not to have them, the more they come.\n\nThe aim of treatment is not to get rid of the thoughts but to change your relationship with them, so they lose their power.",
      "exercise": {
        "name": "The white bear test",
        "purpose": "See what happens when you try to push a thought away.",
        "instructions": [
          "Set a timer for one minute and try not to think of a white bear.",
          "Count how many times it appears.",
          "Now spend one minute letting any thoughts come and go, including the bear.",
          "Compare the two minutes and notice what this says about suppressing thoughts."
        ]
      }
    },
    {
      "number": 3,
      "title": "What OCD can look like",
      "content": "OCD comes in many forms. Common themes include contamination and cleaning, checking and fear of causing harm by mistake, ordering and symmetry, unwanted harm thoughts, unwanted sexual thoughts, religious or moral worries (scrupulosity), relationship doubts, and worries about sexual or gender identity.\n\nThe compulsions also vary. Some are visible, such as washing, checking or arranging. Others are hidden: mentally reviewing, praying, counting, replacing a bad thought with a good one, seeking reassurance, or analysing whether you are a bad person.\n\nAll compulsions bring short-term relief and long-term doubt. They teach the brain that the thought was dangerous and that the ritual kept you safe.",
      "exercise": {
        "name": "Name your pattern",
        "purpose": "See the shape of your own OCD.",
        "instructions": [
          "Write the type of thought that bothers you most.",
          "Write what you fear it means or might lead to.",
          "List what you do, visibly or in your head, to feel better.",
          "Write how long the relief lasts."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Intrusive thoughts and OCD')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'cf71be3f-3386-520f-9bf6-04fbde98d90c');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '5d6e0de3-9b0f-5b7e-b25a-fd7e57a9db95', (SELECT id FROM public.tracks WHERE name = 'Intrusive thoughts and OCD' LIMIT 1), 'Compulsions and why they backfire', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "The OCD cycle",
      "content": "OCD follows a cycle. An intrusive thought appears. You interpret it as meaningful or dangerous. You feel anxious, guilty or disgusted. You perform a compulsion or avoid something to reduce the feeling. You feel relief, briefly. And the next time the thought comes, the urge to do the compulsion is stronger.\n\nBreaking this cycle means doing something that feels deeply wrong: allowing the thought and the discomfort to be there without doing the compulsion. This is the core of exposure and response prevention, the most effective psychological treatment for OCD."
    },
    {
      "number": 2,
      "title": "Hidden compulsions",
      "content": "Mental compulsions are easy to miss, because nobody else can see them. They include going over events in your mind to check you did nothing wrong, testing your reactions to a thought, repeating a phrase or prayer, counting, arguing with the thought, and trying to work out once and for all whether you are a good person.\n\nReassurance-seeking is also a compulsion, whether you ask others, search online or confess. So is avoidance: staying away from knives, children, religious places or anything that might trigger a thought.\n\nNaming these helps, because you cannot stop a compulsion you have not noticed.",
      "exercise": {
        "name": "Spot hidden compulsions",
        "purpose": "Notice the rituals nobody else sees.",
        "instructions": [
          "Over one day, notice each time you go over something in your head, seek reassurance or avoid something because of a thought.",
          "Write each one down briefly.",
          "Next to each, write what you were trying to prevent or feel sure about.",
          "Circle the one you do most often."
        ]
      }
    },
    {
      "number": 3,
      "title": "Reassurance and certainty",
      "content": "OCD demands certainty: certainty that you will not harm anyone, that the door is locked, that you are not a bad person. But certainty is never fully available. Each piece of reassurance brings a moment of relief, then a new doubt.\n\nRecovery involves accepting uncertainty: ''Maybe I locked it, maybe I didn''t. I''m choosing to leave.'' ''Maybe this thought means something, maybe it doesn''t. I''m choosing not to analyse it.'' This feels frightening at first. Over time, it becomes freeing.\n\nPeople close to you can help by not giving reassurance, kindly. Agree a phrase together, such as ''That sounds like OCD. I''m not going to answer that, but I''m here.''"
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Intrusive thoughts and OCD')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '5d6e0de3-9b0f-5b7e-b25a-fd7e57a9db95');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fa5314e1-0e8f-5f97-ac25-9c6822466716', (SELECT id FROM public.tracks WHERE name = 'Intrusive thoughts and OCD' LIMIT 1), 'Exposure and response prevention', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "How ERP works",
      "content": "Exposure and response prevention means gradually facing the thoughts, images, objects or situations that trigger your OCD, and not doing the compulsion afterwards. It is the best-supported treatment for OCD and is recommended by clinical guidelines.\n\nERP works by letting the brain learn that the feared outcome does not happen, or that you can cope with the discomfort and uncertainty without rituals. Anxiety usually rises at first and then settles if you stay with it. Over repeated practice, the trigger loses its power.\n\nIt is done step by step, starting with something manageable. You are always in charge of the pace."
    },
    {
      "number": 2,
      "title": "Building your ladder",
      "content": "Make a list of situations that trigger your OCD, and rate how anxious each one would make you without doing a compulsion, from 0 to 10. Then arrange them from easiest to hardest.\n\nFor someone with contamination fears, the ladder might start with touching a door handle and not washing for five minutes, and build up to touching a bin and then eating without washing. For someone with harm thoughts, it might start with writing the feared thought down, then reading it aloud, then holding a kitchen knife while having the thought.\n\nStart with something around 3 or 4 out of 10.",
      "exercise": {
        "name": "Make your ERP ladder",
        "purpose": "Plan your exposures from easiest to hardest.",
        "instructions": [
          "List ten situations that trigger the urge to do a compulsion.",
          "Rate how anxious each would make you without the compulsion, from 0 to 10.",
          "Put them in order from easiest to hardest.",
          "Choose the first step, around 3 or 4 out of 10."
        ]
      }
    },
    {
      "number": 3,
      "title": "Doing an exposure",
      "content": "Choose your first step. Before you start, write what you predict will happen and how anxious you expect to feel. Then do the exposure and do not perform the compulsion, including mental ones. Stay with the discomfort. Notice it rise and, usually, start to fall.\n\nAfterwards, write what happened. Did the feared outcome occur? How anxious did you get, and how did it change over time? Repeat the same step until it feels much easier, then move up the ladder.\n\nIf an exposure feels too much, break it into a smaller step. If you do a compulsion, that is fine; repeat the exposure without it.",
      "exercise": {
        "name": "Your first exposure",
        "purpose": "Practise one step without the compulsion.",
        "instructions": [
          "Write the step and what you predict will happen.",
          "Rate your expected anxiety from 0 to 10.",
          "Do the step without any compulsion, and stay with the feeling.",
          "Write what actually happened and how your anxiety changed."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Intrusive thoughts and OCD')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fa5314e1-0e8f-5f97-ac25-9c6822466716');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '1f403eaf-b856-5703-b17b-1f2744d8271d', (SELECT id FROM public.tracks WHERE name = 'Intrusive thoughts and OCD' LIMIT 1), 'Staying well', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Responding to thoughts differently",
      "content": "Alongside ERP, it helps to change how you respond to intrusive thoughts day to day. Instead of arguing with a thought or trying to push it away, you can notice it and let it be there: ''There''s the harm thought again.'' ''That''s OCD talking.''\n\nSome people find it helpful to imagine thoughts as cars passing on a road or leaves on a stream. You do not have to stop them or follow them. They come and go.\n\nThis approach, drawn from acceptance and commitment therapy, can reduce the struggle that gives thoughts their power.",
      "exercise": {
        "name": "Label the thought",
        "purpose": "Practise noticing without engaging.",
        "instructions": [
          "When an intrusive thought comes, say to yourself: ''I''m having the thought that…''",
          "Do not argue with it, analyse it or replace it.",
          "Return your attention to what you were doing.",
          "Notice how long the thought stays when you do not engage with it."
        ]
      }
    },
    {
      "number": 2,
      "title": "Setbacks",
      "content": "OCD often flares during stress, illness, big changes or after having a baby. Thoughts may shift to a new theme. This does not mean treatment has failed.\n\nWhen a setback happens, return to the basics: notice the compulsions, including hidden ones, stop reassurance-seeking, and go back to exposures. The skills you have learned still work.\n\nIf OCD is taking up more than an hour a day, causing significant distress, or stopping you doing things that matter, speak to your GP. Specialist CBT with ERP is available, and medication can also help."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered why intrusive thoughts stick, how compulsions keep OCD going, how exposure and response prevention works, and how to respond to thoughts differently.\n\nThe key ideas: thoughts are not dangerous and do not define you; compulsions bring brief relief and long-term doubt; facing triggers without rituals weakens OCD over time.\n\nRecovery is possible. Many people with OCD go on to live full lives with the thoughts having much less hold.",
      "exercise": {
        "name": "My OCD plan",
        "purpose": "Keep what works in one place.",
        "instructions": [
          "Write the compulsion you will keep working on.",
          "Write the next step on your ERP ladder.",
          "Write the phrase you will use when an intrusive thought comes.",
          "Write who can support you, and how."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Intrusive thoughts and OCD')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '1f403eaf-b856-5703-b17b-1f2744d8271d');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '9c4be4fc-8dea-56c3-8375-cf342553653f', 'After a betrayal', 'Make sense of the shock of being betrayed by a partner, steady yourself through the first weeks, decide what you want next, and rebuild trust in yourself, whether or not the relationship continues.', 'book-open', 'By the end of this course you will understand why betrayal hits so hard, have ways to steady yourself through intrusive thoughts and strong emotions, have thought through what you want from the relationship, and have started to rebuild trust in yourself and your own judgement.', ARRAY['betrayal', 'infidelity', 'relationships', 'trust']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After a betrayal');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '2e6c72c2-e18e-5545-81f9-fd2bb31649e0', (SELECT id FROM public.tracks WHERE name = 'After a betrayal' LIMIT 1), 'The shock', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why betrayal hurts so much",
      "content": "Discovering that a partner has had an affair, kept a serious secret or broken a fundamental promise can feel like the ground has disappeared. People often describe shock, numbness, rage, nausea, sleeplessness and a constant replaying of details.\n\nBetrayal hurts so deeply because it breaks the sense of safety a close relationship provides. The person you turned to for comfort is the person who caused the pain. It can also shake your trust in your own judgement: ''How did I not see it?''\n\nResearchers have noticed that the reactions after discovering infidelity can resemble those after a traumatic event: intrusive images, hypervigilance, difficulty concentrating and strong swings of emotion. These are normal responses to a profound shock."
    },
    {
      "number": 2,
      "title": "The first days and weeks",
      "content": "In the early days, it is common to feel you must decide immediately whether to stay or leave, to find out every detail, or to tell everyone. It usually helps to slow down.\n\nFocus on basics: sleep, food, water, and people who can support you without pushing you towards a decision. Try not to make major choices, such as moving out or ending a marriage, in the first days unless you are unsafe.\n\nYou may find yourself wanting to know every detail. Some information can help you make sense of what happened. Endless detail, especially graphic detail, often feeds intrusive images without bringing peace.",
      "exercise": {
        "name": "Steady the basics",
        "purpose": "Look after yourself in the first days.",
        "instructions": [
          "Write when you will eat and sleep today, even if you do not feel like it.",
          "Write one or two people who can support you without telling you what to do.",
          "Write one decision you will hold off on for now.",
          "Write one small thing that might comfort you today."
        ]
      }
    },
    {
      "number": 3,
      "title": "Intrusive thoughts and images",
      "content": "After a betrayal, thoughts and images of the affair or secret can intrude many times a day, especially at night or when you see reminders. This is the mind trying to process a shock.\n\nPushing the images away tends to make them return more often. It can help to notice them, name them (''there''s the image again''), and gently bring your attention back to something in front of you. Grounding through the senses, physical activity and talking to someone you trust can all help.\n\nIf intrusive images are severe, persistent or stopping you functioning after several weeks, it is worth speaking to your GP or a therapist.",
      "exercise": {
        "name": "A plan for the images",
        "purpose": "Have something ready when they come.",
        "instructions": [
          "Write when the intrusive images tend to come.",
          "Write one grounding step you will use, such as naming five things you can see.",
          "Write one activity that absorbs your attention.",
          "Write who you can message when it feels too much."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After a betrayal')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '2e6c72c2-e18e-5545-81f9-fd2bb31649e0');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ce3c6409-a091-5aeb-80ca-7013c4309e45', (SELECT id FROM public.tracks WHERE name = 'After a betrayal' LIMIT 1), 'Making sense of it', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Your feelings are allowed",
      "content": "After a betrayal, you may feel rage, grief, humiliation, jealousy, love, relief, and longing, sometimes all in one hour. You may want the person close and far away at the same time.\n\nNone of these feelings make you weak or foolish. Mixed feelings are normal, especially if the relationship has been long or important.\n\nIt can help to write feelings down without editing them, to move your body when anger is high, and to let yourself cry. Feelings that are expressed tend to pass more easily than feelings that are held in.",
      "exercise": {
        "name": "Let the feelings out",
        "purpose": "Give the feelings somewhere to go.",
        "instructions": [
          "Set a timer for ten minutes.",
          "Write everything you feel, without editing or judging.",
          "When the timer ends, read it back once.",
          "Write one thing you need right now."
        ]
      }
    },
    {
      "number": 2,
      "title": "It was not your fault",
      "content": "Many people blame themselves after a betrayal: if only I had been more attractive, more attentive, less busy. Relationship problems can be shared, but the decision to betray, to lie or to break an agreement was the other person''s choice.\n\nYou may want to understand what was happening in the relationship. That can be useful, especially if you are considering staying together. But understanding is different from taking the blame.\n\nNotice the voice that says it was your fault, and ask: would I say this to a friend in my situation?"
    },
    {
      "number": 3,
      "title": "Questions you might want answered",
      "content": "Some people find it helps to ask their partner a small number of key questions: how long it lasted, whether it has ended, whether there is any risk to their health, and why it happened. Others do not want to know.\n\nIf you do ask, choose the questions that will help you decide what to do, rather than those that will add painful images. Asking at an agreed time, perhaps with a counsellor, can stop questioning from taking over every conversation.\n\nIt is also important to look after your physical health. If there is any chance of a sexually transmitted infection, a sexual health clinic can test you confidentially.",
      "exercise": {
        "name": "The questions that matter",
        "purpose": "Choose what you really need to know.",
        "instructions": [
          "Write all the questions you have.",
          "Circle the ones that would help you decide what to do next.",
          "Cross out the ones that would mainly add painful detail.",
          "Decide when, and with whom, you might ask the circled ones."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After a betrayal')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ce3c6409-a091-5aeb-80ca-7013c4309e45');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '98884b2c-ff1c-5c52-9dbc-e4fec9ec907d', (SELECT id FROM public.tracks WHERE name = 'After a betrayal' LIMIT 1), 'Deciding what you want', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Stay, leave or wait",
      "content": "There is no right answer to whether to stay or leave after a betrayal. Some couples rebuild a stronger relationship. Others find that the betrayal shows the relationship was not right. Many people need time before they know.\n\nIt can help to consider: does your partner take full responsibility, without blaming you? Have they ended the affair or stopped the behaviour? Are they willing to be open and answer questions? Do you still share values and a vision for the future? Is there a pattern of betrayal?\n\nYou are allowed to take time. You do not have to know today.",
      "exercise": {
        "name": "Weigh it up",
        "purpose": "Think about what you want, at your own pace.",
        "instructions": [
          "Write what you would need to see from your partner to consider staying.",
          "Write what would make you know it was time to leave.",
          "Write what you want your life to look like in a year, either way.",
          "Write one thing that would help you decide, such as time, counselling or advice."
        ]
      }
    },
    {
      "number": 2,
      "title": "If you try to rebuild",
      "content": "Rebuilding after infidelity is possible, and couples therapy can help. Research on recovery after affairs suggests a few key elements: the partner who betrayed takes responsibility and shows genuine remorse; there is openness and transparency for a period; both people understand what was happening in the relationship; and trust is rebuilt slowly through consistent actions.\n\nForgiveness, if it comes, is usually a process over many months rather than a single moment. It does not mean forgetting or excusing what happened.\n\nIt is normal for setbacks to happen, such as a reminder triggering fresh hurt months later."
    },
    {
      "number": 3,
      "title": "If you decide to leave",
      "content": "Leaving after a betrayal brings its own grief, even when it is the right choice. You may grieve not only the relationship, but the future you planned and the person you thought you knew.\n\nPractical support matters: legal advice if you were married or share property, a plan for children if you have them, and somewhere to live. Emotional support matters just as much.\n\nAllow yourself to grieve, and to feel anger, relief and loneliness. These feelings ease with time."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After a betrayal')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '98884b2c-ff1c-5c52-9dbc-e4fec9ec907d');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'bf851c14-b1a8-5c80-8554-a79eb229b9e5', (SELECT id FROM public.tracks WHERE name = 'After a betrayal' LIMIT 1), 'Rebuilding trust in yourself', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Trusting your own judgement again",
      "content": "Betrayal can leave you doubting your ability to read people. You may feel you should have known, or worry that you will never trust anyone again.\n\nIt can help to remember that deception is designed not to be noticed. Many people are betrayed by partners who are skilled at hiding things. Not seeing it says more about their efforts to hide than about your judgement.\n\nRebuilding trust in yourself means listening to your instincts, noticing when something feels off, and giving yourself credit for the good decisions you make.",
      "exercise": {
        "name": "Evidence of good judgement",
        "purpose": "Remind yourself you can trust yourself.",
        "instructions": [
          "Write three times you made a good decision about a person or situation.",
          "Write what helped you make those decisions.",
          "Write one gut feeling you want to listen to more in future.",
          "Write one thing you would say to a friend who doubted themselves after being betrayed."
        ]
      }
    },
    {
      "number": 2,
      "title": "Looking after yourself",
      "content": "Betrayal can affect self-worth, body image and confidence. It is common to compare yourself with the other person.\n\nIt helps to spend time with people who value you, to do things that remind you of who you are outside the relationship, and to treat yourself with the kindness you would show a friend. Exercise, sleep and time outdoors all support mood.\n\nIf you are struggling with low mood, anxiety, intrusive thoughts or difficulty functioning, speak to your GP or a therapist."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered the shock of betrayal, steadying yourself through the early weeks, making sense of your feelings, deciding what you want, and rebuilding trust in yourself.\n\nHealing after betrayal takes time, often longer than people expect. It is not linear. Some days will feel better, others worse.\n\nCome back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My way forward",
        "purpose": "Carry forward what helps.",
        "instructions": [
          "Write one thing that has helped you most so far.",
          "Write one thing you want to keep doing for yourself.",
          "Write one person you can turn to.",
          "Write one hope you have for the next six months."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After a betrayal')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'bf851c14-b1a8-5c80-8554-a79eb229b9e5');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'f5d34b0a-36f2-5cfb-b526-0f0dee4492fd', 'Separating well: the end of a long relationship', 'Get through the end of a marriage or long relationship: the grief and practical upheaval, co-parenting if you have children, and building a life that is your own again.', 'book-open', 'By the end of this course you will understand the emotional stages of separation, have ways to manage contact and conflict with your former partner, have a plan for supporting your children if you have them, and have started to rebuild your own identity and support.', ARRAY['separation', 'divorce', 'relationships', 'co-parenting']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Separating well: the end of a long relationship');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '9ff3d067-64f4-5e8a-9b2e-d5fe7abdf583', (SELECT id FROM public.tracks WHERE name = 'Separating well: the end of a long relationship' LIMIT 1), 'The end', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A loss like no other",
      "content": "Separation and divorce are among the most stressful experiences people go through. They often bring grief, fear, anger, guilt and relief all at once, along with practical upheaval: money, housing, children, friendships, and sometimes work.\n\nEven when separating is the right decision, and even if you chose it, it is still a loss: of a partner, a shared history, a family shape and an imagined future.\n\nThere is no right way to feel. Many people swing between emotions from one hour to the next. This is a normal part of adjusting to a big change."
    },
    {
      "number": 2,
      "title": "Waves of grief",
      "content": "Grief after separation often comes in waves. You may feel fine one day and devastated the next, especially around anniversaries, holidays or handovers of children.\n\nUnlike grief after a death, the person is still alive. You may see them, hear about their new life, or need to keep in contact. This can make the grief feel complicated and drawn out.\n\nIt helps to let the waves come and pass rather than fight them, to talk to people you trust, and to be patient with yourself.",
      "exercise": {
        "name": "Notice the waves",
        "purpose": "Understand your own pattern of grief.",
        "instructions": [
          "For a week, note when grief feels strongest.",
          "Note what happened just before: a message, a place, a time of day.",
          "Write one thing that helps when a wave comes.",
          "Plan one comforting thing for the times you know will be hard."
        ]
      }
    },
    {
      "number": 3,
      "title": "Looking after yourself in the upheaval",
      "content": "Separation can disrupt sleep, eating and routines. Basic self-care matters more than usual: regular meals, sleep, movement and time outdoors.\n\nIt is common to want to numb the pain with alcohol, work, or rushing into a new relationship. These can bring short-term relief but often delay healing.\n\nLean on people who can listen without taking sides or pushing you. If you feel very low, hopeless or unable to cope, speak to your GP.",
      "exercise": {
        "name": "A simple daily anchor",
        "purpose": "Keep one steady routine through the change.",
        "instructions": [
          "Choose one routine to keep every day, such as a morning walk or a regular bedtime.",
          "Write when you will do it.",
          "Write one person you will contact this week.",
          "Write one thing you will avoid using to numb feelings."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Separating well: the end of a long relationship')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '9ff3d067-64f4-5e8a-9b2e-d5fe7abdf583');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '2ac69a9c-62ee-545e-82c1-475dad836359', (SELECT id FROM public.tracks WHERE name = 'Separating well: the end of a long relationship' LIMIT 1), 'Contact and conflict', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Managing contact with your former partner",
      "content": "If you have children, shared property or shared friends, you may need ongoing contact with your former partner. This can be painful, especially in the early months.\n\nIt can help to keep communication brief, polite and focused on practical matters. Written messages can give you time to think before replying. Some people find it useful to treat it like a business relationship: respectful, clear and limited.\n\nYou do not have to answer every message immediately, or respond to provocation.",
      "exercise": {
        "name": "The brief reply",
        "purpose": "Respond calmly to a difficult message.",
        "instructions": [
          "Think of a recent message that upset you.",
          "Write the reply you felt like sending, then put it aside.",
          "Write a reply that is brief, informative, friendly and firm.",
          "Wait an hour before deciding which to send."
        ]
      }
    },
    {
      "number": 2,
      "title": "When conflict is high",
      "content": "Some separations involve high conflict: repeated arguments, blame, criticism or attempts to control. This is exhausting and can affect your mental health and your children''s wellbeing.\n\nStrategies that help include keeping communication in writing, using a parenting app or a neutral third party, sticking to agreed arrangements, and not discussing the relationship in front of children.\n\nIf you feel unsafe, threatened or controlled, your safety comes first. Domestic abuse services can give confidential advice, and in an emergency call your local emergency number."
    },
    {
      "number": 3,
      "title": "Practical steps",
      "content": "Separation often brings practical decisions about money, housing, children and legal arrangements. These can feel overwhelming.\n\nBreaking them into smaller steps helps. Find out what support is available: legal advice services, mediation, financial guidance and charities for separating families. Mediation can help couples agree arrangements without going to court and is often less stressful.\n\nYou do not have to do everything at once. Prioritise what is urgent and leave the rest for later.",
      "exercise": {
        "name": "Sort the practical list",
        "purpose": "Make the practical side feel manageable.",
        "instructions": [
          "List all the practical decisions you are facing.",
          "Mark each as urgent, soon or later.",
          "For the most urgent, write one small first step.",
          "Write where you could get advice or help."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Separating well: the end of a long relationship')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '2ac69a9c-62ee-545e-82c1-475dad836359');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'a4933b2a-6f35-59c9-a410-c91151cf653f', (SELECT id FROM public.tracks WHERE name = 'Separating well: the end of a long relationship' LIMIT 1), 'Children and separation', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "What children need",
      "content": "Research consistently shows that children cope best with separation when they are protected from ongoing conflict, have a warm relationship with both parents where safe, have stability and routine, and are told what is happening in a way that fits their age.\n\nChildren often worry that the separation is their fault, or that they will lose a parent. They need repeated reassurance that both parents love them and that the separation is an adult decision.\n\nIt is not the separation itself that harms children most, but exposure to high conflict."
    },
    {
      "number": 2,
      "title": "Telling children and helping them cope",
      "content": "If possible, tell children together, in simple language, without blaming each other. Explain what will change and what will stay the same, such as school, friends and pets.\n\nExpect a range of reactions: sadness, anger, clinginess, changes in behaviour or sleep, or apparently no reaction at all. Keep routines steady, let them express feelings, and keep listening.\n\nAvoid asking children to carry messages, take sides, or keep secrets from the other parent.",
      "exercise": {
        "name": "Plan the conversation",
        "purpose": "Prepare what to say to your children.",
        "instructions": [
          "Write two or three simple sentences explaining the separation.",
          "Write what will stay the same for them.",
          "Write what will change, and when.",
          "Write how you will remind them it is not their fault and they are loved."
        ]
      }
    },
    {
      "number": 3,
      "title": "Co-parenting",
      "content": "Co-parenting means working together as parents even though you are no longer a couple. It does not require friendship, but it does require respect and focus on the children.\n\nHelpful habits include consistent routines between homes, clear handovers, sharing important information, and not criticising the other parent in front of the children.\n\nIf co-parenting is very difficult, parallel parenting, where each parent manages their own time with minimal contact, can reduce conflict."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Separating well: the end of a long relationship')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'a4933b2a-6f35-59c9-a410-c91151cf653f');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ee5d6814-f65a-5761-912d-22da5fd31498', (SELECT id FROM public.tracks WHERE name = 'Separating well: the end of a long relationship' LIMIT 1), 'A life of your own', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Who am I now?",
      "content": "After a long relationship, it is common to feel you have lost part of your identity. Your routines, friendships, home and plans may all have been shared.\n\nThis can also be a chance to rediscover what you enjoy, what you value and who you want to be. Some people return to old interests; others try something new.\n\nYou do not have to have it all worked out. Small steps, such as trying a class, meeting a friend or rearranging your home, can help you begin to feel like yourself again.",
      "exercise": {
        "name": "Rediscover yourself",
        "purpose": "Reconnect with who you are.",
        "instructions": [
          "Write three things you enjoyed before the relationship, or have always wanted to try.",
          "Write three values that matter to you now.",
          "Choose one small activity that fits one of these.",
          "Plan when you will do it."
        ]
      }
    },
    {
      "number": 2,
      "title": "Building your support",
      "content": "Separation can change friendships. Some friends may take sides or drift away. Others may become closer.\n\nIt helps to invest in the relationships that support you, and to be open to new ones. Support groups for separated and divorced people, online or in person, can be a place to feel understood.\n\nIf you notice persistent low mood, anxiety or difficulty coping, talking therapy can help you process the separation and plan for the future."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered the grief of separation, looking after yourself, managing contact and conflict, supporting children, and building a life of your own.\n\nRecovery from separation takes time. Many people find that, a year or two on, they feel stronger and clearer about what they want.\n\nCome back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My next chapter",
        "purpose": "Carry forward what helps.",
        "instructions": [
          "Write one thing that has helped you cope so far.",
          "Write one practical step you will take next.",
          "Write one way you will look after yourself.",
          "Write one hope for the year ahead."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Separating well: the end of a long relationship')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ee5d6814-f65a-5761-912d-22da5fd31498');
