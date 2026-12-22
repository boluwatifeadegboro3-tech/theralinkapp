import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 6: neurodivergence. Neuro-affirming throughout: differences are
 * described as differences in how a brain works, not faults to correct, and
 * support is about meeting needs and reducing barriers.
 */
export const CLINICAL_GUIDES_6: LibraryGuide[] = [
  {
    id: 'autistic-and-adhd',
    category: 'neurodivergence',
    subtopic: 'Both and more',
    title: 'Autistic and ADHD: when you are both',
    summary: 'Many people are both autistic and ADHD, sometimes called AuDHD. The two can pull in opposite directions, which can be confusing and tiring. Understanding the mix helps you build a life that fits.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Autism and ADHD are different neurotypes, but they often occur together. Studies suggest that a large proportion of autistic people also have ADHD, and many people with ADHD have autistic traits. Since 2013, international diagnostic manuals have allowed both to be diagnosed in the same person. Some people use the word AuDHD to describe being both.

Being autistic and ADHD is not simply having "more" of each. The two can interact in ways that make each harder to recognise, and that create a particular mix of strengths and needs.`,
      },
      {
        heading: 'Why it can feel like a tug of war',
        body: `Autism and ADHD can pull in opposite directions:
- Autistic needs for routine and predictability, alongside an ADHD brain that craves novelty and gets bored quickly
- A need for quiet and low sensory input, alongside restlessness and seeking stimulation
- Deep, focused interests, alongside difficulty starting or finishing tasks
- Wanting things done a particular way, alongside forgetting, losing things and disorganisation
- A need for downtime after socialising, alongside impulsively saying yes to plans

This can feel like an internal argument. Many people describe feeling that they cannot satisfy either side, or that they are "too much and not enough" at the same time.

Because the traits can mask each other, many people are diagnosed with one and not the other, or are not diagnosed at all until adulthood.`,
      },
      {
        heading: 'How it can show up',
        body: `People who are both autistic and ADHD often describe:
- Needing routine but struggling to stick to one
- Getting deeply absorbed in interests, then suddenly dropping them
- Being easily overwhelmed by noise, light or people, while also getting bored easily
- Finding social situations exhausting, while also being impulsive or talkative
- Burnout from masking both autistic and ADHD traits
- Difficulty with executive function: planning, starting, switching and finishing tasks
- Strong emotions and sensitivity to rejection or criticism

Many also describe strengths: creativity, energy, deep focus on what matters to them, pattern spotting, honesty and original thinking.`,
      },
      {
        heading: 'Things to try',
        body: `Plan for both sides. Build in routine and novelty. For example, a fixed structure for the day, with variety within it: the same morning routine, but a choice of three tasks to start with.

Use flexible routines. Instead of a rigid timetable, try anchors at certain times of day, such as meals and bedtime, with freedom in between.

Manage energy, not just time. Notice what drains you and what restores you. Social events, noise and switching tasks often drain; time alone and special interests often restore. The "Energy and masking" exercise in the Toolkit helps you track this.

Make the environment work for you. Noise-cancelling headphones, fidget tools, visual timers, reminders on your phone, and somewhere quiet to retreat to can all help.

Use body doubling. Working alongside someone, in person or online, can make starting tasks easier.

Lower the mask where it is safe. Masking both autistic and ADHD traits is exhausting. Find people and places where you can stim, fidget, info-dump or take breaks without explaining.

Be kind about the contradictions. Your needs might change from day to day. That is not inconsistency; it is how your brain works.`,
      },
      {
        heading: 'An example',
        body: `Zara, 31, was diagnosed with ADHD at 25. Medication helped her focus, but she still felt overwhelmed in busy places, needed lots of time alone after work, and found changes to plans upsetting. She thought she was just bad at coping. A friend who was autistic noticed similarities, and Zara later received an autism diagnosis too.

Understanding both helped. She stopped forcing herself into rigid schedules that she always broke, and created a flexible plan with fixed anchors. She wore loop earplugs in the office and booked a quiet room for focused work. She started saying no to back-to-back social plans and scheduled recovery time after events. She still has hard days, but she no longer feels like two people fighting.

This is a composite example.`,
      },
      {
        heading: 'Getting assessed',
        body: `If you have one diagnosis but recognise traits of the other, it is worth talking to your GP or an assessment service. Some services assess for both together; others need separate referrals. Waiting lists can be long in some places.

A diagnosis is not essential for using strategies that help, but many people find it brings understanding, self-acceptance, and access to support and adjustments. Medication for ADHD can help some autistic ADHD people, though responses vary, and it is worth discussing carefully with a specialist.`,
      },
      {
        heading: 'Common myths',
        body: `"You cannot be both." Autism and ADHD commonly occur together, and both can be diagnosed in the same person.

"ADHD medication will make autistic traits worse." Responses vary. Many autistic ADHD people find medication helps; some find side effects harder to tolerate. A specialist can help you find what works.

"If you can focus deeply on your interests, you cannot have ADHD." ADHD is about regulating attention, not having none. Hyperfocus on interests is common.

"Needing routine means you are not really ADHD." Many AuDHD people need routine and find it hard to keep.`,
      },
      {
        heading: 'Supporting someone who is autistic and ADHD',
        body: `If someone you care about is autistic and ADHD:
- Accept that their needs may seem contradictory, and that they may change from day to day
- Offer structure with flexibility, rather than rigid rules
- Respect their need for downtime, and do not take it personally
- Help with reminders and planning, without taking over
- Value their interests and strengths

Asking "What would help right now?" is often more useful than guessing.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You are in burnout or feel unable to cope with daily life
- Anxiety or low mood are affecting you a great deal
- You want an assessment for autism, ADHD or both

Look for neurodiversity-affirming professionals who understand both. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Energy and masking', to: '/tools?tool=energy-and-masking' },
    talkPrompt: 'I think I might be both autistic and ADHD and I want to understand it.',
    faq: [
      { q: 'Can you be autistic and have ADHD?', a: 'Yes. Autism and ADHD often occur together, and both can be diagnosed in the same person. Some people call this AuDHD.' },
      { q: 'Why does being AuDHD feel contradictory?', a: 'Autistic needs for routine and calm can clash with ADHD needs for novelty and stimulation, which can feel like a tug of war.' },
    ],
    references: [
      'Rong, Y. et al. (2021). Prevalence of attention-deficit/hyperactivity disorder in individuals with autism spectrum disorder: a meta-analysis. Research in Autism Spectrum Disorders, 83, 101759.',
      'Antshel, K. M. & Russo, N. (2019). Autism spectrum disorders and ADHD: overlapping phenomenology, diagnostic issues, and treatment considerations. Current Psychiatry Reports, 21(5), 34.',
      'American Psychiatric Association (2022). Diagnostic and Statistical Manual of Mental Disorders (5th ed., text rev.).',
    ],
  },
  {
    id: 'dyslexia-dyspraxia',
    category: 'neurodivergence',
    subtopic: 'Learning differences',
    title: 'Dyslexia, dyspraxia and learning differences',
    summary: 'Dyslexia, dyspraxia and dyscalculia are differences in how the brain processes words, movement or numbers. They have nothing to do with intelligence, and the right tools and adjustments make a real difference.',
    minutes: 7,
    sections: [
      {
        heading: 'What they are',
        body: `Specific learning differences, sometimes called SpLDs, affect particular kinds of processing while leaving overall ability untouched. The most common include:
- Dyslexia: differences in processing written language, affecting reading, spelling and sometimes memory and processing speed. It affects around one in ten people to some degree.
- Dyspraxia, also called developmental coordination disorder: differences in planning and coordinating movement, which can affect handwriting, sport, driving, organisation and spatial awareness.
- Dyscalculia: differences in understanding numbers and maths.
- Dysgraphia: difficulties with handwriting and getting thoughts onto paper.

These often occur together, and alongside ADHD or autism.`,
      },
      {
        heading: 'Why they happen',
        body: `Learning differences are linked to how the brain develops and processes information. They often run in families. They are not caused by laziness, poor teaching or low intelligence, although poor support can make difficulties worse.

Many people with learning differences also have strengths, such as creative and visual thinking, big-picture reasoning, problem solving, verbal skills or empathy.`,
      },
      {
        heading: 'How they can show up in adults',
        body: `Adults with learning differences may notice:
- Reading slowly, losing their place, or needing to reread
- Spelling difficulties, or avoiding writing in front of others
- Difficulty following long spoken instructions or remembering sequences
- Struggling with forms, timetables or maps
- Clumsiness, bumping into things, or difficulty learning to drive
- Messy handwriting or difficulty typing quickly
- Feeling disorganised, or losing track of time
- Fatigue after reading, writing or concentrating

Many adults were never assessed as children, or were told they were not trying hard enough. This can leave a legacy of low confidence, anxiety, and feeling "stupid", even in very capable people.`,
      },
      {
        heading: 'Things to try',
        body: `Use technology. Text-to-speech, speech-to-text, spellcheckers, reading rulers, coloured overlays, and apps that read documents aloud can make a big difference. Most phones and computers have these built in.

Change how information comes in. Audiobooks, podcasts, videos and diagrams may suit you better than dense text. Ask for information in the format that works for you.

Break things down. Divide reading and writing tasks into small chunks, with breaks. Use checklists and templates for regular tasks.

Make the environment easier. For dyspraxia, keep things in the same place, use labelled storage, and allow extra time for practical tasks.

Ask for adjustments. In education and many workplaces, you are entitled to reasonable adjustments, such as extra time, assistive software, written instructions or alternative formats. The "Adjustments I need" exercise in the Toolkit helps you work out what would help.

Notice the old story. If you grew up thinking you were stupid or lazy, gently notice that voice and remind yourself that your brain works differently, not worse.`,
      },
      {
        heading: 'An example',
        body: `Kwame, 42, always struggled with reading and spelling at school and was told he was careless. He left school at 16 and built a successful business, but dreaded writing emails and quietly asked his wife to check everything. When his daughter was assessed for dyslexia, he recognised himself in every word.

He arranged an adult assessment and was diagnosed with dyslexia. He started using speech-to-text for emails and a reading app for long documents. He told his team, and asked for agendas in advance. For the first time, he stopped feeling ashamed and began to see how much he had achieved despite having no support.

This is a composite example.`,
      },
      {
        heading: 'Getting assessed',
        body: `Adult assessments for dyslexia and other learning differences are usually carried out by specialist assessors or educational psychologists. Students can often access them through their college or university. In some countries, employers or government schemes may contribute to costs or provide workplace support.

A diagnosis is not needed to use helpful tools, but it can help you get formal adjustments and better understand yourself.`,
      },
      {
        heading: 'Common myths',
        body: `"Dyslexia means you are not clever." Dyslexia is unrelated to intelligence, and many dyslexic people are highly successful.

"Dyslexia is just about reversing letters." It affects processing of written language more broadly, and can also affect memory and organisation.

"Dyspraxia is just being clumsy." It affects planning and coordination of movement and can affect organisation and daily tasks in many ways.

"You grow out of it." Learning differences are lifelong, although strategies and support can make them far less limiting.`,
      },
      {
        heading: 'Supporting someone with a learning difference',
        body: `If someone you know has a learning difference:
- Do not correct spelling or mistakes in public
- Offer information in different formats, such as spoken or visual
- Be patient with time and organisation
- Focus on their strengths, and on what helps

Small changes in how you share information can make a big difference.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You think you might have an undiagnosed learning difference
- Difficulties are affecting work, study or confidence
- You feel anxious, low or ashamed because of past experiences

Specialist assessors, dyslexia and dyspraxia organisations, and therapists who understand neurodivergence can help. If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Adjustments I need', to: '/tools?tool=adjustments-plan' },
    talkPrompt: 'I have always struggled with reading, writing or coordination and wonder if I have a learning difference.',
    faq: [
      { q: 'Can adults be diagnosed with dyslexia?', a: 'Yes. Many adults are assessed for the first time later in life. Assessments are carried out by specialist assessors or educational psychologists.' },
      { q: 'What is dyspraxia?', a: 'Dyspraxia, or developmental coordination disorder, affects how the brain plans and coordinates movement, which can affect handwriting, sport, driving and organisation.' },
    ],
    references: [
      'Snowling, M. J. & Hulme, C. (2012). Interventions for children\'s language and literacy difficulties. International Journal of Language and Communication Disorders, 47(1), 27 to 34.',
      'Blank, R. et al. (2019). International clinical practice recommendations on the definition, diagnosis, assessment, intervention, and psychosocial aspects of developmental coordination disorder. Developmental Medicine and Child Neurology, 61(3), 242 to 285.',
      'British Dyslexia Association (2023). Dyslexia and neurodiversity. bdadyslexia.org.uk',
    ],
  },
  {
    id: 'rejection-sensitivity',
    category: 'neurodivergence',
    subtopic: 'Everyday life',
    title: 'When rejection hurts more than it should',
    summary: 'For some people, especially many with ADHD, criticism or rejection, real or imagined, can bring intense, sudden pain. Understanding it makes it easier to ride the wave without acting on it.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Rejection sensitivity is a tendency to expect, notice and react very strongly to rejection or criticism. A small comment, a delayed reply, or a neutral facial expression can bring a sudden wave of intense hurt, shame or anger.

The term rejection sensitive dysphoria, or RSD, is often used, especially in ADHD communities. It is not a formal diagnosis, but many people find it describes their experience well. Research shows rejection sensitivity is higher on average in people with ADHD, and it is also common in autistic people, people with social anxiety, depression, and those who experienced bullying, criticism or rejection growing up.`,
      },
      {
        heading: 'Why it happens',
        body: `Several things may contribute:
- Differences in emotional regulation, which are part of ADHD for many people
- A lifetime of more criticism and correction than others, which teaches the brain to watch for it
- Experiences of bullying, exclusion or difficult relationships
- A strong sense of fairness and emotional intensity

When the brain expects rejection, it scans for signs of it, notices them more, and reads ambiguous signals as negative. The reaction can feel overwhelming and immediate, before there is time to think.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Intense emotional pain after criticism, even mild or constructive
- Assuming people are annoyed with you, or about to leave
- Replaying conversations, looking for signs you did something wrong
- People-pleasing, or avoiding situations where you might fail or be judged
- Sudden anger or tears in response to feedback
- Withdrawing from friends after a perceived slight
- Not applying for things, or not sharing work, to avoid possible rejection

The feelings are real and intense, even when the trigger seems small to others.`,
      },
      {
        heading: 'Things to try',
        body: `Name it. When the wave comes, say to yourself, "This is rejection sensitivity. The feeling is real, but it may not match what happened."

Wait before acting. The strongest feelings usually pass within minutes to hours. Try not to send messages, quit, or confront anyone until the wave has eased.

Check the facts. Ask yourself: what actually happened? What else could explain it? What would I tell a friend? The "Did they really reject me?" exercise in the Toolkit takes you through this.

Ask, rather than assume. If you are unsure, it is often helpful to check: "I noticed you seemed quiet earlier. Is everything okay between us?"

Soothe your body. Movement, cold water, a walk or slow breathing can help bring the intensity down.

Build in reassurance where it helps. Let trusted people know that you are sensitive to this, so they can be clear when they are not upset with you.

Be compassionate with yourself. Rejection sensitivity is not a character flaw. Speak to yourself as you would to someone you love.`,
      },
      {
        heading: 'An example',
        body: `Josh, 27, has ADHD. When his manager gave him mild feedback on a report, he felt a rush of shame so strong he wanted to resign. He spent the evening convinced his manager thought he was useless, and nearly sent an angry email.

His therapist helped him notice the pattern. Now, when he feels the wave, he writes down what was actually said, waits until the next day before replying, and goes for a run. He told his manager that written feedback with clear next steps helps him most. The feelings still come, but they no longer drive his decisions.

This is a composite example.`,
      },
      {
        heading: 'What can help longer term',
        body: `Therapies that can help include cognitive behavioural therapy, dialectical behaviour therapy skills for emotional regulation, and compassion-focused therapy. ADHD medication helps some people with emotional regulation, including rejection sensitivity. Building safe, accepting relationships, where you can make mistakes without being rejected, is also healing over time.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just being oversensitive." Rejection sensitivity involves intense and real emotional pain, often linked to how the brain regulates emotion.

"People with rejection sensitivity cannot take feedback." Many can, especially when it is clear, specific and kind, and when they have strategies for the initial wave.

"You should just toughen up." Telling someone to toughen up usually increases shame. Understanding and strategies help far more.`,
      },
      {
        heading: 'Supporting someone with rejection sensitivity',
        body: `If someone you care about experiences rejection sensitivity:
- Give feedback privately, clearly and kindly, including what is going well
- Be explicit when you are not upset with them
- Give them time to process strong feelings before discussing things
- Avoid sarcasm or ambiguous comments, which can be misread
- Reassure them that the relationship is secure after disagreements`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Fear of rejection is stopping you working, studying or forming relationships
- Strong reactions are damaging relationships
- You feel low, anxious or ashamed much of the time

A therapist who understands ADHD and neurodivergence can help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Did they really reject me?', to: '/tools?tool=rejection-check' },
    talkPrompt: 'When I feel criticised or rejected, the pain is overwhelming and I do not know how to handle it.',
    faq: [
      { q: 'What is rejection sensitive dysphoria?', a: 'Rejection sensitive dysphoria, or RSD, describes intense emotional pain in response to real or perceived rejection or criticism. It is not a formal diagnosis but is commonly reported, especially with ADHD.' },
      { q: 'How do I cope with rejection sensitivity?', a: 'Name the feeling, wait before acting, check the facts, soothe your body, and ask rather than assume. Therapy and, for some, ADHD medication can help.' },
    ],
    references: [
      'Downey, G. & Feldman, S. I. (1996). Implications of rejection sensitivity for intimate relationships. Journal of Personality and Social Psychology, 70(6), 1327 to 1343.',
      'Babinski, D. E. et al. (2019). Emotion dysregulation and rejection sensitivity in young adults with ADHD. Journal of Attention Disorders, 23(4), 334 to 344.',
      'Shaw, P. et al. (2014). Emotion dysregulation in attention deficit hyperactivity disorder. American Journal of Psychiatry, 171(3), 276 to 293.',
    ],
  },
  {
    id: 'late-neurodivergent-diagnosis',
    category: 'neurodivergence',
    subtopic: 'Everyday life',
    title: 'Diagnosed as an adult: making sense of it',
    summary: 'Finding out you are autistic, ADHD or otherwise neurodivergent as an adult can bring relief, grief, anger and a whole new way of seeing your life. All of it is normal.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `More and more adults are being identified as autistic, ADHD, dyslexic or otherwise neurodivergent, often in their thirties, forties or later. Some seek assessment after a child is diagnosed, after burnout, or after reading about neurodivergence and recognising themselves. Others self-identify without a formal diagnosis, sometimes because of long waiting lists or costs.

Women, girls, people of colour and people who learned to mask are particularly likely to be missed in childhood, because traditional descriptions were based mainly on white boys.`,
      },
      {
        heading: 'How it can feel',
        body: `A late diagnosis often brings a mix of feelings:
- Relief: "There is a reason. I am not broken, lazy or bad."
- Grief: for the support you did not get, and the years of struggling alone
- Anger: at schools, doctors or family who missed it
- Doubt: "Am I really? Maybe I am making it up."
- Curiosity and excitement about understanding yourself
- Worry about what it means, or how others will react
- A sense of identity shifting

Many people go through a period of looking back over their whole life and seeing it differently. Moments that felt like failures may now make sense.`,
      },
      {
        heading: 'Why it can be complicated',
        body: `Diagnosis can change how you understand your past, your relationships and your future. Some people feel a strong sense of belonging in neurodivergent communities. Others are unsure whether to tell people, or worry about stigma at work.

Family members may react with support, disbelief or defensiveness. Parents may feel guilt. Partners may need time to understand what it means for the relationship.

It can also take time to work out which of your habits are true to you and which were learned to fit in, a process often called unmasking.`,
      },
      {
        heading: 'Things to try',
        body: `Give yourself time. There is no right way to feel, and feelings may change over weeks and months.

Look back with compassion. The "Looking back with new eyes" exercise in the Toolkit helps you revisit past experiences with understanding rather than blame.

Learn from neurodivergent voices. Books, podcasts and communities led by neurodivergent people can help you understand yourself and feel less alone.

Experiment with what helps. Try sensory tools, routines, ways of working and resting that suit your brain. Notice what makes life easier.

Unmask gradually and safely. Notice what you do to fit in, and choose where you can let go a little, starting with safe people and places.

Decide who to tell, and when. You do not have to tell anyone. Some people tell close friends and family first, then decide about work later.

Look after your mental health. Late diagnosis often comes after years of burnout, anxiety or depression. These deserve attention too.`,
      },
      {
        heading: 'An example',
        body: `Ruth, 48, sought an assessment after her son was diagnosed autistic. As she read about autism, she recognised her own childhood: lonely, overwhelmed in crowds, exhausted after school, always told she was too sensitive. She was diagnosed autistic and ADHD at 49.

At first she felt relief, then grief and anger at how hard her life had been without understanding. She joined an online group for late-diagnosed women, where she found people who understood. She started wearing ear defenders on the train, stopped forcing herself to attend every work social, and told her partner what she needed after busy days. She describes it as finally meeting herself.

This is a composite example.`,
      },
      {
        heading: 'Common myths',
        body: `"If you were not diagnosed as a child, you cannot be neurodivergent." Many adults, especially women and people who masked, were missed in childhood.

"Getting diagnosed is just following a trend." Rising adult diagnosis reflects better understanding and recognition, not fashion.

"A diagnosis is just a label." For many people it brings understanding, self-compassion and access to support.

"Self-identification is not valid." Many people self-identify because assessment is unavailable or unaffordable. Their experiences matter.`,
      },
      {
        heading: 'Supporting someone with a late diagnosis',
        body: `If someone you care about has recently been diagnosed:
- Believe them, and avoid "but you seem so normal" or "everyone is a bit autistic"
- Ask what it means for them, and what helps
- Be open to learning, from neurodivergent-led sources
- Give them space to process mixed feelings
- Respect changes in what they need, such as more downtime`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You are struggling with grief, anger or identity after diagnosis
- You are in burnout or feel unable to cope
- You have anxiety, depression or trauma from past experiences

Look for neurodiversity-affirming therapists, post-diagnostic support services and peer groups. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Looking back with new eyes', to: '/tools?tool=looking-back' },
    talkPrompt: 'I have just found out I am neurodivergent as an adult and I am trying to make sense of it.',
    faq: [
      { q: 'Is it normal to grieve after a late autism or ADHD diagnosis?', a: 'Yes. Many people feel relief, grief and anger together, especially for the support they did not get earlier in life.' },
      { q: 'Why are so many adults being diagnosed now?', a: 'Understanding of autism and ADHD has improved, particularly how they show up in women, people of colour and people who mask, so more adults are being recognised.' },
    ],
    references: [
      'Lai, M.-C. & Baron-Cohen, S. (2015). Identifying the lost generation of adults with autism spectrum conditions. The Lancet Psychiatry, 2(11), 1013 to 1027.',
      'Leedham, A. et al. (2020). "I was exhausted trying to figure it out": the experiences of females receiving an autism diagnosis in middle to late adulthood. Autism, 24(1), 135 to 146.',
      'Young, S. et al. (2020). Females with ADHD: an expert consensus statement. BMC Psychiatry, 20, 404.',
    ],
  },
  {
    id: 'sensory-differences',
    category: 'neurodivergence',
    subtopic: 'Everyday life',
    title: 'Sensory differences: when the world is too loud, or not enough',
    summary: 'Some people feel sounds, lights, textures or smells much more strongly, or much less, than others. Understanding your sensory profile helps you shape your day so you are not running on empty.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Everyone processes sensory information differently. Some people are more sensitive (sometimes called hypersensitive) to certain senses: noise, light, touch, smell, taste or busy environments. Others are less sensitive (hyposensitive) and seek out more input, such as movement, pressure or strong flavours. Many people have a mix.

Sensory differences are very common in autistic people and in people with ADHD, and also occur with sensory processing differences, anxiety, migraine and after brain injury. They are not a sign of being difficult or fussy. They reflect how your nervous system takes in the world.

As well as the five senses, sensory differences can involve balance (vestibular), body position (proprioception) and noticing internal signals such as hunger, thirst or needing the toilet (interoception).`,
      },
      {
        heading: 'How it can show up',
        body: `If you are more sensitive, you might:
- Find background noise, chatter or certain sounds unbearable
- Be bothered by bright or flickering lights
- Dislike certain clothing textures, tags or seams
- Be overwhelmed by strong smells
- Feel exhausted after busy places such as shops or offices

If you seek more input, you might:
- Fidget, move or rock to stay focused
- Like strong flavours or crunchy textures
- Enjoy deep pressure, such as tight hugs or weighted blankets
- Not notice pain, temperature, hunger or thirst until they are intense

When sensory input builds up, it can lead to overload: irritability, shutting down, needing to escape, or, for some autistic people, meltdowns or shutdowns.`,
      },
      {
        heading: 'Why it matters for wellbeing',
        body: `Sensory overload is tiring. If you spend your day in environments that overwhelm you, you may arrive home with nothing left. Over time, this can contribute to anxiety, irritability and burnout.

Many people have spent years being told to ignore sensory discomfort, which can make it harder to notice early signs of overload. Learning your sensory profile is about listening to your body, not toughening up.`,
      },
      {
        heading: 'Things to try',
        body: `Map your sensory profile. Notice which senses you are more or less sensitive to, and which situations drain or restore you. The "My sensory profile" exercise in the Toolkit helps with this.

Reduce what overwhelms you. Noise-cancelling headphones or loop earplugs, sunglasses or tinted lenses, soft clothing without tags, unscented products, and shopping at quieter times can all help.

Add what you need. If you seek input, try fidget tools, chewing gum, movement breaks, weighted blankets or strong flavours.

Plan recovery time. After busy or noisy situations, build in quiet time to reset.

Create a sensory-friendly space. Somewhere at home, or even a corner, with lighting, sounds and textures that feel good to you.

Notice early signs of overload. Irritability, difficulty thinking, and wanting to escape can be early warnings. Leaving, taking a break, or reducing input early can prevent a meltdown or shutdown.

Ask for adjustments. At work or college, you can ask for things like a quieter desk, permission to wear headphones, or lighting changes.`,
      },
      {
        heading: 'An example',
        body: `Mo, 35, works in an open-plan office. By lunchtime, the chatter, phones and fluorescent lights leave him irritable and unable to think. He goes home exhausted and snaps at his partner. For years he thought he was just bad at coping.

After learning about sensory differences, he mapped his profile and realised sound and light were his biggest drains. He started wearing noise-cancelling headphones at work, asked to sit by a window away from the busiest area, and took a short walk at lunch. At home, he spends twenty quiet minutes in a dim room before talking. He has far more energy in the evenings.

This is a composite example.`,
      },
      {
        heading: 'Meltdowns and shutdowns',
        body: `For some autistic people, sensory overload can lead to a meltdown, an intense loss of control that can include crying, shouting or physical reactions, or a shutdown, where the person goes quiet, withdraws or cannot speak. These are not tantrums or choices; they are responses to being completely overwhelmed.

What helps is reducing input, giving space and time, and not asking lots of questions. Afterwards, rest is usually needed. Planning to reduce overload in the first place is the most helpful approach.`,
      },
      {
        heading: 'Supporting someone with sensory differences',
        body: `If someone you know has sensory differences:
- Take their discomfort seriously, even if you do not feel it
- Help make spaces easier, for example by dimming lights or turning down music
- Allow breaks and quiet time without needing an explanation
- During overload, reduce talking and give space
- Ask what helps, as needs differ widely`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Sensory overload is affecting your work, relationships or daily life
- You often feel exhausted, irritable or shut down
- You want to understand whether you might be autistic or ADHD

Occupational therapists can help with sensory strategies, and neurodiversity-affirming professionals can help with assessment and support. If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open My sensory profile', to: '/tools?tool=sensory-profile' },
    talkPrompt: 'Noise, light or busy places overwhelm me and I want to understand why.',
    faq: [
      { q: 'What is sensory overload?', a: 'Sensory overload happens when the brain receives more sensory input than it can process, leading to irritability, exhaustion, shutting down or, for some, meltdowns.' },
      { q: 'Are sensory differences only in autism?', a: 'They are very common in autistic people and in ADHD, but also occur with anxiety, migraine, brain injury and in some people without any diagnosis.' },
    ],
    references: [
      'Ben-Sasson, A. et al. (2009). A meta-analysis of sensory modulation symptoms in individuals with autism spectrum disorders. Journal of Autism and Developmental Disorders, 39(1), 1 to 11.',
      'Dunn, W. (2007). Supporting children to participate successfully in everyday life by using sensory processing knowledge. Infants and Young Children, 20(2), 84 to 101.',
      'MacLennan, K. et al. (2022). "It is a big spider web of things": sensory experiences of autistic adults in public spaces. Autism in Adulthood, 5(4), 411 to 422.',
    ],
  },
  {
    id: 'neurodivergence-at-work',
    category: 'neurodivergence',
    subtopic: 'Everyday life',
    title: 'Neurodivergent at work: adjustments and telling people',
    summary: 'Many neurodivergent people do their best work when the environment fits how their brain works. Knowing what helps, and how to ask for it, can make work far more sustainable.',
    minutes: 7,
    sections: [
      {
        heading: 'Why work can be hard',
        body: `Many workplaces are designed around one way of thinking and working: open-plan offices, frequent meetings, unclear instructions, constant interruptions and social expectations. For neurodivergent people, these can create barriers that have nothing to do with ability.

Common difficulties include:
- Sensory overload from noise, lights or busy spaces
- Unclear expectations, or instructions given verbally only
- Frequent changes and interruptions
- Office politics and unwritten social rules
- Time management and organisation
- Masking to fit in, leading to exhaustion
- Being judged on social skills rather than the quality of work

At the same time, neurodivergent people often bring valuable strengths: deep focus, creativity, pattern recognition, honesty, problem solving and loyalty.`,
      },
      {
        heading: 'What reasonable adjustments are',
        body: `In many countries, employers have a legal duty to make reasonable adjustments for disabled employees, and neurodivergent conditions such as autism, ADHD and dyslexia are often covered. Even where the law does not require it, many employers are willing to help.

Adjustments are changes that remove barriers. They are often simple and inexpensive. Examples include:
- A quieter desk, or permission to wear headphones
- Written instructions and agendas before meetings
- Flexible hours, or working from home some days
- Regular check-ins with a manager
- Assistive software, such as text-to-speech or mind-mapping tools
- Breaking big projects into clear steps with deadlines
- Fewer, shorter meetings, or the option to have cameras off
- Clear feedback, given privately and specifically

The "Adjustments I need" exercise in the Toolkit helps you work out what would help and how to ask.`,
      },
      {
        heading: 'Deciding whether to tell your employer',
        body: `Whether to tell your employer about being neurodivergent is your choice. Some people tell straight away; others wait until they know the workplace; some never tell, and ask for specific adjustments without naming a diagnosis.

Things to consider:
- Telling may be needed to get formal adjustments and legal protections in some countries
- Some workplaces are very supportive; others less so
- You can tell just your manager or HR, rather than everyone
- You can share what helps you, without sharing every detail

If you do tell, it often helps to focus on what you need and how it will help you do your job well.`,
      },
      {
        heading: 'Things to try',
        body: `Know your needs. Notice what drains you and what helps you focus. Write down your top three adjustments.

Prepare for the conversation. Plan what you want to say, such as: "I work best with written instructions and a quieter space. Could we try that?"

Put it in writing. After agreeing adjustments, confirm them in an email so there is a record.

Review regularly. Needs change. Arrange check-ins to see what is working.

Build your own supports. Use calendars, reminders, checklists and templates. Body doubling with a colleague can help with tasks you find hard to start.

Protect your energy. Schedule breaks, especially after meetings or social events. Avoid back-to-back meetings where possible.

Find your people. Many workplaces have neurodiversity networks. Online communities can also help.`,
      },
      {
        heading: 'An example',
        body: `Leila, 29, has ADHD and works in marketing. She was struggling with constant interruptions and verbal instructions in meetings, and was falling behind. Her manager thought she was disorganised.

She decided to tell her manager about her ADHD and asked for three things: written summaries of tasks after meetings, two focus mornings a week without meetings, and permission to use noise-cancelling headphones. Her manager agreed. Within a month, Leila was meeting deadlines and contributing more ideas than ever. She says she spent years trying to fix herself, when what needed fixing was the environment.

This is a composite example.`,
      },
      {
        heading: 'If things go wrong',
        body: `Sometimes requests are refused, or neurodivergent employees face misunderstanding, discrimination or unfair treatment. If this happens:
- Keep records of requests and responses
- Ask for reasons in writing
- Talk to HR, a union representative, or an employee assistance service
- Seek advice from disability or employment advice organisations

You have the right to be treated fairly.`,
      },
      {
        heading: 'Supporting a neurodivergent colleague',
        body: `If you work with or manage neurodivergent people:
- Give clear, specific instructions, ideally in writing
- Ask what helps rather than assuming
- Respect differences in communication and social style
- Focus on outcomes rather than how people work
- Offer flexibility where you can

Adjustments that help neurodivergent people often help everyone.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Work is leading to burnout, anxiety or low mood
- You are facing discrimination or unfair treatment
- You want help working out adjustments or whether to tell your employer

Occupational health, employee assistance programmes, neurodivergent coaching and therapists who understand neurodivergence can help. If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Adjustments I need', to: '/tools?tool=adjustments-plan' },
    talkPrompt: 'I am neurodivergent and finding work hard, and I want to know what adjustments might help.',
    faq: [
      { q: 'What are reasonable adjustments for ADHD or autism at work?', a: 'Examples include a quieter space, headphones, written instructions, flexible hours, regular check-ins, fewer meetings and assistive software.' },
      { q: 'Do I have to tell my employer I am neurodivergent?', a: 'No, it is your choice. Telling may help you get formal adjustments and legal protection in some countries, and you can choose how much to share.' },
    ],
    references: [
      'Doyle, N. (2020). Neurodiversity at work: a biopsychosocial model and the impact on working adults. British Medical Bulletin, 135(1), 108 to 125.',
      'Austin, R. D. & Pisano, G. P. (2017). Neurodiversity as a competitive advantage. Harvard Business Review, 95(3), 96 to 103.',
      'Equality and Human Rights Commission (2011). Employment Statutory Code of Practice: reasonable adjustments.',
    ],
  },
];

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'autistic-and-adhd': [
    {
      heading: 'Burnout when you are both',
      body: `Autistic burnout and ADHD exhaustion can overlap and feed each other. Masking both sets of traits, managing sensory overload, pushing through executive function difficulties and recovering from social contact can add up to a deep, long-lasting exhaustion. People describe losing skills they usually have, such as speaking, organising or tolerating noise, and needing far more rest than usual.

Signs to watch for include:
- Needing more and more time alone
- Things that were manageable becoming impossible
- More meltdowns, shutdowns or emotional outbursts
- Losing interest even in special interests

Recovery usually means reducing demands, increasing rest and time in low-sensory environments, and dropping the mask where possible. It often takes weeks or months. Planning ahead to protect energy is the best way to prevent it.`,
    },
    {
      heading: 'Relationships and communication',
      body: `Being autistic and ADHD can affect relationships in particular ways. You might interrupt or info-dump on topics you love, then need long periods of quiet. You might miss social cues, forget plans, or need things said directly. Partners and friends may misunderstand these as not caring.

It can help to explain how your brain works to the people closest to you, agree on direct communication, use shared calendars and reminders, and plan time together and time apart. Many AuDHD people find their closest connections are with others who are neurodivergent too, where there is less need to explain.`,
    },
  ],
  'dyslexia-dyspraxia': [
    {
      heading: 'Learning differences and mental health',
      body: `Learning differences themselves are not mental health conditions, but they are linked to higher rates of anxiety, low self-esteem and depression. This is often because of years of struggling without support, being criticised, compared with others, or made to feel stupid.

You might notice anxiety around reading aloud, writing in front of others, exams, forms or new tasks; avoidance of situations that expose difficulties; perfectionism, overworking to compensate, or fear of being found out; or a harsh inner critic.

Recognising that your difficulties have a real cause can be a turning point. Many adults find that understanding their learning difference, getting the right tools and talking to others with similar experiences reduces shame significantly. Therapy can help with anxiety and self-esteem, especially with a therapist who understands neurodivergence.`,
    },
    {
      heading: 'At college, university and work',
      body: `Students with learning differences are often entitled to support such as extra time in exams, assistive software, note-taking support, recorded lectures and alternative assessment formats. University disability services can arrange this, often after an assessment.

At work, reasonable adjustments might include assistive technology, written and spoken instructions, extra time for reading-heavy tasks, templates and checklists, a quiet place to work, and proofreading support. In some countries, government schemes can help pay for workplace support.

You do not need to struggle in silence. Asking for adjustments is about removing barriers so you can show what you are capable of.`,
    },
  ],
  'rejection-sensitivity': [
    {
      heading: 'In relationships',
      body: `Rejection sensitivity can affect close relationships in particular. You might read a partner's tiredness as anger, a late reply as losing interest, or a disagreement as a sign they are about to leave. This can lead to seeking a lot of reassurance, withdrawing to protect yourself, or reacting strongly in ways you later regret.

Things that help in relationships:
- Telling your partner or close friends about your sensitivity, at a calm time
- Agreeing simple signals, such as saying "I am tired, not upset with you"
- Pausing before responding when you feel hurt
- Checking out assumptions gently rather than acting on them
- Noticing reassurance seeking, and building trust in other ways over time

Relationships where both people understand rejection sensitivity can become much more secure.`,
    },
    {
      heading: 'If it does not help straight away',
      body: `The strong initial wave of feeling may not change much at first. What changes with practice is what you do next: waiting, checking the facts and soothing yourself. Over time, as you collect evidence that relationships survive criticism and disagreement, the wave often becomes less intense.

Be patient with setbacks. Stress, tiredness and hormonal changes can make sensitivity stronger at times.`,
    },
  ],
  'late-neurodivergent-diagnosis': [
    {
      heading: 'Telling family and friends',
      body: `Deciding who to tell about a late diagnosis, and how, can feel daunting. Some people are met with understanding; others hear "but you seem fine" or "everyone is a bit like that". Parents may feel defensive or guilty.

Some things that help:
- Start with people you expect to be supportive
- Explain what it means for you, rather than general facts
- Share a book, article or video from a neurodivergent perspective
- Say what you need from them, such as patience, quiet time or direct communication
- Give people time; first reactions are not always final ones

You do not owe anyone an explanation, and you can choose to share only with a few people.`,
    },
    {
      heading: 'Identity and community',
      body: `Many people describe a late diagnosis as a turning point in their identity. Some embrace being neurodivergent as part of who they are, using identity-first language like "autistic person". Others prefer "person with ADHD" or simply see it as one part of themselves. There is no right way.

Neurodivergent communities, online and in person, can offer a powerful sense of belonging. Being around people who understand without explanation can make it easier to unmask and accept yourself. At the same time, you get to decide how much it shapes your identity. You are still you, now with a clearer understanding of how you work.`,
    },
  ],
  'sensory-differences': [
    {
      heading: 'Noticing your body\'s signals',
      body: `Interoception is the sense that tells you what is happening inside your body: hunger, thirst, needing the toilet, being too hot or cold, pain, tiredness, and emotions. Some people, including many autistic people and people with ADHD, notice these signals less, later, or differently.

This can mean forgetting to eat until you feel shaky, not noticing you are exhausted until you crash, or finding it hard to tell what emotion you are feeling. It can contribute to overload and meltdowns, because early signs are missed.

Things that help:
- Regular reminders to eat, drink and take breaks
- Checking in with your body a few times a day: am I hungry, thirsty, tired, tense?
- Learning the body signs of different emotions, such as clenched jaw for frustration
- Building routines so needs are met without relying on noticing them`,
    },
    {
      heading: 'Sensory needs at home and in relationships',
      body: `Sensory differences can affect relationships and family life. One partner may need quiet while the other likes background noise. Someone may find hugs overwhelming or need deep pressure to feel calm. Shared spaces can become a source of tension.

It helps to talk openly about each person's sensory needs, without judgement. Agreements such as quiet times, headphone use, separate spaces for recharging, or alternative ways to show affection can make a big difference.

For parents, recognising a child's sensory needs, and your own, can reduce conflict and meltdowns for everyone.`,
    },
  ],
  'neurodivergence-at-work': [
    {
      heading: 'Applications and interviews',
      body: `Traditional recruitment, with its focus on interviews and social performance, can disadvantage neurodivergent candidates. You can ask for adjustments in the hiring process too, such as:
- Interview questions in advance
- Extra time, or breaks during assessments
- A quiet room, or a video interview instead of in person
- Written as well as spoken questions
- A work trial or practical task instead of a traditional interview

Many employers are increasingly open to this. Some run specific neurodiversity hiring programmes. Preparing answers in advance, practising with someone, and focusing on concrete examples of your work can also help.`,
    },
    {
      heading: 'Burnout at work',
      body: `Neurodivergent people are at higher risk of burnout at work, often because of masking, sensory overload and working in environments that do not fit how their brain works. Signs include exhaustion that rest does not fix, losing skills you usually have, more meltdowns or shutdowns, and dreading work.

If you notice signs of burnout:
- Reduce demands where possible, even temporarily
- Talk to your manager, occupational health or GP about adjustments or time off
- Drop masking where it is safe
- Prioritise rest and recovery activities

Preventing burnout means making changes before you reach crisis point, which is why adjustments matter.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_6) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
