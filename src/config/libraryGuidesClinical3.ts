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

/** Extra depth for each batch 3 read, inserted before the support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'pregnancy-loss': [
    {
      heading: 'For partners',
      body: `Partners often feel their grief does not count, or that their role is to stay strong. Many describe feeling invisible: friends ask how their partner is, but not how they are. You may also have watched your partner in pain or danger and felt helpless.

Your grief is real. It can help to:
- Tell your partner how you are feeling, even if it feels different from how they are feeling
- Find one person outside the relationship to talk to
- Look for partner-specific support, which many pregnancy loss charities offer
- Take time off work if you can. Some employers offer bereavement or compassionate leave after pregnancy loss.

If you are in a same-sex relationship, or used a surrogate, your loss may be even less recognised. You still deserve support.`,
    },
    {
      heading: 'Pregnancy after loss',
      body: `If you become pregnant again, it is common to feel anxious rather than excited, especially around the stage when you lost your previous pregnancy. You might be afraid to bond with the baby, to tell people, or to plan. Joy and grief can be present at the same time, and feeling happy about a new pregnancy does not mean you have forgotten the baby you lost.

Some things that help:
- Tell your midwife or doctor about your previous loss. Some services offer extra scans or specialist care.
- Take it one stage at a time, and mark small milestones.
- Plan how you will cope while waiting for scans or results.
- Find others who have been through pregnancy after loss, through charity forums or groups.

If anxiety is constant or overwhelming, perinatal mental health services can help.`,
    },
    {
      heading: 'What helps others say',
      body: `If someone you care about has lost a pregnancy, it can be hard to know what to say. Things that usually help:
- "I am so sorry for your loss."
- "I am thinking of you."
- Using the baby's name, if they have given one.
- Remembering the due date or anniversary.
- Asking their partner how they are, too.
- Offering practical help, such as meals or covering tasks.

Things that usually hurt, even when meant kindly:
- "At least it was early."
- "You can always try again."
- "Everything happens for a reason."
- Saying nothing at all, out of fear of saying the wrong thing.

It is fine to say, "I do not know what to say, but I am here."`,
    },
  ],
  'fertility-struggles': [
    {
      heading: 'For partners and couples',
      body: `Fertility difficulties put pressure on relationships. Sex can start to feel like a task. One partner may carry most of the physical burden of treatment, while the other feels helpless or left out. You may disagree about how far to go with treatment, how much to spend, or when to stop. If the cause of infertility lies with one partner, they may feel guilt, and the other may feel resentment they are ashamed of.

It can help to:
- Keep talking, including about the hard feelings
- Make time for closeness that is not about conceiving
- Agree on decisions together, and revisit them as things change
- Share the load where possible, such as appointments, research and telling family
- Consider couples counselling, which many fertility clinics offer

Single people and same-sex couples going through fertility treatment face their own pressures, including donor decisions and sometimes legal or cost barriers. Specialist support is available.`,
    },
    {
      heading: 'When treatment ends without a baby',
      body: `For some people, fertility treatment ends without a pregnancy, or they decide not to start or continue treatment. This can bring a deep grief: for the children you hoped for, the life you pictured, and sometimes your sense of identity. It is often called the grief of involuntary childlessness, and it is rarely acknowledged.

Some people go on to explore other paths, such as adoption, fostering, donor conception or surrogacy. Others choose to build a life without children. There is no right answer, and many people need time before they can think about what comes next.

Things that can help include specialist support groups for people who are childless not by choice, counselling, and finding new sources of meaning and connection. Grief can come back at milestones, such as when friends become grandparents. That is normal.`,
    },
    {
      heading: 'Supporting someone with fertility struggles',
      body: `If someone you care about is struggling to conceive:
- Do not ask "when are you having kids?" or offer advice like "just relax and it will happen".
- Let them share as much or as little as they want.
- Tell them your own pregnancy news privately, by message, so they can react in their own time.
- Remember difficult dates, such as treatment results or due dates of lost pregnancies.
- Include them in invitations, but understand if they cannot come to baby-focused events.

A simple "I am thinking of you, and I am here" can mean a great deal.`,
    },
  ],
  'anticipatory-grief': [
    {
      heading: 'Talking about dying',
      body: `Many families find it hard to talk about death, even when everyone knows it is coming. People often try to protect each other by not raising it. Yet many people who are dying want to talk, about their fears, their wishes and what matters to them.

If you want to start a conversation, you could try:
- "Is there anything you are worried about?"
- "Is there anything you would like to do, or anyone you would like to see?"
- "Have you thought about where you would want to be cared for?"

Practical matters, such as wills, advance care plans, funeral wishes and what treatments they would or would not want, can feel uncomfortable but often bring relief once they are settled. Palliative care teams can help guide these conversations.

Let the person lead. Some people want to talk a lot; others prefer not to. Both are okay.`,
    },
    {
      heading: 'Caring and looking after yourself',
      body: `Caring for someone who is dying can be exhausting physically and emotionally. Carers often put their own needs last until they are close to breaking point. Common experiences include broken sleep, little time for yourself, money worries, and feeling isolated.

Ways to look after yourself:
- Accept specific offers of help, such as a friend sitting with the person so you can go out
- Ask about respite care and carer support services
- Keep one small thing that is just for you, such as a walk, a call with a friend or a favourite programme
- Talk to your own GP about how you are coping
- Let go of perfection. Good enough care, given with love, is enough.

Caring can bring moments of closeness alongside the strain. Both can be true.`,
    },
    {
      heading: 'After the death',
      body: `Some people expect that grieving in advance will make the death easier, and sometimes it does help them feel more prepared. But the death still brings its own grief. People often feel a mix of sadness, relief that suffering has ended, guilt about the relief, numbness and exhaustion. If you were a carer, there can also be a sudden loss of role and routine.

All of these feelings are normal. It can take time to adjust to a life without caring, and to remember the person as they were before they were ill, not just at the end.

Hospice bereavement services often continue to support families after a death. If grief becomes overwhelming or does not ease over time, the "When grief does not ease" read in the Library may help.`,
    },
  ],
  'prolonged-grief': [
    {
      heading: 'Grief after sudden or traumatic death',
      body: `Grief after a sudden death, such as an accident, suicide, overdose, violence or sudden illness, often has extra layers. There may be shock, unanswered questions, guilt about what could have been done, anger, and sometimes involvement with police, coroners or the media. Images of how the person died can intrude, even if you were not there.

After a suicide, people often feel guilt, rejection, anger and shame alongside grief, and can face stigma from others. Support specifically for people bereaved by suicide is available in many places and can be very helpful.

When a death was traumatic, it is common to have both grief and post-traumatic stress. Therapies can address both, often starting with the trauma so that grieving can happen.`,
    },
    {
      heading: 'Common myths',
      body: `"Grief goes through five neat stages." The well-known stages were not based on bereaved people, and grief rarely follows a fixed order. Feelings come and go in waves.

"Moving on means forgetting." Healthy grieving usually involves finding a way to carry the person with you while engaging with life, not letting them go.

"Strong people do not cry." Grief is not a sign of weakness. Expressing it is part of healing.

"After a year you should be over it." Grief has no deadline. Prolonged grief is about grief that stays disabling, not about how long you continue to miss someone.

"Keeping busy is the best cure." Distraction helps sometimes, but avoiding grief entirely can keep it stuck.`,
    },
    {
      heading: 'Supporting someone whose grief is not easing',
      body: `If someone you care about is struggling with grief long after a death:
- Keep in touch, especially after the first few months when others often stop calling.
- Say the person's name, and share memories. Many grieving people fear others have forgotten.
- Remember anniversaries, birthdays and holidays.
- Invite them to things gently, without pressure.
- Notice if they seem stuck, withdrawn or hopeless, and encourage them to talk to their GP or a bereavement service.
- If they talk about wanting to die or be with the person, take it seriously and help them get support.

Your patience matters. Grief often outlasts other people's attention.`,
    },
  ],
  'losing-your-job': [
    {
      heading: 'Talking to family and children',
      body: `Many people hide a job loss from family, friends or even a partner, out of shame or wanting to protect them. Keeping it secret usually adds stress and makes support harder.

When telling a partner, be honest about the practical situation and how you feel. Make plans together about money and next steps.

When telling children, keep it simple and age-appropriate: "I am not working at that job any more, and I am looking for a new one. We will be okay." Children often pick up on tension, so a calm explanation is more reassuring than silence. Let them ask questions, and reassure them that it is not their worry to carry.

Accepting help from family and friends is not failure. Most people go through job loss at some point.`,
    },
    {
      heading: 'Rethinking what comes next',
      body: `For some people, losing a job is a chance to reflect on what they want from work. You might ask yourself:
- What did I enjoy most, and least, in my last role?
- What are my strengths, and where are they most useful?
- What matters to me most now: security, flexibility, purpose, growth, people?
- Is there something I have always wanted to try?

You do not have to make big changes, and practical needs often come first. But taking even a little time to think about your values can make your next step feel more like your choice.

Free careers advice services can help with skills, retraining and job searching. Volunteering can also keep skills fresh, build contacts and lift your mood while you look.`,
    },
    {
      heading: 'Supporting someone who has lost their job',
      body: `If someone you care about has lost their job:
- Avoid "everything happens for a reason" or rushing to find the silver lining.
- Ask how they are feeling, not just about job applications.
- Offer practical help, such as reviewing their CV or sharing contacts, if they want it.
- Keep inviting them to things, and offer low-cost options if money is tight.
- Notice signs of low mood, drinking or withdrawal, and encourage support.

Feeling valued for who they are, not what they do, can help them through it.`,
    },
  ],
  'moving-countries': [
    {
      heading: 'For people who had to leave',
      body: `For refugees and people who had to leave their country because of war, persecution or danger, migration often involves trauma alongside loss. There may have been frightening experiences before or during the journey, separation from family, or uncertainty about loved ones still at home. Waiting for decisions about immigration status can add to the strain and make it hard to plan or settle.

Common reactions include nightmares, anxiety, low mood, difficulty concentrating, and grief for the life and people left behind. These are understandable responses to what you have been through.

Refugee support organisations offer practical help with housing, legal advice and language, and many offer emotional support or counselling in your own language. Trauma-focused therapy can help with post-traumatic stress, and interpreters can be used in therapy if needed.`,
    },
    {
      heading: 'Children and families who move',
      body: `Children who move countries often adapt quickly to language and school, but they also experience loss: of friends, family, familiar places and routines. They may feel caught between their family's culture and the culture at school.

Things that help children:
- Talking openly about the move, including what they miss
- Keeping connections with family and friends at home
- Celebrating your culture and language at home
- Supporting friendships at school and in the community
- Noticing signs that they are struggling, such as withdrawal, anger or changes in sleep or appetite

Parents can feel pressure as their children adapt faster than they do, or take on adult roles such as translating. Shared family time, and giving everyone space to talk about what they miss, can help families adjust together.`,
    },
    {
      heading: 'Supporting someone who has moved countries',
      body: `If someone you know has moved to your country:
- Invite them to things, and introduce them to people
- Be patient with language, and ask about their home, culture and traditions
- Help with practical things, such as how local systems work
- Challenge racism and discrimination when you see it
- Remember that homesickness can come back at holidays and family events

Feeling welcomed and included can make an enormous difference.`,
    },
  ],
};

const MORE_2: Record<string, { heading: string; body: string }> = {
  'pregnancy-loss': {
    heading: 'Your body afterwards',
    body: `Physical recovery after pregnancy loss varies a great deal depending on the stage and how the pregnancy ended. You may have bleeding and cramping for days or weeks, and your hormones take time to settle, which can affect mood. After a later loss, your body may produce milk, which many people find especially painful. Your midwife or doctor can advise on what helps.

You can ask your care team:
- What happened, if anything is known, and whether tests are possible
- What to expect physically over the coming weeks
- When it is safe to try again, if you want to
- Whether further investigations are offered, for example after repeated losses

Rest when you can. Your body has been through a lot, as well as your heart. If you have heavy bleeding, a fever, severe pain or feel unwell, seek medical help straight away.`,
  },
  'fertility-struggles': {
    heading: 'Making decisions about treatment',
    body: `Fertility treatment often involves big decisions with no clear right answer: which clinic, which treatment, how many cycles, whether to use donor eggs or sperm, how much money to spend, and when to stop. These decisions can feel overwhelming, especially in the middle of a cycle.

Some things that can help:
- Ask clinics for success rates that apply to people like you, such as your age and cause of infertility, and how they are measured
- Be cautious about expensive add-on treatments that have little evidence. Ask what the evidence is.
- Agree with your partner, if you have one, on your limits for money and number of cycles before you start, and revisit them together
- Take time between cycles if you need it, to rest physically and emotionally
- Use the counselling offered by your clinic to think through donor, surrogacy or stopping decisions

Deciding to stop is not giving up. It can be a brave and loving choice, for yourself and your relationship.`,
  },
  'anticipatory-grief': {
    heading: 'Children and a coming loss',
    body: `When a family member is seriously ill, children usually sense that something is wrong, even when adults try to protect them. Not knowing can be more frightening than an honest, gentle explanation.

Things that help children:
- Use clear, simple words, such as "Grandad is very poorly and the doctors cannot make him better"
- Answer questions honestly, at a level they can understand, and it is fine to say "I do not know"
- Let them visit or stay in touch if they want to, and prepare them for what they might see
- Keep routines as normal as possible
- Let them know their feelings are okay, including anger or not wanting to talk
- Tell their school, so staff can support them

Children may grieve in bursts, playing happily one moment and upset the next. This is normal. Hospices and children's bereavement charities offer guidance for families.`,
  },
  'prolonged-grief': {
    heading: 'Grief, culture and faith',
    body: `How people grieve is shaped by culture, faith and family. Some traditions have long periods of mourning with clear rituals; others expect people to return to normal quickly. Some families grieve openly and loudly; others privately. None of these is the right way.

Difficulties can arise when your grief does not fit what those around you expect, when you live far from your community and cannot take part in rituals, or when a death could not be marked properly, for example because of distance, restrictions or family conflict.

It can help to create your own rituals: lighting a candle, cooking a meal the person loved, visiting a meaningful place, or holding a small gathering. Faith leaders and community groups can offer support that fits your beliefs. A good grief therapist will be curious about your culture and faith and work with what matters to you.`,
  },
  'losing-your-job': {
    heading: 'Money worries and your mind',
    body: `Money problems and mental health are closely linked. Worry about bills and debt can cause poor sleep, anxiety and low mood, and low mood can make it harder to deal with money. It is easy to get caught in a cycle of avoiding letters and bills, which makes things feel worse.

Breaking the cycle often starts with one small step:
- Open post at a set time each week, with someone you trust if that helps
- List what you owe and to whom, and which bills are priority bills, such as housing, energy and council tax
- Contact lenders early. Many have hardship arrangements and must treat you fairly if you are struggling.
- Get free, independent debt advice. Avoid companies that charge fees or promise quick fixes.
- Check what benefits, grants or reductions you can claim

If money worries are making you feel hopeless, please talk to someone. Support is available, and debt can be dealt with.`,
  },
  'moving-countries': {
    heading: 'Language and identity',
    body: `Living in another language can be tiring. Every conversation takes more effort, and humour, warmth and personality can be harder to express. Many people say they feel like a simpler or more serious version of themselves in their second language. Others find a new side of themselves emerges.

Over time, your identity may shift. You might find that when you visit home you no longer quite fit there either, and that people there see you as changed. This can bring a sense of belonging nowhere, but many people come to feel they belong in both places, in different ways.

It can help to:
- Keep using your first language with family, friends or community
- Be patient with yourself while learning, and celebrate progress
- Find spaces where you can be fully yourself, such as with people who share your language or background
- Talk about the changes in your identity with people who understand

Therapy in your first language, or with a therapist experienced in working across cultures, can help you make sense of these changes.`,
  },
};
for (const [id, s] of Object.entries(MORE_2)) (MORE[id] ??= []).push(s);

for (const guide of CLINICAL_GUIDES_3) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
