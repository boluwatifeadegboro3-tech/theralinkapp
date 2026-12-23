import type { LibraryGuide } from './libraryGuides';
import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 10: physical health and the mind. Body and mind are treated as one
 * system: physical symptoms are real, emotional reactions to them are normal,
 * and psychological approaches support medical care rather than replace it.
 */
export const CLINICAL_GUIDES_10: LibraryGuide[] = [
  {
    id: 'chronic-pain',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Living with chronic pain',
    summary: 'Pain that lasts for months changes how you sleep, work, move and feel. It is real, even when tests look normal. Alongside medical care, there are ways to turn the volume down and live more fully.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Chronic pain is pain that lasts for more than three months, or beyond the usual time for healing. It is very common: around one in five adults lives with it. It can come from conditions such as arthritis, back problems, migraine, fibromyalgia, endometriosis, nerve damage, or after injury or surgery. Sometimes no clear cause is found.

Chronic pain is real. When tests do not show an obvious cause, people are sometimes made to feel their pain is imagined. Modern pain science shows that persistent pain often involves changes in how the nervous system processes signals, making it more sensitive. This is sometimes called central sensitisation. The pain is genuinely felt, even when tissues have healed.`,
      },
      {
        heading: 'How pain and mood affect each other',
        body: `Pain affects the whole person. People living with chronic pain often experience:
- Poor sleep, which makes pain feel worse
- Low mood, frustration, irritability or hopelessness
- Anxiety about pain getting worse, or about the future
- Reduced activity, leading to stiffness, weakness and isolation
- Strain on work, money and relationships
- Grief for the life they had before

Mood, stress and sleep also affect pain. When we are anxious, low or exhausted, the nervous system becomes more sensitive, and pain feels stronger. This is not "all in your head"; it is how brain and body work together. It also means that looking after mood, sleep and stress can reduce the impact of pain.`,
      },
      {
        heading: 'The boom and bust cycle',
        body: `Many people with chronic pain fall into a pattern called boom and bust. On good days, they do as much as possible, catching up on everything. This leads to a flare of pain and exhaustion, followed by days of rest and doing very little. Over time, the good days get shorter and the bad days longer.

Pacing breaks this cycle. It means doing a steady, manageable amount of activity each day, whether you feel good or bad, with planned breaks, and building up very gradually. The "Pacing my energy" exercise in the Toolkit helps you plan this.`,
      },
      {
        heading: 'Things to try',
        body: `Pace your activity. Break tasks into smaller chunks, take breaks before pain builds, and increase activity slowly.

Keep moving gently. Gentle, regular movement such as walking, stretching, swimming or yoga often helps over time, even if it feels counter-intuitive. A physiotherapist can help you find what is right for you.

Protect your sleep. Keep regular sleep and wake times, wind down before bed, and talk to your doctor if pain disturbs sleep.

Use relaxation. Slow breathing, progressive muscle relaxation and mindfulness can calm the nervous system and reduce tension that adds to pain.

Notice pain thoughts. Thoughts like "this will never get better" or "I cannot do anything" are understandable, but can increase distress. Try gentler alternatives: "this is a bad day, and it will ease."

Focus on what matters. Pain can take over life. Ask yourself what you value most, and find ways to do some of it, even in an adapted way.

Stay connected. Isolation makes pain harder. Keep in touch with people, even briefly.

Work with your healthcare team. Review medication regularly. Some pain medications, especially opioids, are less helpful for long-term pain and can cause problems over time, so it is worth discussing options.`,
      },
      {
        heading: 'Psychological approaches',
        body: `Psychological therapies are recommended for chronic pain, not because pain is psychological, but because they help people live better with it. They include:
- Acceptance and commitment therapy (ACT), which helps people make room for pain and focus on meaningful activities
- Cognitive behavioural therapy for pain, which addresses thoughts, behaviours and pacing
- Pain management programmes, which combine physiotherapy, psychology and education
- Mindfulness-based approaches

Many people find these reduce distress and disability, and improve quality of life, even when pain itself continues.`,
      },
      {
        heading: 'An example',
        body: `Fatima, 44, developed back pain after a fall that did not go away. Scans showed only minor changes, and she felt doctors did not believe her. She stopped working, spent most days in bed, and felt increasingly low and anxious. On good days she would clean the whole house, then be unable to move for days.

Her GP referred her to a pain management programme. She learned about how chronic pain works, which helped her feel believed. She started pacing, with short walks every day, and practised relaxation. She also worked with a psychologist using ACT, focusing on what mattered most: her children and her garden. Her pain is still there, but it no longer runs her life. She has returned to part-time work.

This is a composite example.`,
      },
      {
        heading: 'Pain at work and in relationships',
        body: `Chronic pain can make work difficult. Reasonable adjustments, such as flexible hours, home working, ergonomic equipment, or changes to duties, can help many people stay in work. Occupational health services can advise.

Pain can also affect relationships: partners may become carers, intimacy may change, and frustration can build on both sides. Talking openly about how pain affects you, what helps, and how you feel can strengthen relationships. Couples sometimes benefit from talking with a therapist together.`,
      },
      {
        heading: 'Common myths',
        body: `"If tests are normal, the pain is not real." Chronic pain often involves changes in how the nervous system processes pain, which do not always show on tests.

"Rest is always best." Prolonged rest often makes chronic pain worse. Gentle, paced activity usually helps.

"Being referred to psychology means they think it is in my head." Psychological approaches help with the impact of pain, which affects everyone with chronic pain.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if pain is affecting your sleep, mood, work or daily life, or if your pain changes. Ask about physiotherapy, pain management programmes and psychological support.

Seek urgent medical help for new severe pain, pain with fever, weakness or numbness, or loss of bladder or bowel control. If you feel hopeless or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Pacing my energy', to: '/tools?tool=pacing-plan' },
    talkPrompt: 'I live with chronic pain and it is wearing me down.',
    faq: [
      { q: 'Is chronic pain real if tests are normal?', a: 'Yes. Chronic pain often involves increased sensitivity in the nervous system, which does not always show on scans or tests. The pain is genuinely felt.' },
      { q: 'What is pacing for chronic pain?', a: 'Pacing means doing a steady, manageable amount of activity each day with planned breaks, rather than overdoing it on good days and crashing afterwards.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2021). Chronic pain (primary and secondary) in over 16s: assessment of all chronic pain and management of chronic primary pain (NG193).',
      'Williams, A. C. de C., Fisher, E. et al. (2020). Psychological therapies for the management of chronic pain (excluding headache) in adults. Cochrane Database of Systematic Reviews, 8.',
      'Fayaz, A. et al. (2016). Prevalence of chronic pain in the UK: a systematic review and meta-analysis of population studies. BMJ Open, 6(6), e010364.',
      'Moseley, G. L. & Butler, D. S. (2017). Explain Pain Supercharged. NOI Group.',
    ],
  },
  {
    id: 'long-term-illness',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Living well with a long-term condition',
    summary: 'Diabetes, heart disease, MS, lupus, Crohn\'s, asthma and many other conditions are with you every day. It is normal to feel worn down by the work of managing them. Support for your mind is part of good care.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `A long-term condition is a health problem that cannot be cured but can be managed with treatment, medication and lifestyle changes. Examples include diabetes, heart disease, asthma, COPD, arthritis, multiple sclerosis, lupus, inflammatory bowel disease, epilepsy, kidney disease and many others.

Living with a long-term condition is not only a physical experience. Managing symptoms, appointments, medications and uncertainty every day can be exhausting. People with long-term conditions are two to three times more likely to experience depression or anxiety, and these can, in turn, make managing the condition harder.`,
      },
      {
        heading: 'How it can feel',
        body: `People often describe:
- Frustration at the constant demands of managing their health
- Grief for the life or future they expected
- Fear about flare-ups, complications or the future
- Fatigue, which is common in many conditions
- Guilt or shame, especially about conditions that are wrongly seen as self-inflicted
- Feeling misunderstood, particularly with invisible conditions
- Isolation, if symptoms limit social life or work
- Burnout from managing the condition, sometimes called illness fatigue or, in diabetes, diabetes distress

These feelings are a normal response to a difficult situation. They deserve attention, just like the physical symptoms.`,
      },
      {
        heading: 'Things to try',
        body: `Learn about your condition. Understanding what is happening in your body, and what helps, can reduce fear and help you feel more in control. Use reliable sources, such as your healthcare team or recognised charities.

Be an active partner in your care. Prepare questions before appointments, keep notes on symptoms, and ask about options. The "Getting ready for an appointment" exercise in the Toolkit can help.

Pace yourself. Many conditions involve fatigue. Balancing activity and rest, and planning your energy, can help you do more over time.

Make room for feelings. It is okay to feel angry, sad or fed up. Talking about it, writing, or finding others with the same condition can help.

Focus on what you can control. You cannot control everything about your condition, but you can often influence sleep, movement, stress and how you spend your time.

Hold on to what matters. Illness can take up a lot of space. Keep some time for people, interests and activities that give you meaning. The "Living alongside illness" exercise in the Toolkit helps with this.

Connect with others. Peer support groups, in person or online, can offer understanding and practical tips.`,
      },
      {
        heading: 'Invisible conditions',
        body: `Many long-term conditions are invisible: others cannot see your pain, fatigue, or the effort it takes to manage. This can lead to misunderstanding, being judged, or being told you look fine. People with invisible conditions may feel they have to justify themselves, or push through to avoid being seen as lazy.

It can help to explain your condition to people close to you, ask for specific adjustments, and connect with others who understand. You do not have to prove your illness to anyone.`,
      },
      {
        heading: 'Depression and anxiety with physical illness',
        body: `Depression and anxiety are common in long-term conditions, and are sometimes missed because symptoms like tiredness or poor sleep are put down to the illness. Signs that you may need extra support include:
- Low mood or loss of interest most days for two weeks or more
- Constant worry that is hard to control
- Feeling hopeless about the future
- Difficulty managing your condition because of how you feel

Talking therapies, such as CBT, can help, and some services offer therapy specifically for people with long-term conditions. Medication may also be considered, taking into account your other treatments.`,
      },
      {
        heading: 'An example',
        body: `David, 52, was diagnosed with type 2 diabetes and heart disease within a year. He felt overwhelmed by new medications, appointments and advice about food and exercise. He also felt ashamed, because people implied he had brought it on himself. He started avoiding his blood tests and felt low most days.

His nurse noticed he seemed down and asked how he was feeling. She referred him to a talking therapy service for people with long-term conditions. He learned to break his health goals into small steps, to challenge self-blame, and to talk to his wife about how he felt. He joined a local walking group for people with heart conditions, where he made friends. His health and mood both improved.

This is a composite example.`,
      },
      {
        heading: 'Work, money and relationships',
        body: `Long-term conditions can affect work, finances and relationships. You may be entitled to reasonable adjustments at work, financial support or benefits, depending on where you live. Disability or condition-specific charities can advise.

Partners and family may take on caring roles, which can change relationships. Open communication about needs, roles and feelings, and making time to connect beyond the illness, can help. Family members may also benefit from their own support.`,
      },
      {
        heading: 'Common myths',
        body: `"If you look well, you are well." Many conditions are invisible but have a significant impact.

"Feeling low is just part of being ill." Depression and anxiety are common, but they are treatable and deserve care.

"You brought it on yourself." Long-term conditions are caused by many factors, including genetics, environment and chance. Blame does not help anyone.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or specialist team if your condition is affecting your mood, or if you are finding it hard to cope. Ask about psychological support, peer groups and condition-specific charities.

If you feel hopeless or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Living alongside illness', to: '/tools?tool=living-with-illness' },
    talkPrompt: 'Managing my long-term health condition is wearing me down.',
    faq: [
      { q: 'Is it normal to feel depressed with a long-term illness?', a: 'Depression and anxiety are two to three times more common in people with long-term conditions. They are treatable, and support for your mood is part of good care.' },
      { q: 'How do I cope with an invisible illness?', a: 'Explain your condition to people close to you, ask for specific adjustments, pace your energy, and connect with others who understand.' },
    ],
    references: [
      'Naylor, C. et al. (2012). Long-term conditions and mental health: the cost of co-morbidities. The King\'s Fund and Centre for Mental Health.',
      'National Institute for Health and Care Excellence (2009). Depression in adults with a chronic physical health problem: recognition and management (CG91).',
      'Fisher, L. et al. (2019). Diabetes distress in adults with type 1 diabetes: prevalence, incidence and change over time. Journal of Diabetes and its Complications, 33(6), 451 to 457.',
    ],
  },
  {
    id: 'disability-and-wellbeing',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Disability, identity and wellbeing',
    summary: 'Many disabled people live full, satisfying lives. Much of the hardship comes from barriers, attitudes and lack of access, not from disability itself. Your needs, rights and identity matter.',
    minutes: 7,
    sections: [
      {
        heading: 'Understanding disability',
        body: `Disability includes physical, sensory, intellectual, cognitive and mental health conditions that affect daily life over the long term. Some people are born disabled; others become disabled through illness, injury or ageing. Around one in six people worldwide has a significant disability.

The social model of disability, developed by disabled people, makes an important point: many of the difficulties disabled people face come not from their bodies or minds, but from barriers in society. Inaccessible buildings, lack of adjustments, discrimination and negative attitudes are disabling. Removing these barriers improves lives.

Many disabled people see disability as part of their identity and community, not as something to be fixed.`,
      },
      {
        heading: 'Disability and mental health',
        body: `Disabled people are more likely to experience anxiety and depression. This is often linked to:
- Discrimination, exclusion and stigma
- Barriers to work, education, transport and social life
- Financial hardship
- Pain, fatigue or other symptoms
- Having to fight for support and adjustments
- Loneliness and isolation
- Being underestimated, patronised or not believed

Becoming disabled later in life can also bring grief, loss of identity and adjustment to a new way of living.`,
      },
      {
        heading: 'Becoming disabled',
        body: `If you have become disabled through illness or injury, you may go through a period of adjustment. People describe grief for their previous abilities, anger, fear, frustration with new limitations, and uncertainty about the future. Many also describe, over time, finding new ways of doing things, new communities and new sources of meaning.

Adjustment is not about pretending everything is fine. It is about gradually building a life that works for you now. Rehabilitation services, peer support from other disabled people, and therapy can help.`,
      },
      {
        heading: 'Things to try',
        body: `Know your rights. In many countries, disabled people have legal rights to reasonable adjustments at work, in education and in services. Disability advice organisations can help you understand and use them.

Ask for what you need. Work out which adjustments would help most and ask for them clearly. The "Adjustments I need" exercise in the Toolkit can help.

Connect with disabled community. Other disabled people often offer understanding, practical tips and solidarity. Many find disability community a source of pride and belonging.

Pace your energy. If you live with fatigue or pain, plan your energy, and allow rest without guilt.

Challenge internalised stigma. Notice if you have taken on negative messages about disability, such as being a burden. Speak to yourself with respect.

Make room for feelings. Grief, anger and frustration are understandable. Talking about them helps.

Focus on what matters. Find ways, including adapted ways, to do what is meaningful to you.`,
      },
      {
        heading: 'An example',
        body: `Lena, 31, became a wheelchair user after a spinal injury. For the first year, she felt devastated and angry, and withdrew from friends. She worried she would never work again and felt like a burden to her partner.

Through her rehabilitation team, she met other wheelchair users who were working, travelling and raising families. She joined an adaptive sports club and started therapy to work through her grief. She returned to work with adjustments, including a flexible schedule and an accessible desk. She still faces barriers, especially with transport, but she describes her life as full, and her disability as part of who she is.

This is a composite example.`,
      },
      {
        heading: 'Accessible mental health support',
        body: `Disabled people sometimes face barriers to mental health care, such as inaccessible buildings, lack of interpreters, therapists who do not understand disability, or assumptions that distress is simply part of being disabled. You have the right to accessible care.

It can help to ask services about accessibility in advance, look for therapists experienced with disability, and use remote options if they work better for you.`,
      },
      {
        heading: 'Common myths',
        body: `"Disabled people have a lower quality of life." Many disabled people report good quality of life; barriers and discrimination are often what reduce it.

"Disability is a tragedy." For many people, disability is a part of life and identity, not a tragedy.

"Everyone with a disability needs the same support." Needs vary enormously. Ask, rather than assume.`,
      },
      {
        heading: 'For family, friends and colleagues',
        body: `If you know someone who is disabled:
- Ask what support they want, rather than assuming
- Respect their independence and choices
- Avoid pity or inspiration language
- Speak directly to them, not to a companion or interpreter
- Help remove barriers where you can

Small changes in attitude and access make a big difference.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You are struggling to adjust to disability
- You feel low, anxious or isolated
- You are facing discrimination or barriers to support

Disability organisations, peer support, rehabilitation services and therapists experienced with disability can help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Adjustments I need', to: '/tools?tool=adjustments-plan' },
    talkPrompt: 'I am disabled and I am finding things hard right now.',
    faq: [
      { q: 'What is the social model of disability?', a: 'The social model, developed by disabled people, says many difficulties come from barriers in society, such as inaccessible spaces and discrimination, rather than from disability itself.' },
      { q: 'How do I cope with becoming disabled?', a: 'Allow time for grief and adjustment, connect with other disabled people, use rehabilitation and therapy, know your rights, and find adapted ways to do what matters.' },
    ],
    references: [
      'Oliver, M. (2013). The social model of disability: thirty years on. Disability and Society, 28(7), 1024 to 1026.',
      'World Health Organization (2022). Global report on health equity for persons with disabilities.',
      'Honey, A. et al. (2011). The mental health of young people with disabilities: impact of social conditions. Social Psychiatry and Psychiatric Epidemiology, 46(1), 1 to 10.',
    ],
  },
  {
    id: 'menopause-and-mood',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Perimenopause, menopause and your mood',
    summary: 'Hormone changes around menopause can affect mood, sleep, memory and confidence, sometimes years before periods stop. These changes are real and common, and there is effective help.',
    minutes: 8,
    sections: [
      {
        heading: 'What it is',
        body: `Menopause is when periods stop permanently, usually between 45 and 55, confirmed after 12 months without a period. Perimenopause is the time leading up to it, when hormone levels fluctuate. It can last several years and often begins in the early to mid-forties, sometimes earlier.

Menopause can also happen earlier, naturally or because of surgery, cancer treatment or other medical reasons. This is sometimes called early or premature menopause, and it can bring additional emotional challenges.

Not everyone who goes through menopause identifies as a woman. Trans men and non-binary people can also experience menopause, and deserve support that respects their identity.`,
      },
      {
        heading: 'How it can affect mood and the mind',
        body: `Fluctuating hormones, especially oestrogen, can affect brain chemistry, sleep and stress responses. Psychological symptoms are common and can include:
- Low mood, tearfulness, or feeling flat
- Anxiety, sometimes for the first time in life
- Irritability or anger
- Brain fog: difficulty concentrating, forgetting words or losing track
- Loss of confidence
- Poor sleep, often from night sweats
- Reduced interest in sex

Physical symptoms such as hot flushes, night sweats, joint aches, headaches and changes to periods often happen alongside. Many people do not realise their mood or memory changes are linked to perimenopause, and worry something else is wrong.`,
      },
      {
        heading: 'Why it can feel hard',
        body: `Perimenopause often comes at a busy time of life: caring for children or teenagers, looking after ageing parents, and peak career demands. Symptoms can affect work, relationships and self-esteem. Some people feel they are losing themselves, or worry they are developing dementia, because of brain fog.

Cultural attitudes can add to this. Menopause has often been treated as embarrassing or trivial, and many people have struggled to get recognition or treatment. This is changing, but stigma remains.`,
      },
      {
        heading: 'Things to try',
        body: `Track your symptoms. Keeping a diary of mood, sleep, periods and physical symptoms can help you spot patterns and explain things to your doctor. The "Cycle and mood diary" exercise in the Toolkit can help.

Talk to your doctor. Hormone replacement therapy (HRT) is effective for many symptoms, including mood changes linked to perimenopause, and for most people the benefits outweigh the risks. Other options are available for those who cannot or do not want to take HRT. Ask about your choices.

Look after sleep. Keep your bedroom cool, wear light layers, and keep regular sleep times. Talk to your doctor if night sweats are severe.

Move your body. Regular exercise supports mood, sleep, bone health and heart health.

Try CBT. Cognitive behavioural therapy has good evidence for helping with hot flushes, night sweats, low mood and anxiety during menopause.

Reduce alcohol and caffeine, which can worsen flushes and sleep.

Talk about it. Telling your partner, friends or colleagues what you are experiencing can bring understanding and support.

Ask for adjustments at work, such as temperature control, flexible hours or breaks.`,
      },
      {
        heading: 'An example',
        body: `Joanne, 47, started waking at 3am drenched in sweat, felt anxious for no reason, and struggled to remember words in meetings. She worried she was developing early dementia, and her confidence at work plummeted. She felt irritable with her family and cried more than usual.

A friend suggested it might be perimenopause. Joanne kept a symptom diary for two months and took it to her GP, who agreed and talked through options. She started HRT and attended a CBT group for menopause symptoms. She also told her manager, who agreed she could work from home on bad days. Within a few months, she was sleeping better, her anxiety eased, and she felt like herself again.

This is a composite example.`,
      },
      {
        heading: 'When menopause affects mental health more seriously',
        body: `For some people, perimenopause triggers or worsens depression, anxiety or other mental health conditions. People with a history of depression, postnatal depression or premenstrual mood problems may be more vulnerable.

If you feel persistently low, hopeless, very anxious, or have thoughts of harming yourself, please speak to a doctor. Treatment may include HRT, antidepressants, therapy, or a combination.`,
      },
      {
        heading: 'Common myths',
        body: `"Menopause only affects people in their fifties." Perimenopause often starts in the forties, and early menopause can happen younger.

"Mood changes are just stress or ageing." Hormonal changes can directly affect mood and memory.

"HRT is dangerous for everyone." For most people, HRT is safe and effective, but it is not right for everyone. A doctor can help you weigh up benefits and risks.

"You just have to put up with it." Effective treatments and support are available.`,
      },
      {
        heading: 'For partners, family and employers',
        body: `If someone you know is going through menopause:
- Learn about the symptoms, including mood and memory changes
- Ask how you can help, rather than assuming
- Be patient with irritability or low mood
- Support practical changes, such as a cooler bedroom or flexible hours

Employers can help by offering flexible working, temperature control and open conversations.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if menopausal symptoms are affecting your mood, sleep, work or relationships. Ask about HRT, CBT and other options. If your GP is unsure, you can ask about menopause specialists.

If you feel very low, hopeless, or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Cycle and mood diary', to: '/tools?tool=cycle-mood-diary' },
    talkPrompt: 'I think perimenopause is affecting my mood and memory.',
    faq: [
      { q: 'Can perimenopause cause anxiety and depression?', a: 'Yes. Fluctuating hormones can affect mood, leading to anxiety, low mood, irritability and brain fog, sometimes years before periods stop.' },
      { q: 'Does HRT help with menopause mood changes?', a: 'HRT can help with mood symptoms linked to perimenopause and menopause for many people. CBT also has good evidence. Talk to your doctor about options.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2015, updated 2024). Menopause: identification and management (NG23).',
      'Maki, P. M. et al. (2018). Guidelines for the evaluation and treatment of perimenopausal depression. Menopause, 25(10), 1069 to 1085.',
      'Hunter, M. S. & Smith, M. (2020). Managing Hot Flushes and Night Sweats: A Cognitive Behavioural Self-help Guide to the Menopause (2nd ed.). Routledge.',
    ],
  },
  {
    id: 'pmdd',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'PMDD: when your cycle takes over your mood',
    summary: 'Premenstrual dysphoric disorder causes severe mood changes in the days before a period, then lifts. It is a real, recognised condition, not "just PMS", and treatment can help.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Premenstrual dysphoric disorder, or PMDD, is a severe form of premenstrual change that causes significant emotional and physical symptoms in the week or two before a period, easing within a few days after it starts. It affects around one in twenty people who menstruate.

PMDD is not simply bad PMS. It is a recognised condition in international diagnostic manuals. Research suggests it is caused by an unusual sensitivity in the brain to normal hormone changes during the menstrual cycle, rather than abnormal hormone levels.`,
      },
      {
        heading: 'How it can show up',
        body: `Symptoms appear in the second half of the cycle and lift after the period starts. They can include:
- Severe low mood, hopelessness or feeling worthless
- Intense anxiety or tension
- Mood swings, tearfulness or sensitivity to rejection
- Irritability or anger, often affecting relationships
- Loss of interest in usual activities
- Difficulty concentrating
- Fatigue, sleep changes, food cravings
- Feeling overwhelmed or out of control
- Physical symptoms such as bloating, breast tenderness or headaches

For some people, PMDD brings suicidal thoughts in the premenstrual phase. If this happens to you, please seek help, and use Get help now in the moment.`,
      },
      {
        heading: 'Why it is often missed',
        body: `PMDD is often missed or misdiagnosed as depression, anxiety or bipolar disorder, because people seek help when they feel at their worst. The key is the timing: symptoms follow the cycle and lift after the period starts.

Tracking symptoms daily for at least two cycles is the best way to identify PMDD. The "Cycle and mood diary" exercise in the Toolkit can help you do this and share it with your doctor.

People with PMDD often describe feeling like two different people, and feeling guilty or ashamed about how they behave in the premenstrual phase.`,
      },
      {
        heading: 'What treatment involves',
        body: `Effective treatments include:
- SSRI antidepressants, which can work quickly for PMDD and may be taken all month or only in the second half of the cycle
- Hormonal treatments, such as some contraceptive pills, to reduce hormone fluctuations
- Cognitive behavioural therapy, to help manage symptoms and their impact
- For severe cases that do not respond to other treatments, specialist options to suppress the cycle

Treatment is usually overseen by a GP or gynaecologist. It can take some trial and error to find what works.`,
      },
      {
        heading: 'Things to try alongside treatment',
        body: `Track your cycle. Knowing when symptoms are likely helps you plan and prepare.

Plan around the hard days. Where possible, schedule lighter commitments and more rest in the premenstrual phase.

Tell people close to you. Explaining PMDD to your partner, family or close friends can help them understand and support you.

Have a plan for hard moments. Write a short plan for when symptoms are severe: what helps, who to contact, and reminders that this phase will pass.

Look after the basics. Regular meals, movement, sleep and reducing alcohol and caffeine can help some people.

Be kind to yourself. PMDD is a medical condition. Feeling or acting differently in this phase is not a character flaw.`,
      },
      {
        heading: 'An example',
        body: `Chloe, 29, had always had difficult weeks before her period, but in her late twenties they became unbearable. For about ten days each month, she felt hopeless, snapped at her partner, cried at work, and sometimes wished she was not alive. Then, a day or two into her period, she felt like herself again and was confused and ashamed.

Her GP initially diagnosed depression, but antidepressants taken only when she felt low did not help. A friend mentioned PMDD. Chloe tracked her mood for two months, and the pattern was clear. A gynaecologist confirmed PMDD and suggested taking an SSRI throughout the month and trying a specific contraceptive pill. She also made a plan for her hard days with her partner. The difference has been huge.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"PMDD is just bad PMS." PMDD is a recognised condition with severe symptoms that significantly affect life.

"It is all in your head." PMDD involves real biological sensitivity to hormone changes.

"Nothing can be done." Several treatments are effective.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if premenstrual symptoms are affecting your mood, relationships or work. Bring a symptom diary covering at least two cycles if you can.

If you have thoughts of ending your life, at any point in your cycle, please seek help straight away and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Cycle and mood diary', to: '/tools?tool=cycle-mood-diary' },
    talkPrompt: 'My mood gets really bad before my period and I think it might be PMDD.',
    faq: [
      { q: 'What is the difference between PMS and PMDD?', a: 'PMDD is a severe form of premenstrual change, with significant mood symptoms such as hopelessness, anxiety and irritability that affect daily life, easing after the period starts.' },
      { q: 'How is PMDD diagnosed?', a: 'By tracking symptoms daily for at least two menstrual cycles to show they occur before the period and lift afterwards.' },
    ],
    references: [
      'American Psychiatric Association (2022). Diagnostic and Statistical Manual of Mental Disorders (5th ed., text rev.): premenstrual dysphoric disorder.',
      'Royal College of Obstetricians and Gynaecologists (2016). Management of premenstrual syndrome (Green-top Guideline No. 48).',
      'Schmidt, P. J. et al. (2017). Premenstrual dysphoric disorder symptoms following ovarian suppression: triggered by change in ovarian steroid levels but not continuous stable levels. American Journal of Psychiatry, 174(10), 980 to 989.',
    ],
  },
];

export const HEALTH_REWRITES: Record<string, GuideRewrite> = {
  'coping-with-a-new-diagnosis': {
    subtopic: 'Health and the body',
    summary: 'A new diagnosis can turn life upside down in a single appointment. Shock, fear, relief and grief can all come at once. There is no right way to react, and support makes the weeks ahead easier.',
    sections: [
      {
        heading: 'How a diagnosis can feel',
        body: `Being told you have a serious or long-term health condition can be overwhelming. People describe many different reactions:
- Shock or numbness, as if it is happening to someone else
- Fear about the future, treatment or death
- Relief, if you have been searching for answers for a long time
- Anger, or asking "why me?"
- Grief for the life or plans you expected
- Worry about telling others, or how they will react
- Difficulty taking in information

These reactions can come and go, and change over days and weeks. There is no right way to feel.`,
      },
      {
        heading: 'The first weeks',
        body: `In the early days after a diagnosis, it is common to feel unable to think clearly, to forget what doctors said, or to swing between hope and fear. You might find yourself searching the internet late at night, or avoiding information altogether.

It can help to:
- Bring someone with you to appointments, or ask if you can record them
- Write down questions before appointments
- Ask for written information
- Use reliable sources, such as your healthcare team and recognised charities, rather than random online forums
- Allow yourself time; you do not have to make sense of everything at once

The "Getting ready for an appointment" exercise in the Toolkit can help you prepare.`,
      },
      {
        heading: 'Telling other people',
        body: `Deciding who to tell, and when, is personal. Some people tell close family straight away; others need time first. You might worry about upsetting people, being treated differently, or how it will affect work.

Things that can help:
- Start with one or two people you trust
- Decide how much detail you want to share
- Ask someone to pass on news to others if you do not want to repeat it
- Tell people what you need from them: practical help, company, or just to listen
- Think about whether and when to tell your employer, and what adjustments might help`,
      },
      {
        heading: 'Things to try',
        body: `Take things one step at a time. Focus on the next appointment, the next decision, the next day.

Keep some routines. Familiar activities, such as walks, meals with others or hobbies, can bring stability.

Make room for feelings. Talking, writing or crying can help. Feelings that are pushed away often return more strongly.

Lean on people. Accept offers of help. Be specific: lifts to appointments, cooking a meal, or company.

Connect with others with the same condition. Charities often run peer support groups or online communities where people share experiences and tips.

Look after the basics. Sleep, food and gentle movement support you physically and emotionally.

Limit late-night searching. Set times to look for information, using trusted sources, and stop before bed.`,
      },
      {
        heading: 'An example',
        body: `Marcus, 38, was diagnosed with multiple sclerosis after months of strange symptoms. At first he felt relieved to have an answer, then frightened and angry. He spent nights reading about worst-case outcomes and could not concentrate at work.

His MS nurse gave him reliable information and put him in touch with a local support group. Meeting people who had lived with MS for years, and were working, travelling and raising families, gave him hope. He told his manager, who agreed to flexible hours. He also saw a counsellor for a few sessions to talk through his fears. A year on, he still has uncertain days, but he feels more able to live with the diagnosis.

This is a composite example.`,
      },
      {
        heading: 'Adjusting over time',
        body: `Adjusting to a diagnosis is a process, not a single event. Many people describe gradually moving from shock and fear towards understanding, and eventually towards finding ways to live well alongside the condition. This rarely happens in a straight line: setbacks, new symptoms or treatment changes can bring feelings back.

Some people find that, alongside the losses, a diagnosis brings changes in priorities, closer relationships or a new sense of what matters. This does not make the diagnosis good, but it can be part of the experience.`,
      },
      {
        heading: 'Common myths',
        body: `"You should be positive all the time." Forced positivity can make it harder to process real feelings. It is okay to feel scared or sad.

"Searching for information always helps." Unreliable information can increase fear. Trusted sources are better.

"If you are coping, you do not need support." Support can help everyone, even those who seem to be managing.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider extra support if:
- You feel persistently low, anxious or hopeless
- You are struggling to sleep, eat or function
- You cannot stop thinking about the diagnosis
- You are avoiding treatment or appointments

Your healthcare team can often refer you to a counsellor or psychologist, and many charities offer free support. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Moss-Morris, R. (2013). Adjusting to chronic illness: time for a unified theory. British Journal of Health Psychology, 18(4), 681 to 686.',
      'de Ridder, D. et al. (2008). Psychological adjustment to chronic disease. The Lancet, 372(9634), 246 to 255.',
    ],
  },
};

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'long-term-illness': [
    {
      heading: 'Fatigue',
      body: `Fatigue is one of the most common and least understood symptoms of long-term conditions. It is different from ordinary tiredness: it may not improve with rest, can come on suddenly, and can affect thinking as well as the body. Others may not understand why you cannot do what you did yesterday.

Things that help many people include pacing activity, planning the most important tasks for times when energy is best, building in rest before you need it, keeping regular sleep, and gentle activity where possible. It can also help to explain fatigue to people around you, for example by describing energy as a limited budget for each day.`,
    },
  ],
  'disability-and-wellbeing': [
    {
      heading: 'Pride, identity and language',
      body: `Many disabled people describe disability as an important part of their identity and community. Disability pride celebrates disabled people's lives, history and culture, and challenges the idea that disability is only a loss.

Language matters, and preferences vary. Some people prefer identity-first language, such as "disabled person" or "autistic person"; others prefer person-first language, such as "person with a disability". When in doubt, ask, and respect each person's choice.

You get to decide how disability fits into your identity. For some it is central; for others it is one part of who they are.`,
    },
    {
      heading: 'Relationships, intimacy and family',
      body: `Disability can bring questions about relationships, dating, sex and parenting. Disabled people have relationships, families and sex lives, though they sometimes face assumptions that they do not or should not.

Open communication with partners about needs and preferences helps. Some people find it useful to talk with others with similar experiences, or with a therapist experienced in disability and relationships. Disabled parents may benefit from practical support and adaptive equipment, and have the same right to family life as anyone else.`,
    },
  ],
  'menopause-and-mood': [
    {
      heading: 'Early and surgical menopause',
      body: `Some people go through menopause before 45, or suddenly after surgery to remove the ovaries, or because of cancer treatment. Early menopause can bring additional grief, especially if it affects fertility plans, and symptoms after surgery can be sudden and intense.

People with early menopause are usually advised to take hormone replacement until at least the average age of menopause, to protect bone and heart health, unless there is a medical reason not to. Support from specialist clinics, peer groups and therapy can help with both physical and emotional effects.`,
    },
  ],
  pmdd: [
    {
      heading: 'PMDD and relationships',
      body: `PMDD often affects relationships, because irritability, sensitivity and low mood can lead to arguments or withdrawal in the premenstrual phase. Partners and family may feel confused or hurt, and the person with PMDD may feel guilty afterwards.

It can help to share your cycle tracking with a partner, agree a plan for hard days, such as taking space when tension rises, postponing big conversations until after the period starts, and having a signal to say "this is PMDD talking". Partners can help by being patient, not taking things personally, and offering practical support.`,
    },
    {
      heading: 'Safety in the hardest days',
      body: `For some people, PMDD brings suicidal thoughts in the days before a period, even when they feel well the rest of the month. If this happens to you:
- Track when these thoughts happen, so you can recognise them as part of the cycle
- Make a safety plan in advance: warning signs, things that help, people to contact, and crisis numbers
- Tell someone you trust, so they can check in during that phase
- Remove or limit access to anything you might use to harm yourself during that time
- Speak to your doctor about treatment

These thoughts can feel overwhelming, but they usually pass when the phase ends. Please use Get help now if you are in danger.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_10) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}

const diagnosis = HEALTH_REWRITES['coping-with-a-new-diagnosis'];
const diagnosisAt = diagnosis.sections.findIndex((s) => s.heading === 'When to look for more support');
diagnosis.sections.splice(diagnosisAt, 0, {
  heading: 'Making decisions about treatment',
  body: `A new diagnosis often comes with decisions about treatment, sometimes quickly. It can help to:
- Ask your team to explain each option, including the benefits, risks and what happens if you wait
- Ask how long you have to decide
- Bring someone to help you remember and think things through
- Ask for a second opinion if you are unsure
- Think about what matters most to you, such as quality of life, side effects or practical impact

You are entitled to be involved in decisions about your care, and to take time when it is safe to do so.`,
});
