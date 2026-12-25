-- Longer, more detailed lessons for four courses (part 1 of 2): When work is wearing you down, Study pressure and exam stress, Shame, guilt and being too hard on yourself, Menopause, hormones and mood.
-- Same courses, modules, lesson order and exercises, so saved progress is kept.
-- Replaces the text of these modules only. Safe to run twice.

-- When work is wearing you down: What work stress does
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When work takes too much",
      "content": "Work can give purpose, structure, money and connection. It can also be one of the biggest sources of stress in adult life. Research on workplace stress points to a few common drivers: demands that outstrip time and resources, little control over how you work, poor support from managers or colleagues, unclear roles, conflict, and constant change or insecurity.\n\nWhen these build up, people often notice poor sleep, irritability, dreading Sunday evenings, difficulty concentrating, headaches or stomach problems, and less energy for life outside work.\n\nIt also tends to spread. Someone who answers messages at ten at night sleeps badly, starts the next day slower, falls further behind and works later to catch up. After a few weeks, the original problem is hard to see because tiredness has become part of it.\n\nIt helps to be exact. \"Work is awful\" gives you nothing to act on. \"My deadlines are set by someone who does not see my other projects\" does. As you go through this course, keep asking what, precisely, is making this hard.\n\nThese are signs of an overloaded system, not personal weakness. This course looks at what you can change yourself, what you can ask others to change, and when the problem is the job rather than you."
    },
    {
      "number": 2,
      "title": "Demand, control and support",
      "content": "One of the best-tested ideas in work psychology is that stress is highest when demands are high, control is low and support is poor. A heavy workload is easier to manage if you can decide how and when to do it, and if people around you help.\n\nThis gives three places to look for change: reducing or reshaping demands, increasing control, and building support. Even small shifts in one area can make a noticeable difference.\n\nHere is how it can look. Two people have the same number of cases. One can choose the order, work from home on a difficult day and ask a colleague for advice. The other has every hour planned for them and is told to cope. The workload is equal, but the second job is far harder on the person doing it.\n\nReducing demand might mean agreeing what can wait. Increasing control might mean choosing when you do your most demanding work, or asking to be consulted before deadlines are set. Building support might mean a weekly check-in with one colleague who understands the job.\n\nIf you feel stuck, start with whichever of the three you can influence this week, even if it is not the biggest cause.",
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
      "content": "Work stress tends to creep up. Early signs differ from person to person: some people sleep badly, some snap at home, some stop exercising or seeing friends, some drink more.\n\nKnowing your own early signs lets you act before stress turns into burnout or illness. It also gives you something concrete to tell a manager or GP.\n\nIt can help to think in three levels. Early signs are small changes, such as skipping lunch or being short with people. Middle signs affect your days, such as making mistakes, dreading each morning or cancelling plans. Late signs are harder to ignore: exhaustion that rest does not fix, feeling detached from work you used to care about, or getting ill often.\n\nPeople close to you may notice first. If someone says you have seemed distant or tired, treat it as useful information rather than criticism.\n\nDecide now what you would do at each level. At the early level, it may be leaving on time twice this week. At the late level, it should include speaking to your doctor and telling someone at work.",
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
WHERE id = '1c1c6a11-6bb7-591b-8e9b-bdcb08ddfc0c';

-- When work is wearing you down: Workload and boundaries
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Sorting what matters",
      "content": "When everything feels urgent, it helps to sort tasks by importance and urgency. Important and urgent tasks come first. Important but not urgent tasks need protected time. Urgent but not important tasks can often be delegated or done quickly. Neither urgent nor important tasks can be dropped.\n\nWriting tasks down also reduces the mental load of trying to remember everything.\n\nIn practice, the difficult part is that other people decide what is urgent. A message marked urgent may only be urgent to the person sending it. Before you drop everything, ask: \"When do you actually need this by?\" The answer is often later than you feared.\n\nTry planning no more than three main tasks for a day. Leave part of the day empty, because interruptions will come whether you plan for them or not. If you finish early, you can always add more.\n\nIf everything on the list really is important and urgent, sorting it will not solve the problem. That is evidence that there is too much work for one person, and it is worth showing the list to your manager and deciding together what gives way.",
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
      "content": "Many people find it hard to say no at work, worried they will look unhelpful or lose their job. But taking on more than you can do usually leads to lower quality work, missed deadlines and exhaustion.\n\nInstead of a flat no, you can offer choices: ''I can do this, but it means the report will be late. Which matters more?'' or ''I can take this on next week.'' This shows you are committed while being honest about limits.\n\nA clear reply usually has three parts: what you have understood, what is realistic, and what you suggest. For example: \"I can see this matters for Thursday. I''m finishing the budget until Wednesday. I could do a short version by Thursday or the full one on Monday.\"\n\nYou can also buy time. \"Let me look at my week and come back to you by three\" is a complete answer. It protects you from agreeing out of habit and regretting it an hour later.\n\nExpect some discomfort. Feeling guilty after setting a limit does not mean the limit was wrong. If you have said yes for years, people may be surprised at first. Keep the tone friendly and the answer the same.",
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
      "content": "Recovery after work matters as much as effort during it. Research on recovery shows that mentally detaching from work in your own time, through rest, absorbing activities, time with people and exercise, protects against burnout.\n\nIt helps to have a clear end-of-day routine: write tomorrow''s top three, close the laptop, and do something that signals the switch, such as a walk, a change of clothes or music. Turning off work notifications outside working hours, where you can, makes a big difference.\n\nMany people stop working but do not switch off. They replay a meeting while cooking, or check messages \"just in case\". If a thought about work keeps returning, write it down with the time you will deal with it tomorrow. You are not ignoring it. You are giving it a place.\n\nRest does not have to mean doing nothing. Some people recover best by being quiet. Others need something absorbing, such as cooking, sport, music or making something, because it leaves no room for work.\n\nIf you work from home, create a border. Put the laptop out of sight, change rooms or walk round the block. If your job needs you to be on call, agree which hours are truly yours and how people should reach you in an emergency.",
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
WHERE id = 'e5c12992-6402-5d19-b5ff-26ffe95a24a4';

-- When work is wearing you down: Difficult people and conversations
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Difficult managers and colleagues",
      "content": "Conflict with a manager or colleague is one of the most stressful parts of working life. It may involve criticism, micromanagement, being ignored, unfair treatment or personality clashes.\n\nIt helps to separate behaviour from the person, to keep a factual record of incidents, and to think about what you want: a better working relationship, a specific change, or distance.\n\nIf behaviour is bullying, harassment or discrimination, it is not something to manage alone. Speak to HR, a union representative or an employment advice service.\n\nCompare two descriptions. \"She hates me\" is a conclusion. \"She corrected me in front of the team on Monday and again on Wednesday\" is a fact someone else can respond to. Facts help you think more clearly, and they carry more weight if you need to raise the matter formally.\n\nKeep notes simple: the date, what was said or done, who was there and how it affected your work. Store them somewhere personal, and follow your workplace''s rules about confidential information.\n\nThen consider the options in order. Could a private conversation help? Would it be safer with someone else present? Is this a pattern that needs a formal complaint? You do not owe a private conversation to someone who frightens you."
    },
    {
      "number": 2,
      "title": "Preparing for a hard conversation",
      "content": "Hard conversations go better with preparation. Decide what you want to achieve, the key points you want to make, and what you would accept as a good outcome.\n\nUse specific examples and ''I'' statements: ''When the deadline was moved without notice, I had to work late three nights. Could we agree on more warning?'' Listen to the other person''s view and look for solutions together.\n\nIf you are anxious, it can help to write notes and bring them.\n\nA useful order is: what happened, what effect it had, what you would like instead. Practise the first sentence aloud, because starting is usually the hardest part. For example: \"I''d like to talk about how deadlines are changing, because it''s affecting the quality of my work.\"\n\nThink about what they might say. If they say \"everyone is busy\", you could reply: \"I know, and I want to do this well. Which of these should come first?\" If you feel yourself becoming upset, it is fine to say: \"I''d like a minute to think about that.\"\n\nChoose a time when neither of you is rushing. Afterwards, send a short message recording what you agreed. It prevents misunderstandings and gives you something to return to if nothing changes.",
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
      "content": "Criticism can hit hard, especially if you are already stressed or have a strong inner critic. It helps to pause before responding, to separate the useful part of the feedback from how it was delivered, and to ask questions if it is vague.\n\nNot all criticism is fair. You can accept what is useful and let go of what is not.\n\nYour first reaction is often about threat, not content. You may feel hot, defensive or close to tears. That is a reason to slow down, not a sign that the feedback is right. You can say: \"Thank you, I''d like to think about this and come back to you.\"\n\nLater, ask three questions. What exactly is being criticised? Is there an example? What would better look like? If the feedback was \"be more professional\", ask what the person saw and what they would like to see next time.\n\nWatch for the jump from \"this report needs work\" to \"I''m bad at my job\". One is about a piece of work. The other is a verdict on you that nobody gave.",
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
WHERE id = '11596495-31c0-57c6-b233-68facb5d97ad';

-- When work is wearing you down: Bigger decisions
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When the problem is the job",
      "content": "Sometimes stress comes from things you cannot change: a toxic culture, impossible workloads, a role that does not fit, or values that clash with yours. In these situations, coping strategies have limits.\n\nIt is worth asking: has this been going on for a long time? Have I tried to change it? Is it affecting my health? Is there anyone I can talk to? Sometimes the healthiest choice is a change of team, role or employer.\n\nIt can be hard to judge from inside. Try looking at a typical month rather than your worst day. Count how many days you came home with something left for yourself. Think about whether the difficult part is temporary, such as a busy season, or simply how the job works.\n\nLeaving is not the only choice between coping and quitting. You might ask to move team, reduce hours, change duties or set a date to review things. Some people feel better simply by quietly updating their CV, because it reminds them that they have options.\n\nMoney, caring and immigration status can limit choices, and it is reasonable to plan slowly. If you can, avoid resigning on your worst day. Get advice about your rights and work out what you need first.",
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
      "content": "You do not have to manage work stress alone. Options include talking to your manager, HR or occupational health, using an employee assistance programme if your workplace has one, speaking to a union, or seeing your GP.\n\nIf you have a mental or physical health condition, you may be entitled to reasonable adjustments, such as flexible hours, changes to tasks or a phased return after time off.\n\nIf you are not sure how to begin, keep it short: \"I''ve been struggling with stress and it''s affecting my health. I''d like to talk about what could change.\" You do not have to share private details or a diagnosis to ask for help.\n\nGo with one or two specific requests. \"I need support\" is easy to agree with and easy to forget. \"Could I start at ten on Tuesdays for the next six weeks?\" is something a manager can say yes to.\n\nA doctor can help you look at your health, time off and treatment. A union or employment advice service can explain your rights, which differ between countries. If work stress has led to thoughts of ending your life, please contact a crisis line or emergency service now rather than waiting for an appointment."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how work stress builds, sorting workload, saying no, switching off, handling difficult people and conversations, and thinking about bigger change.\n\nWork is one part of life. Protecting time and energy for the rest of it is not selfish; it is what makes good work possible.\n\nTry not to change everything at once. Pick the one thing that would make next week easier, and do it for two weeks before adding another. A finishing time you keep three days out of five is worth more than a perfect routine you drop by Wednesday.\n\nSet a date to look back, perhaps a month from now. If things have improved, keep going. If you have made changes, asked for support and still feel worse, take that seriously. It may be telling you something about the job.\n\nCome back to any part of this course whenever work starts to take over.",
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
WHERE id = 'fa29d266-93c9-5743-8006-b511af0e101c';

-- Study pressure and exam stress: Understanding study pressure
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why studying feels so heavy",
      "content": "Studying can bring a particular kind of pressure: deadlines, exams, comparison with others, expectations from family or yourself, money worries and uncertainty about the future. Many students also juggle work, caring or health problems.\n\nSome stress can help you focus. Too much makes it harder to think, remember and sleep. Common signs include difficulty concentrating, avoiding work, feeling constantly behind, irritability, and trouble switching off.\n\nPressure and avoidance often feed each other. You feel behind, so opening the work feels unpleasant. You put it off, feel relieved for an hour, and then feel further behind. From the outside this can look like not caring. Inside, it usually comes from caring a great deal.\n\nIt is also easy to compare your worst moments with other people''s best ones. You see someone in the library at midnight. You do not see what they skipped, what they already knew or how they feel.\n\nYou do not need to feel calm to study well. The aim is to bring the pressure down to a level you can work with.\n\nThis course draws on research about learning, procrastination and test anxiety, and on cognitive behavioural approaches."
    },
    {
      "number": 2,
      "title": "Where the pressure comes from",
      "content": "Pressure can come from outside, such as family expectations or competitive courses, and from inside, such as perfectionism or fear of failure. Often it is both.\n\nNoticing where your pressure comes from helps you decide what to do with it. Outside pressure may need a conversation. Inside pressure may need a kinder way of talking to yourself.\n\nListen for whose voice it is. \"I have to get top marks\" might be a parent''s hope, a course requirement or a rule you made for yourself years ago. Once you know, you can ask whether it is still true and what would really happen if you fell short.\n\nIf family pressure is part of it, try to share the plan and not just the result. \"I''m studying two hours each evening and I''ll tell you when I need help\" may ease their worry more than \"stop asking\".\n\nSome pressure is practical, such as money, a visa, a disability or caring for someone. Better study habits will not solve that alone. Ask your school or university what support exists, including extra time, extensions and hardship funds.",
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
      "content": "Research on learning shows a few methods work far better than others. Testing yourself, for example with practice questions or flashcards, beats re-reading. Spacing study out over days beats cramming. Mixing topics helps you learn to tell them apart.\n\nKnowing this can reduce stress, because you can study smarter rather than longer.\n\nRe-reading feels productive because the words become familiar. But recognising an answer is different from being able to produce it. Close the book and explain the idea aloud as if to a friend. Where you get stuck is exactly what to study next.\n\nHere is a simple pattern for one topic. Learn it on Monday. Test yourself on Wednesday. Test yourself again the following Monday, spending your time on what you missed. Three short sessions usually beat one long one.\n\nTesting yourself will feel harder and you will make mistakes. That is part of why it works. Mistakes made at your desk are much cheaper than mistakes in the exam.",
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
WHERE id = 'c9c76ce3-083c-5fa6-9101-08d9a77d104d';

-- Study pressure and exam stress: Planning and starting
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A realistic plan",
      "content": "A good study plan is realistic, specific and includes breaks. Start by listing deadlines and exams. Work backwards to plan when you will cover each topic, leaving time for revision and rest.\n\nPlan in short blocks, for example 25 to 50 minutes, with breaks between. Include time off. A plan that leaves no room for life is unlikely to last.\n\nBe specific about what each block is for. \"Revise biology\" is hard to start and impossible to finish. \"Answer six questions on the heart, then mark them\" tells you where to begin and when you are done.\n\nMost people underestimate how long things take, so leave gaps. If you have five free evenings, plan four. The fifth will catch whatever slipped.\n\nWhen the plan breaks, and it will at some point, do not try to squeeze the missed work into tomorrow. Look at what is left, choose what matters most and make a new plan from today.",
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
      "content": "Procrastination is not laziness. Research suggests it is mostly about avoiding uncomfortable feelings: boredom, confusion, fear of doing badly, or feeling overwhelmed. Putting the task off brings short-term relief and long-term stress.\n\nUnderstanding the feeling you are avoiding can help you respond to it.\n\nTry naming the feeling behind the delay, because each one needs something different. If you are confused, you need an explanation or an easier starting point. If you are bored, a short timer or studying with someone may help. If you are afraid of doing badly, give yourself permission to write a poor first version that nobody will see.\n\nBeing harsh with yourself rarely helps. It adds shame to a task that already feels unpleasant, which gives you one more reason to avoid it. A more useful sentence is: \"I''ve been putting this off because it worries me. What is the smallest part I could do now?\"\n\nIf you have always struggled to start, organise or concentrate, in many areas of life, consider asking about ADHD or a learning difference. The right support can change a great deal.",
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
      "content": "The hardest part is often starting. Making the first step very small helps: open the document, write one sentence, read one page. Setting a timer for ten minutes and allowing yourself to stop after it often leads to carrying on.\n\nRemoving distractions, such as putting your phone in another room, also helps a lot.\n\nMake the start almost automatic by deciding it in advance: \"After I put my cup down, I will open the document and write one bad sentence.\" Linking the task to something you already do means there is less to decide in the moment.\n\nSet things up the night before. Leave the book open at the right page with a note saying what to do first. Future you will be tired, so remove as many steps as possible.\n\nIf ten minutes pass and you still want to stop, stop. You kept your agreement with yourself. Come back for another ten minutes later in the day.",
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
WHERE id = '3df92a5c-d530-5447-9d98-3ef851619393';

-- Study pressure and exam stress: Exam nerves
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Test anxiety",
      "content": "Some nerves before an exam are normal and can sharpen focus. Test anxiety is when worry is strong enough to interfere with preparing or performing. It can cause a racing heart, nausea, blanking, and thoughts like ''I''m going to fail''.\n\nTest anxiety responds well to preparation, calming skills and challenging catastrophic thoughts.\n\nIt often works as a loop. You notice your heart racing and think \"I''m panicking, I won''t remember anything\". That thought makes your heart race more and pulls your attention away from the question. Your memory has not gone. Your attention is on the alarm.\n\nPractise in conditions a little like the real thing: a quiet room, a clock, no notes. The first few times may feel unpleasant. After that, the exam room will feel less strange, because part of it will be familiar.\n\nIf anxiety has led you to miss exams or leave early, tell your school or university before the next one. Many can arrange a smaller room, rest breaks or other support, but they usually need notice."
    },
    {
      "number": 2,
      "title": "Calming the body",
      "content": "Slow breathing, with a longer out-breath than in-breath, calms the body''s alarm system. Practise it in the weeks before exams so it is familiar.\n\nOn the day, arrive in good time, avoid people who increase your panic, and use breathing or grounding if nerves rise. If your mind goes blank, put your pen down, breathe slowly for a minute, and move on to a question you can answer.\n\nHave a plan for each stage. The night before, pack your things, stop at a set time and do something ordinary. In the morning, eat something you know agrees with you. At the door, avoid conversations about what everyone has revised.\n\nWhen the paper starts, read it through once and mark the questions you know. Begin with one of those. An early answer settles you and often brings back other information.\n\nIf breathing exercises make you more aware of your body and more anxious, do something else. Press your feet into the floor, look at five things in the room, or copy out the question word by word until your attention returns.",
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
      "content": "Thoughts such as ''I''ll fail'', ''I''ll let everyone down'' and ''my future depends on this'' make anxiety worse. It helps to test them: what is the evidence? What would I say to a friend? What would happen if I did not do as well as hoped?\n\nMost exams can be retaken, and most futures have more than one route.\n\nAim for a thought that is fair, not falsely cheerful. \"I''ll definitely pass\" may be hard to believe. \"I''ve covered most topics, I answered these questions last week, and I can gain marks even if one goes badly\" is easier to hold on to.\n\nIt can also help to follow the fear to its end. If you did not pass, what would you do that week? Who would you speak to? What are the options? A feared result with a plan beside it is usually less frightening than a vague disaster.\n\nWrite your fair sentence on a card and read it during revision, not only on the day. It will come to mind more easily if you have practised it.",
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
WHERE id = 'f978db41-0560-5719-b045-2d771ca41dc4';

-- Study pressure and exam stress: Results and balance
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Perfectionism and fear of failure",
      "content": "Perfectionism can drive high achievement, but it also brings exhaustion, procrastination and fear of failure. Perfectionists often feel that anything less than the best is failure.\n\nIt helps to set ''good enough'' standards, to notice when extra effort is no longer adding much, and to treat mistakes as part of learning.\n\nImagine two essays. The first took ten hours and is good. The second took thirty hours, is slightly better, and left no time for the other subjects. Perfectionism notices only that the second is better. It rarely counts what it cost.\n\nDecide what is enough before you begin: how long you will spend, what the task needs to do, and when you will hand it in. Decide while you are calm, because it is much harder at midnight.\n\nYou can also practise in small ways. Send an email without reading it five times. Submit a low-stakes piece when it is finished rather than flawless. Then notice what actually happens."
    },
    {
      "number": 2,
      "title": "Handling results",
      "content": "Results can bring relief, pride, disappointment or shock. If results are not what you hoped, give yourself time to feel disappointed before deciding what to do. Talk to tutors or advisers about options: resits, appeals, different routes.\n\nA single result says little about your worth or your future.\n\nOn the day, give yourself one simple job: be with someone safe, eat, and do not make big decisions. You can choose when to tell people and what to say. \"I didn''t get what I hoped for and I''m not ready to talk about it yet\" is enough.\n\nAfter a day or two, look at what the result can teach you. Was it the content, the timing, exam technique, illness, or a course that does not suit you? Each points to a different next step.\n\nIf you feel hopeless, or begin to think that others would be better off without you, please tell someone straight away. Contact a crisis line, a doctor or a person you trust. No result is worth your life, and this feeling can change with help.",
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
      "content": "This course has covered study pressure, effective learning, planning, procrastination, exam nerves, perfectionism and results.\n\nLooking after sleep, food, movement and friendships is not a distraction from study; it is what makes study possible.\n\nChoose two habits to carry forward, not ten. For most people, testing themselves and starting very small make the biggest difference. Put them in your calendar for this week.\n\nLook back every Sunday for five minutes. What worked? What did you avoid, and what was behind it? What is one change for next week? Regular small corrections are easier than a complete new start every month.\n\nIf stress is overwhelming, or you feel very low, speak to student support services or your GP.",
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
WHERE id = '431908f5-a7c1-5567-9ff0-7a95b9afe087';

-- Shame, guilt and being too hard on yourself: Guilt and shame
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Two different feelings",
      "content": "Guilt and shame are often confused, but they are different. Guilt says ''I did something bad''. Shame says ''I am bad''. Guilt focuses on an action and can lead to repair. Shame focuses on the self and usually leads to hiding, withdrawal or defensiveness.\n\nResearch by June Tangney and others suggests guilt is often helpful, motivating apology and change, while shame is linked with depression, anxiety, anger and addiction.\n\nPicture forgetting a friend''s birthday. Guilt might say: \"I hurt her. I''ll call tonight and say sorry.\" Shame might say: \"I''m a terrible friend. She must be sick of me.\" The first leads towards her. The second often leads to silence, and the silence then looks like not caring.\n\nYou may feel shame in your body before you have words for it: a hot face, a sinking stomach, a wish to disappear. Some people go quiet. Others get angry or start joking. If you can recognise your own version, you have a moment to choose what happens next.\n\nThis course aims to keep useful guilt, loosen shame, and build a kinder relationship with yourself."
    },
    {
      "number": 2,
      "title": "Where shame comes from",
      "content": "Shame often has roots in childhood: harsh criticism, being made to feel unwanted, bullying, abuse, or growing up in a family or culture that used shame to control behaviour. It can also follow traumatic events, mental or physical illness, poverty or discrimination.\n\nShame thrives in secrecy. It tells you that if people really knew you, they would reject you. That is why sharing shame with a safe person can be so powerful.\n\nChildren tend to explain things by blaming themselves. If a parent is cold or frightening, \"there is something wrong with me\" can feel safer than \"the person I depend on is not safe\". That belief may have helped you make sense of things then. It was never proof of anything.\n\nShame also comes from outside. If you have been judged for your body, sexuality, disability, faith, race, money or illness, you may be carrying a message that belongs to other people. It can help to ask: \"Who taught me to be ashamed of this? Do I agree with them?\"\n\nYou do not have to search through every memory. If looking back feels overwhelming, stop, do something that brings you into the present, and consider doing this part with a therapist.",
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
      "content": "When you feel bad about something, it helps to ask: am I thinking about what I did, or about who I am? ''I was rude to my friend'' is guilt. ''I''m a horrible person'' is shame.\n\nTurning shame into guilt, focusing on the action rather than the whole self, makes it possible to do something about it.\n\nNotice the words. Shame uses \"always\", \"never\" and \"I am\". Guilt can usually be written as one sentence about one action. If you cannot find an action, it may be shame, or it may be guilt about something that was not yours to carry.\n\nTry this change. Shame: \"I''m useless as a parent.\" Action: \"I shouted this morning when we were late.\" Next step: \"I''ll say sorry after school and get the bags ready tonight.\" The feeling may still be there, but now there is something you can do.\n\nThis is not a way to avoid responsibility. It is easier to be honest about what you did when your whole worth is not on trial.",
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
WHERE id = '3692a69f-7188-5ed2-aec5-3a6f6334cde0';

-- Shame, guilt and being too hard on yourself: The inner critic
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Meeting your inner critic",
      "content": "Most people have an inner voice that criticises them. For some, it is occasional. For others, it is constant and harsh: ''you''re stupid'', ''you always mess up'', ''no one likes you''.\n\nThe inner critic often thinks it is helping, by keeping you safe from mistakes or rejection. But research shows that harsh self-criticism tends to lower motivation and increase anxiety and depression.\n\nCompassion-focused therapy, developed by Paul Gilbert, helps people develop a kinder inner voice to balance the critic.\n\nIt often sounds like someone from your past: a teacher, a parent, a bully or an old partner. Sometimes it repeats their exact words. Noticing this can help you see it as something you learned, not the truth about who you are.\n\nAsk what it is afraid of. \"If I don''t push you, you''ll fail.\" \"If you relax, people will see what you''re really like.\" You can take the fear seriously without accepting the insult. A good coach can want you to improve without calling you stupid.\n\nYou are not trying to silence it completely. The aim is for it to be one voice among several, and not always the one in charge."
    },
    {
      "number": 2,
      "title": "Noticing the critic",
      "content": "The first step is noticing when the critic speaks, and what it says. Some people find it helps to give the critic a name, which creates a little distance.\n\nNotice the tone as well as the words. Would you speak to anyone else like this?\n\nPick one ordinary situation where the critic is loud, such as looking in the mirror, sending work or leaving a social event. For three days, only listen for it there. Write down the exact words, because \"I felt bad\" hides how harsh they can be.\n\nThen add a small label: \"I''m having the thought that I ruined the evening.\" It seems minor, but it moves you from being inside the thought to looking at it.\n\nYou might be shocked by how often it speaks. Try not to criticise yourself for being critical. Noticing it is the skill you are practising.",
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
      "content": "Answering the critic does not mean pretending everything is fine. It means speaking to yourself as a wise, kind friend would: honest about what went wrong, warm, and focused on what would help.\n\nFor example, instead of ''you''re an idiot for forgetting'', try ''you forgot because you have too much on. What would help you remember next time?''\n\nIf kind words feel false, start with fair ones. \"I''m wonderful\" may be too far away. \"I made a mistake and I''ve fixed worse ones\" may be believable. You can move towards warmth over time.\n\nIt often helps to use your name or the word \"you\", as though speaking to someone else: \"You''re tired and you''ve had a hard week. Eat something and look at it again tomorrow.\" Tone matters as much as content, so say it slowly.\n\nSome people feel sad or uncomfortable when they first try this. Kindness can bring up how little of it there was before. Go gently, keep it short, and get support if the feeling is too strong.",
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
WHERE id = 'cd222946-5688-5c8b-8653-975ea6cdc541';

-- Shame, guilt and being too hard on yourself: Repair and letting go
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Making amends",
      "content": "When guilt is about something you really did, making amends can help: apologising, putting things right, or changing behaviour. A good apology names what you did, acknowledges the impact, does not make excuses, and says what you will do differently.\n\nAmends are about repair, not punishment. Once you have done what you can, holding on to guilt does not help anyone.\n\nCompare \"I''m sorry you were upset\" with \"I''m sorry I told Dan what you said. You trusted me and I broke that. I''ve told him I shouldn''t have shared it, and I won''t do it again.\" The second names the action, the effect and what will change.\n\nThen let the other person respond in their own way. They may need time, or they may not forgive you. An apology is something you offer. It does not buy a particular answer.\n\nThink before contacting someone from long ago. If hearing from you could hurt or frighten them, or if they have asked for no contact, make amends another way, such as by changing how you treat people now.",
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
      "content": "Some guilt does not fit the facts. Carers often feel guilty for needing a break. Survivors of abuse often feel guilty for what was done to them. People with depression often feel guilty for being ill.\n\nWhen guilt does not fit, it helps to check the facts: did I really do something wrong? Was it within my control? What would I say to someone else?\n\nTry dividing up the responsibility. Draw a circle and list everyone and everything that played a part: other people''s choices, what you knew then, illness, timing, money, chance. Give each a share, and leave your own part until last. It is often smaller than it felt.\n\nWatch for hindsight. Knowing how things turned out makes the signs look obvious. Ask what you could reasonably have known on that day, with the information and energy you had.\n\nIf you were abused, the responsibility belongs to the person who did it, whatever they told you and however you responded. If someone has died and guilt will not ease, a bereavement or trauma therapist can help you carry it differently.",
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
      "content": "Self-forgiveness is not excusing what happened. It is accepting that you are a human who makes mistakes, taking responsibility where it is yours, and choosing to move forward.\n\nIt often takes time and may need to be repeated. Writing a letter to yourself from a compassionate point of view can help.\n\nMany people wait to feel forgiven before they move on. It may work the other way round. You act in line with your values, again and again, and the feeling slowly follows.\n\nYou could write three short parts. What I did and who it affected. What was going on for me, as an explanation and not an excuse. What I have learned and how I will live because of it.\n\nWhen the memory returns, you do not need to hold the trial again. Try: \"I know what I did, I''ve done what I could, and I''m living differently.\" If you use punishment to deal with guilt, including hurting yourself, please reach out to a professional or a crisis line today."
    }
  ]
}'
WHERE id = '48dc3db7-420a-5f1f-a604-c905396d26bd';

-- Shame, guilt and being too hard on yourself: Strong self-compassion
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Self-compassion is not weakness",
      "content": "Some people worry that being kind to themselves will make them lazy or self-indulgent. Research by Kristin Neff and others shows the opposite: self-compassionate people are more likely to take responsibility for mistakes, try again after failure, and look after their health.\n\nSelf-compassion has three parts: noticing your suffering, remembering that everyone struggles, and responding with kindness.\n\nThink of teaching a child to ride a bike. When they fall, shouting may make them try harder for a moment, but they are more likely to stop. Encouragement keeps them practising. Adults are not so different.\n\nSelf-compassion can also be firm. Sometimes it means resting. Sometimes it means booking the appointment you have been avoiding, or telling someone they may not speak to you like that. The question is \"What would really help me here?\", not \"What feels easiest?\"\n\nIf the word itself puts you off, use another one: fairness, steadiness, being on your own side.",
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
      "content": "Shame grows in secrecy and shrinks when shared with someone who responds with understanding. This could be a trusted friend, a support group or a therapist.\n\nChoose carefully. Share with someone who has earned your trust and is likely to respond kindly.\n\nTest the ground first. Share something small and notice what the person does. Do they listen, keep it private and stay kind? Or do they joke, give a lecture or turn the talk to themselves? You can stop at any point.\n\nIt helps to say what you need: \"I''d like to tell you something I find embarrassing. I don''t need advice, I''d just like you to listen.\" Most people respond better when they know their role.\n\nIf someone reacts badly, it hurts, but it tells you about their ability to listen, not about your worth. A therapist or a helpline can be a safer first place for something very painful."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered the difference between guilt and shame, the inner critic, making amends, checking guilt, self-forgiveness and self-compassion.\n\nChanging a lifelong habit of self-criticism takes time. Be patient with yourself, which is itself a form of self-compassion.\n\nProgress may not look like never feeling ashamed. It may look like noticing it after an hour instead of a week, answering a message you would once have hidden from, or saying sorry without attacking yourself.\n\nPick one situation where shame usually wins, and write down what you would like to do next time. Keep it small enough to try this month.\n\nIf shame or self-criticism is linked with trauma, depression or thoughts of self-harm, please speak to your GP or a therapist.",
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
WHERE id = 'ffc0a24c-34fa-5970-a482-ebb6ed83c89b';

-- Menopause, hormones and mood: What is happening
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Perimenopause and menopause",
      "content": "Menopause is when periods have stopped for twelve months, usually between 45 and 55. Perimenopause is the time leading up to it, often lasting several years, when hormone levels fluctuate. Some people go through menopause earlier because of surgery, medical treatment or other reasons.\n\nAlongside hot flushes and night sweats, many people notice changes in mood, anxiety, irritability, sleep, memory and concentration, and confidence. These are common and real, caused partly by changing hormone levels.\n\nThe timing can be confusing. Mood and sleep may change while periods are still regular, or a little irregular, so people often blame stress or think they are losing control. If you are in your forties and feel unlike yourself, perimenopause is worth asking about.\n\nEveryone''s experience is different. Some people have few symptoms. Others find that work, relationships and health are seriously affected. If periods stop or symptoms begin before 45, and especially before 40, see a doctor, because this may need specific checks and treatment.\n\nThis course offers practical strategies drawn from medical guidance and from cognitive behavioural therapy, which has good evidence for menopausal symptoms."
    },
    {
      "number": 2,
      "title": "Mood, anxiety and brain fog",
      "content": "Fluctuating oestrogen and progesterone affect brain chemicals involved in mood and memory. Some people feel low, tearful or anxious for the first time; others notice a return of earlier depression or anxiety. Brain fog, forgetting words or losing your train of thought, is common and usually improves.\n\nPoor sleep from night sweats can make all of this worse. Life pressures at this age, such as caring for children and parents, work demands and relationship changes, can add up too.\n\nIt can feel personal: \"I''ve become an angry person\" or \"I''m not as sharp as I was\". Try describing it as a pattern instead: \"I''m more irritable after a bad night, and worse in the week before a period.\" A pattern is something you and your doctor can work with.\n\nSymptoms also affect one another. A flush wakes you at three, tiredness makes concentration harder, a mistake at work makes you anxious, and anxiety makes sleep harder. Improving one part, often sleep, can ease several others.\n\nPeople who have had premenstrual mood problems, postnatal depression or earlier depression may be more sensitive to hormonal changes. Mention this at your appointment.",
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
      "content": "Many people say they felt dismissed or did not realise their symptoms were linked to menopause. Knowing that mood changes, anxiety and brain fog can be part of this transition can be a relief.\n\nIt is also important not to assume every symptom is menopause. If you have very low mood, thoughts of self-harm, or symptoms that worry you, speak to your doctor.\n\nYou may have been told it is just your age, or just stress. Both can be part of the picture, and neither is a reason to go without help. Symptoms that affect your life deserve attention whatever their cause.\n\nSome problems need checking rather than assuming. See a doctor about bleeding after periods have stopped for a year, very heavy bleeding, chest pain, a racing heart that worries you, unexplained weight loss or new severe headaches. Thyroid problems and low iron can also look like menopause.\n\nIf your mood drops suddenly or you have thoughts of ending your life, contact a crisis line or emergency service now. You do not need to work out whether hormones are the cause first."
    }
  ]
}'
WHERE id = '0f315ced-2eec-585f-b878-490924c962b4';

-- Menopause, hormones and mood: Practical strategies
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Hot flushes and night sweats",
      "content": "CBT for hot flushes, developed by Myra Hunter and colleagues, has been shown to reduce how much flushes bother people. It includes paced breathing when a flush starts, noticing and changing unhelpful thoughts such as ''everyone is staring'', and practical steps such as layers, fans and cool drinks.\n\nReducing triggers such as alcohol, caffeine and spicy food helps some people.\n\nWhat you think during a flush can change how hard it is. \"Everyone can see, I look ridiculous\" adds embarrassment and tension. \"This is a flush, it will pass in a few minutes, and most people haven''t noticed\" keeps it to the flush itself.\n\nPrepare a few practical things: a layer you can take off, water, a small fan, a seat near a window. Decide on one sentence you can say if someone comments, such as \"I''m just having a hot flush, give me a moment.\"\n\nTriggers differ, so test one at a time for a week or two instead of giving up everything you enjoy. If flushes are frequent or disrupt your sleep, ask about treatment. You do not have to manage with lifestyle changes alone.",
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
      "content": "Sleep is often disrupted during perimenopause and menopause. Helpful steps include keeping the bedroom cool, wearing light layers, keeping regular sleep and wake times, limiting alcohol and caffeine, and getting daylight in the morning.\n\nIf you wake at night, try not to clock-watch. If you cannot get back to sleep, get up briefly and do something calm in dim light.\n\nPlan for the middle of the night while you are awake and calm. Keep a spare top and a towel by the bed, use layers you can throw off, and leave water within reach. If you share a bed, separate covers can help both of you.\n\nThe thoughts that come at three in the morning are often the harshest: \"I''ll never cope tomorrow.\" You have probably managed tired days before. Try: \"Tomorrow may be slower, and I''ll do the essentials first.\"\n\nIf poor sleep continues for weeks, ask about CBT for insomnia, which has good evidence. Loud snoring or waking up gasping should also be checked, as sleep apnoea becomes more common around this time.",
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
      "content": "Regular physical activity supports mood, sleep, bone and heart health. Strength exercises are especially helpful at this stage. A balanced diet with enough calcium and vitamin D supports bones.\n\nAlcohol can worsen hot flushes, sleep and mood. Cutting down often helps.\n\nYou do not need a gym. Climbing stairs, carrying shopping, gardening, dancing or standing up from a chair ten times all count. For strength, begin with something you can do twice a week and add a little when it feels easy.\n\nJoint pain, tiredness and heavy periods can make movement harder. On a low day, five minutes is still useful. If you have a health condition or have been inactive for a long time, check what is safe for you.\n\nWith alcohol, try noticing before changing. Write down what you drank, how you slept and how you felt the next day for two weeks. If you drink heavily every day, speak to a doctor before stopping suddenly, because that can be dangerous."
    }
  ]
}'
WHERE id = 'a9044856-a66c-5fad-9ae2-e0babd88ca6d';

-- Menopause, hormones and mood: Mind and confidence
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Handling anxiety and low mood",
      "content": "The skills in this app for anxiety and low mood work at this stage too: slow breathing, testing anxious thoughts, scheduling enjoyable activities, staying connected with people, and being kind to yourself.\n\nIf low mood or anxiety are persistent, talk to your doctor. Options may include hormone replacement therapy, other medication, and talking therapies.\n\nAnxiety can appear in places that never troubled you: driving on a motorway, speaking in a meeting, being in a crowd. It is tempting to stop doing those things. If you can, keep doing them in smaller amounts, because avoiding them completely tends to make the fear grow.\n\nFor low mood, plan one thing each day that gives you a sense of achievement and one that gives you some pleasure or contact. Do them according to the plan, not the mood. The mood often follows later.\n\nTalk to a doctor if this lasts longer than two weeks or affects your daily life. Ask how menopause symptoms and depression might both be treated. It does not have to be one or the other."
    },
    {
      "number": 2,
      "title": "Confidence and identity",
      "content": "Menopause can bring changes in how you see yourself: your body, sexuality, fertility, work and role in the family. Some people feel a loss; others feel freedom. Many feel both.\n\nIt can help to reflect on what matters to you now, and what you want from the years ahead.\n\nYou might notice it in small moments: not recognising yourself in a photo, feeling unseen in a room, or no longer wanting what you wanted at thirty. For someone who hoped to have children, or to have more, the end of fertility can be a real grief. It deserves to be treated as one.\n\nSex may change too. Dryness, discomfort and lower desire are common, and there are effective treatments. Many people never mention it because they feel embarrassed. A doctor or pharmacist will have heard it many times.\n\nTry two lists: what I am ready to put down, and what I want more of. One small change from each is enough to begin.",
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
      "content": "If brain fog affects work, practical strategies help: writing things down, using reminders, breaking tasks into steps, and doing demanding work at your best time of day.\n\nMany workplaces now have menopause policies. Talking to your manager or HR about adjustments, such as flexible hours, a fan, or a quieter workspace, can make a real difference.\n\nHave a sentence ready for when a word disappears: \"It''s gone, I''ll come back to it.\" Said calmly, most people barely notice. Panic about forgetting takes up the attention you need to remember.\n\nUse one system for everything rather than notes in five places. Before a meeting, write down your three points. Afterwards, write down what you agreed to while it is fresh.\n\nIf you speak to your manager, you can choose how much to say. \"I''m dealing with a health matter that affects my sleep. Could I start later twice a week for the next two months?\" is enough. If forgetfulness is getting worse, or you are getting lost in familiar places, see a doctor."
    }
  ]
}'
WHERE id = 'fd7a6a41-6176-54c7-9f53-cfeb70c0a2d6';

-- Menopause, hormones and mood: Getting support
UPDATE public.modules SET content_text = '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Talking to your doctor",
      "content": "Prepare for appointments by bringing your symptom record, a list of your main concerns and questions. Ask about treatment options, including hormone replacement therapy, its benefits and risks for you, and non-hormonal options.\n\nIf you feel dismissed, you can ask for a second opinion or to see a menopause specialist.\n\nAppointments are short, so begin with what matters most: \"My mood and sleep have changed over the past year and it''s affecting my work. I think it may be perimenopause.\" Then give one or two examples of what you can no longer do easily.\n\nTell them about any history of breast cancer, blood clots, stroke, liver problems, migraine or unexplained bleeding, and list everything you take, including herbal products. Some remedies interact with medicines.\n\nBefore you leave, ask: \"What are we trying first, when should I expect a difference, and when do I come back?\" If the first treatment does not suit you, that is a reason to review it, not to give up.",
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
      "content": "Partners, family, friends and colleagues may not understand what you are going through. Explaining simply, for example ''I''m going through perimenopause. Some days my sleep and mood are affected, and it helps if…'', can build understanding.\n\nPeer support groups, in person or online, can also help you feel less alone.\n\nBe clear about what helps, because people often guess wrong. \"When I''m overwhelmed, please don''t try to fix it. Give me twenty minutes and then let''s talk\" is easier to follow than \"I need you to understand\".\n\nWith a partner, choose a calm time and talk about it as something you are both dealing with. Say what has changed, what has not, and what you miss. If you have been short-tempered, you can explain the cause and still say sorry.\n\nYou do not have to tell everyone. One person at home and one at work or among friends may be enough."
    },
    {
      "number": 3,
      "title": "Bringing it together",
      "content": "This course has covered how hormonal changes affect mood and thinking, practical strategies for flushes, sleep and wellbeing, confidence and identity, and getting support.\n\nThis is a stage of life, not an illness, but it can be hard, and support is available.\n\nGo back to your symptom record and look for the one thing that affects everything else. For many people it is sleep. Work on that for a month before adding more.\n\nThen plan a review. If things are not better, or if treatment is causing problems, make another appointment. You are allowed to ask more than once.\n\nCome back to any part of this course whenever you need it.",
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
WHERE id = '350fd01c-ab82-58eb-8705-07b6c1a6d2b8';

-- Should show 16.
SELECT count(*) AS modules_updated FROM public.modules m
JOIN (VALUES
  ('1c1c6a11-6bb7-591b-8e9b-bdcb08ddfc0c'::uuid, 4646),
  ('e5c12992-6402-5d19-b5ff-26ffe95a24a4'::uuid, 4940),
  ('11596495-31c0-57c6-b233-68facb5d97ad'::uuid, 4517),
  ('fa29d266-93c9-5743-8006-b511af0e101c'::uuid, 4266),
  ('c9c76ce3-083c-5fa6-9101-08d9a77d104d'::uuid, 4357),
  ('3df92a5c-d530-5447-9d98-3ef851619393'::uuid, 4297),
  ('f978db41-0560-5719-b045-2d771ca41dc4'::uuid, 4091),
  ('431908f5-a7c1-5567-9ff0-7a95b9afe087'::uuid, 3751),
  ('3692a69f-7188-5ed2-aec5-3a6f6334cde0'::uuid, 4300),
  ('cd222946-5688-5c8b-8653-975ea6cdc541'::uuid, 3917),
  ('48dc3db7-420a-5f1f-a604-c905396d26bd'::uuid, 4015),
  ('ffc0a24c-34fa-5970-a482-ebb6ed83c89b'::uuid, 3746),
  ('0f315ced-2eec-585f-b878-490924c962b4'::uuid, 4179),
  ('a9044856-a66c-5fad-9ae2-e0babd88ca6d'::uuid, 4149),
  ('fd7a6a41-6176-54c7-9f53-cfeb70c0a2d6'::uuid, 3656),
  ('350fd01c-ab82-58eb-8705-07b6c1a6d2b8'::uuid, 3517)
) AS expected(id, chars) ON expected.id = m.id AND length(m.content_text) = expected.chars;
