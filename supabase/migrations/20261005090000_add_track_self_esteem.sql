-- New Library track: Building Self-Esteem. Third track in the Library
-- expansion (see 20261005070000 for shared rationale). CBT/self-compassion
-- informed: what self-esteem actually is, where self-criticism comes from,
-- evidence-based self-worth, and practical self-respect.

INSERT INTO public.tracks (id, name, description, icon, track_outcome_statement, category_tags) VALUES (
  'c616bed9-144d-4f27-9430-61b7dd8dc26a',
  'Building Self-Esteem',
  'A practical look at what self-esteem actually is, where harsh self-judgment comes from, and how to build a steadier, more evidence-based sense of self-worth.',
  'heart',
  'By the end of this track you will understand your own self-criticism more clearly, and have concrete tools for responding to it with evidence and fairness instead of automatic harshness.',
  ARRAY['self-esteem', 'self-worth', 'mental health basics']
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '9266d078-a71b-4ffa-ac33-9915f46cbef4',
  'c616bed9-144d-4f27-9430-61b7dd8dc26a',
  'What Self-Esteem Actually Is',
  1,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Self-Esteem Is Not Confidence",
      "content": "Self-esteem and confidence are often confused, but they are different things.\n\nConfidence is usually tied to a specific skill or situation: confidence in public speaking, confidence at a particular job. Self-esteem is broader, it is the underlying sense of being fundamentally worthwhile, independent of performance in any one area.\n\nSomeone can be highly confident in one domain and still carry low self-esteem overall. This is why achievements alone do not reliably fix low self-esteem, the issue sits underneath specific skills, in how worth itself is judged."
    },
    {
      "number": 2,
      "title": "Where Self-Esteem Comes From",
      "content": "Self-esteem develops over time from many sources: early relationships, how mistakes were responded to growing up, comparisons with others, and repeated self-talk built up over years.\n\nIt is learned, which also means it can be reshaped, though usually slowly and through repeated practice rather than a single insight.\n\nUnderstanding that self-esteem was built, not fixed from birth, is itself useful. It reframes low self-esteem as a pattern that developed, not a permanent fact about who you are."
    },
    {
      "number": 3,
      "title": "Conditional Versus Unconditional Self-Worth",
      "content": "Conditional self-worth ties value to performance: I am worthwhile if I succeed, if I am liked, if I am productive.\n\nThis kind of self-worth is fragile because it depends on circumstances that constantly change. A single failure or setback can feel like evidence against your entire worth.\n\nUnconditional self-worth, by contrast, separates worth as a person from any specific outcome. It does not mean outcomes do not matter. It means they do not determine whether you are fundamentally worthwhile.",
      "exercise": {
        "name": "Spot the Condition",
        "purpose": "Notice where your own self-worth may be conditional.",
        "instructions": [
          "Complete the sentence: I feel good about myself when...",
          "Notice what condition that implies.",
          "Ask: does my worth really depend on that, or is it just one part of my life?"
        ]
      }
    },
    {
      "number": 4,
      "title": "How Low Self-Esteem Shows Up Day to Day",
      "content": "Low self-esteem does not always look like obvious sadness. It often shows up as:\n\nDifficulty accepting compliments.\nOver-apologizing for small things.\nStaying quiet rather than sharing opinions.\nAssuming others do not want to hear from you.\nAvoiding opportunities out of fear of failing visibly.\n\nRecognizing these patterns as signs of self-esteem, rather than just personality or shyness, opens up the possibility of working with them directly."
    },
    {
      "number": 5,
      "title": "Self-Esteem Is Not Arrogance",
      "content": "A common fear is that working on self-esteem means becoming arrogant or self-centered. In practice, the opposite is usually true.\n\nPeople with stable self-esteem tend to need less external validation, compare themselves to others less, and can acknowledge both strengths and flaws without feeling threatened by either.\n\nArrogance often comes from fragile, conditional self-worth that needs constant defending. Stable self-esteem tends to be quieter and more secure, not louder."
    },
    {
      "number": 6,
      "title": "The Comparison Trap",
      "content": "Comparing yourself to others, especially curated versions of other people seen online, is one of the most reliable ways to lower self-esteem.\n\nComparison typically measures your full, complicated internal experience against someone else highlight reel, which is not a fair comparison by design.\n\nNoticing when comparison is happening, and naming it as such, reduces its automatic grip, even without needing to stop comparing altogether.",
      "exercise": {
        "name": "Catch a Comparison",
        "purpose": "Build awareness of automatic comparison and its effect on mood.",
        "instructions": [
          "Notice the next time you compare yourself to someone else.",
          "Name it: I am comparing myself to them right now.",
          "Ask: am I comparing my whole self to their highlight reel?"
        ]
      }
    },
    {
      "number": 7,
      "title": "Where This Track Is Headed",
      "content": "This module has covered what self-esteem actually is and how it differs from confidence or arrogance. The next modules look at where harsh self-criticism tends to come from, how to build self-worth on real evidence rather than mood, and practical ways to treat yourself with more basic respect day to day.\n\nNone of this requires becoming a different person. It involves noticing existing patterns clearly enough to start choosing differently, in small, repeatable ways."
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '7f2bb9a3-fd98-44aa-abd6-79347fbf6676',
  'c616bed9-144d-4f27-9430-61b7dd8dc26a',
  'Where Self-Criticism Comes From',
  2,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Self-Criticism as a Learned Habit",
      "content": "Harsh self-talk is rarely invented from nothing. It is usually learned, often from early messages absorbed from parents, teachers, peers, or wider culture about what counts as acceptable or good enough.\n\nOver time, these external messages can become internalized, repeated by an inner voice long after the original source is gone.\n\nThis does not excuse the content of self-criticism, but it does explain why it can feel so automatic and familiar, almost like a fact rather than an opinion."
    },
    {
      "number": 2,
      "title": "The Misguided Logic of Self-Criticism",
      "content": "A common belief is that self-criticism keeps standards high and prevents complacency. In practice, research links harsh self-criticism more consistently to avoidance, shutdown, and reduced effort, not improved performance.\n\nSelf-criticism often triggers a threat response in the nervous system, the same system activated by external danger. Under threat, the priority shifts to protection, not growth, which tends to reduce motivation rather than sharpen it.\n\nThis is one of the more counterintuitive but well-supported findings in this area: being harder on yourself usually produces worse results, not better ones."
    },
    {
      "number": 3,
      "title": "Perfectionism and Self-Esteem",
      "content": "Perfectionism often looks like high standards, but it frequently functions as a defense against a deeper fear: that anything less than perfect confirms an underlying belief of being not good enough.\n\nThis creates an exhausting standard, since perfect is rarely achievable, which means the underlying fear is rarely fully settled, only temporarily avoided through more effort.\n\nLoosening perfectionism is not about lowering genuine care for quality. It is about separating the quality of the work from the question of your fundamental worth.",
      "exercise": {
        "name": "Good Enough Check",
        "purpose": "Practice separating effort from self-worth.",
        "instructions": [
          "Think of a task you are currently perfecting.",
          "Ask: what would good enough look like here?",
          "Notice any discomfort with that idea.",
          "Consider stopping at good enough this time."
        ]
      }
    },
    {
      "number": 4,
      "title": "The Inner Critic Has a Function",
      "content": "Even harsh self-criticism usually has an underlying intention, often protection from disappointment, rejection, or failure, even though its methods tend to backfire.\n\nRather than trying to silence the inner critic entirely, it can help to acknowledge its underlying concern directly: I understand you are trying to protect me from failing, but this approach is not helping.\n\nThis shifts the relationship from fighting the inner critic to redirecting its intention toward something more useful."
    },
    {
      "number": 5,
      "title": "Shame Versus Guilt",
      "content": "Guilt says I did something wrong. Shame says I am something wrong.\n\nGuilt can motivate repair and change, since it is tied to a specific action. Shame tends to produce avoidance and withdrawal, since it attacks identity itself, which feels harder to fix.\n\nMuch harsh self-criticism is shame-based rather than guilt-based. Learning to notice the difference, and redirecting shame-based thoughts toward the specific, workable action underneath them, is a useful skill.",
      "exercise": {
        "name": "Guilt or Shame",
        "purpose": "Identify whether a self-critical thought is about behavior or identity.",
        "instructions": [
          "Notice a recent self-critical thought.",
          "Ask: is this about something I did, or about who I am?",
          "If about identity, try rewriting it as a specific, workable action instead."
        ]
      }
    },
    {
      "number": 6,
      "title": "Who Is This Voice Actually Serving",
      "content": "It can help to ask directly: has this inner critical voice actually made my life better. Has it led to more connection, more risk-taking, more genuine growth, or has it mostly led to avoidance, anxiety, and exhaustion.\n\nFor most people, the honest answer is that harsh self-criticism has cost more than it has delivered, even though it can feel protective in the moment.\n\nThis question is not meant to produce guilt about having a critical inner voice. It is meant to open the possibility that a different internal approach might actually work better."
    },
    {
      "number": 7,
      "title": "Moving Toward Something More Useful",
      "content": "Understanding where self-criticism comes from does not make it disappear immediately. But it does create space to respond differently, rather than automatically believing and obeying every harsh thought.\n\nThe next module focuses on building self-worth from actual evidence, a more stable foundation than mood or self-criticism alone.",
      "exercise": {
        "name": "Notice the Pattern",
        "purpose": "Build awareness of your own self-criticism pattern before shifting it.",
        "instructions": [
          "Over the next day, notice each time you criticize yourself internally.",
          "Briefly note what triggered it.",
          "Do not try to stop it yet, just observe the pattern."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '38b8baad-ca76-4998-ac74-614f763be469',
  'c616bed9-144d-4f27-9430-61b7dd8dc26a',
  'Evidence-Based Self-Worth',
  3,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "Building Worth on Evidence, Not Mood",
      "content": "Self-esteem built only on mood is unstable, because mood changes constantly and for reasons unrelated to actual worth.\n\nA more stable approach is building self-worth on accumulated evidence: specific moments, actions, and qualities that can be pointed to directly, rather than a general feeling that shifts day to day.\n\nThis is similar to how a thought record works for anxious or depressive thoughts: checking a feeling against real, specific evidence, rather than accepting the feeling as automatically accurate."
    },
    {
      "number": 2,
      "title": "Keeping a Record of Evidence",
      "content": "A simple but effective practice is keeping an ongoing record of moments that contradict the inner critic: a kind thing you did, a problem you solved, a moment of courage, a compliment someone gave you.\n\nThis is not about proving you are perfect. It is about building a factual counterbalance to a mind that tends to notice and remember negative evidence far more easily than positive evidence.\n\nOver weeks, this record becomes real, specific material to draw on when self-doubt gets loud.",
      "exercise": {
        "name": "Start an Evidence List",
        "purpose": "Build a factual record of self-worth to counter automatic self-doubt.",
        "instructions": [
          "Start a note or page titled Evidence.",
          "Add one specific thing from today: something you did well, handled, or were told.",
          "Keep adding one entry most days.",
          "Reread it on days self-doubt feels strong."
        ]
      }
    },
    {
      "number": 3,
      "title": "Strengths Are Often Invisible to Their Owner",
      "content": "Many people struggle to name their own strengths, not because they lack them, but because qualities that come naturally tend to feel unremarkable to the person who has them.\n\nA pattern worth noticing: if something is easy for you but others frequently comment on it or ask for your help with it, that is often a real strength, even if it does not feel special from the inside.\n\nStrengths do not need to be rare or extraordinary to count. Reliability, patience, humor, and attentiveness are all genuine strengths, often underrated precisely because they are quiet."
    },
    {
      "number": 4,
      "title": "Separating Mistakes From Worth",
      "content": "A single mistake is a single event. It is not a verdict on overall worth, even though it can feel that way in the moment, especially for someone with a strong inner critic.\n\nA useful practice after a mistake: name the specific thing that went wrong, separate from any broader statement about character. I made an error in this report is different from I am incompetent, even if both thoughts appear at the same time.\n\nThe first statement is workable and specific. The second is neither true nor useful, and tends to block the kind of calm problem-solving that actually fixes mistakes.",
      "exercise": {
        "name": "Separate the Mistake",
        "purpose": "Practice distinguishing a specific error from a global self-judgment.",
        "instructions": [
          "Think of a recent mistake.",
          "Write the specific, factual version: what exactly happened.",
          "Notice any broader self-judgment attached to it.",
          "Cross out the broader judgment, keep only the specific fact."
        ]
      }
    },
    {
      "number": 5,
      "title": "Worth Is Not Earned Through Productivity",
      "content": "Many people, especially in achievement-focused environments, come to equate worth with output: what was accomplished today, how productive the week was.\n\nThis framework leaves no room for rest, illness, or simply being a person rather than a producer. It also means worth becomes unstable the moment productivity drops, which happens to everyone eventually.\n\nWorth that depends entirely on output is worth that can be lost on a bad day. A more stable foundation includes who you are, not only what you produce."
    },
    {
      "number": 6,
      "title": "Receiving Positive Feedback",
      "content": "Low self-esteem often makes it difficult to accept compliments or positive feedback, either deflecting it, explaining it away, or dismissing it outright.\n\nThis habit, while understandable, actively blocks one of the main sources of evidence that could help build more stable self-worth over time.\n\nA small, practical skill is simply saying thank you to a compliment without adding a qualifier or correction, even when it feels uncomfortable at first.",
      "exercise": {
        "name": "Just Say Thank You",
        "purpose": "Practice receiving positive feedback without deflecting it.",
        "instructions": [
          "The next time someone compliments you, pause before responding.",
          "Say only thank you, with no qualifier or correction.",
          "Notice any discomfort, and let it pass without acting on it."
        ]
      }
    },
    {
      "number": 7,
      "title": "A Steadier Foundation",
      "content": "Evidence-based self-worth will not eliminate self-doubt entirely, and it does not need to. The goal is a steadier foundation underneath the doubt, one built on specific, real evidence rather than mood or an inherited critical voice.\n\nThe final module in this track turns to practical, daily ways of treating yourself with the basic respect this foundation deserves.",
      "exercise": {
        "name": "Review Your Evidence",
        "purpose": "Reconnect with accumulated evidence of your own worth.",
        "instructions": [
          "Reread your Evidence list from earlier this module.",
          "Choose one entry that still feels meaningful.",
          "Notice how it feels to see it written down."
        ]
      }
    }
  ]
}'
);

INSERT INTO public.modules (id, track_id, title, order_index, status, time_anchor, content_text) VALUES (
  '79b9c61d-a328-435d-8e15-52984c183c79',
  'c616bed9-144d-4f27-9430-61b7dd8dc26a',
  'Treating Yourself Like Someone You Respect',
  4,
  'published',
  'anytime',
  '{
  "format": "lessons",
  "lessons": [
    {
      "number": 1,
      "title": "The Friend Test",
      "content": "A simple, reliable check for self-talk: would you say this exact sentence to a friend in the same situation.\n\nMost people find a sharp gap between how they speak to others and how they speak to themselves internally. This gap is worth taking seriously, since it suggests the harshness is not really about fairness or accuracy, it is a habit applied unevenly.\n\nUsing the friend test regularly, even just mentally, is one of the simplest ways to catch and soften harsh self-talk in the moment."
    },
    {
      "number": 2,
      "title": "Setting Boundaries as Self-Respect",
      "content": "Self-respect often shows up in small, practical decisions: saying no to something you do not have capacity for, asking for what you need, or ending a conversation that has become disrespectful.\n\nThese choices can feel uncomfortable, especially for someone used to prioritizing others comfort over their own needs. But each one reinforces a quiet message: my needs count too.\n\nBoundaries are covered in more depth in a separate track, but their connection to self-esteem is direct: how you let others treat you is shaped by how you believe you deserve to be treated.",
      "exercise": {
        "name": "One Small Boundary",
        "purpose": "Practice self-respect through a small, concrete action.",
        "instructions": [
          "Identify one small thing you have been reluctantly agreeing to.",
          "Consider saying no, or asking for an adjustment, just this once.",
          "Notice how it feels, regardless of the outcome."
        ]
      }
    },
    {
      "number": 3,
      "title": "Taking Care of Basic Needs",
      "content": "Self-esteem is also expressed through how consistently basic needs are met: eating regularly, getting enough rest, moving the body, and attending to health concerns rather than ignoring them.\n\nNeglecting these needs is sometimes a quiet form of self-criticism in action, treating your own needs as less important or less urgent than everyone else.\n\nMeeting basic needs is not indulgent. It is a direct, practical expression of believing you are worth taking care of."
    },
    {
      "number": 4,
      "title": "Allowing Yourself to Take Up Space",
      "content": "Low self-esteem often shows up as shrinking: speaking quietly, avoiding eye contact, apologizing for existing in a shared space, or staying silent rather than sharing an opinion.\n\nThese habits can feel like politeness, but they often reflect an underlying belief that your presence, voice, or needs are somehow less valid than others.\n\nTaking up a reasonable, ordinary amount of space, speaking at a normal volume, sharing an opinion when relevant, is not arrogance. It is treating yourself as an equal participant rather than a guest who should apologize for being there.",
      "exercise": {
        "name": "Share One Opinion",
        "purpose": "Practice taking up reasonable space in a conversation.",
        "instructions": [
          "In your next conversation, notice an opinion you would normally keep quiet.",
          "Share it, briefly and without over-explaining.",
          "Notice what happens, likely far less than feared."
        ]
      }
    },
    {
      "number": 5,
      "title": "Celebrating Without Minimizing",
      "content": "A common habit is immediately minimizing an achievement: it was nothing, anyone could have done it, I just got lucky.\n\nThis reflex, while often automatic, actively erodes the evidence base for self-worth covered earlier in this track. Each minimized achievement is a missed opportunity to build real, factual self-respect.\n\nAcknowledging an achievement clearly, without needing to inflate it either, is a skill worth practicing deliberately."
    },
    {
      "number": 6,
      "title": "Surrounding Yourself With Respect",
      "content": "Self-esteem is shaped not only by internal self-talk but by the people regularly present in your life. Relationships that consistently involve criticism, dismissal, or disrespect make it harder to sustain a stable sense of worth, regardless of internal work.\n\nThis does not mean every difficult relationship must end. It means it is worth noticing which relationships tend to reinforce your worth and which tend to undermine it, and weighing that honestly.\n\nSelf-respect includes choosing, where possible, to spend more time around people who treat you the way you are learning to treat yourself."
    },
    {
      "number": 7,
      "title": "Bringing the Track Together",
      "content": "This track has covered what self-esteem actually is, where harsh self-criticism tends to come from, how to build self-worth on real evidence, and practical, daily ways to treat yourself with basic respect.\n\nSelf-esteem built this way tends to be slow but durable, less dependent on a good day or a single achievement, and more resistant to the setbacks that are a normal part of life.\n\nNone of this requires silencing self-doubt completely. It means building something steadier alongside it, so doubt no longer gets the only vote.",
      "exercise": {
        "name": "One Commitment Forward",
        "purpose": "Choose a concrete practice to continue beyond this track.",
        "instructions": [
          "Review the ideas across all four modules in this track.",
          "Choose one practice to continue: the evidence list, the friend test, or a boundary.",
          "Write down why this one matters most to you right now."
        ]
      }
    }
  ]
}'
);
