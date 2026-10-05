-- New Library track: Healthy Relationships & Boundaries. Fourth and final
-- track in this Library expansion (see 20261005070000 for shared
-- rationale). DBT/interpersonal-effectiveness informed: what boundaries
-- are, why they feel hard, how to set them, and recognizing unhealthy
-- patterns.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags) VALUES (
  '178ccbb4-cc5e-470f-b3d2-c882f4d70d6a',
  'Healthy Relationships & Boundaries',
  'A practical guide to what boundaries actually are, why setting them feels so difficult, and how to build relationships that respect your needs as well as others.',
  'heart-handshake',
  'By the end of this track you will understand your own boundary patterns, have language for setting a boundary clearly and calmly, and be able to recognize unhealthy relationship patterns earlier.',
  ARRAY['relationships', 'boundaries', 'mental health basics']
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '5ff4fcd0-93a2-4b80-a995-7b90a559cae4',
  '178ccbb4-cc5e-470f-b3d2-c882f4d70d6a',
  'What Boundaries Actually Are',
  1,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Boundaries Are Not Walls",
      "content": "A boundary is often misunderstood as pushing people away or being cold. In practice, a boundary is simply a clear statement of what is and is not acceptable to you, in order to stay in a relationship sustainably, not to end it.\n\nA wall blocks connection entirely. A boundary makes genuine connection more possible, by removing resentment and overextension from the relationship.\n\nCounterintuitively, healthy boundaries often make relationships closer, not more distant, because they are built on honesty rather than quiet resentment."
    },
    {
      "number": 2,
      "title": "Three Kinds of Boundaries",
      "content": "Boundaries generally fall into a few categories:\n\nPhysical boundaries: personal space, touch, privacy.\nTime and energy boundaries: availability, how much is given before it becomes depleting.\nEmotional boundaries: what is and is not acceptable to say to you, and what you are willing to take responsibility for emotionally.\n\nMost people find they are more comfortable with one type than another. Noticing which kind feels hardest for you is a useful starting point for this track."
    },
    {
      "number": 3,
      "title": "A Boundary Versus an Ultimatum",
      "content": "A boundary describes your own action: if this happens, here is what I will do. An ultimatum tries to control someone else action: you must stop doing this.\n\nThis distinction matters because a boundary stays within your own control, which makes it something you can actually follow through on. An ultimatum depends on someone else choosing to comply, which you cannot guarantee.\n\nFor example: if you raise your voice at me, I will leave the conversation is a boundary. You have to stop yelling is closer to a demand, even though both responses come from the same underlying need.",
      "exercise": {
        "name": "Rewrite as a Boundary",
        "purpose": "Practice shifting a demand into a boundary centered on your own action.",
        "instructions": [
          "Think of something you wish someone else would stop doing.",
          "Write it first as a demand directed at them.",
          "Rewrite it as a boundary describing what you will do if it continues."
        ]
      }
    },
    {
      "number": 4,
      "title": "Boundaries Protect, They Do Not Punish",
      "content": "A healthy boundary is about protecting your own wellbeing, not punishing the other person. The tone and intention behind a boundary matters, both for how it lands and for how sustainable it is to maintain.\n\nA boundary set from anger, aimed at making someone feel bad, tends to escalate conflict. A boundary set calmly, aimed at protecting your own capacity, tends to be clearer and easier to hold consistently.\n\nThis does not mean boundaries must always be delivered perfectly calmly. It means the underlying intention is worth checking before setting one."
    },
    {
      "number": 5,
      "title": "Boundaries With People You Love",
      "content": "A common misconception is that boundaries are only needed with difficult or toxic people. In reality, boundaries matter just as much, sometimes more, with people you are close to, precisely because the relationship matters enough to protect long-term.\n\nWithout boundaries, closeness can slide into over-involvement, resentment, or one person consistently absorbing more cost than the other. Boundaries are part of what keeps a close relationship sustainable rather than draining.\n\nSetting a boundary with someone you love is not a sign the relationship is failing. It is often a sign you intend to keep it working."
    },
    {
      "number": 6,
      "title": "You Are Allowed to Have Limits",
      "content": "Underneath most boundary difficulty is a belief that your limits are not a legitimate reason to say no, that only extreme circumstances justify setting one.\n\nIn reality, being tired, needing time alone, disagreeing, or simply not wanting to do something are all legitimate reasons on their own. They do not require further justification to be valid.\n\nThis belief, that ordinary limits count, is often the real shift needed before any specific boundary-setting technique becomes usable.",
      "exercise": {
        "name": "A Limit Without Justification",
        "purpose": "Practice treating an ordinary limit as sufficient on its own.",
        "instructions": [
          "Think of something you recently did not want to do.",
          "Notice any explanation you felt you needed to give.",
          "Try the sentence: I do not want to, without adding a reason, even just internally."
        ]
      }
    },
    {
      "number": 7,
      "title": "Where This Track Is Headed",
      "content": "This module has covered what a boundary actually is, the different kinds that exist, and why ordinary limits are a legitimate basis for one.\n\nThe modules ahead look at why boundaries often feel so difficult despite being reasonable, concrete language for setting one clearly, and how to recognize relationship patterns that consistently work against healthy boundaries."
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '23e203ea-00ce-4c03-9091-338ee7ee4ef2',
  '178ccbb4-cc5e-470f-b3d2-c882f4d70d6a',
  'Why Boundaries Feel So Difficult',
  2,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Fear of Conflict",
      "content": "For many people, the main barrier to setting a boundary is not the words themselves but the anticipated conflict that might follow: anger, an argument, or a tense silence.\n\nThis fear is often based on real past experience, not imagination. If boundaries were met with punishment or conflict earlier in life, avoiding them entirely can feel like the safer option.\n\nIt helps to separate the fear of conflict from the actual likely outcome in a specific relationship. Not every boundary leads to the conflict feared, even when the fear itself is understandable."
    },
    {
      "number": 2,
      "title": "Fear of Disappointing Others",
      "content": "Another common barrier is a strong discomfort with being the source of someone else disappointment, even when the request being declined is entirely reasonable to decline.\n\nThis often comes from a belief that your value is tied to being agreeable or helpful, which makes any no feel like a risk to how you are seen or valued.\n\nIt can help to remember that disappointing someone is not the same as harming them. People can feel disappointed and still be perfectly fine, and still value the relationship."
    },
    {
      "number": 3,
      "title": "Guilt as a Signal, Not a Verdict",
      "content": "Guilt often appears immediately after setting a boundary, even when the boundary was entirely reasonable. This guilt can feel like proof that something wrong was done, but it is more accurately a signal of unfamiliarity, not a verdict on the action itself.\n\nFor someone unused to prioritizing their own needs, almost any act of doing so can trigger guilt at first, simply because it breaks an old pattern.\n\nNoticing this guilt without automatically obeying it, treating it as an expected side effect of change rather than evidence of wrongdoing, makes it easier to tolerate.",
      "exercise": {
        "name": "Guilt Without Obedience",
        "purpose": "Practice noticing guilt without letting it reverse a reasonable decision.",
        "instructions": [
          "Recall a time you felt guilty after saying no.",
          "Ask: was the no actually unreasonable, or just unfamiliar?",
          "Notice that guilt can be present without meaning you did something wrong."
        ]
      }
    },
    {
      "number": 4,
      "title": "Role Patterns From Earlier in Life",
      "content": "Many people learned early, often in their family of origin, a role that did not leave much room for boundaries: the peacekeeper, the responsible one, the one who does not cause trouble.\n\nThese roles can feel like identity rather than habit, which makes stepping outside them feel more threatening than a simple behavior change.\n\nRecognizing a current boundary struggle as an old role still running, rather than a fixed trait, makes it easier to question whether that role is still serving you now."
    },
    {
      "number": 5,
      "title": "Other People Reaction Is Not Always a Fair Test",
      "content": "Sometimes a boundary is tested specifically because the other person benefited from its absence. Pushback in that moment reflects their reaction to losing something, not evidence that the boundary itself was wrong.\n\nThis is a useful distinction: a boundary being met with resistance does not automatically mean it was unreasonable. Sometimes resistance is simply the cost of a long-standing imbalance shifting.\n\nThis does not mean every boundary will be met with resistance. But when it is, it is worth evaluating the boundary on its own merits, not solely on how it was received."
    },
    {
      "number": 6,
      "title": "The Short-Term Versus Long-Term Trade",
      "content": "Avoiding a boundary usually feels better in the short term, less tension, no awkward conversation, and worse in the long term, more resentment, more overextension, and sometimes a relationship that quietly erodes.\n\nSetting a boundary is often the reverse: harder in the short term, more awkward, some discomfort, but better in the long term, more sustainable, more honest.\n\nKeeping this trade-off in mind can make the short-term discomfort of a boundary easier to tolerate, since it is working toward something that matters more.",
      "exercise": {
        "name": "Short-Term, Long-Term",
        "purpose": "Weigh the real trade-off of avoiding versus setting a boundary.",
        "instructions": [
          "Think of a boundary you have been avoiding.",
          "Write the short-term cost of setting it.",
          "Write the long-term cost of continuing to avoid it.",
          "Notice which cost you have been weighing more heavily."
        ]
      }
    },
    {
      "number": 7,
      "title": "It Gets Easier With Practice",
      "content": "Boundary-setting is a skill, and like most skills, it feels most difficult the first few times. Repetition reduces both the anxiety beforehand and the guilt afterward, even when the underlying situation stays the same.\n\nStarting with lower-stakes boundaries, smaller requests, less significant relationships, builds the skill before it is needed in higher-stakes situations.\n\nThe next module moves from why boundaries are hard to practical language for setting one clearly and calmly."
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  'e90b3ecc-7ea7-4b9c-a244-1f1cd225c046',
  '178ccbb4-cc5e-470f-b3d2-c882f4d70d6a',
  'How to Set a Boundary',
  3,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A Simple Structure for Boundaries",
      "content": "A clear boundary often follows a simple structure: name the situation, state your limit, and state what you will do.\n\nFor example: when plans change last minute, I find it hard to adjust, so going forward I will need at least a day of notice.\n\nThis structure keeps the boundary specific and focused on your own action, rather than becoming a broader complaint about the other person character."
    },
    {
      "number": 2,
      "title": "Keeping It Short",
      "content": "Over-explaining a boundary, adding multiple justifications, apologizing repeatedly, can unintentionally signal that the boundary is up for negotiation.\n\nA short, clear statement is usually more effective and easier to hold than a long one. One or two sentences is often enough.\n\nThis can feel uncomfortably blunt at first for someone used to softening every request heavily. Shortness is not rudeness, it is clarity.",
      "exercise": {
        "name": "Shorten It",
        "purpose": "Practice stating a boundary without over-explaining.",
        "instructions": [
          "Write a boundary you need to set, including every justification you would normally add.",
          "Cross out everything except the core statement.",
          "Read the shortened version. Notice if it still makes sense."
        ]
      }
    },
    {
      "number": 3,
      "title": "You Do Not Need Permission",
      "content": "A boundary is a statement, not a request for approval. Phrasing it as a question, is it okay if, invites negotiation over something that does not actually require the other person agreement.\n\nThis does not mean being inflexible or unwilling to discuss. It means the core boundary itself, your own limit, is not something you need someone else to approve before it is valid.\n\nA useful shift: from is it okay if I leave at 9 to I will be heading out at 9."
    },
    {
      "number": 4,
      "title": "Handling Pushback",
      "content": "Pushback after a boundary is common, especially from people used to the previous pattern. A useful technique is calmly repeating the boundary without escalating or over-justifying, sometimes called the broken record approach.\n\nFor example: I understand this is inconvenient, and I still will not be able to do it this time.\n\nThe goal is not winning an argument. It is holding the boundary calmly and consistently, which over time tends to reduce how much pushback occurs.",
      "exercise": {
        "name": "Practice the Repeat",
        "purpose": "Prepare a calm response to likely pushback.",
        "instructions": [
          "Think of a boundary you expect pushback on.",
          "Write one calm sentence you could repeat if pushed.",
          "Practice saying it out loud once."
        ]
      }
    },
    {
      "number": 5,
      "title": "Boundaries Around Time and Energy",
      "content": "Time and energy boundaries are often the hardest to set because they rarely involve one dramatic incident, just a slow accumulation of overextension.\n\nUseful boundary phrases here include: I can help with this part, but not all of it, or I need to step away from this for the rest of the evening.\n\nThese boundaries protect ongoing capacity, not just a single moment, which makes them especially important to set before burnout, not after."
    },
    {
      "number": 6,
      "title": "Boundaries Around Emotional Topics",
      "content": "Emotional boundaries address what you are and are not willing to discuss, or take responsibility for, in a given moment.\n\nFor example: I am not able to talk about this right now, but I want to come back to it later, or that is not something I can take responsibility for fixing.\n\nThese boundaries are not about avoiding emotional closeness. They are about engaging with emotional topics at a pace and depth that remains sustainable for you.",
      "exercise": {
        "name": "An Emotional Boundary",
        "purpose": "Practice language for an emotional topic you find draining.",
        "instructions": [
          "Think of a recurring emotional topic that drains you.",
          "Write one sentence that acknowledges it without taking full responsibility for it.",
          "Keep this phrase ready for next time it comes up."
        ]
      }
    },
    {
      "number": 7,
      "title": "Boundaries Are Maintained, Not Just Set",
      "content": "A boundary set once is rarely enough on its own. Most boundaries need to be reinforced a few times before the new pattern settles, especially in long-standing relationships.\n\nThis is normal, not a sign of failure. Consistency over time is what makes a boundary stick, more than how it was phrased the first time.\n\nThe final module in this track looks at recognizing relationship patterns that consistently work against healthy boundaries, so they can be noticed earlier."
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  'c6f5328f-a247-4991-9555-10dee252e62f',
  '178ccbb4-cc5e-470f-b3d2-c882f4d70d6a',
  'Recognizing Unhealthy Relationship Patterns',
  4,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "A Consistent Pattern, Not a Single Moment",
      "content": "Every relationship has difficult moments. What matters for assessing a relationship overall is the consistent pattern over time, not any single argument or bad day.\n\nA useful question: after a conflict, is there genuine repair, accountability, and change, or does the same pattern repeat without any real shift.\n\nThis distinction separates a normal, imperfect relationship from one with a genuinely unhealthy pattern worth addressing directly."
    },
    {
      "number": 2,
      "title": "One-Sided Effort",
      "content": "A common unhealthy pattern is consistent one-sided effort: one person regularly initiating contact, resolving conflict, accommodating needs, while the other rarely reciprocates.\n\nThis is not the same as temporary imbalance during a hard period for one person, which is normal. It refers to a long-standing pattern where the imbalance is the norm, not the exception.\n\nNoticing this pattern clearly, rather than explaining it away repeatedly, is often the first step toward addressing it."
    },
    {
      "number": 3,
      "title": "Boundary Testing and Erosion",
      "content": "In some relationships, boundaries are repeatedly tested or slowly worn down through guilt, pressure, or persistence, rather than respected once stated.\n\nA single instance of pushback is common and does not necessarily indicate a problem. A consistent pattern of boundaries being ignored, overridden, or punished is a more significant signal worth taking seriously.\n\nHow a person responds to a boundary over time reveals a great deal about how much your needs are genuinely respected in that relationship.",
      "exercise": {
        "name": "Boundary Response Pattern",
        "purpose": "Notice how consistently your boundaries are respected over time.",
        "instructions": [
          "Think of a boundary you have set more than once with the same person.",
          "Notice how they responded each time.",
          "Ask: is this a pattern of respect, or a pattern of erosion?"
        ]
      }
    },
    {
      "number": 4,
      "title": "Walking on Eggshells",
      "content": "A persistent feeling of needing to carefully manage someone else mood, constantly monitoring what might upset them, is a meaningful signal, not an exaggeration.\n\nThis pattern often develops gradually, which can make it hard to notice from inside the relationship. It frequently involves unpredictable reactions that make normal topics feel risky to bring up.\n\nIf this feeling is present consistently, it is worth naming clearly, even just internally, rather than continuing to normalize it as just how this relationship is."
    },
    {
      "number": 5,
      "title": "Confusing Intensity With Closeness",
      "content": "High intensity in a relationship, frequent dramatic conflict followed by equally dramatic reconciliation, can feel like deep connection, but intensity and genuine closeness are not the same thing.\n\nStable, healthy relationships are often calmer than they are intense. Calm does not mean boring or disconnected; it often means safety, consistency, and trust.\n\nThis distinction matters because intensity can be mistaken for passion, when it may actually reflect instability."
    },
    {
      "number": 6,
      "title": "When to Seek Additional Support",
      "content": "Some relationship patterns, particularly those involving control, intimidation, or any form of threat to physical safety, go beyond what boundary-setting alone can address, and deserve additional support from a therapist, counselor, or relevant support service.\n\nIf you recognize any pattern of fear for your safety in a relationship, please reach out to a trusted person or professional rather than navigating it alone; the Get Help page in this app lists further resources.\n\nThis track focuses on boundary skills for everyday relationship patterns. It is not a substitute for safety planning or professional support where a relationship involves real risk."
    },
    {
      "number": 7,
      "title": "Bringing the Track Together",
      "content": "This track has covered what boundaries actually are, why they often feel difficult despite being reasonable, practical language for setting one, and patterns worth recognizing in relationships more broadly.\n\nBoundaries are a skill built through repetition, not a single conversation that fixes everything. Each time a boundary is set and held, even imperfectly, the skill becomes a little more natural.\n\nThe aim throughout has not been to create distance from others, but to build relationships honest and sustainable enough to actually last.",
      "exercise": {
        "name": "One Boundary This Week",
        "purpose": "Carry one concrete boundary skill forward from this track.",
        "instructions": [
          "Identify one boundary you want to set or reinforce this week.",
          "Write it using the structure from this track: situation, limit, action.",
          "Choose a specific moment this week to say it."
        ]
      }
    }
  ]
}'
);
