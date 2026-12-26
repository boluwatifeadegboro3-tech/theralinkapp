-- New programmes, part 1 of 2. Safe to run more than once.

-- When gambling has taken hold
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '5c7e89ba-1f0f-570c-9933-28bb9679b233', 'When gambling has taken hold', 'Understand why gambling is so hard to stop, put real barriers between you and the next bet, deal with debt and honesty, and build a life with less room for it.', 'book-open', 'By the end of this course you will have barriers in place, a plan for strong urges, a first step on money and honesty, and a clear way back if you slip.', ARRAY['gambling', 'addiction', 'money', 'urges']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When gambling has taken hold');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'e61ace7c-1d70-5339-a4c3-b62d453d083d', (SELECT id FROM public.tracks WHERE name = 'When gambling has taken hold' LIMIT 1), 'How gambling gets hold', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "It was built to be hard to stop",
      "content": "Gambling is not only a bad habit. It is a product, and it has been designed by clever people to keep you there. Fast games, near misses, free bets, bright sounds and an app that is always open all make it easier to go on than to stop.\n\nA near miss is a good example. You lost. But it feels like almost winning, so your brain prepares to try again. Wins that come at random have the same effect. If you never knew when a kettle would boil, you would check it all day.\n\nThis does not take away your responsibility. It does take away one idea that keeps many people stuck: that you are weak or stupid. You have been playing against something that was built to win.\n\nPeople who gamble too much come from every kind of life. Many are good at their work, love their families and hide it very well. If you are reading this, some part of you is already tired of hiding.\n\nIf you have thoughts of ending your life because of gambling or debt, please stop here and use Get help now. Debts can be sorted out. This is a moment to be with a person.",
      "exercise": {
        "name": "What did it promise you?",
        "purpose": "See what you were really looking for.",
        "instructions": [
          "Think of the last time you gambled.",
          "Write what you hoped to feel: excitement, escape, a way out of debt, company, or something else.",
          "Write what you felt an hour afterwards.",
          "Write one other way in which you could get a little of what you hoped for."
        ]
      }
    },
    {
      "number": 2,
      "title": "The thoughts that keep it going",
      "content": "Certain thoughts turn up again and again just before a bet. They feel like good sense at the time.\n\n- \"I am due a win.\" Each spin or draw is separate. The machine does not remember what you have lost.\n- \"I will win it back.\" This is called chasing, and it is how a bad evening becomes a disaster.\n- \"I have a system.\" Knowing a sport can feel like control. The odds are set so that over time the company wins.\n- \"I will stop when I am ahead.\" Most people who are ahead go on.\n- \"I deserve this.\" You may deserve a rest or a treat. This is an expensive way to get one.\n\nYou do not need to win an argument with these thoughts. You need to recognise them. When you hear one, say, \"That is the chasing thought\", as you might recognise a caller''s voice and choose not to pick up.\n\nNotice, too, what you leave out. Memory keeps the wins in bright colours, and puts the losses away in a drawer.",
      "exercise": {
        "name": "Catch the thought",
        "purpose": "Learn to recognise your own version.",
        "instructions": [
          "Write the thought that most often comes before you gamble.",
          "Give it a short name, such as ''the chaser''.",
          "Write what usually happens in the three hours after you believe it.",
          "Write one plain sentence to answer it with, such as ''The next bet does not know about the last one.''"
        ]
      }
    },
    {
      "number": 3,
      "title": "Your chain, link by link",
      "content": "Gambling seldom comes out of nowhere. There is a chain. Perhaps it is payday, then a quiet flat, then an argument, then the phone, then \"only ten pounds\".\n\nIt is hard to stop at the last link. It is much easier at the second or third. So it is worth knowing your chain well.\n\nLook for five things: when, where, with whom, what you felt, and how you paid. After a week or two you will probably see a pattern. For some people it is boredom at the end of the day. For others it is stress, or a good mood, or having money in the account at all.\n\nDaniel thought that he gambled \"for no reason\". When he wrote it down for ten days, it was always on the evenings when his children were with their mother. The gambling was not really about money. It was about nine empty hours.\n\nYou do not have to judge what you find. Write it like a scientist who is studying someone interesting.",
      "exercise": {
        "name": "Draw your chain",
        "purpose": "Find the earliest place to step off.",
        "instructions": [
          "Choose one recent time that you gambled.",
          "Write each step that led to it, starting several hours before.",
          "Circle the earliest step where you could have done something else.",
          "Write what you will do next time at that step."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When gambling has taken hold')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'e61ace7c-1d70-5339-a4c3-b62d453d083d');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '89f09ca5-3205-5a0f-9ef5-f2444ee4c537', (SELECT id FROM public.tracks WHERE name = 'When gambling has taken hold' LIMIT 1), 'Barriers that work', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Close the doors",
      "content": "Willpower is at its lowest exactly when an urge is at its strongest. Barriers work because you set them up on a good day to protect you on a bad one.\n\nThese are some of the strongest:\n- Self-exclusion. In many countries you can ask to be shut out of gambling sites, shops or casinos, often through one national scheme.\n- Bank blocks. Many banks can block gambling payments on your card. Some make you wait before you can switch the block off again.\n- Blocking software on every phone, tablet and computer.\n- Unsubscribe from every offer, and delete the apps and the accounts, not only the icons.\n\nDo as many as you can on the same day. One open door is enough to walk through. Ask someone to sit beside you while you do it.\n\nIt may feel like a punishment. Try to see it as a fence around something you value. People put fences on balconies because they want to enjoy the view, and not because they plan to fall.",
      "exercise": {
        "name": "Close three doors",
        "purpose": "Put real distance between you and the next bet.",
        "instructions": [
          "List every way you can gamble at the moment.",
          "Choose the three that you use most.",
          "Close each one today: self-exclude, block or delete.",
          "Tell one person which doors you have closed."
        ]
      }
    },
    {
      "number": 2,
      "title": "Make money harder to reach",
      "content": "For now, having money that is easy to reach may be a trigger. This does not mean that you cannot be trusted for ever. It means that you are giving yourself a chance.\n\nSome things that people do:\n- Ask for wages to be paid into an account that needs two people, or that somebody you trust can see.\n- Have the bills go out on the day you are paid.\n- Carry a small amount in cash and leave the cards at home.\n- Lower the overdraft and the daily limit.\n- Take saved cards off your phone and browser.\n\nChoose the person carefully. It should be someone who will not use it against you. Agree what they will do and what they will not do. \"Please look at the account with me on Sundays. Please do not check it every day.\"\n\nIf a partner controls all your money and uses it to frighten or trap you, that is a different matter. Speak to a domestic abuse service.",
      "exercise": {
        "name": "A safer money plan",
        "purpose": "Lower the risk on your most difficult day.",
        "instructions": [
          "Write the day of the month when you are most at risk.",
          "Choose two changes from the list that you could make before that day.",
          "Write whom you could ask for help, and what exactly you would ask them to do.",
          "Agree on a date to look at how it is going."
        ]
      }
    },
    {
      "number": 3,
      "title": "Riding out an urge",
      "content": "An urge feels as if it will grow until you give in. Usually it does not. It rises, reaches a peak and falls, like a wave, and often within half an hour.\n\nYour task is not to make it go away. It is to still be standing when it has passed.\n\nTry this:\n- Move. Leave the room, and leave the phone behind if you can.\n- Wait for ten minutes. Then decide if you can wait for another ten.\n- Tell someone: \"I have an urge. You do not need to do anything. Talk to me about your day.\"\n- Do something that uses your hands or your whole body.\n- Read a note from yourself, written on a clear day, about how it really feels afterwards.\n\nEach time you ride one out, you teach your brain that an urge is only a feeling and not an order. The first ones are the hardest. If you do give in, the wave will still come again, and so will your next chance to ride it.",
      "exercise": {
        "name": "Your ten-minute card",
        "purpose": "Have it ready before you need it.",
        "instructions": [
          "Write three things you can do in the first ten minutes.",
          "Write the name of one person you can contact.",
          "Write one sentence from the you who woke up the morning after.",
          "Keep the card where your phone usually is."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When gambling has taken hold')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '89f09ca5-3205-5a0f-9ef5-f2444ee4c537');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '38abeb58-4ec6-56ac-a402-7d69928aae7f', (SELECT id FROM public.tracks WHERE name = 'When gambling has taken hold' LIMIT 1), 'Money, truth and trust', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Looking at the damage",
      "content": "Many people know roughly how much they have lost, and are careful not to know exactly. The exact number is frightening. It is also the beginning of the way out.\n\nChoose a time of day when you are fairly steady, and do not do it alone if you can help it. Write down what you owe, to whom, and what happens if you do not pay. Rent, heating, food, and debts that can end in court or losing your home come first. Debts to friends feel the most urgent, and they are often not the most dangerous.\n\nThen speak to a free, independent debt adviser. They have seen numbers like yours before. They can often deal with the companies, stop charges and work out something you can really pay.\n\nThree warnings. Do not borrow to pay back gambling debts. Do not use a company that promises to make it all disappear for a fee. And do not try to win it back. That is the chaser, wearing a suit.",
      "exercise": {
        "name": "The honest page",
        "purpose": "Turn dread into a list.",
        "instructions": [
          "Write each debt, how much it is, and who it is owed to.",
          "Mark the ones that affect your home, heating, food or legal position.",
          "Find the number of a free debt advice service in your country.",
          "Write the day and time when you will call."
        ]
      }
    },
    {
      "number": 2,
      "title": "Telling someone",
      "content": "Secrecy is one of the things that keep gambling going. Telling someone is often the most frightening step, and the one that people are most glad about later.\n\nChoose who, when and where. Not in the middle of a row, and not when one of you is leaving for work. Say the whole amount. If you tell half, you will be found out about the other half, and it will hurt twice.\n\nYou might say: \"I have something difficult to tell you. I have been gambling. I have lost about this much. I have closed my accounts, and I have an appointment on Friday. I do not expect you to be all right with it.\"\n\nThen listen. They may be angry, silent or practical. They may ask the same question many times. Their anger is not proof that you should have kept quiet.\n\nYou can ask for time together, but you cannot ask for forgiveness by Thursday. If you are afraid that somebody will hurt you, tell a professional or a helpline first.",
      "exercise": {
        "name": "Prepare what to say",
        "purpose": "Make the hardest conversation a little easier.",
        "instructions": [
          "Write who you want to tell, and when would be a good moment.",
          "Write your first two sentences.",
          "Write the full amount, so that it is already in front of you.",
          "Write what you have already done, and what you will do next."
        ]
      }
    },
    {
      "number": 3,
      "title": "Mending trust slowly",
      "content": "Trust comes back by watching and not by listening. After months of promises, words are worth very little for a while. What you do on an ordinary Wednesday is worth a lot.\n\nIt helps to be a little boring. Be where you said you would be. Show the account before they ask. Say, \"I had an urge today, and this is what I did,\" before it becomes a secret.\n\nThe other person may swing between hope and suspicion. That is normal. They have been frightened. Ask them, \"What would help you to feel safer this month?\" and do it if it is fair.\n\nThey need support of their own, too. There are groups for the families of people who gamble.\n\nAnd there is trust in yourself. Each time you keep a small promise, such as going to a meeting or saying no to an offer, you have a bit more evidence. It adds up like savings, slowly, and it feels like yours.",
      "exercise": {
        "name": "One promise you can keep",
        "purpose": "Rebuild trust in small pieces.",
        "instructions": [
          "Choose one small promise that you can surely keep this week.",
          "Write when and how you will do it.",
          "Tell the person that it affects.",
          "At the end of the week, write whether you kept it, without excuses or insults."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When gambling has taken hold')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '38abeb58-4ec6-56ac-a402-7d69928aae7f');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '34387782-bc8b-540d-b4a6-1b7b8abfd796', (SELECT id FROM public.tracks WHERE name = 'When gambling has taken hold' LIMIT 1), 'Staying free', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Filling the gap",
      "content": "When gambling goes, it leaves a hole. There are the hours, the excitement, the escape and perhaps the people. If nothing goes into the hole, gambling will offer to come back.\n\nLook at what it gave you, and find several small answers instead of one big one. For excitement: sport, music, learning something hard. For escape: walking, films, a long bath, a book. For company: a class, a group, a friend at the time you used to log on. For hope: a plan that you can see growing, even if it is a jar of coins.\n\nAt first nothing will be as strong. Gambling turns the volume up very high, and ordinary life sounds quiet for a while. This changes. Many people notice after some weeks or months that food, jokes and mornings have come back.\n\nPut something in the diary for your most dangerous hour before you do anything else. An empty evening is not a neutral thing just now.",
      "exercise": {
        "name": "Fill the dangerous hour",
        "purpose": "Give your hardest time a different shape.",
        "instructions": [
          "Write the day and hour when you most want to gamble.",
          "Write what gambling gave you at that hour.",
          "Choose something else for the next two weeks, and write the details: what, where, with whom.",
          "Prepare one thing for it now."
        ]
      }
    },
    {
      "number": 2,
      "title": "If you slip",
      "content": "A slip is one bet, or one evening. It does not cancel the weeks before. What you tell yourself in the next hour matters more than the bet.\n\n\"I have ruined it, so I may as well go on\" turns a slip into a fall. \"I slipped at the third link. Which door was open?\" turns it into information.\n\nDo these things, in this order. Stop. Move away from the screen or the place. Tell someone the same day. Close the door that was open. Eat and sleep. Look at the chain tomorrow and not tonight.\n\nIn one large survey of people in the United States who had overcome a serious alcohol or drug problem, the middle number of serious attempts was two. Gambling was not part of that survey, but the message is useful: needing more than one try is normal, and it does not mean that you never will.\n\nDo not chase what you lost in the slip. It has gone. The next bet does not know about it.",
      "exercise": {
        "name": "My slip plan",
        "purpose": "Decide now, while you are calm.",
        "instructions": [
          "Write whom you will tell on the same day.",
          "Write the first three things you will do.",
          "Write one sentence that you would like to hear from yourself.",
          "Put this somewhere you can find it at night."
        ]
      }
    },
    {
      "number": 3,
      "title": "Help that is stronger than willpower",
      "content": "You have done a lot in this course. Some people manage with barriers, honesty and support from people they know. Many need more, and there is good help.\n\nCognitive behavioural therapy for gambling helps you to work on the thoughts, the urges and the problems underneath. A Cochrane review of research trials found benefits soon after treatment, especially for money lost. It could not say for how long they last, because few studies had followed people for long enough. This is a reason to keep up some support afterwards.\n\nMeetings with other people who gamble, in person or online, give you something that experts cannot. They have sat where you are sitting.\n\nAlso speak to a doctor if you are low, anxious, drinking more or not sleeping. And tell them if the gambling began or grew after you started a medicine for Parkinson''s disease or restless legs, or some mental health conditions. A few medicines can have this effect. Do not stop them by yourself.\n\nIf you feel that you cannot go on, use Get help now. You matter more than any amount.",
      "exercise": {
        "name": "My plan from here",
        "purpose": "Keep everything in one place.",
        "instructions": [
          "Write the three barriers that you will keep for at least a year.",
          "Write one kind of support that you will use, and the date of your first contact.",
          "Write your earliest warning sign.",
          "Write what you want to have in your life a year from now."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'When gambling has taken hold')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '34387782-bc8b-540d-b4a6-1b7b8abfd796');

-- Recovering from self-harm
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'e1015599-2e7b-5df0-80c1-c36ca33c7877', 'Recovering from self-harm', 'Understand what self-harm has been doing for you, get through strong moments more safely, find other ways to cope and to ask for help, and look after yourself with less shame.', 'book-open', 'By the end of this course you will understand your own pattern, have a plan for difficult moments, know who you can turn to, and have a kinder way to respond to setbacks.', ARRAY['self-harm', 'safety', 'emotions', 'coping']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Recovering from self-harm');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'cc87c277-b32f-5f3a-82ad-1d592c4e40f1', (SELECT id FROM public.tracks WHERE name = 'Recovering from self-harm' LIMIT 1), 'Understanding without judging', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Before you begin",
      "content": "If you have hurt yourself and need medical care, if you have taken something, or if you feel that you might end your life, please stop here. Call emergency services, go to an emergency department, or use Get help now to speak to a person. You do not have to be sure that it is serious enough.\n\nThis course is for the times in between. It works best beside real people: a doctor, a therapist, or somebody you trust. It cannot replace them. If you do not have anyone yet, later lessons can help you to find a first person.\n\nYou will not be asked to describe what you do or to look at scars. You will not be told that you are attention-seeking, or that you have to stop today. You will be asked to be curious about what is going on, and to try some other things.\n\nGo slowly. One lesson in a few days is enough. If a lesson makes you feel worse, stop, do something ordinary, and be near someone. You can come back to it, or you can take it to your therapist.",
      "exercise": {
        "name": "My safe start",
        "purpose": "Have support ready before you go further.",
        "instructions": [
          "Write the name of one person or service that you could contact if this brings up strong feelings.",
          "Write where you will be when you read, and choose somewhere that is not completely alone if you can.",
          "Choose one ordinary thing to do after each lesson, such as making toast or stepping outside.",
          "If you do not feel safe today, close this and use Get help now."
        ]
      }
    },
    {
      "number": 2,
      "title": "What it has been doing for you",
      "content": "People hurt themselves for reasons. It may be to let out a feeling that is too big, to feel something when they are numb, to punish themselves, to have control over one thing, or to show a pain that has no words.\n\nOften it brings relief for a short time. That is why it is so hard to give up, and why \"just stop\" does not help. The relief is real. So are the costs: injury, shame, hiding, and a feeling that you need it more and more.\n\nWhen you know what it is for, you can look for something else that does the same job. Someone who feels numb needs something different from someone who is full of rage.\n\nHurting yourself is not the same as wanting to die, and many people say that it is how they cope with staying alive. But people who self-harm do have a higher risk of suicide, and feelings can change quickly. So please take both seriously, and tell a professional about it even if you feel certain.",
      "exercise": {
        "name": "What is the job?",
        "purpose": "Understand the need underneath.",
        "instructions": [
          "Think of a recent difficult moment. You do not need to describe what you did.",
          "Finish this sentence: ''I needed to...''",
          "Mark which is closest: let something out, feel something, punish myself, have control, show my pain, or something else.",
          "Write what you would want a kind person to understand about it."
        ]
      }
    },
    {
      "number": 3,
      "title": "The wave and its first signs",
      "content": "The wish to hurt yourself often comes in a wave. Something happens, a feeling rises, your thoughts become narrow, and it seems that there is only one way out. Then, with or without it, the wave falls.\n\nWhen the wave is at its top, thinking is hard. So you need to learn the first signs, when you still have choices.\n\nThey may be in your body, such as tight hands, heat, or a buzzing feeling. They may be thoughts: \"I am disgusting\", \"Nobody cares\", \"I cannot stand this\". They may be things you do, such as going quiet, going to your room, or looking for something.\n\nOutside events matter as well. Arguments, feeling rejected, bad news about yourself, being alone at night, alcohol, and certain things online can all bring a wave closer.\n\nNoor noticed that hers always began with going very quiet and tidying her desk. Now when she sees herself lining up pens, she goes downstairs. She does not always say why. She only goes to where people are.",
      "exercise": {
        "name": "My first signs",
        "purpose": "Notice the wave while it is still small.",
        "instructions": [
          "Write one sign in your body, one thought and one thing that you do early on.",
          "Write two situations that often bring it closer.",
          "Write what you could do in the first five minutes after noticing.",
          "Think about who could learn your signs with you."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Recovering from self-harm')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'cc87c277-b32f-5f3a-82ad-1d592c4e40f1');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'b974282e-c440-57dd-a6d5-0277eb34d394', (SELECT id FROM public.tracks WHERE name = 'Recovering from self-harm' LIMIT 1), 'Getting through the moment', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Make a safety plan",
      "content": "A safety plan is a short list that you make on a calmer day, to use when you cannot think. It is best to make it with a professional or somebody you trust.\n\nIt has these parts, in this order:\n- My early signs.\n- Things I can do by myself.\n- Places and people that take my mind off it.\n- People I can ask for help, and what I will say.\n- Professionals and crisis lines, with their numbers.\n- How I will make the place around me safer.\n\nThe last one is important. Putting things that you might use out of reach, or asking someone to look after them, gives the wave time to fall. It is one of the most useful things that you can do, and it is easiest when you feel all right.\n\nThere is a Safety plan exercise in the Toolkit where you can write yours and keep it. Put a copy somewhere that you can reach at night. Show it to one person, so that you are not the only one who knows.",
      "exercise": {
        "name": "Begin your plan",
        "purpose": "Decide now, so that you do not need to later.",
        "instructions": [
          "Open the Safety plan in the Toolkit, or take a sheet of paper.",
          "Fill in your early signs and two people or services.",
          "Write what you will do to make your space safer, and who could help you with it today.",
          "Show your plan to one person, or bring it to your next appointment."
        ]
      }
    },
    {
      "number": 2,
      "title": "Delay, move, connect",
      "content": "You do not have to promise that you will never do it again. In the middle of a wave, the aim is smaller: not in the next ten minutes.\n\nDelay. Look at the clock. \"I can decide again at ten past.\" Then see if you can manage another ten.\n\nMove. Go to a different room, best of all one with people in it. Go outside if it is safe. A wave often belongs to a place.\n\nConnect. Send a message or call someone. You do not have to explain. \"I am having a hard night. Can you talk to me about anything?\" A crisis line is there for this too.\n\nAvoid alcohol and drugs, because they make it harder to wait.\n\nDo not go online to look at pictures or stories of self-harm, even if it feels as if those are the only people who understand. For many people it makes the wave higher.\n\nIf you still feel that you will seriously hurt yourself, or you no longer want to live, go to an emergency department or call emergency services. That is not a failure of the plan. It is the plan.",
      "exercise": {
        "name": "My next ten minutes",
        "purpose": "Know your first move.",
        "instructions": [
          "Write the room or place you will go to.",
          "Write the exact message you will send, and to whom.",
          "Save the number of a crisis line in your phone now.",
          "Practise once when you are calm: go to the place, and open the message."
        ]
      }
    },
    {
      "number": 3,
      "title": "Match what you do to what you need",
      "content": "Different needs want different answers. Look back to the job that you wrote down in the first module.\n\nIf you need to let something out: walk fast, tear up cardboard, shout into a pillow, dance to loud music, scribble until the page is black.\n\nIf you feel numb: hold something with a strong texture, smell coffee or soap, eat something sour, stand outside in the wind, tell someone where you are.\n\nIf you want to punish yourself: this is the time for care and not for truth. Wash your face in warm water. Put on something soft. Read a message from someone who likes you.\n\nIf you need control: put one shelf in order, choose tomorrow''s clothes, make a list of three things.\n\nIf you need someone to see it: write it or draw it, and show it to a person who is safe.\n\nSome people suggest replacing self-harm with other things that hurt. We do not advise it. It keeps pain as the answer.\n\nNothing on this list will feel as strong or as fast. Try each thing more than once before you decide.",
      "exercise": {
        "name": "Build your own list",
        "purpose": "Have the right thing ready for the right moment.",
        "instructions": [
          "Choose the need that fits you most often.",
          "Pick three things from the lesson, or your own ideas, that match it.",
          "Put what you need for them in a box or a bag.",
          "After you have tried one, write from 0 to 10 how much it helped."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Recovering from self-harm')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'b974282e-c440-57dd-a6d5-0277eb34d394');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '90ec6811-4250-5afc-94f3-2d2777a44ae1', (SELECT id FROM public.tracks WHERE name = 'Recovering from self-harm' LIMIT 1), 'Letting people in', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Telling someone for the first time",
      "content": "It takes courage to tell someone, and it changes a lot. You no longer have to spend energy on hiding.\n\nChoose someone who is usually calm and kind. It may be a parent, a friend, a teacher, a partner, a doctor. If you are under 18, please choose an adult.\n\nYou decide how much to say. You could say, \"Sometimes when things get too much, I hurt myself. I want to get help, and I do not know how to start.\" You could write it, or send a message while you are in the same house.\n\nPeople do not always react well at first. They may cry, panic or ask to see. It often comes from fear and not from disgust. You can say, \"I do not need you to fix it. I need you to come to the doctor with me.\"\n\nIf the first person does not respond well, it says something about them, and nothing about whether you deserve help. Please try another person. A professional or a helpline will not be shocked.",
      "exercise": {
        "name": "What I want to say",
        "purpose": "Find your first words.",
        "instructions": [
          "Write the name of the person that you trust most with this.",
          "Write two sentences that you could say or send.",
          "Write what you would like them to do, and what you would like them not to do.",
          "Choose a day. If you cannot face it yet, contact a helpline first and practise with them."
        ]
      }
    },
    {
      "number": 2,
      "title": "Getting professional help",
      "content": "You deserve proper help, and there are treatments made for this. In talking therapies based on CBT, people work on the situations, thoughts and feelings that lead to self-harm. In dialectical behaviour therapy, or DBT, people learn skills for strong emotions, for getting through a crisis and for relationships.\n\nA large Cochrane review brought together 76 trials with adults. It found that CBT-based therapy may mean that fewer people harm themselves again in the longer term, and that DBT and some other approaches may help too. The authors said that the evidence is still uncertain. So if one kind of therapy does not suit you, it makes sense to try another.\n\nAt an appointment you should be treated with respect, asked about your life and not only about your injury, and helped to make a plan. If this does not happen, you can ask to see someone else. Take a person with you if you can.\n\nYou can hand over a note: \"I have been hurting myself. It has been going on since ... The hardest times are ... I need help with ...\"",
      "exercise": {
        "name": "My appointment note",
        "purpose": "Say it once, on paper.",
        "instructions": [
          "Write how long it has been going on, and how often.",
          "Write what makes it more likely and what helps, even a little.",
          "Write whether you ever have thoughts of ending your life. This is important to share.",
          "Write what you would like from the appointment."
        ]
      }
    },
    {
      "number": 3,
      "title": "When people find out, and scars",
      "content": "You may have marks. They may fade, or stay. They are a part of your story, and you decide who hears it.\n\nPrepare a short answer for strangers and colleagues: \"It is from a hard time. I am all right, and I would rather not talk about it.\" You do not owe anybody more. You can cover them, or not. Both are fine, and you can choose differently on different days.\n\nWith people who are close, you can tell a little more when you are ready. With children, keep it simple and safe: \"I was hurt a long time ago. Doctors helped me. I am looked after.\"\n\nLook after your skin and any injury properly. Taking care of a wound is a way of saying that your body matters. If something is not healing, is hot or swollen, or you have lost feeling, see a doctor or a nurse. You will not be the first person that they have helped.\n\nIf someone uses it against you, or tells others without asking, that is a breach of trust. You are allowed to say so and to step back.",
      "exercise": {
        "name": "My short answer",
        "purpose": "Be ready for the question.",
        "instructions": [
          "Write one sentence for people that you hardly know.",
          "Write a slightly longer one for someone you trust.",
          "Say the first one out loud twice.",
          "Write what you will do for yourself after a difficult question."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Recovering from self-harm')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '90ec6811-4250-5afc-94f3-2d2777a44ae1');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'bad05570-61fc-5363-ae47-40d0cd959167', (SELECT id FROM public.tracks WHERE name = 'Recovering from self-harm' LIMIT 1), 'A life with more room in it', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Working on what is underneath",
      "content": "The self-harm is the smoke. It helps to look for the fire.\n\nFor some people it is depression or anxiety. For others it is trauma, bullying, being controlled, pressure to be perfect, being rejected for who they are, or a mind that feels everything at full volume. For many it is several things.\n\nYou do not have to solve it alone or all at once. Ask, \"What would need to change, so that I need this less?\" The answer might be medical, such as treatment for depression. It might be practical, such as a different school, a safer home or fewer hours at work. It might be about people.\n\nIf someone is hurting you, now or in the past, please tell a person who can protect you. It is not your fault.\n\nSmall foundations matter too. Tired and hungry people have higher waves. Sleep, food, daylight and some company do not cure anything. They lower the water.",
      "exercise": {
        "name": "What is underneath?",
        "purpose": "Choose one thing to get help with.",
        "instructions": [
          "Write three things in your life that make the waves higher.",
          "Mark the one that causes the most pain.",
          "Write who could help with that one.",
          "Write one question to ask them."
        ]
      }
    },
    {
      "number": 2,
      "title": "If it happens again",
      "content": "Recovery rarely goes in a straight line. If you hurt yourself after some time without it, you have not lost those days. They happened, and so did everything that you learned in them.\n\nFirst, look after your body. Get medical care if you need it.\n\nThen try to be as kind as you would be to a friend. Shame says, \"You see? You will never change.\" Shame often starts the next wave.\n\nA day or two later, when you are steadier, look at it with curiosity, and with someone if you can. What was different this time? Which sign did you miss? Was the plan too hard to reach? What helped it to stop?\n\nThen change one thing in your plan.\n\nSome people like to count days. If it helps you, do. If going back to zero crushes you, count something else: the number of waves that you got through, the people who know, the times when you asked.\n\nIf it is becoming more frequent or more serious, tell a professional soon.",
      "exercise": {
        "name": "A kind review",
        "purpose": "Learn from it without punishing yourself.",
        "instructions": [
          "Write one kind sentence to yourself, as if to a friend.",
          "Write what was happening in the hours before.",
          "Write one thing that helped, even if it came late.",
          "Write one change to your safety plan, and tell somebody about it."
        ]
      }
    },
    {
      "number": 3,
      "title": "Reasons, and a letter",
      "content": "You have come to the last lesson. It may have taken weeks. Perhaps you have hurt yourself during it. You are still here, and that is not a small thing.\n\nOn hard days, your mind will hide the reasons for going on. So collect them now. They do not need to be impressive. A cat. The next season of something. Your little brother. The smell of rain. Being curious about who you will be at thirty. Wanting to prove somebody wrong is allowed.\n\nWrite to the you who will need it. Write in the tone that you would like to hear at two in the morning.\n\nKeep your plan where it is. Look at it every month or so and bring it up to date. Keep going to appointments for some time after you feel better, because that is when people often stop too soon.\n\nAnd if a day comes when none of the reasons work, that is not the truth about your life. That is the top of a wave. Use Get help now, and let a person wait with you until it falls.",
      "exercise": {
        "name": "A letter for a hard night",
        "purpose": "Leave yourself some light.",
        "instructions": [
          "Write five reasons, large or silly.",
          "Write a short letter that starts, ''I know that tonight is hard. Here is what I want you to remember.''",
          "Add the name and number of one person or service.",
          "Keep it with your safety plan."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Recovering from self-harm')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'bad05570-61fc-5363-ae47-40d0cd959167');

-- Jealousy and insecurity in love
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'eac8df54-ad95-56e9-b668-f1120204a87d', 'Jealousy and insecurity in love', 'Understand where jealousy comes from, tell a fear from a fact, stop checking, ask for reassurance in a way that brings you closer, and feel steadier in yourself.', 'book-open', 'By the end of this course you will know your own triggers, have a plan for the moment jealousy hits, and be able to talk about it without accusing or controlling.', ARRAY['jealousy', 'relationships', 'trust', 'self-esteem']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Jealousy and insecurity in love');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'b63b087d-9ef8-557b-afe2-acdf3f1fa4f4', (SELECT id FROM public.tracks WHERE name = 'Jealousy and insecurity in love' LIMIT 1), 'What jealousy is telling you', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A smoke alarm, not a verdict",
      "content": "Jealousy is what you feel when something that matters to you seems to be under threat. It is a mixture: fear, anger, shame, sadness. Nearly everyone feels it at some time.\n\nIt is like a smoke alarm. Sometimes there is a fire. Often somebody has made toast. The alarm is just as loud in both cases, so the noise alone cannot tell you which it is.\n\nTwo beliefs cause a lot of trouble. The first is that jealousy proves love. It proves only that you are afraid of losing something. The second is that you are a bad person for feeling it. You are responsible for what you do with jealousy, and not for the fact that it turned up.\n\nIn this course you will not learn to feel nothing. You will learn to hear the alarm, look for smoke, and decide what to do while your hands are steady.\n\nOne thing first. If your partner uses jealousy as a reason to check your phone, choose your friends or frighten you, that is control, and it is not love. The programme \"When home doesn''t feel safe\" and Get help now are there for you.",
      "exercise": {
        "name": "When does the alarm ring?",
        "purpose": "Get to know your triggers.",
        "instructions": [
          "Write three situations from the last few months when you felt jealous.",
          "For each one, write what you were afraid would happen.",
          "Circle the fear that comes up most often.",
          "Write one situation where you expected to be jealous and were not."
        ]
      }
    },
    {
      "number": 2,
      "title": "The story underneath",
      "content": "Jealousy often borrows from the past. Perhaps someone cheated on you. Perhaps love in your family came and went without warning. Perhaps you were the one who was compared with a brother or sister and lost.\n\nThen a small thing happens today. A message is answered late. Your mind fills the gap with the old story: \"I am being replaced.\"\n\nStudies have linked jealousy with a worry called attachment anxiety: a strong fear of being left, and a need for signs that you are still loved. In particular, it goes with suspicious thoughts and with checking. This is a pattern and not a life sentence. People can become more secure, in good relationships and in therapy.\n\nKnowing where it comes from does not make your partner responsible for the past. It does not make your feelings silly either. It lets you say, \"Part of this is about now, and part of it is much older.\"\n\nTomas felt sick whenever his girlfriend laughed at her phone. His father used to laugh at his phone, in the months before he left.",
      "exercise": {
        "name": "Then and now",
        "purpose": "Separate the old fear from the present day.",
        "instructions": [
          "Write about a recent moment of jealousy in two or three sentences.",
          "Ask yourself, ''When did I first feel like this?''",
          "Write what is the same about then and now.",
          "Write what is different, including what you can do now that you could not do then."
        ]
      }
    },
    {
      "number": 3,
      "title": "Fact, guess or fear?",
      "content": "When jealousy is loud, a guess puts on the clothes of a fact. \"He was online at midnight\" is a fact. \"He was talking to her\" is a guess. \"He is going to leave me\" is a fear.\n\nIt helps to sort them. Facts are things that a camera would have recorded. Guesses are what you have added. Fears are what you dread it might mean.\n\nThen ask some fair questions. What else could explain it? What do I know about this person over months, and not only tonight? Would I think the same if I had slept well?\n\nBe honest in both directions. Some people explain away everything, because they are afraid of the answer. If there are repeated lies, or a story that keeps changing, that is a fact as well. You are allowed to take it seriously and to ask.\n\nThe aim is not to prove that everything is all right. The aim is to respond to what is really there.",
      "exercise": {
        "name": "Three columns",
        "purpose": "See clearly before you speak.",
        "instructions": [
          "Choose something that is worrying you now, or did recently.",
          "Make three columns: fact, guess and fear.",
          "Put every thought in one column.",
          "Write two other explanations for the facts, and one question that you could calmly ask."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Jealousy and insecurity in love')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'b63b087d-9ef8-557b-afe2-acdf3f1fa4f4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'd58805d3-bd3f-514f-b4b2-2b0f32639cc8', (SELECT id FROM public.tracks WHERE name = 'Jealousy and insecurity in love' LIMIT 1), 'In the moment', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Before you send that message",
      "content": "Jealousy wants action, and it wants it now. Send the message. Look at the photo again. Ask once more. Most of what people regret happens in the first half hour.\n\nSo give yourself a gap. Put the phone in another room. Say to yourself, \"This is jealousy. I do not have to act on it yet.\"\n\nLet your body come down. Walk quickly round the block, wash up, take a shower, stretch. Leave alcohol alone, because it is very good at writing messages.\n\nIf you must write, write it in your notes and not in the chat. Read it when you have calmed down, or in the morning. Keep what is true, and throw away what is only there to hurt.\n\nYou are not swallowing your feelings. You are choosing the moment. \"I need to talk to you about something. Can we do it tomorrow after dinner?\" is far more likely to get you what you want than eleven messages at one in the morning.",
      "exercise": {
        "name": "My half-hour plan",
        "purpose": "Protect yourself from the first half hour.",
        "instructions": [
          "Write where the phone will go.",
          "Write two things you can do with your body.",
          "Write one sentence you will say to yourself.",
          "Decide when you will come back to it, and how you will know that you are calm enough."
        ]
      }
    },
    {
      "number": 2,
      "title": "The trap of checking",
      "content": "Looking at when they were last online. Reading old messages. Studying the photos of an ex. Checking feels like looking for the truth, and it promises that you will be able to relax afterwards.\n\nIt works for a minute. Then your mind says, \"But you did not look there.\" Each check teaches your brain that there was danger, and that only checking kept you safe. So the wish to check grows.\n\nIt also costs your partner''s trust, and it costs you your own respect.\n\nYou can stop slowly. Make the time longer between the wish and the check. Take away the easiest ways: log out, mute, unfollow. Choose one kind of checking to stop this week. When the wish comes, say, \"I would like to know, and I can live with not knowing tonight.\"\n\nGoing through someone''s phone, following them or tracking where they are without a clear and free agreement is not harmless. It is an invasion of their privacy, and it can be against the law. If you are doing these things and cannot stop, please talk to a therapist now.",
      "exercise": {
        "name": "One check less",
        "purpose": "Weaken the habit in small steps.",
        "instructions": [
          "Write every way in which you check.",
          "Write how you feel just before, just after, and an hour later.",
          "Choose one that you will stop this week, and make it harder to do.",
          "Write what you will do when the wish comes."
        ]
      }
    },
    {
      "number": 3,
      "title": "Sitting with not knowing",
      "content": "No one can prove that they will always love you. No amount of checking, asking or promising can remove all doubt. This is hard to hear, and it can set you free as well, because you can stop trying.\n\nEvery close relationship has a small open window called \"I cannot be certain\". Jealousy keeps trying to nail it shut. Trust means living in the house with the window open.\n\nYou can practise with small doses. Let a message go unanswered for an evening without asking why. Let your partner tell you about a colleague, and do not ask for more. Notice the discomfort. Give it a number. Notice that it falls, even though nothing has been proved.\n\nIt also helps to know that you would survive the worst. People do. \"If this ended, it would hurt very much. I would call my sister. I would get through the winter.\" This thought is not gloomy. It takes the knife out of the fear''s hand.",
      "exercise": {
        "name": "A small dose of not knowing",
        "purpose": "Build your tolerance for doubt.",
        "instructions": [
          "Choose one small thing that you would usually ask about or check, and that is safe to leave.",
          "Leave it for a day.",
          "Write from 0 to 10 how uncomfortable you are, now and again in the evening.",
          "Write whom you would lean on if the worst really happened."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Jealousy and insecurity in love')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'd58805d3-bd3f-514f-b4b2-2b0f32639cc8');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '41660f34-cb7c-51e5-9039-763596ca0fad', (SELECT id FROM public.tracks WHERE name = 'Jealousy and insecurity in love' LIMIT 1), 'Talking about it', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Say the fear and not the charge",
      "content": "\"Who is she?\" is a charge. Your partner becomes the accused, and accused people defend themselves. \"I felt left out tonight, and I got scared\" is a fear. It is much harder to say. It is also much easier to answer with kindness.\n\nA way to begin:\n- What happened, in one plain sentence.\n- What you felt.\n- What you would like.\n\n\"When you went out to take that call, I got frightened. I know that some of it is my own stuff. It would help me if you told me who it was.\"\n\nChoose a calm time and be brief. Do not bring out a list from the last three years.\n\nThen listen to the answer. Listen to all of it, even if you had already decided what it would be.\n\nIf you are the one whose partner is jealous, you can be kind about the feeling and firm about the behaviour. \"I can see that you are scared, and I am here. I am not going to give you my password.\"",
      "exercise": {
        "name": "Turn a charge into a fear",
        "purpose": "Find words that bring you closer.",
        "instructions": [
          "Write something you said, or wanted to say, when you were jealous.",
          "Underline the fear that is hiding inside it.",
          "Write it again: what happened, what I felt, what I would like.",
          "Choose a calm time to say it."
        ]
      }
    },
    {
      "number": 2,
      "title": "Reassurance that lasts",
      "content": "It is fine to need reassurance. Everyone does. \"Do you still love me?\" now and then is part of love.\n\nIt becomes a problem when the answer does not stay in. You ask, you feel better, and an hour later you need to ask again. Your partner gets tired and sighs. You hear the sigh and become more afraid. Now you are both in the trap.\n\nAgree on it together when things are good. Ask for things that go deeper than words. A message when plans change. Ten minutes together without phones. A hug before a night out. These things are easier to give freely, and they last longer.\n\nThen agree what you will do for yourself. \"If I have asked once and you have answered, I will not ask again that evening. I will write it down.\"\n\nTry to take in the reassurance when it comes. Stop, and let it land. People who are afraid of losing love are often so busy looking for the next danger that they do not notice when somebody is making them tea.",
      "exercise": {
        "name": "Our small agreement",
        "purpose": "Ask for what really helps.",
        "instructions": [
          "Write what kind of reassurance helps you most.",
          "Write how often you ask at the moment.",
          "Think of one small thing that your partner could do gladly, and ask for it.",
          "Write what you will do the next time you want to ask twice."
        ]
      }
    },
    {
      "number": 3,
      "title": "Fair agreements, and red lines",
      "content": "Couples need to talk about what is all right and what is not, because people really do have different ideas. Is it fine to message an ex? To go to dinner alone with a friend? To like certain photos?\n\nA fair agreement works in both directions. Both of you can say no to it. It protects the relationship and leaves each of you with friends, privacy, money and freedom.\n\nA rule that only one person has to follow is not an agreement. Nor is anything that is agreed out of fear.\n\nThese are red lines: telling a partner whom they may see or what they may wear, demanding passwords, following, threatening, breaking things, hurting them, or threatening to hurt yourself if they go. If you do any of these, it is your job to stop and get help, and jealousy does not excuse it. If it is happening to you, it is not your fault, and you do not need to become better at reassuring.\n\nAnd sometimes jealousy is right. If your partner is lying to you, the problem is not that you are insecure.",
      "exercise": {
        "name": "What is fair to both of us?",
        "purpose": "Turn hidden rules into an honest talk.",
        "instructions": [
          "Write three things that you expect from a partner about other people.",
          "Ask of each one, ''Would I be willing to live by this too?''",
          "Cross out or change any that take away the other person''s freedom.",
          "Choose one to talk about. If you are afraid to talk about it, use Get help now to speak to someone safe."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Jealousy and insecurity in love')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '41660f34-cb7c-51e5-9039-763596ca0fad');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '1a362027-0ca4-55a3-accc-4f709c8aee67', (SELECT id FROM public.tracks WHERE name = 'Jealousy and insecurity in love' LIMIT 1), 'Steadier in yourself', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "You are not in a competition",
      "content": "Jealousy loves comparing. It puts you next to the ex, the colleague, the stranger in the photo, and always finds that you are the one who is missing something.\n\nBut love is not a job with one place for the best candidate. People do not usually choose a partner by adding up points. They choose the person whose jokes they know, who holds their hand in the hospital, who is the way they are.\n\nThere will always be somebody who is funnier, younger or better at parties. Your partner knows this too, and is still on your sofa.\n\nIt helps to look at less. Mute the accounts that make you feel small. Do not go looking for the ex.\n\nAnd collect different evidence. What do people come to you for? When has your partner chosen you in small ways this month? Fear does not write these things down, so you will have to.",
      "exercise": {
        "name": "The other list",
        "purpose": "Balance what fear notices.",
        "instructions": [
          "Write down whom you compare yourself with most.",
          "Mute or put away one thing that feeds the comparing.",
          "Write five things that people who love you value in you.",
          "Write three small times this month when somebody chose you."
        ]
      }
    },
    {
      "number": 2,
      "title": "A life that is wide enough",
      "content": "If one person is your partner, your best friend, your weekend and your reason to get up, then any threat to them is a threat to everything. No wonder the alarm is so loud.\n\nA wider life makes jealousy quieter. This is not to make your partner jealous in return, and it is not because you should need nobody. It is because a table with four legs does not fall when one of them wobbles.\n\nWhat did you do before this relationship? Whom have you not called since last year? What would you like to be a beginner at?\n\nStart with one thing each week that belongs to you. At first you may spend the evening thinking about what your partner is doing. That is all right. Go back next week.\n\nMany people find that they also become more interesting to their partner when they come home with something to tell. But do not do it for that. Do it because you were a whole person before, and you still are.",
      "exercise": {
        "name": "A leg for the table",
        "purpose": "Grow your own life a little.",
        "instructions": [
          "Write the main parts of your life: friends, family, work, interests, health, meaning.",
          "Mark the one that has shrunk most.",
          "Choose one thing to do for it this week, without your partner.",
          "Afterwards, write one sentence on how it felt."
        ]
      }
    },
    {
      "number": 3,
      "title": "When to get more help, and your plan",
      "content": "Look back. You have learned to hear the alarm without running, to sort facts from fears, to check less and to say the soft thing instead of the sharp one.\n\nIt will come back sometimes, often when you are tired, when life changes, or when you have been hurt in another part of your life. That does not mean that you have failed. Get your plan out again.\n\nPlease speak to a therapist or a doctor if jealousy takes up hours of your day, if you cannot stop checking, if you are certain that your partner is unfaithful although there is no sign of it, if you drink because of it, or if you have frightened or hurt someone, or are afraid that you might. If someone may be in danger now, call emergency services.\n\nCouples therapy can be a good place to work on trust when you both feel safe. If there is fear or control in the relationship, get individual help first.\n\nYou are allowed to want to be loved. You are also allowed to rest, and to believe it.",
      "exercise": {
        "name": "My steady plan",
        "purpose": "Keep what helps in one place.",
        "instructions": [
          "Write your earliest sign that jealousy is coming.",
          "Write three things that you will do in the first half hour.",
          "Write the sentence that you want to use to talk about it.",
          "Write whom you will contact if it becomes too much."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Jealousy and insecurity in love')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '1a362027-0ca4-55a3-accc-4f709c8aee67');

-- Parenting a teenager
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '68471705-dac6-5868-8fe8-ab96575e6018', 'Parenting a teenager', 'Stay close to your teenager while they grow away from you: talking, limits, phones, big feelings, risk, and looking after yourself on the way.', 'book-open', 'By the end of this course you will have calmer ways to talk, a few clear limits, a plan for hard moments, and know when your teenager needs more help.', ARRAY['parenting', 'teenagers', 'family', 'communication']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Parenting a teenager');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '95274baa-1459-536f-be6c-0f8f6878ebfa', (SELECT id FROM public.tracks WHERE name = 'Parenting a teenager' LIMIT 1), 'What is going on in there?', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "They are meant to change",
      "content": "Not long ago they wanted to hold your hand. Now they walk ten steps ahead. It can feel as if someone has taken your child and left you a stranger who eats a lot.\n\nMost of it is meant to happen. In these years a young person has to become someone separate. They try out opinions, friends and hairstyles. They need privacy. They pull away from the people that they are surest of, because it is safe to do so.\n\nThe brain is still being built, too. The parts that react to feelings, rewards and friends are very active, while the parts that plan ahead and put on the brakes go on developing into the twenties. This is why a clever fifteen-year-old can do something that makes no sense at all.\n\nIt does not mean that anything goes. It means that much of what hurts you is not about you.\n\nThey still need you. They need you in another way: less like a manager, and more like a harbour. Boats leave harbours. That is what boats are for. They also need to know that it is there.",
      "exercise": {
        "name": "What is changing?",
        "purpose": "See the growing behind the behaviour.",
        "instructions": [
          "Write three things that have changed in your teenager in the last year.",
          "Next to each one, write what they may be practising, such as deciding, belonging or being private.",
          "Write one thing about them that has not changed.",
          "Tell them one thing you like about the person they are becoming."
        ]
      }
    },
    {
      "number": 2,
      "title": "What helps to protect them",
      "content": "Parents get a lot of advice and a lot of blame. It helps to know what the research points to.\n\nA large review of 181 articles looked at young people aged 12 to 18, and at things parents do that go with depression and anxiety. Less warmth, more conflict between the parents, being over-involved, and being harsh or very critical were all linked with both.\n\nTwo things are worth remembering. These are links, and not proof of a cause. A teenager who is struggling can also make a home more tense. And many other things play a part, such as genes, school, friends, money and bad luck. If your child is unwell, it does not mean that you did it.\n\nBut it does show where your effort is well spent. Warmth, even when they are prickly. Arguments between adults kept away from them, and never carried by them. Interest without taking over. Limits without insults.\n\nYou do not need to do these perfectly. You can start with whichever feels most possible in your house.",
      "exercise": {
        "name": "Where will I put my energy?",
        "purpose": "Choose one thing and not ten.",
        "instructions": [
          "Read the four again: warmth, less conflict between adults, not taking over, limits without insults.",
          "Write which one is already going well.",
          "Write which one would make the most difference at home now.",
          "Choose one small thing to do about it this week."
        ]
      }
    },
    {
      "number": 3,
      "title": "Your own teenage years",
      "content": "When your child reaches the age at which something hard happened to you, it can wake up. You may react to them and to your own past at the same time.\n\nA mother who was never allowed out may say yes to everything, or be terrified. A father who was mocked at school may push his son to be tough. A parent who had to grow up at thirteen may have no patience with a boy who cannot find his shoes.\n\nIt is worth asking, \"Whose fear is this?\" and \"What did I need at that age, and does my child need the same?\"\n\nThey are growing up in a different time and perhaps in a different country. If your family has moved, they may be living in two worlds, and carrying messages between them. You can be proud of your culture and still be curious about theirs.\n\nIf old memories are strong, you deserve support for yourself. Looking after the teenager that you were often makes it easier to look after the one in the kitchen.",
      "exercise": {
        "name": "Me at that age",
        "purpose": "Tell your story apart from theirs.",
        "instructions": [
          "Write three words for how life was when you were your teenager''s age.",
          "Write what you most needed from an adult then.",
          "Write one way in which your child is different from you.",
          "Notice one time this week when you react more strongly than the moment needs, and ask whose fear it is."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Parenting a teenager')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '95274baa-1459-536f-be6c-0f8f6878ebfa');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '92bae72f-31ed-533d-a36c-6a3a6ba5cdff', (SELECT id FROM public.tracks WHERE name = 'Parenting a teenager' LIMIT 1), 'Keeping the door open', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Talking sideways",
      "content": "\"How was school?\" \"Fine.\" The conversation is over.\n\nTeenagers often talk best when nobody is looking at them. In the car. While you cook. Walking the dog. At eleven at night, when you want to go to bed. If you can, stay up.\n\nAsk less, and be around more. Show interest in what they like, even if you do not understand it. \"Show me how this game works\" is a better beginning than \"You are always on that thing.\"\n\nWhen they do start, do not jump. Do not fix, do not teach, and do not say, \"When I was your age\". Try, \"Hm. And then what?\" or \"That sounds rough.\" Ask, \"Do you want me to help, or do you want me to listen?\"\n\nIf they tell you something that frightens you, keep your face as calm as you can. You can fall apart later in the bathroom. What they learn in that moment is whether you are somebody that they can tell.",
      "exercise": {
        "name": "Ten minutes sideways",
        "purpose": "Make it easy for them to talk.",
        "instructions": [
          "Write when your teenager is most likely to talk.",
          "Plan ten minutes side by side this week, doing something they like or need.",
          "Ask no more than one question, and listen for longer than feels natural.",
          "Write one thing that you learned."
        ]
      }
    },
    {
      "number": 2,
      "title": "When it turns into a shouting match",
      "content": "They slam a door. You shout through it. Within a minute, you are fighting about something from last March.\n\nYou are the adult, so the first step has to be yours. That is unfair, and it is true. Two people who are both flooded cannot solve anything.\n\nSay it early: \"I am getting angry, and I do not want to shout at you. I am going to stop now, and we will talk after dinner.\" Then go, and do come back. If you do not come back, it is only a punishment.\n\nDo not chase them. Do not have the last word. It is not worth much.\n\nAfterwards, put it right. \"I should not have called you lazy. I am sorry. I am still worried about the homework, and I would like to work it out with you.\" This does not make you weak. You are showing them how people mend things, and they will need that all their lives.\n\nIf there is violence in the house, from anyone, it needs help from outside. You are not alone, and it is not a private shame.",
      "exercise": {
        "name": "My way back",
        "purpose": "Plan the pause and the repair.",
        "instructions": [
          "Write the first sign that you are about to lose your temper.",
          "Write the exact sentence that you will use to stop.",
          "Write how long you will take and what you will do.",
          "Think of a recent row and write one sentence to repair your part."
        ]
      }
    },
    {
      "number": 3,
      "title": "Seeing the good again",
      "content": "When things are tense, parents see mostly the wet towel, the mark in maths and the tone of voice. The teenager hears a stream of corrections and begins to believe that this is all you see.\n\nTry noticing on purpose. Keep it short and real. \"Thank you for waiting for your sister.\" \"That was funny.\" \"I saw how long you worked on that.\" Do not add \"...so why can''t you always do it?\"\n\nPraise what they do and how they try, and not only results. Let them hear you say something good about them to someone else.\n\nPhysical affection may have to change. Perhaps it is a hand on the shoulder, or a plate of toast put down without a word. Toast is a language.\n\nThey may roll their eyes. Do it anyway. Warmth goes in even when nothing comes out.\n\nAnd if you cannot find anything good at the moment, you may be very tired, or very hurt. That is a sign to get some support, and not that you do not love them.",
      "exercise": {
        "name": "One good thing a day",
        "purpose": "Shift the balance at home.",
        "instructions": [
          "For one week, notice one good thing each day.",
          "Tell them in one sentence, with no ''but''.",
          "At the end of the week, write what you noticed in them.",
          "Write what you noticed in yourself."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Parenting a teenager')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '92bae72f-31ed-533d-a36c-6a3a6ba5cdff');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '6bb6e095-e7d0-5c14-a5df-cd7a83150e03', (SELECT id FROM public.tracks WHERE name = 'Parenting a teenager' LIMIT 1), 'Limits, phones and risk', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Fewer rules, and clearer",
      "content": "Teenagers need freedom, and they need edges. If everything is a rule, they fight or hide. If nothing is, they feel that nobody is watching.\n\nChoose your few. The most important are about safety and respect: telling someone where you are, getting home safely, no violence, no driving with someone who has been drinking. Hair, music and the state of the drawer can probably wait.\n\nMake them together where you can. \"What time do you think is fair? What will you do if you miss the bus?\" People keep a rule more easily if they helped to make it.\n\nSay the reason, and say what will happen if it is broken. Keep that small, linked to the problem, and possible for you to carry out. \"Grounded for ever\" lasts until Sunday.\n\nGive more freedom when things go well, and say so. \"You have been back on time all month. Let''s make it later.\"\n\nThen agree on one rule for you as well. It is remarkable how much this helps.",
      "exercise": {
        "name": "Our short list",
        "purpose": "Keep the rules that matter.",
        "instructions": [
          "Write all the rules in your house, spoken and unspoken.",
          "Mark the ones that are about safety or respect.",
          "Choose one of the others to let go.",
          "Sit down with your teenager and agree on one rule, the reason, and what happens if it is broken."
        ]
      }
    },
    {
      "number": 2,
      "title": "Phones, games and the life online",
      "content": "For your teenager, life online is life. Friends, jokes, love, music and arguments all happen there. So \"Just turn it off\" can sound like \"Do not go to the party.\"\n\nIt is also where a lot of hurt can happen: comparing, bullying, no sleep, strangers, and pictures that cannot be taken back.\n\nBe curious before you are strict. \"What do you like about it? What makes you feel bad on there? What would you do if someone sent you something horrible?\"\n\nAgree on a few things that protect sleep, meals and safety. Phones that charge outside bedrooms at night are a good start, and it works best if yours does too.\n\nSay this clearly, more than once: \"If something bad happens online, even if you did something you should not have, come to me. I will help first. I will not start by taking your phone.\" Fear of losing the phone is a common reason for young people to keep quiet.\n\nIf someone is threatening to share pictures of them, do not pay and do not delete the evidence. Tell the police or a child protection service, and tell your child that it is not their fault.",
      "exercise": {
        "name": "A phone agreement",
        "purpose": "Protect sleep, meals and safety.",
        "instructions": [
          "Ask your teenager to show you something that they like online.",
          "Together, choose two times of the day without phones, for everyone.",
          "Tell them what you will do first if something goes wrong online.",
          "Write down the agreement, and look at it again in a month."
        ]
      }
    },
    {
      "number": 3,
      "title": "Alcohol, drugs, sex and other hard talks",
      "content": "You may hope that if you do not mention it, it will not happen. They will be learning about it anyway. The question is whether you are one of the voices.\n\nMany short talks work better than one big one. Use what turns up: a film, something in the news, a friend of a friend.\n\nSay what you think and why. \"I would rather that you did not drink. And if you do and it goes wrong, call me. I will come, and we will not talk about it until the morning.\" Give them a way out, such as a word that they can text you when they want to be collected.\n\nAbout sex and love, talk about respect and not only danger. Yes has to be free, and anyone can change their mind. Nobody who cares for you will push you or frighten you.\n\nIf your child tells you that they are gay, bi, trans or not sure, begin with \"Thank you for telling me. I love you.\" You can have questions later.\n\nYou will get some of it wrong and go red. It does not matter. They will remember that you tried.",
      "exercise": {
        "name": "One short talk",
        "purpose": "Be one of the voices they hear.",
        "instructions": [
          "Choose the subject that you have been avoiding.",
          "Write the one thing that you most want them to know about it.",
          "Agree on a word or an emergency message that means ''Please come and get me''.",
          "Look for a natural moment this week, and keep it under five minutes."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Parenting a teenager')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '6bb6e095-e7d0-5c14-a5df-cd7a83150e03');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ec61efce-4382-5a33-b9bf-6fceab63d119', (SELECT id FROM public.tracks WHERE name = 'Parenting a teenager' LIMIT 1), 'When it is more than a phase', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Moody, or unwell?",
      "content": "All teenagers have bad days. How can you tell when it is something more?\n\nLook at change, time and life. Is it very different from how they used to be? Has it gone on for more than about two weeks? Is it getting in the way of school, friends, sleep, eating or washing?\n\nTake these seriously: dropping friends and things they loved, big changes in sleep or weight, often feeling ill with no clear reason, not going to school, being very irritable, drinking or using drugs, talking about being worthless, or marks on their body that they hide.\n\nYou can say what you see without a label. \"I have noticed that you have stopped playing, and you are awake very late. I am worried, and I am not angry. What is it like for you at the moment?\"\n\nThey may say, \"Nothing.\" Try again in a day or two. You can also ask whether there is somebody else that they would talk to: an aunt, a teacher, a doctor.\n\nYou do not need to be sure before you ask for help. A doctor or the school can help you to think.",
      "exercise": {
        "name": "What have I noticed?",
        "purpose": "Put your worry into clear words.",
        "instructions": [
          "Write what has changed, and since when.",
          "Write how it affects school, friends, sleep and eating.",
          "Write two sentences you could say, beginning with ''I have noticed''.",
          "If it has lasted for more than about two weeks, or you are worried, choose a day to contact a doctor or the school."
        ]
      }
    },
    {
      "number": 2,
      "title": "Self-harm and thoughts of suicide",
      "content": "This is the fear that many parents carry and few say aloud.\n\nAsking about suicide does not put the idea into someone''s head. If you are worried, ask plainly. \"Sometimes when people feel this bad, they think about ending their life. Are you having thoughts like that?\"\n\nIf they say yes, stay calm and stay with them. Thank them for telling you. Listen before you argue. Do not promise to keep it secret. Move medicines and anything else dangerous out of reach. Get professional help the same day. If they have a plan, have taken something or are hurt, or if you cannot keep them safe, call emergency services or go to an emergency department.\n\nIf they hurt themselves, look after the injury first and the feelings second. Do not demand to see their skin or make them promise to stop. It is usually a way to cope with something, so ask about the something.\n\nUse Get help now to find services near you. Then find someone for yourself. You are carrying a great deal.",
      "exercise": {
        "name": "Be ready to ask",
        "purpose": "Prepare calmly for a hard question.",
        "instructions": [
          "Write the question you would ask, in your own words.",
          "Say it out loud once.",
          "Find out whom you would call in your country, by day and at night.",
          "Look round the house and put medicines and other dangers out of reach."
        ]
      }
    },
    {
      "number": 3,
      "title": "You matter in this too",
      "content": "Teenagers often arrive in our lives together with other things: ageing parents, changes in our own bodies, work, money, a marriage that has become quiet. It is a lot.\n\nYou will miss the small child. You are allowed to. It is a real loss, even though the person is upstairs.\n\nLook for company. Other parents are mostly pretending as well. The one who says, \"Actually, it is awful at our house at the moment,\" is often the one that everybody was waiting for.\n\nIf you are parenting with someone else, agree on the big things and do not argue about them in front of your child. If you are doing it alone, choose one person to think with.\n\nJudge yourself over years and not evenings. It is not about never shouting. It is about coming back.\n\nMany families get closer again when the storm has passed. In the meantime, keep the light on. Say goodnight through the door. One day, the door will open and someone tall will ask what there is to eat, and then, without looking at you, begin to talk.",
      "exercise": {
        "name": "What I will keep doing",
        "purpose": "Finish with a plan and some kindness.",
        "instructions": [
          "Write one thing that you do well as a parent.",
          "Write one thing from this course that you will keep doing.",
          "Write one thing you will do for yourself this week.",
          "Write whom you can call when it is hard."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Parenting a teenager')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ec61efce-4382-5a33-b9bf-6fceab63d119');
