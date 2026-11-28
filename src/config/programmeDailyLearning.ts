/** Authored daily-course teaching. Exact titles only; no inferred clinical curriculum. */
export interface DailyLearning {
  understanding: string;
  example: string;
  adjustment: string;
}

export const DAILY_LEARNING: Record<string, DailyLearning> = {
  'Noticing the loop': {
    understanding: 'A useful thinking process usually produces new information, a decision or an action. Rumination revisits the same question without those changes. It can include replaying conversations, analysing your feelings or searching for complete certainty. The content may matter, but another round of analysis is not always the response it needs. Noticing the process gives you a choice about your attention; it does not require you to prove the thought wrong.',
    example: 'After sending a message, you might reread it repeatedly to work out whether someone is upset. Calling this a loop does not tell you what the other person thinks. It helps distinguish a genuine repair you can make from repeated checking that cannot provide certainty.',
    adjustment: 'Notice one loop rather than counting every thought. If naming thoughts increases self-monitoring, use an outside anchor such as the chair supporting you or the sounds in the room. The aim is greater flexibility, not a perfectly quiet mind.',
  },
  'Naming the worry': {
    understanding: 'A vague sense that something is wrong can make many unrelated things feel threatening. Putting a worry into one ordinary sentence separates the situation, the prediction and the feeling. For example, a meeting is the situation; being judged is a prediction; apprehension is a feeling. Those are connected, but they are not interchangeable. Naming them can make it easier to decide whether you need information, a practical action, emotional support or time.',
    example: 'Instead of writing “everything will go wrong”, try “I am worried I will not know what to say at tomorrow’s meeting”. This is more specific, but it is still a prediction rather than a confirmed outcome.',
    adjustment: 'Write once, then pause. Repeatedly rating how likely the worry is can become reassurance seeking. You do not need a probability score or a convincing positive answer before moving on to an ordinary activity.',
  },
  'Problem or what-if?': {
    understanding: 'Problem-solving asks what can be changed with the information and resources available now. Hypothetical worry asks for certainty about events that have not happened. A single concern can contain both. You might be able to prepare for an interview without being able to guarantee acceptance. Separating those parts protects useful preparation while making room for uncertainty. It is not a rule to ignore real risks, deadlines or health concerns.',
    example: '“My rent is due on Friday” may call for checking the amount and contacting someone about support. “What if I never manage money well?” is a much wider prediction. One small financial step will not answer every future question, and it does not have to.',
    adjustment: 'If a problem is outside your immediate control, identify whether asking for advice or support is possible. “I cannot solve this alone today” is more accurate than treating every difficult problem as something you should simply dismiss.',
  },
  'A worry window': {
    understanding: 'Postponing worry is a way of practising when to engage with a thought, not suppressing it or promising it will disappear. When a worry arrives, make a brief note and return attention to what you were doing. At a chosen time, consider whether the note still needs practical action. Some worries will remain important; others may feel less pressing. The experiment concerns attention and timing, not whether you can stop having anxious thoughts.',
    example: 'If a concern about an email arrives during lunch, write “email reply” rather than a long analysis. Later, decide whether a reply is needed or whether the concern is another request for certainty.',
    adjustment: 'Choose a short window away from bedtime. Do not delay urgent health or safety action. If a window becomes prolonged rumination, stop the experiment and consider a simpler grounding approach or discuss it with a therapist.',
  },
  'Back to the body': {
    understanding: 'Worry can narrow attention toward thoughts and threat signals. External grounding brings some attention back to the environment; comfortable breathing may help some people settle physically. Neither proves that a situation is safe, and neither requires you to make anxiety disappear. A useful practice creates a little more room to respond. It can be as ordinary as noticing the floor beneath your feet while allowing your breathing to remain natural.',
    example: 'Before returning to an unfinished task, notice three objects in the room and the contact of your feet with the floor. You may still feel worried and still be able to choose your next step.',
    adjustment: 'If breath counting makes you dizzy, breathless or more anxious, stop counting and breathe normally. Use an external sensory anchor instead. New or severe physical symptoms need medical assessment rather than being assumed to be anxiety.',
  },
  'Kinder thoughts': {
    understanding: 'Self-criticism often combines a real concern with a global judgement about your character. A compassionate response keeps the concern but removes unnecessary punishment. It is different from insisting everything is fine. “I missed a deadline and need to repair that” can be both honest and kinder than “I ruin everything”. The purpose is to make room for responsibility, learning and support without treating distress as proof that you deserve harshness.',
    example: 'A friend who made your mistake might need a practical next step and some understanding. Write a response you could genuinely believe, such as “This mattered, and I can deal with one part of it now”.',
    adjustment: 'If warm language feels false, try neutral language first. You do not have to like yourself on demand. Removing a cruel label is already a different way of responding.',
  },
  'Your calm plan': {
    understanding: 'A support plan collects what you have actually tried, when it was useful and what its limits were. It is not evidence that you have become permanently calm. A practice that helped during ordinary worry may not be sufficient during a crisis or severe distress. Keep the plan small enough to use when thinking feels difficult: an early sign, one manageable response and one person or service you can contact.',
    example: 'Your plan might say “When I keep rereading messages, I will put the phone down for a short break and speak to someone if I remain stuck”. Only include a method as helpful if that matches your own experience.',
    adjustment: 'You can finish this course without finding one perfect technique. Record “not sure yet” where needed. Continued worry affecting sleep, relationships or daily functioning is a reason to seek professional support, not repeat the course harder.',
  },
  'Noticing the critic': {
    understanding: 'An inner critic can sound like an authority because its language is familiar and forceful. It may repeat standards learned from family, school, work or past relationships, but familiarity is not proof of accuracy. Notice the difference between an observation, a standard and an insult. Observations can guide action; insults usually provide little usable information. Understanding this distinction does not require identifying where every thought came from.',
    example: '“I interrupted someone” describes a behaviour. “I must never make anyone uncomfortable” is a rigid standard. “I am unbearable” turns one moment into a judgement about your whole self.',
    adjustment: 'Do not search for your worst memory. Use a mild, recent example and stop if reflection becomes distressing. It is enough to recognise a phrase and ask whether it gives you any useful direction.',
  },
  'Time with yourself': {
    understanding: 'Being alone and feeling lonely are different experiences. Chosen time alone can help you notice preferences without negotiating them with others. Unwanted isolation can be painful and calls for connection rather than more solitary practice. This lesson is about a small period of choice, not testing whether you can manage without people. You are allowed to want both independence and companionship.',
    example: 'For a few minutes, choose music, a drink or a place to sit because you prefer it. Notice whether the choice feels pleasant, unfamiliar, neutral or uncomfortable without turning that reaction into a verdict about yourself.',
    adjustment: 'If solitude makes you feel less safe, choose a public place or have someone nearby. Reaching out is not failing the exercise. Practical support and connection can be the right response.',
  },
  'What you value': {
    understanding: 'Values describe qualities you want to bring to your actions, such as care, honesty or curiosity. They differ from goals, which can be completed, and from expectations imposed by other people. A value can guide a tiny choice even when a larger outcome is uncertain. It should not become another demanding rule. Caring about people, for example, does not require being available to everyone at every moment.',
    example: 'If learning matters to you, asking one genuine question may express it. If care matters, resting so you can respond thoughtfully may be as relevant as doing something for another person.',
    adjustment: 'Choose a value that feels yours rather than impressive. Conflicting values are normal; you may need to balance honesty with privacy or care with boundaries. There is no single correct list.',
  },
  'Kindness to the body': {
    understanding: 'Body kindness focuses on how you treat your body, not how positively you can evaluate its appearance. Neutral care can include comfortable clothing, nourishment, medical attention or less exposure to critical commentary. Body-image distress has many influences and cannot be reduced to a confidence problem. You do not need to inspect your appearance or become grateful for every part of your body to practise care.',
    example: 'Choose one supportive action that does not involve a mirror, weighing or comparison. That might be adjusting an uncomfortable chair or stepping away from appearance-focused social media.',
    adjustment: 'If food, weight or appearance concerns affect your health or daily life, seek appropriate professional support. This course does not prescribe diets, weight changes or body-checking exercises.',
  },
  'Small preferences': {
    understanding: 'A preference is information about what fits you in a particular moment. It is not a demand that everyone must accommodate, and it does not need a complex explanation. People who frequently adjust to others may find preferences hard to recognise. Small, low-stakes choices let you practise hearing your own response without making a major decision or confronting a difficult relationship.',
    example: 'Notice whether you would prefer quiet or company, an earlier or later break, or one familiar meal rather than another. You can express the preference without claiming that it is more important than anyone else’s.',
    adjustment: 'When a choice affects others, negotiate rather than silently agree. If expressing a preference could put you at risk, prioritise safety and seek support; assertiveness is not a requirement in unsafe situations.',
  },
  'Mistakes are human': {
    understanding: 'A mistake can have consequences without defining your entire identity. Repair begins by understanding what happened, what impact it had and what can reasonably change. Shame often shifts attention toward proving you are not a bad person; responsibility shifts attention toward the affected situation. You can acknowledge harm while refusing the idea that you must punish yourself indefinitely to show you care.',
    example: 'After forgetting an appointment, an honest apology and a practical reminder may be more useful than repeatedly replaying the event. The other person is allowed to have feelings about it; you do not have to secure immediate forgiveness.',
    adjustment: 'Choose a manageable mistake rather than an overwhelming experience. If responsibility is unclear, discuss it with someone trustworthy instead of assuming every difficult event was your fault.',
  },
  'Keeping what helps': {
    understanding: 'A course gives you experiments rather than instructions that must work for everyone. Look back at your own experience: what was useful, what felt neutral and what made things harder? A preference may change with circumstances. Keeping one realistic practice is more sustainable than turning every lesson into a daily obligation. The amount you completed is not a measure of your worth.',
    example: 'You might keep the habit of pausing before agreeing to a request while leaving a writing exercise behind. Write why the first helped, rather than choosing it just because it was easy to tick off.',
    adjustment: 'If no practice was useful, record that honestly. You can ask a therapist for a different approach. Revisit a lesson when relevant, without treating a return as evidence that you have gone backwards.',
  },
  'Your stress signals': {
    understanding: 'Stress may show up through thoughts, feelings, physical tension and changes in behaviour. These signs are not specific enough to diagnose a condition or prove what caused it. Their value is practical: they may tell you to check your needs and circumstances. Compare with your own usual experience rather than assuming everyone responds the same way. Sleep, illness, medication and changing demands can all matter.',
    example: 'You might notice a tense jaw and rushing through meals during busy weeks. That observation suggests checking workload and basic needs; it does not establish that stress is the only cause.',
    adjustment: 'Choose one or two early signals instead of repeatedly scanning your body. Persistent, new or concerning physical symptoms deserve medical advice. The practice is not a replacement for assessment.',
  },
  'Shutting down is protection': {
    understanding: 'Feeling numb, slowed down or unable to begin can happen when demands exceed available capacity. There are also other possible causes, including depression, physical illness and medication effects. Calling every shutdown protective would oversimplify it. A helpful first response is to reduce immediate demands and check basic needs while remaining open to assessment. You do not need to force intense feeling or productivity to demonstrate recovery.',
    example: 'After a demanding week, answering every message may feel impossible. A brief holding reply, food and a quiet pause may be more manageable than trying to clear the entire backlog.',
    adjustment: 'If numbness persists, functioning becomes difficult or you feel unsafe, seek professional support. Gentle activity can be an experiment, but it is not a rule to push through exhaustion.',
  },
  'A 2-minute reset': {
    understanding: 'A brief reset creates a pause between a demand and your response. It does not solve the demand or guarantee a change in mood. During the pause, reduce unnecessary input, orient to the room and decide what needs attention next. The value may be a clearer decision or a little less rushing rather than relaxation. Even a neutral pause can be useful if it helps you respond more deliberately.',
    example: 'Before replying to a stressful message, put the phone down, notice the chair supporting you and consider whether the reply needs to be immediate. You can return to the message with the issue still unresolved.',
    adjustment: 'Keep your breathing natural if counting feels uncomfortable. Use a shorter pause when two minutes is not practical. If urgent action is needed, do that first rather than using a reset to delay it.',
  },
  'Make the load smaller': {
    understanding: 'Overload is not always a problem with organisation. It can reflect too many responsibilities, insufficient money, lack of support or demands that cannot all be met. Simplifying means distinguishing what you can influence from what requires help or negotiation. Removing one unnecessary task can matter, but it should not disguise structural difficulties as personal failure. Some obligations need redistribution rather than a better checklist.',
    example: 'Instead of finding a faster way to do every household task, ask which task can wait, be shared or be done less often. A smaller load is different from expecting yourself to work more efficiently.',
    adjustment: 'Protect essential health, care and safety needs. If you cannot reduce the load alone, identify one person, workplace service or community resource that may help with a specific part.',
  },
  'Reaching out': {
    understanding: 'Support is easier to respond to when the request is concrete. You may want listening, practical help, company or professional advice, and different people can offer different things. Asking clearly does not guarantee a yes. A refusal can reflect someone’s capacity rather than your value. Building support means having more than one possible route, not expecting one person to meet every need.',
    example: 'Try “Could you listen for ten minutes without offering solutions?” or “Can you help me make this appointment?”. These requests give the other person a clearer idea of what would help.',
    adjustment: 'Choose someone reasonably safe. You do not owe personal details to someone who dismisses or harms you. If personal contacts are unavailable, consider a professional or community support service.',
  },
  'Rest without guilt': {
    understanding: 'Guilt about resting can come from rules about usefulness, responsibility or what others expect. Feeling guilty is not proof that rest is wrong. Rest serves basic needs and does not have to be earned by exhaustion. Practical obligations still matter, but they can be considered alongside your capacity rather than used to deny every pause. Rest may involve sleep, quiet, enjoyable activity or a reduction in demands.',
    example: 'You may feel pulled to finish one more task before sitting down. Ask whether the task genuinely cannot wait or whether a familiar rule is setting the condition for rest.',
    adjustment: 'Start with a realistic pause rather than a perfectly restful evening. If guilt remains, you can rest with the feeling present. Persistent exhaustion needs assessment and support, not only permission to take breaks.',
  },
  'Your early-warning plan': {
    understanding: 'An early-warning plan links observations to actions you can reasonably take. It is not a prediction that you will burn out or a guarantee you can prevent distress. Write what you tend to notice, what you can reduce and when to ask for help. The most useful plan is accessible during a difficult day and includes support beyond self-management. Review it as circumstances change.',
    example: '“If I skip meals while working, I will step away for food and discuss the workload if it keeps happening.” This is more useful than “I will stop being stressed”.',
    adjustment: 'Use observations you actually recognise. If you do not know your warning signs, keep the plan provisional. Worsening symptoms, persistent shutdown or difficulty meeting basic needs are reasons to seek professional advice.',
  },
  'What overwhelm really is': {
    understanding: 'Overwhelm describes a felt mismatch between demands and available capacity. Capacity changes with sleep, health, resources and support; it is not a fixed character trait. When demands pile up, attention can narrow and even simple decisions may feel difficult. The answer is not always to become calmer so you can carry more. You may need fewer demands, clearer priorities, assistance or permission to postpone something.',
    example: 'A week containing illness, caring responsibilities and work deadlines may be genuinely too full. Acknowledge the situation before deciding that you need more discipline.',
    adjustment: 'Choose one part of the load to examine. Do not turn this course into another obligation to complete perfectly. If basic needs or safety are affected, make human support part of the response.',
  },
  'Your early warning signs': {
    understanding: 'Early signs are changes you notice before demands feel unmanageable. They might include rushing, irritability, difficulty deciding or withdrawing from contact. A useful sign is personal and observable, not a diagnosis. Look for a repeated association in your own experience, while recognising that a few examples cannot establish a cause. The purpose is to notice sooner and make a small adjustment.',
    example: 'If you repeatedly find yourself cancelling breaks during difficult weeks, protecting one break may be worth trying. Keep the observation tentative rather than deciding every cancelled break means burnout is coming.',
    adjustment: 'Notice once or twice, not constantly. Body monitoring can increase distress for some people. You can focus on an ordinary behaviour such as meal timing instead of checking physical symptoms.',
  },
  'Getting it out of your head': {
    understanding: 'Writing down tasks can reduce the effort of trying to remember them all at once. A written list is a record, not a commitment to finish every item. Separate tasks, worries, other people’s expectations and things outside your control. Seeing them together may reveal a genuine overload rather than a manageable pile. The next step is choosing what needs action, support, delay or no action.',
    example: '“Book an appointment” is a task. “I must have my whole life figured out” is an expectation. They need different responses even though both can occupy your attention.',
    adjustment: 'Use a short list if a full inventory feels overwhelming. Stop before writing becomes another form of rumination. A trusted person can help sort practical priorities without reading anything you want to keep private.',
  },
  'Drains and restorers': {
    understanding: 'Energy is affected by circumstances as well as activities. Something enjoyable can still be tiring, and a necessary activity can be both meaningful and draining. Avoid dividing your life into wholly good and bad categories. Notice the cost, the benefit and the support needed. Restoring activities may provide connection, sensory quiet, nourishment or enjoyment; they do not have to make you feel productive.',
    example: 'Caring for someone may matter deeply and still leave you exhausted. The response may be respite or shared responsibility rather than abandoning the relationship or blaming yourself for finding it hard.',
    adjustment: 'Try a small adjustment and notice your experience. Do not assume an activity should restore you because other people enjoy it. Persistent fatigue deserves medical attention alongside changes to daily demands.',
  },
  'Week 1 review': {
    understanding: 'A review separates what you observed from what you infer. Looking back over several days may suggest useful questions, but it cannot prove that one action caused a mood change. Sleep, events and support may have changed too. Keep statements close to the evidence: what happened, how you felt and what you tried. Learning includes recognising that something was not useful or that more support is needed.',
    example: '“Tuesday felt less rushed after I delayed one task” is an observation. “Delaying tasks always fixes my anxiety” goes beyond what that day can show.',
    adjustment: 'If you missed days or did not record ratings, do not reconstruct scores from memory. Review what you actually remember in ordinary words and allow gaps to remain gaps.',
  },
  'Urgent, important and neither': {
    understanding: 'Urgency concerns timing; importance concerns consequences and values. A loud request can feel urgent without being the most important need. Basic care may be important even when nobody is pressing you about it. Sorting tasks helps reveal conflicting demands, but no matrix can resolve every practical constraint. When two essentials compete, help or renegotiation may be more useful than trying to prioritise harder.',
    example: 'An unanswered routine message may feel more urgent than eating because it is visible. Check the actual deadline and consequences before allowing it to displace a basic need.',
    adjustment: 'Keep health, safeguarding and genuine deadlines in view. If everything on the list is essential, the problem may be capacity. Discuss what can be shared, delayed or supported rather than silently accepting an impossible plan.',
  },
  'The next small step': {
    understanding: 'A small step describes an action rather than an outcome. “Finish the report” contains many decisions; “open the document and write one heading” is a concrete start. Making an action smaller can reduce uncertainty, but it does not guarantee momentum or remove fatigue. You are allowed to stop after the agreed step. The purpose is to test what is manageable under current conditions.',
    example: 'If contacting a service feels too much, the next step may be finding the phone number rather than making the call immediately. Asking someone to sit with you may be another valid step.',
    adjustment: 'If even a tiny step is not possible, check whether you need rest, information, practical support or assessment. Difficulty starting is not automatically a motivation problem.',
  },
  'Good enough for today': {
    understanding: 'Good enough means meeting the real requirements of a task without adding unnecessary standards. It is not appropriate to lower safety or professional responsibilities. For ordinary low-risk tasks, perfectionism may lead to repeated editing, delay or avoidance. Decide what completion actually requires before beginning. This makes the stopping point less dependent on whether you feel fully satisfied or certain.',
    example: 'A routine email may need a clear request and accurate details, not a flawless tone. A medical or safety task may need checks that should not be skipped. Context determines the standard.',
    adjustment: 'Choose a low-stakes task for the experiment. Notice discomfort after stopping without immediately rechecking. If the consequences are unclear, ask for guidance rather than guessing what standard is sufficient.',
  },
  'A kind no': {
    understanding: 'A boundary states what you can offer or accept. It does not control the other person’s reaction. Warmth can help communication, but you do not need a perfect explanation to have a limit. A holding response gives you time to check capacity before agreeing. Distinguish discomfort, such as disappointment, from danger: the first may be tolerable; the second calls for safety planning and support.',
    example: '“I cannot take that on this week” is clear. A smaller yes might be “I can help for ten minutes, but I cannot manage the whole task”. Only offer the smaller yes if it is genuinely possible.',
    adjustment: 'Do not practise a direct refusal with someone who may retaliate or harm you. Choose a safer request or seek confidential professional support about the relationship.',
  },
  'Week 2 review': {
    understanding: 'Reviewing priorities, small steps and boundaries is about fit rather than performance. A method may help one demand and not another. Notice whether something became clearer, whether the workload actually changed and what still requires support. Feeling uncomfortable after setting a boundary does not prove it was wrong, while feeling relieved does not prove every consequence has been resolved.',
    example: 'You might have delayed a non-essential task but still faced a difficult deadline. Record both. Recognising a remaining problem is part of the review, not evidence that the week failed.',
    adjustment: 'Keep one practical change for the coming week rather than adding every technique to a daily checklist. Missing a lesson does not require starting the course again.',
  },
  'Your stress system': {
    understanding: 'Stress responses can affect attention, muscle tension, digestion, sleep and the pace of breathing. These changes are influenced by many factors, and the same symptom can have different causes. Understanding the response can reduce confusion without reducing all distress to physiology. Settling physically may support a clearer decision, but changing an unsafe or unsustainable situation can be more important than regulating within it.',
    example: 'If you tense up before opening work messages, a brief pause may help you read one message. If the messages contain ongoing mistreatment, support and action about the situation are also needed.',
    adjustment: 'Choose comfortable, unforced breathing or an external grounding anchor. New chest pain, severe breathlessness or other concerning symptoms need medical care, not a stress explanation from this course.',
  },
  'Taming overthinking': {
    understanding: 'Repeated thinking may promise that one more analysis will remove uncertainty. Sometimes it produces a useful decision; sometimes it returns to the same unanswered question. Look at what the process is doing, not just whether the topic is important. You can acknowledge an unresolved concern and direct attention toward an action, a break or support. That is not the same as convincing yourself nothing bad can happen.',
    example: 'After replaying a conversation several times, ask whether there is a specific repair to make. If there is not, returning to your evening may be more useful than another replay.',
    adjustment: 'Do not replace rumination with repeated reassurance, probability checking or an effort to block thoughts. If loops are persistent or compulsive, discuss them with a qualified professional.',
  },
  'Rest without earning it': {
    understanding: 'Rest is a need rather than a reward for producing enough. Rules such as “I must finish everything first” can make rest impossible because responsibilities rarely end completely. A realistic pause allows unfinished things to remain unfinished where it is safe to do so. This is different from neglecting essential care; it means including your own limits in decisions about what can wait.',
    example: 'An ordinary household task may be left until tomorrow so you can eat or sleep. The discomfort of leaving it unfinished may reflect a familiar standard rather than a real emergency.',
    adjustment: 'Choose a manageable period of rest. Quiet is not restorative for everyone; gentle movement, company or enjoyable activity may fit better. Persistent sleep or exhaustion problems need appropriate assessment.',
  },
  'Coming back to now': {
    understanding: 'Present-moment attention is a flexible skill, not an instruction to forget the past or stop planning. Notice part of the immediate environment while allowing thoughts to be present. This can help when imagined futures consume attention, but it does not settle every emotional or practical issue. You may return to the concern later with more support or a clearer question.',
    example: 'While worrying about tomorrow, notice the texture of a cup, the light in the room or a nearby sound. You do not need to scan every sense or complete a sequence perfectly.',
    adjustment: 'If inward focus or closing your eyes feels uncomfortable, keep your eyes open and use external details. Stop a practice that intensifies distress rather than forcing yourself to continue.',
  },
  'Week 3 review': {
    understanding: 'This week’s practices concern how you respond to stress, thoughts and the need for rest. Their usefulness should be judged from your experience, not an expectation that every session must lower a rating. Sometimes a practice helps you choose a next step while your feelings remain the same. Sometimes it does not help. Both are information worth keeping without turning them into psychological conclusions.',
    example: '“Grounding helped me return to cooking, although I still felt anxious” describes a practical effect. It is more precise than saying the exercise cured anxiety or did nothing because the feeling remained.',
    adjustment: 'Compare situations cautiously. Avoid adding missing ratings or assuming a trend from a single good day. Choose what to keep and what to discuss with a therapist if support is available.',
  },
  'Your values compass': {
    understanding: 'Values can help distinguish an action that matters to you from one driven mainly by fear of judgement. They are directions, not achievements or evidence that you are a good person. A values-based action must still fit your resources and safety. Caring does not mean carrying every responsibility; honesty does not require disclosing private information to everyone.',
    example: 'If connection matters, a short message to someone safe may express it. If health matters, arranging support or allowing rest may be more relevant than adding another demanding routine.',
    adjustment: 'Notice whether the value sounds like your own preference or someone else’s expectation. Start with a small expression rather than a major life decision made under pressure.',
  },
  'Kinder self-talk': {
    understanding: 'A useful inner response is accurate, proportionate and directed toward what is needed. It can acknowledge responsibility without making a global judgement about you. Kindness is not an instruction to agree with every feeling or remove every consequence. It is a way of addressing difficulty without adding humiliation. Neutral language is often a realistic starting point when reassuring phrases feel unbelievable.',
    example: 'Replace “I am useless” with “I am finding this task difficult and may need help”. The second sentence offers information and a possible response; the first mostly adds pain.',
    adjustment: 'Use a phrase you can say honestly. Do not repeat a positive statement until you feel convinced. If criticism reflects ongoing mistreatment, support about the situation matters alongside changing your self-talk.',
  },
  'When setbacks happen': {
    understanding: 'A setback is an event or change in circumstances, not a reset of everything you have learned. Skills can be harder to access when sleep, health, demands or support change. Ask what the situation needs now rather than whether you should be further ahead. A realistic restart may involve making the plan smaller, asking for help or returning to basic care before another experiment.',
    example: 'After a difficult week, choose one previously useful response rather than catching up on every missed practice. Record what changed in the week without assuming the setback proves a permanent pattern.',
    adjustment: 'If symptoms worsen or daily functioning becomes harder, seek professional support. A course should not be used to postpone needed care or pressure you into handling everything alone.',
  },
  'Your personal plan': {
    understanding: 'A personal plan combines what matters to you with what is feasible. It should include ordinary needs, limits, practical support and signs that more help is necessary. Use your own observations rather than filling it with techniques simply because they appear in the course. A plan can be provisional. Its usefulness depends on whether you can access it during a difficult day, not how complete it looks.',
    example: 'Write one early sign, one manageable response, one responsibility that can be shared and one contact for support. “Ask for help with this task” can be more realistic than “stay calm all week”.',
    adjustment: 'Leave uncertain parts labelled uncertain. Review the plan when your circumstances change. Keep urgent-help information accessible separately; this course is not emergency care.',
  },
  'Finishing the course': {
    understanding: 'Finishing records that you have worked through the course material. It does not certify mental health, diagnose recovery or establish that symptoms improved. You may have gained useful language, found one helpful response or learned that you need something different. Those outcomes can matter even if feelings remain difficult. Continuing support should be based on your needs rather than the fact that the final page has been reached.',
    example: 'Write one thing you understand more clearly and one thing you want support with. A certificate marks course completion only; it is not a professional qualification or a measure of your wellbeing.',
    adjustment: 'You can revisit lessons and keep your saved position. There is no requirement to begin a new programme immediately or maintain a streak. Take a break or seek human support where needed.',
  },
};

export function dailyLearningFor(moduleTitle: string): DailyLearning | undefined {
  if (!/^(?:Week \d+, )?Day \d+:\s*/i.test(moduleTitle)) return undefined;
  return DAILY_LEARNING[moduleTitle.replace(/^(?:Week \d+, )?Day \d+:\s*/i, '')];
}