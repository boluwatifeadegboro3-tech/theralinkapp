import type { LibraryGuide } from './libraryGuides';

/**
 * Thoughts of harming others, exploitation and self-neglect. Each opens with
 * what to do when someone is in danger, describes no methods, and sends
 * people to human help first (see humanHelpFirst.ts). Research sections state
 * only what the listed sources report.
 */
export const SAFETY_GUIDES: LibraryGuide[] = [
  {
    id: 'thoughts-of-harming-others',
    category: 'emotions',
    subtopic: 'Anger',
    alsoIn: [{ category: 'anxiety', subtopic: 'Intrusive thoughts and OCD' }],
    title: 'When you have thoughts of harming someone',
    summary: 'These thoughts can be terrifying, and very hard to say out loud. Some are unwanted thoughts that go against everything you value. Some are a warning that you need help now. Either way, telling someone is the right step.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'If someone could be hurt now',
        body: `Please call emergency services, or go to your nearest emergency department, if any of these is true:
- You feel that you might act on the thought
- You have a plan, or have begun to prepare
- You have already hurt someone
- A voice is telling you to hurt someone, or you believe you must do it to protect yourself or others

Move away from the person, and from anything you could use to hurt them. Go to a public place or to someone you trust. If you are looking after a child, put them somewhere safe, such as a cot, or with another adult, and step out of the room.

You can say, "I am afraid I might hurt someone, and I need help." You will not be wasting anyone's time.`,
      },
      {
        heading: 'Thoughts are not all the same',
        body: `It helps to know what kind of thought this is, and it is often difficult to judge it by yourself. A professional can help you with this. These are the main kinds.

An unwanted thought. It arrives by itself, it horrifies you, and you go out of your way to make sure it could never happen. You may avoid knives, or being alone with your baby. This can happen to anyone, and it is common in OCD and after having a baby.

A thought from anger. You imagine hurting someone who has hurt you. You may feel ashamed later, or enjoy it for a moment. Most people never act on it. Take it seriously if it becomes more frequent, more detailed, or closer to a plan.

A thought that comes with a change in your mind. You feel watched, threatened or commanded, or you have hardly slept and feel unusually powerful. This needs medical help today, even if it makes complete sense to you.`,
      },
      {
        heading: 'What the research says',
        body: `Unwanted thoughts are a normal part of having a mind. In a study of 777 students in 13 countries, 94 in 100 said that they had had at least one unwanted, intrusive thought in the past three months. These were about many subjects, and not only harm.

In a study that followed 100 women through pregnancy and the first weeks after birth, all of them had thoughts of their baby being harmed by accident. Close to half had unwanted thoughts of hurting their baby on purpose. Few people ever tell a new mother this.

Studies like these tell us that such thoughts are common. They cannot tell you about your own situation, which is why it is worth speaking to someone.`,
      },
      {
        heading: 'Telling someone',
        body: `Many people stay silent because they are afraid of being arrested, losing their children or being seen as a monster. Doctors and therapists hear about these thoughts often.

You could say:
- "I keep having thoughts about hurting someone. I do not want them, and they frighten me."
- "I have been so angry that I am worried about what I might do."
- "I need to tell you something, and I am scared of how you will react."

It is fair to ask about privacy first. What you say is usually kept private. A professional may have to tell others if they believe that someone is in real danger, or that a child is at risk. The rules depend on where you live. An unwanted thought that you do not want to act on is not the same as an intention, and it is an ordinary thing to ask for help with.`,
      },
      {
        heading: 'If the thoughts are unwanted',
        body: `Try to let the thought be there without fighting it or proving it wrong. You could say, "That is one of those thoughts," and go on with what you were doing.

Checking whether you feel anything, asking others again and again if you are a good person, or avoiding people you love can bring relief for a minute, and make the thought come back stronger.

You do not need to manage this alone. OCD can be treated, including when it is about harm, and so can depression and anxiety after a birth. Our read about OCD and intrusive thoughts explains more.`,
      },
      {
        heading: 'If the thoughts come from anger',
        body: `Leave early. Know your first signs, such as a tight jaw or a loud voice, and go before you reach the point of no return. Tell the person, "I need to stop. I will come back at seven."

Put distance between you and the things that make harm more likely. Give any weapon to someone who can store it safely and legally. Avoid alcohol and drugs, which make it easier to act.

Do not drive after the person, look for them, or message them.

Speak to someone before the next time. A doctor, a therapist or a programme for people who are worried about their own behaviour can help you change. Needing it does not mean that it is too late.

Look underneath, once you are calm. There is often fear, humiliation or grief there. If you have been treated unjustly, there are other people who can help you to be heard.`,
      },
      {
        heading: 'An example',
        body: `Hana, 30, had stopped bathing her baby. A picture had come into her mind of him going under the water, and it came back each time she turned on the tap. She let her husband do it, and told him that her back hurt.

She said it to a health visitor, looking at the floor. The health visitor asked some careful questions, and then told her that many new parents have these thoughts, and that her fear showed how little she wanted them. She saw a therapist that month.

The thought still comes at times. She baths her son most evenings.

This is a composite example.`,
      },
      {
        heading: 'If someone tells you they have these thoughts',
        body: `Stay calm and thank them for telling you. Ask simply: "Do you feel that you might do it? Is there a plan? Is there someone you are thinking of?" If the answer is yes, or you are not sure, get urgent help, and do not promise to keep it secret.

If they are frightened by unwanted thoughts, help them to book an appointment, and go with them if they would like that.

If you feel threatened, leave. Your safety comes first, and you do not have to calm them down. Contact the police or a domestic abuse service.`,
      },
      {
        heading: 'Common myths',
        body: `"If I think it, I must want it." Minds produce things that people do not want.

"Good people never have violent thoughts." Many kind people do.

"If I tell someone, they will take my children." Services are there to support families, and look at real risk. Asking for help is a sign that you are protecting your child.

"People with mental illness are dangerous." Having a mental health condition does not by itself make someone violent. Studies of people with severe mental illness find that they are more often hurt by violence than violent themselves.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor this week if the thoughts keep coming back, frighten you, or are changing what you do. Tell them if you have recently had a baby, are hardly sleeping, use alcohol or drugs, or have begun or changed a medicine.

Get help today if the thoughts are becoming stronger, are turning into a plan, or come with voices, confusion or a feeling that you are in danger.

If you also have thoughts of ending your own life, please use Get help now. You can tell them about both.`,
      },
    ],
    tryIt: { label: 'Open Get through the next ten minutes', to: '/tools?tool=urge-ten-minutes' },
    faq: [
      { q: 'Does having violent thoughts mean I will act on them?', a: 'Not by itself. Unwanted violent thoughts are common, and most people never act on them. Get urgent help if you feel you might act, have a plan, hear a voice telling you to, or feel out of control.' },
      { q: 'Why do I have thoughts of hurting my baby?', a: 'Many new parents have unwanted thoughts like this, and they are often linked with tiredness, anxiety or OCD. Tell your doctor, midwife or health visitor. If you feel that you might act, or feel confused or unlike yourself, get urgent help.' },
      { q: 'Will a therapist report me if I tell them?', a: 'What you say is usually private. A professional may have to tell others if they believe that someone is in real danger. You can ask them to explain their rules before you begin.' },
    ],
    references: [
      'Radomsky, A. S. et al. (2014). Part 1: You can run but you can\'t hide: intrusive thoughts on six continents. Journal of Obsessive-Compulsive and Related Disorders, 3(3), 269 to 279.',
      'Fairbrother, N. & Woody, S. R. (2008). New mothers\' thoughts of harm related to the newborn. Archives of Women\'s Mental Health, 11(3), 221 to 229.',
      'Choe, J. Y., Teplin, L. A. & Abram, K. M. (2008). Perpetration of violence, violent victimization, and severe mental illness: balancing public health concerns. Psychiatric Services, 59(2), 153 to 164.',
    ],
  },
  {
    id: 'being-exploited',
    category: 'relationships',
    subtopic: 'Healthy and unhealthy relationships',
    alsoIn: [{ category: 'trauma-informed', subtopic: 'Abuse and violence' }],
    title: 'When someone is using you: exploitation',
    summary: 'Exploitation is when someone uses your trust, your needs or your fear for their own gain. It can look like love, a job, a debt or a favour. It is not your fault, and there are people who can help you get out safely.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'If you are not safe now',
        body: `If you are in immediate danger, call emergency services. You can do this even if you have no papers, have broken a rule, or have been told that the police will not believe you.

Someone may be checking your phone. If so, use a device they cannot reach, such as one at a library, a clinic or a friend's home. Leave this page if somebody comes in, and clear it from your history if that is safe. Clearing everything can itself be noticed.

Please do not confront the person or tell them that you plan to leave before you have spoken to a specialist service. The time around leaving can be the most dangerous.`,
      },
      {
        heading: 'What it can look like',
        body: `Money. Someone takes your wages, benefits or pension, puts debts in your name, or pressures you to change a will.

A false relationship. A person you met online says that they love you, and soon needs money, or your bank account to move money through.

Work. You are paid little or nothing, your passport is held, you cannot leave, or you are told that you owe a debt that never gets smaller.

Sex. You are pressured to have sex, or to send images, in exchange for money, a place to stay, drugs, affection, or for not being exposed.

Crime. You are made to carry, sell or steal things, or your home is taken over by people who began as friends.

Care. Someone you depend on for help uses it to control you.`,
      },
      {
        heading: 'How it usually works',
        body: `It rarely begins with cruelty. It tends to begin with someone who sees what you need, such as company, a home, money, work or to be chosen, and offers it.

Then there is a hook: a gift, a secret, a debt, a photograph. You are slowly moved away from people who might notice. Small requests become bigger ones. By the time it feels wrong, saying no has a cost.

People who do this are often practised at it. Being taken in by it does not make you stupid. It means that someone worked at deceiving you.`,
      },
      {
        heading: 'Signs to notice',
        body: `- You are afraid of what will happen if you say no
- Someone else holds your documents, bank card, phone or wages
- You are told not to tell anyone, or what to say if you are asked
- You owe something that keeps growing
- They threaten to share images, report you, or hurt your family
- You are rarely alone with other people
- You are asked to pay in gift cards or cryptocurrency, or to receive money and pass it on
- The person always has a reason not to meet or to show their face
- You feel that you have to pay for kindness`,
      },
      {
        heading: 'What the research says',
        body: `This happens to a great many people. International agencies estimated that 27.6 million people were in forced labour on any given day in 2021, and 22 million were living in a forced marriage.

It also harms health. A review of 31 studies of people who had been trafficked found high levels of violence, and that depression, anxiety and post-traumatic stress were the mental health problems most often reported. Most of those studies were about women and girls, so much less is known about men and boys.

Researchers who interviewed people caught in online romance scams have written of a "double hit": they lose money, and they also lose a relationship that felt real to them. Grieving for someone who never existed is still grief.`,
      },
      {
        heading: 'Things you can do',
        body: `Tell one safe person. It could be a doctor, a teacher, a helpline or a friend. "Someone is making me do things, and I am scared" is enough.

Contact a specialist service. There are helplines for trafficking and forced labour, domestic abuse, sexual exploitation, and fraud. Many are free, confidential and have interpreters. Get help now in the app is a place to start.

Keep a record if it is safe. Dates, names, messages, payments. Store it somewhere they cannot see, or ask a service to keep it for you.

For money, call your bank straight away on the number on your card. Ask them to stop payments and to tell you how to report fraud. Send nothing more, including to anyone who offers to get your money back for a fee.

For images, do not pay and do not send more. Keep the messages as evidence, and report the account. If you were under 18 in the image, say so, because there are services that can help get it removed.

If you have been made to do something illegal, ask for legal advice from a specialist service before you talk to others about it. Many countries have protections for people who were forced.`,
      },
      {
        heading: 'An example',
        body: `Viktor, 24, answered an advert for warehouse work abroad. When he arrived, his passport was taken "for registration". He slept in a room with six others, and was told that he owed for his travel, his bed and his food. The number grew every week.

At a clinic for a cut hand, a nurse asked to see him without the man who had come to translate. She asked, "Are you free to leave your job?" He had not thought of it as a question before.

A specialist organisation found him somewhere safe, a lawyer and an interpreter. For months he slept with a chair against the door. He says that the thing that helped him first was being asked.

This is a composite example.`,
      },
      {
        heading: 'If you are worried about someone',
        body: `Speak to them alone, and gently: "I have noticed that he always has your card. Are you all right?" Do not criticise the person who is using them, because they may defend that person or be punished for what you said. Leave the door open: "You can call me at any time, and I will not be angry."

Do not try to rescue them or confront anyone by yourself. Call a specialist helpline for advice. You do not need to be certain.

If it is a child or young person, contact children's services or the police now. A child cannot agree to be exploited, even if they say that it was their choice.`,
      },
      {
        heading: 'Common myths',
        body: `"I agreed to it, so it is my fault." Agreement that was gained through lies, fear, need or debt is not a free choice.

"It has to involve being locked up." Many people are held by threats, shame or debt, and not by a door.

"It only happens to women, or to people from abroad." It happens to people of every gender, age and background.

"They were kind to me at times, so it is not exploitation." Kindness is often part of how it works.`,
      },
      {
        heading: 'When to look for more support',
        body: `Getting out is often the start of recovery, and not the end of it. You may miss the person, feel jumpy or ashamed, or find it hard to trust anyone. These are understandable reactions to what was done to you.

A trauma therapist can help when you are ready, and you can choose how much to tell. You may also need help with housing, money, health or your right to stay in a country. A specialist service can help you to put these in order.

If you are in danger, being threatened, or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Tell one safe person', to: '/tools?tool=unsafe-one-person' },
    faq: [
      { q: 'How do I know if I am being exploited?', a: 'Ask yourself: am I afraid to say no? Does someone else hold my money, documents or phone? Do I owe something that never gets smaller? Am I told to keep it secret? If you say yes to any of these, speak to a specialist helpline.' },
      { q: 'What should I do if I was caught in a romance scam?', a: 'Send no more money, call your bank on the number on your card, keep the messages and report it. Tell someone you trust. Be careful of anyone who offers to get the money back for a fee.' },
      { q: 'What if someone threatens to share my private photos?', a: 'Do not pay or send more. Keep the evidence, block and report the account, and contact the police or a specialist service. If you were under 18 in the image, tell them, because there is extra help to remove it.' },
    ],
    references: [
      'International Labour Organization, Walk Free & International Organization for Migration (2022). Global Estimates of Modern Slavery: Forced Labour and Forced Marriage. https://www.ilo.org/publications/major-publications/global-estimates-modern-slavery-forced-labour-and-forced-marriage',
      'Ottisova, L., Hemmings, S., Howard, L. M., Zimmerman, C. & Oram, S. (2016). Prevalence and risk of violence and the mental, physical and sexual health problems associated with human trafficking: an updated systematic review. Epidemiology and Psychiatric Sciences, 25(4), 317 to 341.',
      'Whitty, M. T. & Buchanan, T. (2016). The online dating romance scam: the psychological impact on victims, both financial and non-financial. Criminology and Criminal Justice, 16(2), 176 to 194.',
    ],
  },
  {
    id: 'self-neglect',
    category: 'mood',
    subtopic: 'Low mood and depression',
    alsoIn: [{ category: 'life-transitions', subtopic: 'Health and the body' }],
    title: 'Self-neglect: when you have stopped looking after yourself',
    summary: 'Not washing, not eating well, letters unopened, rooms you can no longer use. It usually happens slowly, and shame keeps it hidden. It is a sign that something has become too heavy, and help can start very small.',
    minutes: 6,
    updated: '2026-12-26',
    sections: [
      {
        heading: 'If it has become dangerous',
        body: `Get medical help today if you, or someone you are worried about:
- Has eaten or drunk almost nothing for a day or more
- Has stopped taking a medicine that keeps them well, such as insulin, or medicine for epilepsy or the heart
- Has a wound that is infected, or a high fever
- Is confused, very drowsy, or cannot get up
- Has no heating in cold weather, or lives with a risk of fire, or gas or electrical danger

Call emergency services for collapse, trouble breathing or chest pain. The state of your home does not matter to the people who come. They have seen it before.`,
      },
      {
        heading: 'What it is',
        body: `Self-neglect is when a person is not looking after their own basic needs, to the point where their health or safety suffers. It might be about washing, eating, medicine, money, or a home that has become unsafe or so full that it cannot be used.

It is not laziness, and it is not a choice to live simply. It is also not a diagnosis. It is a description of what can be seen from outside, and there is nearly always a story underneath.`,
      },
      {
        heading: 'What you might notice',
        body: `- Wearing the same clothes for days, or avoiding the shower
- Living on snacks, or forgetting to eat
- Missing appointments, tablets or tests
- Post you are afraid to open
- Dishes, rubbish or belongings that have taken over
- Not letting anyone in, and meeting people outside
- Teeth, feet or skin that hurt, and that you keep putting off
- Thinking, "What is the point?" or "I will do it when I feel better"`,
      },
      {
        heading: 'Why it happens',
        body: `Often it is several things together:
- Depression, which takes away energy and the sense that you are worth the effort
- Grief, especially for a person who shared the work of living
- Trauma or abuse. Washing, undressing or being touched can bring it back
- Pain, illness, disability or tiredness
- Trouble with memory, planning or attention, including dementia, brain injury and ADHD
- Alcohol or drugs
- Psychosis or strong fears
- Hoarding, when letting go of things feels unbearable
- Poverty, poor housing, and having nobody who asks

There is also a loop. The worse it becomes, the more ashamed you are, the fewer people you see, and the harder it is to begin.`,
      },
      {
        heading: 'What the research says',
        body: `Most research is about older people. A review found that self-neglect in later life is linked with poorer physical and mental health, greater use of hospitals, and a higher risk of dying. It also found that researchers define it in different ways, and that the causes are not yet clear.

A project in England interviewed managers, care workers and 29 people who used services, to learn what good help looks like. Its authors recommend looking sensitively at the whole of a person's life, and being persistent in building a trusting relationship. There is still little strong evidence about which approach works best.`,
      },
      {
        heading: 'Beginning again, very small',
        body: `Choose one from each line, or only one from the whole list.

Body. Drink a glass of water. Eat something that needs no cooking. Wipe your face and under your arms with a warm cloth. That counts as washing.

Medicine. Put the tablets beside something you use every day. If you have missed several, ring a pharmacist before you begin again, because it is not always safe to restart at the same dose.

Home. Clear one path, from the bed to the toilet to the door. Then one chair. Leave the rest for now.

Post. Put it all in one bag. Ask someone to sit with you and open five.

People. Send one honest sentence: "I have not been coping, and I am embarrassed about it. Could you come and have tea with me?"

Do it badly. Brushing your teeth for ten seconds is better than waiting for the day when you can do it properly.`,
      },
      {
        heading: 'Asking for help',
        body: `You could tell a doctor, "I have stopped looking after myself. I am not washing or eating properly, and I do not know how to begin." If it is easier, hand them a note.

They can look for causes that can be treated, such as depression, pain, thyroid trouble or memory problems. In many places, social services can arrange help at home, equipment or advice about housing and money.

You can say what you want, and what you are not ready for. "You can help me with the kitchen. Please do not touch the boxes yet" is a good place to start.`,
      },
      {
        heading: 'An example',
        body: `After his wife died, Edwin, 71, stopped using the bedroom. Then he stopped using the kitchen. He met his daughter in cafés and told her that the boiler was being mended.

When she finally came in, she cried, and he told her to leave. A week later she came back with soup and said, "I am not here about the house." They ate on the stairs. The next week he asked if she would help him to find his good shoes.

A nurse saw to his leg, which had been hurting for months, and his doctor treated his depression. The kitchen took until summer. The bedroom he did by himself, in his own time.

This is a composite example.`,
      },
      {
        heading: 'If you are worried about someone',
        body: `Go gently, and more than once. Begin with the person and not the mess: "I have missed you. How have you been sleeping?" Offer one useful thing. Do not throw anything away without permission, because it can destroy trust.

Adults who understand the risks have the right to make choices that others would not. Still, if you think that they may not understand, or are in danger, contact their doctor or the social services where they live. If a child, or an adult who depends on care, lives there and is not being looked after, report it today.

This is hard to watch. Share it with someone, and get support for yourself.`,
      },
      {
        heading: 'Common myths',
        body: `"They have chosen to live like that." Sometimes there is choice in it. Often there is illness, grief or fear.

"A big clean will solve it." It can make a home safer. It does not treat what led to it, and it can feel like a violation if the person did not agree.

"It only happens to older people." It can happen at any age, including to students, new parents and people with demanding jobs.

"I am too far gone." People come back from this. It usually begins with one person and one small thing.`,
      },
      {
        heading: 'When to look for more support',
        body: `See a doctor if you have not been able to care for yourself for more than two weeks, if you have lost weight, if you are missing medicine, or if your home is not safe. Therapy can help with what lies underneath, such as grief, trauma or depression.

If you are neglecting yourself because you feel that you do not deserve to live, or you hope that you will not wake up, please do not keep it to yourself. Use Get help now.`,
      },
    ],
    tryIt: { label: 'Open One small win', to: '/tools?tool=one-small-win' },
    faq: [
      { q: 'Is self-neglect a sign of depression?', a: 'It can be. Depression takes away energy and makes caring for yourself feel pointless. It can also come from grief, trauma, pain, memory problems, addiction or poverty, so it is worth seeing a doctor.' },
      { q: 'How do I start looking after myself again?', a: 'Choose one very small thing, such as a glass of water, a warm cloth or clearing a path to the door. Tell one person. If you have missed medicine, speak to a pharmacist before you start it again.' },
      { q: 'How can I help someone who is neglecting themselves?', a: 'Visit more than once, start with the person and not the mess, and offer one useful thing. Do not clear their belongings without permission. If they are in danger, contact their doctor, social services or emergency services.' },
    ],
    references: [
      'Dong, X. (2017). Elder self-neglect: research and practice. Clinical Interventions in Aging, 12, 949 to 954.',
      'Braye, S., Orr, D. & Preston-Shoot, M. (2014). Self-neglect policy and practice: building an evidence base for adult social care. SCIE Report 69. Social Care Institute for Excellence.',
    ],
  },
];
