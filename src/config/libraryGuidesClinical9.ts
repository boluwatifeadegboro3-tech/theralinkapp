import type { LibraryGuide } from './libraryGuides';
import type { GuideRewrite } from './libraryGuideRewrites';

/**
 * Batch 9: identity. Affirming and non-directive: who someone is, who they
 * love, what they believe and where they come from are never problems to fix.
 * Difficulties come from stigma, rejection and discrimination, and from the
 * strain of working out who you are, not from identity itself.
 */
export const CLINICAL_GUIDES_9: LibraryGuide[] = [
  {
    id: 'exploring-gender',
    category: 'identity-and-meaning',
    subtopic: 'Gender and sexuality',
    title: 'Exploring your gender',
    summary: 'Questioning your gender can bring relief, confusion, joy and fear, sometimes all at once. There is no deadline and no right answer. You get to explore at your own pace.',
    minutes: 8,
    sections: [
      {
        heading: 'What it means',
        body: `Gender identity is your inner sense of being a man, a woman, both, neither, or something else. For many people it matches the sex they were assigned at birth. For others it does not, or it is more complicated.

People use many words to describe themselves, including transgender (trans), non-binary, genderfluid, agender, genderqueer and gender non-conforming. Some people use no label at all. Words can help people find each other and make sense of their experience, but no one is required to pick one.

Being trans or non-binary is not a mental illness. International health bodies, including the World Health Organization, recognise that gender diversity is a natural part of human variation. Where mental health difficulties arise, they are usually linked to stigma, rejection, discrimination and barriers to care, rather than to gender identity itself.`,
      },
      {
        heading: 'What questioning can feel like',
        body: `People describe many experiences when exploring their gender:
- A long-standing sense that something does not fit, sometimes going back to childhood
- Discomfort or distress about parts of the body, or how others see you, sometimes called gender dysphoria
- Moments of joy or rightness when seen in a certain way, sometimes called gender euphoria
- Confusion, doubt or going back and forth
- Fear of what it might mean for relationships, work, family or safety
- Relief at finally having words for something

Some people know clearly from an early age; others realise later in life. Both are valid. Questioning does not have to lead to a particular outcome. Some people explore and find that their gender is the one they were assigned; others discover something different. Exploring is not a commitment.`,
      },
      {
        heading: 'Ways to explore safely',
        body: `Read and listen. Books, articles, videos and podcasts by trans and non-binary people can help you recognise yourself and feel less alone.

Experiment in small ways. Some people try a different name or pronouns with a trusted friend or online community, or experiment with clothes, hair or how they present, in private or in safe spaces.

Notice how things feel. Pay attention to moments of comfort and discomfort. Keeping a journal can help you see patterns over time. The "Who I am, at my pace" exercise in the Toolkit can help you reflect.

Find community. Trans and non-binary support groups, online or in person, can offer understanding and practical knowledge. Look for spaces that are well moderated and supportive.

Take your time. There is no deadline. You can change your mind, and your understanding can grow.

Look after your safety. Think about who is safe to share with. Your safety and wellbeing come first.`,
      },
      {
        heading: 'Gender dysphoria and support',
        body: `Gender dysphoria describes distress caused by a mismatch between your gender identity and your body or how others see you. Not every trans or non-binary person experiences dysphoria, and its intensity varies.

Support can include:
- Talking therapy with a gender-affirming therapist, to explore feelings without pressure in any direction
- Social changes, such as name, pronouns, clothing or presentation
- Medical options, such as hormones or surgery, for those who want them, usually through specialist gender services
- Legal changes, such as updating documents, depending on where you live

Waiting lists for gender services are very long in some countries, which can be distressing. Peer support and therapy can help during the wait. Please be cautious about obtaining hormones without medical supervision, as this carries health risks.`,
      },
      {
        heading: 'An example',
        body: `Alex, 27, had felt uncomfortable being seen as a woman for as long as they could remember, but had pushed the feeling away. During lockdown, they started reading about non-binary experiences and recognised themselves. It was a relief, but also frightening: they worried about their family's reaction and their job.

They started by using they/them pronouns in an online community, then with two close friends. It felt right. They found a gender-affirming therapist to talk through their fears. Over a year, they changed how they dressed and told their workplace, which was supportive. Their family took longer, and some relationships were strained, but Alex describes feeling more themselves than ever before.

This is a composite example.`,
      },
      {
        heading: 'Minority stress',
        body: `Trans and non-binary people often face discrimination, hostility, misgendering and barriers to healthcare. Research describes the extra burden of this as minority stress. It can show up as anxiety, low mood, hypervigilance about safety, and feeling worn down.

Things that protect wellbeing include supportive relationships, connection to community, being able to live as yourself, and having your identity respected. If you are struggling, it is not a sign that something is wrong with you; it is often a response to a difficult environment.`,
      },
      {
        heading: 'Common myths',
        body: `"It is just a phase or a trend." Gender diversity has existed across cultures and history. Questioning is a genuine experience, whatever the outcome.

"Therapy should try to change someone's gender identity." Practices that try to change or suppress someone's gender identity, sometimes called conversion practices, are harmful and are opposed by major health organisations. Good therapy is open and affirming, without pushing in any direction.

"You have to have known since childhood." Some people realise later in life, and that is just as valid.

"Being non-binary is not real." Non-binary identities are recognised in many cultures and by major health organisations.`,
      },
      {
        heading: 'For family and friends',
        body: `If someone tells you they are exploring their gender:
- Thank them for trusting you
- Use the name and pronouns they ask for, and apologise briefly if you get it wrong
- Ask what support they would like, rather than assuming
- Keep what they share private unless they say otherwise
- Educate yourself, rather than relying on them to explain everything
- Get support for your own feelings elsewhere, if you need it

Acceptance from family is one of the strongest protective factors for trans young people's mental health.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You feel distressed, anxious or low about your gender
- You want to explore your gender with a professional
- You are facing rejection, discrimination or harassment

Look for a therapist who is gender-affirming and experienced with trans and non-binary clients. LGBTQ+ helplines and community organisations can also help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Who I am, at my pace', to: '/tools?tool=identity-reflection' },
    talkPrompt: 'I am questioning my gender and I want to talk it through.',
    faq: [
      { q: 'How do I know if I am trans or non-binary?', a: 'There is no test. Many people explore by reading others\' experiences, noticing what feels comfortable, trying a different name or pronouns in safe places, and talking with supportive people or a gender-affirming therapist.' },
      { q: 'Is being transgender a mental illness?', a: 'No. Health bodies including the World Health Organization recognise gender diversity as part of human variation. Distress is often linked to stigma and discrimination.' },
    ],
    references: [
      'World Health Organization (2019). ICD-11: HA60 Gender incongruence of adolescence or adulthood (classified outside mental disorders).',
      'Coleman, E. et al. (2022). Standards of Care for the Health of Transgender and Gender Diverse People, Version 8. International Journal of Transgender Health, 23(S1), S1 to S259.',
      'Hendricks, M. L. & Testa, R. J. (2012). A conceptual framework for clinical work with transgender and gender nonconforming clients: an adaptation of the Minority Stress Model. Professional Psychology: Research and Practice, 43(5), 460 to 467.',
      'Russell, S. T. et al. (2018). Chosen name use is linked to reduced depressive symptoms, suicidal ideation, and suicidal behavior among transgender youth. Journal of Adolescent Health, 63(4), 503 to 505.',
    ],
  },
  {
    id: 'sexuality-and-coming-out',
    category: 'identity-and-meaning',
    subtopic: 'Gender and sexuality',
    title: 'Your sexuality and coming out',
    summary: 'Understanding who you are attracted to can take time, and coming out is a personal choice, not a duty. You decide who to tell, when, and whether to tell anyone at all.',
    minutes: 8,
    sections: [
      {
        heading: 'Understanding your sexuality',
        body: `Sexual orientation is about who you are attracted to, emotionally, romantically and sexually. People may describe themselves as lesbian, gay, bisexual, pansexual, asexual, queer, straight, questioning, or with other words, or with none.

For some people, sexuality is clear early on. For others, it becomes clearer over time, or changes. Attraction can be complicated: romantic and sexual attraction do not always line up, and some people experience little or no sexual attraction. All of this is part of normal human variation.

Being lesbian, gay, bisexual or any other orientation is not a mental illness or a choice, and it does not need fixing.`,
      },
      {
        heading: 'What questioning can feel like',
        body: `Exploring your sexuality can bring:
- Excitement and relief at understanding yourself
- Confusion, or doubting your feelings
- Fear about how others might react
- Grief for the life you expected, or worry about the future
- Shame, especially if you grew up hearing negative messages about LGBTQ+ people
- Loneliness, if you do not know others like you

These feelings are common, and they often ease with time, information and connection.`,
      },
      {
        heading: 'Coming out is your choice',
        body: `Coming out means telling others about your sexuality. It is not a single event; many people come out many times, to different people, throughout life.

You do not owe anyone this information. Some people come out widely; some tell only a few people; some do not tell anyone, at least for now. Your safety and wellbeing are the priority.

Things to consider before telling someone:
- Is it safe? If you depend on someone for housing or money, or if they may react with violence or rejection, it may be wise to wait or have a back-up plan.
- Who is most likely to be supportive? Many people start with a trusted friend.
- How might you feel if their reaction is not what you hope?
- Do you have support in place, such as friends, community or a helpline?

The "Telling someone who I am" exercise in the Toolkit helps you plan who to tell and how.`,
      },
      {
        heading: 'Ways to come out',
        body: `There is no right way. Some options:
- Face to face, in a private, calm setting
- In a letter, message or email, which gives the other person time to react
- With a supportive friend present
- Casually, by mentioning a partner or using a word that describes you

It can help to prepare a few words, such as: "I want to share something important with you because I trust you. I am gay." You might also think about what you would like from them: "I would really like your support," or "Please keep this between us for now."

People's first reactions are not always their final ones. Some people need time to adjust.`,
      },
      {
        heading: 'If people react badly',
        body: `Sadly, some people react with rejection, criticism or hostility. This can be deeply painful, especially from family.

If this happens:
- Remember that their reaction says more about them than about you
- Lean on people who support you
- Give it time, if it feels safe; some people come round
- Set boundaries if you need to protect yourself
- Seek help urgently if you are made homeless, threatened or harmed. LGBTQ+ organisations can help with housing and safety

You deserve to be loved and accepted for who you are.`,
      },
      {
        heading: 'An example',
        body: `Tunde, 24, had known he was gay since his teens but grew up in a religious family and community where it was never talked about, except negatively. He felt lonely and anxious, and sometimes ashamed.

He first told a close friend at university, who hugged him and said it made no difference. Later, he joined an LGBTQ+ group for people of faith, where he met others navigating similar questions. He decided to come out to his sister first, who was supportive, and is taking his time with his parents. He says he feels less alone and more himself, even though some parts of his life are still complicated.

This is a composite example.`,
      },
      {
        heading: 'Minority stress and mental health',
        body: `LGBTQ+ people have higher rates of anxiety, depression, self-harm and substance use than the general population. Research shows this is largely due to minority stress: experiences of discrimination, rejection, hiding one's identity, and internalised negative messages.

Protective factors include supportive family and friends, connection to LGBTQ+ community, being able to be open where it is safe, and affirming healthcare. If you are struggling, it is not because of who you are; it is often a response to how you have been treated.`,
      },
      {
        heading: 'Common myths',
        body: `"Sexuality is a choice." Sexual orientation is not chosen.

"Bisexuality is just a phase." Bisexuality is a valid orientation, and many people identify as bisexual throughout life.

"Therapy can change sexual orientation." Conversion practices are harmful, ineffective and opposed by major health organisations.

"You have to come out to be happy." Many people choose when, whether and to whom to come out, depending on their circumstances and safety.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- You feel anxious, ashamed or low about your sexuality
- You are struggling with rejection or discrimination
- You want help planning whether or how to come out

Look for an LGBTQ+ affirming therapist, and consider LGBTQ+ helplines and community groups. If you are unsafe at home, LGBTQ+ organisations can help. If you have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Telling someone who I am', to: '/tools?tool=coming-out-plan' },
    talkPrompt: 'I am thinking about my sexuality and whether to come out.',
    faq: [
      { q: 'Do I have to come out?', a: 'No. Coming out is a personal choice. You decide who to tell, when, and whether to tell anyone, based on your safety and wellbeing.' },
      { q: 'How do I come out to my parents?', a: 'Consider whether it is safe, prepare a few words, choose a calm time or write a letter, and have support in place. First reactions are not always final ones.' },
    ],
    references: [
      'Meyer, I. H. (2003). Prejudice, social stress, and mental health in lesbian, gay, and bisexual populations. Psychological Bulletin, 129(5), 674 to 697.',
      'Ryan, C. et al. (2010). Family acceptance in adolescence and the health of LGBT young adults. Journal of Child and Adolescent Psychiatric Nursing, 23(4), 205 to 213.',
      'American Psychological Association (2021). Resolution on sexual orientation change efforts.',
    ],
  },
  {
    id: 'faith-and-doubt',
    category: 'identity-and-meaning',
    subtopic: 'Faith and meaning',
    title: 'Faith, doubt and spiritual struggles',
    summary: 'Faith can be a deep source of meaning and strength. Questions, doubts, or leaving a faith can also bring grief, guilt and fear. Whatever your path, your inner life deserves care.',
    minutes: 8,
    sections: [
      {
        heading: 'Faith and wellbeing',
        body: `For many people, faith or spirituality is a central part of life. It can offer meaning, community, hope, moral guidance and comfort in hard times. Research suggests that religious and spiritual practices are linked with better wellbeing for many people.

At the same time, faith can also be a source of struggle. People may wrestle with doubt, feel distant from God or their beliefs, feel guilt or fear, experience conflict between their faith and other parts of their identity, or decide to leave a faith community. These are sometimes called spiritual struggles, and they are common across all traditions.`,
      },
      {
        heading: 'Kinds of spiritual struggle',
        body: `People describe many different experiences:
- Doubt: questioning beliefs you once held firmly
- Feeling abandoned or punished by God after loss, illness or trauma
- Moral struggles: guilt, or conflict between your values and your actions
- Conflict with your community or leaders
- Tension between faith and sexuality, gender, relationships or other parts of identity
- Scrupulosity: obsessive fears of sinning or being impure, which can be a form of OCD
- Grief and loss of community after leaving a faith
- Religious trauma: harm from controlling, shaming or abusive religious environments

Struggles can lead to growth and deeper faith for some people. For others, they lead to a change or loss of faith. Both paths can be meaningful.`,
      },
      {
        heading: 'Things to try',
        body: `Give yourself permission to question. Doubt is part of many faith traditions, and many people of faith describe it as part of their journey.

Talk to someone you trust. This might be a faith leader, a friend in your community, or someone outside it. Choose someone who will listen without judgement.

Explore your values. What matters most to you, regardless of where your beliefs lead? The "Faith and values" exercise in the Toolkit can help.

Keep what helps. Practices like prayer, meditation, music, nature, community or service can be meaningful whatever your beliefs.

Be patient. Spiritual questions rarely resolve quickly. Allow yourself time.

Look after yourself if leaving a faith. Leaving can mean losing community, family relationships and a sense of certainty. Find new sources of connection, and allow yourself to grieve.`,
      },
      {
        heading: 'Religious trauma',
        body: `Some people experience harm in religious settings: being shamed, controlled, threatened with punishment, excluded, or abused. This can leave lasting effects, such as fear, guilt, anxiety, difficulty trusting, shame about the body or sexuality, and nightmares.

Religious trauma is not a reflection on faith in general, and many people heal while keeping a faith, while others heal by leaving. If you experienced abuse in a religious setting, you deserve support. Trauma-informed therapists who understand religious experiences can help.`,
      },
      {
        heading: 'Scrupulosity',
        body: `Scrupulosity is a form of OCD where people experience intrusive fears about sin, morality or impurity, and feel compelled to pray, confess, seek reassurance or avoid things to feel certain they are good. It can be very distressing, and is often mistaken for devotion.

Scrupulosity is treatable with CBT and exposure and response prevention, ideally with a therapist who respects your faith. Many faith leaders also recognise scrupulosity and can help.`,
      },
      {
        heading: 'An example',
        body: `Ruth, 34, grew up in a close religious community. After her brother died suddenly, she found herself angry at God and unable to pray. She felt guilty for her doubts and isolated, as she did not feel able to share them with others in her congregation.

She found a therapist who respected her faith and helped her explore her grief and anger without judgement. She also spoke with a chaplain who reassured her that many people of faith wrestle with doubt after loss. Over time, she found a different kind of faith, one that made room for questions. She still has doubts, but no longer feels ashamed of them.

This is a composite example.`,
      },
      {
        heading: 'Faith and therapy',
        body: `Some people worry that therapists will dismiss or challenge their faith. A good therapist respects your beliefs and values, and can help you draw on your faith as a resource where it helps. You can ask a therapist about their approach to faith before starting.

Some people prefer a therapist who shares their faith; others prefer someone outside it. Both are valid choices.`,
      },
      {
        heading: 'Common myths',
        body: `"Doubt means you have lost your faith." Doubt is part of many people's faith journeys.

"Therapy is against faith." Many therapists work respectfully with people of all faiths, and many faith communities support therapy.

"Leaving a faith is easy." Leaving can involve real grief, loss of community and identity, and deserves care.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Spiritual struggles are causing distress, anxiety or low mood
- You have experienced harm in a religious setting
- You have obsessive fears about sin or impurity
- You are grieving the loss of faith or community

A faith leader, chaplain or a therapist experienced in spiritual and religious issues can help. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Faith and values', to: '/tools?tool=faith-values' },
    talkPrompt: 'I am struggling with my faith and I want to talk about it.',
    faq: [
      { q: 'Is it normal to doubt your faith?', a: 'Yes. Doubt is common in many faith traditions and can be part of a spiritual journey. Talking with someone you trust can help.' },
      { q: 'What is religious trauma?', a: 'Religious trauma describes lasting harm from shaming, controlling or abusive religious environments, such as fear, guilt and difficulty trusting. Trauma-informed therapy can help.' },
    ],
    references: [
      'Exline, J. J. et al. (2014). The Religious and Spiritual Struggles Scale. Psychology of Religion and Spirituality, 6(3), 208 to 222.',
      'Pargament, K. I. (2007). Spiritually Integrated Psychotherapy. Guilford Press.',
      'Abramowitz, J. S. & Jacoby, R. J. (2014). Scrupulosity: a cognitive-behavioral analysis and implications for treatment. Journal of Obsessive-Compulsive and Related Disorders, 3(2), 140 to 149.',
      'Koenig, H. G. (2012). Religion, spirituality, and health: the research and clinical implications. ISRN Psychiatry, 2012, 278730.',
    ],
  },
  {
    id: 'between-two-cultures',
    category: 'identity-and-meaning',
    subtopic: 'Culture and race',
    title: 'Living between cultures',
    summary: 'Growing up with more than one culture can be a gift and a strain. You might feel pulled between expectations, or never quite at home in either. Your identity can hold both.',
    minutes: 7,
    sections: [
      {
        heading: 'What it is',
        body: `Many people live between cultures: children of immigrants, people who have moved countries, people of mixed heritage, those who grew up in one culture at home and another at school or work. Some describe themselves as bicultural or third culture.

Living between cultures can bring real richness: more than one language, broader perspectives, the ability to move between worlds, and deep connections to family history. It can also bring challenges, such as conflicting expectations, feeling you do not fully belong anywhere, and pressure to choose.`,
      },
      {
        heading: 'Common experiences',
        body: `People living between cultures often describe:
- Different expectations at home and outside, about family, career, relationships, independence or religion
- Feeling "too much" of one culture for some people and "not enough" for others
- Guilt about choices that go against family or cultural expectations
- Pressure to succeed, sometimes linked to the sacrifices parents made
- Losing a language, or feeling embarrassed about it
- Experiences of racism or exclusion
- Code-switching: changing how you speak or behave depending on who you are with
- Intergenerational conflict, when parents and children see things differently

These experiences are very common, and many people feel relieved to discover others share them.`,
      },
      {
        heading: 'Family and expectations',
        body: `Tensions with family are often at the heart of bicultural stress. Parents may hold strong hopes about education, careers, marriage or religion, often shaped by their own experiences and sacrifices. Children may want different things, or feel torn between loyalty and independence.

Both perspectives often come from love. It can help to understand your family's story: what they hoped for, what they lost, and what they fear. At the same time, you have the right to make choices about your own life.

Some people find a middle path; some make choices their families find difficult. Either way, open, respectful conversations, where possible, tend to help over time.`,
      },
      {
        heading: 'Things to try',
        body: `Name the tension. Write down the different expectations you feel and where they come from. The "Between two cultures" exercise in the Toolkit helps with this.

Think about what you value. What do you want to keep from each culture? What do you want to let go of? Your identity can include parts of both.

Find others who understand. Friends, community groups, or online spaces for people with similar backgrounds can reduce isolation.

Talk with family, at a calm time. Share your feelings, and try to understand theirs. You may not agree, but understanding can ease conflict.

Reconnect with roots if you want to. Learning a language, cooking family recipes, or learning about your history can strengthen your sense of belonging.

Allow yourself to be complex. You do not have to be fully one thing or another.`,
      },
      {
        heading: 'An example',
        body: `Mei, 26, grew up in a Chinese family in the UK. Her parents hoped she would study medicine, but she wanted to work in design. She felt guilty about disappointing them, and at school had often felt different from her friends. She sometimes felt she did not fully belong in either world.

In therapy, Mei explored her parents' story of migration and sacrifice, which helped her understand their hopes. She also explored what mattered to her. She told her parents, calmly, why she had chosen design and how much she valued their support. It took time, but they came to accept her choice. She now describes her mixed background as a strength.

This is a composite example.`,
      },
      {
        heading: 'Therapy and culture',
        body: `Some people worry that a therapist will not understand their culture, or will judge their family. It is reasonable to look for a therapist who is culturally aware, or who shares your background if that matters to you. A good therapist will be curious about your culture and values, and will not assume their own norms are right for you.

In some cultures, mental health is stigmatised, which can make seeking help harder. Many people find ways to seek support while respecting their family's values.`,
      },
      {
        heading: 'Common myths',
        body: `"You have to choose one culture." Many people hold more than one cultural identity at once.

"Disagreeing with family means rejecting your culture." You can value your culture and still make your own choices.

"Bicultural stress is just a phase." It can be a lifelong experience, though many people find ways to feel more settled.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Cultural conflict is causing significant distress or family breakdown
- You feel isolated or unsure where you belong
- You are facing pressure about marriage, career or religion that feels overwhelming

If you are being forced into marriage, threatened, or harmed for your choices, contact specialist services or emergency services. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Between two cultures', to: '/tools?tool=between-cultures' },
    talkPrompt: 'I feel caught between my family\'s culture and the culture I live in.',
    faq: [
      { q: 'What is bicultural stress?', a: 'Bicultural stress describes the strain of managing different cultural expectations, such as between home and school or work, and feeling you do not fully belong in either.' },
      { q: 'How do I handle conflict with my parents about cultural expectations?', a: 'Try to understand their hopes and fears, share your own feelings calmly, look for common ground, and remember you can value your culture while making your own choices.' },
    ],
    references: [
      'Berry, J. W. (1997). Immigration, acculturation, and adaptation. Applied Psychology, 46(1), 5 to 34.',
      'Benet-Martínez, V. & Haritatos, J. (2005). Bicultural identity integration (BII): components and psychosocial antecedents. Journal of Personality, 73(4), 1015 to 1050.',
      'Romero, A. J. & Roberts, R. E. (2003). Stress within a bicultural context for adolescents of Mexican descent. Cultural Diversity and Ethnic Minority Psychology, 9(2), 171 to 184.',
    ],
  },
  {
    id: 'racism-and-mental-health',
    category: 'identity-and-meaning',
    subtopic: 'Culture and race',
    title: 'Racism and your mental health',
    summary: 'Racism, whether open hostility or everyday slights, takes a real toll. Your reactions are valid. Naming what happened, finding support and protecting your energy all help.',
    minutes: 8,
    sections: [
      {
        heading: 'How racism affects wellbeing',
        body: `Racism includes individual acts of hostility, discrimination and violence, as well as everyday slights and structures that disadvantage people because of their race or ethnicity. Research consistently links experiences of racism with anxiety, depression, post-traumatic stress, poorer physical health, and difficulty sleeping.

Racism can affect people directly, and also through witnessing it happen to others, including in the news and online. Its effects can build up over time.

Reactions to racism are not overreactions. They are understandable responses to real harm.`,
      },
      {
        heading: 'Forms racism can take',
        body: `Racism can show up in many ways:
- Racial abuse, harassment or violence
- Discrimination in work, housing, education, healthcare or policing
- Microaggressions: everyday comments or actions that send demeaning messages, such as being asked where you are "really" from, having your name repeatedly mispronounced, or being assumed to be less capable
- Being stereotyped, ignored or treated with suspicion
- Feeling you must work twice as hard to be seen as equal
- Seeing your community portrayed negatively in media

Microaggressions can seem small individually, but their cumulative effect is significant, and they can be hard to name, which adds to the stress.`,
      },
      {
        heading: 'How it can feel',
        body: `After experiencing racism, people often describe:
- Anger, hurt, fear or shock
- Replaying what happened, and doubting whether you are overreacting
- Feeling exhausted, especially from constantly being on guard
- Feeling isolated, particularly if others dismiss your experience
- Loss of trust in institutions or people
- Racial trauma: symptoms similar to post-traumatic stress, such as hypervigilance, intrusive memories and avoidance, after racist events

Many people also feel pressure to stay calm or polite in response, to avoid being labelled angry or difficult. This can be draining.`,
      },
      {
        heading: 'Things to try',
        body: `Name it. Saying, "That was racism," to yourself or someone you trust can validate your experience and reduce self-doubt.

Talk to people who understand. Friends, family or community members who share your experiences can offer validation and solidarity.

Process what happened. Writing about an incident, or talking it through, can help. The "After a racist experience" exercise in the Toolkit helps you reflect on what happened and what you need.

Decide how to respond. You have choices: responding in the moment, reporting it, talking to HR, seeking legal advice, or choosing not to engage. All are valid, depending on your safety and energy.

Protect your energy. Limit exposure to distressing news and online content when you need to. You do not have to educate everyone.

Connect with culture and community. Pride in your identity, history and community can be a powerful source of strength.

Rest and care for yourself. Coping with racism is tiring. Rest, joy and connection matter.`,
      },
      {
        heading: 'An example',
        body: `Kwesi, 35, works in finance. For years, he experienced comments about his hair, being mistaken for junior staff, and being described as "aggressive" when he spoke up in meetings. He began to feel anxious before work, slept badly, and doubted himself.

He started talking to a group of Black colleagues, who shared similar experiences. It helped him realise he was not imagining things. He kept a record of incidents and raised concerns with HR. He also started therapy with a therapist who understood racial trauma, and made time for activities that restored him, like football and time with family. Things at work are not perfect, but he feels less alone and more able to protect himself.

This is a composite example.`,
      },
      {
        heading: 'Finding the right support',
        body: `Many people find it helpful to work with a therapist who understands racism and its effects. Some prefer a therapist who shares their racial or cultural background. It is reasonable to ask a therapist about their experience working with clients of colour and with racial trauma.

Some people have had experiences of racism within healthcare, which can make seeking help harder. You deserve care that takes your experiences seriously.`,
      },
      {
        heading: 'Common myths',
        body: `"Microaggressions are harmless." Research shows their cumulative effects can harm mental and physical health.

"Talking about racism makes it worse." Naming and talking about racism helps people feel validated and supported.

"You are being too sensitive." Reactions to racism are understandable responses to real harm.`,
      },
      {
        heading: 'For allies',
        body: `If someone shares an experience of racism with you:
- Listen, and believe them
- Avoid explaining it away or questioning whether it was really racism
- Ask what support they want
- Speak up when you witness racism, if it is safe
- Educate yourself, rather than relying on them to teach you`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support if:
- Experiences of racism are affecting your mood, sleep, work or relationships
- You have symptoms of racial trauma, such as hypervigilance or intrusive memories
- You need help responding to discrimination at work or elsewhere

Therapists experienced in racial trauma, community organisations and legal advice services can help. If you are in danger, call emergency services. If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    tryIt: { label: 'Open After a racist experience', to: '/tools?tool=after-racism' },
    talkPrompt: 'I have experienced racism and it is affecting me.',
    faq: [
      { q: 'How does racism affect mental health?', a: 'Experiences of racism are linked with anxiety, depression, post-traumatic stress, poor sleep and poorer physical health. Effects can build up over time.' },
      { q: 'What is racial trauma?', a: 'Racial trauma describes the psychological impact of racism, which can include hypervigilance, intrusive memories, avoidance and anxiety, similar to post-traumatic stress.' },
    ],
    references: [
      'Paradies, Y. et al. (2015). Racism as a determinant of health: a systematic review and meta-analysis. PLOS ONE, 10(9), e0138511.',
      'Williams, D. R., Lawrence, J. A. & Davis, B. A. (2019). Racism and health: evidence and needed research. Annual Review of Public Health, 40, 105 to 125.',
      'Carter, R. T. (2007). Racism and psychological and emotional injury: recognizing and assessing race-based traumatic stress. The Counseling Psychologist, 35(1), 13 to 105.',
      'Sue, D. W. et al. (2007). Racial microaggressions in everyday life. American Psychologist, 62(4), 271 to 286.',
    ],
  },
];

export const IDENTITY_REWRITES: Record<string, GuideRewrite> = {
  'who-am-i-right-now': {
    subtopic: 'Who you are',
    summary: 'Sometimes you lose track of who you are: after a breakup, a move, becoming a parent, leaving a job, or simply growing. Feeling lost is not a failure. It is often the start of knowing yourself better.',
    sections: [
      {
        heading: 'When you do not know who you are',
        body: `Many people go through times of feeling unsure about who they are. You might feel disconnected from your old self, unsure what you want, or as if you are playing a role. This can happen after big changes, such as a breakup, bereavement, leaving home, a new job or redundancy, becoming a parent, illness, retirement, or recovery from addiction. It can also happen gradually, as you grow and change.

Psychologists describe identity as something we keep building throughout life, not something fixed. Times of uncertainty, sometimes called identity transitions, are a normal part of that process.`,
      },
      {
        heading: 'How it can feel',
        body: `Feeling unsure about who you are can bring:
- A sense of emptiness or being lost
- Not knowing what you enjoy or want any more
- Feeling like you are going through the motions
- Comparing yourself with others who seem certain
- Anxiety about the future
- Grief for a past version of yourself, or a life you expected

Some people feel this briefly; for others, it lasts longer. If it comes with persistent low mood or feeling numb, it can be part of depression, which deserves support.`,
      },
      {
        heading: 'Why it happens',
        body: `Identity is built from many things: relationships, work, roles, values, beliefs, interests, culture and community. When one of these changes or is lost, it can shake your whole sense of self. For example, someone who was a partner, a parent of young children, or a professional may feel lost when that role changes.

Sometimes, people realise they have been living according to other people's expectations, and begin to wonder what they actually want. This can feel unsettling, but it is also an opportunity.`,
      },
      {
        heading: 'Things to try',
        body: `Be patient. Not knowing is uncomfortable, but it is a stage, not a permanent state.

Look at your values. Values are what matter most to you: kindness, creativity, honesty, adventure, family. They can guide you even when everything else feels uncertain. The "Who I am, at my pace" exercise in the Toolkit can help you reflect.

Notice what gives you energy. Pay attention to moments when you feel interested, absorbed or alive. These are clues.

Try new things. Identity often grows through doing. Small experiments, such as a class, a new route, or a conversation with someone different, can reveal new parts of yourself.

Reconnect with old parts of you. What did you love as a child or before life got busy? Some of those interests may still matter.

Talk it through. Friends, family or a therapist can reflect back what they see in you, and help you make sense of change.

Write. Journaling about who you were, who you are, and who you hope to become can bring clarity.`,
      },
      {
        heading: 'An example',
        body: `Sophie, 52, felt lost after her youngest child left home and she took early retirement. For years her days had been organised around work and family, and suddenly she did not know what to do or who she was without those roles.

She started by writing down what she valued and what she used to love. She rediscovered painting, something she had given up in her twenties, and joined a local art class. She also began volunteering. It took months, and she still has days of feeling unsure, but she describes this stage as a chance to meet herself again.

This is a composite example.`,
      },
      {
        heading: 'Identity and difference',
        body: `For some people, questions about identity are linked to gender, sexuality, culture, faith, neurodivergence, disability or race. Discovering or claiming these parts of yourself can bring both relief and challenge. The Library has reads on many of these topics.

Whatever your questions, you get to explore them at your own pace, and you do not owe anyone a final answer.`,
      },
      {
        heading: 'Common myths',
        body: `"By adulthood, you should know who you are." Identity keeps developing throughout life.

"Feeling lost means something is wrong with you." It is often a sign of change and growth.

"You need to find your one true self." Many people find that identity has many parts, and can change over time.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider talking to a therapist if:
- Feeling lost is affecting your mood, sleep or daily life
- You feel numb, hopeless or empty for weeks at a time
- You are struggling with a major life change

If you feel unsafe or have thoughts of ending your life, please use Get help now.`,
      },
    ],
    extraReferences: [
      'Erikson, E. H. (1968). Identity: Youth and Crisis. Norton.',
      'McAdams, D. P. & McLean, K. C. (2013). Narrative identity. Current Directions in Psychological Science, 22(3), 233 to 238.',
    ],
  },
};

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'sexuality-and-coming-out': [
    {
      heading: 'Coming out later in life',
      body: `Some people come to understand their sexuality, or feel able to act on it, later in life: after a long marriage, after children, or after years of keeping it hidden. This can bring relief and joy, but also grief for lost years, worry about hurting a partner or children, and uncertainty about where to start.

It can help to take things slowly, find others who have had similar experiences, and get support for both yourself and your family. Many people describe coming out later as painful but ultimately freeing. It is never too late to live honestly.`,
    },
    {
      heading: 'Finding community',
      body: `Connection with other LGBTQ+ people can be a powerful source of support, validation and joy. Options include local LGBTQ+ groups, sports clubs, faith groups, online communities, Pride events and support groups for specific identities or ages.

If you live somewhere without much visible community, online spaces can help, though it is wise to look for ones that are well moderated. Community can help you feel less alone and more confident in who you are.`,
    },
  ],
  'faith-and-doubt': [
    {
      heading: 'When faith and identity collide',
      body: `Some people feel caught between their faith and other parts of who they are, such as their sexuality, gender, relationships or choices. This can bring deep inner conflict, fear of losing community or family, and guilt.

There is no single answer. Some people find affirming communities within their tradition; some reinterpret their beliefs; some hold both with tension; some leave. Many faith traditions now have affirming groups and leaders. It can help to talk with people who have walked a similar path, and with a therapist who respects both your faith and your identity.`,
    },
    {
      heading: 'Grief after leaving',
      body: `Leaving a faith can involve many losses at once: beliefs that gave life meaning, rituals, community, a sense of certainty, and sometimes relationships with family and friends. People often feel grief, fear, anger, loneliness and relief, sometimes all together.

Allow yourself to grieve. Look for new sources of meaning and connection, such as community groups, values-based activities, or others who have left similar communities. Some people find their way back to faith in a new form later; others build meaning in other ways. Both are valid.`,
    },
  ],
  'between-two-cultures': [
    {
      heading: 'Language and belonging',
      body: `Language is often closely tied to identity. Some people grow up speaking their family's language fluently; others lose it, or understand but cannot speak it. This can bring shame, a sense of disconnection from relatives, or feeling like an outsider in your family's community.

It is never too late to learn or relearn a language, and even small steps, like learning phrases to speak with grandparents, can strengthen connection. It is also okay if language is not a part of your identity in the same way. Belonging comes in many forms.`,
    },
    {
      heading: 'Mixed heritage',
      body: `People of mixed heritage may feel they do not fully belong to any one group, be asked repeatedly about their background, or have their identity questioned by others. They may also feel pressure to choose one identity over another.

You get to define your own identity. Some people of mixed heritage identify with one group, some with several, some with a mixed identity. Connecting with others of mixed heritage, and learning about each part of your background, can help you feel more settled.`,
    },
  ],
  'racism-and-mental-health': [
    {
      heading: 'Racism at work',
      body: `Workplaces are a common setting for racism, from overt discrimination to being overlooked for promotion, stereotyped, or excluded. This can affect confidence, career progression and mental health.

Steps that can help:
- Keep a written record of incidents, with dates, details and witnesses
- Find allies, such as colleagues or employee networks
- Raise concerns with your manager, HR or a union representative
- Seek advice from legal or employment advice services if needed

You have a right to be treated fairly at work.`,
    },
    {
      heading: 'Talking with children about racism',
      body: `Parents of children of colour often face the difficult task of preparing them for racism, while protecting their self-esteem. It can help to:
- Talk openly, in age-appropriate ways, about race and racism
- Celebrate your child's culture, history and identity
- Listen and believe them when they share experiences
- Help them name racism and know it is not their fault
- Work with schools to address incidents

Pride in identity and supportive relationships are important protective factors.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_9) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}

const whoAmI = IDENTITY_REWRITES['who-am-i-right-now'];
const whoAt = whoAmI.sections.findIndex((s) => s.heading === 'When to look for more support');
whoAmI.sections.splice(whoAt, 0, {
  heading: 'When identity is tied to a role',
  body: `Many people build much of their identity around one role: a job, being a parent, a partner, an athlete, a carer. When that role changes or ends, it can feel like losing yourself.

It helps to notice which parts of that role you valued, such as helping others, being skilled, being needed or being part of a team, and to look for other ways to meet those needs. A former athlete might coach; a retired teacher might volunteer; a parent whose children have left home might reconnect with old interests or friendships. Your role was part of you, but it was never all of you.`,
});
