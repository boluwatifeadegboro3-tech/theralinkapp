import type { LibraryGuide, LibraryGuideCategory } from './libraryGuides';
import TOPIC_DETAILS from './wellbeingTopicDetails.json';

type TopicDetail = { references?: string[]; summary: string; sections: { heading: string; body: string }[] };
const DETAILS = TOPIC_DETAILS as Record<string, TopicDetail>;

export interface WellbeingArea {
 id: string; title: string; category: LibraryGuideCategory; topics: { title: string; body: string }[]; support: string; references: string[];
}

/** Authored educational orientation, not diagnosis or an assertion of clinical review. */
export const HUMAN_WELLBEING_MAP: WellbeingArea[] = [
  {
    "id": "anxiety-fear",
    "title": "Anxiety, fear and worry",
    "category": "anxiety",
    "topics": [
      {
        "title": "Worry and uncertainty",
        "body": "Worry tries to prepare you for what might happen. Preparation produces a decision or action; worry often returns to the same question without new information. Ask whether there is a specific problem you can influence today. An unanswered question can remain unanswered for now. This does not mean pretending that money, health or safety concerns are imaginary. It means separating a real difficulty from the extra work of rehearsing every possible outcome."
      },
      {
        "title": "Social and performance anxiety",
        "body": "Being watched or evaluated can make attention turn inward: monitoring your voice, face, hands and every word. That monitoring may make a conversation harder. In a safe, low-stakes interaction, bring attention to what the other person is saying instead of checking how you appear. Avoid turning a conversation into a test of whether you seemed perfectly confident. Confidence and discomfort can exist together; you do not have to eliminate nerves to participate."
      },
      {
        "title": "Panic and physical sensations",
        "body": "Anxiety can produce a racing heart, trembling, dizziness and stomach changes. These sensations can feel alarming, especially when you begin watching for them. Gentle natural breathing and orienting to the room may be more comfortable than taking large forced breaths. New chest pain, fainting or severe breathlessness should not be assumed to be anxiety: seek medical assessment. If panic repeats, a professional can help you understand the pattern and choose an appropriate treatment."
      },
      {
        "title": "Health fears and repeated reassurance",
        "body": "Checking symptoms and asking for reassurance can give brief relief while making uncertainty harder to tolerate later. Appropriate medical care is different from repeatedly seeking certainty after an assessment. Agree a clear follow-up plan with a clinician rather than ignoring symptoms or repeatedly searching online. For anxiety about leaving home, safety or death, work at your pace with support. Self-help must not ask you to enter danger or dismiss a genuine health concern."
      }
    ],
    "support": "If fear is shrinking your life, disrupting sleep or causing repeated panic, speak to a qualified clinician. Evidence-based treatment can be tailored to the type of anxiety; this collection does not diagnose it.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "NICE CG113. Generalised anxiety disorder and panic disorder in adults."
    ]
  },
  {
    "id": "thought-patterns",
    "title": "Overthinking and thought patterns",
    "category": "thinking",
    "topics": [
      {
        "title": "Replaying conversations and regret",
        "body": "Rumination revisits the same event, often asking why you said something or what it means about you. Reflection is different: it identifies something useful and eventually stops. Try distinguishing what happened from what you are assuming. A short reply is an observable fact; being hated is an interpretation. If a repair is genuinely needed, choose a proportionate one. Replaying the scene for hours is not a more complete apology."
      },
      {
        "title": "What-if thinking and catastrophising",
        "body": "A possible outcome is not automatically the likely outcome. When your mind builds a worst-case story, consider what you know, what remains unknown and what you could do if the difficulty actually arose. The goal is not to replace every negative thought with optimism. It is to restore proportion and make room for more than one outcome. You can acknowledge a risk without mentally living through it all day."
      },
      {
        "title": "Analysis paralysis and second-guessing",
        "body": "Some choices cannot offer certainty before you make them. More research eventually stops changing the decision and starts delaying it. Separate reversible choices from those with significant consequences. For a reversible choice, define a reasonable amount of information, select an option and arrange a review later. Important legal, financial or medical decisions deserve appropriate advice. Choosing a stopping point is not careless when you have already gathered what you need."
      },
      {
        "title": "Intrusive thoughts and mental checking",
        "body": "An unwanted thought is not a wish, prediction or confession. Repeatedly checking whether it reveals something about you can give it more attention. You do not have to debate the thought or prove your character each time it appears. If thoughts come with time-consuming rituals, repeated checking or avoidance, seek assessment for the pattern rather than diagnosing yourself. OCD treatment is specialised; reassurance loops and unplanned exposure tasks are not a substitute."
      }
    ],
    "support": "Talk to a therapist if loops take up hours, rituals expand or unwanted thoughts cause substantial distress. CBT, metacognitive approaches or specialist OCD treatment may be relevant after assessment.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "NICE CG31. Obsessive-compulsive disorder and body dysmorphic disorder."
    ]
  },
  {
    "id": "low-mood",
    "title": "Depression, low mood and emotional heaviness",
    "category": "mood",
    "topics": [
      {
        "title": "Sadness, emptiness and numbness",
        "body": "Low mood can feel like sadness, but it can also feel flat, irritable or disconnected. Not everyone cries or can explain a cause. Describe the experience in your own words before deciding what it means. Recent change, illness, grief and ongoing pressure can all matter, but none should be inferred from one feeling. Emotional numbness deserves care rather than a demand to feel grateful or look on the bright side."
      },
      {
        "title": "Energy, motivation and getting through the day",
        "body": "When ordinary tasks feel heavy, reduce their size and protect basic needs. Eating something accessible, opening the curtains or asking for practical help can be an appropriate step. Behavioural activation involves choosing manageable activities and observing their effects, not forcing yourself to stay busy. If you cannot get out of bed, this is information to share with a clinician, not proof that you need more discipline."
      },
      {
        "title": "Losing enjoyment and feeling disconnected",
        "body": "Enjoyment may return unevenly. A familiar activity might feel neutral rather than pleasurable at first, and that does not make the attempt pointless. Consider activities that provide connection, comfort or a sense of usefulness rather than expecting instant happiness. Record what actually happened if you want to notice change. Do not turn a lack of improvement after one activity into a verdict on whether recovery is possible."
      },
      {
        "title": "Hopelessness and feeling like a burden",
        "body": "The feeling that nothing matters or that others would be better without you can become convincing during depression. It deserves human support, not a debate with an app. You can say directly that you are struggling and need someone to stay with you. If you might harm yourself or cannot stay safe, use Get help and contact local emergency or crisis support. Do not wait to finish a programme."
      }
    ],
    "support": "Persistent low mood, loss of interest or difficulty functioning warrants professional assessment. Urgent safety concerns follow the dedicated Get help pathway, not an AI conversation alone.",
    "references": [
      "NICE NG222. Depression in adults: treatment and management."
    ]
  },
  {
    "id": "stress-overwhelm",
    "title": "Stress, pressure and overwhelm",
    "category": "pressure-and-overload",
    "topics": [
      {
        "title": "Too much to hold at once",
        "body": "Overload can make every demand feel equally urgent. Working memory has limits; it is harder to compare options when you are exhausted. Put the demands somewhere visible and separate what genuinely needs attention from what is simply loud. One useful step can be cancelling, delegating or reducing a demand rather than completing it faster. A plan that ignores capacity is not a kinder plan."
      },
      {
        "title": "Work, study and family pressure",
        "body": "Pressure is not only a thinking problem. Deadlines, unsafe workloads, exams and caring responsibilities may be real. Ask what adjustments are available and who can share responsibility. A manager, tutor or family member may need concrete information about what you can and cannot manage. Calming exercises can support you while you seek changes; they should not be used to make an unreasonable situation acceptable."
      },
      {
        "title": "Decision fatigue and constant urgency",
        "body": "Many small decisions can use up attention before an important one arrives. Simple defaults may help with repeated low-stakes choices. For a task that feels urgent, identify the actual deadline, likely consequence of waiting and whose responsibility it is. A notification is not automatically an emergency. Giving yourself permission to respond later can protect attention without ignoring something important."
      },
      {
        "title": "Accumulated stress and lack of downtime",
        "body": "Recovery needs room in ordinary life, not only a holiday after exhaustion. Consider sensory quiet, a clear stopping time or a period without being available to everyone. Rest is not an additional performance goal. If a break does not help, investigate the demands and any physical health factors rather than assuming you rested incorrectly. Support and practical changes may be needed alongside self-care."
      }
    ],
    "support": "Seek practical and professional support if pressure is affecting your health or basic functioning. Financial, workplace and caregiving problems may need specialist advice as well as emotional support.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.",
      "World Health Organization (2020). Doing What Matters in Times of Stress."
    ]
  },
  {
    "id": "perfectionism",
    "title": "Productivity pressure and perfectionism",
    "category": "pressure-and-overload",
    "topics": [
      {
        "title": "Fear of failure and proving yourself",
        "body": "Perfectionism can make a task feel like a test of your worth. The cost is often avoidance, overworking or never feeling finished. Separate standards that help the task from rules that punish the person. A rough draft is not the same as a final submission; learning requires versions that are incomplete. You can care about quality without requiring every attempt to prove you are enough."
      },
      {
        "title": "Procrastination and unfinished-task guilt",
        "body": "Avoidance often relieves discomfort briefly and increases pressure later. Before calling yourself lazy, ask whether the barrier is uncertainty, fear, fatigue, missing resources or a task that is too large. Choose a concrete starting action and a stopping point. An unfinished task is information about a plan, not a moral failure. Sometimes the useful response is renegotiating the task rather than pushing harder."
      },
      {
        "title": "Feeling behind and unrealistic timelines",
        "body": "The idea that life must be settled by a certain age often ignores money, health, family duties and opportunity. Comparison shows another person’s visible outcome, not the conditions that made it possible. Ask whether the goal is yours and whether its pace fits your present circumstances. You can want change without describing your current life as a failure. A different timeline is not evidence of less potential."
      },
      {
        "title": "Rest guilt and all-or-nothing effort",
        "body": "Rest does not need to be earned through exhaustion. All-or-nothing rules can make a missed day become an abandoned plan. Define a smaller version for limited-capacity days and allow recovery days with no task at all. Useful consistency includes adjustment; it does not mean doing the same amount regardless of illness or stress. Missing a step is not a debt that must be repaid."
      }
    ],
    "support": "If rigid standards lead to compulsive overwork, panic, disordered eating or self-punishment, seek qualified support rather than a stricter routine.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "Shafran, R., Cooper, Z. & Fairburn, C. G. (2002). Clinical perfectionism. Behaviour Research and Therapy, 40, 773–791."
    ]
  },
  {
    "id": "emotional-regulation",
    "title": "Emotions and emotional regulation",
    "category": "emotions",
    "topics": [
      {
        "title": "Naming mixed and hard-to-describe feelings",
        "body": "You can feel relief and sadness together, or anger with fear underneath it. Naming one emotion is a starting point, not a demand to simplify the whole experience. Notice sensations, thoughts and urges separately. A tight jaw may accompany frustration but does not prove its cause. Plain words such as unsettled, flat or not myself are valid when more precise labels do not fit."
      },
      {
        "title": "Strong feelings and urges",
        "body": "An emotion can arrive with an urge to shout, withdraw, check or act quickly. The urge is not an instruction. If it is safe, create a little space before acting: put down the phone, step away from conflict or ask for a pause. Choose support that suits your body; forceful breathing and cold exposure are not necessary. Safety comes first when you feel at risk of hurting yourself or someone else."
      },
      {
        "title": "Shame, guilt, envy and disappointment",
        "body": "Difficult emotions are not evidence of being a bad person. Guilt may point toward a repair, while shame often turns an event into a label about the whole self. Envy can indicate a longing without requiring resentment toward someone else. Describe the facts and consider a proportionate response. Feeling disappointed does not mean you must immediately change the feeling or justify it."
      },
      {
        "title": "Suppression, expression and repair",
        "body": "Suppressing every feeling can make it harder to understand what you need, but expressing everything immediately can create harm. Aim for an honest, safe expression at a suitable time. Describe the feeling and request without accusing the other person of causing your entire inner state. If you reacted sharply, repair the specific action without using your emotion as an excuse or condemning yourself."
      }
    ],
    "support": "Frequent intense swings, unsafe urges or substantial relationship disruption deserve professional assessment. Skills can help, but this collection does not determine a diagnosis.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "self-worth",
    "title": "Self-esteem, identity and confidence",
    "category": "self-esteem",
    "topics": [
      {
        "title": "Self-doubt and harsh inner rules",
        "body": "An internal criticism can feel factual because it is familiar. Ask what the statement actually describes: one mistake, someone’s opinion or a lifelong rule you were taught. Fair language need not be enthusiastically positive. I struggled with this today is more precise than I am useless. Accountability and kindness can coexist without requiring you to approve of every decision you make."
      },
      {
        "title": "Approval, validation and compliments",
        "body": "Wanting acceptance is human. It becomes costly when every decision depends on someone else confirming that you are okay. Practice noticing your own view before seeking another opinion. Receiving a compliment does not require agreeing completely; a simple thank you can be enough. You do not need to list flaws to balance it. External approval can be welcome without becoming your only source of direction."
      },
      {
        "title": "Comparison and imposter feelings",
        "body": "Seeing someone else’s confidence gives you little information about their doubts, resources or experience. Imposter feelings often turn ordinary learning into evidence that you do not belong. Identify the specific skill or support you need instead of judging your whole identity. Ask clear questions and allow yourself to be new. Belonging is not reserved for people who never need help."
      },
      {
        "title": "Self-respect and being yourself",
        "body": "Self-respect can include taking your needs seriously, acknowledging limits and choosing relationships in which you do not have to disappear. Identity can change with life transitions, culture and new understanding. You do not have to declare a final version of yourself. When openness could bring discrimination or danger, privacy is a valid protective choice rather than a failure of confidence."
      }
    ],
    "support": "Seek affirming support if shame, worthlessness or rejection is affecting your daily life or safety. Your worth is not calculated from your achievements or app activity.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "relationships-love",
    "title": "Relationships, dating and love",
    "category": "relationships",
    "topics": [
      {
        "title": "Dating, rejection and uncertainty",
        "body": "Early connection often leaves unanswered questions. Notice the difference between uncertainty and evidence of mistreatment. A delayed reply alone cannot tell you someone’s motives. Consider what communication you need and whether the relationship can offer it. Rejection can hurt without proving that you are unlovable. You are allowed to step away from a situation that repeatedly leaves your needs unclear."
      },
      {
        "title": "Trust, jealousy and attachment",
        "body": "Attachment ideas can describe tendencies, but they should not label every partner or predict a relationship’s future. Jealousy is a feeling; surveillance and control are choices with consequences. Discuss specific agreements rather than seeking unlimited access to someone’s phone or whereabouts. Trust develops through consistent behaviour and honest boundaries, not through an app assigning a style to either person."
      },
      {
        "title": "Communication, conflict and repair",
        "body": "Describe what happened, how it affected you and what you are asking for. A request is clearer than a claim that the other person always or never behaves a certain way. During a safe disagreement, a time-limited pause may help. Agree when to return rather than disappearing indefinitely. Repair means acknowledging a specific harm and changing behaviour, not just asking the other person to stop being upset."
      },
      {
        "title": "Breakups, betrayal and letting go",
        "body": "Relationship loss can include grief, relief, anger and self-doubt at the same time. Practical boundaries around contact and social media may protect space to recover. You do not have to forgive, reconcile or find a lesson immediately. If a relationship involves coercion, threats or violence, prioritise specialist safety support; communication exercises and couples work are not a substitute for protection."
      }
    ],
    "support": "Individual or relationship therapy may help with recurring difficulties. Where there is abuse or coercion, choose specialist support and safety planning rather than joint confrontation.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "family-childhood",
    "title": "Family and childhood",
    "category": "relationships",
    "topics": [
      {
        "title": "Old roles and parental expectations",
        "body": "Family contact can bring back a familiar role: the capable one, the quiet one or the person who keeps the peace. That role may once have protected you without fitting your adult needs now. Notice the expectation before deciding whether to accept it. You can value your family and still disagree with their hopes for your work, relationships or lifestyle."
      },
      {
        "title": "Emotional neglect and parentification",
        "body": "Some children learn to manage adults’ emotions or responsibilities before they have support for their own. In adulthood, that can make asking for help feel unfamiliar. This possibility should be explored with care rather than assumed from being responsible. What you need now matters regardless of the label. You do not have to prove that childhood was bad enough before seeking support."
      },
      {
        "title": "Conflict, siblings and difficult dynamics",
        "body": "A disagreement may involve different memories, loyalties and power. Focus on the specific interaction and what you can control rather than diagnosing a relative. Decide which topics, visits or requests you can manage. When conflict is unsafe, a direct boundary conversation may not be the best first step. Confidential advice and a practical exit plan can be more appropriate."
      },
      {
        "title": "Distance, guilt and cultural obligations",
        "body": "Family obligations can carry personal, cultural and financial meaning. A boundary does not need to deny those values. Consider a limit that reflects both care and capacity, such as a predictable call time or a contribution you can afford. Guilt may persist even when a limit is reasonable. You do not have to resolve every family member’s feelings before protecting your own wellbeing."
      }
    ],
    "support": "A therapist can help explore family experiences without forcing confrontation or retelling. If there is abuse or risk, use confidential specialist support.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "friendships",
    "title": "Friendships, social life and belonging",
    "category": "loneliness",
    "topics": [
      {
        "title": "Making and maintaining friendships",
        "body": "Friendship often grows through repeated ordinary contact rather than instant deep disclosure. Shared activities provide a natural reason to meet again. Consider a small invitation with an easy way to decline. People have different capacities and rhythms; a quiet period is not automatically rejection. The goal is reciprocal connection, not collecting contacts or proving that everyone likes you."
      },
      {
        "title": "Exclusion and feeling like an outsider",
        "body": "Being left out hurts, and sometimes exclusion is real. Separate what you observed from what you are guessing, without dismissing mistreatment. You can ask for clarity or choose a different setting. Belonging should not require changing every part of yourself. If a group consistently demeans you, the useful response may be protection and another community rather than more self-improvement."
      },
      {
        "title": "One-sided friendships and boundaries",
        "body": "Consider the pattern across time: who initiates, listens and makes room for the other person’s needs? A temporarily uneven friendship during illness or stress differs from a persistent expectation that you provide everything. Express a specific need and observe the response. You can reduce effort without announcing a dramatic ending. Boundaries help you decide how to participate, not force reciprocity."
      },
      {
        "title": "Drifting apart and friendship loss",
        "body": "A friendship can change without a clear argument or anyone being at fault. Grief may be difficult when others do not recognise the loss. You can value what the friendship was while accepting that its current shape is different. Reaching out once, marking the loss privately or investing in another connection are options, not instructions. There is no requirement to replace someone quickly."
      }
    ],
    "support": "If isolation or rejection is affecting your health, seek support from a trusted person, community service or therapist. Persistent bullying deserves protection, not self-blame.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "Hawkley, L. C. & Cacioppo, J. T. (2010). Loneliness matters. Annals of Behavioral Medicine, 40, 218–227."
    ]
  },
  {
    "id": "trauma-recovery",
    "title": "Trauma, painful experiences and recovery",
    "category": "trauma-informed",
    "topics": [
      {
        "title": "Safety and present-day choice",
        "body": "Trauma-informed support begins with choice, not with asking you to tell the whole story. You can keep your eyes open, change position, stop an exercise or decline a question. A reminder may produce a strong response without meaning you are currently in danger, but real danger must not be dismissed. First consider the actual environment and whether practical safety support is needed."
      },
      {
        "title": "Triggers, hypervigilance and body responses",
        "body": "A trigger is a reminder that can activate a response associated with a painful experience. It may be a sound, date, smell or interaction. Not every strong reaction proves trauma, and you do not need to identify an exact cause to ask for care. If comfortable, orient to a few ordinary things in the present. Avoid intentionally seeking triggering material or treating distress as a test to pass."
      },
      {
        "title": "Dissociation, flashbacks and feeling far away",
        "body": "Feeling disconnected or as though a memory is happening now can be frightening. Gentle orientation, a familiar object or a trusted person may support you. Do not force eyes-closed visualisation or detailed retelling. If grounding increases distress, stop and seek another form of support. New confusion, loss of consciousness or other concerning symptoms may also require medical assessment rather than being labelled as dissociation."
      },
      {
        "title": "Trust, shame and professional recovery",
        "body": "Shame after mistreatment does not establish responsibility for what happened. Rebuilding trust can be gradual and include clear limits about what you share. Trauma-focused treatments should be delivered by appropriately qualified professionals, at a pace agreed with you. This collection provides orientation and present-focused support, not exposure therapy or memory processing. Learning about trauma does not oblige you to begin treatment immediately."
      }
    ],
    "support": "Trauma processing and specialist exercises require qualified oversight. Seek professional assessment for repeated flashbacks, nightmares or impaired functioning; use Get help if unsafe.",
    "references": [
      "SAMHSA (2014). SAMHSA's Concept of Trauma and Guidance for a Trauma-Informed Approach.",
      "NICE NG116. Post-traumatic stress disorder."
    ]
  },
  {
    "id": "grief-loss",
    "title": "Grief, loss and change",
    "category": "grief",
    "topics": [
      {
        "title": "Bereavement and continuing bonds",
        "body": "Grief does not require a fixed sequence of stages. You may move between remembering the loss and attending to ordinary life, sometimes within the same hour. A continuing bond through a ritual, memory or value can be meaningful without preventing adjustment. Feeling okay for a while is not betrayal. The right way to remember someone depends on your relationship, culture and preferences."
      },
      {
        "title": "Pet, friendship and relationship loss",
        "body": "Some losses are minimised by others even though they affect daily life deeply. Losing a pet, friendship, relationship or hoped-for future can involve grief. You do not need to compare the loss with someone else’s before acknowledging it. Practical changes may be painful reminders. Give yourself room to explain what has changed to a person who can listen without ranking your experience."
      },
      {
        "title": "Anticipatory grief and mixed feelings",
        "body": "Grief can begin before a death or another expected loss. You may feel sadness, worry, irritation, exhaustion or relief, and those feelings do not measure how much you care. Consider support for the practical situation as well as emotional space. You do not have to spend every moment preparing yourself. Time away from the subject can be part of coping rather than avoidance."
      },
      {
        "title": "Waves, anniversaries and life after loss",
        "body": "A date, song or ordinary place may bring grief back after a steadier period. That does not mean recovery has failed. Plan support around known difficult dates if that feels useful, while leaving room to change the plan. Moving forward need not mean forgetting. If grief substantially prevents you from functioning or you feel unable to stay safe, seek professional or urgent support."
      }
    ],
    "support": "Bereavement support can help at any stage. There is no timetable you must meet; persistent severe disruption deserves an individual assessment.",
    "references": [
      "Stroebe, M. & Schut, H. (1999). The dual process model of coping with bereavement. Death Studies, 23, 197–224."
    ]
  },
  {
    "id": "sleep-rest",
    "title": "Sleep and rest",
    "category": "sleep",
    "topics": [
      {
        "title": "Difficulty falling asleep",
        "body": "Trying harder to sleep can increase frustration and alertness. A gentle wind-down and a reasonably steady waking time may support sleep, but not everyone controls their schedule. If lying awake is becoming a struggle, consider a quiet activity elsewhere and return when sleepy if it is safe and accessible. Avoid watching the clock as a test of whether you are doing sleep correctly."
      },
      {
        "title": "Night waking and racing thoughts",
        "body": "Thoughts can feel louder at night when distractions are fewer. Important worries may be better considered earlier with a specific next step, rather than solved in bed. A brief written reminder can let you postpone planning without pretending the concern does not matter. Night waking is not automatically a sign of failure. If symptoms are persistent, assessment can identify appropriate support."
      },
      {
        "title": "Nightmares, fear and night-time loneliness",
        "body": "Fear of sleep or repeated nightmares needs a different approach from ordinary sleep-habit advice. Orient to where you are after waking and choose support that feels safe. Do not force yourself into a distressing visualisation or replay the nightmare alone as an exercise. A trusted person, clinician or trauma-informed professional may help you agree a night-time plan that respects your circumstances."
      },
      {
        "title": "Exhaustion, oversleeping and unrefreshing sleep",
        "body": "Being tired despite sleep can have mental and physical causes. It should not be reduced to poor discipline. Discuss persistent daytime sleepiness, breathing changes during sleep or significant fatigue with a clinician. Intensive sleep restriction is not offered here; it may be unsuitable with some health conditions or responsibilities. Rest can include quiet, reduced demands and company, not only a perfect night."
      }
    ],
    "support": "Persistent insomnia or severe daytime sleepiness warrants assessment. Ask about CBT for insomnia; discuss adaptations for your health, medication and circumstances.",
    "references": [
      "NICE. Sleep disorders guidance.",
      "Trauer, J. M. et al. (2015). Cognitive behavioral therapy for chronic insomnia. Annals of Internal Medicine, 163, 191–204."
    ]
  },
  {
    "id": "burnout-recovery",
    "title": "Burnout, exhaustion and recovery",
    "category": "burnout",
    "topics": [
      {
        "title": "Recognising depletion",
        "body": "Exhaustion, growing distance from work and reduced confidence can occur under sustained demand. Burnout is an occupational concept, while similar feelings in caring or study deserve attention without forcing the same label. Notice changes in functioning and capacity over time. One tired day does not establish burnout, and persistent exhaustion can also require a medical assessment."
      },
      {
        "title": "Work, study and social exhaustion",
        "body": "Recovery may require changing demands, not becoming better at tolerating them. Identify what drains you and what adjustments are possible: workload, interruptions, masking, travel or availability. A calming tool cannot remove an unsafe workplace. Write down concrete effects if you need to request support. You do not have to wait until you are unable to function before discussing a change."
      },
      {
        "title": "Caregiver fatigue and invisible work",
        "body": "Caring can involve attention, logistics and responsibility that others do not see. Compassion and resentment can coexist when support is insufficient. Ask who can take a specific task, and consider respite or services where available. A vague offer to help is less useful than an agreed responsibility. Your need for recovery does not mean you care less about the person you support."
      },
      {
        "title": "Returning without recreating the overload",
        "body": "A return plan should reflect present capacity rather than your previous maximum output. Agree manageable demands, review points and boundaries. Feeling a little better is not a reason to resume everything immediately. Recovery can be uneven. Observe what supports functioning rather than demanding a fixed deadline. If work or study conditions remain unchanged, further adjustments may be needed."
      }
    ],
    "support": "Seek medical and practical support if exhaustion persists or ordinary tasks become difficult. Recovery is not a test of resilience.",
    "references": [
      "Maslach, C. & Leiter, M. P. (2016). Understanding the burnout experience. World Psychiatry, 15, 103–111."
    ]
  },
  {
    "id": "work-purpose",
    "title": "Work, career and purpose",
    "category": "work-and-money",
    "topics": [
      {
        "title": "Workplace anxiety and difficult managers",
        "body": "Distinguish a feared evaluation from actual mistreatment. Prepare for a conversation by identifying facts, effects and a concrete request. If bullying or discrimination is present, consider confidential advice and documentation rather than simply challenging your thoughts. Professional confidence does not require accepting disrespect. Practical workplace support and emotional support can address different parts of the same situation."
      },
      {
        "title": "Unemployment and job-search pressure",
        "body": "Repeated applications and uncertain income can create shame and fatigue. A rejection usually provides limited information about your overall ability. Consider a realistic amount of job-search work and a stopping time rather than making every waking hour an application period. Seek practical advice about benefits, debt or training where relevant. Rest is not proof that you are insufficiently committed to finding work."
      },
      {
        "title": "Imposter feelings and starting something new",
        "body": "Being new involves not knowing things. Ask what is genuinely expected at this stage and which skills require practice or instruction. Keep feedback specific rather than turning it into a judgment about belonging. If expectations are unclear, ask for priorities. Confidence may develop through experience; it does not have to arrive before you begin."
      },
      {
        "title": "Career change, dissatisfaction and meaning",
        "body": "A job can provide income without satisfying every value. Explore whether the issue is the role, workplace conditions, current capacity or a broader change in priorities. Significant changes need practical planning, especially when others depend on your income. You can investigate an option without committing immediately. Purpose can also come from relationships and life outside paid work."
      }
    ],
    "support": "Use employment, legal or financial advice for practical decisions. A therapist may help with emotional strain, but cannot replace those specialist services.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "World Health Organization (2022). Guidelines on mental health at work."
    ]
  },
  {
    "id": "money-anxiety",
    "title": "Money and financial anxiety",
    "category": "work-and-money",
    "topics": [
      {
        "title": "Bills, debt and uncertainty",
        "body": "Money distress is often about a real resource gap, not simply a negative mindset. Separate immediate essentials from longer-term concerns and seek qualified debt or benefits advice. Looking at one account or document at an agreed time may be more manageable than repeated checking. Avoid making major financial commitments to relieve a feeling quickly. Practical options depend on where you live and your circumstances."
      },
      {
        "title": "Money shame and comparison",
        "body": "Financial circumstances reflect opportunity, health, family duties and many factors beyond effort. Shame can make it harder to ask for advice or open letters. Describe the situation factually rather than labelling yourself irresponsible or behind. Comparing visible spending tells you little about someone else’s debt or support. You deserve respectful advice regardless of how the situation began."
      },
      {
        "title": "Pressure to provide and financial dependence",
        "body": "Supporting others can create a conflict between care and capacity. Consider what you can reliably provide, what belongs to another person and where outside assistance is needed. Dependence may involve power and safety, especially if someone controls access to money. Confidential specialist support may be needed before confronting financial control. A boundary must account for real risk, not only confidence."
      },
      {
        "title": "Spending guilt and money disagreements",
        "body": "A disagreement can involve different values and different levels of security. Discuss specific commitments and limits rather than moral labels about spending. Basic care is not an indulgence that must be justified through suffering. If buying or gambling feels difficult to control, seek support for that pattern instead of relying on stricter self-punishment. This collection does not provide investment recommendations."
      }
    ],
    "support": "Contact a qualified debt, welfare or financial-abuse service for practical help. If distress affects safety, use Get help rather than trying to solve the finances alone.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "Money and Pensions Service. Money worries and mental health resources. https://www.moneyhelper.org.uk/"
    ]
  },
  {
    "id": "study-learning",
    "title": "Study, education and learning",
    "category": "work-and-money",
    "topics": [
      {
        "title": "Exams and academic expectations",
        "body": "An exam measures performance under particular conditions, not your worth or entire intelligence. Prepare with specific priorities and realistic blocks rather than trying to cover everything at once. If anxiety becomes overwhelming, speak to a tutor or student support service about adjustments. A calming exercise can support preparation but is not a replacement for time, resources or appropriate academic accommodations."
      },
      {
        "title": "Procrastination and coursework overload",
        "body": "Clarify the first visible action: opening instructions, choosing one question or asking for guidance. Avoid repeatedly rewriting the whole plan instead of beginning. Tasks may be difficult because instructions are unclear, energy is low or support is missing. Those barriers deserve attention. A small start is an option, not a demand to work through illness or exhaustion."
      },
      {
        "title": "Concentration and learning frustration",
        "body": "Trouble concentrating can be affected by sleep, stress, environment, health or learning needs. It should not be taken as evidence that you are unintelligent. Try a more accessible format or a lower-distraction setting if available. Ask about learning support when difficulties persist. Theralink cannot determine ADHD, a learning disability or another diagnosis from how studying feels."
      },
      {
        "title": "Student loneliness and uncertain direction",
        "body": "Moving into education can change identity, support and routine at the same time. An activity with repeated contact may make connection easier than a large social event. Decisions about courses or careers can remain exploratory. Talk to a qualified adviser and consider practical constraints alongside interests. You do not need to know your entire future before asking for help with this term."
      }
    ],
    "support": "Student support, disability services, tutors and clinicians can help with different aspects of learning. Ask early rather than waiting for grades to deteriorate.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "motivation-stuck",
    "title": "Motivation and feeling stuck",
    "category": "healthy-habits",
    "topics": [
      {
        "title": "Low drive and low energy",
        "body": "Motivation and energy are related but not identical. Wanting to do something while lacking the capacity to begin is different from not valuing it. Check whether rest, food, support or a health assessment is needed before adding a stricter routine. One manageable action may help, but recovery is sometimes the more appropriate first step."
      },
      {
        "title": "Starting and reducing barriers",
        "body": "Define the smallest concrete action rather than the entire outcome. Set out materials, ask one question or do the first two minutes. Decide in advance that stopping is allowed. The purpose is to make the entry point accessible, not to trick yourself into completing a large task. If the barrier remains, change the plan rather than condemning yourself."
      },
      {
        "title": "Habits, inconsistency and avoidance",
        "body": "Habits develop through repeated cues and manageable actions, with considerable variation between people. Missing a day does not erase earlier learning. Notice whether the cue is reliable and whether the action fits your circumstances. Avoidance can also be a response to fear, pain or sensory strain. Understanding the function helps you choose support that fits instead of calling every difficulty laziness."
      },
      {
        "title": "Direction, setbacks and starting again",
        "body": "Feeling stuck may mean the old goal no longer fits. Consider what matters now and what can be explored without a large commitment. After a setback, review what made the plan difficult and make an adjustment. Do not increase punishment to compensate for missing a step. Momentum can be small and uneven while still reflecting a meaningful choice."
      }
    ],
    "support": "Persistent loss of motivation with low mood, fatigue or impaired functioning deserves professional assessment. Habit support does not diagnose or treat those causes.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "Lally, P. et al. (2010). How are habits formed? European Journal of Social Psychology, 40, 998–1009."
    ]
  },
  {
    "id": "boundaries",
    "title": "Boundaries, people pleasing and assertiveness",
    "category": "boundaries",
    "topics": [
      {
        "title": "Saying yes when you mean no",
        "body": "An immediate yes can relieve fear of disappointing someone while creating pressure later. A holding line, such as I need to check what I can manage, creates room to decide. You do not need a perfect excuse to decline. Consider your capacity before negotiating a smaller commitment. An agreement made from fear can be revisited when it is safe to do so."
      },
      {
        "title": "Guilt and responsibility for others",
        "body": "Care does not make you responsible for preventing every disappointment. Ask what is yours to do, what you can support and what belongs to the other person. Guilt can remain after a reasonable limit; it does not automatically show the limit was wrong. Supporting someone need not mean taking over their entire problem or abandoning your own needs."
      },
      {
        "title": "Speaking up without overexplaining",
        "body": "A boundary describes your participation: when you are available, what you can offer or when you will leave a conversation. Keep the statement specific and avoid making promises you cannot keep. You can repeat it calmly rather than producing more reasons each time. Assertiveness is not aggression, and being considerate does not require giving unlimited access to your time."
      },
      {
        "title": "Unsafe reactions and protective limits",
        "body": "Some people react to limits with threats, control or violence. In that situation, ordinary assertiveness practice may be unsafe. Seek confidential specialist advice and consider a practical safety plan before confronting the person. A quiet protective action can be a boundary too. Your safety matters more than demonstrating that you can deliver a confident speech."
      }
    ],
    "support": "Seek support where saying no brings fear or coercion. Skills practice is for reasonably safe situations, not a substitute for protection.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.",
      "Speed, B. C. et al. (2018). Assertiveness training. Clinical Psychology: Science and Practice, 25, e12216."
    ]
  },
  {
    "id": "loneliness-connection",
    "title": "Loneliness, isolation and connection",
    "category": "loneliness",
    "topics": [
      {
        "title": "Alone, lonely or emotionally unseen",
        "body": "Being alone and feeling lonely are different experiences. You can enjoy solitude or feel lonely among many people. Ask what kind of connection is missing: company, understanding, shared identity or practical support. The answer may guide a more suitable step than simply increasing social activity. Wanting to be heard is a valid need even when other people are already around."
      },
      {
        "title": "Small contact and deeper friendships",
        "body": "Regular low-pressure contact can create room for connection over time. A short message or shared activity may feel more manageable than a long personal disclosure. You can express a specific wish to talk without requiring the other person to solve everything. Observe reciprocity and safety. Friendship is not guaranteed by effort, and someone’s unavailability is not a verdict on your worth."
      },
      {
        "title": "New places and missing home",
        "body": "Moving can remove ordinary familiarity as well as close relationships. Keep a connection with home while building a few local anchors at your pace. A familiar shop, route or activity can make a place less anonymous. Cultural and language differences may affect belonging and deserve respectful support. Adjustment is not a competition to become independent as quickly as possible."
      },
      {
        "title": "Social isolation and asking for companionship",
        "body": "When isolation has lasted, reaching out can feel unusually risky. Consider a specific request to a trusted person or a moderated community. You do not need to disclose everything at once. If loneliness comes with thoughts of not wanting to live, seek human support promptly. An AI companion can offer conversation, but cannot replace real relationships or urgent safety care."
      }
    ],
    "support": "Seek community and professional support if isolation persists or affects health. Use Get help if loneliness is connected to immediate safety concerns.",
    "references": [
      "Hawkley, L. C. & Cacioppo, J. T. (2010). Loneliness matters. Annals of Behavioral Medicine, 40, 218–227."
    ]
  },
  {
    "id": "anger-conflict",
    "title": "Anger, conflict and resentment",
    "category": "emotions",
    "topics": [
      {
        "title": "Recognising anger before acting",
        "body": "Anger can indicate a boundary, hurt or injustice, but it does not establish what another person intended. Notice early signs such as tension, rapid speech or an urge to send a message. If safe, pause the interaction before deciding how to respond. The goal is not to erase anger; it is to avoid acting in a way that harms you or someone else."
      },
      {
        "title": "Bottling up and resentment",
        "body": "Repeatedly agreeing while feeling unable to object can build resentment. Identify the specific unmet need or limit rather than collecting evidence that someone always disappoints you. A later, planned conversation may be clearer than an explosion. Some situations involve genuine unfairness that needs practical action. Feeling angry does not make you unreasonable for wanting change."
      },
      {
        "title": "Arguments, repair and safer communication",
        "body": "During a safe disagreement, state the facts and a concrete request. Avoid threats, insults or trying to settle every past conflict at once. If you said something hurtful, acknowledge that specific action without blaming the emotion or demanding immediate forgiveness. A pause should include a plan to return when appropriate. Where violence is possible, create distance and seek help instead."
      },
      {
        "title": "Anger at yourself and forgiveness",
        "body": "Self-directed anger can make a mistake feel like a permanent identity. Consider what repair or learning is proportionate, then avoid adding suffering as proof of remorse. Forgiveness of another person is optional and does not require renewed contact. You can protect yourself while still carrying unresolved feelings. Fairness and safety matter more than reaching an approved emotional ending."
      }
    ],
    "support": "Seek help if anger leads to threats, violence or unsafe urges. If someone is at immediate risk, use emergency support rather than continuing an exercise.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "body-image",
    "title": "Body image, appearance and self-perception",
    "category": "body-image-and-eating",
    "topics": [
      {
        "title": "Appearance worries and comparison",
        "body": "Appearance concerns often become louder in environments that rank or edit bodies. Reduce exposure to material that worsens distress if you can, while avoiding a new rule that you must feel beautiful. Body neutrality means ordinary care without requiring a positive opinion of every feature. Your body does not need to be compared with someone else’s before it deserves nourishment and respect."
      },
      {
        "title": "Photographs, mirrors and repeated checking",
        "body": "Repeatedly inspecting a feature or retaking photos may bring brief relief while keeping attention fixed on the concern. This collection does not offer rating exercises, before-and-after images or checking tasks. Notice how much time the pattern takes and whether it interferes with life. If it is distressing, seek assessment; professional support can address the pattern without reinforcing the search for a perfect appearance."
      },
      {
        "title": "Ageing, change and being in your body",
        "body": "Changes in appearance or ability can involve grief, frustration and identity questions. You do not have to turn them into gratitude immediately. Choose clothing, environments and care that support comfort and participation rather than correction. Accessible body care matters regardless of shape or ability. Avoid treating discomfort as evidence that weight loss or cosmetic change is required."
      },
      {
        "title": "Food, shame and specialist support",
        "body": "Regular nourishment is care, not a reward for exercise or achievement. Restricting, bingeing, purging or compensating for food deserves specialist support rather than a self-control challenge. Theralink does not prescribe calories, weight targets or body-checking routines. If eating concerns affect physical health, seek medical assessment promptly. Help is appropriate even if you do not fit a stereotype of an eating disorder."
      }
    ],
    "support": "Seek qualified assessment for persistent appearance preoccupation or eating concerns. This collection does not replace specialist care or medical monitoring.",
    "references": [
      "NICE NG69. Eating disorders: recognition and treatment.",
      "NICE CG31. Obsessive-compulsive disorder and body dysmorphic disorder."
    ]
  },
  {
    "id": "health-illness",
    "title": "Health, illness and uncertainty",
    "category": "life-transitions",
    "topics": [
      {
        "title": "Symptoms and uncertainty",
        "body": "Waiting for information can leave the mind searching for certainty. Follow a clinician’s plan for symptoms and follow-up rather than using an app to decide whether you are ill. Note questions for an appointment and distinguish new information from repeated online searching. Emotional support can help you tolerate the waiting, but must not dismiss symptoms or promise that everything is harmless."
      },
      {
        "title": "Appointments, tests and medical experiences",
        "body": "A medical appointment can involve fear, vulnerability and past experiences of not being heard. Bring a short question list or a support person if permitted and useful. Ask for explanations and adaptations you need. You can say that a procedure or environment is distressing. Planning for support is different from predicting every possible result or rehearsing the appointment repeatedly."
      },
      {
        "title": "Diagnosis, treatment and chronic illness",
        "body": "A diagnosis can change routines, identity and expectations. There is no requirement to respond with positivity. Practical pacing, accessible activities and support may matter more than pushing through. Coordinate treatment and medication questions with qualified clinicians. Do not change prescribed medication because of self-help content. Emotional coping should fit the illness, not compete with its management."
      },
      {
        "title": "Disability, ability changes and being understood",
        "body": "Distress may come from symptoms, inaccessible environments, financial pressure or others’ attitudes. It should not all be placed inside the person as a mindset problem. Ask what accommodation or practical support would help. You can grieve a change while valuing your life. An affirming clinician or peer community may offer understanding that generic reassurance cannot."
      }
    ],
    "support": "Medical diagnosis and medication decisions belong with qualified clinicians. Seek urgent medical help for new severe or concerning symptoms.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "NICE CG91. Depression in adults with a chronic physical health problem."
    ]
  },
  {
    "id": "attention-neurodivergence",
    "title": "Attention, focus and neurodivergent experiences",
    "category": "neurodivergence",
    "topics": [
      {
        "title": "Executive dysfunction and task paralysis",
        "body": "Knowing what to do does not guarantee being able to begin, sequence or finish it. External structure may help: visible steps, a clear first action or a person working alongside you. These supports are accommodations, not evidence that you lack character. Difficulties can have several causes, and Theralink does not diagnose ADHD or another condition from a task pattern."
      },
      {
        "title": "Sensory overload and transitions",
        "body": "Noise, light, touch or rapid changes can use substantial energy. Reducing input and allowing transition time may support you better than a demand to tolerate more. Ask what can be changed in the environment. You can stop a breathing or body-awareness exercise if it increases strain. Predictability, choice and sensory comfort are legitimate needs, not rewards for behaving calmly."
      },
      {
        "title": "Time, memory and organising",
        "body": "A visible reminder, timer or consistent place for essentials may reduce the work of holding everything in mind. Choose tools that fit you rather than collecting a complicated system. Forgetting is not automatically a sign that you do not care. If difficulties persist across daily life, seek assessment and relevant support. Different brains may need different environments and strategies."
      },
      {
        "title": "Masking, burnout and self-understanding",
        "body": "Hiding differences to fit social expectations can be costly for some people. Consider where you can safely reduce performance demands or ask for accommodations. You do not need to disclose an identity or diagnosis everywhere. Autistic burnout and ADHD-related distress require informed support; this collection provides non-diagnostic orientation, not a treatment plan or a way to confirm a condition."
      }
    ],
    "support": "Seek a qualified assessment if you want to understand persistent difficulties. Neurodivergent-affirming support should respect autonomy and avoid forcing normalisation.",
    "references": [
      "NICE NG87. Attention deficit hyperactivity disorder.",
      "NICE CG142. Autism spectrum disorder in adults."
    ]
  },
  {
    "id": "habits-compulsions",
    "title": "Habits, compulsions and addictive behaviours",
    "category": "addiction-and-recovery",
    "topics": [
      {
        "title": "Habits as responses to a need",
        "body": "A habit can provide stimulation, comfort, escape or social contact. Understanding what it offers makes a change more realistic than simply removing it. Notice the cue, action and immediate effect without shaming yourself. For ordinary digital habits, a small environment change may help. If the behaviour causes substantial harm or feels uncontrollable, seek specialist support rather than treating it as a routine-building problem."
      },
      {
        "title": "Checking and reassurance loops",
        "body": "Repeated checking can briefly ease uncertainty and strengthen the urge to check again. That pattern may occur in several conditions and cannot be diagnosed here. This collection does not prescribe unsupervised exposure or ask you to ignore real safety obligations. A clinician can help distinguish necessary checking from a distressing ritual and agree an evidence-based approach."
      },
      {
        "title": "Substances, gambling and recovery",
        "body": "Problematic use can affect health, relationships and finances. Professional and peer recovery support may address different needs. Stopping some substances suddenly can be medically dangerous; seek advice before withdrawal or major changes in use. Gambling distress may also require practical financial protections. Theralink does not provide a detox plan or promise that willpower alone will resolve dependence."
      },
      {
        "title": "Shame, relapse and eating concerns",
        "body": "A setback is important information about support, context and risk, not evidence that you are beyond help. Reconnect with a treatment or recovery plan and seek medical care where needed. Eating-related compulsions require specialist assessment, not weight goals or compensatory rules. Safety and honest support matter more than an unbroken record. Avoid hiding a problem because you fear losing a streak."
      }
    ],
    "support": "Compulsions, addiction and eating concerns require appropriate specialist review. If withdrawal, overdose or physical illness is possible, seek urgent medical support.",
    "references": [
      "NICE CG115. Alcohol-use disorders.",
      "NICE CG31. Obsessive-compulsive disorder.",
      "NICE NG69. Eating disorders."
    ]
  },
  {
    "id": "digital-life",
    "title": "Digital life and modern pressures",
    "category": "pressure-and-overload",
    "topics": [
      {
        "title": "Comparison and online validation",
        "body": "A feed selects visible moments rather than showing the conditions of someone’s whole life. Notice what particular accounts do to your mood and consider muting them. Posting can be enjoyable without making reaction counts a measure of worth. The need for approval is human, but an algorithm cannot provide a stable account of who you are."
      },
      {
        "title": "Doomscrolling and information overload",
        "body": "Continued searching may feel like staying prepared while increasing helplessness. Choose a reliable source and an intentional stopping point when appropriate. Distinguish information you can use from repeated exposure to the same distress. You can care about an issue without consuming updates continuously. If practical action is possible, one considered step may be more useful than another hour of scrolling."
      },
      {
        "title": "Cyberbullying, arguments and privacy",
        "body": "Online mistreatment can have real effects. Save evidence when useful, use reporting or blocking options and seek support rather than proving yourself in an escalating argument. Do not share sensitive information to obtain reassurance from strangers. If threats involve immediate danger, contact appropriate local services. Emotional regulation tools can support you, but the responsibility for harassment belongs to the person causing it."
      },
      {
        "title": "Dating apps, notifications and disconnecting",
        "body": "Apps can make every interaction feel immediately actionable. Decide which interruptions genuinely need attention and which can wait. Dating-app fatigue may call for a pause or a different approach, not a better profile performance. Digital boundaries should support sleep, relationships and attention while respecting practical duties. The aim is useful choice, not a perfect screen-time number."
      }
    ],
    "support": "Seek support for harassment, threats or digital behaviour that substantially affects functioning. This collection does not provide legal or cybersecurity advice.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "life-transitions",
    "title": "Life transitions and major decisions",
    "category": "life-transitions",
    "topics": [
      {
        "title": "Moving and becoming independent",
        "body": "A change in place can also change routines, language, finances and relationships. Keep a few reliable anchors while exploring the new setting gradually. Missing home does not mean the move was wrong. Independence can include asking for practical support. You do not have to adapt to every aspect at once or compare your pace with someone else’s."
      },
      {
        "title": "Marriage, separation and becoming a parent",
        "body": "Transitions can contain joy and loss together. A wanted change may still involve grief for an earlier role or routine. Talk about expectations and practical responsibilities before interpreting strain as a failure of love. Major relationship or parenting decisions may need specialist advice and human support. An app should not tell you whether to leave, marry or have a child."
      },
      {
        "title": "Career change, retirement and identity",
        "body": "Leaving a role can remove structure and recognition as well as demands. Consider what the role provided and which parts you want to carry forward differently. A new identity does not have to be resolved immediately. Financial and legal questions deserve appropriate advice. Meaning can be built in ordinary relationships and activities without immediately replacing one achievement with another."
      },
      {
        "title": "Difficult decisions and starting over",
        "body": "Separate facts, values, risks and uncertainties. Some decisions need more information; others remain uncertain even after good preparation. Ask which parts are reversible and where expert advice matters. You can choose a next step without predicting the whole future. After a change, allow a review period rather than judging the decision by the first difficult day."
      }
    ],
    "support": "Seek practical and professional support when a transition affects housing, safety, finances or functioning. Mixed feelings are not proof that you made the wrong choice.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "parenting-caregiving",
    "title": "Parenting and caregiving",
    "category": "parenting",
    "topics": [
      {
        "title": "Parenting stress and guilt",
        "body": "Caring for a child can involve love, irritation and exhaustion at the same time. A hard moment does not determine your whole identity as a parent. Focus on what happened and what repair or support is needed. Apologising appropriately after a sharp response can model accountability. Children’s safety and needs matter, and so does the caregiver’s need for rest and help."
      },
      {
        "title": "New-parent anxiety and emotional changes",
        "body": "Sleep disruption, physical recovery and new responsibility can affect feelings after a birth or adoption. You do not need to pretend that the experience is only joyful. Speak to a qualified professional about persistent low mood, frightening thoughts or severe anxiety. Sudden confusion, hallucinations or unusual beliefs after childbirth require urgent medical care. Theralink is not a substitute for perinatal assessment."
      },
      {
        "title": "Caregiver exhaustion and shared responsibility",
        "body": "Practical support needs specific agreements: who manages appointments, provides a break or handles meals? Invisible planning can be as demanding as visible tasks. Respite, community services and medical teams may offer options. Asking for help does not mean you are abandoning someone. If you cannot provide safe care, contact an appropriate service rather than trying to cope alone."
      },
      {
        "title": "Identity, relationships and family expectations",
        "body": "Caregiving can crowd out other parts of life. A small period for your own interests may matter even when longer time is unavailable. Discuss realistic responsibilities and boundaries, taking cultural and financial circumstances into account. You can care deeply without accepting every family expectation. Relationship strain may need joint practical changes, not just a calmer individual response."
      }
    ],
    "support": "Seek perinatal, caregiver or family support when needed. Immediate risk to a child or caregiver follows urgent human-support pathways.",
    "references": [
      "NICE CG192. Antenatal and postnatal mental health.",
      "NICE NG150. Supporting adult carers."
    ]
  },
  {
    "id": "meaning-existential",
    "title": "Purpose, meaning and existential struggles",
    "category": "identity-and-meaning",
    "topics": [
      {
        "title": "Purpose without a single answer",
        "body": "Purpose need not be a career or a final mission statement. It can appear in how you care, learn, create or participate. Ask what qualities matter to you in ordinary choices rather than demanding certainty about your whole life. Values can guide action while doubts remain. You are not failing because you cannot sum up your purpose in one sentence."
      },
      {
        "title": "Fear of death and existential uncertainty",
        "body": "Questions about mortality can bring anxiety without a simple answer. Repeatedly trying to solve uncertainty may increase distress. You can acknowledge the question and return attention to a meaningful present activity. Spiritual or philosophical conversation may help if it respects your beliefs. If fear dominates daily life, seek professional support rather than forcing yourself to contemplate frightening material alone."
      },
      {
        "title": "Feeling empty despite achievement",
        "body": "A goal may provide excitement while leaving other needs unmet. Consider connection, rest, autonomy and values instead of immediately raising the next target. Emptiness is information to explore, not proof that success is meaningless or that you should feel grateful. If the feeling is persistent with low mood or loss of enjoyment, a clinician can help assess what is happening."
      },
      {
        "title": "Faith, values and changing direction",
        "body": "Beliefs can change with experience, grief or new understanding. You can explore without requiring an immediate declaration. Choose people who can discuss questions respectfully rather than pressure you toward an answer. A meaningful life can include uncertainty. If a belief community is unsafe or coercive, seek confidential support that recognises your cultural and personal context."
      }
    ],
    "support": "Seek respectful spiritual, community or clinical support as appropriate. Questions about meaning must not be confused with a diagnosis; safety concerns need direct human help.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "happiness-fulfilment",
    "title": "Life satisfaction, happiness and fulfilment",
    "category": "identity-and-meaning",
    "topics": [
      {
        "title": "Enjoying the present without forcing it",
        "body": "Savouring is noticing something pleasant or meaningful, not ordering yourself to feel happy. A conversation, comfortable temperature or ordinary view can be enough to acknowledge. Neutral days do not require correction. If nothing feels enjoyable for a sustained period, seek assessment rather than blaming yourself for failing to appreciate life."
      },
      {
        "title": "Contentment and wanting change",
        "body": "You can appreciate aspects of your life and still want something different. Separate your own needs from a comparison-driven demand for more. Ask what a change would support and what practical cost it carries. Contentment is not a requirement to accept harmful conditions, and ambition does not need to become constant dissatisfaction."
      },
      {
        "title": "Achievements and invisible progress",
        "body": "An achievement can include a difficult conversation, asking for help or setting a limit. Notice only what actually happened; progress should not be invented from app use. You may have handled something differently without feeling better immediately. Acknowledging that detail is different from claiming that every hardship made you stronger. You can leave some experiences unresolved."
      },
      {
        "title": "Joy, meaning and a fresh start",
        "body": "Consider experiences that fit your values rather than an ideal lifestyle image. Small experiments can reveal preferences without requiring a complete reinvention. Make room for connection, play and rest as well as goals. If a fresh start involves a major decision, gather practical advice. A new place or routine cannot guarantee happiness, but choices can support a life that feels more like yours."
      }
    ],
    "support": "Persistent dissatisfaction with low mood or reduced functioning deserves support. Calm and good feelings can be recorded without turning them into more work.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "Seligman, M. E. P. (2011). Flourish. Free Press."
    ]
  },
  {
    "id": "identity-belonging",
    "title": "Identity, acceptance and belonging",
    "category": "identity-and-meaning",
    "topics": [
      {
        "title": "Discovering who you are",
        "body": "Identity can be explored through preferences, relationships and values rather than fixed labels. You can be unsure and still know some things that matter. Notice where you feel able to participate without performing a different self. There is no deadline for a final answer, and an app should not infer your identity from a pattern of activity."
      },
      {
        "title": "Culture and competing expectations",
        "body": "Living between cultures can bring connection and conflict. You may value family traditions while wanting a different path in some areas. Both can be real. Consider the specific expectation and the practical or relational consequences of a choice. Support should respect your culture rather than assuming independence always means distance from family."
      },
      {
        "title": "Privacy, disclosure and acceptance",
        "body": "Opening up can be meaningful when the setting is safe. It is not compulsory. You can choose who knows what and when, especially where disclosure may bring discrimination or danger. Privacy does not mean you are ashamed or failing to accept yourself. A trusted, affirming person can help you consider options without pressuring you to reveal more."
      },
      {
        "title": "Finding people who understand",
        "body": "Belonging can develop in communities with shared interests, experiences or identity. Look for respectful moderation and clear boundaries, particularly online. You do not have to represent an entire group or explain yourself repeatedly to deserve inclusion. If a space consistently dismisses your experience, another space may fit better. Support should affirm you without making promises about everyone’s reactions."
      }
    ],
    "support": "Choose affirming, culturally respectful support. If identity-related rejection affects safety, seek practical protection as well as emotional care.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "World Health Organization (2022). World mental health report."
    ]
  },
  {
    "id": "discrimination",
    "title": "Discrimination, rejection and unfair treatment",
    "category": "relationships",
    "topics": [
      {
        "title": "Recognising mistreatment without self-blame",
        "body": "Discrimination and unfair treatment are not merely distorted thoughts. Describe what happened and its effect without requiring yourself to prove that you were unaffected. A strong reaction may make sense in context. Emotional support can help you process the experience, but responsibility for prejudice belongs to those causing it, not to the person who was targeted."
      },
      {
        "title": "Bullying, workplace and institutional barriers",
        "body": "Repeated mistreatment may need documentation, advocacy or specialist advice. Consider what is safe to record and who can help you understand options. Direct confrontation is not always the safest or most effective step. A calming tool cannot replace an accessible workplace or fair process. Practical protection and emotional support can be pursued together."
      },
      {
        "title": "Confidence after rejection",
        "body": "Being stereotyped or excluded can make you question yourself. Separate someone else’s treatment from an accurate account of your abilities or worth. Seek people who can recognise the context without minimising it. You do not need to respond perfectly to mistreatment before deserving care. A pause, a boundary or asking for support can be reasonable choices."
      },
      {
        "title": "Belonging, allies and recovery",
        "body": "Trusted allies or communities can reduce the burden of explaining an experience repeatedly. Ask for specific support, such as listening, accompanying you or helping with a complaint. Choose what you disclose and retain control over the process. Recovery does not require forgiveness or proving resilience. Safety and dignity matter even when the system has not yet changed."
      }
    ],
    "support": "Seek appropriate advocacy, legal or workplace advice where relevant. Culturally competent clinical support should not reinterpret real discrimination as a personal thinking error.",
    "references": [
      "World Health Organization (2022). World mental health report.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "vulnerability-trust",
    "title": "Vulnerability, trust and opening up",
    "category": "relationships",
    "topics": [
      {
        "title": "Fear of appearing weak",
        "body": "Keeping feelings private may have been protective in some settings. Opening up now should be a choice rather than proof of strength. You can begin with a limited statement about what you need, such as wanting someone to listen. Not every person or context is suitable for disclosure. A careful boundary can support vulnerability rather than contradict it."
      },
      {
        "title": "Trust through behaviour",
        "body": "Trust is supported by consistent respect for boundaries, confidentiality and repair. An intense first conversation does not establish that someone is safe. Share gradually if that suits you and observe how the person responds to a limit. You do not owe deeper details because someone listened once. Past harm may affect trust without making you incapable of connection."
      },
      {
        "title": "Expressing needs and receiving help",
        "body": "A specific request is easier to understand than hoping someone guesses: company, practical help, a pause or a confidential conversation. Receiving help may feel uncomfortable without being wrong. You can clarify what you are and are not asking for. Another person may have limits too; their inability to help in one moment need not mean your need is unreasonable."
      },
      {
        "title": "Secrets, shame and being understood",
        "body": "Some thoughts and experiences feel difficult to say aloud. A qualified professional can offer a setting with clear confidentiality boundaries. You can ask about those boundaries before disclosing. Unwanted thoughts do not automatically reveal intent or character. If there is an immediate safety concern, tell a human directly rather than relying on an AI companion to infer the risk."
      }
    ],
    "support": "Use trusted or professional support with clear confidentiality limits. You never need to disclose traumatic detail to complete a lesson.",
    "references": [
      "Linehan, M. M. (2014). DBT Skills Training Manual (2nd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "destructive-patterns",
    "title": "Self-sabotage and repeating difficult patterns",
    "category": "thinking",
    "topics": [
      {
        "title": "Patterns without a blaming label",
        "body": "Self-sabotage is a broad label, not an explanation. Describe the actual behaviour: postponing, withdrawing, picking a fight or dropping a plan. Ask what happened before it and what relief or protection it offered. That does not excuse harm, but it makes change more specific. A pattern can be understandable without being useful now."
      },
      {
        "title": "Avoidance and fear of change",
        "body": "Avoiding a conversation or opportunity may reduce uncertainty briefly. Consider the realistic cost of avoiding and the smallest safe step toward the situation. Significant changes deserve preparation and support, not impulsive action to prove courage. If the situation is harmful, avoidance may be protective. The context determines what a useful response looks like."
      },
      {
        "title": "Relationships and familiar pain",
        "body": "Repeated relationship difficulties should not be reduced to choosing pain or having the wrong attachment style. Look at specific behaviours, needs, boundaries and power. Seek support if you are controlled or mistreated. Understanding a recurring response can give you more options without making you responsible for another person’s abuse. Change may involve leaving a pattern, not trying harder inside it."
      },
      {
        "title": "Commitments and a different next attempt",
        "body": "After a broken commitment, examine whether the plan was realistic and what support was missing. Repair where needed and adjust the next attempt. Shame can encourage hiding or another all-or-nothing promise. A smaller reliable commitment may be more useful than a dramatic restart. Record what actually changes rather than interpreting an intention as completed progress."
      }
    ],
    "support": "A therapist can help explore recurring patterns without shaming or diagnosing you. Unsafe relationships and urges need direct human support.",
    "references": [
      "Beck, J. S. (2020). Cognitive Behavior Therapy: Basics and Beyond (3rd ed.). Guilford Press.",
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press."
    ]
  },
  {
    "id": "hope-rebuilding",
    "title": "Hope, resilience and rebuilding",
    "category": "self-compassion",
    "topics": [
      {
        "title": "Setbacks and recovery that is not linear",
        "body": "A difficult day after a steadier period does not erase what you learned. Consider what changed in the situation and which support is available now. Recovery can include returning to an earlier skill or asking for more help. You do not need to compare yourself with an ideal upward line. Honest records can hold improvement, no change and setbacks together."
      },
      {
        "title": "Confidence after failure",
        "body": "A setback provides information about one attempt and its conditions. Identify what can be adjusted without judging your entire ability. A smaller trial, clearer instruction or another person’s help may be useful. Confidence can grow through supported experience, but it is not guaranteed by forcing repeated attempts. Resting or choosing a different goal can also be reasonable."
      },
      {
        "title": "Self-compassion and coping choices",
        "body": "Self-compassion means responding fairly to difficulty rather than excusing everything or demanding positivity. Ask what you would say to someone with the same circumstances. Choose a coping strategy because it fits and has been helpful for you, not because an app says it should work. You can stop or change an exercise that increases distress."
      },
      {
        "title": "Recognising real progress and finding hope",
        "body": "Look for concrete differences: asking for help sooner, recovering after a conflict or making room for rest. Those details can matter even when mood has not improved. Do not turn every painful event into a growth story. Hope may be supported by a trusted person or a realistic next step when you cannot feel it yourself. Safety concerns deserve urgent support."
      }
    ],
    "support": "Professional and community support can help rebuilding. Recognising progress must be grounded in your own experience, never invented from streaks or activity.",
    "references": [
      "Hayes, S. C., Strosahl, K. D. & Wilson, K. G. (2012). Acceptance and Commitment Therapy (2nd ed.). Guilford Press.",
      "Neff, K. D. (2003). Self-compassion. Self and Identity, 2, 85–101."
    ]
  },
  {
    "id": "professional-help",
    "title": "Serious mental health struggles and getting help",
    "category": "trauma-informed",
    "topics": [
      {
        "title": "When ordinary self-help is not enough",
        "body": "Severe depression, anxiety, panic or difficulty functioning deserves qualified assessment. You do not need to complete more exercises first. Describe the effects on sleep, eating, work, relationships and safety as clearly as you can. This area helps you seek care; it does not diagnose a condition or manage a serious problem through AI alone."
      },
      {
        "title": "OCD, trauma and eating concerns",
        "body": "Compulsions, repeated flashbacks and eating-disorder concerns may need specialised treatment. Generic reassurance or exposure tasks can be unhelpful or unsafe. Seek a professional who can assess the pattern and discuss evidence-based options. Eating concerns may require medical monitoring regardless of body size. Trauma support should respect choice and avoid forcing detailed retelling."
      },
      {
        "title": "Bipolar, psychosis and medication questions",
        "body": "Marked changes in sleep, energy, behaviour or perception need professional assessment, especially if there is confusion, risk or loss of functioning. Do not diagnose yourself from a list or change prescribed medication based on app content. Contact your treating team or local urgent services when symptoms escalate. A trusted person may help you communicate and access care."
      },
      {
        "title": "Self-harm, suicidal thoughts and immediate safety",
        "body": "If you may act on thoughts of harming yourself, cannot stay safe or someone is in immediate danger, contact local emergency or crisis support now. Use Get help and manually choose your country for appropriate contacts. Ask a trusted person to stay with you if possible. Do not wait for an AI response, finish a check-in or rely on a self-help exercise as the only response."
      }
    ],
    "support": "Get help provides the dedicated safety pathway. For non-urgent care, a qualified clinician can explain treatment options and help you prepare for an appointment.",
    "references": [
      "NICE. Mental health and wellbeing guidance. https://www.nice.org.uk/guidance/conditions-and-diseases/mental-health-and-behavioural-conditions"
    ]
  }
];

/** Places pressure-category area reads under a Library pressure group. */
const AREA_SUBTOPIC: Record<string, string> = {
  'stress-overwhelm': 'Overwhelm and too much to do',
  perfectionism: 'Expectations and perfectionism',
  'digital-life': 'Comparison and feeling behind',
};

export const WELLBEING_MAP_GUIDES: LibraryGuide[] = HUMAN_WELLBEING_MAP.map(area => ({
 id: `wellbeing-${area.id}`, category: area.category, title: area.title, summary: area.topics.map(topic => topic.title).join(' · '),
 minutes: Math.ceil((area.topics.reduce((count, topic) => count + topic.body.split(/\s+/).length, 0) + area.support.split(/\s+/).length) / 180),
 sections: [...area.topics.map(topic => ({ heading: topic.title, body: topic.body })), { heading: 'Choosing the right support', body: area.support }],
 references: area.references, ...(area.id === 'professional-help' ? { tryIt: { label: 'Get human support', to: '/get-help' } } : {}),
 ...(AREA_SUBTOPIC[area.id] ? { subtopic: AREA_SUBTOPIC[area.id] } : {}),
}));

const slug = (v: string) => v.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

/** First sentences of a body, kept under search-snippet length. */
function snippet(body: string, max = 158): string {
  const sentences = body.match(/[^.!?]+[.!?]+/g) ?? [body];
  let out = '';
  for (const s of sentences) {
    if ((out + s).trim().length > max) break;
    out += s;
  }
  out = out.trim() || body.slice(0, max - 1).trim() + '…';
  return out;
}

/**
 * Phase 2 public reads: one focused page per Wellbeing Map topic
 * (/library/wellbeing-<area>-<topic>), so each specific experience can be found
 * by search on its own. Not listed in Library browsing; area reads remain the hub.
 */
export const WELLBEING_TOPIC_GUIDES: LibraryGuide[] = HUMAN_WELLBEING_MAP.flatMap(area =>
  area.topics.map(topic => {
    const id = `wellbeing-${area.id}-${slug(topic.title)}`;
    const detail = DETAILS[id];
    const sections = [
      { heading: topic.title, body: topic.body },
      ...(detail?.sections ?? []),
      { heading: `Part of: ${area.title}`, body: `This read belongs to the ${area.title.toLowerCase()} area of the Theralink Human Wellbeing Map. Related experiences in this area: ${area.topics.filter(t => t !== topic).map(t => t.title.toLowerCase()).join('; ')}.` },
      { heading: 'Choosing the right support', body: area.support },
    ];
    return {
      id,
      category: area.category,
      title: topic.title,
      summary: detail?.summary ?? snippet(topic.body),
      minutes: Math.max(1, Math.ceil(sections.reduce((n, sec) => n + sec.body.split(/\s+/).length, 0) / 200)),
      sections,
      references: detail?.references ?? area.references,
      ...(area.id === 'professional-help' ? { tryIt: { label: 'Get human support', to: '/get-help' } } : {}),
    };
  }),
);
