import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 3 of the full-length reads: grief, loss and major life changes. Same
 * shape as libraryGuidesClinical.ts.
 */
export const CLINICAL_GUIDES_3: LibraryGuide[] = [
  {
    id: 'pregnancy-loss',
    category: 'grief',
    subtopic: 'Losses no one talks about',
    title: 'Miscarriage and pregnancy loss',
    summary: 'Losing a pregnancy, at any stage, can bring deep grief. It is a real loss, for you and for your partner, even when others do not see it.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Pregnancy loss includes miscarriage, ectopic pregnancy, molar pregnancy, stillbirth, the death of a baby soon after birth, and ending a wanted pregnancy for medical reasons. Miscarriage is common: around one in four or five known pregnancies ends in miscarriage, most in the first twelve weeks. Being common does not make it any less painful.

For many people, a pregnancy brings a whole future into view: a name, a due date, a picture of the family to come. When the pregnancy ends, all of that is lost too. The grief is for a person, and for the life you imagined together.`,
      },
      {
        heading: 'Why it can feel so lonely',
        body: `Pregnancy loss is often invisible. Early losses may happen before anyone else knew about the pregnancy. Friends and family may not know what to say, or may say things meant to help that hurt instead: "at least it was early", "you can try again", "it was meant to be".

Partners can grieve differently, and their grief is often overlooked altogether. Some people feel they are not allowed to grieve because there was no funeral, no birth certificate, or no baby to hold. All of this can make the grief feel hidden and unacknowledged, which researchers call disenfranchised grief.`,
      },
      {
        heading: 'How it can show up',
        body: `After a pregnancy loss you might feel:
- Deep sadness, emptiness or longing
- Guilt, wondering if you did something to cause it
- Anger, including at your body, at medical staff, or at others who are pregnant
- Anxiety, especially about future pregnancies
- Numbness, or feeling detached
- Jealousy or pain around babies, pregnant friends, or announcements
- Physical recovery that keeps reminding you of the loss

Some people also experience post-traumatic stress, particularly after a sudden, painful or frightening loss. If memories, nightmares or panic are affecting daily life, please talk to your doctor.`,
      },
      {
        heading: 'Things to try',
        body: `Let it be a real loss. You are allowed to grieve, whatever the stage of pregnancy. Grief is not measured in weeks.

Remember, if it helps. Some people find comfort in naming their baby, planting something, keeping a scan photo or memory box, writing a letter, or marking the due date. There is no right way; choose what feels meaningful to you. The "Letter to someone you miss" exercise in the Toolkit can help.

Know that it was not your fault. Most early miscarriages are caused by chromosomal differences that could not have been prevented. Ordinary exercise, work, stress, sex or a glass of wine before you knew are very unlikely to cause a miscarriage.

Plan for hard moments. Baby announcements, due dates and family events can be painful. It is okay to step back from social media, decline invitations, or ask someone to let you know about announcements privately first.

Talk to each other. If you have a partner, share how you are each feeling. You may grieve in different ways and at different times, and both are valid.

Find people who understand. Pregnancy loss charities offer helplines, online forums and support groups with others who have been through it.`,
      },
      {
        heading: 'An example',
        body: `Ruth and Ben lost their first pregnancy at eleven weeks. Only a few close friends knew. Ruth went back to work after a few days and felt she had to pretend nothing had happened. Ben felt he needed to stay strong for her and did not talk about his own sadness. A month later, Ruth's sister announced her pregnancy, and Ruth found herself crying in the car park, then feeling guilty for not being happy for her.

They found an online support group run by a pregnancy loss charity. Hearing other people describe the same feelings helped. They decided to plant a tree on what would have been the due date, and Ben, for the first time, talked about how much he had been looking forward to being a dad. Ruth told her sister, gently, that she was happy for her but would need some time.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP, doctor, midwife or a pregnancy loss charity if:
- Grief, anxiety or low mood are not easing after several weeks
- You have nightmares, flashbacks or panic about the loss
- You are very anxious about trying again, or during a new pregnancy
- You feel hopeless or unable to cope

Specialist bereavement midwives, counselling and support groups can all help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Letter to someone you miss', to: '/tools?tool=letter-someone-you-miss' },
    talkPrompt: 'I have lost a pregnancy and I am struggling with the grief.',
    faq: [
      { q: 'Did I cause my miscarriage?', a: 'Almost certainly not. Most early miscarriages are caused by chromosomal differences that could not have been prevented. Ordinary activities do not cause miscarriage.' },
      { q: 'Is it normal to grieve an early miscarriage?', a: 'Yes. Grief after pregnancy loss is real at any stage. Many people, and their partners, feel deep sadness, and support is available.' },
    ],
    references: [
      'Tommy\'s (2023). Miscarriage statistics and support. tommys.org',
      'Farren, J. et al. (2020). Posttraumatic stress, anxiety and depression following miscarriage and ectopic pregnancy. American Journal of Obstetrics and Gynecology, 222(4), 367.e1 to 367.e22.',
      'Doka, K. J. (2002). Disenfranchised Grief. Research Press.',
      'National Institute for Health and Care Excellence (2019). Ectopic pregnancy and miscarriage: diagnosis and initial management (NG126).',
    ],
  },
  {
    id: 'fertility-struggles',
    category: 'grief',
    subtopic: 'Losses no one talks about',
    title: 'When getting pregnant is hard',
    summary: 'Fertility difficulties can bring months or years of hope and loss. It is a heavy, often hidden strain, and you deserve support through it.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Fertility difficulties affect around one in six people at some point in their lives. They include trying to conceive for a long time, repeated pregnancy loss, needing fertility treatment such as IVF, using donor eggs, sperm or embryos, surrogacy, and facing the possibility of not having biological children.

The emotional side is often as hard as the physical side, and sometimes harder. Each month can bring a cycle of hope, waiting and disappointment. Treatment brings appointments, injections, procedures and costs. Many people describe it as a rollercoaster that takes over life.`,
      },
      {
        heading: 'Why it takes such a toll',
        body: `Fertility struggles combine several kinds of stress at once: grief for each lost chance, uncertainty about the future, physical demands, financial pressure, and strain on relationships. They also touch deep parts of identity, such as plans for life, a sense of being a "real" woman or man, and family or cultural expectations.

Much of this happens out of sight. People often keep fertility difficulties private, so they may get little support. Meanwhile, pregnancy announcements, baby showers and questions like "when are you having kids?" can feel constant.`,
      },
      {
        heading: 'How it can show up',
        body: `You might notice:
- Grief and sadness each month or after each failed treatment
- Anxiety and hypervigilance about your body and symptoms
- Jealousy or pain around pregnant friends, babies or children
- Withdrawing from friends, family or social events
- Feeling that life is on hold
- Tension with your partner, or feeling you are coping differently
- Guilt, shame or a sense that your body has let you down
- Exhaustion from treatment, appointments and decisions`,
      },
      {
        heading: 'Things to try',
        body: `Name the losses. Each negative test, failed cycle or loss is a real loss. You are allowed to grieve each one, even while hoping for the next.

Protect yourself from triggers. Mute social media accounts when you need to, decline baby showers without guilt, and have a short answer ready for intrusive questions, such as "we're not sharing plans right now".

Keep some life outside fertility. Set aside time each week for things that have nothing to do with trying to conceive: a hobby, a walk, a film, a trip. Treat it as protected time.

Talk with your partner about how you each cope. One of you may want to talk and research; the other may need distraction. Try to make room for both. Some couples set a time limit on daily fertility talk.

Plan for decisions. Fertility treatment often involves difficult choices about how far to go, how much to spend, and when to stop. Talk about these early, before you are in the middle of a cycle.

The "Protecting myself through fertility" exercise in the Toolkit helps you plan for hard moments and keep some space for the rest of your life.`,
      },
      {
        heading: 'An example',
        body: `Anil and Sophie have been trying for a baby for three years and are on their second round of IVF. Sophie feels every appointment and injection in her body; Anil feels helpless and has thrown himself into spreadsheets of clinic statistics. They have stopped seeing friends who have children. After the first IVF cycle failed, they barely spoke about it.

Their clinic offered counselling, and they went together. They learned that their different ways of coping were both normal. They agreed on "no fertility talk after nine" and started a Saturday walk with no phones. Sophie found an online support community, and Anil told one close friend what was going on. The waiting is still hard, but they feel more like a team again.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `Many fertility clinics offer counselling, and in some countries it is part of licensed treatment. Specialist fertility counsellors understand the medical and emotional side.

Consider support if:
- Low mood or anxiety are affecting daily life
- Your relationship is under serious strain
- You are facing decisions about stopping treatment, donors or surrogacy
- You are grieving the possibility of not having biological children

If you feel hopeless or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Protecting myself through fertility', to: '/tools?tool=fertility-care-plan' },
    talkPrompt: 'We have been trying to have a baby for a long time and it is wearing me down.',
    faq: [
      { q: 'How common are fertility problems?', a: 'Around one in six people experience infertility at some point. Many go through it privately, so it can feel much more isolating than it is.' },
      { q: 'Is it normal to feel jealous of pregnant friends?', a: 'Yes. Jealousy and pain around pregnancy announcements are very common with fertility struggles. They do not mean you are a bad friend.' },
    ],
    references: [
      'World Health Organization (2023). Infertility prevalence estimates, 1990 to 2021.',
      'Rooney, K. L. & Domar, A. D. (2018). The relationship between stress and infertility. Dialogues in Clinical Neuroscience, 20(1), 41 to 47.',
      'Human Fertilisation and Embryology Authority (2023). Counselling and emotional support. hfea.gov.uk',
      'Boivin, J. et al. (2011). Emotional distress in infertile women and failure of assisted reproductive technologies. BMJ, 342, d223.',
    ],
  },
  {
    id: 'anticipatory-grief',
    category: 'grief',
    subtopic: 'Grief and loss',
    title: 'Grieving before a loss: anticipatory grief',
    summary: 'When someone you love is seriously ill or declining, grief can start long before they die. It is a natural response, and it can sit alongside love, hope and care.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Anticipatory grief is grief that begins before a death or loss happens. It is common when someone close to you has a terminal illness, dementia, or a long decline, and it can also happen when you are facing the loss of a relationship, a home or your own health.

It often includes grief for losses already happening: the person's personality changing, shared plans that will not happen, roles shifting as you become a carer, or simply the loss of how things used to be.`,
      },
      {
        heading: 'Why it happens',
        body: `When we know a loss is coming, our minds begin to prepare. We picture life without the person, imagine the moment they die, and feel the pain ahead of time. This can come in waves alongside ordinary days, hope, and moments of closeness.

Anticipatory grief is not wishing someone gone or giving up on them. It is love, seeing what lies ahead.`,
      },
      {
        heading: 'How it can show up',
        body: `You might experience:
- Sadness, tearfulness, or a heavy feeling that does not lift
- Anxiety about the future, or about the moment of death
- Guilt, especially for imagining life after, or for feeling tired of caring
- Anger at the illness, at doctors, or at the person themselves
- Relief at times, followed by guilt for feeling it
- Exhaustion, especially if you are caring for them
- Wanting to say things, or not knowing what to say

All of these are normal. Mixed and contradictory feelings are part of this kind of grief.`,
      },
      {
        heading: 'Things to try',
        body: `Make space for what matters. If it feels right, think about what you want to say or do while there is time: saying thank you, sorry, or I love you, sharing memories, recording their voice or stories, or simply being together. The "Before goodbye" exercise in the Toolkit can help you think it through.

Let go of getting it right. There is no perfect conversation or perfect final day. Ordinary moments of being together matter.

Look after yourself as a carer. Accept help, take breaks, eat and sleep where you can. Carer support services and respite care exist so you can keep going.

Talk to the care team. Palliative and hospice teams support families as well as patients. They can explain what to expect and help with practical and emotional concerns.

Allow mixed feelings. Relief, anger, exhaustion and love can all be present together. Having one does not cancel the others.`,
      },
      {
        heading: 'An example',
        body: `Grace's mother has advanced dementia. Some days she recognises Grace; increasingly she does not. Grace visits three times a week and has started to feel she has already lost her mother, even though she is still alive. She feels guilty for sometimes dreading visits, and guiltier still when she imagines the relief of not having to watch the decline any more.

A carers' support group helped Grace see that these feelings are common. She started bringing old photos and music on visits, which sometimes brought her mother back for a moment. She recorded her mother humming an old song. She also arranged one week of respite a few months in, and went away without guilt. When her mother died, Grace still grieved, but she said she had been able to say goodbye in many small ways.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `Hospices, palliative care teams and bereavement services often offer support to family members before a death as well as after. Carers' organisations can help with practical and emotional support.

Consider talking to a professional if:
- You feel overwhelmed, hopeless or unable to cope
- Caring is affecting your own health
- Anxiety or low mood are constant

If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Before goodbye', to: '/tools?tool=before-goodbye' },
    talkPrompt: 'Someone I love is very ill and I already feel like I am grieving.',
    faq: [
      { q: 'Is it wrong to grieve someone who is still alive?', a: 'No. Anticipatory grief is a natural response to a coming loss. It is a sign of love, not giving up.' },
      { q: 'Does anticipatory grief make grief afterwards easier?', a: 'Sometimes it helps people feel more prepared, but grief after the death is still real. Everyone\'s experience is different.' },
    ],
    references: [
      'Rando, T. A. (2000). Clinical Dimensions of Anticipatory Mourning. Research Press.',
      'Coelho, A. & Barbosa, A. (2017). Family anticipatory grief: an integrative literature review. American Journal of Hospice and Palliative Medicine, 34(8), 774 to 785.',
      'Boss, P. (2011). Loving Someone Who Has Dementia. Jossey-Bass.',
      'National Institute for Health and Care Excellence (2019). End of life care for adults: service delivery (NG142).',
    ],
  },
  {
    id: 'prolonged-grief',
    category: 'grief',
    subtopic: 'Grief and loss',
    title: 'When grief does not ease',
    summary: 'For some people, grief stays intense and all-consuming long after a death. This is called prolonged grief, and specific support can help.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Grief is a natural response to losing someone, and there is no set timetable for it. For most people, the pain gradually becomes more bearable over time, even though the loss is never forgotten. Life slowly grows around the grief.

For some people, around one in ten bereaved adults, grief stays intense and disabling for a long time, often more than a year. The loss remains at the centre of everything, and it feels impossible to engage with life. This is recognised as prolonged grief disorder in the World Health Organization's ICD-11 and in the DSM-5-TR.`,
      },
      {
        heading: 'Why it happens',
        body: `Prolonged grief is more likely after sudden, violent or traumatic deaths, the death of a child or partner, losses where the relationship was very close or complicated, and when someone has little support or other major stresses at the same time.

It is not a sign that you loved the person more, or that you are grieving wrongly. Often, people get stuck between two needs: to stay connected to the person who died, and to adapt to a world without them. Avoiding reminders, or holding on tightly to them, can both keep grief locked in place.`,
      },
      {
        heading: 'How it can show up',
        body: `Signs of prolonged grief include:
- Intense longing or yearning for the person, every day
- Being preoccupied with thoughts or memories of them
- Feeling that part of you has died
- Finding it very hard to accept the death
- Avoiding reminders, or not being able to leave anything of theirs alone
- Intense emotional pain, bitterness or anger
- Feeling unable to plan, enjoy things or connect with others
- Feeling that life has no meaning without them`,
      },
      {
        heading: 'Things to try',
        body: `Allow time for grief, and time for life. Research on grief describes moving between facing the loss (remembering, crying, visiting the grave) and rebuilding (new routines, seeing friends, trying new things). Both matter. The "Grief and life alongside" exercise helps you plan a little of each.

Gently approach what you avoid. If there are places, objects or memories you cannot face, try approaching them in small steps, with support.

Keep a connection in a way that lets you live. Many people find ways to carry the person with them: a ritual, a photo, doing something they loved, talking to them. Continuing bonds can sit alongside a full life.

Reconnect with one thing that matters. Choose one small activity linked to your values, such as seeing a friend, helping someone, or being in nature, and do it this week.

Look after your body. Sleep, eating and movement often suffer in grief and affect how you feel.`,
      },
      {
        heading: 'An example',
        body: `Michael's wife died suddenly eighteen months ago. He has kept the house exactly as she left it and cannot bring himself to move her things. He visits the grave every day and spends most evenings looking at photos. He stopped seeing friends and has turned down every invitation. He feels his life ended when hers did.

His GP referred him to a bereavement service offering grief-focused therapy. Over several months, Michael talked about the day she died, began to sort a few of her things with his daughter, and kept her favourite scarf. He started going to a walking group once a week, something his wife had always encouraged him to do. He still visits the grave, but now twice a week, and he says he is beginning to feel she would want him to live.

This is a composite example.`,
      },
      {
        heading: 'What therapy can involve',
        body: `Prolonged grief responds well to specific treatment. Approaches with good evidence include prolonged grief disorder therapy and grief-focused cognitive behavioural therapy. These usually involve telling the story of the death, gradually approaching avoided reminders, working with painful thoughts such as guilt, and rebuilding meaningful activities and relationships, while keeping a healthy connection to the person who died.`,
      },
      {
        heading: 'When to look for more support',
        body: `Speak to your GP, a doctor or a bereavement service if:
- Grief remains intense and all-consuming many months after the death
- You cannot function at work or at home
- You feel life has no meaning, or you want to die to be with the person

If you have thoughts of ending your life, please use Get help now or contact your local emergency number straight away.`,
      },
    ],
    tryIt: { label: 'Open Grief and life alongside', to: '/tools?tool=grief-and-life' },
    talkPrompt: 'It has been a long time since they died and my grief is not getting any easier.',
    faq: [
      { q: 'How long is too long to grieve?', a: 'There is no set timetable. Prolonged grief is when grief stays intense and disabling for a long time, often more than a year, and stops someone engaging with life.' },
      { q: 'Can prolonged grief be treated?', a: 'Yes. Grief-focused therapies, such as prolonged grief disorder therapy, have good evidence for helping.' },
    ],
    references: [
      'World Health Organization (2019). ICD-11: 6B42 Prolonged grief disorder.',
      'Stroebe, M. & Schut, H. (1999). The dual process model of coping with bereavement. Death Studies, 23(3), 197 to 224.',
      'Shear, M. K. et al. (2014). Treatment of complicated grief in elderly persons. JAMA Psychiatry, 71(11), 1287 to 1295.',
      'Lundorff, M. et al. (2017). Prevalence of prolonged grief disorder in adult bereavement: a systematic review and meta-analysis. Journal of Affective Disorders, 212, 138 to 149.',
    ],
  },
  {
    id: 'losing-your-job',
    category: 'work-and-money',
    subtopic: 'Work and study stress',
    title: 'After losing your job',
    summary: 'Redundancy, being let go or having to stop work can shake your income, routine and sense of who you are. It is a real loss, and there are steady ways through it.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Losing a job can happen in many ways: redundancy, being dismissed, a contract ending, a business closing, or having to stop because of illness or caring. However it happens, it can affect much more than money.

Work often gives us structure, purpose, social contact, status and a sense of who we are. When it goes, all of those can go with it. That is why job loss is consistently linked to stress, low mood and anxiety, and why it is worth treating as a real loss.`,
      },
      {
        heading: 'Why it hurts',
        body: `Job loss can bring several kinds of loss at once: income and security, daily routine, colleagues and friendships, and identity. Many people also feel shame, even when the job loss had nothing to do with their performance. Questions like "what do you do?" can suddenly feel painful.

Uncertainty adds to the strain. Not knowing when or where the next job will come makes it harder to plan and easier to worry.`,
      },
      {
        heading: 'How it can show up',
        body: `After losing a job, you might notice:
- Shock, disbelief or numbness
- Anger at your employer, or at yourself
- Worry about money, bills and the future
- Shame or embarrassment, and avoiding people
- Low mood, loss of motivation, or sleeping too much or too little
- Losing your daily structure and drifting through days
- Self-doubt about your skills and worth
- Tension at home`,
      },
      {
        heading: 'Things to try',
        body: `Give yourself time to react. It is normal to feel shocked, angry or low for a while. Let yourself have some days to absorb it before making big decisions.

Get clear on money. Look at your income, savings, outgoings and any redundancy pay, and find out what benefits or support you may be entitled to. Free, independent debt and money advice services can help. Facing the numbers is usually less frightening than avoiding them.

Keep a routine. Get up at a regular time, get dressed, and plan your day, including job search time, exercise, and time with other people.

Separate your worth from your job. Remind yourself of skills, qualities and achievements that have nothing to do with your job title. You are more than your work.

Stay connected. Tell people you trust what has happened. Many jobs are found through contacts, and support protects your mood.

Break the job search into steps. Update one section of your CV, contact one person, apply for one role. Small, regular steps are more manageable than big pushes.

The "After losing a job" exercise in the Toolkit helps you sort out feelings, practical steps and what matters to you next.`,
      },
      {
        heading: 'An example',
        body: `Tunde, 52, was made redundant after twenty years with the same company. He felt humiliated and stopped answering friends' messages. Without the routine of work, he slept late, watched television all day and felt worse each week. He avoided looking at his bank account.

His wife persuaded him to see a free money advice service, which helped him understand his redundancy pay and benefits, and he felt calmer once he knew where he stood. He set himself a routine: up at seven, a walk, two hours of job applications, then something practical around the house. He contacted three former colleagues, one of whom told him about a contract role. It took four months to find a new job, but he says the routine and talking to people got him through.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `Talk to your GP, a doctor or a therapist if:
- Low mood or anxiety are lasting weeks and affecting daily life
- You feel hopeless about the future
- You are drinking more or withdrawing from everyone

Free careers advice, debt advice and employment support services can help with the practical side. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open After losing a job', to: '/tools?tool=after-job-loss' },
    talkPrompt: 'I have just lost my job and I feel lost and worried.',
    faq: [
      { q: 'Is it normal to feel depressed after losing a job?', a: 'Yes. Job loss affects income, routine, identity and social contact, and it is closely linked to low mood and anxiety. Support helps.' },
      { q: 'What should I do first after being made redundant?', a: 'Give yourself a little time, get clear on your money and entitlements with free advice if needed, and set up a daily routine.' },
    ],
    references: [
      'Paul, K. I. & Moser, K. (2009). Unemployment impairs mental health: meta-analyses. Journal of Vocational Behavior, 74(3), 264 to 282.',
      'Jahoda, M. (1982). Employment and Unemployment: A Social-Psychological Analysis. Cambridge University Press.',
      'McKee-Ryan, F. et al. (2005). Psychological and physical well-being during unemployment: a meta-analytic study. Journal of Applied Psychology, 90(1), 53 to 76.',
    ],
  },
  {
    id: 'moving-countries',
    category: 'life-transitions',
    subtopic: 'Big changes',
    title: 'Moving countries and missing home',
    summary: 'Moving to a new country, by choice or not, can bring excitement and deep loss together: of language, people, food, belonging and the person you were.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `People move countries for many reasons: work, study, love, family, safety or because they had no choice. Whatever the reason, migration usually involves losing many familiar things at once: people, language, food, climate, culture, status, and the ease of being understood without explanation.

Psychologists sometimes call this cultural bereavement or acculturative stress. It can affect people who chose to move and are glad they did, as well as refugees and people forced to leave home.`,
      },
      {
        heading: 'Why it is hard',
        body: `Adapting to a new country means learning a new way of living while still carrying your old one. It can involve:
- Missing people, places and ways of life
- Language barriers, or feeling less yourself in another language
- Losing status, for example qualifications not recognised
- Discrimination, racism or hostility
- Uncertainty about immigration status
- Feeling caught between two cultures, not fully belonging to either
- Guilt about family left behind, or being far away when something happens

For people who fled danger, trauma and separation from family can add to this.`,
      },
      {
        heading: 'How it can show up',
        body: `You might feel:
- Homesick, sometimes physically, with a deep ache
- Lonely, even around people
- Tired from constantly adapting, translating and explaining
- Low, anxious or irritable
- Unsure who you are now
- Guilty for leaving, or for enjoying your new life
- Angry or hurt by discrimination

Feelings often come in phases: excitement, then difficulty, then gradual adjustment. Setbacks can happen at any time, such as during holidays, family emergencies or anniversaries.`,
      },
      {
        heading: 'Things to try',
        body: `Keep threads to home. Cook food from home, listen to music in your language, celebrate your festivals, and stay in touch with family and friends. These are anchors, not signs that you are failing to settle.

Find your people. Community groups, faith groups and cultural associations can offer belonging and practical help. So can friendships with people from your new country.

Build new routines. A regular café, walk, class or volunteering role helps a new place start to feel like yours.

Allow both cultures. You do not have to choose. Many people find a bicultural identity that holds both, and that can become a strength.

Name discrimination for what it is. If you face racism or hostility, it is not your fault and you are not overreacting. Seek support and, where safe, report it.

The "Homesick comfort" exercise in the Toolkit can help on hard days.`,
      },
      {
        heading: 'An example',
        body: `Mei moved from Taiwan to the UK for a nursing job. The first months were exciting, but by winter she felt exhausted and lonely. She missed her family, the food and the ease of speaking Mandarin. At work she felt she had to work twice as hard to be taken seriously, and a patient made a racist comment that she could not stop thinking about.

She joined a Taiwanese community group and found other nurses who understood. She started cooking her mother's recipes on Sundays and video-calling her family while she ate. She also told her manager about the comment, and was relieved to be supported. A year on, she still misses home, but she has built a life that feels like hers.

This is a composite example.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Low mood, anxiety or loneliness last for weeks and affect daily life
- You have experienced trauma before or during your journey
- Discrimination or immigration stress feels overwhelming

Therapists who share your language or culture, or who work with migrants and refugees, can help. Refugee and migrant support organisations offer practical and emotional help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Homesick comfort', to: '/tools?tool=homesick-comfort' },
    talkPrompt: 'I moved to a new country and I miss home more than I expected.',
    faq: [
      { q: 'Is it normal to feel depressed after moving abroad?', a: 'Yes. Moving countries involves many losses at once, and homesickness, loneliness and low mood are common. They often ease with time and support.' },
      { q: 'What is acculturative stress?', a: 'It is the stress of adapting to a new culture, including language, discrimination, lost status and feeling between two cultures.' },
    ],
    references: [
      'Berry, J. W. (1997). Immigration, acculturation, and adaptation. Applied Psychology, 46(1), 5 to 34.',
      'Bhugra, D. & Becker, M. A. (2005). Migration, cultural bereavement and cultural identity. World Psychiatry, 4(1), 18 to 24.',
      'World Health Organization (2022). World report on the health of refugees and migrants.',
    ],
  },
];
