-- New programmes, part 2 of 2. Safe to run more than once.

-- Adoption and fostering: building a family
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '77ae1711-1702-53c0-b747-88dc34bccb4c', 'Adoption and fostering: building a family', 'For people who adopt or foster, or are about to: understanding a child''s early story, building trust slowly, handling hard behaviour and hard questions, and looking after yourself.', 'book-open', 'By the end of this course you will understand what may be behind your child''s behaviour, have ways to build trust, be able to talk about their story, and know where to turn for support.', ARRAY['adoption', 'fostering', 'parenting', 'family']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Adoption and fostering: building a family');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'f5400b3e-9098-5468-981a-77a301f33c50', (SELECT id FROM public.tracks WHERE name = 'Adoption and fostering: building a family' LIMIT 1), 'Two stories meet', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Before you were their family",
      "content": "Every adopted or fostered child comes with a life that began without you. There may have been love in it. There may have been hunger, fear, many changes, or a loss that they are too young to put into words.\n\nYou come with a story too. Perhaps there were years of trying for a baby. Perhaps you are a grandparent who stepped in. Perhaps you have always known that you wanted to do this.\n\nIn adoption and fostering, joy and loss often sit at the same table. Your happiest day may be linked with somebody''s saddest. You do not need to choose between them. Children notice when we can only bear one half.\n\nThis course is for people who are caring for a child, or getting ready to. If you were adopted or fostered yourself, some of it may be useful, but it was not written about you from the inside. The reads about family and identity, and a therapist who knows this area, may suit you better.\n\nTake it slowly. You do not have to become an expert. You have to become theirs.",
      "exercise": {
        "name": "Two stories",
        "purpose": "Make room for both.",
        "instructions": [
          "Write three things that you brought into this: hopes, losses or expectations.",
          "Write three things that your child brought, or may bring.",
          "Write one thing that neither of you chose.",
          "Write one hope that would be fair to both of you."
        ]
      }
    },
    {
      "number": 2,
      "title": "What early hurt can leave behind",
      "content": "When a baby cries and somebody comes, again and again, the baby learns, \"I matter. People help.\" When nobody comes, or the person who comes is frightening, the baby learns something else. Trust no one. Be ready. Do it yourself.\n\nThese lessons were clever. They helped a small person to get through. The trouble is that they do not switch off because the house is safe now.\n\nSo you might see a child who hides food, although the cupboard is full. One who is charming to strangers and cold to you. One who lies about something you saw them do. One who falls apart when the plan changes.\n\nTry to ask, \"What did this use to be good for?\" instead of \"What is wrong with you?\"\n\nNot every child reacts like this. In studies, most adopted children are doing well, although as a group they have somewhat more difficulties than other children and use more services. A review that brought together 88 studies found that adopted people did not have lower self-esteem than others. A hard beginning matters, and it is not the whole story.",
      "exercise": {
        "name": "What was it good for?",
        "purpose": "Look behind the behaviour.",
        "instructions": [
          "Choose one behaviour that puzzles or upsets you.",
          "Write when it happens, and what happens just before.",
          "Write what it might have been useful for, earlier in their life.",
          "Write one thing that could help the child to feel safer at that moment."
        ]
      }
    },
    {
      "number": 3,
      "title": "When love does not come at once",
      "content": "Some people feel love on the first day. Many do not. They feel like a babysitter who has not been told when the parents are coming back. Then they feel guilty, and tell nobody.\n\nBonding can take months, and sometimes years. It grows from ordinary things that are repeated: the same cup, the same song, plasters, waiting at the gate. You can act with love before you feel it. The feeling often follows.\n\nThe child may not love you either, or may push you away hardest on the days when they start to. Being close was dangerous once. \"You are not my real mum\" may mean, \"I am testing whether you will go.\"\n\nLow mood after a child arrives happens to adoptive parents as well. If you feel flat, tearful, trapped or very anxious for more than about two weeks, talk to a doctor. If you are afraid that you may hurt yourself or the child, get help today.\n\nYou have not made a terrible mistake because you are tired and missing your old life. You are at the beginning.",
      "exercise": {
        "name": "Small repeated things",
        "purpose": "Let the bond grow from the ordinary.",
        "instructions": [
          "Write one thing you do with your child almost every day.",
          "Think of a way to make it a little ritual, such as a song, a joke or a special cup.",
          "Write honestly how you feel about the bond today. No one needs to see it.",
          "Write the name of someone you could tell."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Adoption and fostering: building a family')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'f5400b3e-9098-5468-981a-77a301f33c50');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '7d841feb-4b77-5cb1-9e3f-f576b343b1f4', (SELECT id FROM public.tracks WHERE name = 'Adoption and fostering: building a family' LIMIT 1), 'Building trust', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Safe means predictable",
      "content": "A child who has been moved around listens for footsteps. Will it change again? The kindest thing that you can give is often not a treat but a pattern.\n\nKeep the days similar. Meals at the same time. The same steps at bedtime. A picture plan on the fridge. Tell them about changes early, and in simple words: \"Tomorrow Granny will pick you up. I will be home when you are eating your tea.\"\n\nSay goodbye, always, even if they cry. Slipping away is easier for you and harder for them. Then come back when you said you would. Every time you do, you put a coin in the jar.\n\nGo gently with excitement. Birthdays, holidays and surprises can be too much. A child may ruin the day because they cannot bear to wait for it to go wrong. Keep it small.\n\nIn fostering you may not know how long a child will stay. Do not make promises that you cannot keep. You can say, \"I do not know yet. When I know, I will tell you. Tonight you are sleeping here, and there are pancakes in the morning.\"",
      "exercise": {
        "name": "Make tomorrow easy to guess",
        "purpose": "Use routine as comfort.",
        "instructions": [
          "Write the hardest time of the day for your child.",
          "Write two steps that could be the same every day at that time.",
          "Make the plan visible, with pictures or words.",
          "Write one change that is coming, and how you will explain it."
        ]
      }
    },
    {
      "number": 2,
      "title": "Calm before correcting",
      "content": "When a frightened child is raging, they cannot learn. The part of them that understands reasons has gone offline. Lectures bounce off.\n\nFirst comes calm. Lower your voice. Get down to their level, and do not block the door. Use few words. \"You are safe. I am here. I will not let you hurt me, or yourself.\"\n\nThen connect. \"That was a big one. You really wanted it to be your turn.\"\n\nAnd only then, perhaps an hour later, put it right. \"The plate got broken. Let''s sweep it up together. What could we do next time?\"\n\nSending a child away to be alone, or threatening to send them back, can touch their deepest fear. Keep them near you if it is safe. Say, \"I do not like what you did. You are still staying.\" In fostering, where you cannot promise this, say, \"I am not angry with you for having feelings.\"\n\nYou will not manage it each time. Afterwards, you can go back and say, \"I shouted. That was scary. It was not your fault.\" For many of these children, nobody has ever done that.\n\nIf there is serious or repeated violence, ask your social worker or adoption service for help. You are not failing by asking.",
      "exercise": {
        "name": "My calm words",
        "purpose": "Have them ready.",
        "instructions": [
          "Write three short sentences for when your child is out of control.",
          "Write what you will do with your own body to stay calm.",
          "Write how you will connect afterwards.",
          "Write how you will repair it if you lose your temper."
        ]
      }
    },
    {
      "number": 3,
      "title": "Closeness, at their speed",
      "content": "Some children cling. Some go stiff when you touch them. Some do both before breakfast.\n\nOffer closeness, and let them choose how much. Sit nearby and not beside. Ask, \"Hug, high five or wave?\" Do things in which touch has a job, such as brushing hair, putting on sun cream, or a clapping game.\n\nPlay is powerful, because it does not ask for anything. Follow their lead for ten minutes and do not teach. If your child plays like someone much younger, let them. They may be collecting something that they missed.\n\nFeed them, warm them, notice them. \"I saw that you were cold, so I brought your jumper.\" You are answering a cry that may be years old.\n\nBe one of the few people who do these things in the first months, so that they learn whom to come to.\n\nA child who has been abused may behave in ways that are sexual or that confuse you. Stay calm, do not shame them, keep everyone safe with clear house rules, and tell your social worker. It is a sign that they need help and not that they are bad.",
      "exercise": {
        "name": "Ten minutes of following",
        "purpose": "Let them lead.",
        "instructions": [
          "Put your phone away for ten minutes.",
          "Let your child choose the game, and only join in.",
          "Describe what they do instead of asking or teaching.",
          "Write what you noticed about when they came closer, and when they moved away."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Adoption and fostering: building a family')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '7d841feb-4b77-5cb1-9e3f-f576b343b1f4');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '04875141-6e1e-5eeb-9798-80dd602ad603', (SELECT id FROM public.tracks WHERE name = 'Adoption and fostering: building a family' LIMIT 1), 'Their story', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Telling the truth in small pieces",
      "content": "Children have a right to their own story. If nobody will speak about it, they usually suppose that it must be very bad, and that it was because of them.\n\nStart early, with simple words. \"You grew in another lady''s tummy. She could not look after you safely. We had been hoping for a child to look after.\" Tell it again and again, and add a bit more each time as they grow.\n\nThree rules help. Do not lie. Do not say anything about their birth family that you would not want to hear back. And do not tell more than they can carry, but tell them that there is more, and that you will tell it when they are ready.\n\nAlways answer the question that they do not dare to ask: \"It was not because of anything you did. Babies and children cannot make this happen.\"\n\nIf there is something terrible in the story, ask a professional to help you with how and when. It is better that they hear it from you, safely, than by accident from a cousin or online.\n\nWhat other people may know belongs to the child. \"That is her story, so you would have to ask her when she is older\" is a complete answer.",
      "exercise": {
        "name": "Three true sentences",
        "purpose": "Begin the story, or add to it.",
        "instructions": [
          "Write three sentences about how your child came to you, in words they can understand now.",
          "Check each one: is it true, and is it kind?",
          "Add one sentence that says it was not their fault.",
          "Choose a quiet time to tell it, and let them ask or not ask."
        ]
      }
    },
    {
      "number": 2,
      "title": "Birth family, and mixed loyalties",
      "content": "Your child may miss people who hurt them. They may love you and long for their mum. They may think that if they like you, they are betraying her.\n\nYou do not have to compete. \"You can love her and love us. There is plenty of room.\" This sentence can take a huge weight off a small back.\n\nContact may be by letter, in person, or not at all, depending on what has been decided and what is safe. It can stir up feelings for days before and after. Expect it. Plan quiet days and simple food. If it seems to harm your child, write down what you see and speak to the social worker. Do not stop court-ordered contact on your own.\n\nOlder children may look for relatives online. Talk about it before it happens. \"If you ever want to find them, I will help you to do it safely.\"\n\nYou may have feelings about the birth family too. Anger, pity, gratitude, jealousy. Take them to another adult, and not to the child.\n\nDates can be hard. Birthdays and Mother''s Day may bring storms without an obvious reason. Now you know one.",
      "exercise": {
        "name": "Room for everyone",
        "purpose": "Take the weight of choosing off them.",
        "instructions": [
          "Write how you feel about your child''s birth family, honestly and privately.",
          "Write one respectful sentence about them that you could say to your child.",
          "Mark on a calendar the dates that might be difficult.",
          "Plan something gentle for the next one."
        ]
      }
    },
    {
      "number": 3,
      "title": "Who am I?",
      "content": "As they get older, the questions grow. Who do I look like? Will I be like them? Where do I really belong?\n\nIf your child has a different ethnic or cultural background from yours, love is not enough by itself. They need people who look like them, food, hair care, language, festivals, books, and a parent who believes them about racism the first time. If you are not used to talking about race, it is your job to learn. It is not theirs to teach you.\n\nCollect the pieces of their life: photos, names of places, the hospital bracelet, a letter. A life story book or box can hold them. Let your child decide who sees it.\n\nHelp them with what to say at school. \"I am adopted. I do not want to talk about it\" is enough. Warn teachers about family tree lessons.\n\nIn the teenage years, some of them push harder and ask again. It is not a sign that you have failed. They are finding out who they are, with more pieces than most people have.",
      "exercise": {
        "name": "A box of pieces",
        "purpose": "Help them to hold their own story.",
        "instructions": [
          "Find a box or a folder, and put in three things from your child''s life before you.",
          "Write down what you know that nobody else might remember.",
          "Think of one way to connect them with their culture or background this month.",
          "Practise together one answer to a nosy question."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Adoption and fostering: building a family')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '04875141-6e1e-5eeb-9798-80dd602ad603');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'd4ccba04-5c33-524b-a057-d4c0ffb2922b', (SELECT id FROM public.tracks WHERE name = 'Adoption and fostering: building a family' LIMIT 1), 'Looking after everyone', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Tired of caring",
      "content": "Living every day with a child in pain can wear away your own warmth. You might go numb. You might dread the sound of the key in the door. You might do everything that is needed and feel nothing.\n\nSome people call it compassion fatigue or blocked care. It is common, and it is not a character fault. It is what can happen when you give for a long time and get little back.\n\nYou cannot scold yourself into feeling warm. You need rest, and you need someone who cares for you.\n\nAsk for short breaks, and use them without apology. Share the nights. Lower the standard of the housework until it looks at you with surprise. See the friend who makes you laugh, and not the one who says, \"But you chose this.\"\n\nNotice tiny good moments, and stay in them for a few seconds longer. A joke. A hand on your sleeve.\n\nTell your social worker or doctor the truth and not the brave version. If you feel close to breaking, say these words: \"I am worried that I cannot go on without more help.\"",
      "exercise": {
        "name": "What fills me up?",
        "purpose": "Look after the one who looks after.",
        "instructions": [
          "Write from 0 to 10 how much you have left at the moment.",
          "Write two things that empty you and two that fill you.",
          "Choose one break that you will ask for this week, and from whom.",
          "Write one small good moment from the last few days."
        ]
      }
    },
    {
      "number": 2,
      "title": "Brothers, sisters, partners and grandparents",
      "content": "A new child changes the whole house. Children who were there already may be proud and jealous on the same day. They may give up their room, their toys and your attention, and be told how kind they are, when they feel furious.\n\nGive each of them a little time alone with you. Let them complain without being corrected. \"It is hard to share me. I miss you too.\"\n\nCouples can drift into two camps: the soft one and the strict one. The child may treat you very differently, all sweetness to one of you and all rage to the other. If you are the target, you are not imagining it. If you are not, believe your partner.\n\nTalk for ten minutes a week about the two of you, and not about the child.\n\nRelatives may say, \"All children do that,\" or \"Just give him a good telling off.\" You can say, \"We are doing this differently, because he has had a different start. This is what would help us.\" Then give them a job. People are kinder when they have a job.",
      "exercise": {
        "name": "One person at a time",
        "purpose": "Look after the other ties as well.",
        "instructions": [
          "Write the name of each person in your household, and one thing that they may be missing.",
          "Choose one of them, and plan half an hour together.",
          "Write one sentence to explain your approach to a relative.",
          "Write one job that you could give them."
        ]
      }
    },
    {
      "number": 3,
      "title": "Getting the right support",
      "content": "You were never meant to do this alone. Asking early is a sign of good care.\n\nWho might help: your social worker, an adoption or fostering support service, your doctor, the school, and other families who know. Groups with other adopters and foster carers may be the only place where nobody looks shocked.\n\nLook for therapists who understand early trauma and attachment, and who include you in the work. Be careful with anyone who promises quick results, tells you to keep out of the room without a good reason, or uses force. Holding a child down as therapy is dangerous and must never be used.\n\nAsk about help at school. Tell the teacher what helps on a bad day.\n\nIf someone is in danger, or you find out that a child has been or is being harmed, contact the child protection service or emergency services straight away.\n\nSome placements end, even when everyone has tried. That is a grief of its own, for you and for the child. It deserves support and not silence.\n\nThink of where you started. You learned to ask what a behaviour is for. This is what being theirs looks like.",
      "exercise": {
        "name": "Our support map",
        "purpose": "Know whom to call before you need to.",
        "instructions": [
          "Write the names and numbers of your social worker, doctor and support service.",
          "Write one other family or group that you could contact.",
          "Write what helps your child on a bad day, on one page, for the school or a babysitter.",
          "Write one thing that you are proud of so far."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Adoption and fostering: building a family')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'd4ccba04-5c33-524b-a057-d4c0ffb2922b');

-- Sex and closeness without pressure
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT '4f2482bf-f9b0-55fc-ba5a-d135299d0b1f', 'Sex and closeness without pressure', 'For worries about sex, whether you have a partner or not: low desire, pain, erections, orgasm, anxiety and shame. Clear information, less pressure, and better conversations. Written for adults.', 'book-open', 'By the end of this course you will understand what may be going on, know when to see a doctor, be able to talk about it, and have gentle ways to feel closer again.', ARRAY['sex', 'intimacy', 'relationships', 'body']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Sex and closeness without pressure');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'a8cd378c-6111-5ad3-8ef3-694291aa4094', (SELECT id FROM public.tracks WHERE name = 'Sex and closeness without pressure' LIMIT 1), 'What is going on?', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "You are not broken",
      "content": "This course is for adults. It contains plain words about sex and no pictures.\n\nSexual difficulties are very common, and very few people talk about them. Wanting sex less than you used to, or less than your partner. Difficulty with getting or keeping an erection. Coming sooner than you would like, or not at all. Pain. Feeling nothing. Feeling afraid.\n\nYou may have decided that your body has let you down, or that you must not love your partner enough. Usually, neither is true. Sex is affected by nearly everything: sleep, stress, health, medicines, alcohol, arguments, babies, hormones, how you feel about your body, and what you were taught.\n\nThere is no normal number of times. There is no right way that sex has to go. It is only a problem if it troubles you, or if somebody is being hurt.\n\nAnd it is all right not to want sex. Some people feel little or no sexual attraction to anyone. This is called being asexual, and it is not an illness.\n\nOne rule runs through everything here. Sex should be something that you both freely want. If someone pushes, frightens or forces you, this is not a sexual difficulty. It is abuse, and you can use Get help now.",
      "exercise": {
        "name": "What is troubling me?",
        "purpose": "Put it in plain words.",
        "instructions": [
          "Write what the difficulty is, in one simple sentence.",
          "Write when it began, and what else was happening in your life at the time.",
          "Write whether it troubles you, your partner, or what you think you should be like.",
          "Write what you would like to be different."
        ]
      }
    },
    {
      "number": 2,
      "title": "Check your body first",
      "content": "Because sex feels so personal, people often go straight to blaming their mind or their relationship. Your body deserves a look first.\n\nDiabetes, heart and blood vessel problems, thyroid and hormone changes, menopause, childbirth, surgery, long-term pain and nerve problems can all have an effect. So can many medicines, including some antidepressants, and medicines for blood pressure. Do not stop a medicine by yourself. Ask if there is another one, or a different dose.\n\nPlease see a doctor if:\n- sex hurts\n- you bleed after sex, or between periods or after menopause\n- erections have changed, because this can be an early sign of heart or blood vessel disease\n- your desire has suddenly disappeared\n- you have a lump, sores or an unusual discharge\n- it began after a new medicine\n\nSay it quickly, before you lose courage: \"I have a problem with sex, and I would like to talk about it.\" Doctors hear it often. If one of them brushes it off, you can ask for another.\n\nDo not buy tablets online from an unknown seller. Some are fake, and some are dangerous together with heart medicines.",
      "exercise": {
        "name": "A note for the doctor",
        "purpose": "Make the appointment easier.",
        "instructions": [
          "Write the difficulty and when it started.",
          "List your medicines, how much you drink or smoke, and any illnesses.",
          "Mark any of the signs in the list that you have.",
          "If you marked one, choose a day this week to make an appointment."
        ]
      }
    },
    {
      "number": 3,
      "title": "The brakes and the accelerator",
      "content": "Some researchers describe sexual response as a car with an accelerator and brakes. The accelerator reacts to things that are sexy to you. The brakes react to reasons not to: danger, stress, shame, being tired, being afraid of failing, the child in the next room.\n\nWhen desire is low, people usually try to press harder on the accelerator. New underwear. A weekend away. But if the brakes are on, nothing much happens, except a smell of burning.\n\nSo look at the brakes first. What tells your body, \"Not now\"?\n\nPeople differ in another way, too. For some, desire arrives by itself, out of the blue. For others it comes later, after they have begun to feel close, warm and relaxed. If you are the second kind, waiting to be in the mood may mean waiting for a very long time. There is nothing wrong with you. Your desire answers. It does not knock.\n\nThis is never a reason to do something that you do not want. \"Not sure yet, but happy to lie here with you\" is different from \"No\". No is always enough.",
      "exercise": {
        "name": "My brakes and my accelerator",
        "purpose": "Find out what your body responds to.",
        "instructions": [
          "Write everything that puts your brakes on, large and small.",
          "Write what presses your accelerator, now or in the past.",
          "Mark one brake that you could ease a little this week.",
          "If it feels right, share one from each list with your partner."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Sex and closeness without pressure')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'a8cd378c-6111-5ad3-8ef3-694291aa4094');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '89814f2a-9823-5b78-a810-fc5e24ab5295', (SELECT id FROM public.tracks WHERE name = 'Sex and closeness without pressure' LIMIT 1), 'Taking the pressure off', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Watching yourself",
      "content": "You are close to someone, and a part of you is sitting on the wardrobe with a clipboard. Is it working? Is it taking too long? What does my stomach look like? Do they notice?\n\nIt is hard to feel anything from up there. Worry about how you are doing switches on the brakes. Then the thing you feared happens, and next time you are more afraid.\n\nMany erection, orgasm and arousal difficulties are kept going like this, even if they began with something else, such as one night with too much wine.\n\nThe way out is not to try harder. It is to change the task. The task is no longer to perform. It is to notice. The warmth of a hand. The smell of a neck. The weight of the blanket. When your mind climbs back up on to the wardrobe, and it will, invite it down again, as often as you need to. There is no need to tell it off.\n\nYou can practise this alone and with clothes on. Drink a cup of tea, and really taste it. It is the same muscle.",
      "exercise": {
        "name": "Come down from the wardrobe",
        "purpose": "Practise noticing, without a goal.",
        "instructions": [
          "Choose something ordinary and pleasant, such as a shower, hand cream or a warm drink.",
          "For three minutes, notice only what you feel, smell or hear.",
          "Each time your mind starts to judge, name it ''clipboard'' and come back.",
          "Write how it was to have nothing to achieve."
        ]
      }
    },
    {
      "number": 2,
      "title": "Closeness with nothing to prove",
      "content": "When sex has become difficult, couples often stop touching altogether. A hug might be taken for a promise. So there is no hug either, and both become lonely.\n\nOne helpful approach, used in sex therapy for many years, is to take sex off the table for a while, by agreement. Then you find your way back in steps, with touch that has no goal.\n\nYou could begin like this. Agree on a time when you will not be disturbed. One of you touches the other, with clothes on if you like, on the hands, the back, the hair, the face. Not to turn them on. Only to explore. The other one notices, and says \"softer\", \"stay there\" or \"not there\". Then change places. Stop while it is still nice.\n\nAfter some times like this, and if you both want to, you may add more. If anxiety comes, go back a step. There is no hurry and no test at the end.\n\nIf you are single, you can do the same with yourself: learn, without hurry and without judging, what feels pleasant.\n\nIf you have been sexually hurt in the past, do this only at your own speed and, if you can, with the support of a therapist.",
      "exercise": {
        "name": "An evening with no goal",
        "purpose": "Bring back safe touch.",
        "instructions": [
          "Agree with your partner that there will be no sex this time.",
          "Choose a time and twenty minutes, and agree on a word that means stop.",
          "Take turns to touch and to say what you like. Leave out any place that either of you wants to leave out.",
          "Afterwards, each say one thing that you enjoyed."
        ]
      }
    },
    {
      "number": 3,
      "title": "Shame, and what you were taught",
      "content": "Where did you learn about sex? From a whisper, a joke, a warning, a website at one in the morning? Few of us had a good teacher.\n\nMany people carry rules that they never chose. \"Good girls do not.\" \"Men always want it.\" \"My body is dirty.\" \"If I need help, I am not a real man.\" \"Older people do not do that.\" Rules like these sit on the brakes for decades.\n\nYour faith and your values may be important to you. This is not about giving them up. It is about deciding, as an adult, which beliefs are truly yours, and which are only fear wearing your grandmother''s voice.\n\nWhat you see online can leave rules too. Pornography is made for looking at. It is often far from what real people enjoy, from what real bodies look like, and from how people ask each other.\n\nShame likes the dark. It usually gets smaller when you say the thing aloud to someone kind, and they do not run away.",
      "exercise": {
        "name": "Whose rule is it?",
        "purpose": "Keep your values, and put down the shame.",
        "instructions": [
          "Write three messages about sex that you grew up with.",
          "Write who gave you each of them.",
          "Mark each one: keep, change or put down.",
          "Write one new sentence that you would like to believe."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Sex and closeness without pressure')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '89814f2a-9823-5b78-a810-fc5e24ab5295');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'd19fda71-a069-52bd-942b-743378392de8', (SELECT id FROM public.tracks WHERE name = 'Sex and closeness without pressure' LIMIT 1), 'Talking about it', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Starting the conversation",
      "content": "Many couples can talk about loans, illness and funerals, and not about this.\n\nDo not begin in bed, and do not begin straight after something has gone wrong. Try a walk or a car, where you do not have to look at each other.\n\nBegin with the good, or with what you miss. \"I miss being close to you. I think that we have both got a bit scared of it. Can we talk about it?\"\n\nTalk about yourself and not about their faults. \"I get anxious, and then I pull away\" is easier to hear than \"You never...\" If you are the one who is rejected, say, \"I miss you,\" and not, \"What is wrong with you?\"\n\nSay clearly what it does not mean. \"It is not that I do not find you attractive.\" The other person has probably lain awake with exactly that thought.\n\nKeep it short. Twenty minutes. You do not have to solve it. You only have to make it something that you two are looking at together, instead of something that stands between you.",
      "exercise": {
        "name": "My first three sentences",
        "purpose": "Make the first talk easier.",
        "instructions": [
          "Write what you miss, or what you have liked.",
          "Write one sentence about what is happening for you.",
          "Write one sentence that says what it does not mean.",
          "Choose where and when you will say it."
        ]
      }
    },
    {
      "number": 2,
      "title": "When you want different amounts",
      "content": "In most long relationships, one person wants sex more than the other. Often the roles change over the years. So this is less of a fault, and more like one of you feeling cold when the other is warm.\n\nThe trap goes like this. One asks. The other feels pressure and moves away. The first one feels unwanted and asks more, or sulks, or stops asking. Soon every touch feels like a question.\n\nYou can loosen it from both ends. The one who wants more can offer closeness that is not a request, and can take a no without punishing. The one who wants less can say what they do want: \"Not sex tonight. I would love to lie down with you.\" They can begin something now and then, when they really feel like it.\n\nNobody owes anybody sex, in marriage or anywhere else. Agreeing in order to avoid a bad mood is not a free yes, and over time it kills desire.\n\nLook at the rest of life too. A person who has worked, cooked, washed up and put three children to bed may not need a candle. They may need someone to do the dishes, and not mention it.",
      "exercise": {
        "name": "Step out of the trap",
        "purpose": "See the pattern and not the enemy.",
        "instructions": [
          "Draw your pattern as a circle: what one does, what the other feels, what they do next.",
          "Mark the part that is yours.",
          "Write one thing that you could do differently in your part.",
          "Write a no that is kind and clear, or a way to take a no kindly."
        ]
      }
    },
    {
      "number": 3,
      "title": "Dating, and being new to someone",
      "content": "If you are not in a relationship, a sexual worry can be a reason to stay out of one. \"I will wait until I am fixed.\" It can be a long wait.\n\nYou do not need to explain everything on a first date. If you come closer, a short sentence is enough. \"I get nervous at the beginning, so I like to take it slowly.\" \"Some things hurt me. I will tell you as we go.\"\n\nLook carefully at how they respond. Patience, curiosity and a bit of humour are very good signs. If someone laughs at you, pushes you or takes offence, they have told you something useful, and early.\n\nTalk about protection and tests before you need to. If you can say \"condom\" out loud, you can probably say the other things as well.\n\nYou may have a changed body, after illness, surgery, birth or with age. You may be disabled, and tired of people who act as if this part of life did not concern you. It does, if you want it to. There are therapists, nurses and aids that can help, and people who will be happy that it is you.",
      "exercise": {
        "name": "My gentle sentence",
        "purpose": "Know what you would say.",
        "instructions": [
          "Write what worries you most about being close to someone new.",
          "Write one short sentence that you could say about it.",
          "Write three signs that a person is safe to tell.",
          "Write how you would end the evening if you did not feel comfortable."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Sex and closeness without pressure')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'd19fda71-a069-52bd-942b-743378392de8');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '1cdeb325-ed3b-5189-86b7-133f57fab7aa', (SELECT id FROM public.tracks WHERE name = 'Sex and closeness without pressure' LIMIT 1), 'Finding your way', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Pain, and difficulties after harm",
      "content": "Sex should not hurt. If it does, do not grit your teeth and carry on. Pain teaches your body to tighten before anything has even happened, and then it hurts more.\n\nThere are many causes, such as dryness, infections, skin conditions, endometriosis, scars after birth, a tight foreskin, or muscles in the pelvis that will not let go. Most of them can be treated. A doctor and a physiotherapist who works with the pelvic floor can help. Stop doing what hurts for now, and find other ways to be close.\n\nIf you have been abused or assaulted, your body may freeze, leave or panic, even with someone you love. It is trying to protect you. It is not a judgement on your partner.\n\nYou can go at your own speed. You can stop in the middle. You can keep your eyes open, leave the light on, and decide where hands go. \"Stop\" needs no reason.\n\nTrauma therapy can help, and so can a specialist service for people who have been sexually hurt, however long ago it was. Get help now can show you where to begin.",
      "exercise": {
        "name": "My conditions for feeling safe",
        "purpose": "Let your body have a say.",
        "instructions": [
          "Write what helps your body to feel safe with someone.",
          "Write what is not all right for you at the moment.",
          "If there is pain, write where, when and what it is like, for a doctor.",
          "Choose one person or service that you could contact."
        ]
      }
    },
    {
      "number": 2,
      "title": "What therapy can do",
      "content": "You may imagine having to show somebody something. You will not. In sex therapy, people keep their clothes on and talk. You get information, and exercises to do at home in private. A therapist who touches you sexually is committing abuse.\n\nDoes it help? A review brought together 20 controlled trials that compared psychological treatment with a waiting list. On average, the difficulties became milder, by a medium amount, and people were more satisfied. The evidence was clearest for women with low desire or difficulty with orgasm. For other difficulties, there was less to go on.\n\nSome people do best with medical treatment, some with therapy, and many with both. For erection difficulties, for example, there are effective medicines, and therapy can help with the fear that has grown around it.\n\nWhen you look for someone, ask, \"Are you trained in sexual problems? Do you work with people like us?\" If you are gay, bi, trans, kinky, religious or disabled, you should not have to spend your sessions explaining yourself or being judged.\n\nYou can go alone, even if you are in a couple.",
      "exercise": {
        "name": "Finding the right help",
        "purpose": "Take one step towards support.",
        "instructions": [
          "Write whether a doctor, a therapist or both would make sense for you.",
          "Write two questions that you would ask before the first appointment.",
          "Look up one person or service, and save the details.",
          "Write what you would like to be able to say after three months."
        ]
      }
    },
    {
      "number": 3,
      "title": "A wider idea of closeness",
      "content": "Perhaps nothing has changed yet, except that you have fewer secrets from yourself. That is a good beginning.\n\nTry letting go of one picture of how sex has to be, and look at everything else that counts: laughing in bed, a long kiss in the kitchen, being held, a hand on the back of the neck, sleeping close, being wanted, being seen. Some of it leads somewhere. Some of it is already there.\n\nThings will go wrong at times. Somebody will get a cramp. If you can laugh about it together, you have more than many people who never have cramp.\n\nIf you have a bad evening, do not make it into a story about for ever. Go back to the last step that felt good, and stay there for a while.\n\nWhatever your age, your body or your history, you are allowed to have this. You are also allowed not to want it. Both are yours to decide.",
      "exercise": {
        "name": "What closeness means to me",
        "purpose": "Finish with your own picture.",
        "instructions": [
          "Write ten things that count as closeness for you, large and small.",
          "Mark three that you would like more of.",
          "Write one thing from this course that you will keep doing.",
          "Write what you will tell yourself after a difficult evening."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Sex and closeness without pressure')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '1cdeb325-ed3b-5189-86b7-133f57fab7aa');

-- Living with long-term tiredness
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'b8d40c3b-b2e0-571c-9baa-aef85e3af600', 'Living with long-term tiredness', 'For tiredness that rest does not fix: what to check with a doctor, how to use your energy without crashing, and how to look after your mood, your relationships and your days.', 'book-open', 'By the end of this course you will have a list for your doctor, know roughly where your limits are, have a gentler way to plan your days, and words to explain it to others.', ARRAY['fatigue', 'chronic illness', 'energy', 'health']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living with long-term tiredness');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '256ba2b5-a554-535b-b931-1c484a1a8f33', (SELECT id FROM public.tracks WHERE name = 'Living with long-term tiredness' LIMIT 1), 'Tired is not one thing', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "When rest does not fix it",
      "content": "There is the tiredness after a long day, which goes when you sleep. And there is the other kind. You wake up as if you had not been to bed. A shower needs planning. You read the same line four times.\n\nPeople say, \"I am tired too.\" They mean well. It is a bit like telling someone in the sea that you have also been in the rain.\n\nLong-term tiredness is real, and it has many possible causes. For some people it goes with an illness that has a name, such as cancer, heart failure, multiple sclerosis or arthritis. For some it started after an infection. For some it comes with depression, pain or poor sleep. And for some, nobody has found out why yet.\n\nIt is not laziness. Lazy people enjoy it.\n\nThis course cannot find the cause, and it does not promise a cure. It will help you to get properly checked, to waste less of the energy that you have, and to look after the rest of you. Read in small pieces. You may stop in the middle of a lesson. It will wait.",
      "exercise": {
        "name": "My kind of tired",
        "purpose": "Describe it so that others can understand.",
        "instructions": [
          "Write when it began, and whether it came suddenly or slowly.",
          "Write what it feels like in your body and in your thinking.",
          "Write what makes it worse, and what helps even a little.",
          "Write one sentence that explains it to someone who has never had it."
        ]
      }
    },
    {
      "number": 2,
      "title": "See a doctor, and be heard",
      "content": "If you have been unusually tired for more than a few weeks, please see a doctor before you decide that it is stress. Many causes can be tested for and treated: low iron, thyroid problems, diabetes, coeliac disease, vitamin B12 deficiency, sleep apnoea, infections, depression, and the side effects of medicines.\n\nGo soon if you are also losing weight without trying, sweating at night, bleeding, finding lumps, or have a cough or a fever that does not go. Get urgent help for chest pain, difficulty in breathing, fainting, sudden weakness or confusion.\n\nTired people often leave out half of it. So take a page with you. Say what you can no longer do. \"I am tired\" is easy to nod at. \"I have to sit down in the shower, and I have been off work eleven times\" is not.\n\nIf the tests are normal, it does not mean that nothing is wrong. It means that those things are not the cause. You can ask, \"What else could it be? What happens next? When should I come back?\"\n\nIf you were not taken seriously, you may go again, take someone with you, or ask to see somebody else.",
      "exercise": {
        "name": "One page for the doctor",
        "purpose": "Make ten minutes count.",
        "instructions": [
          "Write your three main problems, and when they began.",
          "Write three things that you could do a year ago and cannot do now.",
          "List your medicines, your sleep, and any of the warning signs from the lesson.",
          "Write the one question that you want answered."
        ]
      }
    },
    {
      "number": 3,
      "title": "When activity makes you ill",
      "content": "For most people, getting a bit fitter helps with tiredness. For some people it does the opposite, and this is important to know.\n\nWith ME/CFS, which is also called chronic fatigue syndrome, and for many people with long COVID, doing too much can make all the symptoms worse. This may come hours or even a day or two later, and it can last for days or longer. The effort does not have to be large. It can be a walk, a phone call, or a sad film. Doctors call it post-exertional malaise. Many people call it a crash.\n\nIf this sounds like you, do not try to push through it. The guideline from NICE in the United Kingdom advises people with ME/CFS to stay within their energy limits. It says that exercise programmes with fixed increases should not be offered as a treatment for it.\n\nIf you do not get crashes, and your doctor agrees, gentle movement that grows slowly may help you.\n\nSo the first question is not \"How can I do more?\" It is \"What happens to me in the two days after I do something?\"",
      "exercise": {
        "name": "The two-day look",
        "purpose": "Find out how you react to effort.",
        "instructions": [
          "Choose one ordinary activity, and do only what you would do anyway. Do not test your limit.",
          "Write how you are before it, that evening, the next day, and the day after.",
          "Do the same for two or three other activities over the next weeks.",
          "If you get worse a day or two later, write it down for your doctor and use the pacing lessons with care."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living with long-term tiredness')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '256ba2b5-a554-535b-b931-1c484a1a8f33');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '6e8a0603-afcc-5df6-8109-3296dc9615bc', (SELECT id FROM public.tracks WHERE name = 'Living with long-term tiredness' LIMIT 1), 'Using your energy well', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Boom and crash",
      "content": "On a good day you clean the kitchen, answer all the messages and go to the shops, because who knows when the next good day will come? Then you spend three days in bed. Then a good day comes, and there is so much to catch up on.\n\nThis is called boom and crash. It makes perfect sense, and it is exhausting. Over time, many people find that the good days get smaller.\n\nPacing means doing less than you can on good days, so that the bad days become fewer. It feels wrong at first. You stop when things are going well. You leave half the washing-up. It takes more discipline than pushing yourself ever did.\n\nThink of a small bank account. You cannot see the balance on a screen. But if you go overdrawn, the charges are huge. So you learn to spend a little less than you think you have.\n\nIt is not giving up. You are not agreeing to a small life for ever. You are trying to find steady ground, and it is easier to build on that.",
      "exercise": {
        "name": "My last three weeks",
        "purpose": "See your own pattern.",
        "instructions": [
          "Think back, or look at your calendar or messages, over the last three weeks.",
          "Mark the good days, the bad days, and what came before the bad ones.",
          "Write what usually tempts you to do too much.",
          "Write one thing that you will leave half done this week."
        ]
      }
    },
    {
      "number": 2,
      "title": "Finding your safe level",
      "content": "How much can you do without paying for it later? Not on your best day. On an ordinary, slightly bad one. That is your starting point.\n\nLook at your notes. If you are fine after ten minutes of cooking and ill after thirty, start with eight. It may sound ridiculous. It is meant to be easy.\n\nBreak things up. Sit down to peel. Do the bathroom in four parts on four days. Rest before you are tired and not after. A real rest means lying or sitting quietly, without the phone, even if it is only for five minutes.\n\nMix the kinds. The body, thinking, feelings and people all use energy. An hour with a noisy friend may cost more than the stairs.\n\nStay on this level for some time. If you have been steady for a few weeks and your health team agrees, you may try a little more of one thing. If it goes badly, go back without shame. Some people cannot increase, and then the skill is to protect what there is.\n\nIf you have ME/CFS, ask for support from someone who knows about it.",
      "exercise": {
        "name": "Half of what I think",
        "purpose": "Set a level that you can keep.",
        "instructions": [
          "Choose one activity that often costs you too much.",
          "Write how long you can do it on a slightly bad day without getting worse.",
          "Take away a bit more, and write that as your limit for this week.",
          "Set a timer. When it rings, stop, even if you feel fine."
        ]
      }
    },
    {
      "number": 3,
      "title": "What is worth the energy?",
      "content": "When there is not enough for everything, somebody has to choose. If you do not, it will be the laundry.\n\nMany people with little energy spend it all on duties. What gives them joy comes last, and so it never comes. After a year they are not only tired. They are tired and empty.\n\nSo ask three questions about each task. Does it have to be done? Does it have to be done by me? Does it have to be done like this?\n\nShower less often, or sit down. Eat the ready meal. Let people bring their own cups. Buy cards for everyone on one day in January, or do not send cards.\n\nThen put one good thing in the plan, first and in ink. Ten minutes in the sun. One chapter. A voice message to the friend who makes you snort. This is not a reward for finishing your duties. You will never finish your duties.\n\nFarah stopped ironing and started painting postcards for six minutes a day. She says that nobody has ever mentioned the shirts.",
      "exercise": {
        "name": "Keep, change, drop",
        "purpose": "Spend energy where it counts.",
        "instructions": [
          "List everything that you expect of yourself in a normal week.",
          "Mark each thing: keep, change, give to someone else, or drop.",
          "Choose one thing to drop this week.",
          "Put one small good thing in its place, and write when."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living with long-term tiredness')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '6e8a0603-afcc-5df6-8109-3296dc9615bc');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '8d65e1e9-38a3-5a34-905b-8c7e98bb0d41', (SELECT id FROM public.tracks WHERE name = 'Living with long-term tiredness' LIMIT 1), 'Your mind and your nights', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Low, or tired, or both?",
      "content": "When your life gets smaller, it is natural to be sad about it. You may be grieving for the person who used to dance until three, or who never had to think about stairs.\n\nDepression can cause tiredness. Tiredness can bring on depression. They can also turn up together and lean on each other. It helps to ask, \"If I woke up tomorrow with energy, what would I do?\" If a long list comes at once, your wish to live your life is still there, and it is mainly energy that is missing. If nothing comes, and nothing seems worth it, you may also be depressed. It is only a rough guide. A doctor can help you to sort it out, and it is worth treating.\n\nIf you are offered talking therapy, it does not have to mean that people think it is all in your mind. It may help you to live with a hard thing, as it does for people with cancer or pain. It is fair to ask, \"What is this meant to help with?\"\n\nIf you feel that you cannot go on, or have thoughts of ending your life, please do not wait until you have more energy. Use Get help now. You can do it lying down.",
      "exercise": {
        "name": "The question of the morning",
        "purpose": "Notice what is missing.",
        "instructions": [
          "Write what you would do tomorrow if you woke up with energy.",
          "Write one very small version of one of those things that is possible now.",
          "Write three words for how your mood has been in the last two weeks.",
          "If it has been low on most days, write when you will tell a doctor."
        ]
      }
    },
    {
      "number": 2,
      "title": "Nights, naps and rest",
      "content": "You would think that being so tired would make you sleep well. Often it does not. You may sleep for ten hours and wake up tired, or lie awake with an exhausted body and a busy head.\n\nSome things are worth trying. Get up at a similar time when you can. Get daylight in the first part of the day, even at the window. Keep naps short and not too late, if long ones spoil your nights. Turn off bright screens and hard conversations in the last hour.\n\nBut do not let sleep advice become another way to fail. With some illnesses, people need to sleep in the day. If a nap helps you and your night is no worse, take the nap.\n\nRest is not the same as sleep. Lying in a dim room with your eyes closed counts, even if you do not drop off.\n\nTell a doctor if you snore loudly, stop breathing or choke at night, fall asleep suddenly in the day, have legs that will not keep still, or act out your dreams. And do not drive when you are sleepy. It can be as dangerous as drinking.",
      "exercise": {
        "name": "A kinder night",
        "purpose": "Change one thing and watch.",
        "instructions": [
          "Write how your nights and naps have been for the last week.",
          "Choose one thing from the lesson that might suit you.",
          "Try it for two weeks, and write one line each morning.",
          "Keep it if it helps. Drop it if it does not. Write down any signs for the doctor."
        ]
      }
    },
    {
      "number": 3,
      "title": "The voice that calls you lazy",
      "content": "You are lying on the sofa in the middle of the day, and a voice says, \"Look at you. Other people work and have three children.\"\n\nIt may sound like a parent, a boss or an old teacher. You may have lived by it for a long time. Perhaps you were the strong one, the one who never missed a day.\n\nNow the voice does harm. It drives you to do too much, and you pay for it. Then it tells you off for lying down again.\n\nYou do not need to shout at it. Try answering as you would answer someone who is badly informed. \"I am ill. I am resting because it is part of the treatment. Thank you.\"\n\nLook at what your days ask of you. Getting dressed with nothing in the tank is harder than running with a full one. Nobody gives you a medal for it, so you will have to notice it yourself.\n\nYou are worth the same on the sofa. If a friend were lying there, you would bring a blanket, and not a list.",
      "exercise": {
        "name": "An answer for the voice",
        "purpose": "Rest without a trial.",
        "instructions": [
          "Write what the voice says, in its own words.",
          "Write whose voice it reminds you of.",
          "Write one calm answer.",
          "The next time you rest, say the answer once and then let your shoulders drop."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living with long-term tiredness')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '8d65e1e9-38a3-5a34-905b-8c7e98bb0d41');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '2f61786d-48bd-53c3-85e1-3af885c831fb', (SELECT id FROM public.tracks WHERE name = 'Living with long-term tiredness' LIMIT 1), 'Other people and the long road', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Explaining it to others",
      "content": "People cannot see it. You look fine, perhaps because they only see you on the days when you can come. They do not see the day before, when you were saving up, or the day after.\n\nA picture helps. \"My battery only charges to twenty per cent.\" \"I have five coins a day. Coming here cost four.\"\n\nTell them what to do as well, because most people really do not know. \"Please ask me, even if I often say no.\" \"Short visits are lovely. I will send you home after forty minutes.\" \"Do not tell me about the cousin who was cured by celery.\"\n\nChoose where you spend your explaining. Some people will understand with one sentence. Some will not after fifty. You do not owe them a lecture, or proof.\n\nAt home, the balance may have changed. A partner may be tired, frightened or cross, and ashamed of it. Say thank you for real things. Ask how it is for them. Let them have a life outside. It is not a betrayal of you. It keeps you both going.",
      "exercise": {
        "name": "My explaining sentence",
        "purpose": "Help the right people to understand.",
        "instructions": [
          "Write a picture that fits your energy: a battery, coins, or your own.",
          "Write one thing that you would like people to do, and one that you would like them to stop doing.",
          "Choose two people who deserve the longer version.",
          "Write a short version for everyone else."
        ]
      }
    },
    {
      "number": 2,
      "title": "Work, study and money",
      "content": "You may be holding on to a job with your fingertips, and sleeping all weekend to do so. Or you may have had to stop, and miss who you were there.\n\nIf you are working or studying, find out what you can ask for. In many countries, employers and schools must make reasonable changes for people with a long-term condition. Think of things that save energy: a later start, working from home, shorter days, a chair, breaks, fewer meetings, more time for exams.\n\nAsk in writing and be concrete. \"I can do good work until about two. After that I make mistakes. Could we move the calls to the morning?\"\n\nIf you need to stop for some time, or reduce your hours, get advice before you resign. A union, a charity or an advice service can tell you about sick pay, benefits and your rights. Forms use up a lot of energy, so ask somebody to sit with you. Describe your worst days and not only your best.\n\nWhatever happens with work, you did not become less. Your job was one of the places where you were yourself. It was not the only one.",
      "exercise": {
        "name": "One change to ask for",
        "purpose": "Save energy where you spend the most.",
        "instructions": [
          "Write the three things at work, school or home that cost you the most.",
          "Write one change that would make the biggest difference.",
          "Write two sentences to ask for it.",
          "Find one service or person that can tell you about your rights."
        ]
      }
    },
    {
      "number": 3,
      "title": "Setbacks, hope, and your plan",
      "content": "There will be setbacks. You catch a cold, there is a wedding, or someone needs you, and suddenly you are back where you were in March. It feels as if all your work has been for nothing. Usually it has not. You know more than you did in March.\n\nHave a plan for bad days. What is the least that has to happen? Who can help? What food is there? What will you not decide until it is over? Most big decisions look terrible from bed.\n\nBe careful with miracle cures. When you are desperate, someone will want to sell you something. Ask what it costs, who has tested it, and what your doctor thinks.\n\nHope can be difficult. \"You will soon be better\" may not be true. \"Nothing will ever change\" is not known either. Many people live between the two. They look after today, stay curious, and leave the window a little open.\n\nA life with less energy is still a life. It may be slower and closer to the ground. People find things down there, too.",
      "exercise": {
        "name": "My plan for a bad day",
        "purpose": "Decide while you have the energy.",
        "instructions": [
          "Write the least that has to happen on a bad day.",
          "Write who can help, and with what.",
          "Prepare one thing now, such as a meal, a message, or a box beside the bed.",
          "Write one thing that still belongs to you, however tired you are."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'Living with long-term tiredness')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '2f61786d-48bd-53c3-85e1-3af885c831fb');

-- After losing someone to suicide
INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags)
SELECT 'dfb1ad9c-c727-5770-b99b-567ffe19cc46', 'After losing someone to suicide', 'For people who are grieving after a suicide: the shock, the questions that have no answer, guilt and anger, what to tell others, and how to carry on while keeping them close.', 'book-open', 'By the end of this course you will have some support around you, words for difficult questions, a gentler way to hold guilt, and a plan for hard days, including days when you do not feel safe.', ARRAY['grief', 'suicide loss', 'bereavement', 'support']
WHERE NOT EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After losing someone to suicide');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT 'ddde2324-2918-50a6-8489-f723c3087e03', (SELECT id FROM public.tracks WHERE name = 'After losing someone to suicide' LIMIT 1), 'The first weeks', 1, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "You are not alone in this",
      "content": "We are so sorry. Someone you knew has died by suicide, and you are here, reading this. Whether they were your child, your partner, your parent, your friend, your colleague or your patient, you belong here.\n\nThis grief has things in common with every grief. It can also have things that others may not understand: shock, a scene that you cannot stop seeing, police and officials, questions, blame, shame, and silence from people who do not know what to say.\n\nMany more people carry it than you would think. In one survey in the United States, researchers estimated that each suicide leaves around 135 people who knew the person. Not all of them are deeply affected, but you may have met others without knowing it.\n\nPeople who have lost someone in this way can have a higher risk of thinking about suicide themselves. If such thoughts come, it does not mean that you will act on them, and it does not mean that you are going mad. It does mean that you should tell someone today. Use Get help now, or emergency services if you are in danger.\n\nYou do not need to do this course in order, or finish it. One page may be enough for now.",
      "exercise": {
        "name": "Who is near me?",
        "purpose": "Do not carry it by yourself.",
        "instructions": [
          "Write the names of two people who can be with you, or on the phone, this week.",
          "Write one thing that each of them could do.",
          "Save the number of a crisis line in your phone, even if you do not think that you will need it.",
          "If you have thoughts of ending your life, stop here and contact someone now."
        ]
      }
    },
    {
      "number": 2,
      "title": "Shock, and just today",
      "content": "In the first days, you may feel nothing. You may make tea for the police and remember everybody''s name. You may scream. You may laugh at something, and be horrified. Your mind lets the truth in a little at a time, because all of it at once would be too much.\n\nYour body is grieving as well. You may shake, feel sick, forget words, have pain in your chest, or not sleep. Tell a doctor if it worries you, and get urgent help for chest pain.\n\nDo not think about the rest of your life. Think about today. Drink some water. Eat something that needs no cooking. Wash your face. Let someone else answer the door.\n\nThere may be things to do: papers, an investigation, a funeral. You can ask for one person to be your contact with officials. You can ask them to explain things again, and to write them down. You may ask what you will see before you decide to see it.\n\nYou can say goodbye in your own way. If there was a letter or there was none, it cannot tell you the whole of who they were.",
      "exercise": {
        "name": "Only today",
        "purpose": "Make the day small enough.",
        "instructions": [
          "Write three things that your body needs today.",
          "Write one task that has to be done, and who could do it with you.",
          "Write one thing that can wait until next month.",
          "Tell one person what kind of help you want: company, food, phone calls, or quiet."
        ]
      }
    },
    {
      "number": 3,
      "title": "If you saw it, or cannot stop seeing it",
      "content": "Perhaps you found them. Perhaps you only heard about it, and your mind has made the pictures. Both can come back when you close your eyes, on the stairs, or in the supermarket.\n\nIt is a common reaction to something terrible. For many people the pictures fade over some weeks. Until then, it may help to come back to the room that you are in. Put your feet on the floor. Say today''s date aloud. Name what you can see. \"I am in the kitchen. It is Tuesday. It is not happening now.\"\n\nYou do not need to go over the details with everyone who asks. \"I do not want to talk about how\" is enough. Protect yourself from news stories and comments online. Ask a friend to look for you.\n\nIf the pictures, nightmares or fear are still strong after about a month, or if they are unbearable now, ask for help from someone who is trained in trauma. There are good treatments for this. It is not a betrayal to have fewer nightmares.\n\nWhen you are ready, you can try to look for another picture of them as well. How they danced. Their terrible driving. The end was one day. There were many others.",
      "exercise": {
        "name": "Back in this room, and another picture",
        "purpose": "Steady yourself, and widen the memory.",
        "instructions": [
          "Write a sentence that you can say when the pictures come, with where you are and what day it is.",
          "Write what helps you to come back, such as cold water, a texture or a voice.",
          "When you feel able to, write one ordinary memory of them that has nothing to do with their death.",
          "If the pictures are very strong, write whom you will ask for help."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After losing someone to suicide')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = 'ddde2324-2918-50a6-8489-f723c3087e03');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '7161bfcb-6c11-5877-a300-2f55c0bdef77', (SELECT id FROM public.tracks WHERE name = 'After losing someone to suicide' LIMIT 1), 'The questions', 2, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Why?",
      "content": "You may ask it a hundred times a day. You go through their messages, the last meal, the last phone call. You look for the moment.\n\nSuicide seldom has one reason. Usually, many things come together: illness, pain, loss, stress, isolation, drink or drugs, a long history or a sudden crisis. A person in that state often cannot see what everyone around them can see. Many believe that they are a burden, or that the pain will never end. It is like looking through a very narrow pipe.\n\nThis means that no single argument, message or missed call explains it. It also means that you may never have an answer that is big enough for the question.\n\nSearching is a part of grieving. For a time, you may need to do it. Later on, many people reach a place where they can say, \"I know some of it. I will never know all of it.\" This is not the same as giving up. It is putting down something heavy that cannot be opened.\n\nIf you talk to others about why, be gentle with each other. Two people can love the same person and have different answers.",
      "exercise": {
        "name": "What I know and what I cannot know",
        "purpose": "Make a place for the question.",
        "instructions": [
          "Write down what you know, in a few plain sentences.",
          "Write the questions that you still have.",
          "Mark those that somebody might be able to answer, and those that nobody can.",
          "Choose a time of day for the questions, so that they do not need to have every hour."
        ]
      }
    },
    {
      "number": 2,
      "title": "If only",
      "content": "If only I had called. If only I had not gone out. If only I had taken it seriously. Guilt is one of the heaviest parts of this grief, and nearly everyone who was close has some.\n\nGuilt gives us something strange. If it was my fault, then it could have been prevented, and the world makes sense. It can be easier to feel guilty than to feel helpless.\n\nBut look at what it is doing. It takes what you know today, and puts it in the head of the person you were then. You did not know. You saw someone who was tired, or cross, or a bit better. People who are thinking about suicide often hide it very well, even from professionals.\n\nPerhaps there really is something that you regret. A hard word. A call that you did not return. You can be sorry for that. It is not the same as causing a death. People have rows and miss calls every day.\n\nImagine that your best friend had lost someone in the same way, and had done exactly what you did. What would you say to them?",
      "exercise": {
        "name": "A fair hearing",
        "purpose": "Judge yourself by what you knew then.",
        "instructions": [
          "Write the ''if only'' that hurts the most.",
          "Write what you really knew at that time, and what you did not.",
          "Write what you did for them, on ordinary days as well.",
          "Write the reply that you would give to a friend who had said the same."
        ]
      }
    },
    {
      "number": 3,
      "title": "Anger, relief and the feelings that nobody mentions",
      "content": "You may be furious. With the doctors, with the ex, with God, with yourself, and with the person who died. How could you do this to us? Anger does not mean that you did not love them.\n\nYou may feel left. You may feel ashamed, or feel that others are judging your family. You may be jealous of people whose loved ones died of something that can be said at a party.\n\nYou may feel some relief, especially if there were years of fear, of late-night calls, of hospitals. It is very hard to say aloud. It means that the fear is over. It does not mean that you wanted this.\n\nAnd you may feel nothing for days, and be afraid that you are made of stone.\n\nAll of these can be true in the same afternoon. None of them says anything bad about you or about your love.\n\nFind one safe place for the feelings that you cannot say. A notebook. A field where you can shout. A group of people who have had the same loss. A therapist, who will not be shocked.",
      "exercise": {
        "name": "The feeling I have not said",
        "purpose": "Let it out safely.",
        "instructions": [
          "Finish this sentence, without showing it to anyone: ''What I cannot tell anyone is...''",
          "Write one thing that you are angry about.",
          "Write one thing that you miss.",
          "Choose a safe place or person for these feelings."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After losing someone to suicide')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '7161bfcb-6c11-5877-a300-2f55c0bdef77');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '044a195f-a4dd-5979-bc05-f53b96cbf2cf', (SELECT id FROM public.tracks WHERE name = 'After losing someone to suicide' LIMIT 1), 'Other people', 3, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "What do I say?",
      "content": "\"How did he die?\" It can come from a neighbour, a hairdresser or a child in the playground, and it can take your breath away.\n\nYou decide, each time, how much to say. You can prepare three answers.\n\nA closed one: \"He died suddenly. I would rather not talk about it.\"\nA short, true one: \"He took his own life. We miss him.\"\nAnd one for the people you trust.\n\nYou do not owe anyone details. Many people prefer to say \"died by suicide\" or \"took their own life\" to \"committed\", because that word was once used for a crime.\n\nMany people find that saying the truth is a relief in the end, because secrets cost energy. But there may be reasons to be careful in your family, faith or community. Go at your own speed.\n\nSome people will say stupid things. \"At least he is at peace.\" \"Did you not notice anything?\" Some will cross the road. It is usually fear. It still hurts, and you are allowed to be hurt.\n\nOthers will simply turn up with soup. Remember those.",
      "exercise": {
        "name": "Three answers",
        "purpose": "Be ready for the question.",
        "instructions": [
          "Write a closed answer.",
          "Write a short, true answer.",
          "Write what you would like the people you trust to know.",
          "Say the first one out loud, twice."
        ]
      }
    },
    {
      "number": 2,
      "title": "Telling children",
      "content": "You want to protect them. But children notice whispers, and they usually find out. It is better if they hear it from someone who loves them.\n\nUse simple and true words, a little at a time. \"Daddy has died. That means that his body has stopped working, and he cannot come back. He had an illness that made him very sad and mixed up in his thinking. He ended his own life.\"\n\nDo not say that he is sleeping or has gone away. Small children may be afraid to go to sleep, or will wait at the window.\n\nYou do not have to describe how. If they ask, you can say a little, without details, or, \"That is a hard question. I will tell you more when you are bigger.\"\n\nEvery child needs to hear these four things. It was not your fault. He loved you. We will look after you. You can ask me anything, at any time.\n\nTell them as well that when people feel so bad, they can get help, and that you want them to tell someone if they ever feel like that.\n\nThey may cry, and then go out to play. That is how children grieve. Tell the school. There are services for bereaved children. If you are worried about a child, talk to a professional.",
      "exercise": {
        "name": "My words for a child",
        "purpose": "Prepare something simple and true.",
        "instructions": [
          "Write three short sentences for the age of the child.",
          "Add the four things that every child needs to hear.",
          "Write how you will answer if they ask how it happened.",
          "Choose who will be with you when you tell them. If there is no child in your life, write what you wish that somebody had said to you."
        ]
      }
    },
    {
      "number": 3,
      "title": "Grieving differently, together",
      "content": "You have all lost the same person, but not the same relationship. One wants to talk all evening. One goes back to work on Monday. One keeps the room as it was, and another cannot bear to walk past the door.\n\nIt is easy to think that the quiet one does not care, or that the one who cries is making it worse. Blame may move round the family, looking for somewhere to sit.\n\nTry to say what you need, and not what they are doing wrong. \"I need to talk about her on Sundays. You do not have to say anything.\" \"I cannot look at the photos yet. I am not trying to forget him.\"\n\nIf someone is blaming you, or you are blaming someone, it may be too much for one kitchen. A bereavement counsellor or a family therapist can help.\n\nWatch out for each other, too. After a suicide, others in the family or among friends may be at risk. You can ask directly, \"Are you having thoughts of ending your life?\" Asking does not put the thought there. If the answer is yes, stay with them and get help at once.",
      "exercise": {
        "name": "What each of us needs",
        "purpose": "Grieve side by side.",
        "instructions": [
          "Write the names of the people who are grieving with you.",
          "Next to each one, write how they seem to be grieving.",
          "Write one thing that you need, in a sentence that does not blame anyone.",
          "Write whom you are worried about, and when you will ask them how they are."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After losing someone to suicide')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '044a195f-a4dd-5979-bc05-f53b96cbf2cf');

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text)
SELECT '4591d2a1-3c21-5da3-bc26-02007db54cf7', (SELECT id FROM public.tracks WHERE name = 'After losing someone to suicide' LIMIT 1), 'Carrying them with you', 4, 'published', 'anytime', '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Hard days",
      "content": "Birthdays. The day it happened. The first Christmas. A song in a shop. Some hard days are on the calendar and some jump out from behind a door.\n\nThe days before are often worse than the day itself. So plan a little. Do you want to be with people, or alone but with someone on call? Do you want to do something for them, or get through it like any other day? Choose a plan and a way out. \"We will come for lunch. If I need to go, I will go.\"\n\nDo not leave yourself without any support on the anniversary. If you have had thoughts of suicide, tell someone in advance that this week may be difficult, and make your safety plan before it.\n\nFor the days that jump out at you, have something small ready. Someone to text. A place to sit. A sentence, such as \"This is a wave. It will go down.\"\n\nGrief does not run out according to a timetable. It usually gets less constant. One day you will notice that you have not thought about it for an hour. You may feel guilty. They would not count the hours.",
      "exercise": {
        "name": "A plan for the next hard day",
        "purpose": "Do not face it unprepared.",
        "instructions": [
          "Write the next date that may be hard.",
          "Write whom you want near you, and what you want to do, if anything.",
          "Write your way out, in one sentence.",
          "Fill in or bring up to date the Safety plan in the Toolkit, and tell one person about it."
        ]
      }
    },
    {
      "number": 2,
      "title": "More than how they died",
      "content": "For a while, the way they died may stand in front of everything else, like someone tall at the cinema. It is unfair to them. They had a whole life. It had jokes in it, and bad haircuts, and opinions about soup.\n\nLittle by little, you can bring the rest back. Say their name. Tell the stories, including the ones where they were impossible. Cook what they liked. Wear the jumper. Ask others for the parts that you do not know.\n\nYou are not stuck because you still have a bond with them. Many people talk to the person who died, write to them, or ask themselves what they would say. Love does not know that it is supposed to stop.\n\nSome people want to do something with it: raise money, plant a tree, speak in public, help others. Give yourself time. It should help you to live, and you do not have to turn this into something good. It was not good.\n\nYou can also put things away for a time. The box will still be there.",
      "exercise": {
        "name": "Who they were",
        "purpose": "Bring back the whole person.",
        "instructions": [
          "Write five things about them that have nothing to do with their death.",
          "Write one story that makes you smile, or that used to.",
          "Ask one person to tell you something about them that you do not know.",
          "Choose one small way to keep them in your life."
        ]
      }
    },
    {
      "number": 3,
      "title": "Living, too",
      "content": "One day you may laugh properly, and then stop, with your hand over your mouth. You are allowed. Being happy is not leaving them behind.\n\nYou may have changed. Some things no longer matter to you, and some matter much more. You may have less patience with small talk and more with people who are hurting.\n\nPlease ask for more help if, after many months, grief is as sharp as on the first day and you cannot live your life, if you are drinking a lot, if you cannot stop seeing what happened, or if you think about dying. A doctor, a bereavement service or a therapist can help. There are groups only for people who have lost someone to suicide. Many say that it was the first place where they could breathe.\n\nYou will not \"get over\" it. You will probably find that life grows around it: new people, work, seasons, another dog.\n\nIf a night comes when you want to follow them, remember what you know better than anyone: what it does to those who stay. Wake someone up. Call. Let them come. Use Get help now, and stay with us.",
      "exercise": {
        "name": "What I will carry, and what I will put down",
        "purpose": "Finish gently.",
        "instructions": [
          "Write one thing of theirs that you want to carry with you.",
          "Write one thing that you would like to put down, even if you cannot do so yet.",
          "Write one kind of support that you will use, and when.",
          "Write the names of the people you would wake up at night. Tell them that they are on the list."
        ]
      }
    }
  ]
}'
WHERE EXISTS (SELECT 1 FROM public.tracks WHERE name = 'After losing someone to suicide')
  AND NOT EXISTS (SELECT 1 FROM public.modules WHERE id = '4591d2a1-3c21-5da3-bc26-02007db54cf7');
