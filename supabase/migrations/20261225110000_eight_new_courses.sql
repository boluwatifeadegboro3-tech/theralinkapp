-- Eight more courses: work, study and exams, shame and guilt, menopause,
-- feeling unsafe at home, growing older, pregnancy and early parenthood,
-- and phobias. Each is added only if no course with that name
-- exists, so this is safe to run twice.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'cfd80121-4897-5f1d-acb7-80ceba1ef3fa', 'When work is wearing you down', 'Handle the hard parts of working life: heavy workloads, difficult managers and colleagues, conflict, job insecurity and switching off, so work takes less from the rest of your life.', 'book-open', 'By the end of this course you will be able to sort and push back on workload, prepare for difficult conversations at work, protect time to recover, and judge when a job situation needs bigger change or outside support.', ARRAY['work', 'stress', 'burnout', 'workplace']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When work is wearing you down');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '1c1c6a11-6bb7-591b-8e9b-bdcb08ddfc0c', (SELECT id FROM public.tracks WHERE name = 'When work is wearing you down' LIMIT 1), 'What work stress does', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When work takes too much",
      "content": "Work can give purpose, structure, money and connection. It can also be one of the biggest sources of stress in adult life. Research on workplace stress points to a few common drivers: demands that outstrip time and resources, little control over how you work, poor support from managers or colleagues, unclear roles, conflict, and constant change or insecurity.\n\nWhen these build up, people often notice poor sleep, irritability, dreading Sunday evenings, difficulty concentrating, headaches or stomach problems, and less energy for life outside work.\n\nThese are signs of an overloaded system, not personal weakness. This course looks at what you can change yourself, what you can ask others to change, and when the problem is the job rather than you."
    },
    {
      "number": 2,
      "title": "Demand, control and support",
      "content": "One of the best-tested ideas in work psychology is that stress is highest when demands are high, control is low and support is poor. A heavy workload is easier to manage if you can decide how and when to do it, and if people around you help.\n\nThis gives three places to look for change: reducing or reshaping demands, increasing control, and building support. Even small shifts in one area can make a noticeable difference.",
      "exercise": {
        "name": "Your work stress map",
        "purpose": "See where the pressure comes from.",
        "instructions": [
          "Rate your demands at work from 0 (light) to 10 (overwhelming).",
          "Rate your control over how and when you work, from 0 to 10.",
          "Rate the support you get from managers and colleagues, from 0 to 10.",
          "Circle the lowest score. That is where change may help most."
        ]
      }
    },
    {
      "number": 3,
      "title": "Noticing the signs early",
      "content": "Work stress tends to creep up. Early signs differ from person to person: some people sleep badly, some snap at home, some stop exercising or seeing friends, some drink more.\n\nKnowing your own early signs lets you act before stress turns into burnout or illness. It also gives you something concrete to tell a manager or GP.",
      "exercise": {
        "name": "Your early warning signs",
        "purpose": "Spot stress before it takes over.",
        "instructions": [
          "Think back to the last time work stress built up.",
          "Write the first changes you noticed in your body, mood, sleep or habits.",
          "Write what others noticed, if anything.",
          "Write one thing you will do when you spot these signs next time."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When work is wearing you down')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '1c1c6a11-6bb7-591b-8e9b-bdcb08ddfc0c');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'e5c12992-6402-5d19-b5ff-26ffe95a24a4', (SELECT id FROM public.tracks WHERE name = 'When work is wearing you down' LIMIT 1), 'Workload and boundaries', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Sorting what matters",
      "content": "When everything feels urgent, it helps to sort tasks by importance and urgency. Important and urgent tasks come first. Important but not urgent tasks need protected time. Urgent but not important tasks can often be delegated or done quickly. Neither urgent nor important tasks can be dropped.\n\nWriting tasks down also reduces the mental load of trying to remember everything.",
      "exercise": {
        "name": "Sort your list",
        "purpose": "Make a heavy workload feel manageable.",
        "instructions": [
          "Write every task on your mind.",
          "Mark each as important or not, and urgent or not.",
          "Choose the three that matter most this week.",
          "Choose one to delegate, delay or drop."
        ]
      }
    },
    {
      "number": 2,
      "title": "Saying no, or not yet",
      "content": "Many people find it hard to say no at work, worried they will look unhelpful or lose their job. But taking on more than you can do usually leads to lower quality work, missed deadlines and exhaustion.\n\nInstead of a flat no, you can offer choices: ''I can do this, but it means the report will be late. Which matters more?'' or ''I can take this on next week.'' This shows you are committed while being honest about limits.",
      "exercise": {
        "name": "Practise a workload reply",
        "purpose": "Have words ready for the next request.",
        "instructions": [
          "Think of a request you often find hard to refuse.",
          "Write a reply that says what you can do and what would need to give.",
          "Write a version that offers a later time.",
          "Practise saying one aloud."
        ]
      }
    },
    {
      "number": 3,
      "title": "Switching off",
      "content": "Recovery after work matters as much as effort during it. Research on recovery shows that mentally detaching from work in your own time, through rest, absorbing activities, time with people and exercise, protects against burnout.\n\nIt helps to have a clear end-of-day routine: write tomorrow''s top three, close the laptop, and do something that signals the switch, such as a walk, a change of clothes or music. Turning off work notifications outside working hours, where you can, makes a big difference.",
      "exercise": {
        "name": "An end-of-work ritual",
        "purpose": "Help your mind leave work at work.",
        "instructions": [
          "Choose a time you will stop work most days.",
          "Write tomorrow''s top three tasks before you stop.",
          "Choose one action that marks the end of work, such as a walk or a shower.",
          "Choose one thing you will not do after that time, such as checking email."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When work is wearing you down')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'e5c12992-6402-5d19-b5ff-26ffe95a24a4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '11596495-31c0-57c6-b233-68facb5d97ad', (SELECT id FROM public.tracks WHERE name = 'When work is wearing you down' LIMIT 1), 'Difficult people and conversations', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Difficult managers and colleagues",
      "content": "Conflict with a manager or colleague is one of the most stressful parts of working life. It may involve criticism, micromanagement, being ignored, unfair treatment or personality clashes.\n\nIt helps to separate behaviour from the person, to keep a factual record of incidents, and to think about what you want: a better working relationship, a specific change, or distance.\n\nIf behaviour is bullying, harassment or discrimination, it is not something to manage alone. Speak to HR, a union representative or an employment advice service."
    },
    {
      "number": 2,
      "title": "Preparing for a hard conversation",
      "content": "Hard conversations go better with preparation. Decide what you want to achieve, the key points you want to make, and what you would accept as a good outcome.\n\nUse specific examples and ''I'' statements: ''When the deadline was moved without notice, I had to work late three nights. Could we agree on more warning?'' Listen to the other person''s view and look for solutions together.\n\nIf you are anxious, it can help to write notes and bring them.",
      "exercise": {
        "name": "Plan the conversation",
        "purpose": "Go into a hard conversation prepared.",
        "instructions": [
          "Write what you want to change.",
          "Write two specific examples.",
          "Write how you will say it, starting with ''When… I…''.",
          "Write what a good outcome would look like."
        ]
      }
    },
    {
      "number": 3,
      "title": "Feedback and criticism",
      "content": "Criticism can hit hard, especially if you are already stressed or have a strong inner critic. It helps to pause before responding, to separate the useful part of the feedback from how it was delivered, and to ask questions if it is vague.\n\nNot all criticism is fair. You can accept what is useful and let go of what is not.",
      "exercise": {
        "name": "Sort the feedback",
        "purpose": "Find what is useful in criticism.",
        "instructions": [
          "Write a piece of criticism you received.",
          "Write the part that is useful or true.",
          "Write the part that is unfair or about the other person.",
          "Write one thing you will do with the useful part."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When work is wearing you down')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '11596495-31c0-57c6-b233-68facb5d97ad');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fa29d266-93c9-5743-8006-b511af0e101c', (SELECT id FROM public.tracks WHERE name = 'When work is wearing you down' LIMIT 1), 'Bigger decisions', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When the problem is the job",
      "content": "Sometimes stress comes from things you cannot change: a toxic culture, impossible workloads, a role that does not fit, or values that clash with yours. In these situations, coping strategies have limits.\n\nIt is worth asking: has this been going on for a long time? Have I tried to change it? Is it affecting my health? Is there anyone I can talk to? Sometimes the healthiest choice is a change of team, role or employer.",
      "exercise": {
        "name": "Stay, change or go",
        "purpose": "Think through a bigger work decision.",
        "instructions": [
          "Write what you would need to change for this job to feel sustainable.",
          "Write whether any of that is within your control or influence.",
          "Write what a different role might give you.",
          "Write one step you could take to explore your options."
        ]
      }
    },
    {
      "number": 2,
      "title": "Getting support",
      "content": "You do not have to manage work stress alone. Options include talking to your manager, HR or occupational health, using an employee assistance programme if your workplace has one, speaking to a union, or seeing your GP.\n\nIf you have a mental or physical health condition, you may be entitled to reasonable adjustments, such as flexible hours, changes to tasks or a phased return after time off."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how work stress builds, sorting workload, saying no, switching off, handling difficult people and conversations, and thinking about bigger change.\n\nWork is one part of life. Protecting time and energy for the rest of it is not selfish; it is what makes good work possible.\n\nCome back to any part of this course whenever work starts to take over.",
      "exercise": {
        "name": "My work plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write your early warning signs.",
          "Write one boundary you will keep.",
          "Write your end-of-work ritual.",
          "Write who you can talk to when work gets too much."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When work is wearing you down')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fa29d266-93c9-5743-8006-b511af0e101c');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '4a7efa3b-7eee-5461-b2fc-9a4189eb30af', 'Study pressure and exam stress', 'Manage the pressure of studying: planning, procrastination, exam nerves, perfectionism and results, while looking after sleep, health and the rest of your life.', 'book-open', 'By the end of this course you will have a realistic study plan, ways to start when you are putting things off, skills for calming exam nerves, and a healthier way to handle results and setbacks.', ARRAY['study', 'exams', 'students', 'procrastination']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Study pressure and exam stress');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'c9c76ce3-083c-5fa6-9101-08d9a77d104d', (SELECT id FROM public.tracks WHERE name = 'Study pressure and exam stress' LIMIT 1), 'Understanding study pressure', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why studying feels so heavy",
      "content": "Studying can bring a particular kind of pressure: deadlines, exams, comparison with others, expectations from family or yourself, money worries and uncertainty about the future. Many students also juggle work, caring or health problems.\n\nSome stress can help you focus. Too much makes it harder to think, remember and sleep. Common signs include difficulty concentrating, avoiding work, feeling constantly behind, irritability, and trouble switching off.\n\nThis course draws on research about learning, procrastination and test anxiety, and on cognitive behavioural approaches."
    },
    {
      "number": 2,
      "title": "Where the pressure comes from",
      "content": "Pressure can come from outside, such as family expectations or competitive courses, and from inside, such as perfectionism or fear of failure. Often it is both.\n\nNoticing where your pressure comes from helps you decide what to do with it. Outside pressure may need a conversation. Inside pressure may need a kinder way of talking to yourself.",
      "exercise": {
        "name": "Sources of pressure",
        "purpose": "See where your study pressure comes from.",
        "instructions": [
          "List everything that makes studying feel pressured.",
          "Mark each as coming from outside, from inside, or both.",
          "Choose one outside source you could talk to someone about.",
          "Choose one inside source you want to work on."
        ]
      }
    },
    {
      "number": 3,
      "title": "How learning actually works",
      "content": "Research on learning shows a few methods work far better than others. Testing yourself, for example with practice questions or flashcards, beats re-reading. Spacing study out over days beats cramming. Mixing topics helps you learn to tell them apart.\n\nKnowing this can reduce stress, because you can study smarter rather than longer.",
      "exercise": {
        "name": "Try active recall",
        "purpose": "Use a method that works.",
        "instructions": [
          "Choose one topic you are studying.",
          "Close your notes and write everything you remember.",
          "Check your notes and fill the gaps in a different colour.",
          "Repeat in two days and notice how much more you remember."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Study pressure and exam stress')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'c9c76ce3-083c-5fa6-9101-08d9a77d104d');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '3df92a5c-d530-5447-9d98-3ef851619393', (SELECT id FROM public.tracks WHERE name = 'Study pressure and exam stress' LIMIT 1), 'Planning and starting', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A realistic plan",
      "content": "A good study plan is realistic, specific and includes breaks. Start by listing deadlines and exams. Work backwards to plan when you will cover each topic, leaving time for revision and rest.\n\nPlan in short blocks, for example 25 to 50 minutes, with breaks between. Include time off. A plan that leaves no room for life is unlikely to last.",
      "exercise": {
        "name": "Plan one week",
        "purpose": "Turn a mountain into steps.",
        "instructions": [
          "List your deadlines and exams.",
          "Choose what you will study each day this week.",
          "Plan study in short blocks with breaks.",
          "Mark at least one evening or half-day off."
        ]
      }
    },
    {
      "number": 2,
      "title": "Why we procrastinate",
      "content": "Procrastination is not laziness. Research suggests it is mostly about avoiding uncomfortable feelings: boredom, confusion, fear of doing badly, or feeling overwhelmed. Putting the task off brings short-term relief and long-term stress.\n\nUnderstanding the feeling you are avoiding can help you respond to it.",
      "exercise": {
        "name": "What am I avoiding?",
        "purpose": "Understand your procrastination.",
        "instructions": [
          "Think of a task you are putting off.",
          "Write the feeling it brings up, such as boredom, fear or confusion.",
          "Write what you do instead.",
          "Write one way to make the task feel a little easier."
        ]
      }
    },
    {
      "number": 3,
      "title": "Just start",
      "content": "The hardest part is often starting. Making the first step very small helps: open the document, write one sentence, read one page. Setting a timer for ten minutes and allowing yourself to stop after it often leads to carrying on.\n\nRemoving distractions, such as putting your phone in another room, also helps a lot.",
      "exercise": {
        "name": "The ten-minute start",
        "purpose": "Get going on something you are avoiding.",
        "instructions": [
          "Choose the task.",
          "Write the smallest possible first step.",
          "Put your phone away and set a timer for ten minutes.",
          "Start. When the timer goes, decide whether to carry on."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Study pressure and exam stress')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '3df92a5c-d530-5447-9d98-3ef851619393');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'f978db41-0560-5719-b045-2d771ca41dc4', (SELECT id FROM public.tracks WHERE name = 'Study pressure and exam stress' LIMIT 1), 'Exam nerves', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Test anxiety",
      "content": "Some nerves before an exam are normal and can sharpen focus. Test anxiety is when worry is strong enough to interfere with preparing or performing. It can cause a racing heart, nausea, blanking, and thoughts like ''I''m going to fail''.\n\nTest anxiety responds well to preparation, calming skills and challenging catastrophic thoughts."
    },
    {
      "number": 2,
      "title": "Calming the body",
      "content": "Slow breathing, with a longer out-breath than in-breath, calms the body''s alarm system. Practise it in the weeks before exams so it is familiar.\n\nOn the day, arrive in good time, avoid people who increase your panic, and use breathing or grounding if nerves rise. If your mind goes blank, put your pen down, breathe slowly for a minute, and move on to a question you can answer.",
      "exercise": {
        "name": "Practise calm breathing",
        "purpose": "Have a calming skill ready for exams.",
        "instructions": [
          "Breathe in through your nose for four counts.",
          "Breathe out slowly for six counts.",
          "Repeat for two minutes, once a day for a week.",
          "Notice how quickly you can calm down by the end of the week."
        ]
      }
    },
    {
      "number": 3,
      "title": "Answering exam thoughts",
      "content": "Thoughts such as ''I''ll fail'', ''I''ll let everyone down'' and ''my future depends on this'' make anxiety worse. It helps to test them: what is the evidence? What would I say to a friend? What would happen if I did not do as well as hoped?\n\nMost exams can be retaken, and most futures have more than one route.",
      "exercise": {
        "name": "Answer the exam thought",
        "purpose": "Find a steadier thought before an exam.",
        "instructions": [
          "Write your most anxious thought about the exam.",
          "Write the evidence for and against it.",
          "Write what would actually happen if the worst came true.",
          "Write a balanced thought to take into the exam."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Study pressure and exam stress')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'f978db41-0560-5719-b045-2d771ca41dc4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '431908f5-a7c1-5567-9ff0-7a95b9afe087', (SELECT id FROM public.tracks WHERE name = 'Study pressure and exam stress' LIMIT 1), 'Results and balance', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Perfectionism and fear of failure",
      "content": "Perfectionism can drive high achievement, but it also brings exhaustion, procrastination and fear of failure. Perfectionists often feel that anything less than the best is failure.\n\nIt helps to set ''good enough'' standards, to notice when extra effort is no longer adding much, and to treat mistakes as part of learning."
    },
    {
      "number": 2,
      "title": "Handling results",
      "content": "Results can bring relief, pride, disappointment or shock. If results are not what you hoped, give yourself time to feel disappointed before deciding what to do. Talk to tutors or advisers about options: resits, appeals, different routes.\n\nA single result says little about your worth or your future.",
      "exercise": {
        "name": "After a disappointing result",
        "purpose": "Steady yourself and plan.",
        "instructions": [
          "Write how you feel.",
          "Write what you learned from preparing.",
          "Write your options, with advice from a tutor if you can.",
          "Write one kind thing you would say to a friend in your place."
        ]
      }
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered study pressure, effective learning, planning, procrastination, exam nerves, perfectionism and results.\n\nLooking after sleep, food, movement and friendships is not a distraction from study; it is what makes study possible.\n\nIf stress is overwhelming, or you feel very low, speak to student support services or your GP.",
      "exercise": {
        "name": "My study plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write one study method you will use.",
          "Write how you will start when you are putting things off.",
          "Write your calming skill for exams.",
          "Write one thing you will do each week just for you."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Study pressure and exam stress')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '431908f5-a7c1-5567-9ff0-7a95b9afe087');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '20dffc7b-5e55-578d-b91c-1acfb43bf499', 'Shame, guilt and being too hard on yourself', 'Understand the difference between guilt and shame, quieten a harsh inner critic, make amends where it helps, and build self-compassion that is strong rather than soft.', 'book-open', 'By the end of this course you will be able to tell useful guilt from toxic shame, notice and answer your inner critic, make repair where it is needed and let go where it is not, and practise self-compassion in hard moments.', ARRAY['shame', 'guilt', 'self-compassion', 'self-criticism']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '3692a69f-7188-5ed2-aec5-3a6f6334cde0', (SELECT id FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself' LIMIT 1), 'Guilt and shame', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Two different feelings",
      "content": "Guilt and shame are often confused, but they are different. Guilt says ''I did something bad''. Shame says ''I am bad''. Guilt focuses on an action and can lead to repair. Shame focuses on the self and usually leads to hiding, withdrawal or defensiveness.\n\nResearch by June Tangney and others suggests guilt is often helpful, motivating apology and change, while shame is linked with depression, anxiety, anger and addiction.\n\nThis course aims to keep useful guilt, loosen shame, and build a kinder relationship with yourself."
    },
    {
      "number": 2,
      "title": "Where shame comes from",
      "content": "Shame often has roots in childhood: harsh criticism, being made to feel unwanted, bullying, abuse, or growing up in a family or culture that used shame to control behaviour. It can also follow traumatic events, mental or physical illness, poverty or discrimination.\n\nShame thrives in secrecy. It tells you that if people really knew you, they would reject you. That is why sharing shame with a safe person can be so powerful.",
      "exercise": {
        "name": "Trace a shame feeling",
        "purpose": "Understand where shame started.",
        "instructions": [
          "Write something you feel ashamed of.",
          "Write when you first remember feeling this way.",
          "Write who or what taught you to feel ashamed of it.",
          "Ask: would I judge a friend this harshly?"
        ]
      }
    },
    {
      "number": 3,
      "title": "Is this guilt or shame?",
      "content": "When you feel bad about something, it helps to ask: am I thinking about what I did, or about who I am? ''I was rude to my friend'' is guilt. ''I''m a horrible person'' is shame.\n\nTurning shame into guilt, focusing on the action rather than the whole self, makes it possible to do something about it.",
      "exercise": {
        "name": "Turn shame into guilt",
        "purpose": "Move from ''I am bad'' to ''I did something''.",
        "instructions": [
          "Write a recent ''I am…'' thought, such as ''I''m useless''.",
          "Write the specific action or situation behind it.",
          "Rewrite it as ''I did…'' or ''I didn''t…''.",
          "Write one thing you could do about the action, if anything."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '3692a69f-7188-5ed2-aec5-3a6f6334cde0');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'cd222946-5688-5c8b-8653-975ea6cdc541', (SELECT id FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself' LIMIT 1), 'The inner critic', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Meeting your inner critic",
      "content": "Most people have an inner voice that criticises them. For some, it is occasional. For others, it is constant and harsh: ''you''re stupid'', ''you always mess up'', ''no one likes you''.\n\nThe inner critic often thinks it is helping, by keeping you safe from mistakes or rejection. But research shows that harsh self-criticism tends to lower motivation and increase anxiety and depression.\n\nCompassion-focused therapy, developed by Paul Gilbert, helps people develop a kinder inner voice to balance the critic."
    },
    {
      "number": 2,
      "title": "Noticing the critic",
      "content": "The first step is noticing when the critic speaks, and what it says. Some people find it helps to give the critic a name, which creates a little distance.\n\nNotice the tone as well as the words. Would you speak to anyone else like this?",
      "exercise": {
        "name": "Listen to the critic",
        "purpose": "Notice what your inner critic says.",
        "instructions": [
          "For one day, note each time your inner critic speaks.",
          "Write what it says, word for word.",
          "Write how it makes you feel.",
          "Give the critic a name, if that helps."
        ]
      }
    },
    {
      "number": 3,
      "title": "A kinder voice",
      "content": "Answering the critic does not mean pretending everything is fine. It means speaking to yourself as a wise, kind friend would: honest about what went wrong, warm, and focused on what would help.\n\nFor example, instead of ''you''re an idiot for forgetting'', try ''you forgot because you have too much on. What would help you remember next time?''",
      "exercise": {
        "name": "Answer the critic",
        "purpose": "Practise a kinder inner voice.",
        "instructions": [
          "Write something your inner critic said recently.",
          "Imagine a wise, kind friend heard it.",
          "Write what they would say to you instead.",
          "Read it back slowly."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'cd222946-5688-5c8b-8653-975ea6cdc541');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '48dc3db7-420a-5f1f-a604-c905396d26bd', (SELECT id FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself' LIMIT 1), 'Repair and letting go', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Making amends",
      "content": "When guilt is about something you really did, making amends can help: apologising, putting things right, or changing behaviour. A good apology names what you did, acknowledges the impact, does not make excuses, and says what you will do differently.\n\nAmends are about repair, not punishment. Once you have done what you can, holding on to guilt does not help anyone.",
      "exercise": {
        "name": "Plan an apology",
        "purpose": "Repair where it is needed.",
        "instructions": [
          "Write what you did.",
          "Write the impact it had on the other person.",
          "Write what you want to say, without excuses.",
          "Write what you will do differently."
        ]
      }
    },
    {
      "number": 2,
      "title": "Guilt that does not fit",
      "content": "Some guilt does not fit the facts. Carers often feel guilty for needing a break. Survivors of abuse often feel guilty for what was done to them. People with depression often feel guilty for being ill.\n\nWhen guilt does not fit, it helps to check the facts: did I really do something wrong? Was it within my control? What would I say to someone else?",
      "exercise": {
        "name": "Check the guilt",
        "purpose": "See whether guilt fits the facts.",
        "instructions": [
          "Write what you feel guilty about.",
          "Write whether you actually did something wrong.",
          "Write how much was within your control.",
          "Write what you would say to a friend feeling this."
        ]
      }
    },
    {
      "number": 3,
      "title": "Self-forgiveness",
      "content": "Self-forgiveness is not excusing what happened. It is accepting that you are a human who makes mistakes, taking responsibility where it is yours, and choosing to move forward.\n\nIt often takes time and may need to be repeated. Writing a letter to yourself from a compassionate point of view can help."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '48dc3db7-420a-5f1f-a604-c905396d26bd');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ffc0a24c-34fa-5970-a482-ebb6ed83c89b', (SELECT id FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself' LIMIT 1), 'Strong self-compassion', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Self-compassion is not weakness",
      "content": "Some people worry that being kind to themselves will make them lazy or self-indulgent. Research by Kristin Neff and others shows the opposite: self-compassionate people are more likely to take responsibility for mistakes, try again after failure, and look after their health.\n\nSelf-compassion has three parts: noticing your suffering, remembering that everyone struggles, and responding with kindness.",
      "exercise": {
        "name": "A self-compassion break",
        "purpose": "Practise kindness in a hard moment.",
        "instructions": [
          "Notice something difficult you are feeling and say: ''This is hard.''",
          "Remind yourself: ''Other people feel this too.''",
          "Put a hand on your chest and say: ''May I be kind to myself.''",
          "Notice any change in how you feel."
        ]
      }
    },
    {
      "number": 2,
      "title": "Sharing shame safely",
      "content": "Shame grows in secrecy and shrinks when shared with someone who responds with understanding. This could be a trusted friend, a support group or a therapist.\n\nChoose carefully. Share with someone who has earned your trust and is likely to respond kindly."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered the difference between guilt and shame, the inner critic, making amends, checking guilt, self-forgiveness and self-compassion.\n\nChanging a lifelong habit of self-criticism takes time. Be patient with yourself, which is itself a form of self-compassion.\n\nIf shame or self-criticism is linked with trauma, depression or thoughts of self-harm, please speak to your GP or a therapist.",
      "exercise": {
        "name": "My compassion plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write the name you gave your inner critic.",
          "Write the kind voice''s answer to its most common words.",
          "Write one self-compassion practice you will use.",
          "Write one safe person you can talk to."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Shame, guilt and being too hard on yourself')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ffc0a24c-34fa-5970-a482-ebb6ed83c89b');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'ec97fbe1-cdf6-5ceb-b92f-06c42ed52281', 'Menopause, hormones and mood', 'Understand how perimenopause, menopause and hormonal changes can affect mood, sleep, memory and confidence, and find practical ways to cope and get the right support.', 'book-open', 'By the end of this course you will understand how hormonal changes affect mood and thinking, have practical strategies for sleep, hot flushes and anxiety, know how to talk to your doctor and those around you, and feel more confident about this stage of life.', ARRAY['menopause', 'perimenopause', 'hormones', 'mood']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Menopause, hormones and mood');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '0f315ced-2eec-585f-b878-490924c962b4', (SELECT id FROM public.tracks WHERE name = 'Menopause, hormones and mood' LIMIT 1), 'What is happening', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Perimenopause and menopause",
      "content": "Menopause is when periods have stopped for twelve months, usually between 45 and 55. Perimenopause is the time leading up to it, often lasting several years, when hormone levels fluctuate. Some people go through menopause earlier because of surgery, medical treatment or other reasons.\n\nAlongside hot flushes and night sweats, many people notice changes in mood, anxiety, irritability, sleep, memory and concentration, and confidence. These are common and real, caused partly by changing hormone levels.\n\nThis course offers practical strategies drawn from medical guidance and from cognitive behavioural therapy, which has good evidence for menopausal symptoms."
    },
    {
      "number": 2,
      "title": "Mood, anxiety and brain fog",
      "content": "Fluctuating oestrogen and progesterone affect brain chemicals involved in mood and memory. Some people feel low, tearful or anxious for the first time; others notice a return of earlier depression or anxiety. Brain fog, forgetting words or losing your train of thought, is common and usually improves.\n\nPoor sleep from night sweats can make all of this worse. Life pressures at this age, such as caring for children and parents, work demands and relationship changes, can add up too.",
      "exercise": {
        "name": "Track your symptoms",
        "purpose": "Spot patterns to share with your doctor.",
        "instructions": [
          "For four weeks, rate your mood, sleep and anxiety each day from 0 to 10.",
          "Note hot flushes, night sweats and any periods.",
          "Note big stresses or events.",
          "Look for patterns, and take the record to your doctor."
        ]
      }
    },
    {
      "number": 3,
      "title": "It is not all in your head",
      "content": "Many people say they felt dismissed or did not realise their symptoms were linked to menopause. Knowing that mood changes, anxiety and brain fog can be part of this transition can be a relief.\n\nIt is also important not to assume every symptom is menopause. If you have very low mood, thoughts of self-harm, or symptoms that worry you, speak to your doctor."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Menopause, hormones and mood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '0f315ced-2eec-585f-b878-490924c962b4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'a9044856-a66c-5fad-9ae2-e0babd88ca6d', (SELECT id FROM public.tracks WHERE name = 'Menopause, hormones and mood' LIMIT 1), 'Practical strategies', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Hot flushes and night sweats",
      "content": "CBT for hot flushes, developed by Myra Hunter and colleagues, has been shown to reduce how much flushes bother people. It includes paced breathing when a flush starts, noticing and changing unhelpful thoughts such as ''everyone is staring'', and practical steps such as layers, fans and cool drinks.\n\nReducing triggers such as alcohol, caffeine and spicy food helps some people.",
      "exercise": {
        "name": "A flush plan",
        "purpose": "Respond calmly when a flush starts.",
        "instructions": [
          "When a flush starts, breathe slowly in and out, with a longer out-breath.",
          "Notice any worried thought and answer it calmly, for example ''This will pass in a few minutes.''",
          "Remove a layer or use a fan.",
          "Note what helped."
        ]
      }
    },
    {
      "number": 2,
      "title": "Better sleep",
      "content": "Sleep is often disrupted during perimenopause and menopause. Helpful steps include keeping the bedroom cool, wearing light layers, keeping regular sleep and wake times, limiting alcohol and caffeine, and getting daylight in the morning.\n\nIf you wake at night, try not to clock-watch. If you cannot get back to sleep, get up briefly and do something calm in dim light.",
      "exercise": {
        "name": "A cooler night",
        "purpose": "Plan for better sleep.",
        "instructions": [
          "Write two changes you could make to keep your bedroom cooler.",
          "Choose a regular wake-up time.",
          "Choose one wind-down activity before bed.",
          "Try these for two weeks and notice changes."
        ]
      }
    },
    {
      "number": 3,
      "title": "Movement, food and alcohol",
      "content": "Regular physical activity supports mood, sleep, bone and heart health. Strength exercises are especially helpful at this stage. A balanced diet with enough calcium and vitamin D supports bones.\n\nAlcohol can worsen hot flushes, sleep and mood. Cutting down often helps."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Menopause, hormones and mood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'a9044856-a66c-5fad-9ae2-e0babd88ca6d');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fd7a6a41-6176-54c7-9f53-cfeb70c0a2d6', (SELECT id FROM public.tracks WHERE name = 'Menopause, hormones and mood' LIMIT 1), 'Mind and confidence', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Handling anxiety and low mood",
      "content": "The skills in this app for anxiety and low mood work at this stage too: slow breathing, testing anxious thoughts, scheduling enjoyable activities, staying connected with people, and being kind to yourself.\n\nIf low mood or anxiety are persistent, talk to your doctor. Options may include hormone replacement therapy, other medication, and talking therapies."
    },
    {
      "number": 2,
      "title": "Confidence and identity",
      "content": "Menopause can bring changes in how you see yourself: your body, sexuality, fertility, work and role in the family. Some people feel a loss; others feel freedom. Many feel both.\n\nIt can help to reflect on what matters to you now, and what you want from the years ahead.",
      "exercise": {
        "name": "This stage of life",
        "purpose": "Reflect on what matters now.",
        "instructions": [
          "Write what you feel you have lost or are losing.",
          "Write what you feel you have gained or might gain.",
          "Write three things that matter to you in the years ahead.",
          "Write one step towards one of them."
        ]
      }
    },
    {
      "number": 3,
      "title": "Brain fog at work",
      "content": "If brain fog affects work, practical strategies help: writing things down, using reminders, breaking tasks into steps, and doing demanding work at your best time of day.\n\nMany workplaces now have menopause policies. Talking to your manager or HR about adjustments, such as flexible hours, a fan, or a quieter workspace, can make a real difference."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Menopause, hormones and mood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fd7a6a41-6176-54c7-9f53-cfeb70c0a2d6');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '350fd01c-ab82-58eb-8705-07b6c1a6d2b8', (SELECT id FROM public.tracks WHERE name = 'Menopause, hormones and mood' LIMIT 1), 'Getting support', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Talking to your doctor",
      "content": "Prepare for appointments by bringing your symptom record, a list of your main concerns and questions. Ask about treatment options, including hormone replacement therapy, its benefits and risks for you, and non-hormonal options.\n\nIf you feel dismissed, you can ask for a second opinion or to see a menopause specialist.",
      "exercise": {
        "name": "Prepare your appointment",
        "purpose": "Get the help you need.",
        "instructions": [
          "Write your three most troubling symptoms.",
          "Write how they affect your daily life.",
          "Write the questions you want to ask.",
          "Bring your symptom record."
        ]
      }
    },
    {
      "number": 2,
      "title": "Talking to people around you",
      "content": "Partners, family, friends and colleagues may not understand what you are going through. Explaining simply, for example ''I''m going through perimenopause. Some days my sleep and mood are affected, and it helps if…'', can build understanding.\n\nPeer support groups, in person or online, can also help you feel less alone."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how hormonal changes affect mood and thinking, practical strategies for flushes, sleep and wellbeing, confidence and identity, and getting support.\n\nThis is a stage of life, not an illness, but it can be hard, and support is available.\n\nCome back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My menopause plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write two strategies that help your body.",
          "Write two that help your mood.",
          "Write what you will ask your doctor.",
          "Write one person you can talk to."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Menopause, hormones and mood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '350fd01c-ab82-58eb-8705-07b6c1a6d2b8');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '7cb60a67-45c0-557c-989e-5bbe664cf612', 'When home doesn''t feel safe', 'Recognise controlling, frightening or abusive behaviour in a relationship or family, understand why it is so hard to name and leave, and plan for your safety and support at your own pace.', 'book-open', 'By the end of this course you will be able to recognise the forms abuse and control can take, understand why it is hard to leave, have a personal safety plan, know where to get specialist help, and have started to rebuild after harm.', ARRAY['domestic abuse', 'coercive control', 'safety', 'relationships']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When home doesn''t feel safe');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fa84424d-c6af-5641-a908-5bb8ebf2056f', (SELECT id FROM public.tracks WHERE name = 'When home doesn''t feel safe' LIMIT 1), 'Naming what is happening', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "More than physical violence",
      "content": "Abuse in a relationship or family is not only physical. It can include emotional abuse such as constant criticism, humiliation and threats; coercive control, a pattern of monitoring, isolating, controlling money or movements, and making you afraid; sexual abuse; and financial abuse. It can happen in any relationship, regardless of gender, sexuality, age or background.\n\nMany people do not recognise what is happening as abuse, especially if there is no physical violence. Common signs include walking on eggshells, changing your behaviour to avoid their reaction, losing contact with friends and family, and feeling confused about what is real.\n\nIf you are in immediate danger, call your local emergency number. If it is not safe to talk, many emergency services have silent ways to ask for help."
    },
    {
      "number": 2,
      "title": "Coercive control",
      "content": "Coercive control is a pattern of behaviour that takes away a person''s freedom and sense of self. It can include checking your phone, controlling what you wear or who you see, limiting access to money, making all decisions, threatening to hurt you, themselves, children or pets, and putting you down until you doubt yourself.\n\nEach incident might seem small on its own. The pattern is what matters. In many countries coercive control is now recognised as a crime.",
      "exercise": {
        "name": "Notice the pattern",
        "purpose": "See the bigger picture, privately.",
        "instructions": [
          "Only do this somewhere private, on a device the other person cannot see.",
          "Think about the last month. List behaviours that made you feel afraid, controlled or small.",
          "Notice which ones happen again and again.",
          "Notice how your own behaviour has changed to avoid their reaction."
        ]
      }
    },
    {
      "number": 3,
      "title": "It is not your fault",
      "content": "People who cause harm often blame the person they are harming: ''you made me angry'', ''if you didn''t…''. Over time, many people come to believe it.\n\nAbuse is a choice made by the person causing harm. Nothing you did or did not do makes it acceptable. Stress, alcohol, jealousy and mental health problems do not cause abuse, even if they are present."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When home doesn''t feel safe')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fa84424d-c6af-5641-a908-5bb8ebf2056f');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '205f1806-4da7-5218-b555-eee21f19bd11', (SELECT id FROM public.tracks WHERE name = 'When home doesn''t feel safe' LIMIT 1), 'Why it is hard to leave', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Many reasons to stay",
      "content": "People are often asked ''why don''t you just leave?''. There are many reasons it is hard: fear of what the person will do, love and hope that they will change, children, money, housing, immigration status, isolation, shame, and having been made to believe you cannot cope alone.\n\nLeaving can also be the most dangerous time. That is why planning, ideally with a specialist service, matters.\n\nYou are the expert on your situation. Only you can decide what is right and when."
    },
    {
      "number": 2,
      "title": "Trauma and confusion",
      "content": "Living with fear and control affects the mind and body. Many people feel numb, anxious, on edge, exhausted, or unable to think clearly. Some people find themselves defending the person who hurts them, or feeling intense attachment alongside fear.\n\nThese are normal responses to an abnormal situation, not signs that you are weak or that it is not really abuse."
    },
    {
      "number": 3,
      "title": "Holding on to who you are",
      "content": "Abuse can make you lose touch with your own thoughts, wants and strengths. Small acts of reconnection can help: remembering things you used to enjoy, noting your own opinions, keeping a private record of what happens, and staying in touch with even one trusted person.",
      "exercise": {
        "name": "Remember yourself",
        "purpose": "Reconnect with who you are.",
        "instructions": [
          "Only do this somewhere private and safe.",
          "Write three things you enjoyed before this relationship.",
          "Write three strengths that have got you through hard times.",
          "Write one person you trust, even if you have not spoken for a while."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When home doesn''t feel safe')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '205f1806-4da7-5218-b555-eee21f19bd11');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '3ad24751-39fb-54ff-abc2-81aed78810fa', (SELECT id FROM public.tracks WHERE name = 'When home doesn''t feel safe' LIMIT 1), 'Staying safer', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A safety plan",
      "content": "A safety plan is a personal plan for staying as safe as possible, whether you stay, are thinking of leaving, or have left. Specialist domestic abuse services can help you make one.\n\nIt may include: safe places in the home to go if an argument starts, a bag with essentials hidden somewhere safe or with a friend, important numbers memorised, a code word with someone you trust, copies of documents, and a plan for children and pets.",
      "exercise": {
        "name": "Start a safety plan",
        "purpose": "Think through your safety, privately.",
        "instructions": [
          "Only do this somewhere private, and do not save it where the other person can find it.",
          "Write who you could call in an emergency, and memorise the number.",
          "Write where you could go if you needed to leave quickly.",
          "Write one essential item you would need, and where it could be kept safely."
        ]
      }
    },
    {
      "number": 2,
      "title": "Staying safe online",
      "content": "People who abuse often monitor phones, accounts and location. If you are looking for help, use a device they cannot access, clear your browser history if it is safe to do so, and check location sharing and connected devices.\n\nSome websites for abuse services have a quick-exit button. Specialist services can advise on technology safety."
    },
    {
      "number": 3,
      "title": "Getting specialist help",
      "content": "Domestic abuse services offer confidential support, safety planning, advocacy, refuge accommodation, and help with legal and practical matters. Many have helplines and live chat, often available around the clock.\n\nYour GP, the police, and legal advice services can also help. If you are worried about a child, contact children''s services or a child protection helpline."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When home doesn''t feel safe')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '3ad24751-39fb-54ff-abc2-81aed78810fa');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '6f5ed1bc-dc8a-5b36-810d-2dc26589c6be', (SELECT id FROM public.tracks WHERE name = 'When home doesn''t feel safe' LIMIT 1), 'Rebuilding', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "After leaving",
      "content": "Leaving does not always end the harm. The person may continue to try to control through contact, children, money or the legal system. Ongoing support from specialist services matters.\n\nRecovery takes time. Many people experience anxiety, low mood, trauma symptoms, grief and loneliness after leaving. These usually ease with support."
    },
    {
      "number": 2,
      "title": "Trusting yourself again",
      "content": "Abuse can damage trust in your own judgement and in others. Rebuilding is gradual: noticing your own feelings and needs, making small decisions for yourself, spending time with safe people, and learning to recognise healthy relationships.\n\nTrauma-focused therapy can help if memories, nightmares or fear are hard to manage.",
      "exercise": {
        "name": "Signs of a safe relationship",
        "purpose": "Know what healthy looks like.",
        "instructions": [
          "Write three things you would want from a safe relationship or friendship.",
          "Write three warning signs you now recognise.",
          "Write one way you can check in with yourself about how you feel around someone.",
          "Write one safe person you can talk to."
        ]
      }
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered recognising abuse and control, why it is hard to leave, safety planning, getting help, and rebuilding.\n\nYou deserve to be safe and respected. Help is available, whenever you are ready.\n\nIf you are in immediate danger, call your local emergency number."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When home doesn''t feel safe')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '6f5ed1bc-dc8a-5b36-810d-2dc26589c6be');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '9af1ce0d-4aa2-5c97-be00-a262cb174105', 'Growing older with purpose', 'Navigate later life with more ease: retirement, changing health and roles, loss, loneliness and worries about memory, while finding purpose and connection.', 'book-open', 'By the end of this course you will have explored what gives your later years meaning, have ways to stay connected and active, have strategies for coping with health changes and loss, and know when and how to seek help with mood or memory concerns.', ARRAY['ageing', 'later life', 'retirement', 'loneliness']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Growing older with purpose');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '43ded719-d9e8-5637-b2ff-1fe44c0215db', (SELECT id FROM public.tracks WHERE name = 'Growing older with purpose' LIMIT 1), 'A new stage', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Change in later life",
      "content": "Later life brings many changes: retirement, children leaving, grandchildren, changes in health and energy, the loss of friends and partners, and shifts in how others treat you. Some changes are welcome; others are hard.\n\nResearch on ageing shows wellbeing often stays steady or even rises in later life, especially for people who feel connected, purposeful and in control of their lives. Mood problems are not a normal part of ageing, and they are treatable.\n\nThis course draws on approaches that support wellbeing in later life, including values-based living, behavioural activation and CBT."
    },
    {
      "number": 2,
      "title": "Retirement and identity",
      "content": "Retirement can bring freedom, rest and time. It can also bring loss of routine, status, purpose and daily contact with others. Many people feel unsettled in the first year or two.\n\nIt helps to think about what work gave you, such as structure, purpose, social contact or a sense of competence, and how you might find those things in new ways.",
      "exercise": {
        "name": "What work gave me",
        "purpose": "Find new sources of what you valued.",
        "instructions": [
          "Write what work gave you, apart from money.",
          "For each, write one way you could find it now.",
          "Choose one to try this month.",
          "Notice how it feels."
        ]
      }
    },
    {
      "number": 3,
      "title": "Attitudes to ageing",
      "content": "Negative ideas about ageing are everywhere, and many people absorb them. Research by Becca Levy and others suggests that people with more positive views of ageing live longer and healthier lives.\n\nNoticing and questioning unhelpful beliefs, such as ''I''m too old to learn'' or ''old people are a burden'', can open up new possibilities.",
      "exercise": {
        "name": "Question an ageing belief",
        "purpose": "Loosen an unhelpful idea about getting older.",
        "instructions": [
          "Write one belief you hold about getting older.",
          "Write where it came from.",
          "Write one example of someone who does not fit it.",
          "Write a more balanced view."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Growing older with purpose')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '43ded719-d9e8-5637-b2ff-1fe44c0215db');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '42cdbe7b-421c-5391-b0b1-d7f2c8af076e', (SELECT id FROM public.tracks WHERE name = 'Growing older with purpose' LIMIT 1), 'Connection and purpose', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Loneliness",
      "content": "Loneliness is common in later life, especially after bereavement, retirement, moving or health changes. It affects both mental and physical health.\n\nSmall steps help: regular contact with one or two people, joining a group or class, volunteering, or getting to know neighbours. Quality of connection matters more than quantity.",
      "exercise": {
        "name": "A connection plan",
        "purpose": "Build regular contact.",
        "instructions": [
          "Write two people you would like more contact with.",
          "Write one group, class or activity you could try.",
          "Choose one step to take this week.",
          "Plan a regular time to stay in touch."
        ]
      }
    },
    {
      "number": 2,
      "title": "Purpose and meaning",
      "content": "Having a sense of purpose is linked with better health and longer life. Purpose does not have to be grand. It can come from caring for others, learning, creating, volunteering, faith, nature, or passing on skills and stories.",
      "exercise": {
        "name": "Values for this stage",
        "purpose": "Find what gives your days meaning.",
        "instructions": [
          "Write three things that matter most to you now.",
          "For each, write one way you live it already.",
          "For each, write one new way you could live it.",
          "Choose one to start this week."
        ]
      }
    },
    {
      "number": 3,
      "title": "Staying active",
      "content": "Physical activity supports mood, memory, balance, independence and sleep at every age. Activities that build strength and balance are especially helpful in later life.\n\nStart where you are, and build up gradually. Walking, gardening, dancing, swimming and chair exercises all count."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Growing older with purpose')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '42cdbe7b-421c-5391-b0b1-d7f2c8af076e');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '69136e15-352f-5ec9-b360-5c13ad1b4570', (SELECT id FROM public.tracks WHERE name = 'Growing older with purpose' LIMIT 1), 'Health, loss and memory', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Living with health changes",
      "content": "Health changes are common in later life and can bring frustration, worry and grief for what you used to do. Pacing, adapting activities, and focusing on what you can still do help.\n\nTalking to your doctor about mood, not just physical health, matters. Depression and anxiety are common alongside long-term conditions and respond well to treatment."
    },
    {
      "number": 2,
      "title": "Grief and loss",
      "content": "Later life often brings repeated losses: friends, siblings, a partner, pets, independence, home. Grief may come in waves and can be heavier when losses pile up.\n\nIt helps to talk about the people you have lost, to keep their memory alive in ways that feel right, and to accept support. Bereavement services can help.",
      "exercise": {
        "name": "Remembering someone",
        "purpose": "Honour someone you have lost.",
        "instructions": [
          "Write the name of someone you miss.",
          "Write a favourite memory of them.",
          "Write something they taught you or gave you.",
          "Write one way you could honour them this week."
        ]
      }
    },
    {
      "number": 3,
      "title": "Worries about memory",
      "content": "Many people worry about memory as they get older. Some forgetfulness, such as misplacing keys or forgetting a name and remembering later, is normal. Stress, poor sleep, low mood, hearing loss and some medications can also affect memory.\n\nIf memory problems are getting worse, affecting daily life, or others have noticed, speak to your GP. Early assessment helps, whatever the cause.",
      "exercise": {
        "name": "Memory helpers",
        "purpose": "Reduce everyday forgetting.",
        "instructions": [
          "Write two things you often forget.",
          "For each, write a simple aid, such as a calendar, a reminder or a fixed place for keys.",
          "Choose one healthy habit that supports memory, such as a daily walk or better sleep.",
          "Try these for two weeks."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Growing older with purpose')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '69136e15-352f-5ec9-b360-5c13ad1b4570');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'e3cd76a3-d537-5ee0-b912-e11fbf43a9bf', (SELECT id FROM public.tracks WHERE name = 'Growing older with purpose' LIMIT 1), 'Looking ahead', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Planning for the future",
      "content": "Thinking about the future, such as health, care, finances and wishes, can feel uncomfortable. But planning can bring peace of mind and make sure your wishes are known.\n\nThis might include talking with family, making a will, and recording your wishes about care."
    },
    {
      "number": 2,
      "title": "Asking for help",
      "content": "Many older people find it hard to ask for help, not wanting to be a burden. But accepting help can keep you independent for longer.\n\nHelp can come from family, friends, neighbours, community groups, charities for older people, and health and social care services."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered retirement and identity, attitudes to ageing, connection, purpose, staying active, health changes, grief, memory and planning ahead.\n\nLater life can be a time of growth, connection and meaning. Come back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My later-life plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write one thing that gives your days purpose.",
          "Write one way you will stay connected.",
          "Write one way you will stay active.",
          "Write who you can ask for help."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Growing older with purpose')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'e3cd76a3-d537-5ee0-b912-e11fbf43a9bf');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '4393673e-aab5-54ee-8fe0-d66018a3769a', 'Pregnancy and early parenthood', 'Look after your mental health through pregnancy, birth and the first year: worries, mood changes, difficult births, sleep loss, identity and relationships, and when to get help.', 'book-open', 'By the end of this course you will understand common emotional changes in pregnancy and after birth, know the signs that need professional support, have ways to cope with worry, sleep loss and identity change, and have a plan for support.', ARRAY['pregnancy', 'postnatal', 'new parents', 'perinatal']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Pregnancy and early parenthood');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'afc0068b-72c5-55ef-abbf-5681fdd847e8', (SELECT id FROM public.tracks WHERE name = 'Pregnancy and early parenthood' LIMIT 1), 'Pregnancy', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Mixed feelings",
      "content": "Pregnancy can bring joy, excitement, worry, ambivalence and fear, often all together. Hormonal changes, tiredness, physical symptoms and life changes can all affect mood.\n\nAround one in five people experience a mental health problem during pregnancy or in the year after birth. This includes partners. These are common, treatable and not a sign of failure.\n\nThis course offers practical strategies and information about when to get help."
    },
    {
      "number": 2,
      "title": "Pregnancy worries",
      "content": "Worries about the baby''s health, birth, money, relationships and becoming a parent are very common. For some people, worry becomes constant and hard to control.\n\nIt can help to set aside a short worry time each day, to talk worries through with your midwife or doctor, and to focus on what you can control.",
      "exercise": {
        "name": "Sort pregnancy worries",
        "purpose": "Make worries more manageable.",
        "instructions": [
          "Write your current pregnancy worries.",
          "Mark each as something you can do something about, or not.",
          "For those you can act on, write one step.",
          "For the others, write one thing that helps you let them rest."
        ]
      }
    },
    {
      "number": 3,
      "title": "Previous loss or difficult experiences",
      "content": "If you have experienced pregnancy loss, a traumatic birth, fertility treatment or mental health problems before, pregnancy can bring up strong feelings.\n\nTell your midwife or doctor, so they can offer extra support. Many services offer specialist perinatal mental health care."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Pregnancy and early parenthood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'afc0068b-72c5-55ef-abbf-5681fdd847e8');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '41330551-d3fe-5c2b-b3f3-85ebd86775d1', (SELECT id FROM public.tracks WHERE name = 'Pregnancy and early parenthood' LIMIT 1), 'Birth and the early weeks', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When birth was hard",
      "content": "Many people find birth more difficult than expected. Some experience birth trauma, with intrusive memories, nightmares, avoidance or feeling on edge afterwards. Partners can also be affected.\n\nTalking about the birth, including with a professional who can go through your notes, can help. If symptoms persist, trauma-focused therapy is effective.",
      "exercise": {
        "name": "Telling your birth story",
        "purpose": "Begin to process the birth.",
        "instructions": [
          "Write what happened, in your own words, when you feel ready.",
          "Note the moments that were hardest.",
          "Note any moments of strength or support.",
          "Write any questions you still have for your care team."
        ]
      }
    },
    {
      "number": 2,
      "title": "The baby blues and beyond",
      "content": "Many people feel tearful, anxious and emotional in the first week or two after birth. This is often called the baby blues and usually passes.\n\nIf low mood, anxiety, irritability or feeling unable to cope last longer than two weeks, or are severe, it may be postnatal depression or anxiety. Speak to your midwife, health visitor or GP.\n\nSeek urgent help if you have thoughts of harming yourself or your baby, feel very confused, or see or hear things others do not. This can be a sign of postpartum psychosis, which is a medical emergency."
    },
    {
      "number": 3,
      "title": "Sleep loss",
      "content": "Broken sleep is one of the hardest parts of early parenthood and strongly affects mood. Practical steps: share night feeds where possible, sleep when you can, accept help, lower your standards for housework, and protect one longer stretch of sleep if you can.",
      "exercise": {
        "name": "A sleep plan",
        "purpose": "Protect what sleep you can.",
        "instructions": [
          "Write when you could get one longer stretch of sleep.",
          "Write who could help make that possible.",
          "Write two jobs you will let go of for now.",
          "Try this for a week."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Pregnancy and early parenthood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '41330551-d3fe-5c2b-b3f3-85ebd86775d1');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'fed82672-80dd-55c7-bc3d-9c94ba4537ee', (SELECT id FROM public.tracks WHERE name = 'Pregnancy and early parenthood' LIMIT 1), 'Becoming a parent', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Identity change",
      "content": "Becoming a parent changes your identity, routines, relationships and sense of freedom. It is common to grieve your old life even while loving your baby.\n\nMaking small space for things that are yours, such as a walk, a hobby or time with a friend, helps you stay connected to yourself.",
      "exercise": {
        "name": "Something just for me",
        "purpose": "Stay connected to who you are.",
        "instructions": [
          "Write three things you enjoyed before becoming a parent.",
          "Choose one you could do in a small way this week.",
          "Write who could help make time for it.",
          "Notice how you feel afterwards."
        ]
      }
    },
    {
      "number": 2,
      "title": "Bonding",
      "content": "Bonding with a baby is not always instant. For many people it grows over weeks or months. Difficult births, low mood, separation and exhaustion can all affect it.\n\nSkin-to-skin contact, talking and singing to your baby, and responding to their cues all help. If you are worried, talk to your health visitor."
    },
    {
      "number": 3,
      "title": "Intrusive thoughts",
      "content": "Many new parents have sudden, frightening thoughts about harm coming to their baby, sometimes involving themselves. These intrusive thoughts are very common and are usually a sign of how much you care, not a sign you will act on them.\n\nIf they are frequent, very distressing, or lead to avoidance or checking, perinatal OCD may be present. It is treatable, and telling a professional will not lead to your baby being taken away."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Pregnancy and early parenthood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'fed82672-80dd-55c7-bc3d-9c94ba4537ee');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'cade848e-374c-5006-a814-aaf2b35e69a0', (SELECT id FROM public.tracks WHERE name = 'Pregnancy and early parenthood' LIMIT 1), 'Support', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Relationships",
      "content": "Having a baby changes relationships. Tiredness, less time together and different expectations can lead to conflict. Talking about how you feel, sharing tasks, and finding small moments together help.\n\nIf you are parenting alone, support from friends, family and parent groups matters even more.",
      "exercise": {
        "name": "Share the load",
        "purpose": "Divide tasks more fairly.",
        "instructions": [
          "List all the tasks of caring for your baby and home.",
          "Write who does each now.",
          "Discuss one change that would help.",
          "Agree when to check in again."
        ]
      }
    },
    {
      "number": 2,
      "title": "Partners'' mental health",
      "content": "Partners can also experience depression, anxiety and birth trauma. They may feel left out, pressured to cope, or unsure where to turn.\n\nPartners should look after their own mental health too and seek help if needed."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered feelings in pregnancy, hard births, the baby blues and postnatal mental health, sleep, identity, bonding, intrusive thoughts and support.\n\nAsking for help is a sign of caring for yourself and your baby. Come back to any part of this course whenever you need it.",
      "exercise": {
        "name": "My support plan",
        "purpose": "Know where to turn.",
        "instructions": [
          "Write the signs that would mean you need help.",
          "Write who you would tell first.",
          "Write two people who can help practically.",
          "Write one thing you will do for yourself each week."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Pregnancy and early parenthood')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'cade848e-374c-5006-a814-aaf2b35e69a0');

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'f13a6808-1c1a-5c39-a4a2-551af7192897', 'Facing fears and phobias', 'Understand specific fears and phobias, why avoidance keeps them going, and how gradual, planned exposure helps you face them with growing confidence.', 'book-open', 'By the end of this course you will understand how phobias develop and are maintained, have built a step-by-step exposure ladder, have practised facing your fear safely, and know how to keep your progress going.', ARRAY['phobia', 'fear', 'anxiety', 'avoidance']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Facing fears and phobias');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '187fb086-af86-5cdd-ab11-4b572988de45', (SELECT id FROM public.tracks WHERE name = 'Facing fears and phobias' LIMIT 1), 'Understanding fear', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "What a phobia is",
      "content": "A phobia is an intense fear of a specific thing or situation, such as heights, spiders, flying, needles, vomiting, enclosed spaces or driving, that is out of proportion to the actual danger and leads to avoidance.\n\nPhobias are very common. Many start in childhood, after a frightening experience, or by seeing others afraid. Some seem to come from nowhere.\n\nThe good news is that specific phobias respond very well to exposure therapy, often in a small number of sessions."
    },
    {
      "number": 2,
      "title": "How avoidance keeps fear going",
      "content": "When you avoid what you fear, you feel immediate relief. But avoidance stops you learning that the thing is less dangerous than you think, or that you can cope with the fear. So the fear stays the same or grows.\n\nSafety behaviours, such as only flying with medication or checking for spiders before entering a room, have the same effect.",
      "exercise": {
        "name": "Your fear and avoidance",
        "purpose": "See what keeps your fear going.",
        "instructions": [
          "Write what you fear.",
          "Write what you fear would happen if you faced it.",
          "List the ways you avoid it.",
          "List any safety behaviours you use."
        ]
      }
    },
    {
      "number": 3,
      "title": "What happens when you face fear",
      "content": "When you face a feared situation and stay with it, anxiety usually rises, peaks and then falls. Each time you do this, your brain learns something new: that the feared outcome did not happen, or that you could cope.\n\nThis learning is the heart of exposure therapy."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Facing fears and phobias')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '187fb086-af86-5cdd-ab11-4b572988de45');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '49a6e24a-9622-585a-8543-f589fe8da436', (SELECT id FROM public.tracks WHERE name = 'Facing fears and phobias' LIMIT 1), 'Planning exposure', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Building a fear ladder",
      "content": "Exposure works best gradually. Make a list of situations related to your fear, from mildly to very frightening. Rate each from 0 to 10.\n\nFor a fear of dogs, the ladder might start with looking at pictures of dogs, then videos, then watching a dog from across a park, then standing near a calm dog on a lead, then stroking a calm dog.",
      "exercise": {
        "name": "Make your fear ladder",
        "purpose": "Plan steps from easy to hard.",
        "instructions": [
          "Write ten situations related to your fear.",
          "Rate how anxious each would make you, from 0 to 10.",
          "Put them in order.",
          "Choose a first step around 3 or 4 out of 10."
        ]
      }
    },
    {
      "number": 2,
      "title": "Predictions",
      "content": "Before each step, write down what you predict will happen, and how strongly you believe it. Afterwards, compare what actually happened. This makes the learning clearer and stronger.",
      "exercise": {
        "name": "Test a prediction",
        "purpose": "See what really happens.",
        "instructions": [
          "Write your next exposure step.",
          "Write what you predict will happen and how much you believe it, from 0 to 100.",
          "Do the step.",
          "Write what actually happened and re-rate your belief."
        ]
      }
    },
    {
      "number": 3,
      "title": "Dropping safety behaviours",
      "content": "As you progress, drop safety behaviours one by one. Facing the fear without them makes the learning stronger and more lasting."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Facing fears and phobias')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '49a6e24a-9622-585a-8543-f589fe8da436');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '85142fe6-7ec3-5780-a924-5cff790ce407', (SELECT id FROM public.tracks WHERE name = 'Facing fears and phobias' LIMIT 1), 'Doing it', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Your first steps",
      "content": "Choose your first step. Stay in the situation long enough for anxiety to start to fall, or until you have learned that your prediction did not come true. Repeat the step several times, ideally close together, before moving up.\n\nIt is normal to feel anxious. That is part of the process.",
      "exercise": {
        "name": "Do your first exposure",
        "purpose": "Take the first step.",
        "instructions": [
          "Choose your first step and a time to do it.",
          "Do the step and stay with it.",
          "Notice how your anxiety changes.",
          "Write what you learned."
        ]
      }
    },
    {
      "number": 2,
      "title": "Coping in the moment",
      "content": "Slow breathing and grounding can help you stay in the situation. Use them to stay, not to escape. Remind yourself: ''This is anxiety. It is uncomfortable, not dangerous. It will pass.''"
    },
    {
      "number": 3,
      "title": "Blood, injection and injury fears",
      "content": "Fears of blood, needles and injury are unusual because some people faint, caused by a sudden drop in blood pressure. A technique called applied tension, tensing the large muscles of the arms, legs and body for 10 to 15 seconds and then releasing, helps prevent fainting.\n\nPractise applied tension before exposure steps if this applies to you."
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Facing fears and phobias')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '85142fe6-7ec3-5780-a924-5cff790ce407');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '9f99a695-de02-57b5-8446-0cb5b93c738b', (SELECT id FROM public.tracks WHERE name = 'Facing fears and phobias' LIMIT 1), 'Keeping it going', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Building on progress",
      "content": "Keep practising, even after fear has reduced. Look for everyday opportunities to face the feared situation. The more varied the situations, the stronger the learning."
    },
    {
      "number": 2,
      "title": "Setbacks",
      "content": "Fear can return after a break, a stressful time or a bad experience. This is normal. Go back a few steps on your ladder and work up again. Progress usually returns quickly.\n\nIf a phobia severely affects your life, speak to your GP about therapy."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how phobias work, avoidance, building a fear ladder, testing predictions, doing exposure and keeping progress going.\n\nFacing fear takes courage. Each step, however small, builds confidence. Come back to this course whenever you need it.",
      "exercise": {
        "name": "My fear plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write your next step on the ladder.",
          "Write what you will say to yourself when anxious.",
          "Write one safety behaviour you will drop.",
          "Write who can support you."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Facing fears and phobias')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '9f99a695-de02-57b5-8446-0cb5b93c738b');
