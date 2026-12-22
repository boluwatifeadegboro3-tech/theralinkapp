import type { LibraryGuide } from './libraryGuides';

/**
 * Full-length reads for presentations people bring to therapy beyond anxiety
 * and low mood. Each read is complete on its own (it does not get the shared
 * "In everyday life" endings) and follows one shape: what it is, why it
 * happens, how it shows up, things to try, if it does not help, and when to
 * look for more support. Bodies use blank lines for paragraphs and "- " lines
 * for lists, rendered through toLessonBlocks.
 *
 * Neurodivergence reads are neuro-affirming: they describe differences and
 * support, never a disorder to correct.
 */
export const CLINICAL_GUIDES: LibraryGuide[] = [
  {
    id: 'childhood-emotional-neglect',
    category: 'trauma-informed',
    subtopic: 'Childhood experiences',
    title: 'When your feelings were not noticed growing up',
    summary: 'Childhood emotional neglect is about what did not happen: comfort, interest and help with feelings. Its effects are real, and they can change.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `Childhood emotional neglect is when a child's emotional needs are not noticed or responded to often enough. It is usually not about anything dramatic. Food was on the table, school was attended, and nobody may have meant any harm. What was missing was someone who regularly asked how you felt, noticed when you were upset, and helped you make sense of it.

Because it is about something that did not happen, it is easy to miss. Many people say "nothing bad happened to me" and still feel empty, alone or ashamed of their own needs as adults. If that sounds familiar, it does not mean your parents were bad people. Many were struggling themselves, working long hours, unwell, grieving, or raised in the same way. You can understand them and still take your own experience seriously.`,
      },
      {
        heading: 'Why it has an effect',
        body: `Children learn about feelings through other people. When a carer notices a child's sadness, names it and comforts them, the child slowly learns three things: feelings have names, they pass, and it is safe to bring them to someone.

When that does not happen often enough, a child adapts. They may learn to manage alone, to keep feelings small, or to become very good at noticing what other people need instead. These were sensible ways to cope at the time. The difficulty is that they tend to carry on into adult life, long after they stop being useful.

Research on attachment and emotional development shows that these early patterns shape how we relate to ourselves and others, but they are not fixed. People keep learning about feelings and closeness throughout life, especially in relationships that feel safe.`,
      },
      {
        heading: 'How it can show up now',
        body: `Everyone is different, but people who grew up with emotional neglect often recognise some of these:
- Finding it hard to name what you feel, or feeling numb or empty
- Feeling that your needs are too much, or that asking for help is weak
- Being the person everyone relies on, while nobody really knows you
- Feeling different from other people, as if you missed a lesson everyone else got
- Strong self-criticism, especially when you are struggling
- Feeling guilty or ashamed when you are sad, angry or tired
- Discomfort when someone is kind to you, or not knowing how to respond
- Relationships where you give much more than you receive

These are not personality flaws. They are skills you never had the chance to learn, and skills can be learned.`,
      },
      {
        heading: 'Things to try',
        body: `Start by noticing feelings, gently and often. A few times a day, pause and ask: what am I feeling right now, and where do I feel it in my body? If you are not sure, that is fine. "Something heavy in my chest" is a good answer. Over weeks, the names come more easily.

Treat your needs as information, not as a problem. Hunger, tiredness, loneliness and wanting comfort are signals, not demands. Try saying to yourself, "It makes sense that I need this," before deciding what to do.

Practise asking for small things. Choose someone safe and ask for something low stakes: a lift, an opinion, ten minutes to talk. Notice what happens in your body before and after. Each small ask teaches your nervous system that needing people can be survivable.

Speak to yourself as you would to a child you care about. When you notice harsh self-talk, ask what a kind, steady adult would say to a child who felt this way. Then say it to yourself, out loud if you can.

Let some people in a little further. Choose one relationship where you share slightly more than usual about how you really are. Closeness is built in small, repeated moments.

Write about what you needed. The "What I needed then" exercise in the Toolkit walks you through connecting a reaction now with a need you had then, and finding one way to meet it today.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Noticing feelings can feel strange or even uncomfortable at first, especially if you learned to keep them out of the way. Some people feel more sadness or anger once they start, because feelings that were set aside begin to surface. This is usually a sign that something is moving, not that you are getting worse.

Go slowly. Short check-ins are better than long, intense ones. If you feel overwhelmed, return to something steadying, like a walk, a warm drink or a grounding exercise, and come back to it later.

Grief is a common part of this work: grief for the support you did not get. It is allowed. It does not mean you are blaming anyone, only that you are taking your own story seriously.`,
      },
      {
        heading: 'When to look for more support',
        body: `Therapy can be especially helpful with emotional neglect, because the relationship with a therapist itself becomes a place to practise being noticed and responded to. Approaches such as schema therapy, compassion-focused therapy, emotion-focused therapy and attachment-informed counselling all work directly with these patterns.

Consider talking to a professional if:
- You often feel empty, numb or disconnected from your own life
- Low mood, anxiety or loneliness keep returning
- Relationships repeatedly leave you feeling unseen or used
- You find it very hard to rely on anyone

If you ever feel that life is not worth living, or you have thoughts of harming yourself, please use Get help now or contact your local emergency number.`,
      },
    ],
    tryIt: { label: 'Open What I needed then', to: '/tools?tool=needs-you-missed' },
    talkPrompt: 'I think my feelings were not really noticed when I was growing up, and I want to understand how that affects me now.',
    faq: [
      { q: 'What is childhood emotional neglect?', a: 'It is when a child\'s emotional needs, such as comfort, interest and help understanding feelings, are not responded to often enough. It is about what was missing rather than something that happened.' },
      { q: 'Can you recover from emotional neglect?', a: 'Yes. The skills that were missed, such as naming feelings and asking for support, can be learned at any age, and therapy can help a great deal.' },
    ],
    references: [
      'Webb, J. (2012). Running on Empty: Overcome Your Childhood Emotional Neglect. Morgan James.',
      'Bowlby, J. (1988). A Secure Base: Parent-Child Attachment and Healthy Human Development. Basic Books.',
      'Young, J. E., Klosko, J. S. & Weishaar, M. E. (2003). Schema Therapy: A Practitioner\'s Guide. Guilford Press.',
      'Gilbert, P. (2010). The Compassionate Mind. Constable.',
    ],
  },
  {
    id: 'ocd-intrusive-thoughts',
    category: 'anxiety',
    subtopic: 'Intrusive thoughts and OCD',
    title: 'Intrusive thoughts and OCD',
    summary: 'Unwanted thoughts are a normal part of having a mind. OCD is when they get stuck in a loop with checking, reassurance or rituals. The loop can be broken.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `Intrusive thoughts are unwanted thoughts, images or urges that pop into your mind. Almost everyone has them. Studies have found that more than nine in ten people sometimes have thoughts like pushing someone off a platform, shouting something offensive, or a loved one being harmed. Having them says nothing about who you are or what you want.

Obsessive-compulsive disorder (OCD) is when those thoughts become stuck. A thought feels urgent and threatening, it brings intense anxiety, doubt or disgust, and you feel driven to do something to make the feeling go away or prevent something bad happening. That something is called a compulsion.

Compulsions can be visible, like washing, checking locks or arranging things, or invisible, like counting, praying in a set way, mentally reviewing, or seeking reassurance. OCD can focus on almost anything: contamination, harm, relationships, sexuality, religion, morality, health, or things feeling "just right".`,
      },
      {
        heading: 'Why it happens',
        body: `OCD is not caused by being a bad person or by the content of the thoughts. It is a pattern in how the brain responds to doubt and threat. Genetics, stress, life changes and other factors can all play a part.

The loop usually works like this:
- An intrusive thought appears
- Your mind treats it as important and dangerous
- Anxiety, doubt or discomfort rises
- You do a compulsion to feel safe or certain
- You feel relief, briefly
- Your brain learns that the thought was dangerous and the compulsion was necessary, so the thought comes back stronger

The relief is real, which is why compulsions are so hard to stop. But each compulsion teaches the brain that the thought needed dealing with, and that keeps the cycle going.

Trying to push thoughts away makes things worse too. If someone tells you not to think of a white bear, it is all you can think of. The harder you try to get rid of a thought, the more often it returns.`,
      },
      {
        heading: 'How it can show up',
        body: `OCD can be hard to spot, especially when the compulsions happen in your head. You might notice:
- Spending a lot of time checking, washing, counting or repeating
- Needing to be certain, and feeling that "probably fine" is not enough
- Asking others again and again whether something is OK
- Going over memories to make sure you did not do something wrong
- Avoiding people, places or objects that set off the thoughts
- Feeling deeply ashamed of your thoughts and keeping them secret
- Being very distressed by thoughts that go against your values, such as harming someone you love

That last point matters. People with OCD are usually most troubled by thoughts that are the opposite of what they care about. The distress is a sign of your values, not a warning about your character.`,
      },
      {
        heading: 'Things to try',
        body: `Name the thought as an intrusive thought. When it arrives, try saying, "That is an intrusive thought," or "There is OCD again." You are not arguing with it or proving it wrong. You are noticing what it is.

Delay the compulsion. You do not have to stop it completely at first. Try waiting five minutes before checking or asking for reassurance. Then ten. Notice that the anxiety rises and then, given time, falls on its own.

Reduce reassurance seeking. Reassurance works like a compulsion: it brings relief and then the doubt returns. If you usually ask someone the same question many times, agree with them that they will gently say, "I think that is OCD asking," instead of answering.

Allow the uncertainty. Instead of trying to be sure, practise saying, "Maybe, maybe not. I will not know for certain, and I can carry on anyway." This sounds strange at first. It is at the heart of what helps.

Let thoughts be there without engaging. Treat them like background noise or a pop-up you do not click. You can notice them and carry on with what you were doing.

Use the "Ride out a compulsion" exercise in the Toolkit to plan one small step: choose a thought, notice the urge, delay or drop one compulsion, and record what happened to your anxiety.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `When you start resisting compulsions, anxiety often goes up before it comes down. That is expected and it is part of the process. Your brain is learning that you can feel uncomfortable and still be safe.

Start small. Choose a compulsion that feels about three out of ten in difficulty, not your hardest one. Build up gradually.

If you slip back into a compulsion, that is not failure. Notice it, and try again next time. Progress with OCD is rarely a straight line.`,
      },
      {
        heading: 'When to look for more support',
        body: `OCD responds well to treatment. The recommended psychological treatment is cognitive behavioural therapy (CBT) with exposure and response prevention (ERP). With a trained therapist, you gradually face the thoughts and situations that trigger anxiety while not doing the compulsion, at a pace you agree together. Medication can also help, and a doctor can talk this through with you.

Look for specialist help if:
- Obsessions and compulsions take up more than an hour a day
- They are affecting your work, study, relationships or sleep
- You avoid many situations because of the thoughts
- You feel very ashamed or alone with them

A specialist will not be shocked by your thoughts. They have heard them before, and they know they do not reflect who you are. If you feel unsafe or overwhelmed, use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Ride out a compulsion', to: '/tools?tool=ride-out-a-compulsion' },
    talkPrompt: 'I keep getting unwanted thoughts and I feel like I have to do things to make them go away.',
    faq: [
      { q: 'Does having intrusive thoughts mean I want to act on them?', a: 'No. Almost everyone has intrusive thoughts. People with OCD are usually most distressed by thoughts that go against their values, which is the opposite of wanting to act on them.' },
      { q: 'What is the best treatment for OCD?', a: 'Cognitive behavioural therapy with exposure and response prevention is the recommended psychological treatment, sometimes alongside medication.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2005). Obsessive-compulsive disorder and body dysmorphic disorder: treatment (CG31).',
      'Rachman, S. & de Silva, P. (1978). Abnormal and normal obsessions. Behaviour Research and Therapy, 16(4), 233 to 248.',
      'Abramowitz, J. S. (2018). Getting Over OCD (2nd ed.). Guilford Press.',
      'Wegner, D. M. et al. (1987). Paradoxical effects of thought suppression. Journal of Personality and Social Psychology, 53(1), 5 to 13.',
    ],
  },
  {
    id: 'adhd-in-adulthood',
    category: 'neurodivergence',
    subtopic: 'ADHD',
    title: 'ADHD in adulthood',
    summary: 'ADHD is a different way of managing attention, energy and time. Understanding how your brain works makes it easier to build a life that fits it.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `ADHD (attention deficit hyperactivity disorder) describes a brain that regulates attention, activity and impulses differently. The name is misleading. Most people with ADHD do not lack attention. They find it hard to direct attention on demand, especially towards things that are not interesting, urgent or new, while sometimes focusing intensely on things that are.

ADHD is a lifelong neurodevelopmental difference, present from childhood, although many people are not recognised until adulthood. Women, girls, people of colour and people who did well at school are especially likely to be missed.

Being neurodivergent is not a character flaw and it is not something to be fixed. Many people with ADHD are creative, energetic, quick-thinking and good in a crisis. The aim of support is to reduce the parts that cause real difficulty and to build a life that works with your brain rather than against it.`,
      },
      {
        heading: 'Why it happens',
        body: `ADHD is strongly genetic and often runs in families. Research points to differences in how the brain manages executive functions: the skills that help us plan, start tasks, hold information in mind, manage time and shift between activities. Differences in the brain's reward and motivation systems mean that interest, urgency and novelty matter much more than importance.

This explains a common experience: being unable to start something important for weeks, then completing it brilliantly the night before the deadline. It is not laziness. The urgency finally supplies the activation the brain needs.

ADHD is not caused by parenting, screens or sugar, although stress, poor sleep and overload can make the difficulties more noticeable.`,
      },
      {
        heading: 'How it can show up',
        body: `ADHD looks different from person to person, and can change with life stage, stress and hormones. Common experiences include:
- Finding it very hard to start tasks, even ones you want to do
- Losing track of time, or feeling there is only "now" and "not now"
- Forgetting appointments, losing things, or missing details
- Starting many projects and finishing few
- Hyperfocus: becoming absorbed for hours and forgetting to eat or rest
- Restlessness, fidgeting, or a busy mind that does not switch off
- Acting or speaking quickly, then regretting it
- Strong emotional reactions, especially to criticism or rejection
- Feeling exhausted from trying to keep up with what others seem to manage easily

Many adults carry years of being called lazy, careless or "not living up to potential". That can leave deep shame and low self-esteem, which are often harder to live with than the ADHD itself.`,
      },
      {
        heading: 'Things to try',
        body: `Make time visible. Use clocks you can see, timers and alarms rather than relying on your sense of time. Visual timers that show time running out can help with starting and stopping.

Get things out of your head. Use one place for tasks, ideas and appointments: an app, a notebook or a whiteboard. Your working memory is precious; do not ask it to store everything.

Make starting smaller. Instead of "do the tax return", try "open the folder". Starting is often the hardest part. Once you have begun, momentum can carry you.

Use interest, urgency and novelty on purpose. Pair boring tasks with music or a podcast, set short challenges, change your location, or create small deadlines with a friend.

Try body doubling. Working alongside someone, in person or on a video call, even if they are doing something different, helps many people with ADHD start and stay on task.

Build recovery into your day. Masking difficulties and pushing through take energy. Movement, time outdoors, regular meals and sleep make a big difference to focus and mood.

Be kind about the shame. When you notice "I am useless" or "why can I not just do it", try "my brain works differently, and I need a different approach". That is not an excuse. It is an accurate description that helps you find what works.

The "Set up your day your way" exercise in the Toolkit helps you plan one day around how your attention really works.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Systems that work for a while and then stop are very common with ADHD, because novelty wears off. That does not mean you failed. Expect to change your tools every so often, and treat it as part of the process.

Be wary of comparing yourself with people whose brains work differently. Productivity advice that assumes steady motivation is often not designed for ADHD.

If you notice that you are struggling much more than usual, look at the basics first: sleep, stress, hormones and how much you have on. ADHD difficulties often increase when life gets fuller.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you think you might have ADHD, you can ask your GP or a doctor about an assessment. A diagnosis can bring relief, a new way of understanding your past, and access to support such as medication, coaching and reasonable adjustments at work or in education.

Getting a diagnosis as an adult often brings grief as well as relief: grief for the struggles that were not understood earlier. Talking this through with a therapist who understands ADHD can help.

Consider support if:
- ADHD-related difficulties are affecting your job, studies, money or relationships
- You often feel overwhelmed, ashamed or burnt out
- Low mood, anxiety or substance use are building alongside ADHD

ADHD-informed coaching, CBT adapted for adult ADHD, and peer support groups can all help. If you feel unsafe or unable to cope, use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Set up your day your way', to: '/tools?tool=adhd-day-setup' },
    talkPrompt: 'I think I might have ADHD, or I have been diagnosed, and I want help working with how my brain works.',
    faq: [
      { q: 'Can you have ADHD as an adult?', a: 'Yes. ADHD is present from childhood, but many people are not recognised until adulthood, especially women and people who did well at school.' },
      { q: 'Is ADHD just a lack of attention?', a: 'No. People with ADHD often find it hard to direct attention on demand, but can focus intensely on things that interest them. It is about regulating attention, not lacking it.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2018). Attention deficit hyperactivity disorder: diagnosis and management (NG87).',
      'Barkley, R. A. (2010). Taking Charge of Adult ADHD. Guilford Press.',
      'Safren, S. A. et al. (2017). Mastering Your Adult ADHD (2nd ed.). Oxford University Press.',
      'Young, S. & Bramham, J. (2012). Cognitive-Behavioural Therapy for ADHD in Adolescents and Adults. Wiley-Blackwell.',
    ],
  },
  {
    id: 'autism-masking-burnout',
    category: 'neurodivergence',
    subtopic: 'Autism',
    title: 'Autism, masking and autistic burnout',
    summary: 'Many autistic people spend years hiding who they are to fit in. Understanding masking and burnout helps you protect your energy and live more as yourself.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `Autism is a lifelong neurodevelopmental difference in how people experience the world, communicate and relate to others. Autistic people often have different sensory experiences, a strong need for predictability, deep focused interests, and a direct or different style of communication. Autism is not an illness, and many autistic people value their autistic identity.

Masking, also called camouflaging, is when an autistic person hides or changes natural behaviours to fit in. It can include copying other people's expressions, forcing eye contact, rehearsing conversations, suppressing stimming, and hiding sensory discomfort. Many people learn to mask so early that they do not realise they are doing it.

Autistic burnout is a state of deep exhaustion that can follow long periods of masking and coping with a world that is not built for you. It is different from ordinary tiredness and from work burnout, although they can overlap.`,
      },
      {
        heading: 'Why it happens',
        body: `Autism is mostly genetic and is part of natural human variation. It is not caused by parenting or vaccines.

Masking usually develops for good reasons: to avoid bullying, to be accepted, to keep a job, or simply because difference was not welcomed. It can work in the short term. But it costs a great deal of energy, because you are constantly monitoring yourself and translating between how you experience things and how you are expected to behave.

Research suggests that long-term masking is linked to exhaustion, anxiety, low mood and a lost sense of who you are. Burnout often comes when demands go up, such as a new job, a move, a loss or more social pressure, while chances to rest and recharge go down.`,
      },
      {
        heading: 'How it can show up',
        body: `Masking may show up as:
- Feeling drained after social events, even ones you enjoyed
- Planning and rehearsing what to say
- Hiding stims or sensory discomfort in public
- Copying other people's ways of speaking or dressing
- Feeling unsure who you really are underneath

Autistic burnout often includes:
- Severe exhaustion that does not lift with a normal night's sleep
- Losing skills you usually have, such as speaking, cooking or organising
- Much stronger sensory sensitivity: noise, light and touch become unbearable
- Needing far more time alone
- Shutdowns or meltdowns happening more often
- Feeling hopeless or unable to keep going as before

Burnout can be mistaken for depression, and the two can occur together. Rest and reduced demands are central to recovering from burnout, which is not always the advice given for depression.`,
      },
      {
        heading: 'Things to try',
        body: `Notice where you mask, and what it costs. Over a week, jot down when you are masking and how you feel afterwards. Patterns help you decide where masking is worth it and where it is not.

Find places to unmask. Spend time with people, or alone, where you can be fully yourself: stim freely, talk about your interests, skip small talk. These are recharging times, not luxuries.

Reduce sensory load. Noise-cancelling headphones, sunglasses, soft clothing, dimmer lights and quieter routes can all lower the background drain on your energy.

Plan recovery around demanding events. Build in time to recharge before and after social or busy situations, rather than stacking them back to back.

Lower demands during burnout. Drop non-essential tasks, simplify meals and routines, and say no where you can. Recovery often takes weeks or months, not days.

Ask for adjustments. At work or in education, reasonable adjustments might include written instructions, a quiet workspace, flexible hours or fewer meetings. You are allowed to ask.

Connect with other autistic people. Many people describe finding autistic community as a turning point in understanding themselves.

The "Energy and masking map" in the Toolkit helps you see where your energy goes and plan one change.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Unmasking can feel unsafe at first, especially if you learned to hide for good reasons. Go at your own pace, and start where it feels safest. You do not have to unmask everywhere.

Recovery from burnout is often slow and uneven. You may feel better and then dip again when demands rise. That is part of recovery, not a sign that you are failing.

Some people feel grief or anger as they understand how much they have been masking. These feelings make sense and can be part of building a life that fits you better.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you think you may be autistic, you can ask your GP or a doctor about an assessment. Many adults, particularly women and people who mask well, are recognised late. A diagnosis can explain a lifetime of experiences and open the door to support and adjustments. Self-identification is also valid, and many people find understanding and community before or without formal assessment.

Look for neurodiversity-affirming professionals: therapists and coaches who understand autism and will not try to make you appear less autistic. Therapy should help you understand and look after yourself, not teach you to mask more.

Get support if:
- You are in burnout and cannot reduce demands on your own
- Low mood, anxiety or eating difficulties are building
- You have thoughts that life is not worth living

If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Energy and masking map', to: '/tools?tool=energy-and-masking' },
    talkPrompt: 'I am autistic, or think I might be, and I am exhausted from masking and want to understand burnout.',
    faq: [
      { q: 'What is autistic masking?', a: 'Masking, or camouflaging, is when an autistic person hides or changes their natural behaviour to fit in, such as forcing eye contact, copying others or suppressing stimming.' },
      { q: 'How is autistic burnout different from depression?', a: 'Autistic burnout is deep exhaustion with loss of skills and higher sensory sensitivity, often after long periods of masking. It can overlap with depression, but recovery centres on rest and reduced demands.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2012, updated 2021). Autism spectrum disorder in adults: diagnosis and management (CG142).',
      'Hull, L. et al. (2017). "Putting on my best normal": social camouflaging in adults with autism spectrum conditions. Journal of Autism and Developmental Disorders, 47(8), 2519 to 2534.',
      'Raymaker, D. M. et al. (2020). "Having all of your internal resources exhausted beyond measure and being left with no clean-up crew": defining autistic burnout. Autism in Adulthood, 2(2), 132 to 143.',
      'Pearson, A. & Rose, K. (2021). A conceptual analysis of autistic masking. Autism in Adulthood, 3(1), 52 to 60.',
    ],
  },
  {
    id: 'drinking-more-than-you-want',
    category: 'addiction-and-recovery',
    subtopic: 'Alcohol and drugs',
    title: 'When you are drinking more than you want to',
    summary: 'Many people use alcohol to cope with stress, sleep or feelings. If it has started to take more than it gives, there are practical, judgement-free ways to change.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `Alcohol is woven into a lot of everyday life: celebrating, relaxing, socialising, getting through a hard week. For many people that is fine. For others, drinking slowly grows until it takes up more time, money or energy than they want, or becomes the main way of coping with feelings.

Problems with alcohol sit on a spectrum. At one end is drinking a bit more than is good for your health. Further along is drinking that causes problems at home, at work or with your health. At the far end is alcohol dependence, where the body has adapted to alcohol and stopping causes withdrawal symptoms.

You do not have to label yourself to make a change. The useful question is simple: is alcohol giving you what you want, or is it starting to cost too much?`,
      },
      {
        heading: 'Why it happens',
        body: `Alcohol works quickly. It can take the edge off anxiety, help you feel more confident, numb painful feelings or help you fall asleep. Because the relief comes fast, the brain learns to reach for it again.

Over time, several things happen:
- Tolerance builds, so you need more to get the same effect
- Alcohol disrupts sleep and mood, which can increase anxiety and low feelings the next day
- Drinking becomes linked to certain times, places, people and feelings, so cravings appear automatically
- Other ways of coping get less practice

None of this is about weakness. It is how the brain's reward system works, and it can affect anyone. Stress, trauma, loneliness, grief, and family history all increase the risk.`,
      },
      {
        heading: 'Signs it may be worth looking at',
        body: `Consider looking more closely if some of these sound familiar:
- Drinking more, or for longer, than you meant to
- Wanting to cut down but finding it hard
- Feeling you need a drink to relax, sleep or face situations
- Drinking in the morning, or to stop feeling shaky or unwell
- Hiding how much you drink, or feeling guilty about it
- People close to you worrying about your drinking
- Missing work, plans or responsibilities because of drinking or hangovers
- Feeling low or anxious more often, especially the day after

You do not need to tick a certain number. If drinking is on your mind enough that you are reading this, that is worth listening to.`,
      },
      {
        heading: 'An important safety note',
        body: `If you drink heavily every day, or you get shaky, sweaty, anxious or sick when you go without a drink, do not stop suddenly on your own. Alcohol withdrawal can be dangerous, and in some cases can cause seizures. Talk to your GP, a doctor or a local alcohol service first. They can help you cut down safely, sometimes with medication.`,
      },
      {
        heading: 'Things to try',
        body: `Get curious about your drinking. For two weeks, note when you drink, how much, where, who with, and how you were feeling beforehand. Patterns often become clear quickly: after work, when alone, when anxious, at weekends with certain friends.

Decide what you want. Some people want to cut down, some want a break, some want to stop altogether. All are valid. Choose a goal that feels realistic and write it down.

Plan for your risky times. Look at your pattern and decide what you will do instead at those moments. Have a non-alcoholic drink you enjoy ready, change your evening routine, or go for a walk when you would usually open a bottle.

Ride out cravings. Cravings rise, peak and pass, usually within 20 to 30 minutes. Distraction, a short walk, a call to a friend or the "Ride out an urge" approach can help you wait it out.

Find other ways to meet the need. If alcohol helps you relax, sleep or feel confident, look for other things that do the same, even partly: exercise, a bath, talking to someone, a calming practice, or support with anxiety or sleep.

Tell someone you trust. Change is easier with support. Let one person know what you are working on and how they can help.

Use the "Look at your drinking" exercise in the Toolkit to set your goal and make a plan for your most difficult moments.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Change is rarely a straight line. Many people have several attempts before a change sticks. A slip is not a reason to give up. Look at what happened, learn from it, and pick up your plan again.

Be kind to yourself. Shame tends to increase drinking, not reduce it. You can take your drinking seriously and still treat yourself with respect.

If you find you cannot stick to your goal despite really trying, that is useful information. It may mean you need more support, not more willpower.`,
      },
      {
        heading: 'When to look for more support',
        body: `Support for alcohol works and is widely available. Options include your GP, local alcohol services, counselling, peer support groups such as SMART Recovery or Alcoholics Anonymous, and medication that can reduce cravings or support staying alcohol-free.

Get support if:
- You have tried to cut down and could not
- You have withdrawal symptoms when you stop
- Drinking is affecting your health, work, relationships or safety
- You drink to cope with trauma, low mood or anxiety

If drinking ever leaves you feeling unsafe, thinking about harming yourself, or in a situation where you are at risk, use Get help now or contact emergency services.`,
      },
    ],
    tryIt: { label: 'Open Look at your drinking', to: '/tools?tool=drinking-check' },
    talkPrompt: 'I think I am drinking more than I want to and I would like to cut down.',
    faq: [
      { q: 'Is it safe to stop drinking suddenly?', a: 'If you drink heavily every day or get withdrawal symptoms such as shaking or sweating, stopping suddenly can be dangerous. Talk to a doctor or alcohol service first so you can cut down safely.' },
      { q: 'Do I have to stop completely?', a: 'Not necessarily. Some people choose to cut down, some take a break and some stop altogether. A professional can help you decide what is safest for you.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2011). Alcohol-use disorders: diagnosis, assessment and management of harmful drinking and alcohol dependence (CG115).',
      'Miller, W. R. & Rollnick, S. (2013). Motivational Interviewing: Helping People Change (3rd ed.). Guilford Press.',
      'Marlatt, G. A. & Donovan, D. M. (2005). Relapse Prevention (2nd ed.). Guilford Press.',
      'World Health Organization (2001). AUDIT: The Alcohol Use Disorders Identification Test (2nd ed.).',
    ],
  },
  {
    id: 'infidelity-and-betrayal',
    category: 'relationships',
    subtopic: 'Trust and betrayal',
    title: 'After infidelity or betrayal',
    summary: 'Discovering a partner has been unfaithful can turn your world upside down. Whatever you decide, there are ways to steady yourself and make sense of what happened.',
    minutes: 10,
    sections: [
      {
        heading: 'What it is',
        body: `Infidelity means different things to different couples. For some it is a physical affair; for others it includes emotional affairs, secret messaging, online relationships or breaking an agreement the two of you had made. What links them is a breach of trust: something was hidden that the other person had a right to know.

Finding out can be one of the most painful experiences in a relationship. Many people describe it as a shock that affects their sense of reality: the past suddenly looks different, and it is hard to know what was true.

This read is mainly for the person who has been betrayed, but it may also help someone who has been unfaithful and wants to understand the impact and what repair involves.`,
      },
      {
        heading: 'Why it hurts so much',
        body: `Betrayal by a partner hits several deep needs at once: safety, trust, feeling chosen and feeling that you understand your own life. When those are shaken, the body reacts as if to a threat.

Researchers have described reactions to infidelity that look a lot like trauma responses:
- Intrusive images and thoughts about the affair
- Hypervigilance: checking phones, looking for signs, being unable to relax
- Trouble sleeping, eating or concentrating
- Strong swings between anger, grief, numbness and wanting closeness
- Going over the past again and again, looking for clues you missed

These reactions are normal responses to a profound shock, not signs that you are overreacting or going mad.`,
      },
      {
        heading: 'How it can show up',
        body: `In the days and weeks after finding out, you might:
- Need to know every detail, or not want to know anything
- Feel you are a different person from one hour to the next
- Blame yourself, wondering what you did wrong
- Find it hard to tell anyone, out of shame or to protect your partner or children
- Feel pressure to decide quickly whether to stay or leave
- Feel physically unwell, exhausted or on edge

People who have been unfaithful often feel guilt and shame, and may want to move on quickly. The person who was betrayed usually needs much more time. This difference in pace is one of the hardest parts.`,
      },
      {
        heading: 'Things to try',
        body: `Look after your body first. Shock takes a physical toll. Try to eat something, drink water, sleep when you can and move a little. Basic care helps you think more clearly.

Delay big decisions. Unless you are unsafe, you do not have to decide straight away whether to stay or leave. Many therapists suggest waiting until the initial shock settles. Give yourself permission to not know yet.

Choose your support carefully. Talk to one or two people you trust who can listen without pushing you in one direction. Be mindful about how much you share with family or mutual friends, as it can be hard to take back later if you decide to stay together.

Notice the questions you need answered. It is common to want to know details. Some questions help you understand what happened and rebuild a shared reality; others mainly feed intrusive images. Try asking yourself, "Will knowing this help me heal, or hurt me more?"

Set boundaries that protect you. You might need space, a change in sleeping arrangements, or for contact with the other person to end. You are allowed to ask for what you need to feel safe.

Do not blame yourself for their choice. Relationships have difficulties, and both people may have contributed to distance or unhappiness. But the decision to be unfaithful belongs to the person who made it.

The "After a betrayal" exercise in the Toolkit helps you sort what you know, what you need right now and what can wait.`,
      },
      {
        heading: 'If you are trying to rebuild',
        body: `Many couples do recover from infidelity, and some say their relationship became more honest afterwards. Repair usually involves:
- The affair ending fully, with no secret contact
- The partner who was unfaithful taking responsibility without minimising or blaming
- Patience with the other person's questions, anger and grief, often for many months
- Openness that helps trust grow again, such as sharing information without being asked
- Understanding together what was happening in the relationship, without excusing the betrayal

Trust is rebuilt slowly, through consistent actions over time, not through promises alone.`,
      },
      {
        heading: 'When to look for more support',
        body: `Couples therapy can help whether you decide to stay together or separate well. Approaches such as the Gottman Method and emotionally focused therapy have been studied with couples recovering from affairs. Individual therapy can also help you process the shock, make decisions and rebuild your sense of self.

Get support if:
- Intrusive thoughts, anxiety or low mood are not easing after several weeks
- You find it hard to function at work or with your children
- You feel stuck and cannot make decisions
- You are drinking more or using other ways to numb the pain

If the betrayal is part of a wider pattern of control, threats, or you feel afraid of your partner, that is abuse. Please use Get help now or contact a domestic abuse service. Your safety comes first.`,
      },
    ],
    tryIt: { label: 'Open After a betrayal', to: '/tools?tool=after-betrayal' },
    talkPrompt: 'I have found out my partner has been unfaithful and I do not know what to do.',
    faq: [
      { q: 'Is it normal to feel traumatised after infidelity?', a: 'Yes. Many people have reactions such as intrusive thoughts, hypervigilance and trouble sleeping, which are normal responses to a deep shock.' },
      { q: 'Can a relationship survive an affair?', a: 'Many do, especially when the affair ends, the unfaithful partner takes responsibility, and both people get support. Others decide to separate, and that can also be a healthy choice.' },
    ],
    references: [
      'Glass, S. P. (2003). Not "Just Friends". Free Press.',
      'Gottman, J. M. & Silver, N. (2012). What Makes Love Last? Simon & Schuster.',
      'Baucom, D. H., Snyder, D. K. & Gordon, K. C. (2009). Helping Couples Get Past the Affair. Guilford Press.',
      'Johnson, S. M. (2008). Hold Me Tight. Little, Brown.',
    ],
  },
];

/**
 * Three further sections for each read: an illustrative example (a composite,
 * not a real person), what professional help involves, and how to support
 * someone. Inserted before "When to look for more support".
 */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'childhood-emotional-neglect': [
    {
      heading: 'An example',
      body: `Sam is 34. Their childhood was, in their words, "fine". Their parents worked hard, there was always food, and nobody shouted. But when Sam was upset, the message was to cheer up or go to their room until they felt better. Nobody asked what had happened.

As an adult, Sam is the reliable one at work and the friend everyone calls in a crisis. They rarely ask for anything. When their partner asks how they are, Sam says "fine" automatically, and genuinely does not know what else to say. When Sam is ill, they feel guilty for resting. When someone is very kind to them, they feel awkward and want to change the subject.

Things started to shift when Sam began a simple habit: three times a day, they asked themselves what they felt and what they needed. At first the answer was often "nothing". Within a few weeks, Sam noticed tiredness, then loneliness, then a surprising amount of sadness. They started telling their partner one real thing each evening. It felt exposing. It also made the relationship feel closer than it had in years.

This example is a composite. Your story will be your own, but many people recognise parts of Sam's.`,
    },
    {
      heading: 'What therapy can involve',
      body: `A therapist who understands emotional neglect will usually start by helping you notice and name feelings as they happen in the room. That might sound simple. For many people, it is the first time someone has slowed down enough to ask.

Common approaches include:
- Schema therapy, which looks at patterns such as emotional deprivation and self-sacrifice that formed in childhood, and helps meet those needs in new ways
- Compassion-focused therapy, which builds a kinder inner voice to replace harsh self-criticism
- Emotion-focused therapy, which helps you experience and make sense of feelings rather than avoid them
- Attachment-informed counselling, which uses the therapy relationship itself as a safe place to practise closeness

You do not need to have a clear story or blame anyone to begin. Many people start with "I just feel empty" or "I don't know why I am like this". That is enough.`,
    },
    {
      heading: 'Supporting someone who grew up this way',
      body: `If someone close to you grew up with emotional neglect, they may find it hard to tell you what they need, or seem distant when they are struggling. This is usually not a lack of care for you. It is a habit of coping alone.

Things that help:
- Ask specific questions, such as "What was the hardest part of today?" rather than "How are you?"
- Notice and name feelings gently: "You seem tired, do you want to talk or have some quiet?"
- Be patient when they struggle to answer. Silence while they think is fine.
- Respond warmly when they do share or ask for something, even if it is small
- Avoid pushing too hard. Feeling cared for can be overwhelming at first.

Over time, consistent, warm responses help someone learn that needing people can be safe.`,
    },
  ],
  'ocd-intrusive-thoughts': [
    {
      heading: 'An example',
      body: `Priya, 29, became a parent a year ago. Soon after the birth, she began having sudden, horrifying images of dropping her baby down the stairs. She loved her baby deeply, and the thoughts terrified her. She started avoiding the stairs while holding him, asking her partner to carry him instead. She searched online at night to check whether having these thoughts meant she was dangerous, and asked her partner again and again whether he thought she was a good mother.

Each time she avoided, searched or asked, she felt better for a few minutes. Then the doubt returned, stronger.

With a therapist, Priya learned that these were intrusive thoughts, very common after having a baby, and that her distress showed how much she cared. Together they built a plan: first carrying the baby on the stairs with her partner nearby, then alone. She practised noticing "there is that thought again" without searching online. Her partner learned to say, "I think that is the OCD asking," instead of reassuring her.

The thoughts did not vanish overnight, but over a few months they became less frequent and much less frightening. This is a composite example, but it reflects a very common experience.`,
    },
    {
      heading: 'What treatment involves',
      body: `Cognitive behavioural therapy with exposure and response prevention (ERP) is the most researched psychological treatment for OCD. It usually works like this:
- You and your therapist map out your obsessions, compulsions and the situations you avoid
- Together you build a ladder of situations, from slightly uncomfortable to very difficult
- Step by step, you face these situations without doing the compulsion
- You learn that anxiety and doubt rise and then fall on their own, and that you can cope with uncertainty

You are always in control of the pace. A good therapist will never force you into something you are not ready for.

Some therapists also use acceptance and commitment therapy (ACT) alongside ERP, which focuses on making room for thoughts and doing what matters to you. Medication, usually a type of antidepressant called an SSRI, can reduce OCD symptoms for many people, and is often used with therapy for moderate to severe OCD.

Treatment works. Many people see significant improvement, and some find their OCD becomes a minor background presence rather than something that runs their life.`,
    },
    {
      heading: 'Supporting someone with OCD',
      body: `If someone you love has OCD, it is natural to want to ease their distress by answering their questions, checking things for them or helping them avoid triggers. This is called accommodation, and while it comes from love, it can keep OCD going.

Things that help:
- Learn about OCD together, so you both understand the cycle
- Gently reduce reassurance over time, agreed in advance: "I love you, and I think that is the OCD. What would help you sit with it?"
- Praise effort when they resist a compulsion, not just results
- Avoid getting angry about rituals. They are not a choice in the moment.
- Look after yourself. Supporting someone with OCD can be tiring.

If you can, involve their therapist so you are working from the same plan.`,
    },
  ],
  'adhd-in-adulthood': [
    {
      heading: 'An example',
      body: `Marcus, 38, always assumed he was just disorganised. At school he was told he was bright but lazy. As an adult he changed jobs often, missed bills, and lost his keys most mornings. He could spend six hours absorbed in a project he loved and then be unable to reply to one simple email for a week. Each missed deadline added to a quiet belief that something was wrong with him.

When his daughter was assessed for ADHD, Marcus recognised himself in every question. His own assessment confirmed it. The first feeling was relief. The second was grief for all the years he had spent believing he was a failure.

With support, Marcus stopped trying to force himself to work like everyone else. He uses a visible timer, keeps one whiteboard for everything, and works alongside a colleague on a video call for admin tasks. He batches boring tasks into short bursts with music on. He still has bad weeks, but he no longer reads them as proof he is useless.

This is a composite example. ADHD looks different for everyone, but many adults recognise parts of this story.`,
    },
    {
      heading: 'What support can involve',
      body: `Support for ADHD works best when it is built around you, not around making you appear "normal". Options include:
- Medication: stimulant and non-stimulant medicines can help many adults with focus, impulsivity and emotional regulation. A specialist will talk through benefits and side effects with you.
- CBT adapted for adult ADHD: practical skills for planning, organising and managing procrastination, alongside working with the unhelpful beliefs that often build up over years of struggling
- ADHD coaching: hands-on help to set up systems and routines that suit your brain
- Psychoeducation: learning how ADHD works, which many people find life-changing on its own
- Reasonable adjustments: changes at work or in education, such as written instructions, flexible deadlines, a quieter workspace or regular check-ins

Many adults also benefit from therapy for the shame, anxiety or low mood that can build up after years of being misunderstood.`,
    },
    {
      heading: 'Supporting someone with ADHD',
      body: `If someone close to you has ADHD, some of what frustrates you, like forgetting plans or leaving things unfinished, is likely to be part of how their brain works rather than a sign they do not care.

Things that help:
- Agree shared systems, such as a family calendar or reminders, rather than relying on memory
- Give information in writing when it matters
- Notice and appreciate effort, not just results
- Avoid labelling them as lazy or careless. These words land hard after years of hearing them.
- Talk about what helps when they are overwhelmed, at a calm moment rather than in the middle of it
- Look after your own needs too. Relationships work best when both people's needs count.

Understanding ADHD together can turn repeated conflict into shared problem-solving.`,
    },
  ],
  'autism-masking-burnout': [
    {
      heading: 'An example',
      body: `Ella, 31, was diagnosed as autistic last year. Looking back, she realises she spent most of her life performing. At school she studied other girls carefully and copied how they talked and laughed. At work she rehearsed conversations on the drive in, forced herself to make eye contact, and spent lunch breaks hiding in a toilet cubicle to recover from the noise of the office.

After a promotion and a house move in the same month, she stopped being able to cope. She could not face phone calls. She stopped cooking. Lights felt painfully bright and she was exhausted all the time. Her GP thought it was depression. It was autistic burnout.

Recovery started when Ella reduced what she was asking of herself. She took time off, simplified her routines, wore noise-cancelling headphones and spent time with her special interests without guilt. She asked for adjustments at work: written agendas, a quieter desk and working from home two days a week. She joined an online community of autistic adults and, for the first time, felt understood.

This is a composite example, but many autistic adults describe something very similar.`,
    },
    {
      heading: 'What support can involve',
      body: `Good support for autistic people starts from respect for autistic ways of being. It aims to help you understand yourself, meet your needs and live well, not to make you seem less autistic.

Support may include:
- Post-diagnostic support: learning about autism and making sense of your experiences
- Neurodiversity-affirming therapy: help with anxiety, low mood, trauma or burnout, adapted to your communication and sensory needs
- Occupational therapy: practical help with sensory needs and daily routines
- Peer support: groups led by and for autistic people
- Reasonable adjustments at work or in education

Talking therapies can work well for autistic adults when they are adapted, for example by using clear and direct language, written summaries, more structure, and attention to sensory comfort in the room. You are allowed to ask a therapist how they adapt their approach for autistic clients.`,
    },
    {
      heading: 'Supporting an autistic person',
      body: `If someone you love is autistic, one of the most helpful things you can do is make it safe for them to unmask around you.

Things that help:
- Accept stimming, special interests and different ways of communicating without comment or correction
- Say what you mean clearly and directly, and check rather than assume
- Respect their need for time alone and quiet, especially after busy or social days
- Plan ahead and give notice of changes where you can
- Ask about sensory needs, such as lighting, noise or textures, and adapt where possible
- During burnout, help reduce demands rather than encouraging them to push through

Ask them what helps. Autistic people are the experts on their own needs.`,
    },
  ],
  'drinking-more-than-you-want': [
    {
      heading: 'An example',
      body: `Dan, 45, never thought of himself as having a drinking problem. He started having a couple of glasses of wine after work to unwind during a stressful year. Over time it became a bottle most nights. He slept badly, woke anxious, and found himself counting down to the evening. His partner commented on it, and Dan felt defensive and ashamed.

He decided to try two weeks of noticing his drinking without changing it. The pattern was clear: he drank most when he got home tired and stressed, and when he was alone. He set a goal to have four drink-free days a week. On those evenings, he went straight from work to a walk with the dog, then had a cold alcohol-free beer while cooking.

The first week was hard. By the third week, he was sleeping better and less anxious in the mornings. On a bad day he drank more than he planned. Instead of giving up, he looked at what had happened, which was a difficult phone call with his brother, and added "call a friend" to his plan.

This is a composite example. If you drink heavily every day, please speak to a doctor before cutting down, as Dan's approach would not be safe for everyone.`,
    },
    {
      heading: 'What treatment involves',
      body: `Treatment depends on how much you drink, what you want to change, and what else is going on in your life. It may include:
- A brief conversation with a GP or nurse to look at your drinking and options
- Motivational interviewing: a respectful, non-judgemental approach that helps you explore your own reasons for change
- Cognitive behavioural therapy: learning to manage cravings, high-risk situations and the thoughts that lead to drinking
- Medically supported detox: for people who are dependent, so that stopping is safe
- Medication to reduce cravings or support staying alcohol-free
- Mutual aid and peer support: groups such as SMART Recovery or Alcoholics Anonymous, and online communities
- Therapy for underlying difficulties such as trauma, anxiety, grief or low mood

Relapse prevention is a core part of most treatment. It means planning ahead for difficult situations and learning from slips rather than seeing them as the end.`,
    },
    {
      heading: 'Supporting someone who drinks too much',
      body: `If you are worried about someone's drinking, it can be painful and frustrating. You cannot make someone change, but how you respond can make a difference.

Things that help:
- Talk at a calm time, when they are sober, and focus on specific worries rather than labels: "I have noticed you are drinking most nights and seem low, and I am worried about you"
- Listen to their side without arguing
- Avoid covering for them or protecting them from consequences
- Encourage professional support, and offer to help them find it
- Look after yourself. Support services exist for family and friends of people who drink, such as Al-Anon and local family support services.

If their drinking is putting anyone at risk, or you feel unsafe, seek help straight away.`,
    },
  ],
  'infidelity-and-betrayal': [
    {
      heading: 'An example',
      body: `Aisha and Tom had been together for twelve years when Aisha found messages on Tom's phone showing he had been in an emotional and physical relationship with a colleague for several months.

For the first few weeks, Aisha could barely eat or sleep. She swung between rage and wanting Tom close. She checked his phone constantly and replayed every late night at the office. Friends told her to leave straight away; others told her to forgive and move on. She felt pulled in every direction.

With the help of a couples therapist, they agreed not to make any final decisions for three months. Tom ended all contact with the colleague and changed teams at work. He answered Aisha's questions honestly, even when it was hard, and stopped saying "can we just move past this?" Aisha had individual therapy to work through the shock and her own questions about what she wanted.

A year later, they are still together and say their relationship is more honest than before. Another couple might make a different choice, and that would be just as valid. This is a composite example.`,
    },
    {
      heading: 'What couples therapy can involve',
      body: `Therapists who work with infidelity often describe recovery in three broad stages:
- Dealing with the shock: steadying both people, setting boundaries, ending the affair, and making space for the hurt partner's feelings and questions
- Making sense of it: understanding what was happening for each person and in the relationship, without excusing the betrayal
- Moving forward: deciding whether and how to rebuild, and finding new ways of being together, or separating with as much care as possible

A good couples therapist will be balanced. They will not take sides, but they will make sure the betrayal is taken seriously and the hurt partner's experience is heard.

Individual therapy can also help, whether you are the person who was betrayed or the person who was unfaithful. Understanding your own feelings, patterns and choices is an important part of healing, whatever happens to the relationship.`,
    },
    {
      heading: 'If you were the one who was unfaithful',
      body: `If you have been unfaithful and want to repair the relationship, the most important things are honesty, patience and responsibility.

Things that help:
- End the affair completely, and be open about how you have done it
- Answer questions honestly, even when it is uncomfortable, rather than protecting yourself
- Take responsibility without blaming your partner or the relationship
- Expect strong feelings to come and go for a long time, and do not rush your partner's healing
- Offer openness, such as sharing information without being asked, to help trust grow back
- Get support of your own to understand what led to the affair

Guilt and shame are natural, but focusing on your own pain can make your partner feel unheard. Try to stay with their experience, even when it is hard.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
