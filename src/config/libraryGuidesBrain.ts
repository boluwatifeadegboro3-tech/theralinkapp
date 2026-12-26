import type { LibraryGuide } from './libraryGuides';

/**
 * Tics, numbers and writing, memory, impulsivity and neurological conditions.
 * Several of these can be the first sign of something that needs a doctor, so
 * each read says which changes are urgent. Research sections state only what
 * the listed sources report.
 */
export const BRAIN_GUIDES: LibraryGuide[] = [
  {
    id: 'tourettes-and-tics',
    category: 'neurodivergence',
    subtopic: "Tics and Tourette's",
    title: "Tourette's and tics",
    summary: 'Tics are sudden movements or sounds that are very hard to hold back. They are not bad behaviour, and most people with Tourette\'s never swear without meaning to. Understanding and the right support can make life much easier.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Tics are quick, repeated movements or sounds. Blinking, shrugging, sniffing and throat clearing are common. Some are more complex, such as touching an object, repeating a word or making a series of movements.

Tourette's is a condition in which a person has had several movement tics and at least one sound tic for more than a year, starting before the age of 18. The movements and sounds do not have to happen at the same time. If someone has had only movements, or only sounds, for that long, it may be called a persistent tic disorder. Tics that last for less than a year are common in children and often fade.`,
      },
      {
        heading: 'What it feels like',
        body: `Many people notice a feeling before a tic: pressure, an itch, tightness, or a sense that something is not "just right". The tic brings short relief, and then the feeling builds again. It is a little like needing to sneeze or blink.

People can sometimes hold tics back for a while. This does not mean they are choosing to tic. Holding them back takes a great deal of effort, and can leave someone tired, sore or unable to follow what is being said.

Tics change. They may come and go over weeks, move to another part of the body, get stronger with stress, excitement or tiredness, and become quieter when someone is deeply absorbed.`,
      },
      {
        heading: 'How it affects daily life',
        body: `For some people the tics are the smallest part. The harder parts can be:
- Pain or injury from repeated movements
- Being stared at, copied, filmed or told to stop
- Avoiding quiet places such as cinemas, exams or places of worship
- Using so much energy to hide tics at work or school that there is little left at home
- Worry about dating, interviews or travelling
- Other experiences that often come with tics, such as ADHD, OCD, anxiety or low mood

It is worth asking for help with these too. For some people, treating ADHD or anxiety changes daily life more than treating the tics.`,
      },
      {
        heading: 'What the research says',
        body: `Behaviour therapy for tics has good evidence. In a trial of 126 children and teenagers, those who had ten weeks of a behaviour therapy for tics improved more than those who had support and information. Most of those who responded and were seen again six months later were still doing better. It did not help everyone.

The therapy teaches a person to notice the feeling before a tic and to use a movement that makes that tic hard to do, until the urge passes. It also looks at which situations make tics worse. It is not the same as being told to stop.

Guidelines from the American Academy of Neurology say that treatment should be chosen together with the person. The choices include watching and waiting, behaviour therapy and medication. Tics that are not causing trouble do not have to be treated.`,
      },
      {
        heading: 'Things to try',
        body: `Prepare one sentence. "I have Tourette's. I may make some noises or movements. You do not need to do anything." Saying it early often costs less energy than hiding.

Notice patterns without judging. For one week, note when tics were stronger, and what was happening just before: tiredness, hunger, noise, an argument, a deadline. Look for one thing you can change.

Plan somewhere to let go. A break in a private place, a walk or a few minutes in the car can help after a time of holding back.

Protect sore places. If a tic hurts, tell a doctor or physiotherapist. Heat, rest, padding or a change of position may help while you wait.

Ask for simple adjustments. A separate exam room, permission to step out, a seat near the door, or colleagues who know not to comment.

Find other people with tics. Tourette's organisations run groups and events where nobody turns to look.`,
      },
      {
        heading: 'An example',
        body: `Maya, 27, spent every meeting pressing her nails into her hand to hold back a head jerk and a small sound. By four o'clock she had a headache and could not remember what had been agreed.

She told her manager, and then her team, in two sentences. She now takes a five minute break after long meetings, and keeps her camera off when she wants to. She also began behaviour therapy for the head jerk, because it hurt her neck. She left the sound alone, because it does not bother her.

She still tics. She gets home with something left for her evening.

This is a composite example.`,
      },
      {
        heading: 'If your child has tics',
        body: `Try not to point tics out or ask your child to stop. Attention and pressure can make them stronger. Carry on the conversation as you normally would.

Tell your child that the tics are not their fault. Ask what they would like other people to know, and let them choose who is told. Share information with their teacher so that a tic is never punished. Children are often teased, so ask about friends and break times as well as lessons.

For many young people tics are at their strongest shortly before or during the early teenage years, and ease as they become adults. This is not true for everyone.`,
      },
      {
        heading: 'Common myths',
        body: `"Everyone with Tourette's swears." Only a minority do. When it happens, the person does not mean the words.

"They can stop if they try." Some can delay tics for a time, at a cost.

"Talking about tics as a joke is harmless." Many people with Tourette's have heard the joke for years.

"It affects intelligence." It does not. Holding tics back, or living with ADHD as well, can make concentrating harder.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to a doctor if tics cause pain, injury or distress, or affect learning, work, sleep or friendships. You can ask to be referred to someone who knows about tics, and whether behaviour therapy is available.

See a doctor soon if tics begin suddenly in a teenager or adult, become severe over a few days, or appear with a change in behaviour. Get urgent medical help if someone loses awareness, becomes weak, has a fever with confusion, or has movements that do not stop.

Bullying, shame and exhaustion are good reasons to talk to someone too. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Explain how your mind works', to: '/tools?tool=neuro-explain' },
    talkPrompt: 'I have tics, and I am tired of hiding them or explaining them.',
    faq: [
      { q: 'Can you have tics without having Tourette\'s?', a: 'Yes. Many children have tics that last less than a year. Others have only movement tics or only sound tics for longer. A doctor can help you find out which it is.' },
      { q: 'Does stress cause tics?', a: 'Stress does not usually cause Tourette\'s, but stress, excitement and tiredness can make tics stronger for a while.' },
      { q: 'Is there a treatment for tics?', a: 'Yes. A behaviour therapy for tics has good evidence, and some people use medication. Tics that do not cause trouble may not need treatment.' },
    ],
    references: [
      'Piacentini, J. et al. (2010). Behavior therapy for children with Tourette disorder: a randomized controlled trial. JAMA, 303(19), 1929 to 1937.',
      'Pringsheim, T. et al. (2019). Practice guideline recommendations summary: treatment of tics in people with Tourette syndrome and chronic tic disorders. Neurology, 92(19), 896 to 906.',
    ],
  },
  {
    id: 'dyscalculia-dysgraphia',
    category: 'neurodivergence',
    subtopic: 'Learning differences',
    title: 'Dyscalculia and dysgraphia: when numbers or writing are hard',
    summary: 'Some capable people cannot hold on to numbers, or find that writing drains them before their ideas reach the page. These are learning differences, not laziness, and there are practical ways around them.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What they are',
        body: `Dyscalculia is a lasting difficulty with understanding numbers and working with them. It goes deeper than disliking maths. Someone may not get a natural sense of how big a number is, or whether an answer is about right.

Dysgraphia is a lasting difficulty with writing. It may affect forming letters, spelling, or organising thoughts into sentences. A person may explain something brilliantly out loud and then hand in three lines.

Both begin in childhood, although many people only find the words for them as adults. Professionals may use the term "specific learning disorder", with difficulty in maths or in written expression. The names used differ from country to country.`,
      },
      {
        heading: 'How they can show up',
        body: `With numbers, you might:
- Count on your fingers for small sums, or lose your place as you count
- Mix up numbers in dates, prices, PINs or phone numbers
- Find it hard to judge time, distance, change or cooking amounts
- Learn a method one day and find it gone the next
- Feel your mind go blank when a bill is split

With writing, you might:
- Get pain or tiredness in your hand after a short time
- Write letters of different sizes, or be unable to read your own notes
- Miss words out, although you know what you meant
- Lose your idea while thinking about spelling
- Avoid forms, cards, whiteboards and shared notes`,
      },
      {
        heading: 'The feelings that come with it',
        body: `Being told to "try harder" for years leaves a mark. Many adults still feel a rush of heat when someone hands them a pen or asks for a quick sum. They have learned to joke, avoid, or let a partner deal with it.

The fear can then become a second problem. Anxiety takes up the same mental space you need for the task, so you do worse, which seems to prove the fear right. If you relate to this, your shame is understandable, and it is not evidence about your intelligence.`,
      },
      {
        heading: 'What the research says',
        body: `Dyscalculia is thought to affect between 3 and 7 people in every 100, including adults. The review that reports this figure also says that better tests and learning programmes for older teenagers and adults are still needed. If you have struggled to find help as an adult, that is a gap in services, not a failing in you.

A review of dysgraphia describes it as poorly understood and often not diagnosed. It also often appears beside other learning differences and conditions such as ADHD. This is why an assessment should look at the whole person, and not one worksheet.`,
      },
      {
        heading: 'Things to try with numbers',
        body: `Make amounts visible. Draw a bar, use coins, or picture a full and half-full jar. Seeing a size helps more than repeating a rule.

Let tools do the holding. Use a calculator, card payments, timers, a map that shows arrival time, and automatic transfers for bills. Tools are not cheating.

Say numbers in small groups and check them once. "Zero seven, four five, two one." Read them back, or ask for them in writing.

Estimate first. Ask "Is it nearer to ten or a hundred?" before you calculate, so a slip on the keys is easier to spot.

Turn time into events. "I leave when the programme ends" may be easier than "I have thirty-five minutes".`,
      },
      {
        heading: 'Things to try with writing',
        body: `Separate thinking from writing. Record yourself, or use dictation, and tidy the words afterwards.

Draft badly on purpose. Get the ideas down in any order, then organise, then correct the spelling. Doing all three at once is what overloads people.

Use a frame. Three headings such as "What happened", "What I need" and "By when" will carry most emails.

Change how you write. A keyboard, a thicker pen, lined paper or a slanted surface can reduce pain.

Ask for notes. You can request slides before a meeting, or use a shared recording when everyone agrees.`,
      },
      {
        heading: 'An example',
        body: `Tom, 39, turned down a promotion because it included a budget. He had been called lazy at school, and nobody at work knew that he checked every total five times.

After reading about dyscalculia he had an assessment. He told his manager, "I am good at planning, and I need help with figures." They agreed that a colleague would check the totals, and that he would have the numbers the day before a meeting. He uses coloured bars to compare the spending.

He took the promotion the next time. He still dislikes splitting a bill, so he says so and hands over the phone.

This is a composite example.`,
      },
      {
        heading: 'Asking for an assessment or adjustments',
        body: `An assessment is usually done by an educational psychologist or a specialist teacher. Schools, universities and some workplaces can arrange one. Ask what it costs, what you will receive and whether the report will be accepted where you need to use it.

In many countries you can ask for reasonable changes at work or in education because of a learning difference. Useful ones include extra time, a calculator, a keyboard, a reader or scribe, instructions in writing, and someone to check figures. You can often ask for help before you have a formal diagnosis.

If you are supporting a child, tell them what is strong as well as what is hard. Praise the method, not only the right answer. Avoid timed tests and public marking where you can.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just being bad at maths." Everyone finds some maths hard. Dyscalculia affects the basic sense of number and lasts, even with good teaching.

"Neat handwriting comes with practice." More copying without the right support can add pain and shame.

"Clever people do not have this." Learning differences are found at every level of ability.

"Children grow out of it." Many people find good ways to manage, but the difference usually remains.`,
      },
      {
        heading: 'When to look for more support',
        body: `Ask about an assessment if numbers or writing regularly affect your work, study, money or confidence. Therapy can help with the shame and anxiety that have built up around it.

If you have always managed and then suddenly find it hard to write, speak, read or use numbers, this is different. Get urgent medical help, especially if you also have weakness, a drooping face or confusion, because it can be a sign of a stroke.

If money problems feel unmanageable, a free debt advice service can help without judging you. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Adjustments I need', to: '/tools?tool=adjustments-plan' },
    talkPrompt: 'I have always struggled with numbers or writing and I feel ashamed about it.',
    faq: [
      { q: 'Can adults be diagnosed with dyscalculia?', a: 'Yes. An educational psychologist or specialist teacher can assess adults, although services vary and some tests were made for children. Ask about their experience with adults.' },
      { q: 'Is dysgraphia the same as dyslexia?', a: 'No. Dyslexia mainly affects reading and spelling, while dysgraphia affects writing. Some people have both.' },
      { q: 'Is using a calculator or dictation cheating?', a: 'No. They take away the part that blocks you so that you can show what you know, in the same way that glasses help someone to see.' },
    ],
    references: [
      'Haberstroh, S. & Schulte-Körne, G. (2019). The diagnosis and treatment of dyscalculia. Deutsches Ärzteblatt International, 116(7), 107 to 114.',
      'Chung, P. J., Patel, D. R. & Nizami, I. (2020). Disorder of written expression and dysgraphia: definition, diagnosis, and management. Translational Pediatrics, 9(Suppl 1), S46 to S54.',
    ],
  },
  {
    id: 'memory-worries',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Worried about your memory',
    summary: 'Forgetting names, words or why you came into a room is common, and is often linked to stress, sleep or low mood. This read helps you see what might be affecting yours, and when to see a doctor.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'How memory works',
        body: `Memory is not one thing. To remember something you have to notice it, store it and then find it again. Trouble at any of these points can feel like "a bad memory".

A great many everyday lapses happen at the first step. If you put down your keys while worrying about a phone call, your brain may never have recorded where they went. That is attention, not a lost memory.`,
      },
      {
        heading: 'Everyday forgetting',
        body: `These are common, especially when you are busy or tired:
- Forgetting why you entered a room
- Losing a word and finding it later
- Mixing up names
- Missing an appointment now and then
- Putting your glasses somewhere strange

Finding words and doing several things at once often get a little slower as we grow older. A useful sign is that the memory comes back later, or when someone gives you a clue.`,
      },
      {
        heading: 'What can affect memory',
        body: `Many causes can be treated or improved:
- Poor sleep, including sleep apnoea, which causes pauses in breathing at night
- Stress, anxiety, grief, trauma and low mood
- ADHD, which affects attention
- Pregnancy, new parenthood and menopause
- Alcohol, cannabis and other drugs
- Some medicines, including some for sleep, allergies, pain or bladder problems
- Low vitamin B12, thyroid problems, infection or anaemia
- Hearing or sight loss, because you cannot remember what you did not catch
- Head injury, epilepsy, long illness and some treatments for cancer

It can also be a sign of a condition such as dementia, which is why changes that last are worth checking.`,
      },
      {
        heading: 'What the research says',
        body: `Depression affects thinking as well as mood. A review of 252 studies found that differences in attention and memory can remain after a depressive episode has lifted, and may be greater after several episodes. If your mind still feels slow, it does not mean that you are not trying to recover.

Some people have real and distressing memory problems that come from how attention and memory are working, rather than from damage to the brain. Specialists call this functional cognitive disorder. One sign is that it is uneven: you may forget in one situation and remember well in another. It is likely to be common and is often missed.

For dementia, a major international report in 2024 listed 14 risks that can be reduced, among them untreated hearing loss, high blood pressure, smoking, inactivity, depression and being isolated. It estimated that up to 45 in 100 cases might be prevented or delayed if all 14 were removed. This is about whole populations. It cannot tell you what will happen to one person, and dementia is nobody's fault.`,
      },
      {
        heading: 'Things to try',
        body: `Say it as you do it. "I am putting the keys on the blue shelf." Speaking brings your attention to the moment when a memory is made.

Give things one home. Keys, glasses, medicines and phone always go back to the same place.

Write it down once, in one place. A single notebook or calendar works better than notes in six places. Look at it at the same two times each day.

Link new things to old ones. To remember a neighbour called Rose, picture a rose on their door.

Test yourself kindly. Trying to remember, and then checking, strengthens memory more than reading something again.

Do one thing at a time when it matters. Turn off the television before you count out tablets or pay a bill.

Look after the basics. Sleep, movement, company, hearing aids or glasses if you need them, and less alcohol.

Stop the constant checking. If you test your memory all day, every ordinary slip begins to look like proof. Choose one time to note your worries, and take the notes to a doctor.`,
      },
      {
        heading: 'An example',
        body: `Helen, 56, forgot a colleague's name in front of a client and was certain that she had dementia, like her mother. She began testing herself at night with lists of words, slept less, and forgot more.

She kept notes for two weeks and saw her doctor. Helen was waking five times a night with hot sweats and had been low for months. Blood tests and a memory check found no sign of dementia. They made a plan for her menopause symptoms and her sleep, and agreed to look again in six months.

The lapses did not vanish, but they became fewer. The hardest part to ease was the fear, and she talked about that, and about her mother, with a therapist.

This is a composite example.`,
      },
      {
        heading: 'Preparing to see a doctor',
        body: `Take a short list with you:
- What you have noticed, with two or three real examples
- When it began, and whether it is getting worse
- What it affects, such as work, cooking, money or driving
- Your sleep, mood, stress and alcohol
- All your medicines, including those you buy yourself
- Any family history of memory problems

Take someone who knows you well if you can. They may have noticed different things. Ask what will be checked, and when you should come back.`,
      },
      {
        heading: 'If you are worried about someone else',
        body: `Choose a calm time and speak about what you have seen: "You have missed two hospital appointments, and I am worried. Can we see the doctor together?" Avoid testing or correcting them in front of others.

They may be frightened, or they may not see a change. You can write to their doctor with your concerns. Privacy rules may stop the doctor from telling you things, but not from reading what you write.

Look at safety first, including cooking, driving, medicines and people asking them for money.`,
      },
      {
        heading: 'Common myths',
        body: `"Forgetting names means dementia." It is one of the most common ordinary lapses.

"Dementia is a normal part of ageing." It becomes more common with age, but it is caused by disease.

"Nothing can be done." Some causes can be treated. For those that cannot, support and early planning still make a difference.

"If my tests are clear, I am making it up." Memory problems linked to stress, sleep, mood or attention are real, and can be helped.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor if memory changes last for more than a few weeks, are getting worse, worry someone close to you, or affect daily tasks. Go sooner if you get lost in places you know, ask the same question again and again, have trouble with familiar tasks, or your personality changes.

Get urgent medical help for sudden confusion, sudden trouble with speaking, a drooping face, weakness, a severe headache, or memory loss after a blow to the head.

If you are frightened about what you might find out, you can say that to the doctor. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Worried about your memory', to: '/tools?tool=later-memory-worry' },
    talkPrompt: 'I keep forgetting things and I am frightened about what it means.',
    faq: [
      { q: 'Can stress and anxiety cause memory loss?', a: 'They can make it harder to pay attention, so memories are not stored well, and harder to find words under pressure. This often improves as stress eases. See a doctor if it lasts or gets worse.' },
      { q: 'How do I know if it is normal forgetting or dementia?', a: 'You cannot tell for certain by yourself. Ordinary lapses often come back to you later. Getting lost in familiar places, repeating questions or struggling with everyday tasks should be checked by a doctor.' },
      { q: 'Does depression affect memory?', a: 'Yes. Attention and memory are often affected during depression, and for some people this continues after their mood improves. Tell your doctor, because it is part of the condition.' },
    ],
    references: [
      'Semkovska, M. et al. (2019). Cognitive function following a major depressive episode: a systematic review and meta-analysis. The Lancet Psychiatry, 6(10), 851 to 861.',
      'Ball, H. A. et al. (2020). Functional cognitive disorder: dementia\'s blind spot. Brain, 143(10), 2895 to 2903.',
      'Livingston, G. et al. (2024). Dementia prevention, intervention, and care: 2024 report of the Lancet standing Commission. The Lancet. https://doi.org/10.1016/S0140-6736(24)01296-0',
    ],
  },
  {
    id: 'impulsivity',
    category: 'emotions',
    subtopic: 'Intense emotions',
    alsoIn: [{ category: 'neurodivergence', subtopic: 'Everyday life' }],
    title: 'Impulsivity: acting before you have decided',
    summary: 'A message sent, money spent, a job left in one afternoon. Acting on impulse can feel like relief for a minute and regret for a week. You can learn to make the gap before the action a little wider.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What it is',
        body: `Impulsivity is a tendency to act quickly, without much thought about what may follow. Everybody does this sometimes. It becomes a problem when it keeps happening and costs you things that matter.

It is not the same as being spontaneous. A spontaneous choice still feels like yours the next day. It is also not simply a lack of willpower. How quickly we act depends on our brain, mood, sleep, stress, what we have taken, and what we learned growing up.`,
      },
      {
        heading: 'How it can show up',
        body: `- Interrupting, or saying things you regret
- Sending messages in anger, or many messages in a row
- Spending, betting or signing up without checking
- Eating, drinking or using drugs quickly and past the point you intended
- Driving too fast, or taking other physical risks
- Sex that you did not really want, or that was not safe for you
- Leaving jobs, homes or relationships in a moment of feeling
- Promising things you cannot do
- Hurting yourself when a feeling becomes too much`,
      },
      {
        heading: 'Why it happens',
        body: `There are different roads to the same action, and it helps to know which is yours.

To escape. A feeling is unbearable, and the action ends it for a moment.

To feel something. You are flat, bored or numb, and the action brings you to life.

Because the brakes are slow. The action happens before the thought arrives. This is common with ADHD.

Because "now" is much louder than "later". The reward is close, and the cost seems far away.

Impulsivity can be part of ADHD, bipolar disorder, borderline personality disorder, addiction or a head injury. It may also be stronger after trauma, with alcohol, or when you have hardly slept.`,
      },
      {
        heading: 'What the research says',
        body: `A well known review of impulsivity describes three parts: reacting quickly before thinking something through, not being put off by the likely harm, and giving little weight to the longer term. It also describes it as a pattern over time, and not one single act.

Research also gives good reason to plan ahead instead of relying on strength in the moment. Across 94 tests, people who made an "if this happens, then I will do that" plan were clearly more likely to reach their goals. Most of those studies were about everyday goals, not about severe impulsivity, so see it as one useful tool and not a cure.`,
      },
      {
        heading: 'Things to try',
        body: `Write one if-then plan. Be exact. "If I want to reply in anger, then I will write it in my notes and read it after dinner." Choose your most costly habit, and only one.

Put something in the way. Remove saved cards, leave the bank card at home, delete the app at night, or ask a friend to hold the car keys. A small obstacle gives your thinking time to arrive.

Name the wave. Say "This is an urge, and it is a seven." Urges rise and fall. Look at it again in ten minutes.

Move your body before you move your thumb. Walk to another room, carry something heavy, or wash your face with cool water.

Ask tomorrow's question. "What will I wish I had done when I wake up?"

Make a waiting rule for large things. For example, 24 hours before spending over a certain amount, and a week and one conversation before leaving a job, unless you are unsafe.

Repair quickly. "I spoke before I thought. I am sorry I called you that." Then say what you will do next time. Shame often leads to the next impulse, and repair does not.`,
      },
      {
        heading: 'An example',
        body: `Kofi, 31, had sent his resignation twice in two years, both times within ten minutes of criticism. Each time the relief lasted until he opened his bank account.

He looked back over the last hour before each one. Both times he had slept badly, eaten nothing and felt small. His plan became: "If I am criticised, then I will say, 'Let me think about that and come back to you', and go outside." He also asked his sister to read any large message before he sent it.

He has broken the plan several times. He has not resigned. An assessment later found that he has ADHD, which explained a lot, and treatment is helping.

This is a composite example.`,
      },
      {
        heading: 'If someone you love is impulsive',
        body: `Talk when it is calm, about one action and its effect: "When the rent money was spent, I was frightened." Ask what they think would help, and agree on it in writing.

You can support a plan without becoming the police. Decide what you will do to protect yourself, such as keeping separate accounts. Saying sorry matters, but look for change over time as well.

Impulsivity can explain why someone hurt you. It does not make it acceptable to be hit, threatened or frightened. If that is happening, speak to a domestic abuse service.`,
      },
      {
        heading: 'Common myths',
        body: `"I am just made this way." Some of it may be how your brain works. The gap can still get wider with practice, treatment and planning.

"Impulsive people do not care." Many care deeply, and are flooded with regret afterwards.

"I should be able to control it by now." Changing what is around you is often more effective than trying harder.

"Being impulsive is always bad." The same quickness can bring courage, humour and generosity. The aim is choice, not dullness.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to a doctor or therapist if acting on impulse keeps harming your money, health, work or relationships. Ask about ADHD if it has been there since childhood. Therapies that teach skills for strong emotions, such as dialectical behaviour therapy, can help some people.

See a doctor soon if the change is new, or if you also have much more energy, need very little sleep, talk faster than usual, or feel that you can do anything. This may be mania. Also tell a doctor if new impulses to gamble, spend or have sex began after starting a medicine, including some medicines for Parkinson's or restless legs. Do not stop a medicine suddenly without advice.

If you have an urge to hurt yourself or someone else, move away from anything you could use, stay near another person, and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Get through the next ten minutes', to: '/tools?tool=urge-ten-minutes' },
    talkPrompt: 'I keep acting before I think, and then I regret it.',
    faq: [
      { q: 'How do I stop being so impulsive?', a: 'Choose one costly habit. Write an exact plan, such as "If I want to reply in anger, then I will write it in my notes and read it after dinner", and put an obstacle in the way. Get support if it keeps harming you.' },
      { q: 'Is impulsivity a sign of ADHD?', a: 'It can be, especially when it has been there since childhood with restlessness or trouble paying attention. It can also have other causes, so an assessment is the way to find out.' },
      { q: 'What is the difference between impulsive and spontaneous?', a: 'A spontaneous choice usually still feels right the next day. An impulsive one often happens before you have decided, and is followed by regret or harm.' },
    ],
    references: [
      'Moeller, F. G., Barratt, E. S., Dougherty, D. M., Schmitz, J. M. & Swann, A. C. (2001). Psychiatric aspects of impulsivity. American Journal of Psychiatry, 158(11), 1783 to 1793.',
      'Gollwitzer, P. M. & Sheeran, P. (2006). Implementation intentions and goal achievement: a meta-analysis of effects and processes. Advances in Experimental Social Psychology, 38, 69 to 119.',
    ],
  },
  {
    id: 'neurological-conditions',
    category: 'life-transitions',
    subtopic: 'Health and the body',
    title: 'Living with a neurological condition',
    summary: 'Epilepsy, multiple sclerosis, Parkinson\'s, stroke, migraine and functional neurological disorder affect how you move, think and feel. Your mood is part of your health here, and deserves care too.',
    minutes: 8,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'What this covers',
        body: `Neurological conditions affect the brain, spinal cord or nerves. Some start suddenly, such as a stroke or brain injury. Some come in episodes, such as epilepsy, migraine or some forms of multiple sclerosis. Others change slowly, such as Parkinson's.

This read is about the emotional side of living with one. It cannot replace advice from your own medical team, who know your condition and your treatment.`,
      },
      {
        heading: 'Why mood and thinking can change',
        body: `Feelings after a diagnosis are often described as a reaction. That is only half the story. Changes can come from several places at once:
- The condition itself may affect parts of the brain involved in mood, energy or control of emotion
- Some medicines can affect mood, sleep or impulses
- Pain, poor sleep and fatigue wear people down
- Loss of work, driving, independence or plans brings real grief
- Not knowing when the next episode will come keeps the body on guard

This means that low mood is not a failure to be positive, and that a change in mood is something to report, just as you would a change in walking.`,
      },
      {
        heading: 'How it can feel',
        body: `- Fear of being out alone, or of the next seizure, fall or relapse
- Anger at your body, or at people who say you look well
- Embarrassment about shaking, slurred speech, memory slips or needing the toilet quickly
- Crying or laughing that does not match what you feel. This can happen after a stroke or with other conditions, and can be treated
- Tiredness that sleep does not mend
- Worry about being a burden
- A gap between how you see yourself and how others now treat you`,
      },
      {
        heading: 'What the research says',
        body: `Low mood is common enough that it should be asked about routinely. Pooled studies suggest that nearly one in four people with epilepsy had depression at the time or within the past year. After a stroke, about three in ten people have depression at some point in the years that follow. Both can be treated.

Functional neurological disorder, or FND, causes real symptoms such as weakness, shaking, or seizures that are not caused by epilepsy. They come from a problem with how the brain sends and receives signals, and not from damage that shows on a scan. It is diagnosed from positive signs that a specialist looks for in an examination. A person does not need to have had stress or trauma to have it. Specialised physiotherapy and psychological treatment can help, although more trials are needed.`,
      },
      {
        heading: 'Things to try',
        body: `Plan by energy, not by the clock. Give each day one thing that matters, one that must be done and one rest that is not earned. Stop before you are empty.

Write a one-page guide to you. What your condition does, what helps in an episode, when to call an ambulance and who to ring. Give it to the people you see most.

Go back in small steps. If fear has kept you at home, ask your medical team what is safe. Then begin with a short trip with someone who knows what to do.

Track two or three things only. For example sleep, symptoms and mood. Look for patterns with your nurse or doctor, and leave the rest of the day unmeasured.

Keep one part of life that is not about illness. A game, a song, a friend who talks about football.

Prepare a line for strangers. "I have a condition that affects my balance. I am all right, thank you."

Let grief and hope sit together. You can miss what you could do, and still find things that are worth doing now.`,
      },
      {
        heading: 'An example',
        body: `Priya, 42, had her first seizures after a head injury. Medicine reduced them, but she had stopped going out. She was snapping at her children, crying at night and telling the clinic that she was fine.

When a nurse asked about her mood, she said, "I thought that was just me." The team looked at her medicine, treated her depression, and helped her make a plan for seizures. Her neighbour learned what to do. Priya walked to the end of the road, then to the shop, and later to her choir.

She does not know when the next seizure will come. She knows what will happen if it does, and that has given her back some of her week.

This is a composite example.`,
      },
      {
        heading: 'Relationships and work',
        body: `Tell people what kind of help is useful. "Please wait while I find the word" is easier to follow than "Do not treat me differently." If a partner now cares for you, try to keep some time when you are simply two people together. They may need support of their own.

You do not have to tell an employer everything. In many countries you can ask for reasonable changes, such as rest breaks, different hours, less screen glare or working from home. Check the rules on driving with your doctor or licensing authority. This can be a painful loss, and it is there to protect you and other people.

Sex and intimacy can change too, because of symptoms, medicines, tiredness or confidence. Medical teams hear this often, and you are allowed to ask.`,
      },
      {
        heading: 'Common myths',
        body: `"Of course you are depressed, anyone would be." Sadness is understandable, but depression can be treated and should not simply be accepted.

"If the scan is clear, nothing is wrong." Many real conditions, including migraine and FND, do not show on a routine scan.

"Staying positive will stop it getting worse." Attitude can help you live well. It does not control a disease, and a relapse is not your fault.

"Asking for a stick, a chair or help is giving in." The right aid often gives people more of their life back.`,
      },
      {
        heading: 'When to look for more support',
        body: `Tell your medical team about low mood, anxiety, new anger, strong impulses, seeing or hearing things, or changes in memory, especially after a new medicine or dose. Do not stop medicine suddenly, because for some conditions this is dangerous. Ask whether your clinic has a psychologist.

Call emergency services for a drooping face, sudden weakness or trouble speaking, the worst headache of your life, sudden confusion, or trouble breathing. For a seizure, call if it lasts more than five minutes, if another follows straight away, if the person is injured or does not wake, if it happens in water or in pregnancy, or if it is their first.

Some medicines for epilepsy and other conditions can be linked with thoughts of suicide in a small number of people. If you have such thoughts, please tell your doctor today, and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open More than your illness', to: '/tools?tool=health-identity-illness' },
    talkPrompt: 'I live with a neurological condition, and it is affecting how I feel and who I am.',
    faq: [
      { q: 'Is depression common with neurological conditions?', a: 'Yes. Studies suggest that nearly one in four people with epilepsy, and about three in ten after a stroke, have depression. It can be treated, so tell your medical team.' },
      { q: 'What is functional neurological disorder?', a: 'It is a condition with real symptoms, such as weakness, shaking or seizures, caused by a problem with how the brain sends and receives signals, and not by damage seen on a scan. Specialist treatment can help.' },
      { q: 'How do I support someone with a neurological condition?', a: 'Ask what kind of help is useful, learn what to do in an episode, and keep talking about ordinary things. Notice changes in their mood, and look after your own health too.' },
    ],
    references: [
      'Fiest, K. M. et al. (2013). Depression in epilepsy: a systematic review and meta-analysis. Neurology, 80(6), 590 to 599.',
      'Hackett, M. L. & Pickles, K. (2014). Part I: frequency of depression after stroke: an updated systematic review and meta-analysis of observational studies. International Journal of Stroke, 9(8), 1017 to 1025.',
      'Espay, A. J. et al. (2018). Current concepts in diagnosis and treatment of functional neurological disorders. JAMA Neurology, 75(9), 1132 to 1141.',
    ],
  },
];
