import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 2 of the full-length reads: trauma and adverse experiences. Same shape
 * as libraryGuidesClinical.ts. Reads about abuse and sexual violence put
 * safety first and point to human help; none asks the reader to describe
 * what happened.
 */
export const CLINICAL_GUIDES_2: LibraryGuide[] = [
  {
    id: 'complex-trauma',
    category: 'trauma-informed',
    subtopic: 'Complex and long-term trauma',
    title: 'Complex trauma: when hurt happened again and again',
    summary: 'Trauma that went on for a long time, often in childhood or in close relationships, can shape how you feel about yourself, other people and safety. Healing is possible, step by step.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Complex trauma describes the effects of trauma that was repeated or went on for a long time, usually in situations that were hard or impossible to escape. Examples include ongoing abuse or neglect in childhood, long-term domestic abuse, being trafficked or held captive, or growing up with a parent whose behaviour was frightening or unpredictable.

Some people with complex trauma meet the criteria for complex post-traumatic stress disorder (complex PTSD), which is recognised in the World Health Organization's ICD-11. It includes the core symptoms of PTSD, such as reliving and avoiding reminders, plus three further areas: difficulty managing emotions, a deep sense of being worthless, ashamed or different, and difficulty feeling close to others.

You do not need a diagnosis to recognise yourself here, and you do not need to remember everything that happened.`,
      },
      {
        heading: 'Why it has such a deep effect',
        body: `When danger is repeated, especially when it comes from people who were supposed to keep you safe, the nervous system adapts to survive. It may stay on high alert, ready for the next threat, or shut down to get through what cannot be escaped.

Children in particular make sense of what is happening by blaming themselves, because believing "I am bad" can feel safer than believing "the people I depend on are dangerous". That belief can stay long after the danger has ended.

None of these adaptations are signs of weakness. They were ways of surviving. The difficulty is that they can carry on in situations that are now safe, making daily life and relationships harder than they need to be.`,
      },
      {
        heading: 'How it can show up',
        body: `People with complex trauma often describe some of these:
- Feeling on edge, jumpy or unable to relax, even when nothing is wrong
- Emotions that feel overwhelming, or feeling numb and far away
- A deep, lasting sense of shame, worthlessness or being "broken"
- Finding it hard to trust people, or trusting people who turn out to be unsafe
- Feeling very alone, even with others
- Strong reactions to reminders, sometimes without knowing why
- Physical symptoms such as pain, exhaustion, or digestive problems
- Gaps in memory, or feeling disconnected from yourself
- Finding it hard to set boundaries or know what you want`,
      },
      {
        heading: 'Things to try',
        body: `Start with safety and steadiness, not with the past. Most trauma therapies begin by building a sense of safety in the present and skills for managing distress. Talking about what happened can come later, if at all, and only when you feel ready.

Learn your window of tolerance. This is the zone where you can feel emotions without being overwhelmed or shutting down. Notice the signs that you are leaving it: racing heart, anger, panic, or going blank and numb. The "Know your window" exercise helps you map your signs and what brings you back.

Use grounding when the past feels present. Name five things you can see, press your feet into the floor, hold something cold, or say the date and where you are. These remind your body that you are here, now.

Notice the shame voice, and answer it gently. When you think "it was my fault" or "I am disgusting", try adding, "That is what I learned to believe. It is not the truth about me."

Build safe connection slowly. Choose one or two people, or a support group, where you can be a little more yourself. Safe relationships are part of how healing happens.

Look after your body. Sleep, regular food, movement and time outdoors steady the nervous system. They are not a cure, but they make everything else easier.`,
      },
      {
        heading: 'An example',
        body: `Leah, 40, grew up with a father who drank and was violent, and a mother who was too frightened to protect her. As an adult she is successful at work but feels like a fraud. She is constantly alert to other people's moods and apologises for everything. She has had several relationships with controlling partners. When her manager raises his voice, even slightly, she freezes and cannot think.

In therapy, the first months were not about her childhood at all. They focused on noticing when she was leaving her window of tolerance, practising grounding, and learning to say "I need a minute" when she froze. Only when she felt steadier did she begin, at her own pace, to work through memories using trauma-focused therapy. The shame did not disappear, but it got quieter. For the first time, she could see the frightened child in those memories with compassion rather than disgust.

This is a composite example. Healing from complex trauma is usually slow and not in a straight line, but it is very possible.`,
      },
      {
        heading: 'What therapy can involve',
        body: `Treatment for complex trauma is often described in phases:
- Stabilisation: building safety, routines, and skills to manage emotions and grounding
- Processing: working through traumatic memories, at a pace you control, using approaches such as trauma-focused CBT, EMDR or narrative exposure therapy
- Reconnection: building a life and relationships that reflect who you are now

Other helpful approaches include compassion-focused therapy for shame, sensorimotor and body-based therapies, schema therapy and dialectical behaviour therapy (DBT) skills for overwhelming emotions.

The relationship with your therapist matters a great deal. You are allowed to take time to find someone who feels safe, to ask how they work, and to say when something is too much.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Feeling worse for a while when you begin to look at trauma is common. If it happens, slow down and return to grounding and stabilisation. You are not failing; you may simply be moving faster than your nervous system is ready for.

Healing is rarely a straight line. Anniversaries, stress or new relationships can bring old feelings back. Each time, you are likely to recover a little faster than before.`,
      },
      {
        heading: 'When to look for more support',
        body: `Complex trauma usually benefits from professional support from someone trained in trauma. Talk to your GP or a doctor, or look for a therapist who specialises in complex trauma or complex PTSD.

Get support soon if:
- Flashbacks, nightmares or dissociation are frequent
- You are using alcohol, drugs, self-harm or other ways to cope that are hurting you
- You feel unable to keep yourself safe

If you are in danger now, or having thoughts of ending your life, please use Get help now or contact your local emergency number.`,
      },
    ],
    tryIt: { label: 'Open Know your window', to: '/tools?tool=know-your-window' },
    talkPrompt: 'I think I have been affected by trauma that went on for a long time, and I want to understand it.',
    faq: [
      { q: 'What is the difference between PTSD and complex PTSD?', a: 'Complex PTSD includes the symptoms of PTSD plus lasting difficulties with emotions, a deep sense of shame or worthlessness, and trouble feeling close to others. It usually follows repeated or long-lasting trauma.' },
      { q: 'Do I have to talk about my trauma in therapy?', a: 'Not straight away, and not in detail unless you choose to. Most trauma therapy begins with building safety and skills in the present.' },
    ],
    references: [
      'World Health Organization (2019). ICD-11: 6B41 Complex post traumatic stress disorder.',
      'Herman, J. L. (2015). Trauma and Recovery (revised ed.). Basic Books.',
      'Cloitre, M. et al. (2012). The ISTSS Expert Consensus Treatment Guidelines for Complex PTSD in Adults.',
      'National Institute for Health and Care Excellence (2018). Post-traumatic stress disorder (NG116).',
    ],
  },
  {
    id: 'domestic-abuse-coercive-control',
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    title: 'Domestic abuse and coercive control',
    summary: 'Abuse is not always physical. Being controlled, isolated, threatened or made to feel afraid by a partner or family member is abuse, and help is available.',
    minutes: 8,
    sections: [
      {
        heading: 'If you are in danger now',
        body: `If you are in immediate danger, call your local emergency number. If you cannot speak, many emergency services have a silent option; in the UK, call 999 and press 55 when prompted.

If you are worried someone might check your phone or this app, use a device they cannot access, and remember that browser history and saved notes can be seen. Get help now lists confidential helplines for where you live.`,
      },
      {
        heading: 'What it is',
        body: `Domestic abuse is a pattern of behaviour used by a partner, ex-partner or family member to control, frighten or harm another person. It can affect anyone, whatever their gender, age, sexuality, culture or background.

It can include:
- Physical violence, or threats of it
- Sexual abuse, including pressure or force to do sexual things
- Emotional abuse: constant criticism, humiliation, name-calling, making you doubt your memory or sanity
- Financial abuse: controlling money, stopping you working, running up debts in your name
- Digital abuse: monitoring your phone, location or messages
- Coercive control

Coercive control is a pattern of behaviour that takes away a person's freedom bit by bit. It might involve isolating you from friends and family, monitoring where you go, controlling what you wear or eat, making rules you must follow, and punishing you when you do not. It is a crime in several countries, including the UK.`,
      },
      {
        heading: 'Why it is so hard to see, and to leave',
        body: `Abuse often starts slowly, after a period of intense affection. Controlling behaviour may be explained as love or concern: "I just worry about you", "I want you all to myself". Over time, the rules tighten, confidence wears down, and it becomes harder to see what is happening.

People stay in abusive relationships for many reasons: fear of what will happen if they leave, love and hope that the person will change, children, money, housing, immigration status, shame, or isolation from anyone who could help. Leaving can also be the most dangerous time, which is why planning with a specialist service matters.

If you are in this situation, none of it is your fault. The only person responsible for abuse is the person who chooses to be abusive.`,
      },
      {
        heading: 'Signs to notice',
        body: `You might notice that you:
- Feel afraid of how your partner or family member will react
- Change your behaviour to avoid upsetting them
- Have stopped seeing friends or family because it causes problems
- Need permission to spend money, go out or see people
- Are often told you are stupid, crazy, worthless or to blame
- Have your phone, messages or location checked
- Are threatened with harm, losing your children, being reported or being outed
- Feel you are "walking on eggshells" most of the time

You do not need to have been hit for it to be abuse.`,
      },
      {
        heading: 'Things that can help',
        body: `Talk to a specialist domestic abuse service. They are confidential, free in many countries, and will not pressure you to leave before you are ready. They can help you understand your options and make a safety plan that fits your situation.

Make a safety plan with a specialist. This may include a safe place to go, important documents and essentials kept somewhere safe, code words with trusted people, and how to get help quickly. Keep any written plan somewhere the abusive person cannot find it, not in a shared phone or app.

Tell one person you trust. Even if you are not ready to leave, someone who knows what is happening can help in an emergency.

Keep a record if it is safe to do so. Dates, what happened and any injuries can help later with legal protection. Specialist services can advise on doing this safely.

Look after yourself where you can. Abuse wears down confidence and wellbeing. Small acts of care for yourself are not selfish; they help you stay strong.`,
      },
      {
        heading: 'If you are supporting someone',
        body: `If you think someone you care about is being abused:
- Listen and believe them. Do not judge or pressure.
- Tell them it is not their fault, and that you are there for them.
- Avoid criticising the abusive person directly, which can push the person to defend them.
- Respect their decisions, even if they are not ready to leave.
- Share information about specialist services and offer practical help.
- If you believe they are in immediate danger, call emergency services.

Staying in touch matters. Abusers often try to isolate people, so steady, patient contact can be a lifeline.`,
      },
      {
        heading: 'After abuse',
        body: `Leaving an abusive relationship can bring relief, but also grief, fear, confusion and exhaustion. Many people experience trauma reactions such as nightmares, anxiety or being constantly on guard. Rebuilding confidence and trust takes time.

Specialist counselling for survivors of domestic abuse, trauma-focused therapy and support groups can all help. You deserve a life free from fear.`,
      },
    ],
    tryIt: { label: 'Open Get help now', to: '/get-help' },
    talkPrompt: 'I am worried about how someone close to me treats me and I want to understand if it is abuse.',
    faq: [
      { q: 'What is coercive control?', a: 'Coercive control is a pattern of controlling behaviour, such as isolating, monitoring, threatening and humiliating someone, that takes away their freedom. It is a form of domestic abuse and a crime in several countries.' },
      { q: 'Is it abuse if they have never hit me?', a: 'Yes. Domestic abuse includes emotional, financial, sexual and digital abuse and coercive control, as well as physical violence.' },
    ],
    references: [
      'Stark, E. (2007). Coercive Control: How Men Entrap Women in Personal Life. Oxford University Press.',
      'National Institute for Health and Care Excellence (2014). Domestic violence and abuse: multi-agency working (PH50).',
      'World Health Organization (2013). Responding to intimate partner violence and sexual violence against women: WHO clinical and policy guidelines.',
      'Home Office (2023). Controlling or Coercive Behaviour Statutory Guidance Framework.',
    ],
  },
  {
    id: 'after-sexual-violence',
    category: 'trauma-informed',
    subtopic: 'Abuse and violence',
    title: 'After sexual violence',
    summary: 'Whatever happened, and whenever it happened, it was not your fault. There is no right way to react, and support is available when you are ready.',
    minutes: 8,
    sections: [
      {
        heading: 'If it has just happened',
        body: `If you are in danger, call your local emergency number. If you are hurt, get medical help.

If it happened recently, a sexual assault referral centre or similar service can offer medical care, emergency contraception, tests for infections and, if you want, the option to collect forensic evidence. You do not have to report to the police to use these services, and you can decide later. Get help now lists services where you live.`,
      },
      {
        heading: 'What it is',
        body: `Sexual violence is any sexual act that happens without consent. It includes rape, sexual assault, sexual abuse in childhood, being pressured or coerced into sex, unwanted touching, and image-based abuse such as sharing intimate images without consent.

Consent means freely and actively agreeing. It cannot be given by someone who is asleep, unconscious, very drunk or drugged, frightened, or under pressure. It can be withdrawn at any time. Being in a relationship, or having said yes before, does not mean consent.

Sexual violence is most often carried out by someone the person knows: a partner, ex-partner, friend, family member or colleague.`,
      },
      {
        heading: 'Common reactions',
        body: `There is no right or wrong way to react. Common responses, immediately or years later, include:
- Shock, numbness or feeling unreal
- Fear, anxiety and feeling unsafe
- Shame, guilt or self-blame
- Anger
- Flashbacks, nightmares or intrusive memories
- Avoiding places, people or situations that bring it back
- Changes in how you feel about your body, sex or relationships
- Trouble sleeping, eating or concentrating

Many people freeze during an assault. This is an automatic survival response of the nervous system, not a choice and not a sign of consent. If you froze, went along with it to stay safe, or did not fight, you are not to blame.`,
      },
      {
        heading: 'Things that can help',
        body: `Go at your own pace. You do not have to talk about what happened until you are ready, and you do not have to tell anyone you do not want to.

Ground yourself when memories come. Name things you can see and hear, feel your feet on the floor, hold something with a strong texture or temperature, and remind yourself where you are and that you are safe now. The Grounding exercise in the Toolkit can guide you through it.

Notice self-blame, and challenge it gently. "I should have" thoughts are very common. Try asking: would I blame a friend who had been through this? The responsibility lies entirely with the person who chose to harm you.

Look after your body kindly. Rest, eat, wash in a way that feels comfortable, and do things that help you feel at home in your body, at whatever pace feels okay.

Reach out to a specialist service when you feel able. Rape crisis and sexual violence services offer confidential support, whether it happened last week or decades ago.`,
      },
      {
        heading: 'Telling someone',
        body: `Choosing whether, when and who to tell is your decision. Some people find it helps to start with a specialist helpline, where they can talk anonymously.

If you decide to tell someone close to you, it may help to choose a calm time and to say what you need from them, such as "I just need you to listen".

You can also decide whether to report to the police. A specialist service can explain what that involves and support you through it, whatever you choose.`,
      },
      {
        heading: 'Supporting someone who tells you',
        body: `If someone tells you they have experienced sexual violence:
- Believe them, and tell them you believe them
- Listen without asking for details or "why" questions
- Tell them it was not their fault
- Let them make their own choices about what to do next
- Offer information about specialist services, without pressure
- Look after yourself too. Hearing this can be distressing.

Being believed and supported by the first person told can make a big difference to recovery.`,
      },
      {
        heading: 'When to look for more support',
        body: `Trauma-focused therapies such as trauma-focused CBT and EMDR are recommended for post-traumatic stress after sexual violence. Specialist sexual violence counselling is available in many places, often free.

Look for support if:
- Memories, flashbacks or nightmares are affecting daily life
- You feel unsafe, numb or unable to cope
- You are using alcohol, drugs or self-harm to get through

If you have thoughts of ending your life, please use Get help now or contact your local emergency number straight away.`,
      },
    ],
    tryIt: { label: 'Open Grounding', to: '/emergency-calm?start=grounding' },
    talkPrompt: 'Something sexual happened to me without my consent and I am not sure how to cope.',
    faq: [
      { q: 'Is it my fault if I froze or did not fight back?', a: 'No. Freezing is an automatic survival response. It is not consent and it does not make you responsible. The only person responsible is the person who caused harm.' },
      { q: 'Can I get support if it happened a long time ago?', a: 'Yes. Specialist sexual violence services support people whether it happened recently or many years ago, including in childhood.' },
    ],
    references: [
      'World Health Organization (2013). Responding to intimate partner violence and sexual violence against women.',
      'National Institute for Health and Care Excellence (2018). Post-traumatic stress disorder (NG116).',
      'Möller, A., Söndergaard, H. P. & Helström, L. (2017). Tonic immobility during sexual assault. Acta Obstetricia et Gynecologica Scandinavica, 96(8), 932 to 938.',
      'Herman, J. L. (2015). Trauma and Recovery (revised ed.). Basic Books.',
    ],
  },
  {
    id: 'dissociation',
    category: 'trauma-informed',
    subtopic: 'Understanding trauma',
    title: 'Dissociation: feeling far away or unreal',
    summary: 'Dissociation is the mind\'s way of stepping back from what feels too much. It can be frightening, but it is a protective response, and there are ways to come back.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Dissociation is a disconnection between thoughts, feelings, memories, the body or surroundings. Everyone dissociates a little: daydreaming, driving somewhere and not remembering the journey, or getting lost in a book.

For some people, dissociation is stronger and more frequent. It can include:
- Depersonalisation: feeling detached from yourself, as if you are watching from outside or your body is not yours
- Derealisation: the world feeling unreal, foggy, flat or dreamlike
- Dissociative amnesia: gaps in memory, sometimes for important events or periods of time
- Identity disruption: feeling like different parts of you have different feelings, ages or ways of being, which in some people is part of a dissociative disorder`,
      },
      {
        heading: 'Why it happens',
        body: `Dissociation is a protective response. When something is overwhelming and you cannot fight or escape, the mind can create distance from it. This is especially common during trauma, and particularly in childhood, where escape is impossible.

Later, the same response can switch on during stress, conflict, reminders of trauma, or even ordinary overwhelm. It can also happen with high anxiety, panic, lack of sleep, and some drugs.

Dissociation is not a sign that you are "going mad". It is a nervous system doing what it learned to do to keep you safe.`,
      },
      {
        heading: 'How it can show up',
        body: `People describe dissociation in many ways:
- "I feel like I am behind glass"
- "Everything looks flat, like a film set"
- "I lost a whole afternoon and do not know what I did"
- "My hands do not feel like mine"
- "I went blank in the middle of the conversation"
- "Part of me feels very young when this happens"

You may also notice numbness, feeling spaced out, not feeling pain, or finding it hard to remember things others tell you happened.`,
      },
      {
        heading: 'Things to try',
        body: `Learn your early signs. Dissociation often builds gradually: a foggy feeling, sounds seeming far away, staring. Noticing early makes it easier to come back.

Ground through your senses. Hold something cold or textured, smell something strong like mint or coffee, name five things you can see, press your feet into the floor, or stand up and move.

Orient to the present. Say out loud where you are, the date, your age, and something you can see. "I am in my kitchen. It is December 2026. I am 32. The kettle is blue."

Keep a grounding kit. A small bag with strong-smelling items, sour sweets, a textured object and a card with orienting statements can help when it is hard to think.

Reduce what overwhelms you. Lack of sleep, stress, alcohol and drugs can all make dissociation worse.

Make a "coming back" plan. The "Coming back to now" exercise in the Toolkit helps you write your signs, what helps and who to contact, so it is ready when you need it.`,
      },
      {
        heading: 'An example',
        body: `Jay, 26, has felt "far away" since his teens. In arguments he goes blank and cannot answer. At work, if someone criticises him, the room suddenly looks flat and far off, and afterwards he cannot remember what was said. For years he thought something was seriously wrong with his brain.

When a therapist explained dissociation, it was the first time it made sense. Jay began noticing the early sign, a ringing quiet in his ears, and keeping a mint in his pocket. When he notices it, he puts the mint in his mouth, presses his feet down and names three things he can see. He also told his partner what happens, so she now says "Are you still with me?" instead of getting frustrated when he goes quiet. It still happens, but less often, and he comes back faster.

This is a composite example.`,
      },
      {
        heading: 'What therapy can involve',
        body: `Treatment for dissociation usually focuses first on safety, grounding and understanding when and why it happens. Trauma-focused therapy may follow, carefully paced so you stay within your window of tolerance.

Approaches used include phase-based trauma therapy, sensorimotor psychotherapy, DBT skills, and specialist therapy for dissociative disorders. A therapist experienced in dissociation will work slowly and collaboratively.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP, a doctor or a therapist if:
- Dissociation happens often or lasts a long time
- You lose time, find things you do not remember doing, or others tell you about things you cannot recall
- It is affecting your safety, for example when driving or crossing roads
- You feel very distressed or frightened by it

If you feel unsafe, or have thoughts of harming yourself, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Coming back to now', to: '/tools?tool=coming-back-to-now' },
    talkPrompt: 'Sometimes I feel far away or unreal, like I am not really here, and I want to understand it.',
    faq: [
      { q: 'Is dissociation dangerous?', a: 'Dissociation itself is a protective response, but it can be risky in some situations, such as driving. If it is frequent or you lose time, talk to a doctor or therapist.' },
      { q: 'What helps when I dissociate?', a: 'Grounding through the senses, such as strong smells, cold or textured objects, and naming where you are and the date, can help you come back to the present.' },
    ],
    references: [
      'Boon, S., Steele, K. & van der Hart, O. (2011). Coping with Trauma-Related Dissociation. Norton.',
      'International Society for the Study of Trauma and Dissociation (2011). Guidelines for treating dissociative identity disorder in adults. Journal of Trauma & Dissociation, 12(2), 115 to 187.',
      'Sierra, M. (2009). Depersonalization: A New Look at a Neglected Syndrome. Cambridge University Press.',
      'Ogden, P., Minton, K. & Pain, C. (2006). Trauma and the Body. Norton.',
    ],
  },
  {
    id: 'medical-trauma',
    category: 'trauma-informed',
    subtopic: 'Understanding trauma',
    title: 'Medical trauma: when healthcare left a mark',
    summary: 'A frightening diagnosis, a difficult birth, intensive care or a painful procedure can leave lasting distress. Your reaction makes sense, and support can help.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Medical trauma is the psychological distress that can follow frightening or painful experiences in healthcare. It can follow:
- A sudden or life-threatening illness, heart attack or stroke
- Intensive care, emergency surgery or resuscitation
- A traumatic birth, for the person giving birth or their partner
- Painful or invasive procedures, especially if you felt out of control or not listened to
- A frightening diagnosis, such as cancer
- Watching someone you love go through any of these

Medical trauma can affect patients, family members and healthcare workers. It is more common than many people realise. For example, a significant number of people experience post-traumatic stress after intensive care or a difficult birth.`,
      },
      {
        heading: 'Why it happens',
        body: `Medical settings can involve many of the things that make experiences traumatic: a threat to life, pain, loss of control, being unable to escape, confusing information, and feeling powerless or unheard. Even when the care was excellent and you are grateful for it, your body may have registered the experience as dangerous.

Many people feel they should be relieved or grateful, and feel guilty about struggling. Both can be true: you can be grateful you survived and still be affected by how frightening it was.`,
      },
      {
        heading: 'How it can show up',
        body: `Medical trauma might show up as:
- Intrusive memories, flashbacks or nightmares about the experience
- Strong anxiety before appointments, tests or results
- Avoiding doctors, hospitals or necessary care
- Panic at medical smells, sounds or sights
- Constantly checking your body for signs something is wrong
- Feeling numb or detached, or not remembering parts of what happened
- Anger at the healthcare system or specific staff
- Difficulty trusting doctors

Avoiding care can become a serious problem in itself, so it is worth getting support if this is happening.`,
      },
      {
        heading: 'Things to try',
        body: `Name it. Recognising that what you are experiencing is a trauma response, not weakness or overreaction, can be a relief in itself.

Fill in the gaps, if you want to. Some people find it helpful to ask their medical team, or request their records, to understand what happened when they were unconscious or confused. Intensive care units sometimes offer follow-up clinics or diaries for this reason.

Prepare for appointments. Write down your questions, bring someone with you, and tell staff that you have had a difficult experience before. You can ask for things that help: explanations before each step, a signal to pause, or a different position.

Ground yourself during difficult moments. Slow breathing, holding something familiar, or focusing on a reassuring phrase can help you stay present during tests or procedures.

Use the "Prepare for an appointment" exercise in the Toolkit to plan what you will say and what will help you feel more in control.`,
      },
      {
        heading: 'An example',
        body: `Nadia, 35, had an emergency caesarean after a long labour. She remembers alarms, people rushing, and being unable to see what was happening. Her baby was fine, and everyone told her how lucky she was. But for months she had nightmares, panicked when she passed the hospital, and could not talk about the birth without shaking. She felt guilty for not simply being happy.

At her six-week check, she told her GP how she was feeling. She was referred to a perinatal mental health service and offered trauma-focused therapy. She also went to a birth reflections service, where a midwife went through her notes and explained what had happened and why. Understanding the gaps helped a great deal. Over several months the nightmares eased, and she could talk about the birth as something that happened, rather than something that kept happening.

This is a composite example.`,
      },
      {
        heading: 'What therapy can involve',
        body: `Medical trauma is treated much like other forms of trauma. Trauma-focused CBT and EMDR are recommended for post-traumatic stress. Therapy may also help with health anxiety, adjusting to ongoing illness, and rebuilding trust in healthcare.

Some hospitals offer specialist services, such as birth reflection services, intensive care follow-up clinics, and psychology support within cardiac, cancer or other specialist teams. It is worth asking what is available.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP, doctor or care team if:
- Distress has lasted more than a month
- You are avoiding medical care you need
- Nightmares, flashbacks or anxiety are affecting daily life
- You feel low, hopeless or unable to cope

If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Prepare for an appointment', to: '/tools?tool=prepare-for-appointment' },
    talkPrompt: 'A medical experience was really frightening and I am still struggling with it.',
    faq: [
      { q: 'Can a hospital stay cause PTSD?', a: 'Yes. Frightening experiences such as intensive care, emergency surgery or a traumatic birth can lead to post-traumatic stress. Treatment works.' },
      { q: 'What if I am avoiding the doctor because of what happened?', a: 'This is common after medical trauma. Telling staff about your experience, bringing support and asking for what helps can make care feel safer. Therapy can also help.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2018). Post-traumatic stress disorder (NG116).',
      'Parker, A. M. et al. (2015). Posttraumatic stress disorder in critical illness survivors: a metaanalysis. Critical Care Medicine, 43(5), 1121 to 1129.',
      'Ayers, S. et al. (2016). The aetiology of post-traumatic stress following childbirth: a meta-analysis and theoretical framework. Psychological Medicine, 46(6), 1121 to 1134.',
      'Edmondson, D. (2014). An enduring somatic threat model of posttraumatic stress disorder due to acute life-threatening medical events. Social and Personality Psychology Compass, 8(3), 118 to 134.',
    ],
  },
  {
    id: 'moral-injury',
    category: 'trauma-informed',
    subtopic: 'Understanding trauma',
    title: 'Moral injury: when something went against what you believe',
    summary: 'Doing, seeing or failing to stop something that went against your deepest values can leave lasting guilt, shame or anger. It is a wound to your conscience, and it can heal.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Moral injury is the distress that can follow doing, witnessing or failing to prevent something that goes against your deeply held moral beliefs. It can also follow being betrayed by someone in authority who was supposed to do the right thing.

It was first described in military veterans, but it affects many people, including:
- Healthcare workers forced to make impossible choices, or unable to give the care they believe patients deserve
- Emergency workers, police and social workers
- People who were let down by organisations, leaders or institutions
- Anyone who, under pressure, did something they now deeply regret

Moral injury is not a mental illness. It is a wound to your conscience and sense of who you are.`,
      },
      {
        heading: 'Why it hurts so much',
        body: `Our values tell us who we are and how the world should work. When something happens that breaks those values, especially if we were involved, it can shake our sense of being a good person, or our trust in other people and institutions.

Moral injury often brings guilt ("I did something wrong"), shame ("I am a bad person"), and anger or betrayal ("they let this happen"). It can overlap with PTSD, but its core is moral pain rather than fear.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Persistent guilt or shame that does not ease with time
- Going over what happened, again and again
- Feeling unworthy of good things, or unable to forgive yourself
- Anger at leaders, organisations or the people involved
- Losing trust in others, or in your own judgement
- Pulling away from people, or from things that used to give life meaning
- Questioning your faith, beliefs or purpose
- Using alcohol or work to avoid thinking about it`,
      },
      {
        heading: 'Things to try',
        body: `Name it as moral injury. Recognising that your pain comes from caring deeply about doing right can be a turning point. People who did not care would not feel this way.

Look at responsibility realistically. With hindsight, we often judge ourselves as if we knew then what we know now, had more control than we did, or had better options. Try writing down what you knew at the time, what options you really had, and who else shared responsibility.

Separate guilt from shame. Guilt says "I did something wrong" and can lead to repair. Shame says "I am bad" and tends to keep you stuck. Notice which one you are feeling.

Consider repair. Making amends, where possible and safe, can help. If direct amends are not possible, living in line with your values now, for example through service, honesty or helping others, can be a meaningful way forward.

Speak to someone you trust. Moral injury thrives in silence and isolation. Sharing it with a trusted person, a peer who understands, a faith leader, or a therapist can ease its weight.

The "Carrying what happened" exercise in the Toolkit helps you look at responsibility, your values and one step towards repair.`,
      },
      {
        heading: 'An example',
        body: `Chris, 41, is an intensive care nurse. During a period of extreme pressure, there were not enough staff or beds, and he had to make decisions that meant some patients did not get the care he believed they needed. Months later, he cannot stop going over particular shifts. He feels he failed his patients and is angry at managers who, he feels, left staff to cope alone. He has started drinking more and avoids colleagues.

In a peer support group for healthcare workers, Chris heard others describe the same feelings. With a therapist, he looked carefully at what he could and could not have done at the time, and at where responsibility really lay. He wrote a letter, not sent, to one of the patients. He also began speaking up about staffing at work. The guilt did not vanish, but it changed from something that crushed him to something that reminded him why he cares.

This is a composite example.`,
      },
      {
        heading: 'What therapy can involve',
        body: `Therapies that address moral injury often focus on understanding responsibility, self-compassion, values and repair. Approaches include adaptive disclosure, acceptance and commitment therapy (ACT), compassion-focused therapy, and trauma-focused therapies when PTSD is also present.

Some people find that spiritual or faith-based support, or structured peer support with others who have had similar experiences, is an important part of healing.`,
      },
      {
        heading: 'When to look for more support',
        body: `Look for support if:
- Guilt, shame or anger are affecting your sleep, relationships or work
- You are using alcohol, drugs or overwork to cope
- You feel you do not deserve to be happy or to live

If you have thoughts of ending your life, please use Get help now or contact your local emergency number.`,
      },
    ],
    tryIt: { label: 'Open Carrying what happened', to: '/tools?tool=carrying-what-happened' },
    talkPrompt: 'I did, or saw, something that went against what I believe in, and I cannot stop feeling guilty.',
    faq: [
      { q: 'What is moral injury?', a: 'Moral injury is the distress that follows doing, witnessing or failing to prevent something that goes against your deep moral beliefs, or being betrayed by those in authority.' },
      { q: 'Is moral injury the same as PTSD?', a: 'No, although they can overlap. PTSD is centred on fear and threat, while moral injury is centred on guilt, shame and betrayal.' },
    ],
    references: [
      'Litz, B. T. et al. (2009). Moral injury and moral repair in war veterans. Clinical Psychology Review, 29(8), 695 to 706.',
      'Shay, J. (2014). Moral injury. Psychoanalytic Psychology, 31(2), 182 to 191.',
      'Williamson, V. et al. (2021). Moral injury: the effect on mental health and implications for treatment. The Lancet Psychiatry, 8(6), 453 to 455.',
      'Litz, B. T. et al. (2016). Adaptive Disclosure. Guilford Press.',
    ],
  },
];
