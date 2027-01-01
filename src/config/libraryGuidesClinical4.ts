import type { LibraryGuide } from './libraryGuides';
import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 4: anxiety. Three new full-length reads, plus full-length rewrites of
 * the existing panic, social anxiety and health anxiety reads (same ids, so
 * their links and search listings stay the same).
 */
export const CLINICAL_GUIDES_4: LibraryGuide[] = [
  {
    id: 'specific-phobias',
    category: 'anxiety',
    subtopic: 'Phobias and avoidance',
    title: 'Phobias: when fear is bigger than the danger',
    summary: 'A phobia is an intense fear of something specific, such as flying, needles, spiders or being sick. Phobias are among the most treatable anxiety problems, often in a few sessions.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `A specific phobia is a strong, lasting fear of a particular object or situation that is out of proportion to the actual danger. Common phobias include:
- Animals, such as spiders, dogs, snakes or birds
- Heights, water, storms or the dark
- Blood, injections, needles or medical procedures
- Flying, lifts, tunnels, bridges or driving
- Vomiting (emetophobia), choking, or loud noises

Around one in ten people will have a specific phobia at some point in their life. Many people know their fear is bigger than the risk, but knowing does not make the fear go away.`,
      },
      {
        heading: 'Why it happens',
        body: `Phobias can start after a frightening experience, such as being bitten by a dog or having a panic attack on a plane. They can also be learned by watching others, for example a parent who was terrified of spiders, or by hearing frightening information. Some start for no clear reason. Humans also seem primed to fear things that were dangerous to our ancestors, such as snakes, heights and the dark.

What keeps a phobia going is avoidance. Every time you avoid the feared thing, or escape it quickly, you feel relief. That relief teaches your brain that the thing really was dangerous and that avoiding it kept you safe. The fear never gets the chance to be proved wrong, so it stays the same or grows.`,
      },
      {
        heading: 'How it shows up',
        body: `When faced with, or even thinking about, the feared thing, you might feel:
- Intense fear or panic
- A racing heart, sweating, shaking or breathlessness
- A strong urge to escape
- Dread in the days or weeks before a feared event

Over time, phobias can shape daily life. People avoid flights and miss family events, delay medical care because of needle fears, avoid parks because of dogs, or restrict what they eat because of a fear of being sick.

Blood, injection and injury phobias are a little different. Instead of the heart racing throughout, many people have a sudden drop in heart rate and blood pressure, and may faint. There is a specific technique for this, described below.`,
      },
      {
        heading: 'Things to try',
        body: `Build a fear ladder. Exposure therapy, facing the fear gradually and repeatedly, is the most effective treatment for phobias. Write a list of situations linked to your fear, from mildly uncomfortable to very frightening, and rate each one from 0 to 10. The "Fear ladder" exercise in the Toolkit helps you set this up.

Start low and stay with it. Begin with a step that feels challenging but manageable, around 3 or 4 out of 10. Stay in the situation until your anxiety drops noticeably, or until you have learned something new, such as "I can cope with this feeling". Repeat it several times before moving up.

Drop safety behaviours. Gripping the armrest, looking away, or having someone with you can feel helpful, but they can stop you learning that you can cope on your own. Try to let them go gradually.

Expect anxiety, and let it come. The aim is not to feel no fear, but to learn that fear rises and falls and that you can handle it.

For blood and needle fears, try applied tension. Sit down, tense the muscles in your arms, legs and body for about 10 to 15 seconds until you feel warmth in your face, then release for 20 to 30 seconds. Repeat five times. This raises blood pressure and helps prevent fainting. Tell staff about your fear, too. They can let you lie down and use numbing cream.`,
      },
      {
        heading: 'An example',
        body: `Sam, 29, has been terrified of flying since a turbulent flight in her teens. She has missed two family weddings abroad and turned down a work trip. When she even thinks about flying, her chest tightens.

With a therapist, Sam built a fear ladder. She started by watching videos of planes taking off, then videos of turbulence, then visiting an airport, then sitting in a plane on a flight simulator course. Each step made her anxious at first, but the anxiety faded the longer she stayed and the more she repeated it. She learned how turbulence works and practised sitting with physical sensations without fighting them. Six months later, she took a short flight with her sister. She was anxious, but she did it, and she has booked a trip on her own for next year.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Exposure-based cognitive behavioural therapy is the treatment of choice for specific phobias, and it works well. Some people need several sessions; for many simple phobias, a single long session of guided exposure, lasting up to three hours, can make a lasting difference.

A therapist helps you design steps, makes sure you stay long enough to learn, and helps you work with any frightening thoughts. Virtual reality exposure is also used for some fears, such as heights or flying. Medication is not usually recommended as the main treatment for phobias, although your doctor may discuss short-term options for a one-off event.`,
      },
      {
        heading: 'Common myths',
        body: `"I have always been like this, so I cannot change." Phobias respond very well to treatment, even ones that have lasted decades.

"Facing the fear will make it worse." Exposure that is done gradually, repeated and stayed with is what reduces fear. Brief, forced or escaped exposure is what tends to make things worse.

"I just need to understand why I have it." Understanding can help, but it is usually facing the fear, rather than insight alone, that changes it.

"Phobias are silly." Phobias can be distressing and limiting, and they deserve to be taken seriously.`,
      },
      {
        heading: 'Supporting someone with a phobia',
        body: `If someone you care about has a phobia:
- Do not make fun of the fear or surprise them with it. This can make it worse.
- Encourage them to face it gradually, at their own pace, rather than forcing it.
- Help them stick with practice, and celebrate small steps.
- Gradually step back from doing things for them that keep avoidance going, with their agreement.

If the phobia is limiting their life, gently encourage them to seek treatment. It usually works.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `If a step feels too big, break it into smaller ones. If your anxiety does not drop during practice, try staying longer, repeating it more often, or making sure you have let go of safety behaviours. Progress is often uneven, with good and bad days.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a therapist if:
- A phobia is limiting your work, relationships, travel or health
- You are avoiding necessary medical or dental care
- You have several fears, or panic attacks as well

Psychological therapy services can offer exposure-based CBT, and it often needs only a few sessions. If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Build your fear ladder', to: '/tools?tool=fear-first-ladder' },
    talkPrompt: 'I have a fear that is much bigger than it should be and it is stopping me doing things.',
    faq: [
      { q: 'What is the best treatment for a phobia?', a: 'Exposure-based CBT, facing the fear gradually and repeatedly with support, is the most effective treatment. Many simple phobias improve in a few sessions.' },
      { q: 'How do I stop fainting when I see blood or needles?', a: 'Applied tension, tensing your muscles for 10 to 15 seconds and then releasing, repeated several times, raises blood pressure and helps prevent fainting. Tell staff so you can lie down.' },
    ],
    references: [
      'Wardenaar, K. J. et al. (2017). The cross-national epidemiology of specific phobia in the World Mental Health Surveys. Psychological Medicine, 47(10), 1744 to 1760.',
      'Öst, L.-G. (1989). One-session treatment for specific phobias. Behaviour Research and Therapy, 27(1), 1 to 7.',
      'Öst, L.-G., Fellenius, J. & Sterner, U. (1991). Applied tension, exposure in vivo, and tension-only in the treatment of blood phobia. Behaviour Research and Therapy, 29(6), 561 to 574.',
      'Craske, M. G. et al. (2014). Maximizing exposure therapy: an inhibitory learning approach. Behaviour Research and Therapy, 58, 10 to 23.',
    ],
  },
  {
    id: 'agoraphobia',
    category: 'anxiety',
    subtopic: 'Phobias and avoidance',
    title: 'Agoraphobia: when the world starts to shrink',
    summary: 'Agoraphobia is fear of places where escape or help might be hard, often after panic attacks. Life can get smaller step by step, and it can grow again the same way.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Agoraphobia is not simply a fear of open spaces. It is a fear of being in situations where it might be hard to escape, or hard to get help, if you started to panic or feel unwell. Common feared situations include:
- Public transport, such as buses, trains or planes
- Shops, supermarkets, cinemas or crowds
- Queues, bridges, lifts or being in the middle of a row
- Being far from home, or being home alone
- Open spaces such as car parks or large squares

People with agoraphobia often avoid these situations, endure them with great distress, or only go with a trusted person. In its most severe form, people may not leave home at all.`,
      },
      {
        heading: 'Why it happens',
        body: `Agoraphobia often develops after one or more panic attacks. After a frightening attack in a supermarket, for example, a person may start to fear having another one there, and avoid it. Then the fear spreads: to other shops, to buses, to anywhere that feels similar.

Each avoided place brings relief, which teaches the brain that avoiding it kept you safe. Over time, the list of places that feel safe gets shorter, and the world gets smaller. This is not weakness; it is the way fear learning works.

Some people develop agoraphobia without panic attacks, for example after a fall, a health problem, or a frightening event outside.`,
      },
      {
        heading: 'How it shows up',
        body: `You might notice:
- Dread before going out, sometimes for days
- Panic or strong anxiety in certain places
- Planning routes around exits, toilets or ways to escape
- Only going out at quiet times, or with someone
- Carrying "safety items" such as water, medication or a phone at full charge
- Making excuses to avoid invitations
- Feeling ashamed, frustrated or trapped by how small life has become

Agoraphobia often comes with low mood, because avoiding things also means losing the activities and people that make life enjoyable.`,
      },
      {
        heading: 'Things to try',
        body: `Understand panic. If panic attacks drive your fear, learning how they work, that they peak and pass and are not dangerous, can reduce their power. The "What a panic attack is" read explains this in detail.

Make a map of where you avoid. List the places and situations you avoid or find hard, and rate each from 0 to 10.

Build a ladder and climb it slowly. Start with something a little challenging, such as walking to the end of the road, standing in a quiet shop for two minutes, or taking one bus stop. Stay until the anxiety drops or you learn you can cope. Repeat it several times, then take the next step. The "Fear ladder" exercise in the Toolkit helps you plan this.

Gradually drop safety behaviours. Going with someone is a good start, but over time try having them wait outside, then meet you there, then not come at all. Do the same with other safety habits.

Let sensations come. When anxiety rises, try not to fight it. Notice it, describe it, and keep going if you can. Slow breathing can help steady you, but the aim is not to make anxiety vanish.

Count every step. Recovery from agoraphobia often happens in small steps. Each one matters.`,
      },
      {
        heading: 'An example',
        body: `Mark, 45, had a panic attack on a crowded train two years ago. He started driving to work instead, then avoided motorways, then supermarkets, then anywhere more than a few miles from home. He now works from home and his wife does the shopping. He feels ashamed and low.

His GP referred him for CBT. His therapist helped him understand panic and practise letting the sensations come without escaping. They built a ladder starting with sitting in the car outside the local shop, then going in for one item with his wife, then alone. Each step was hard, and some days he went backwards, but he kept practising. After six months, Mark took the train one stop, then two. He is not completely free of anxiety, but his world is growing again.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Cognitive behavioural therapy with graded exposure is the main recommended treatment for agoraphobia and panic disorder. It usually involves learning about panic, practising facing sensations, gradually facing feared places, and working with frightening thoughts. Some services offer therapy at home or by video at first, for people who cannot easily get out.

Certain antidepressants (SSRIs) can also help, especially when panic is frequent, and may be used alongside therapy. Your doctor can talk through options. Benzodiazepines are generally not recommended for ongoing treatment.`,
      },
      {
        heading: 'Supporting someone with agoraphobia',
        body: `If someone you care about has agoraphobia:
- Be patient. Avoidance is not laziness or stubbornness; it is fear.
- Encourage small steps, and offer to go with them at first.
- Over time, step back gently so they can do more on their own, agreeing each step together.
- Avoid doing everything for them, which can keep avoidance going, but do not force them either.
- Celebrate progress, however small.
- Look after yourself, too. Supporting someone with agoraphobia can be demanding.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Setbacks are common, especially when stressed or unwell. A bad day does not undo progress. Go back a step or two on your ladder and build up again. If you are stuck, a therapist can help find steps that fit.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a therapist if:
- You are avoiding many places, or your world is shrinking
- You cannot get to work, appointments or see people
- You feel low or hopeless

If you cannot get to a surgery, ask about phone or video appointments. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Build your fear ladder', to: '/tools?tool=fear-first-ladder' },
    talkPrompt: 'I have started avoiding places in case I panic and my life is getting smaller.',
    faq: [
      { q: 'Is agoraphobia a fear of open spaces?', a: 'Not exactly. It is a fear of situations where escape or help might be difficult if you panicked or felt unwell, such as public transport, shops, crowds or being far from home.' },
      { q: 'Can agoraphobia be cured?', a: 'Many people recover fully or largely with CBT and gradual exposure. Progress often comes in small steps.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
      'American Psychiatric Association (2022). Diagnostic and Statistical Manual of Mental Disorders (5th ed., text rev.). Agoraphobia.',
      'Sánchez-Meca, J. et al. (2010). Psychological treatment of panic disorder with or without agoraphobia: a meta-analysis. Clinical Psychology Review, 30(1), 37 to 50.',
      'Craske, M. G. & Barlow, D. H. (2006). Mastery of Your Anxiety and Panic (4th ed.). Oxford University Press.',
    ],
  },
  {
    id: 'performance-anxiety',
    category: 'anxiety',
    subtopic: 'Performance and public speaking',
    title: 'Performance anxiety: presentations, interviews and the spotlight',
    summary: 'Nerves before speaking, performing, competing or being assessed are common. A little helps you focus; a lot can get in the way. There are well-tested ways to keep it workable.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Performance anxiety is fear before or during situations where you are watched or evaluated. It includes:
- Public speaking and presentations
- Job interviews
- Music, drama or dance performance
- Sport and competition
- Exams, driving tests and assessments
- Sexual performance anxiety

Some nerves are normal and can help. A moderate level of arousal sharpens attention and energy. Problems arise when anxiety is so strong that it gets in the way, or when people avoid opportunities because of it. Performance anxiety can be part of social anxiety, but many people have it only in performance situations.`,
      },
      {
        heading: 'Why it happens',
        body: `Being watched and judged triggers the threat system. Adrenaline brings a racing heart, shaky hands, a dry mouth, sweating and butterflies. These are the same sensations as excitement, but when we interpret them as danger ("I am going to mess this up"), they build.

Several things tend to keep performance anxiety going:
- Self-focused attention: monitoring yourself for signs of nerves, which makes them feel more obvious
- Overestimating how visible your nerves are to others
- Perfectionism: believing any mistake will be a disaster
- Overpreparing or avoiding, both of which can keep fear in place
- Replaying it afterwards and focusing only on what went wrong`,
      },
      {
        heading: 'How it shows up',
        body: `You might notice:
- Dread in the days or weeks before
- Physical symptoms such as shaking, blushing, a shaky voice or needing the toilet
- Your mind going blank
- Thoughts like "Everyone will see I am nervous" or "I will humiliate myself"
- Avoiding opportunities, such as declining to present or not applying for promotions
- Going over and over it afterwards`,
      },
      {
        heading: 'Things to try',
        body: `Rename the feeling. Research suggests that telling yourself "I am excited" rather than "I am calm" before a performance can improve how you feel and perform. The sensations of anxiety and excitement are almost identical.

Prepare well, but not endlessly. Practise out loud, ideally in front of someone or on video. Know your opening lines well. Then stop; overpreparing often feeds anxiety.

Practise under realistic conditions. Rehearse standing up, in similar clothes, with an audience, even a small one. The more your practice looks like the real thing, the more confident you will feel.

Shift your attention outwards. During the performance, focus on your audience, your message, or the task, rather than on how you feel. Find a friendly face. Think about what you want to give the audience, not what they think of you.

Drop safety behaviours. Reading word for word from notes, avoiding eye contact or rushing to finish can make things worse. Try letting go of one.

Use a short routine before you start. Slow breathing with a longer out-breath, loosening your shoulders, and a short phrase such as "I am ready to share this" can steady you.

Review fairly afterwards. Write down what went well as well as what you would change. Ask someone you trust for honest feedback. Most people notice far less than you fear.

The "Performance prep" exercise in the Toolkit helps you plan before and review after.`,
      },
      {
        heading: 'An example',
        body: `Jordan, 34, was offered a promotion that involved presenting monthly to senior managers. In his first presentation, his hands shook and his mind went blank for a moment. Afterwards he could only think about that moment and considered turning the role down.

He began practising his presentations out loud at home and then to a colleague. Before each one, he told himself, "This is energy, not danger," took a few slow breaths, and focused on the one thing he most wanted the managers to understand. He stopped reading his slides word for word. After each presentation he wrote down three things that went well. He also asked his manager for feedback; she said she had not noticed the blank moment at all. The nerves have not vanished, but they no longer stop him.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `If performance anxiety is severe or part of wider social anxiety, cognitive behavioural therapy is effective. It often involves practising performances with feedback, video, and changing how you focus attention. Groups such as public speaking clubs offer regular, supportive practice.

Some performers and speakers are prescribed beta blockers by their doctor for occasional use. These reduce physical symptoms such as shaking and a racing heart, but they are not suitable for everyone, so always speak to a doctor first. They do not address the fear itself.`,
      },
      {
        heading: 'Common myths',
        body: `"Confident people do not get nervous." Many experienced performers and speakers still feel nervous; they have learned to work with it.

"Everyone can see how nervous I am." Research shows people consistently overestimate how visible their nerves are. This is called the illusion of transparency.

"I need to be calm to do well." A moderate level of arousal often improves performance.

"If I make a mistake, it is ruined." Audiences usually forgive or do not notice small mistakes, and recovering calmly can increase their warmth towards you.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Confidence builds with repeated experience. Look for low-stakes chances to practise, such as speaking up in a small meeting or performing for friends. Each one adds to your evidence that you can cope.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider talking to your GP or a therapist if:
- Anxiety is stopping you taking up opportunities at work, study or in life
- You have anxiety in many social situations, not just performances
- You are using alcohol or other substances to cope

If you feel unsafe, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Performance prep', to: '/tools?tool=performance-prep' },
    talkPrompt: 'I get so nervous before presentations or performances that it gets in the way.',
    faq: [
      { q: 'How do I stop shaking when I present?', a: 'Slow breathing, focusing on your message rather than yourself, and practising under realistic conditions all help. Most people notice far less shaking than you fear.' },
      { q: 'Is performance anxiety the same as social anxiety?', a: 'Not always. Some people only feel anxious when performing or being assessed. If anxiety extends to many social situations, it may be social anxiety.' },
    ],
    references: [
      'Brooks, A. W. (2014). Get excited: reappraising pre-performance anxiety as excitement. Journal of Experimental Psychology: General, 143(3), 1144 to 1158.',
      'Savitsky, K. & Gilovich, T. (2003). The illusion of transparency and the alleviation of speech anxiety. Journal of Experimental Social Psychology, 39(6), 618 to 625.',
      'Kenny, D. T. (2011). The Psychology of Music Performance Anxiety. Oxford University Press.',
      'Clark, D. M. & Wells, A. (1995). A cognitive model of social phobia. Guilford Press.',
    ],
  },
];

/** Full-length rewrites of the existing short anxiety reads. */
export const ANXIETY_REWRITES: Record<string, GuideRewrite> = {
  'panic-attacks': {
    subtopic: 'Panic',
    summary: 'A panic attack feels like an emergency, but it is the body\'s alarm going off at full volume. Knowing how it works, and how it ends, takes away much of its power. When attacks keep coming, there is well-tested help.',
    sections: [
      {
        heading: 'What a panic attack is',
        body: `A panic attack is a sudden rush of intense fear with strong physical sensations. It usually peaks within about ten minutes and then eases, although you may feel shaken or tired for a while afterwards.

Common sensations include:
- A pounding or racing heart
- Breathlessness or feeling you cannot get enough air
- Chest tightness or pain
- Dizziness, light-headedness or feeling faint
- Tingling or numbness, often in the hands or face
- Sweating, shaking, hot or cold flushes
- Nausea or a churning stomach
- Feeling unreal or detached

During an attack, many people believe they are having a heart attack, going to faint, losing control or going mad. These fears are very understandable, because the sensations are so intense. But a panic attack is not dangerous in itself.

Around one in ten people have an occasional panic attack in a given year. When attacks keep happening unexpectedly, and you start to worry a great deal about having another, it may be panic disorder.`,
      },
      {
        heading: 'Why it happens',
        body: `A panic attack is your body's fight-or-flight response firing when there is no actual danger. Adrenaline speeds up your heart, sends blood to your muscles and makes you breathe faster. Breathing fast can lower carbon dioxide in your blood, which causes tingling, dizziness and breathlessness.

Panic often grows through a cycle. You notice a sensation, such as your heart beating faster. You interpret it as a sign of danger: "Something is wrong with my heart." That thought triggers more fear, which causes more sensations, which seem to confirm the danger. Within minutes, it spirals into panic.

Stress, poor sleep, caffeine, alcohol withdrawal and some medical conditions can make attacks more likely.`,
      },
      {
        heading: 'How panic disorder keeps itself going',
        body: `After a few attacks, many people start to watch their bodies closely for any sign of another one. This makes them notice ordinary sensations more, which can trigger panic.

People also start to avoid things that bring on similar sensations, such as exercise, coffee, hot rooms or exciting films, or places where attacks happened. They might carry water, sit near exits or always have someone with them. These are called safety behaviours.

The problem is that avoidance and safety behaviours prevent you from learning that the sensations are not dangerous and that panic passes on its own. You may believe, "I only did not faint because I sat down," which keeps the fear going. Over time, this can lead to agoraphobia, where you avoid more and more places.`,
      },
      {
        heading: 'In the moment',
        body: `Remind yourself what is happening. Say to yourself, "This is panic. It is my alarm system. It is not dangerous, and it will pass."

Let it come rather than fighting it. Trying hard to stop a panic attack often makes it stronger. Notice the sensations, name them, and let them rise and fall like a wave.

Slow your breathing gently. Breathe in through your nose for about four seconds and out slowly through your mouth for six to eight. Do not take big deep breaths, which can make dizziness worse.

Ground yourself. Feel your feet on the floor, name things you can see, or hold something cold.

Stay where you are if you can. Leaving can bring relief, but it also teaches your brain that you escaped danger. Staying, even for a little longer, teaches it that panic passes on its own.

The "Panic reset" exercise in the Toolkit can guide you through an attack step by step.`,
      },
      {
        heading: 'Things to try over time',
        body: `Keep a panic record. After each attack, note what happened, what sensations you had, what you feared would happen, and what actually happened. Over time, you will see patterns and collect evidence that your fears did not come true. The "Panic record" exercise helps with this.

Practise facing sensations on purpose. With guidance, therapists help people bring on sensations deliberately in a safe way: running on the spot to raise the heart rate, spinning in a chair to feel dizzy, or breathing through a straw to feel breathless. This teaches your brain that the sensations are uncomfortable but not dangerous. Start gently, and check with your doctor first if you have a heart or lung condition.

Return gradually to avoided places and activities. Build a ladder from easiest to hardest and work up it.

Cut down on safety behaviours, one at a time.

Look after the basics. Reduce caffeine and alcohol, get regular sleep and exercise. These lower the background level of arousal.`,
      },
      {
        heading: 'An example',
        body: `Lucy, 31, had her first panic attack in a meeting. Her heart raced, she could not breathe, and she was sure she was having a heart attack. At the hospital, tests were normal. Over the next few months, she had more attacks, sometimes out of nowhere. She stopped going to the gym, stopped drinking coffee, and always sat near the door.

Her GP referred her for CBT. She learned how the panic cycle works, and began keeping a record of attacks. Her therapist helped her bring on sensations on purpose, first by climbing stairs quickly, then by spinning on a chair. It was frightening at first, but each time she learned the feelings passed. Gradually, she went back to the gym, started drinking coffee again, and sat in the middle of meetings. After four months, the attacks had become rare, and she no longer feared them in the same way.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Cognitive behavioural therapy for panic disorder is highly effective, with many people becoming panic-free. It usually involves learning about panic, identifying catastrophic thoughts, facing feared sensations, and returning to avoided situations. It can be delivered in person, by video, or through guided self-help.

Certain antidepressants, usually SSRIs, are also recommended for panic disorder, especially when it is severe. Your doctor can talk through options. Benzodiazepines are generally not recommended, except very briefly in a crisis, because of the risk of dependence.`,
      },
      {
        heading: 'Supporting someone having a panic attack',
        body: `If someone is having a panic attack:
- Stay calm and stay with them.
- Speak slowly and reassuringly: "This is panic. It will pass. I am here."
- Encourage slow breathing alongside you.
- Do not tell them to "calm down" or that it is "all in their head".
- If it is their first attack, or you are unsure whether it is panic, get medical help.

Afterwards, let them rest. When they feel ready, encourage them to talk to their GP if attacks are frequent.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Panic often gets a little worse when you first stop avoiding things, before it gets better. This is a sign you are facing it, not a sign of failure. Keep practising, go at a pace you can manage, and get support if you feel stuck.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if:
- You have repeated panic attacks
- You worry a lot about having another attack
- You are avoiding places or activities because of panic

Some symptoms need checking by a doctor, especially chest pain, fainting, or breathlessness that is new or severe. If you have chest pain or pressure, cannot catch your breath, or feel faint, call emergency services. If you feel unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Clark, D. M. (1986). A cognitive approach to panic. Behaviour Research and Therapy, 24(4), 461 to 470.',
      'Craske, M. G. & Barlow, D. H. (2006). Mastery of Your Anxiety and Panic (4th ed.). Oxford University Press.',
      'National Institute for Health and Care Excellence (2011, updated 2020). Generalised anxiety disorder and panic disorder in adults: management (CG113).',
    ],
  },
  'social-anxiety': {
    subtopic: 'Social anxiety',
    summary: 'Social anxiety is a strong fear of being judged, embarrassed or found lacking by other people. It is more than shyness, it is common, and it responds well to the right kind of practice.',
    sections: [
      {
        heading: 'More than shyness',
        body: `Social anxiety is an intense, lasting fear of social situations where you might be watched, judged or embarrassed. It is one of the most common anxiety problems, affecting around one in ten people at some point.

Situations that often feel hard include:
- Meeting new people or making small talk
- Speaking up in meetings or class
- Eating, drinking or writing while others watch
- Phone calls, especially with strangers
- Parties, dates and group conversations
- Being the centre of attention, such as birthdays

Many people with social anxiety are warm, thoughtful and interested in others. The fear is not about not liking people; it is about fearing how they will see you.`,
      },
      {
        heading: 'Why it happens',
        body: `Social anxiety often starts in childhood or the teenage years. Temperament plays a part; some people are naturally more cautious in new situations. Experiences such as bullying, criticism, being teased, or moving schools often can also contribute.

At its core are beliefs like:
- "People will think I am boring, stupid or weird"
- "If I blush or stumble over my words, they will judge me"
- "I must never show I am anxious"

These beliefs lead people to see social situations as dangerous, which triggers anxiety.`,
      },
      {
        heading: 'What keeps it going',
        body: `Researchers have identified several processes that keep social anxiety going.

Turning attention inwards. When anxious, attention swings inwards to how you look, sound and feel: "My face is red", "My voice is shaking", "I sound stupid". This makes you feel more conspicuous, and leaves less attention for the conversation itself. You may even form an image of yourself from the outside, which is usually far worse than how others see you.

Safety behaviours. Rehearsing sentences, avoiding eye contact, holding a drink tightly to hide shaking, staying quiet, or leaving early feel protective. But they stop you learning that people are usually less critical than you fear, and they can make you seem distant or unfriendly, which can make conversations harder.

Before and after. Many people worry for days before an event, imagining it going badly. Afterwards, they replay conversations, focusing on anything that might have gone wrong. This is sometimes called the post-mortem, and it keeps the fear alive for next time.

Avoidance. Avoiding social situations brings relief, but it means fears are never tested, and life can become lonelier.`,
      },
      {
        heading: 'Things to try',
        body: `Shift your attention outwards. In conversations, practise focusing on the other person: what they are saying, what they look like, what you find interesting. When you notice your attention turning inward, gently bring it back.

Drop one safety behaviour at a time. Pick one situation and try it without your usual safety behaviour, such as making eye contact, or saying what you think instead of rehearsing. Notice what actually happens.

Run small experiments. Make a prediction, such as "If I ask a question in the meeting, people will think I am stupid." Then test it, and note what happened. Over time, these experiments build real evidence.

Face situations gradually. Build a ladder from easier situations, such as saying hello to a neighbour, up to harder ones, such as going to a party. The "Social confidence" exercise in the Toolkit helps you practise.

Cut short the post-mortem. After a social event, notice the urge to replay it. Write down what went well, as well as anything you would change, and then move on. The "After a social event" exercise can help.

Be as kind to yourself as you would be to a friend. Everyone has awkward moments. They matter much less to others than they do to us.`,
      },
      {
        heading: 'An example',
        body: `Ali, 23, dreads work meetings. Before each one, he rehearses what he might say, then usually says nothing. When he does speak, he focuses on whether his voice is shaking and rushes to finish. Afterwards, he spends the evening replaying what he said and is convinced his colleagues think he is incompetent. He has turned down invitations to after-work drinks for months.

In CBT, Ali practised conversations on video and was surprised to see that he looked much calmer than he felt. He set himself experiments: asking one question in each meeting, without rehearsing, and focusing on his manager's face rather than his own voice. He noted that no one reacted badly. He started limiting the post-mortem to ten minutes and writing down one thing that went well. Slowly, he began speaking up more and joined colleagues for a drink. He still feels nervous, but it no longer runs his life.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Cognitive therapy for social anxiety, often based on the Clark and Wells model, is the recommended first treatment and has strong evidence. It involves working on self-focused attention, dropping safety behaviours, behavioural experiments, video feedback and changing the post-mortem. It can be done individually, in groups or through guided self-help.

If therapy is not available or does not help enough, an antidepressant (usually an SSRI) may be offered. Your doctor can discuss this with you.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just shyness, so I should get over it." Social anxiety is more intense and limiting than shyness, and it responds to treatment.

"Everyone can see how anxious I am." People overestimate how visible their anxiety is. Others are usually focused on themselves.

"Alcohol helps me cope, so it is fine." Alcohol can reduce anxiety briefly, but it can increase anxiety the next day and stops you learning you can cope without it.

"Some people are just socially anxious, and that is that." Social anxiety can change a great deal with the right practice.`,
      },
      {
        heading: 'Supporting someone with social anxiety',
        body: `If someone you care about has social anxiety:
- Encourage them gently without pushing them into overwhelming situations.
- Invite them to smaller, quieter gatherings as well as bigger ones.
- Do not speak for them or answer for them, even when it seems kind.
- Avoid pointing out that they are blushing or quiet.
- Celebrate their efforts, not just outcomes.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP or a therapist if:
- Social anxiety is stopping you working, studying, making friends or dating
- You are avoiding many situations
- You are using alcohol or drugs to cope
- You feel low or isolated

Psychological therapy services often offer CBT for social anxiety. If you feel unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Clark, D. M. et al. (2006). Cognitive therapy versus exposure and applied relaxation in social phobia: a randomized controlled trial. Journal of Consulting and Clinical Psychology, 74(3), 568 to 578.',
      'Hirsch, C. R. & Clark, D. M. (2004). Information-processing bias in social phobia. Clinical Psychology Review, 24(7), 799 to 825.',
    ],
  },
  'health-anxiety': {
    subtopic: 'Health worries',
    summary: 'Health anxiety is persistent worry about being or becoming seriously ill. Checking and searching bring brief relief but keep the worry going. There are well-tested ways to step out of the cycle.',
    sections: [
      {
        heading: 'What it is',
        body: `Everyone worries about their health sometimes. Health anxiety is when worry about having or developing a serious illness becomes persistent and distressing, takes up a lot of time, and continues even after medical reassurance. It used to be called hypochondria, a term many people find stigmatising.

People with health anxiety are not making up their symptoms. The sensations are real; it is the meaning given to them that causes distress. Health anxiety affects around one in twenty people, and is common among people with genuine medical conditions too.`,
      },
      {
        heading: 'Why it happens',
        body: `Health anxiety can follow the illness or death of someone close, a personal health scare, or growing up in a family where illness was a big worry. Stress and life changes can make it worse. Some people have a general tendency to worry, which fixes on health.

At its heart is a tendency to interpret normal bodily sensations, such as a headache, a lump, a heartbeat or a twinge, as signs of serious illness: "This headache could be a brain tumour." That thought causes anxiety, which causes more sensations (anxiety itself causes many physical symptoms), which seem to confirm the fear.`,
      },
      {
        heading: 'What keeps it going',
        body: `Several habits make sense in the moment but keep health anxiety going.

Checking. Repeatedly checking your body, such as feeling for lumps, taking your pulse, or examining moles, makes you notice more sensations and can even cause soreness.

Searching. Looking up symptoms online often leads to the most frightening possibilities, and the relief from finding something reassuring rarely lasts.

Seeking reassurance. Asking doctors, family or friends whether you are okay brings brief relief, but doubt soon returns, often stronger. You may need more and more reassurance for it to work.

Avoidance. Some people avoid doctors, health programmes, or anything to do with illness, which can keep fear in place.

These behaviours bring short-term relief, which teaches the brain to keep doing them, while the long-term worry grows.`,
      },
      {
        heading: 'How it shows up',
        body: `You might notice:
- Constant worry about having a serious illness, such as cancer, heart disease or a neurological condition
- Frequently checking your body for signs
- Spending a long time searching symptoms online
- Asking for tests or reassurance, then doubting the results
- Feeling only briefly reassured by a normal test result
- Avoiding news, programmes or conversations about illness
- Finding it hard to concentrate on anything else`,
      },
      {
        heading: 'Things to try',
        body: `Notice the cycle. Next time you feel worried about a symptom, notice the thought, the anxiety, and the urge to check, search or seek reassurance.

Delay the urge. When you feel the urge to check or search, wait ten minutes. Then try twenty, then an hour. Often, the urge fades by itself.

Reduce checking and searching step by step. If you check your body many times a day, set a limit and reduce it gradually. If you search online, limit yourself to one trusted health website, or stop completely for a while.

Set a worry time. Write health worries down as they come, and save them for a set 15-minute period each day. Outside that time, gently bring your attention back to what you are doing.

Consider other explanations. Ask yourself: what else could explain this sensation? How often have my health fears turned out to be serious before? What would I say to a friend?

Stay connected to real care. Agree with one GP you trust how often you will be seen, and what symptoms should be checked promptly. This means you do not need to decide alone whether each sensation is serious.

The "Health worry check" exercise in the Toolkit helps you work through a worry step by step.`,
      },
      {
        heading: 'An example',
        body: `Helen, 38, started worrying about her health after her father died suddenly of a heart attack. She began taking her pulse dozens of times a day and searching for symptoms most evenings. She went to her GP repeatedly with chest pains and had several normal heart tests, but each time the relief lasted only a few days.

Her GP referred her for CBT. Helen kept a diary of her worries and checking, and was shocked at how much time it took. With her therapist, she gradually cut down checking and searching, and noticed that her anxiety rose at first, then fell. She learned that anxiety itself caused many of the chest sensations she feared. She agreed a plan with her GP for regular check-ups. A year later, she still has worrying moments, but they pass much more quickly.

This is a composite example.`,
      },
      {
        heading: 'What treatment involves',
        body: `Cognitive behavioural therapy for health anxiety is effective, both in person and online. It involves understanding the cycle, reducing checking, searching and reassurance seeking, testing out beliefs, and dealing with uncertainty. Some people also benefit from antidepressants, especially when health anxiety is severe or comes with depression.

A good relationship with a single GP who understands health anxiety can be very helpful.`,
      },
      {
        heading: 'Supporting someone with health anxiety',
        body: `If someone you care about has health anxiety:
- Be kind; their fear is real, even if the illness is not.
- Gently avoid giving repeated reassurance, which keeps the cycle going. You might say, "I can see you are worried. What would your plan say to do?"
- Encourage them to stick to an agreed plan with their GP.
- Do not dismiss new symptoms out of hand; encourage proper checks when appropriate.
- Encourage them to seek therapy if worry is taking over.`,
      },
      {
        heading: 'If it does not help straight away',
        body: `Reducing checking and reassurance often makes anxiety rise at first. That is expected. Keep going, and you are likely to see it fall over days and weeks. If it feels too hard alone, a therapist can help.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP if:
- Health worries take up a lot of your time or cause significant distress
- You find it hard to accept reassurance from tests
- You are avoiding medical care because of fear

Always get new, severe or persistent symptoms checked by a doctor. If you have chest pain, difficulty breathing or signs of a stroke, call emergency services. If you feel unsafe, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Warwick, H. M. C. & Salkovskis, P. M. (1990). Hypochondriasis. Behaviour Research and Therapy, 28(2), 105 to 117.',
      'Axelsson, E. & Hedman-Lagerlöf, E. (2019). Cognitive behavior therapy for health anxiety: systematic review and meta-analysis. Expert Review of Pharmacoeconomics and Outcomes Research, 19(6), 663 to 676.',
    ],
  },
};

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  agoraphobia: [
    {
      heading: 'Common myths',
      body: `"People with agoraphobia are just afraid of going outside." Agoraphobia is about fear of being trapped or unable to get help, and it can affect places indoors as well as out.

"It is a choice, and they could go out if they really wanted." Avoidance is driven by intense fear, not unwillingness. Telling someone to "just go" rarely helps.

"Once you are housebound, you cannot recover." Even people who have not left home for years can recover with the right support, starting with very small steps, sometimes with home visits or video sessions.

"Having someone with you means you have not really done it." Going with a trusted person is a valid first step. The aim is to reduce that support gradually over time.`,
    },
  ],
  'performance-anxiety': [
    {
      heading: 'Interviews and exams',
      body: `Job interviews and exams combine performance anxiety with high stakes, which can make them especially hard.

For interviews:
- Prepare answers to common questions, and practise them out loud with a friend
- Prepare two or three stories that show your skills, and adapt them to different questions
- Remember the interview is also a chance for you to find out whether the job suits you
- It is fine to pause, take a sip of water, or ask for a question to be repeated

For exams:
- Practise under timed, exam-like conditions
- Plan your sleep, food and travel for the day
- At the start, take a few slow breaths and read the instructions carefully
- If your mind goes blank, move to another question and come back

Many schools, colleges and employers offer adjustments for people with anxiety or other needs, such as extra time or a quieter room. It is worth asking.`,
    },
    {
      heading: 'Supporting someone with performance anxiety',
      body: `If someone you care about gets very anxious before performing or being assessed:
- Offer to be a practice audience, and give specific, kind feedback
- Avoid saying "just relax" or "there is nothing to worry about"
- Help them focus on preparation and what they can control
- Afterwards, ask what went well before asking what did not

Reassure them that your opinion of them does not depend on how it goes.`,
    },
  ],
  'social-anxiety': [
    {
      heading: 'At work, at college and online',
      body: `Social anxiety often shows up strongly at work and in education: speaking in meetings, presenting, phoning clients, asking questions in class, or joining in with lunch or social events. It can hold people back from promotions, group work or careers they would enjoy.

Some things that help:
- Prepare one point to make early in a meeting, rather than waiting for the perfect moment
- Ask a colleague you trust for honest feedback after a meeting
- Use video calls to practise, then gradually move to in-person
- Ask about reasonable adjustments, such as written questions before a presentation

Online, social anxiety can look like spending ages writing and rewriting messages, avoiding posting, or checking for replies. Messaging can feel safer, and it is useful, but relying on it entirely can make face-to-face situations feel harder. Try mixing online contact with small in-person steps.`,
    },
  ],
  'health-anxiety': [
    {
      heading: 'Common myths',
      body: `"Health anxiety means you are imagining symptoms." The sensations are real. Health anxiety is about the fear and meaning attached to them.

"One more test will settle it." For people with health anxiety, reassurance from tests usually fades quickly, and more tests can increase worry over time.

"If I stop checking, I might miss something serious." An agreed plan with your doctor about which symptoms to report means important changes will still be picked up, without constant checking.

"People with health anxiety cannot also be ill." People with health anxiety can develop real illnesses too, which is why a plan with a trusted GP matters. Health anxiety is also common among people with long-term conditions.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_4) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
for (const [id, rewrite] of Object.entries(ANXIETY_REWRITES)) {
  const extra = MORE[id];
  if (!extra) continue;
  const at = rewrite.sections.findIndex((s) => s.heading === 'When to look for more support');
  rewrite.sections.splice(at < 0 ? rewrite.sections.length : at, 0, ...extra);
}
