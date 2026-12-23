import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 11: serious mental health conditions and self-harm. These reads
 * inform and reduce stigma; they always point to human professional care and
 * crisis help, never offer self-help as a substitute for it, and never
 * describe methods of self-harm.
 */

const URGENT = `If you are in danger now, or have hurt yourself and need medical care, call emergency services or go to your nearest emergency department. If you are thinking about ending your life, please use Get help now to reach someone straight away.`;

export const CLINICAL_GUIDES_11: LibraryGuide[] = [
  {
    id: 'depression',
    category: 'mood',
    subtopic: 'Low mood and depression',
    title: 'Depression: more than feeling low',
    summary: 'Depression is a common, serious and treatable condition. It changes how you think, feel and function, and it is not a weakness or something you can simply snap out of.',
    minutes: 8,
    sections: [
      { heading: 'If you are struggling right now', body: URGENT },
      {
        heading: 'What it is',
        body: `Everyone feels low sometimes. Depression is different: it lasts at least two weeks, affects most of the day, most days, and gets in the way of daily life. It is one of the most common health conditions in the world, affecting around one in six people at some point.

Depression can be mild, moderate or severe. It can happen once, or return. It can follow a clear trigger, such as loss, stress or illness, or seem to come from nowhere. Some forms are linked to particular times, such as after having a baby or in the darker months of the year.`,
      },
      {
        heading: 'How it can show up',
        body: `Common signs include:
- Persistent low, empty or hopeless mood
- Losing interest or pleasure in things you used to enjoy
- Tiredness and low energy, even after rest
- Sleeping much more or much less than usual
- Changes in appetite or weight
- Difficulty concentrating or making decisions
- Feeling worthless or guilty
- Moving or speaking more slowly, or feeling restless
- Withdrawing from people
- Physical aches without a clear cause
- Thoughts of death or suicide

Depression can also show up as irritability, anger or numbness, especially in men, and can be harder to recognise.`,
      },
      {
        heading: 'Why it happens',
        body: `Depression usually comes from a mix of factors:
- Biology, including genetics and changes in brain chemistry and stress hormones
- Life events, such as loss, relationship problems, money worries, trauma or isolation
- Physical health problems, chronic pain and some medications
- Patterns of thinking, such as harsh self-criticism or rumination
- Childhood adversity

It is not caused by weakness or a lack of effort. Depression changes the brain in ways that make it harder to do the very things that help, which is why support matters.`,
      },
      {
        heading: 'What treatment involves',
        body: `Depression is treatable. Recommended options depend on how severe it is and what you prefer:
- Guided self-help and behavioural activation for milder depression
- Talking therapies, such as cognitive behavioural therapy (CBT), behavioural activation, interpersonal therapy, or counselling
- Antidepressant medication, often alongside therapy for moderate or severe depression
- Exercise programmes, which have good evidence for mild to moderate depression
- Specialist support for severe or long-lasting depression

Most people improve with treatment. It can take a few attempts to find what works best for you.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Do small things, even when you do not feel like it. Depression tells you to wait until you feel better. Behavioural activation reverses this: doing small, meaningful or enjoyable things comes first, and mood often follows. The low mood Moment in Right Now walks you through it.

Keep a basic routine. Regular times for getting up, eating and going to bed give structure.

Move a little. A short walk outside can help, even when it feels pointless.

Stay connected. Reach out to one person, even briefly. Isolation makes depression worse.

Notice harsh thoughts. Depression colours thoughts with hopelessness and self-blame. Write them down and ask whether a friend would see things the same way.

Be gentle with yourself. Depression is an illness. Expecting to function as usual adds pressure.

Limit alcohol and drugs, which worsen mood over time.`,
      },
      {
        heading: 'An example',
        body: `Michael, 41, noticed he had stopped enjoying football, his favourite thing, and was sleeping badly and snapping at his children. He told himself he was just tired. Over months, he felt numb, struggled to concentrate at work, and began to feel his family would be better off without him.

His wife urged him to see their GP. He was diagnosed with moderate depression and started CBT and an antidepressant. His therapist helped him plan small activities, like a short walk with his dog each morning, and challenge thoughts that he was a burden. Recovery was gradual, with ups and downs, but six months later he was back playing football and felt like himself again.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"Depression is just sadness." Depression affects thinking, energy, sleep, body and behaviour, and lasts weeks or longer.

"You can snap out of it." Depression is an illness, and needs care and treatment.

"Antidepressants change your personality." Antidepressants aim to help you feel more like yourself. Side effects vary and can be discussed with a doctor.

"Talking about suicide puts the idea in someone's head." Asking directly about suicide does not increase risk, and can help people feel understood.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a talking therapy service if low mood has lasted more than two weeks or is affecting daily life. If you have thoughts of ending your life, please tell someone today and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open the low mood Moment', to: '/moments/low' },
    talkPrompt: 'I think I might be depressed.',
    faq: [
      { q: 'How do I know if I have depression?', a: 'If low mood, loss of interest, tiredness, poor sleep and other symptoms last at least two weeks and affect daily life, speak to a GP, who can assess you.' },
      { q: 'What is the best treatment for depression?', a: 'Options include talking therapies such as CBT, antidepressants, and exercise. The best choice depends on severity and preference; many people use a combination.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Depression in adults: treatment and management (NG222).',
      'World Health Organization (2023). Depressive disorder (depression) fact sheet.',
      'Cuijpers, P. et al. (2020). A network meta-analysis of the effects of psychotherapies, pharmacotherapies and their combination in the treatment of adult depression. World Psychiatry, 19(1), 92 to 107.',
      'Dobson, K. S. et al. (2008). Randomized trial of behavioral activation, cognitive therapy, and antidepressant medication in the prevention of relapse and recurrence in major depression. Journal of Consulting and Clinical Psychology, 76(3), 468 to 477.',
    ],
  },
  {
    id: 'bipolar-disorder',
    category: 'mood',
    subtopic: 'Bipolar and mood swings',
    title: 'Bipolar disorder: understanding the highs and lows',
    summary: 'Bipolar disorder involves periods of very high and very low mood that go far beyond everyday ups and downs. With the right treatment and self-knowledge, many people live full and stable lives.',
    minutes: 8,
    sections: [
      { heading: 'If you are struggling right now', body: URGENT },
      {
        heading: 'What it is',
        body: `Bipolar disorder is a long-term condition involving episodes of mania or hypomania (high or elevated mood) and episodes of depression. Between episodes, many people feel well. It affects around one to two in every hundred people, and usually begins in late teens or early adulthood.

There are different types:
- Bipolar I: at least one episode of mania, often with depression too
- Bipolar II: episodes of hypomania, a less extreme high, and depression
- Cyclothymia: milder, long-lasting mood swings

Bipolar disorder is not the same as ordinary mood changes or being moody. Episodes usually last days, weeks or months.`,
      },
      {
        heading: 'Mania and hypomania',
        body: `During mania or hypomania, people may experience:
- Feeling extremely happy, energetic, or irritable
- Needing much less sleep without feeling tired
- Racing thoughts and fast speech
- Big ideas, plans or a sense of being special or powerful
- Being easily distracted
- Taking risks, such as overspending, unsafe sex, or reckless driving
- In severe mania, losing touch with reality, such as believing things that are not true or hearing things others cannot

Hypomania is less severe and does not involve psychosis, but can still cause problems. People in a high phase often do not realise they are unwell, which can make it hard to seek help.`,
      },
      {
        heading: 'Depression in bipolar disorder',
        body: `Bipolar depression is often long and severe. It can include low mood, hopelessness, exhaustion, sleeping a lot, loss of interest and suicidal thoughts. Many people with bipolar II spend more time depressed than high, and are sometimes first diagnosed with depression.

Some people experience mixed episodes, with symptoms of both mania and depression at once, such as feeling agitated, restless and hopeless. Mixed states carry a higher risk of suicide and need urgent care.`,
      },
      {
        heading: 'What treatment involves',
        body: `Bipolar disorder is usually managed by a mental health team. Treatment often includes:
- Mood-stabilising medication, such as lithium, or certain antipsychotics or anticonvulsants
- Psychological therapy, such as psychoeducation, CBT, family-focused therapy, or interpersonal and social rhythm therapy
- A plan for spotting and responding to early warning signs
- Support with work, relationships and daily life

Antidepressants alone can sometimes trigger mania in people with bipolar disorder, so diagnosis matters. Medication often needs regular monitoring, such as blood tests for lithium.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Know your early warning signs. Changes in sleep, energy, speech, spending or mood often come before an episode. The "My early warning signs" exercise in the Toolkit helps you map yours and plan what to do.

Protect your sleep. Regular sleep is one of the most important ways to keep mood stable. Losing sleep can trigger mania.

Keep regular rhythms. Consistent times for waking, eating, activity and sleep help stabilise mood.

Track your mood. A daily mood record helps you and your team spot patterns.

Limit alcohol and drugs. They can trigger episodes and interfere with medication.

Involve people you trust. Share your warning signs with a partner, friend or family member, so they can help you notice.

Make an advance plan. While well, agree what you want to happen if you become unwell, including who to contact and what treatment you prefer.`,
      },
      {
        heading: 'An example',
        body: `Sarah, 26, had several periods of depression at university and was treated with antidepressants. One summer, she stopped sleeping, felt brilliant, spent thousands on a business idea and talked so fast her friends could not keep up. Her family took her to hospital, where she was diagnosed with bipolar I.

At first she felt devastated and ashamed. With her mental health team, she started a mood stabiliser and learned about her condition. She noticed that reduced sleep and racing thoughts were her early signs, and agreed a plan with her partner. She keeps regular sleep times and limits alcohol. She has had one further episode, caught early, and works full time.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"Bipolar means mood swings." Bipolar disorder involves distinct episodes lasting days or longer, not everyday moodiness.

"People with bipolar disorder cannot work or have families." Many people with bipolar disorder have fulfilling careers and relationships.

"Mania is fun." Mania can feel good at first but often causes serious harm to finances, relationships, health and safety.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if you notice periods of high energy, little need for sleep, and risky behaviour, alongside periods of depression. If you already have a diagnosis, contact your mental health team as soon as you notice warning signs.

If you or someone else is at risk, or is losing touch with reality, seek urgent help or call emergency services. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open My early warning signs', to: '/tools?tool=early-warning-signs' },
    talkPrompt: 'I have very high and very low moods and wonder if it could be bipolar disorder.',
    faq: [
      { q: 'What is the difference between bipolar I and bipolar II?', a: 'Bipolar I involves at least one manic episode; bipolar II involves hypomania, a less extreme high, together with depression.' },
      { q: 'How is bipolar disorder treated?', a: 'Usually with mood-stabilising medication and psychological therapy, plus a plan for early warning signs, regular sleep and support from a mental health team.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2014, updated 2023). Bipolar disorder: assessment and management (CG185).',
      'Grande, I. et al. (2016). Bipolar disorder. The Lancet, 387(10027), 1561 to 1572.',
      'Miklowitz, D. J. et al. (2021). Adjunctive psychotherapy for bipolar disorder: a systematic review and component network meta-analysis. JAMA Psychiatry, 78(2), 141 to 150.',
    ],
  },
  {
    id: 'psychosis',
    category: 'mood',
    subtopic: 'Psychosis and unusual experiences',
    title: 'Psychosis: when reality feels different',
    summary: 'Psychosis means experiencing things differently from those around you, such as hearing voices or holding beliefs others do not share. It is more common than many people think, and early help makes a real difference.',
    minutes: 8,
    sections: [
      { heading: 'If you are struggling right now', body: URGENT },
      {
        heading: 'What it is',
        body: `Psychosis describes experiences where a person perceives or interprets reality very differently from people around them. Around three in every hundred people will experience psychosis at some point in their lives. It often first happens between the ages of 15 and 35.

Psychosis is a symptom, not a diagnosis. It can be part of schizophrenia, bipolar disorder or severe depression, but can also be caused by drug use, sleep deprivation, extreme stress, trauma, some physical illnesses, medications, or after childbirth (postpartum psychosis, which is a medical emergency). For some people, it happens once and does not return.`,
      },
      {
        heading: 'How it can show up',
        body: `Common experiences include:
- Hallucinations: hearing, seeing, feeling, smelling or tasting things others do not, such as hearing voices
- Delusions: strongly held beliefs that others do not share, such as being watched, followed, controlled, or having special powers
- Confused or disorganised thinking or speech
- Withdrawal, loss of motivation, or difficulty with daily tasks

Before a first episode, people often go through a period of changes, such as feeling suspicious, withdrawing from friends, poor sleep, difficulty concentrating, or feeling that things are not quite right.

Experiences during psychosis can feel completely real and can be frightening. Many people do not recognise that they are unwell at the time.`,
      },
      {
        heading: 'What treatment involves',
        body: `Early intervention makes a big difference. Many areas have early intervention in psychosis services, which offer:
- Assessment, and checks for physical causes
- Antipsychotic medication, at the lowest effective dose
- Cognitive behavioural therapy for psychosis (CBTp), which helps people make sense of experiences and reduce distress
- Family intervention, which supports families and reduces relapse
- Help with education, work, housing and physical health

Most people recover from a first episode, and many go on to live full lives. Some have further episodes, and ongoing support helps.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Get help early. If you or someone close notices warning signs, contact a GP or mental health service quickly.

Protect your sleep. Lack of sleep can trigger or worsen psychosis.

Avoid cannabis and other drugs. Cannabis, especially high-strength types, is strongly linked to psychosis and relapse.

Reduce stress where you can. Stress can make symptoms worse. Simple routines and support help.

Learn your early warning signs. The "My early warning signs" exercise in the Toolkit can help you and those close to you recognise changes early.

Stay connected. Isolation can make unusual experiences more frightening. Trusted people can help you check things out.

Look after physical health. Regular meals, activity and health checks matter, especially as some medications affect weight and metabolism.`,
      },
      {
        heading: 'An example',
        body: `Jamal, 20, began to feel that people at university were talking about him and that messages on TV were meant for him. He stopped going to lectures, barely slept and became frightened. His flatmate noticed he was not himself and called his parents.

Jamal was seen by an early intervention service. He started a low dose of medication and CBT for psychosis, which helped him understand and cope with his experiences. His family attended sessions to learn how to support him. He stopped using cannabis. A year later, he returned to university part time. He knows his early signs and has a plan if they return.

This is a composite example.`,
      },
      {
        heading: 'Hearing voices',
        body: `Many people hear voices, and not all are distressed by them or have a mental health condition. For those who are distressed, approaches such as CBT for psychosis, and peer support from the Hearing Voices movement, can help people understand and relate differently to their voices.

If voices tell you to harm yourself or others, please seek help urgently.`,
      },
      {
        heading: 'Common myths',
        body: `"People with psychosis are dangerous." People experiencing psychosis are far more likely to be harmed by others than to harm anyone.

"Psychosis means you will never recover." Many people recover fully from a first episode, especially with early help.

"Psychosis is the same as split personality." Psychosis involves changes in perception and belief, not multiple personalities.`,
      },
      {
        heading: 'For family and friends',
        body: `If someone you care about may be experiencing psychosis:
- Stay calm, and speak simply and kindly
- Avoid arguing about their beliefs, but do not pretend to share them; focus on their feelings
- Encourage them to see a doctor, and offer to go with them
- Seek urgent help if they are at risk
- Get support for yourself; carers' groups and family interventions can help`,
      },
      {
        heading: 'When to look for more support',
        body: `If you notice signs of psychosis in yourself or someone else, contact a GP or mental health service as soon as possible. If someone is at risk of harm, very distressed, or may have postpartum psychosis, seek urgent help or call emergency services. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open My early warning signs', to: '/tools?tool=early-warning-signs' },
    talkPrompt: 'I have been having experiences that others do not seem to have and I am worried.',
    faq: [
      { q: 'What causes psychosis?', a: 'Psychosis can be linked to conditions such as schizophrenia or bipolar disorder, and also to drug use, lack of sleep, stress, trauma, physical illness, medications or childbirth.' },
      { q: 'Can you recover from psychosis?', a: 'Yes. Many people recover fully from a first episode, especially with early intervention, medication, therapy and family support.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2014). Psychosis and schizophrenia in adults: prevention and management (CG178).',
      'Perälä, J. et al. (2007). Lifetime prevalence of psychotic and bipolar I disorders in a general population. Archives of General Psychiatry, 64(1), 19 to 28.',
      'Di Forti, M. et al. (2019). The contribution of cannabis use to variation in the incidence of psychotic disorder across Europe. The Lancet Psychiatry, 6(5), 427 to 436.',
      'Bighelli, I. et al. (2018). Psychological interventions to reduce positive symptoms in schizophrenia: systematic review and network meta-analysis. World Psychiatry, 17(3), 316 to 329.',
    ],
  },
  {
    id: 'schizophrenia',
    category: 'mood',
    subtopic: 'Psychosis and unusual experiences',
    title: 'Schizophrenia: facts, treatment and recovery',
    summary: 'Schizophrenia is one of the most misunderstood conditions. It is treatable, many people live meaningful lives with it, and stigma often does as much harm as the symptoms.',
    minutes: 8,
    sections: [
      { heading: 'If you are struggling right now', body: URGENT },
      {
        heading: 'What it is',
        body: `Schizophrenia is a long-term mental health condition that affects how a person thinks, perceives and experiences the world. It affects around one in every hundred people, usually starting in late teens to early thirties.

Symptoms are often grouped into:
- Positive symptoms: experiences added to normal life, such as hallucinations and delusions
- Negative symptoms: things reduced or lost, such as motivation, emotional expression, speech and social interest
- Cognitive symptoms: difficulties with memory, attention and planning

Schizophrenia does not mean having a split personality. That is a common and harmful myth.`,
      },
      {
        heading: 'Why it happens',
        body: `There is no single cause. Research points to a combination of genetic vulnerability and environmental factors, such as complications around birth, childhood adversity, trauma, migration and discrimination, living in cities, and cannabis use, especially in adolescence. Stress can trigger episodes in people who are vulnerable.

No one is to blame for schizophrenia, including parents.`,
      },
      {
        heading: 'Living with schizophrenia',
        body: `The course of schizophrenia varies widely. Some people have one or a few episodes and recover well; others have ongoing symptoms that fluctuate. Many people have long periods of stability.

Negative and cognitive symptoms can be the hardest part, affecting work, study and relationships, and are often less visible to others. People with schizophrenia also face higher rates of physical health problems, such as heart disease and diabetes, partly linked to medication side effects, smoking and inequalities in care. Physical health checks are important.`,
      },
      {
        heading: 'What treatment involves',
        body: `Treatment is usually provided by a community mental health team and may include:
- Antipsychotic medication, which helps many people reduce or control positive symptoms. Finding the right medication and dose can take time, and side effects should be reviewed regularly
- Cognitive behavioural therapy for psychosis
- Family intervention, which reduces relapse and supports families
- Support with work, education and housing, such as individual placement and support for employment
- Help with physical health, including stopping smoking and managing weight
- Arts therapies for some people, particularly for negative symptoms

For people whose symptoms do not respond to two antipsychotics, a medication called clozapine is often effective, with regular blood monitoring.`,
      },
      {
        heading: 'Things that can help alongside treatment',
        body: `Know your warning signs. Changes in sleep, suspicion, withdrawal or unusual thoughts can be early signs of relapse. The "My early warning signs" exercise in the Toolkit helps you plan what to do.

Take medication as agreed, and talk to your team about side effects rather than stopping suddenly.

Build routine. Structure, activities and goals support wellbeing and recovery.

Stay connected. Peer support, community groups and trusted relationships reduce isolation.

Look after your body. Activity, nutritious food, sleep and stopping smoking all help.

Avoid cannabis and other drugs, which can trigger relapse.

Focus on recovery goals. Recovery means building a meaningful life, which might include work, study, relationships, creativity or volunteering, whether or not symptoms are fully gone.`,
      },
      {
        heading: 'An example',
        body: `Ade, 35, was diagnosed with schizophrenia at 22 after hearing voices and believing he was being followed. For years, he moved between hospital stays and periods of struggling at home. He felt the diagnosis meant his life was over.

With a new care coordinator, he tried clozapine, which significantly reduced the voices. He joined a peer support group and an employment programme, and now works part time in a garden centre. He still has difficult days and some voices, but he has learned ways to cope with them. He describes recovery as having a life he values, rather than having no symptoms.

This is a composite example.`,
      },
      {
        heading: 'Stigma',
        body: `People with schizophrenia face some of the highest levels of stigma of any condition. Media often portray them as violent or unpredictable, which is not accurate. In reality, people with schizophrenia are much more likely to be victims of violence than perpetrators.

Stigma can lead to isolation, discrimination at work and reluctance to seek help. Challenging myths, using respectful language and seeing the person first all help.`,
      },
      {
        heading: 'Common myths',
        body: `"Schizophrenia means split personality." Schizophrenia affects thinking and perception, not identity.

"People with schizophrenia are violent." Most are not, and they are more likely to be harmed than to harm others.

"Nobody recovers from schizophrenia." Many people experience significant recovery and live meaningful lives.`,
      },
      {
        heading: 'For family and carers',
        body: `Families play a big role in recovery. It helps to learn about the condition, be patient with negative symptoms, avoid criticism and conflict, keep encouraging small steps, and look after your own wellbeing. Family intervention, offered by many services, can help the whole family cope.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you notice signs of schizophrenia or relapse, contact a GP or mental health team. If someone is at risk of harm or very distressed, seek urgent help or call emergency services. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open My early warning signs', to: '/tools?tool=early-warning-signs' },
    talkPrompt: 'I want to understand schizophrenia better.',
    faq: [
      { q: 'Does schizophrenia mean split personality?', a: 'No. Schizophrenia affects thinking, perception and motivation. It is not the same as having multiple personalities.' },
      { q: 'Can people with schizophrenia live normal lives?', a: 'Many people with schizophrenia work, have relationships and live meaningful lives, especially with treatment and support.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2014). Psychosis and schizophrenia in adults: prevention and management (CG178).',
      'McCutcheon, R. A., Reis Marques, T. & Howes, O. D. (2020). Schizophrenia: an overview. JAMA Psychiatry, 77(2), 201 to 210.',
      'Jääskeläinen, E. et al. (2013). A systematic review and meta-analysis of recovery in schizophrenia. Schizophrenia Bulletin, 39(6), 1296 to 1306.',
      'Varshney, M. et al. (2016). Violence and mental illness: what is the true story? Journal of Epidemiology and Community Health, 70(3), 223 to 225.',
    ],
  },
  {
    id: 'intense-emotions-bpd',
    category: 'emotions',
    subtopic: 'Intense emotions',
    title: 'Intense emotions and borderline personality disorder',
    summary: 'Some people feel emotions faster, stronger and for longer than others, with relationships that feel like a rollercoaster. Borderline personality disorder is a real and treatable condition, and recovery is common.',
    minutes: 8,
    sections: [
      { heading: 'If you are struggling right now', body: URGENT },
      {
        heading: 'What it is',
        body: `Borderline personality disorder (BPD), also called emotionally unstable personality disorder (EUPD), is a condition involving intense emotions, unstable relationships, an unstable sense of self, and impulsive behaviour. It affects around one to two in every hundred people.

The name is widely disliked. Many people prefer terms like complex emotional needs or emotional intensity. Whatever the label, the experiences are real and painful, and the outlook is much better than once believed. Research shows that most people with BPD improve significantly over time, especially with specialist therapy.`,
      },
      {
        heading: 'How it can show up',
        body: `People with BPD often describe:
- Emotions that are very intense, change quickly and take a long time to settle
- A deep fear of being abandoned, and strong reactions to signs of rejection
- Relationships that swing between closeness and conflict
- An unclear or changing sense of who they are
- Impulsive actions, such as spending, substance use, binge eating or risky sex
- Chronic feelings of emptiness
- Intense anger that is hard to control
- Self-harm or suicidal thoughts and behaviour
- Feeling detached or paranoid under stress

Not everyone has all of these, and experiences vary widely.`,
      },
      {
        heading: 'Why it happens',
        body: `BPD is thought to develop from a combination of an emotionally sensitive temperament and experiences in childhood that made it hard to learn how to manage emotions. Many people with BPD experienced trauma, abuse, neglect or invalidation, where their feelings were dismissed, punished or ignored. Not everyone has this history.

BPD overlaps with complex trauma, and some people find a trauma-informed understanding helpful.`,
      },
      {
        heading: 'What treatment involves',
        body: `Specialist psychological therapies are the main treatment. They include:
- Dialectical behaviour therapy (DBT), which teaches skills in mindfulness, emotion regulation, distress tolerance and relationships
- Mentalisation-based therapy (MBT), which helps people understand their own and others' minds
- Schema therapy and other structured approaches

There is no medication licensed specifically for BPD, but medication may help with co-occurring depression, anxiety or other difficulties.

Many people find that, with therapy, emotions become more manageable, relationships steadier, and self-harm less frequent.`,
      },
      {
        heading: 'Skills that can help',
        body: `These skills come from DBT and can help in hard moments:

Name the emotion. Saying "I am feeling abandoned and furious" can reduce its intensity a little.

Use distress tolerance skills. When emotions are overwhelming, quickly changing body chemistry can help, such as cold water on your face, intense exercise for a few minutes, or slow, paced breathing. The "TIPP" exercise in the Toolkit guides you.

Do the opposite of the urge. If the emotion pushes you to do something that will make things worse, such as sending an angry message, try the opposite action. The "Opposite action" exercise can help.

Check the facts. Ask what actually happened and what else it could mean, especially with fears of rejection.

Build a life with less vulnerability. Sleep, food, activity and avoiding alcohol and drugs make emotions easier to manage.

Plan for crises. A written plan of warning signs, coping strategies and people to contact can make a difference in the hardest moments.`,
      },
      {
        heading: 'An example',
        body: `Emma, 24, had always felt emotions more strongly than others. A cancelled plan with a friend could leave her feeling abandoned and furious for days. Her relationships were intense and often ended suddenly. She self-harmed when emotions became unbearable, and had been told by some professionals she was just attention seeking.

She was eventually diagnosed with BPD and offered DBT. Over a year, she learned skills to manage her emotions, checked her assumptions about rejection, and built a crisis plan. Self-harm became rare. She says the most important thing was a therapist who believed she could change, and who treated her with respect.

This is a composite example.`,
      },
      {
        heading: 'Stigma',
        body: `People with BPD often face stigma, including from professionals, and may be described as manipulative or attention seeking. These labels are harmful and inaccurate. Behaviours like self-harm or intense reactions are usually attempts to cope with overwhelming pain.

You deserve compassionate, respectful care. If you feel judged by a service, it is reasonable to ask for a different professional or seek specialist support.`,
      },
      {
        heading: 'Common myths',
        body: `"BPD cannot be treated." Most people improve significantly, especially with specialist therapy.

"People with BPD are manipulative." Intense behaviours are usually attempts to cope with overwhelming emotions or fears.

"It is just a woman's condition." People of all genders can have BPD; men are often missed or misdiagnosed.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP about a referral if intense emotions, relationships or self-harm are affecting your life. Ask about DBT or other specialist therapies.

If you have hurt yourself and need medical care, go to an emergency department. If you are thinking about ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Opposite action', to: '/tools?tool=opposite-action' },
    talkPrompt: 'My emotions feel so intense and my relationships are a rollercoaster.',
    faq: [
      { q: 'Can borderline personality disorder be treated?', a: 'Yes. Specialist therapies such as DBT and MBT help most people, and research shows many people with BPD improve significantly over time.' },
      { q: 'What is the difference between BPD and bipolar disorder?', a: 'BPD involves intense, quickly changing emotions often triggered by relationships, lasting hours; bipolar involves distinct episodes of mania and depression lasting days to months.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2009). Borderline personality disorder: recognition and management (CG78).',
      'Linehan, M. M. (2015). DBT Skills Training Manual (2nd ed.). Guilford Press.',
      'Zanarini, M. C. et al. (2012). Attainment and stability of sustained symptomatic remission and recovery among patients with borderline personality disorder. American Journal of Psychiatry, 169(5), 476 to 483.',
      'Storebø, O. J. et al. (2020). Psychological therapies for people with borderline personality disorder. Cochrane Database of Systematic Reviews, 5.',
    ],
  },
  {
    id: 'self-harm',
    category: 'emotions',
    subtopic: 'Self-harm',
    title: 'Self-harm: understanding and getting support',
    summary: 'Self-harm is often a way of coping with overwhelming pain. It deserves understanding, not judgement, and there are people who can help you find other ways through.',
    minutes: 8,
    sections: [
      {
        heading: 'If you need help now',
        body: `If you have hurt yourself and the injury is deep, will not stop bleeding, or you have taken an overdose of any amount, go to an emergency department or call emergency services straight away, even if you feel fine. Some overdoses cause serious harm hours or days later.

If you are thinking about ending your life, please use Get help now to reach someone immediately. You deserve support, right now.`,
      },
      {
        heading: 'What it is',
        body: `Self-harm means deliberately hurting yourself. It is much more common than many people realise, particularly among young people, but it affects people of all ages and backgrounds.

People self-harm for many reasons. It is most often a way of coping with overwhelming emotions, such as anger, sadness, shame, numbness or tension. It might bring brief relief, a sense of control, a way to feel something when numb, or a way to express pain that feels impossible to put into words.

Self-harm is not usually about attention seeking. Many people hide it. It is also not the same as a suicide attempt, although people who self-harm are at higher risk of suicide, so it should always be taken seriously.`,
      },
      {
        heading: 'Why it can be hard to stop',
        body: `Self-harm can bring short-term relief, which makes it a powerful coping strategy, even though it causes harm. Over time, people may find they need to do it more often, or that it becomes the main way they cope. Shame and secrecy can make it harder to ask for help.

Stopping is often a gradual process. The aim of support is not only to stop, but to understand what is driving the pain, find other ways to cope, and reduce harm along the way.`,
      },
      {
        heading: 'Getting support',
        body: `Talking to someone is an important step. You might start with:
- A trusted friend, family member, teacher or colleague
- Your GP, who can check any injuries, talk about how you are feeling, and refer you for support
- A helpline or text service, if talking face to face feels too hard
- A therapist or mental health service

Therapies that can help include dialectical behaviour therapy (DBT), cognitive behavioural therapy, and other talking therapies that focus on emotions, relationships and problem solving.

You do not have to stop self-harming before you ask for help. Good services will work with you at your pace.`,
      },
      {
        heading: 'When the urge comes',
        body: `These ideas will not work for everyone, and they are not a replacement for support, but some people find them helpful:
- Delay. Tell yourself you will wait 15 minutes, then reassess. Urges often peak and pass.
- Reach out. Text or call someone, or use a helpline.
- Change your surroundings. Go somewhere with other people, or step outside.
- Use strong sensations that do not cause harm, such as holding ice, a cold shower, or intense exercise for a few minutes.
- Express the feeling another way, such as writing, drawing, shouting into a pillow, or tearing paper.
- Soothe yourself, with music, a warm drink, a blanket, or a calming voice recording.
- Make it harder. Keep anything you might use out of easy reach, or ask someone to hold it for you.

The "When the urge comes" exercise in the Toolkit helps you plan what to try and who to contact.`,
      },
      {
        heading: 'An example',
        body: `Lily, 17, began hurting herself when she felt overwhelmed by pressure at school and arguments at home. It brought brief relief, then shame. She hid it for over a year.

When a teacher noticed she seemed withdrawn and asked gently if she was okay, Lily told her. The teacher helped her speak to the school counsellor and her GP. She was referred to a young people's mental health service, where she learned DBT skills. She made a list of things to try when the urge came, and agreed to text her aunt when things got bad. It was not a straight line, but over months the self-harm became much less frequent. Lily says the hardest step was telling someone, and the most helpful was being treated without judgement.

This is a composite example.`,
      },
      {
        heading: 'For family, friends and teachers',
        body: `If someone tells you they self-harm, or you suspect it:
- Stay calm, and listen without judgement
- Avoid shock, anger or ultimatums such as demanding they stop immediately
- Let them know you care and want to help
- Ask directly and kindly whether they are thinking about suicide; asking does not put the idea in their head
- Encourage them to see a GP or talk to a professional, and offer to go with them
- Help them get medical care for any injury that needs it
- Look after yourself too; supporting someone can be distressing

If they are in immediate danger, call emergency services.`,
      },
      {
        heading: 'Common myths',
        body: `"Self-harm is attention seeking." Most people who self-harm hide it, and do it to cope with overwhelming emotions.

"If the injuries are not serious, it is not serious." Any self-harm is a sign of distress and deserves care.

"Only teenagers self-harm." People of all ages self-harm.

"Asking about suicide will make it more likely." Asking directly can help people feel understood and get help.`,
      },
      {
        heading: 'When to look for more support',
        body: `Please talk to someone if you are self-harming, whatever the reason and however often. Your GP, a helpline, or a mental health service can help.

Seek urgent medical help for serious injuries or any overdose. If you are thinking about ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open When the urge comes', to: '/tools?tool=urge-plan' },
    talkPrompt: 'I have been hurting myself and I do not know how to stop.',
    faq: [
      { q: 'Why do people self-harm?', a: 'Most often to cope with overwhelming emotions such as anger, sadness, shame or numbness. It can bring brief relief but causes harm, and support can help find other ways.' },
      { q: 'How can I help someone who self-harms?', a: 'Stay calm, listen without judgement, avoid ultimatums, ask kindly about suicide, encourage professional help, and get medical care for injuries.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Self-harm: assessment, management and preventing recurrence (NG225).',
      'Hawton, K., Saunders, K. E. A. & O\'Connor, R. C. (2012). Self-harm and suicide in adolescents. The Lancet, 379(9834), 2373 to 2382.',
      'Klonsky, E. D. (2007). The functions of deliberate self-injury: a review of the evidence. Clinical Psychology Review, 27(2), 226 to 239.',
      'Dazzi, T. et al. (2014). Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychological Medicine, 44(16), 3361 to 3363.',
    ],
  },
];

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  depression: [
    {
      heading: 'Talking to someone about depression',
      body: `Depression can make it hard to reach out. You might feel you are a burden, that nobody can help, or that you should be able to cope. These thoughts are often part of the depression itself.

It can help to start small: "I have not been feeling like myself for a while," or "I think I might be depressed." You could tell a friend, family member, GP, or use a helpline. If talking feels too hard, writing a message or showing someone this page can be a first step.

If you are supporting someone with depression, listen without trying to fix, encourage them to get help, stay in touch even when they withdraw, and ask directly if you are worried about suicide.`,
    },
    {
      heading: 'Preventing depression from returning',
      body: `Depression can come back, especially after several episodes. Things that reduce the risk include continuing treatment for as long as advised, even when you feel better; noticing early signs, such as poor sleep, withdrawing or losing interest; keeping up activities and relationships that support you; and approaches such as mindfulness-based cognitive therapy, which has good evidence for preventing relapse in people with recurrent depression.

Having a written plan of your early signs and what helps can make it easier to act early.`,
    },
  ],
  'bipolar-disorder': [
    {
      heading: 'Work, relationships and everyday life',
      body: `Bipolar disorder can affect work, relationships and finances, especially during episodes. Many people find it helpful to:
- Decide who to tell at work, and ask for adjustments such as regular hours, avoiding night shifts, or time off for appointments
- Set up financial safeguards, such as spending limits or a trusted person to help with money during high phases
- Involve partners or family in understanding warning signs and the plan
- Repair relationships after episodes with honesty and patience

Peer support from others with bipolar disorder can be a valuable source of understanding and practical tips.`,
    },
    {
      heading: 'Pregnancy and bipolar disorder',
      body: `Pregnancy and the weeks after birth carry a higher risk of episodes for people with bipolar disorder, including postpartum psychosis. Some medications used for bipolar disorder can affect a developing baby.

If you have bipolar disorder and are thinking about pregnancy, or are pregnant, talk to your mental health team early. Planning ahead with specialist perinatal mental health services helps keep you and your baby safe. Do not stop medication suddenly without advice.`,
    },
  ],
  psychosis: [
    {
      heading: 'Recovery after a first episode',
      body: `Recovery after psychosis is often gradual. Energy, concentration and motivation can take months to return, and some people feel low or anxious afterwards, or worry about it happening again. This is common and usually improves with time and support.

Returning to work or study step by step, keeping regular routines, and continuing to see your early intervention team all help. Many people find it useful to make sense of what happened, through therapy or peer support, and to write a plan for spotting early signs.`,
    },
    {
      heading: 'Postpartum psychosis',
      body: `Postpartum psychosis is a rare but serious condition that can start suddenly in the days or weeks after giving birth. Signs include confusion, very high or low mood, hallucinations, strange beliefs, not sleeping, and behaving out of character.

It is a medical emergency. If you notice these signs in yourself or someone else after birth, seek urgent help or call emergency services. With prompt treatment, most women recover fully.`,
    },
  ],
  schizophrenia: [
    {
      heading: 'Medication side effects',
      body: `Antipsychotic medications help many people, but side effects can be difficult, and are one of the main reasons people stop treatment. Side effects can include weight gain, drowsiness, restlessness, stiffness, sexual problems and changes to blood sugar or cholesterol.

Talk openly with your team about side effects. Changing dose, switching medication, or adding support for physical health can often help. Stopping medication suddenly increases the risk of relapse, so it is best to make changes with your team.`,
    },
    {
      heading: 'Your rights and advance choices',
      body: `People with schizophrenia have the same rights as anyone else to respect, dignity and involvement in decisions about their care. While well, you can write down your preferences for treatment if you become unwell, sometimes called an advance statement. You can also nominate someone to support you and speak on your behalf.

Advocacy services can help you understand your rights, especially if you are ever treated in hospital.`,
    },
  ],
  'intense-emotions-bpd': [
    {
      heading: 'Relationships and fear of abandonment',
      body: `For many people with BPD, relationships bring the strongest emotions. Small signs of distance, such as a late reply or a change in tone, can trigger intense fear of abandonment, leading to anger, desperate attempts to reconnect, or pulling away first.

It can help to notice the fear when it starts, check the facts before acting, delay responding until the strongest feeling passes, and tell trusted people what helps. Over time, therapy can help build steadier, safer relationships, where differences and distance do not feel like the end.`,
    },
  ],
  'self-harm': [
    {
      heading: 'Looking after yourself if you self-harm',
      body: `If you self-harm, getting support is the most important step. In the meantime, look after any injuries: keep them clean, and seek medical care if an injury is deep, will not stop bleeding, shows signs of infection, or if you are unsure. Medical staff should treat you with respect.

Avoid using alcohol or drugs when you feel the urge, as they can make harm more likely. Tell someone you trust, so you are not carrying this alone.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_11) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
