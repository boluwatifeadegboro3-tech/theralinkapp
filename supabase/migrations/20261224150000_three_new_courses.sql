-- Three new courses so every Library read leads to a course on its subject:
-- body image and eating, neurodivergence, and identity, belonging and discrimination.
-- Each course is added only if no course with that name exists, so this is safe to run twice.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71', 'Making peace with your body', 'Understand why body worries take hold, loosen checking and comparing, rebuild a steadier relationship with food, and know when to get specialist help.', 'book-open', 'By the end of this course you will understand what keeps body worries going, have practical ways to cut back checking and comparison, eat more regularly with less guilt, and know the signs that mean specialist support would help.', ARRAY['body image', 'eating', 'self-worth']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Making peace with your body');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'f405e02c-0b6b-55fa-81f2-a6e5ed7bfdfe', '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71', 'Why body worries take hold', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Body image is a relationship, not a measurement",
      "content": "Body image is how you think, feel and behave towards your body. It is not the same as how your body looks. Two people with very similar bodies can feel completely differently about them, and the same person can feel very differently about their body from one week to the next.\n\nThis matters because it means body image can change without your body changing. Research on body image treatment consistently finds that the most lasting improvements come from changing the relationship, how much attention the body gets, what it is used to judge, and what you avoid because of it, rather than from changing appearance.\n\nThis course works on that relationship. It does not ask you to love every part of yourself. It aims for something more realistic: a body that takes up less of your attention, so the rest of your life has more room."
    },
    {
      "number": 2,
      "title": "Where the worry comes from",
      "content": "Body worries rarely come from nowhere. Common roots include comments in childhood or adolescence, teasing, a family culture of dieting, a sport or career where appearance was judged, illness or bodily change, and years of images that present one narrow body type as normal.\n\nKnowing where a worry came from does not make it vanish, but it can change how you hold it. A belief such as ''my body is the problem'' often started as someone else''s opinion that was absorbed before you were old enough to question it.\n\nNoticing the origin of a belief is the first step in deciding whether you still agree with it.",
      "exercise": {
        "name": "Trace one belief",
        "purpose": "See where one body belief came from.",
        "instructions": [
          "Write one belief you hold about your body, in a single sentence.",
          "Note the earliest time you remember thinking or hearing it.",
          "Write who or what taught it to you.",
          "Ask yourself: would I say this to a friend with my body?"
        ]
      }
    },
    {
      "number": 3,
      "title": "How checking and avoiding keep worry going",
      "content": "Most body worries are kept going by two kinds of behaviour. The first is checking: looking in mirrors, pinching or measuring, weighing often, comparing in photographs, or asking others for reassurance. The second is avoiding: covering up, avoiding mirrors entirely, turning down events, or not being photographed.\n\nBoth bring short-term relief. Both make the worry stronger over time. Checking trains attention onto the parts you dislike, and the closer you look, the more flaws you find. Avoiding prevents you ever learning that you can cope.\n\nThe next module works on both, gently and one step at a time."
    },
    {
      "number": 4,
      "title": "What a better relationship looks like",
      "content": "A healthier body image is not constant confidence. It usually looks like this: you notice a critical thought about your body, and you can let it pass without acting on it. You eat when you are hungry without long negotiations. You go to the beach, the party or the gym class even on days you feel self-conscious.\n\nPeople describe it as the volume coming down rather than the voice disappearing. That is a realistic and achievable aim.\n\nAs you go through the course, track your progress by what you are doing more of, not by how you feel about your reflection.",
      "exercise": {
        "name": "What would I do more of?",
        "purpose": "Set aims based on living, not appearance.",
        "instructions": [
          "List three things you avoid or limit because of how you feel about your body.",
          "For each, write what you would do if the worry were quieter.",
          "Circle the one that feels most possible in the next month."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'f405e02c-0b6b-55fa-81f2-a6e5ed7bfdfe');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fa4d6644-bba5-5b4e-acb8-8640312237e4', '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71', 'Checking and comparing less', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Mapping your checking",
      "content": "Before you can reduce checking, it helps to see it clearly. Many people are surprised by how often they check once they start counting: glances in shop windows, adjusting clothes, touching the stomach, zooming in on photographs, weighing every morning.\n\nFor three days, keep a simple tally of each kind of check. Note roughly how long each lasts and how you feel afterwards. You are not trying to change anything yet, only to notice.\n\nMost people find that checking makes them feel worse, not better, even when it promises reassurance.",
      "exercise": {
        "name": "Three-day checking tally",
        "purpose": "See how often and how you check.",
        "instructions": [
          "Write down the kinds of checking you do.",
          "Keep a tally for each over three days.",
          "Note how you feel straight after a check.",
          "At the end, notice which check happens most."
        ]
      }
    },
    {
      "number": 2,
      "title": "Cutting back one check at a time",
      "content": "Choose the check you do most and reduce it in a planned way. If you weigh daily, move to once a week at a set time. If you look in the mirror many times a day, limit it to getting ready, and look at your whole self rather than one part.\n\nThe urge to check will rise at first. That is expected. Urges peak and pass, usually within twenty to thirty minutes, if you do not act on them. Each time you ride one out, the next tends to be a little weaker.\n\nThe Breaking body checking exercise in the Toolkit takes you through this step by step."
    },
    {
      "number": 3,
      "title": "Comparison and the highlight reel",
      "content": "Comparing bodies is one of the fastest ways to feel worse. We tend to compare upwards, with people we see as more attractive, and we compare our whole, unedited selves with other people''s most flattering, often filtered images.\n\nTwo changes help. First, curate what you see: unfollow accounts that leave you feeling worse, and add ones showing a range of bodies doing ordinary things. Second, when you notice a comparison, name it (''I am comparing'') and bring your attention back to what you were doing.\n\nYou cannot stop every comparison, but you can stop feeding them."
    },
    {
      "number": 4,
      "title": "Using your body, not just looking at it",
      "content": "When the body is treated mainly as something to be looked at, it is easy to judge. Shifting attention to what the body does, carrying shopping, hugging someone, walking somewhere you love, tasting food, can loosen that.\n\nThis is not about forced gratitude. It is about giving your attention a wider range of things to notice. Movement chosen for enjoyment rather than to change shape is particularly helpful.\n\nThis week, pick one activity where you use your body for pleasure or function, and notice what it lets you do.",
      "exercise": {
        "name": "What my body did today",
        "purpose": "Widen attention beyond appearance.",
        "instructions": [
          "Each evening for a week, write three things your body let you do.",
          "Include ordinary things, such as climbing stairs or laughing.",
          "At the end of the week, read the list back."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fa4d6644-bba5-5b4e-acb8-8640312237e4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ea372ffa-7b86-59f9-a70d-5222f045e526', '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71', 'Food without the fight', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why regular eating matters",
      "content": "Long gaps without food, strict rules and skipped meals are among the strongest triggers for overeating and bingeing. When the body goes too long without enough fuel, hunger builds, thinking narrows onto food, and control becomes harder.\n\nThe most effective first step in evidence-based treatment for binge eating and bulimia is regular eating: three meals and two or three snacks, with no more than three or four hours between them. This is done whatever happened at the previous meal.\n\nRegular eating often reduces bingeing within weeks, even before anything else changes."
    },
    {
      "number": 2,
      "title": "Loosening food rules",
      "content": "Many people carry rules about food: no carbohydrates after six, never dessert, only ''clean'' foods. Rules feel like control but they set up a cycle. A rule is broken, guilt follows, and the next step is either more restriction or giving up entirely.\n\nNotice your rules and write them down. Pick one that causes the most stress and test it gently, for example by having a planned portion of a food you have labelled ''bad'', at a meal, with someone you feel safe with.\n\nThe aim is flexibility, not perfection.",
      "exercise": {
        "name": "My food rules",
        "purpose": "See the rules that drive guilt and restriction.",
        "instructions": [
          "List the food rules you follow.",
          "Mark how much stress each one causes, from 1 to 5.",
          "Pick one lower-stress rule to bend this week, in a planned way.",
          "Afterwards, note what actually happened."
        ]
      }
    },
    {
      "number": 3,
      "title": "Emotional eating without shame",
      "content": "Eating for comfort is a normal human behaviour. It becomes a problem when it is the only way to cope, or when it leads to a cycle of eating, shame and restriction.\n\nWhen you notice an urge to eat that is not about hunger, pause and name what you feel. Then choose: you might still eat, mindfully and without punishment, or you might try another form of comfort, such as a walk, a warm drink, a call, or the Urge surfing exercise.\n\nBoth choices are allowed. What changes things is having a choice."
    },
    {
      "number": 4,
      "title": "After a hard day with food",
      "content": "Everyone has days when eating feels chaotic. What happens next matters more than the day itself. The urge to make up for it, by skipping meals or exercising hard, usually restarts the cycle.\n\nInstead, return to your next planned meal or snack at the usual time. Be curious rather than critical: what made today harder? Too long without food, a stressful event, a rule that felt broken?\n\nTreat each hard day as information, not as failure.",
      "exercise": {
        "name": "Next meal, not making up",
        "purpose": "Break the restrict-binge cycle after a hard day.",
        "instructions": [
          "Write when your next planned meal or snack is.",
          "Write one thing that made today harder.",
          "Write one kind sentence to yourself.",
          "Eat your next meal as planned."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ea372ffa-7b86-59f9-a70d-5222f045e526');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '5ebc043d-b9b8-550d-af37-c7289e4b4350', '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71', 'Getting the right help', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When it is more than body worry",
      "content": "Body worry is common. An eating disorder is a serious mental health condition that needs specialist support. Signs that it may be more than everyday worry include: losing a lot of weight or failing to gain weight during growth, making yourself sick, using laxatives or exercise to compensate for eating, regular bingeing, a very narrow range of foods, or thoughts about food and weight taking up most of your day.\n\nBody dysmorphic disorder, where a perceived flaw causes severe distress and hours of checking, is also a recognised condition with effective treatment.\n\nIf any of this sounds familiar, please talk to a doctor. Early help makes a real difference."
    },
    {
      "number": 2,
      "title": "Talking to a professional",
      "content": "Many people put off seeking help because they worry they are ''not ill enough''. There is no threshold you have to reach. If food or your body is affecting your life, it is worth raising.\n\nWhen you speak to a doctor or therapist, it helps to be specific: how often you eat, any bingeing or compensating, changes in weight, and how much time the worry takes up. Bringing notes is completely acceptable.\n\nThe Eating disorder support plan in the Toolkit can help you prepare.",
      "exercise": {
        "name": "Prepare to ask for help",
        "purpose": "Make a first appointment easier.",
        "instructions": [
          "Write three things you want the professional to know.",
          "Note any behaviours you find hard to say out loud.",
          "Write one question you want answered.",
          "Decide who you could tell that you are going."
        ]
      }
    },
    {
      "number": 3,
      "title": "Supporting someone else",
      "content": "If someone you love is struggling with eating or their body, it is natural to want to fix it. What usually helps more is calm, steady concern. Speak to them privately, describe what you have noticed without commenting on weight or appearance, and say that you care.\n\nAvoid arguing about food or making rules for them. Encourage professional help and offer practical support, such as going to an appointment with them.\n\nLook after yourself too. Supporting someone through an eating disorder is demanding, and carers'' support groups exist for good reason."
    },
    {
      "number": 4,
      "title": "Bringing it together",
      "content": "This course has looked at body image as a relationship, the role of checking, avoiding and comparing, regular and flexible eating, and when to seek specialist support.\n\nProgress is rarely a straight line. There will be weeks when old habits return, especially under stress. That is normal. Come back to the parts of this course that helped most.\n\nKeep measuring progress by what you are able to do and enjoy, not by your reflection.",
      "exercise": {
        "name": "My plan from here",
        "purpose": "Carry the most useful parts forward.",
        "instructions": [
          "Write the two ideas from this course that helped most.",
          "Write one checking or avoiding habit you will keep working on.",
          "Write one thing you will do if things get harder.",
          "Save this somewhere you can find it."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '7a3f1c2e-5b4d-4e8a-9c61-2f0b8d3e4a71')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '5ebc043d-b9b8-550d-af37-c7289e4b4350');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364', 'Working with your brain', 'For ADHD, autism and other neurodivergent minds: understand how your brain works, set up days that fit it, manage energy and sensory load, and ask for what you need.', 'book-open', 'By the end of this course you will understand your own patterns of attention, energy and sensory needs, have a day structure that works with your brain, and know how to ask for adjustments at work, study and home.', ARRAY['neurodivergence', 'adhd', 'autism']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Working with your brain');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '8a475558-8a88-51cf-8867-744d968d4a6b', '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364', 'Understanding your brain', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Different, not deficient",
      "content": "Neurodivergence describes brains that work differently from what is considered typical, including ADHD, autism, dyslexia, dyspraxia and others. These differences bring real challenges, often in environments designed for other kinds of minds, and real strengths too.\n\nMany adults, especially women and people from groups that were less often assessed, are identified late, after years of feeling that they were simply failing at things others found easy. Learning the reason can bring relief, grief, or both.\n\nThis course is not about fixing your brain. It is about understanding it well enough to set up your life so it works with you rather than against you."
    },
    {
      "number": 2,
      "title": "Attention, interest and the now",
      "content": "ADHD is less a lack of attention than difficulty directing it. Attention often flows easily to what is interesting, new, urgent or challenging, and stalls on what is important but dull. Time can feel like two zones: now, and not now.\n\nThis explains why deadlines produce bursts of focus, why starting is harder than continuing, and why good intentions about next week rarely survive.\n\nStrategies that work tend to bring ''not now'' into ''now'': visible timers, body doubling, breaking tasks into first steps, and adding interest or urgency deliberately.",
      "exercise": {
        "name": "What switches me on",
        "purpose": "Find the conditions that help your attention.",
        "instructions": [
          "Think of three times you focused well.",
          "Note what was present: interest, urgency, novelty, another person, music.",
          "Write one way to bring that condition to a task you are avoiding."
        ]
      }
    },
    {
      "number": 3,
      "title": "Sensory processing and overload",
      "content": "Many neurodivergent people experience sensory input more intensely, or less intensely, than others. Bright lights, background noise, scratchy fabrics or crowded spaces can build up across a day until the nervous system has nothing left.\n\nOverload can look like irritability, shutting down, tears, or needing to leave immediately. It is not overreacting. It is a brain that has reached capacity.\n\nKnowing your own sensory profile, what drains you and what restores you, lets you plan rather than react. The My sensory profile exercise helps you map it."
    },
    {
      "number": 4,
      "title": "Masking and its cost",
      "content": "Masking means hiding or suppressing natural traits to fit in: copying others'' expressions, rehearsing conversations, forcing eye contact, holding in movement. Many people mask so well that no one, including themselves, realised they were neurodivergent.\n\nMasking can help in the short term but it is exhausting. Long-term masking is linked to burnout, anxiety and losing touch with who you are.\n\nYou do not have to stop masking everywhere. The aim is to choose where you mask, and to have places where you do not have to.",
      "exercise": {
        "name": "Where I mask",
        "purpose": "See where masking costs you most.",
        "instructions": [
          "List the places and people you mask around.",
          "Rate how draining each is, from 1 to 5.",
          "Name one place where you could mask a little less.",
          "Name one place where you never have to mask, or would like to."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '8a475558-8a88-51cf-8867-744d968d4a6b');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '296d0fb3-f82f-5eee-95e1-76558f721155', '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364', 'Days that fit your brain', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "External structure, not willpower",
      "content": "Neurodivergent brains often have trouble holding plans internally. Relying on memory and willpower leads to missed tasks and self-blame. External structure carries that load instead.\n\nUseful tools include visible lists, alarms with labels, a single place for keys and bills, and routines anchored to things that already happen, such as taking medication when you put the kettle on.\n\nThe aim is to remember less, not to try harder."
    },
    {
      "number": 2,
      "title": "Getting started",
      "content": "Starting is often the hardest part. A task can feel like a wall with no door. Making the first step tiny and specific creates the door: not ''do the tax return'', but ''open the email from the accountant''.\n\nOther helps include body doubling, working alongside someone, in person or online; a five-minute timer with permission to stop; and doing the task somewhere different.\n\nThe Getting unstuck exercise in the Toolkit breaks a task into first steps for you.",
      "exercise": {
        "name": "Find the door",
        "purpose": "Turn a stuck task into a first step.",
        "instructions": [
          "Write the task you are avoiding.",
          "Write the very first physical action, small enough to do in two minutes.",
          "Decide where and when you will do it.",
          "Set a five-minute timer and start."
        ]
      }
    },
    {
      "number": 3,
      "title": "Time you can see",
      "content": "Time blindness, difficulty sensing how much time has passed or how long things take, is common in ADHD. It leads to lateness, overcommitting and last-minute rushes.\n\nMake time visible: analogue clocks, visual timers, calendar blocks with travel time added, and alarms ten minutes before you need to leave rather than at the time.\n\nWhen estimating how long something will take, try doubling your first guess. Most people find that closer to the truth."
    },
    {
      "number": 4,
      "title": "Setting up your day",
      "content": "A day that works for your brain usually has a few anchors: a consistent start, meals at roughly regular times, one or two priority tasks rather than a long list, and planned breaks before you run out.\n\nPut demanding tasks at the time your focus is best. Group similar tasks to reduce switching. Leave buffer time, because transitions take longer than you expect.\n\nThe Set up your day your way exercise helps you build this.",
      "exercise": {
        "name": "My anchor points",
        "purpose": "Build a day structure that fits you.",
        "instructions": [
          "Write when your focus is usually best.",
          "Choose two daily anchors, such as a set wake time or a lunch break.",
          "Pick one priority task for tomorrow and put it in your best time.",
          "Add one planned break."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '296d0fb3-f82f-5eee-95e1-76558f721155');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '55acff37-df6a-5278-a4fa-3629db06f657', '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364', 'Energy, overwhelm and recovery', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Your energy budget",
      "content": "Neurodivergent people often spend extra energy on things others do automatically: social interaction, sensory filtering, masking, organising. That means energy runs out sooner, and recovery takes longer.\n\nThink of each day as having a budget. Note what drains you and what restores you. Plan your week so that heavy days are followed by lighter ones, and so that restoration is scheduled, not left to whatever is left over.\n\nThe Energy and masking map exercise helps you see your own budget."
    },
    {
      "number": 2,
      "title": "Recognising shutdown and meltdown",
      "content": "Meltdowns and shutdowns happen when the nervous system is overwhelmed. A meltdown is an outward release: crying, shouting, needing to move. A shutdown is inward: going quiet, unable to speak or decide.\n\nNeither is a choice or a tantrum. Both are signs of overload. Early warning signs often come first, such as irritability, losing words, needing to leave, or stimming more.\n\nLearning your warning signs gives you time to reduce input before you reach the edge.",
      "exercise": {
        "name": "My warning signs",
        "purpose": "Catch overload earlier.",
        "instructions": [
          "Think about your last meltdown or shutdown.",
          "Write what you noticed in the hour before.",
          "Write two things that reduce input quickly for you.",
          "Share the list with someone close, if you want to."
        ]
      }
    },
    {
      "number": 3,
      "title": "Neurodivergent burnout",
      "content": "Neurodivergent burnout is a state of deep exhaustion, loss of skills and reduced tolerance for sensory input, often after long periods of masking or coping with demands that do not fit. It can last months.\n\nRecovery usually needs a real reduction in demands, time without masking, plenty of sensory rest, and returning to interests that restore you. Pushing through tends to make it worse.\n\nIf you recognise this, talk to someone you trust and consider whether any demands can be paused."
    },
    {
      "number": 4,
      "title": "Restoring yourself",
      "content": "Restoration is personal. For some it is time alone in a dim room. For others it is a special interest, movement, stimming, music, or time with one safe person.\n\nList what genuinely restores you, not what you think should. Then schedule it, especially after demanding days.\n\nRest is not a reward for finishing everything. It is what makes the next day possible.",
      "exercise": {
        "name": "What restores me",
        "purpose": "Plan recovery before you need it.",
        "instructions": [
          "List five things that truly restore you.",
          "Mark which ones need under ten minutes.",
          "Choose one to schedule after your next demanding day."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '55acff37-df6a-5278-a4fa-3629db06f657');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'd63eaa39-8a08-5ccd-a74f-ef2451deb01e', '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364', 'Asking for what you need', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Adjustments are your right",
      "content": "In many countries, people with neurodivergent conditions are entitled to reasonable adjustments at work and in education. These are changes that remove barriers, such as noise-cancelling headphones, written instructions, flexible hours, a quieter desk or extra time in exams.\n\nYou do not always need a formal diagnosis to ask. Many adjustments cost little and help everyone.\n\nThe Adjustments I need exercise helps you work out what would make the biggest difference."
    },
    {
      "number": 2,
      "title": "Deciding what to share",
      "content": "Whether to tell an employer, tutor, friend or partner about being neurodivergent is your decision. There is no right answer. Sharing can lead to understanding and support. It can also feel risky.\n\nYou can share a little or a lot. You might name a diagnosis, or simply describe what helps: ''I work best with written instructions''.\n\nThink about what you want from sharing, and choose who and how based on that.",
      "exercise": {
        "name": "What I want to share",
        "purpose": "Plan a disclosure on your terms.",
        "instructions": [
          "Write who you are thinking of telling.",
          "Write what you hope will change if you do.",
          "Write the words you would use, in one or two sentences.",
          "Decide when and how you would say it."
        ]
      }
    },
    {
      "number": 3,
      "title": "Rejection sensitivity",
      "content": "Many people with ADHD experience intense emotional pain in response to real or perceived rejection or criticism. A neutral comment can feel like a blow, and the feeling can arrive fast and strong.\n\nNaming it helps: ''This is rejection sensitivity, and the feeling is bigger than the facts.'' Then check the facts before acting. The Did they really reject me? exercise takes you through this.\n\nKnowing this pattern also helps you choose environments and people who give feedback kindly."
    },
    {
      "number": 4,
      "title": "Bringing it together",
      "content": "This course has covered how your attention, senses and energy work, how to build days that fit, how to recognise and recover from overload, and how to ask for what you need.\n\nUnderstanding your brain is an ongoing process. What works will shift with life stages, stress and environment. Keep experimenting, and drop strategies that do not fit you, however well they work for others.\n\nYou are not broken. You are learning the manual for a brain that did not come with one.",
      "exercise": {
        "name": "My manual",
        "purpose": "Keep what works for you in one place.",
        "instructions": [
          "Write three things you have learned about how your brain works.",
          "Write three strategies that help.",
          "Write two adjustments you want to ask for.",
          "Save it where you can find it on hard days."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = '3c8e2a91-6f4b-4d27-b8a5-91e0c7d2f364')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'd63eaa39-8a08-5ccd-a74f-ef2451deb01e');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95', 'Belonging as yourself', 'For questions of identity, culture, faith, gender and sexuality, and for living with discrimination: understand yourself at your own pace and find people and places where you belong.', 'book-open', 'By the end of this course you will have a clearer sense of who you are and what matters to you, ways to look after yourself after discrimination, a plan for sharing parts of yourself safely, and steps towards people who understand.', ARRAY['identity', 'belonging', 'discrimination']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Belonging as yourself');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '4fae4fa9-1fa9-50a3-aa00-be84cda2058c', 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95', 'Who you are, at your own pace', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Identity is allowed to change",
      "content": "Identity is the sense of who you are: your values, relationships, culture, beliefs, gender, sexuality and the roles you play. It is not fixed. People revisit it after big life changes, in new places, or simply as they grow.\n\nQuestioning parts of your identity is normal and healthy. It does not mean something is wrong, and it does not need to be resolved quickly.\n\nThis course gives you space to explore, without anyone telling you what the answer should be."
    },
    {
      "number": 2,
      "title": "Values as a compass",
      "content": "When identity feels uncertain, values can be steadier. Values are not goals you complete, but directions you move in: honesty, care, creativity, fairness, faith, freedom.\n\nKnowing your values helps you make choices that fit who you are, even when other questions are still open.\n\nThe Values compass exercise in the Toolkit helps you name yours.",
      "exercise": {
        "name": "Five values",
        "purpose": "Find steady ground while other questions stay open.",
        "instructions": [
          "Write five things that matter deeply to you.",
          "For each, write one recent time you acted on it.",
          "Circle the value you most want to live by this month."
        ]
      }
    },
    {
      "number": 3,
      "title": "Exploring without pressure",
      "content": "Exploring identity can involve reading, talking to people with similar experiences, trying new ways of dressing, naming yourself differently in private, or spending time in new communities.\n\nThere is no deadline and no required order. You can try something and decide it does not fit. You can hold more than one possibility at once.\n\nThe Who I am, at my pace exercise gives you a private place to reflect."
    },
    {
      "number": 4,
      "title": "When others expect a different you",
      "content": "Families, cultures and communities often hold expectations about who you should be: your career, your partner, your faith, how you dress. When your sense of yourself differs, it can bring guilt, conflict or a feeling of living two lives.\n\nIt is possible to love people and disagree with their expectations. It is also possible to choose, for now, how much of yourself to show in different places, for your own safety or peace.\n\nNeither choice makes you a fraud.",
      "exercise": {
        "name": "Two lists",
        "purpose": "Separate others'' expectations from your own wishes.",
        "instructions": [
          "Write what others expect of you, in one list.",
          "Write what you want for yourself, in another.",
          "Mark where the lists agree and where they differ.",
          "Pick one difference you want to think about further."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '4fae4fa9-1fa9-50a3-aa00-be84cda2058c');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '663be095-dd8d-51d5-a6ef-38ae69ee3fe7', 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95', 'Culture, faith and home', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Living between cultures",
      "content": "People who grow up between cultures, through migration, mixed heritage or moving away from home, often describe belonging fully to neither. They may feel too much of one culture in one place and too much of the other somewhere else.\n\nThis in-between position can be lonely. It can also be a strength: the ability to move between worlds, understand different perspectives and choose what to carry forward.\n\nThe Between two cultures exercise helps you look at what you want to keep from each."
    },
    {
      "number": 2,
      "title": "Faith, doubt and changing beliefs",
      "content": "Faith can be a deep source of meaning, community and comfort. Doubt, changing beliefs or leaving a faith community can be painful, especially when family and identity are tied to it.\n\nThere is no right outcome. Some people deepen their faith, some reshape it, some leave. What helps is giving yourself honest space to think, and finding people who will listen without pressure.\n\nThe Faith and values exercise can help you reflect.",
      "exercise": {
        "name": "What I still hold",
        "purpose": "Notice what remains when beliefs shift.",
        "instructions": [
          "Write what your faith or upbringing gave you that you value.",
          "Write what you are questioning.",
          "Write what you want to keep, whatever you decide."
        ]
      }
    },
    {
      "number": 3,
      "title": "Homesickness and new places",
      "content": "Moving somewhere new, for work, study or safety, can bring a heavy sense of loss even when the move was wanted. Homesickness is not weakness. It is attachment to people, places and ways of life that mattered.\n\nIt usually eases as new routines and connections form. Small rituals from home, such as food, music or language, can help bridge the gap while you build new ones.\n\nThe Missing home exercise is there for the harder evenings."
    },
    {
      "number": 4,
      "title": "Finding your people",
      "content": "Belonging often comes from a few people who understand rather than from fitting in everywhere. Communities built around shared identity, culture, faith or experience can offer recognition that others cannot.\n\nThese can be local groups, online spaces, faith communities, cultural associations or support groups. It can take a few attempts to find the right one.\n\nStart small: one event, one message, one conversation.",
      "exercise": {
        "name": "One step towards my people",
        "purpose": "Take a first step towards belonging.",
        "instructions": [
          "Write the kind of people you would like to meet.",
          "Find one group, space or event where they might be.",
          "Choose one small step: join, message or attend.",
          "Decide when you will do it."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '663be095-dd8d-51d5-a6ef-38ae69ee3fe7');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '1b540441-a52f-51a1-8864-d0c90f70faa6', 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95', 'Gender, sexuality and coming out', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Questioning is allowed",
      "content": "Questions about gender or sexuality can arise at any age. You might feel unsure, notice attraction that surprises you, or feel that the gender you were assigned does not fit.\n\nYou do not need a label to explore, and you do not need to be certain to deserve support. Labels can be helpful, and they can also change.\n\nTake your time. Your feelings are valid while you work things out."
    },
    {
      "number": 2,
      "title": "Safety first",
      "content": "Coming out is a personal choice, not an obligation. In some families, communities or countries, it can carry real risk to safety, housing or relationships.\n\nBefore telling someone, think about how they are likely to respond, whether you depend on them, and who you could turn to if it goes badly. It is wise to tell a supportive person first.\n\nIf you are in danger because of your identity, specialist LGBTQ+ support services can help."
    },
    {
      "number": 3,
      "title": "Planning a conversation",
      "content": "When you decide to tell someone, a little planning helps. Choose a private time without pressure. Decide what you want to say and what you want from them: understanding, support, or simply to know.\n\nPeople''s first reactions are not always their final ones. Some need time. Others respond with immediate warmth.\n\nThe Telling someone who I am exercise helps you prepare.",
      "exercise": {
        "name": "My first conversation",
        "purpose": "Plan coming out on your terms.",
        "instructions": [
          "Write who you want to tell first and why.",
          "Write the words you would use.",
          "Write what you hope they will say or do.",
          "Write who you will talk to afterwards."
        ]
      }
    },
    {
      "number": 4,
      "title": "Being yourself day to day",
      "content": "After coming out, or alongside not coming out, everyday life continues. There may be repeated conversations, assumptions to correct, and spaces that feel safer than others.\n\nLooking after yourself might mean seeking affirming healthcare, spending time with people who see you clearly, and noticing what supports your wellbeing.\n\nYou are allowed to rest from explaining yourself."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '1b540441-a52f-51a1-8864-d0c90f70faa6');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '92e920d6-756f-5c37-861e-819127a3c977', 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95', 'Living with discrimination', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Discrimination affects mental health",
      "content": "Racism, homophobia, transphobia, religious discrimination, ableism and other forms of prejudice are not just unpleasant. Research consistently links them to higher stress, anxiety, depression and poorer physical health.\n\nThis includes obvious incidents and repeated smaller ones, sometimes called microaggressions, such as being mistaken for someone else, questioned about where you are really from, or overlooked.\n\nYour reactions are a normal response to real harm, not oversensitivity."
    },
    {
      "number": 2,
      "title": "After an incident",
      "content": "After a discriminatory experience, people often replay it, question whether it really happened, or feel angry, ashamed or numb. All of these are understandable.\n\nIt can help to name what happened clearly, talk to someone who will believe you, look after your body with rest and food, and decide whether you want to report it.\n\nThe After a racist experience exercise helps you work through an incident, and its steps can be used for other kinds of discrimination too.",
      "exercise": {
        "name": "Name it and look after myself",
        "purpose": "Process an incident without carrying it alone.",
        "instructions": [
          "Write what happened, in facts.",
          "Write how it affected you.",
          "Write who you could tell who will believe you.",
          "Choose one way to look after yourself today."
        ]
      }
    },
    {
      "number": 3,
      "title": "Protecting your energy",
      "content": "Living with ongoing discrimination is tiring. Protecting your energy might mean limiting time with people who dismiss your experience, choosing when to educate others and when not to, and spending time in spaces where you are not the only one.\n\nIt can also mean finding meaning in action, such as community work or advocacy, if and when that feels right.\n\nYou do not owe anyone an explanation of your own experience."
    },
    {
      "number": 4,
      "title": "Bringing it together",
      "content": "This course has explored identity at your own pace, values, culture and faith, gender and sexuality, coming out safely, and living with discrimination.\n\nBelonging is not about becoming someone else to fit in. It is about finding, and building, places where you can be who you are.\n\nCome back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My belonging plan",
        "purpose": "Carry forward what helps.",
        "instructions": [
          "Write two values you want to live by.",
          "Write one place or group where you feel you belong, or want to.",
          "Write one way you will protect your energy.",
          "Write one person you can talk to."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE id = 'e5b17d43-2c9a-4f86-a0d3-6b8f4e1c2a95')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '92e920d6-756f-5c37-861e-819127a3c977');
