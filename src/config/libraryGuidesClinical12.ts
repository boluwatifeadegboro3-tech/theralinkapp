import type { LibraryGuide } from './libraryGuides';

/**
 * Batch 12: suicidal thoughts and crisis. Written to safe messaging
 * guidance: no methods or detail, language such as "died by suicide", hope
 * and recovery stated plainly, and every read routes to human help first.
 * These reads support, and never replace, crisis services.
 */

const NOW = `If you might act on thoughts of ending your life, or you are not safe right now, please call emergency services or go to your nearest emergency department. You can also use Get help now to reach a crisis line and talk to a person straight away. You do not have to be sure you are "bad enough" to call.`;

export const CLINICAL_GUIDES_12: LibraryGuide[] = [
  {
    id: 'suicidal-thoughts',
    category: 'emotions',
    subtopic: 'Suicidal thoughts and crisis',
    title: 'When you are having thoughts of suicide',
    summary: 'If you are thinking about ending your life, you are not alone, and you deserve help right now. These thoughts are a sign of how much pain you are in, not of who you are. They can pass, and people do get through this.',
    minutes: 7,
    sections: [
      { heading: 'If you are in danger now', body: NOW },
      {
        heading: 'You are not alone',
        body: `Many people have thoughts of suicide at some point in their lives. Sometimes the thoughts are fleeting: wishing you could disappear, or not wake up. Sometimes they are stronger, with a sense that you cannot go on. Both deserve care.

Suicidal thoughts usually come when pain feels unbearable and there seems to be no way out. Depression, loss, trauma, debt, relationship breakdown, illness, isolation, shame and exhaustion can all narrow the mind until ending your life seems like the only option. That narrowing is part of the pain. It is not the truth about your future.

Most people who have felt like this, including those who have come close to acting, go on to feel differently. Help works.`,
      },
      {
        heading: 'Getting through the next few hours',
        body: `When the thoughts are strong, focus only on getting through the next few minutes and hours, not the rest of your life.

- Tell someone now. Call or text a crisis line, a friend, a family member, or anyone you trust. You can say: "I am having thoughts of ending my life and I need help."
- Put distance between yourself and anything you might use to harm yourself. Ask someone to hold things for you, or go somewhere else.
- Do not be alone if you can help it. Go to where other people are, or ask someone to come to you.
- Avoid alcohol and drugs, which make acting on thoughts more likely.
- Delay. Promise yourself you will not act today. Intense feelings rise and fall, even when they seem permanent.
- Use your safety plan if you have one. If not, the "Safety plan" exercise in the Toolkit can help you make one, ideally with someone you trust.`,
      },
      {
        heading: 'Talking to someone',
        body: `Reaching out can feel impossible. You might worry about being a burden, being judged, or what will happen. These worries are understandable, and often part of how you are feeling.

Crisis line workers are trained to listen without judgement. They will not be shocked, and they want to hear from you. A GP or mental health professional can also help, including on the same day if you tell them it is urgent.

If talking feels too hard, many services offer text or online chat. You can also show someone this page, or write down how you feel and hand it to them.`,
      },
      {
        heading: 'Why the thoughts can feel so convincing',
        body: `When you are in deep pain, your mind tends to focus on what is wrong and filter out what might help. Thoughts like "nothing will ever change", "everyone would be better off without me", or "I cannot bear this any longer" can feel like facts.

These thoughts are symptoms of distress, not accurate predictions. People who love you would not be better off. Situations that feel hopeless do change, often in ways no one could predict. Pain that feels permanent eases with time and support.`,
      },
      {
        heading: 'What help can look like',
        body: `Depending on what you need, help might include:
- Talking to a crisis line, in the moment
- Same-day help from your GP or an urgent mental health service
- A crisis team that can visit or call you at home
- Talking therapy, which can help with the pain underneath, such as depression, trauma or relationship difficulties
- Medication for depression, anxiety or other conditions
- Practical help with debt, housing, work or legal problems
- Support groups and peer support from people who have been through similar experiences

You can ask for help more than once, and try different kinds of support until you find what works.`,
      },
      {
        heading: 'An example',
        body: `Ravi, 33, lost his job and his relationship in the same month. He stopped sleeping, drank more, and began to feel that his family would be better off without him. One night, the thoughts became very strong. He remembered a crisis number a friend had shared, and called it.

The person who answered listened, helped him through the night, and encouraged him to see his GP the next day. His GP referred him to an urgent mental health team, and he started therapy and treatment for depression. He also got debt advice. Months later, he says he is grateful he made that call, and that the feeling that nothing could change turned out to be wrong.

This is a composite example.`,
      },
      {
        heading: 'After the crisis passes',
        body: `When the most intense feelings ease, it is important to keep getting support, as thoughts can return. Things that help include:
- Making or updating a safety plan
- Seeing your GP or a therapist about what led to the crisis
- Telling a few trusted people, so you are not carrying this alone
- Noticing early warning signs, such as poor sleep, withdrawing or drinking more
- Building reasons for living: people, pets, plans, values and small things you look forward to`,
      },
      {
        heading: 'When to look for more support',
        body: `Please talk to someone today if you are having thoughts of suicide, however strong or weak they feel. Call emergency services or use Get help now if you are in danger. You deserve support, and things can get better.`,
      },
    ],
    tryIt: { label: 'Open Safety plan', to: '/tools?tool=crisis-plan' },
    talkPrompt: 'I have been having thoughts of ending my life.',
    faq: [
      { q: 'What should I do if I am having suicidal thoughts?', a: 'Tell someone now: a crisis line, a friend, or emergency services if you are in danger. Put distance between yourself and anything you could use to harm yourself, avoid alcohol and drugs, and do not stay alone.' },
      { q: 'Do suicidal thoughts go away?', a: 'Yes, for most people the intensity eases with time and support. Many people who have felt suicidal go on to live lives they value.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Self-harm: assessment, management and preventing recurrence (NG225).',
      'Stanley, B. & Brown, G. K. (2012). Safety planning intervention: a brief intervention to mitigate suicide risk. Cognitive and Behavioral Practice, 19(2), 256 to 264.',
      'O\'Connor, R. C. & Kirtley, O. J. (2018). The integrated motivational-volitional model of suicidal behaviour. Philosophical Transactions of the Royal Society B, 373(1754), 20170268.',
      'World Health Organization (2021). Live life: an implementation guide for suicide prevention in countries.',
    ],
  },
  {
    id: 'making-a-safety-plan',
    category: 'emotions',
    subtopic: 'Suicidal thoughts and crisis',
    title: 'Making a safety plan',
    summary: 'A safety plan is a short, personal list of steps to help you stay safe when things get very hard. It is best written when you are calmer, ideally with someone you trust, and kept somewhere easy to reach.',
    minutes: 6,
    sections: [
      { heading: 'If you are in danger now', body: NOW },
      {
        heading: 'What a safety plan is',
        body: `A safety plan is a written list of things you can do, and people you can contact, when you are in crisis or having thoughts of suicide or self-harm. It is designed for the moments when it is hardest to think clearly.

Safety planning is recommended by mental health services worldwide and has good evidence. It does not replace professional help, but it can help you get through the hardest moments and reach that help.

Anyone can make one, whether or not they are currently in crisis.`,
      },
      {
        heading: 'What to include',
        body: `A safety plan usually has these steps, used in order:

1. My warning signs. Thoughts, feelings, situations or behaviours that tell you a crisis may be building, such as not sleeping, withdrawing, or thinking "what is the point".

2. Things I can do on my own. Activities that calm or distract you, such as a walk, music, a shower, a familiar show, or holding something comforting.

3. People and places that can take my mind off things. Friends or places where you can be around others without having to talk about how you feel.

4. People I can ask for help. Names and numbers of people you can tell that you are struggling.

5. Professionals and services. Your GP, therapist, mental health team, crisis lines and emergency numbers.

6. Making my space safer. Steps to put distance between yourself and anything you might use to harm yourself, for example asking someone to hold things for you.

7. My reasons for living. People, pets, hopes, values or small things that matter to you.`,
      },
      {
        heading: 'Tips for making it work',
        body: `Write it when you are calmer. It is hard to think clearly in a crisis, so prepare in advance.

Use your own words. A plan written in your language is easier to use.

Be specific. "Call Sam on this number" works better than "talk to a friend".

Make it easy to find. Keep it on your phone, in your wallet, by your bed, or in the Toolkit.

Share it. Give a copy to someone you trust, and to your therapist or care team if you have one.

Practise it. Read it through now and then, so you remember it when you need it.

Update it. Change it as your life, contacts and needs change.

The "Safety plan" exercise in the Toolkit walks you through each step.`,
      },
      {
        heading: 'An example',
        body: `Nadia, 22, had been through several crises and found it hard to remember what helped when she was at her lowest. With her therapist, she wrote a safety plan. Her warning signs were staying in bed all day and stopping replying to messages. Things that helped were a cold shower, walking her dog and a specific playlist. She listed her sister and best friend, her therapist, and a crisis line.

She kept the plan on her phone's lock screen and gave her sister a copy. A few months later, during a very hard night, she worked through the steps, called her sister, and got through until morning, when she contacted her therapist.

This is a composite example.`,
      },
      {
        heading: 'For people supporting someone',
        body: `If you are supporting someone who has thoughts of suicide or self-harm, you can help them make a safety plan. Sit with them, ask gentle questions about each step, and let them use their own words. Offer to be one of the people they can contact, and make sure you know what to do if they reach out.

If they are in immediate danger, call emergency services.`,
      },
      {
        heading: 'Common myths',
        body: `"A safety plan is a promise not to harm yourself." It is a set of tools and contacts, not a contract.

"You only need one if you are suicidal now." A plan made in calmer times is often the most useful.

"It replaces professional help." A safety plan works alongside professional support.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are struggling with thoughts of suicide or self-harm, please talk to your GP, a mental health professional or a crisis line, as well as making a plan. If you are in danger, call emergency services or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Safety plan', to: '/tools?tool=crisis-plan' },
    talkPrompt: 'I want to make a safety plan.',
    faq: [
      { q: 'What should be in a suicide safety plan?', a: 'Warning signs, things you can do alone, people and places for distraction, people to ask for help, professional and crisis contacts, steps to make your space safer, and your reasons for living.' },
      { q: 'Do safety plans work?', a: 'Research shows safety planning is linked with reduced suicidal behaviour and more engagement with care. It works best alongside professional support.' },
    ],
    references: [
      'Stanley, B. & Brown, G. K. (2012). Safety planning intervention: a brief intervention to mitigate suicide risk. Cognitive and Behavioral Practice, 19(2), 256 to 264.',
      'Stanley, B. et al. (2018). Comparison of the safety planning intervention with follow-up vs usual care of suicidal patients treated in the emergency department. JAMA Psychiatry, 75(9), 894 to 900.',
      'Nuij, C. et al. (2021). Safety planning-type interventions for suicide prevention: meta-analysis. British Journal of Psychiatry, 219(2), 419 to 426.',
    ],
  },
  {
    id: 'supporting-someone-suicidal',
    category: 'emotions',
    subtopic: 'Suicidal thoughts and crisis',
    title: 'When you are worried someone is suicidal',
    summary: 'If you are worried someone might be thinking about ending their life, asking them directly is one of the most helpful things you can do. You do not need the perfect words. Listening and helping them reach support can save a life.',
    minutes: 7,
    sections: [
      {
        heading: 'If someone is in danger now',
        body: `If someone has harmed themselves, has a plan and the means to act, or you believe they are in immediate danger, call emergency services straight away. Stay with them if it is safe to do so, and remove anything they might use to harm themselves if you can do so safely. You can also use Get help now to reach a crisis line for advice.`,
      },
      {
        heading: 'Signs someone may be struggling',
        body: `There is no definite list, but warning signs can include:
- Talking about wanting to die, being a burden, or having no reason to live
- Saying goodbye, giving away possessions, or putting affairs in order
- Withdrawing from friends and activities
- Big changes in mood, sleep or eating
- Drinking or using drugs more
- Seeming hopeless, trapped, or in unbearable pain
- Sudden calm after a period of distress
- Recent losses, such as a relationship, job, or someone close dying by suicide

Sometimes there are no obvious signs. Trust your instincts if you are worried.`,
      },
      {
        heading: 'Asking about suicide',
        body: `Many people fear that asking about suicide might put the idea in someone's head. Research shows that it does not. Asking directly often brings relief, and shows the person they can talk honestly.

You could say:
- "I have noticed you have seemed really low lately. Are you thinking about suicide?"
- "Sometimes when people feel like you do, they think about ending their life. Is that happening for you?"

Use the word suicide clearly. Vague questions like "you are not going to do anything silly, are you?" make it harder for someone to be honest.

The "Asking someone if they are okay" exercise in the Toolkit helps you prepare.`,
      },
      {
        heading: 'If they say yes',
        body: `Stay calm, and listen.
- Thank them for telling you
- Let them talk, without interrupting, judging or trying to fix everything
- Take them seriously
- Avoid promising to keep it secret; you may need to involve others to keep them safe
- Ask if they have thought about how or when, and whether they have access to means. This helps you understand the level of risk
- Help them make the environment safer
- Help them contact support: a crisis line, their GP, a mental health service, or emergency services if they are in danger
- Offer to make the call with them, or go with them
- If you can, stay with them or arrange for someone else to

You are not expected to be their therapist. Your role is to listen, keep them as safe as possible, and connect them to help.`,
      },
      {
        heading: 'Things to avoid',
        body: `- Telling them they have so much to live for, or that others have it worse
- Arguing about whether suicide is right or wrong
- Showing shock or anger
- Leaving them alone if they are at immediate risk
- Trying to handle it all yourself

Even if you say something clumsy, showing that you care and want to help is what matters most.`,
      },
      {
        heading: 'An example',
        body: `Kate noticed her friend Leo had been withdrawn for weeks, had stopped answering messages, and had made a comment about everyone being better off without him. She was frightened of making things worse, but asked him directly: "Are you thinking about suicide?"

Leo was quiet, then said yes. Kate listened, told him she was glad he had told her, and asked if he would call a crisis line with her. They called together, and the next day she went with him to his GP. Leo later said that her question was the moment he felt someone really saw him.

This is a composite example.`,
      },
      {
        heading: 'Looking after yourself',
        body: `Supporting someone who is suicidal can be frightening and exhausting. You may feel anxious, responsible or overwhelmed. These feelings are normal.

Share the load with others, such as family, friends or professionals. Talk to someone about how you are feeling. Remember that you are not responsible for another person's choices, and that you are doing something important by caring. Crisis lines also support people who are worried about someone else.`,
      },
      {
        heading: 'Common myths',
        body: `"Asking about suicide puts the idea in someone's head." Asking directly does not increase risk and can help.

"People who talk about suicide will not do it." Many people who die by suicide have talked about it. Always take it seriously.

"If someone is determined, nothing can help." Suicidal crises often pass, and support can make a real difference.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you are worried about someone, talk to a crisis line, their GP, or a mental health service for advice. If they are in immediate danger, call emergency services. If you are struggling yourself, please reach out for support too.`,
      },
    ],
    tryIt: { label: 'Open Asking someone if they are okay', to: '/tools?tool=ask-someone' },
    talkPrompt: 'I am worried that someone I know might be suicidal.',
    faq: [
      { q: 'Does asking someone about suicide make it more likely?', a: 'No. Research shows asking directly does not increase suicidal thoughts and can bring relief and open the door to help.' },
      { q: 'What do I say to someone who is suicidal?', a: 'Ask directly, listen without judgement, take them seriously, help make their surroundings safer, and help them contact a crisis line, GP or emergency services.' },
    ],
    references: [
      'Dazzi, T. et al. (2014). Does asking about suicide and related behaviours induce suicidal ideation? What is the evidence? Psychological Medicine, 44(16), 3361 to 3363.',
      'Blades, C. A. et al. (2018). The benefits and risks of asking research participants about suicide: a meta-analysis. PLOS ONE, 13(10), e0205483.',
      'World Health Organization (2014). Preventing suicide: a global imperative.',
      'Mann, J. J. et al. (2021). Improving suicide prevention through evidence-based strategies: a systematic review. American Journal of Psychiatry, 178(7), 611 to 624.',
    ],
  },
  {
    id: 'after-a-suicide-attempt',
    category: 'emotions',
    subtopic: 'Suicidal thoughts and crisis',
    title: 'After a suicide attempt',
    summary: 'The days and weeks after a suicide attempt can bring a confusing mix of feelings for you and the people around you. Recovery is possible, and the right support makes the time after an attempt safer.',
    minutes: 7,
    sections: [
      { heading: 'If you are in danger now', body: NOW },
      {
        heading: 'How you might feel',
        body: `After a suicide attempt, people describe many different feelings:
- Relief at being alive, or disappointment
- Shame, guilt or embarrassment
- Exhaustion, numbness or confusion
- Fear about what happens next
- Anger, at yourself or others
- Worry about how family and friends will react
- A sense that things need to change

All of these are understandable. There is no right way to feel, and feelings may change from day to day. The time after an attempt is a period when extra support matters most, because risk can remain higher for a while.`,
      },
      {
        heading: 'Getting the right support',
        body: `After an attempt, you should be offered a mental health assessment and follow-up care. This might include:
- A follow-up appointment within a few days
- A safety plan made together with a professional
- Treatment for what led to the crisis, such as depression, trauma, substance use or a specific life crisis
- Talking therapy
- Help with practical problems

If you are not offered follow-up, or it is not happening, ask your GP or the service you saw. You deserve ongoing care. If at any point you feel unsafe, use your safety plan, call a crisis line or emergency services, or use Get help now.`,
      },
      {
        heading: 'Things that can help',
        body: `Make or update your safety plan. The "Safety plan" exercise in the Toolkit can help, ideally with someone you trust or a professional.

Keep your space safer. Ask someone to help you put distance between yourself and anything you might use to harm yourself.

Tell a few trusted people. You do not have to tell everyone, but having some people who know can help you feel less alone and get support quickly.

Take things one day at a time. Focus on small, manageable steps: eating, sleeping, a short walk, talking to someone.

Look at what led to the crisis. With support, understanding what was happening can help you make changes and spot warning signs in future.

Be patient with yourself. Recovery is not always straightforward. Hard days do not mean you are going backwards.

Connect with others who understand. Peer support groups for people who have survived suicide attempts can reduce shame and isolation.`,
      },
      {
        heading: 'Talking to family and friends',
        body: `The people around you may feel frightened, sad, guilty, angry or confused. They might watch you closely, or avoid talking about it. You might feel pressure to reassure them.

It can help to:
- Let them know what kind of support helps you, such as company, practical help or space
- Share your safety plan with one or two people
- Be honest about how you are feeling, as much as you can
- Encourage them to get support for themselves too

Rebuilding trust and closeness can take time on both sides.`,
      },
      {
        heading: 'An example',
        body: `Chris, 29, survived a suicide attempt after months of untreated depression and a relationship breakdown. In hospital, he felt ashamed and worried about facing his family. A mental health nurse met with him, and they made a safety plan together. He was referred to a crisis team, who visited him at home for two weeks, then to a therapist.

At first, his parents checked on him constantly, which felt suffocating. With his therapist's help, he talked to them about what he needed. He joined a peer support group for attempt survivors, where he felt understood for the first time. A year later, he describes his life as slowly rebuilding, with more good days than bad.

This is a composite example.`,
      },
      {
        heading: 'For family and friends',
        body: `If someone close to you has attempted suicide:
- Let them know you care and are glad they are alive
- Listen without judgement, and avoid blame
- Ask how you can help, rather than assuming
- Help keep their space safer, if they agree
- Know their safety plan and what to do in a crisis
- Encourage and support follow-up care
- Look after yourself, and get support for your own feelings

Many organisations offer support for families after a suicide attempt.`,
      },
      {
        heading: 'Common myths',
        body: `"A suicide attempt was just a cry for help." Every attempt is serious and a sign of deep pain that deserves care.

"Once someone has attempted, they will always be at risk." Many people who survive an attempt go on to recover and live meaningful lives, especially with support.

"Talking about the attempt will make things worse." Talking openly, with care, usually helps.`,
      },
      {
        heading: 'When to look for more support',
        body: `Keep in contact with your GP, mental health team or therapist after an attempt. If you feel unsafe, use your safety plan, call a crisis line or emergency services, or use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Safety plan', to: '/tools?tool=crisis-plan' },
    talkPrompt: 'I recently attempted suicide and I am trying to make sense of things.',
    faq: [
      { q: 'What support should I get after a suicide attempt?', a: 'You should be offered an assessment, a safety plan, follow-up within days, and treatment for what led to the crisis. Ask your GP or service if this is not happening.' },
      { q: 'How can I support someone after a suicide attempt?', a: 'Show you care, listen without judgement, ask how to help, know their safety plan, encourage follow-up care, and look after yourself too.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Self-harm: assessment, management and preventing recurrence (NG225).',
      'Chung, D. T. et al. (2017). Suicide rates after discharge from psychiatric facilities: a systematic review and meta-analysis. JAMA Psychiatry, 74(7), 694 to 702.',
      'Stanley, B. et al. (2018). Comparison of the safety planning intervention with follow-up vs usual care of suicidal patients treated in the emergency department. JAMA Psychiatry, 75(9), 894 to 900.',
    ],
  },
  {
    id: 'bereaved-by-suicide',
    category: 'grief',
    subtopic: 'Grief and loss',
    title: 'When someone you love has died by suicide',
    summary: 'Losing someone to suicide brings grief unlike any other, often tangled with shock, questions, guilt and anger. You are not to blame, and you do not have to carry this alone.',
    minutes: 8,
    sections: [
      {
        heading: 'If you are struggling right now',
        body: `People bereaved by suicide sometimes have thoughts of suicide themselves. If you are having thoughts of ending your life, please tell someone today and use Get help now. If you are in danger, call emergency services.`,
      },
      {
        heading: 'A different kind of grief',
        body: `Grief after suicide shares much with other grief, but often has particular features:
- Shock and disbelief, especially if the death was unexpected
- Searching for reasons, and asking "why?" over and over
- Guilt, and replaying what you might have done differently
- Anger at the person, at services, at yourself or others
- Feeling rejected or abandoned
- Shame or stigma, and not knowing what to tell people
- Trauma, especially if you found the person or witnessed something distressing
- Relief, if the person had been suffering for a long time, followed by guilt about that relief

All of these are normal responses. Grief after suicide can be intense and long-lasting, and it does not follow a neat timeline.`,
      },
      {
        heading: 'Guilt and "why?"',
        body: `It is very common to search for reasons and to blame yourself. You might go over conversations, signs you think you missed, or things you wish you had said.

Suicide is usually the result of many complex factors, including illness, pain and circumstances, coming together. People in suicidal crisis often hide how they feel, even from those closest to them. Hindsight makes things seem clearer than they were.

You may never have all the answers. Many people find that, over time, the question changes from "why?" to "how do I live with this?"`,
      },
      {
        heading: 'Things that can help',
        body: `Accept support. Let people help with practical things, such as meals, paperwork, childcare or company.

Talk about the person. Saying their name and sharing memories can help, even when it is painful.

Find others who understand. Support groups for people bereaved by suicide can be especially helpful, because others will not be shocked by your feelings.

Decide what to tell people. You do not have to share details. A simple phrase, such as "they died by suicide" or "they died suddenly", can be enough.

Look after your body. Grief is exhausting. Try to eat, rest and move a little.

Be gentle with yourself. There is no right way to grieve. Allow yourself good moments without guilt.

Plan for hard days. Anniversaries, birthdays and holidays can be particularly painful. Plan ahead for how to mark or get through them.

Writing a letter to the person can help some people express what they did not get to say. The "Letter to someone I miss" exercise in the Toolkit can help.`,
      },
      {
        heading: 'Trauma after suicide loss',
        body: `If you found the person or saw distressing things, you may experience trauma symptoms, such as intrusive images, nightmares, feeling on edge, or avoiding reminders. These are common, and they deserve support. Trauma-focused therapies can help.

Please seek professional help if these symptoms persist or are affecting daily life.`,
      },
      {
        heading: 'An example',
        body: `Priya's brother died by suicide when he was 28. She had spoken to him the week before and thought he seemed fine. For months, she replayed their last conversation, blamed herself for not noticing, and felt angry at him for leaving. She found it hard to tell people what had happened and avoided friends.

A colleague told her about a support group for people bereaved by suicide. At first she was nervous, but hearing others describe the same questions and guilt helped her feel less alone. She also saw a bereavement counsellor. She still misses her brother every day, but she has found ways to remember his life, not only his death.

This is a composite example.`,
      },
      {
        heading: 'Children and young people',
        body: `Children and young people bereaved by suicide need honest, age-appropriate information, reassurance that it was not their fault, and space to ask questions and share feelings. They may express grief through behaviour, play or physical symptoms. Keep routines where possible, let school know, and seek specialist support for bereaved children if needed.`,
      },
      {
        heading: 'Common myths',
        body: `"You should have seen it coming." Many people in suicidal crisis hide their feelings, and signs are often only clear in hindsight.

"You should be over it by now." Grief after suicide can last a long time and has no timetable.

"Talking about it will make it worse." Talking about the person and the loss usually helps.`,
      },
      {
        heading: 'When to look for more support',
        body: `Consider support from a bereavement service, a suicide bereavement support group, or a therapist, especially if grief or trauma is overwhelming or lasting. If you are having thoughts of suicide yourself, please tell someone and use Get help now.`,
      },
    ],
    tryIt: { label: 'Open Letter to someone I miss', to: '/tools?tool=letter-someone-you-miss' },
    talkPrompt: 'Someone I love died by suicide and I am struggling.',
    faq: [
      { q: 'Is it normal to feel guilty after a suicide?', a: 'Yes. Guilt and searching for reasons are very common. Suicide usually results from many complex factors, and people in crisis often hide how they feel.' },
      { q: 'Where can I get support after losing someone to suicide?', a: 'Suicide bereavement support groups, bereavement counsellors, your GP and crisis lines can all help. Many people find support groups especially helpful.' },
    ],
    references: [
      'Pitman, A. et al. (2014). Effects of suicide bereavement on mental health and suicide risk. The Lancet Psychiatry, 1(1), 86 to 94.',
      'Andriessen, K. et al. (2019). Effectiveness of interventions for people bereaved through suicide: a systematic review of controlled studies of grief, psychosocial and suicide-related outcomes. BMC Psychiatry, 19, 49.',
      'Jordan, J. R. & McIntosh, J. L. (2011). Grief After Suicide: Understanding the Consequences and Caring for the Survivors. Routledge.',
    ],
  },
  {
    id: 'what-happens-in-a-crisis',
    category: 'emotions',
    subtopic: 'Suicidal thoughts and crisis',
    title: 'Getting help in a mental health crisis',
    summary: 'Knowing what crisis support exists, and what happens when you reach out, can make it easier to ask for help when you or someone you love needs it.',
    minutes: 6,
    sections: [
      { heading: 'If you are in danger now', body: NOW },
      {
        heading: 'What a mental health crisis is',
        body: `A mental health crisis is when someone feels they cannot cope, or is at risk of harming themselves or others. It might involve thoughts of suicide, self-harm, extreme distress, panic, losing touch with reality, or feeling completely overwhelmed.

You do not need a diagnosis to be in crisis, and you do not have to be at the point of harming yourself to ask for help. If you feel you need urgent support, that is reason enough.`,
      },
      {
        heading: 'Kinds of crisis support',
        body: `Options vary by country and area, but usually include:

Crisis lines. Free phone, text or online chat services, often available day and night, staffed by trained listeners. You can call for yourself or someone else. Get help now lists crisis lines for your country.

Your GP or doctor. Many offer urgent or same-day appointments if you say it is an emergency.

Urgent mental health lines or crisis teams. Some areas have a mental health crisis line or team that can assess you by phone, visit you at home, or arrange urgent support.

Emergency departments. If you are in immediate danger, have harmed yourself, or need medical care, go to an emergency department. Staff can assess your physical and mental health.

Emergency services. Call if someone is in immediate danger.

Crisis cafes and safe havens. Some areas have drop-in spaces where you can go in the evening or at weekends for support.`,
      },
      {
        heading: 'What happens when you call a crisis line',
        body: `When you call or text a crisis line, a trained person will listen. They might ask how you are feeling, what is happening, and whether you are safe. They may ask directly about suicide; this is to understand how to help, not to judge you.

They can help you get through the moment, think about next steps, and find other support. Most crisis lines are confidential, although if you are in immediate danger, they may work with you to get emergency help.

You can say as much or as little as you want. You can call more than once.`,
      },
      {
        heading: 'What happens at an emergency department',
        body: `At an emergency department, you will usually be seen first by staff who check your physical health. If you have harmed yourself, you will be treated. You should then be offered a mental health assessment, often by a specialist mental health team.

The assessment involves talking about how you are feeling, what led to the crisis, and what support you need. Together, you should agree a plan, which may include a safety plan, follow-up from a crisis or community team, or, if needed, a hospital stay.

Waiting can be long and hard. If you can, bring someone with you, and something to help you pass the time. Tell staff if you feel worse while waiting.`,
      },
      {
        heading: 'Helping someone in crisis',
        body: `If someone you know is in crisis:
- Stay calm, and listen
- Ask directly if they are thinking about suicide
- Help them make their surroundings safer
- Help them contact a crisis line, their GP, or a crisis team
- If they are in immediate danger, call emergency services
- Stay with them, or make sure someone else can
- Look after yourself afterwards`,
      },
      {
        heading: 'An example',
        body: `Amira, 40, had been struggling for weeks. One evening, she felt overwhelmed and frightened by her thoughts. She did not want to go to hospital, but she did not feel safe alone. She called a crisis line, where someone listened for half an hour and helped her calm down. They suggested she contact her area's mental health crisis team, who called her back that night and arranged a visit the next day.

The team helped her make a safety plan and arranged follow-up with her GP and a therapist. Amira says that knowing these services existed made it easier to reach out next time things got hard.

This is a composite example.`,
      },
      {
        heading: 'Planning ahead',
        body: `It can help to prepare before a crisis:
- Save crisis numbers in your phone
- Make a safety plan
- Tell trusted people what helps you when things get hard
- If you have a mental health team, ask what to do out of hours
- Consider writing down your preferences for care in a crisis

The "Safety plan" exercise in the Toolkit can help you prepare.`,
      },
      {
        heading: 'When to look for more support',
        body: `If you feel you cannot cope, are thinking about suicide, or are worried about someone else, reach out now. Call emergency services if anyone is in immediate danger, or use Get help now to find a crisis line.`,
      },
    ],
    tryIt: { label: 'Open Safety plan', to: '/tools?tool=crisis-plan' },
    talkPrompt: 'I think I might be in crisis and I do not know where to turn.',
    faq: [
      { q: 'What should I do in a mental health crisis?', a: 'Contact a crisis line, your GP or a mental health crisis team. If you are in immediate danger or have harmed yourself, call emergency services or go to an emergency department.' },
      { q: 'What happens when you call a crisis line?', a: 'A trained person listens, asks how you are and whether you are safe, helps you through the moment, and helps you find next steps. Most lines are confidential.' },
    ],
    references: [
      'National Institute for Health and Care Excellence (2022). Self-harm: assessment, management and preventing recurrence (NG225).',
      'Hoffberg, A. S. et al. (2020). The effectiveness of crisis line services: a systematic review. Frontiers in Public Health, 7, 399.',
      'World Health Organization (2021). Guidance on community mental health services: promoting person-centred and rights-based approaches.',
    ],
  },
];

/** Extra depth, inserted before each read's support section. */
const MORE: Record<string, { heading: string; body: string }[]> = {
  'suicidal-thoughts': [
    {
      heading: 'Reasons for living',
      body: `When pain is overwhelming, it can be hard to remember what matters. Some people find it helps to write down reasons for living, however small, when they feel a little steadier, and keep them somewhere easy to find. These might include people you love, pets, things you want to see or do, values you hold, or small pleasures like a favourite song or the first coffee of the day.

You do not have to feel hopeful to keep going. Sometimes it is enough to stay safe today and let others hold hope for you until you can feel it again.`,
    },
  ],
  'making-a-safety-plan': [
    {
      heading: 'Making your space safer',
      body: `One of the most effective ways to reduce risk in a crisis is to put time and distance between yourself and anything you might use to harm yourself. Suicidal crises are often brief, and making it harder to act in those moments can save lives.

This might mean asking someone you trust to keep certain things for you, keeping only small amounts of medication at home, or agreeing to go somewhere safer when you notice warning signs. Your GP or pharmacist can help you think about medication safety. You do not need to explain every detail to the people helping you; you can simply say it would help to keep these things out of reach for a while.`,
    },
    {
      heading: 'Warning signs in more detail',
      body: `Warning signs are personal. It can help to think back to times you have struggled before and notice what came first. Common examples include:
- Changes in sleep, such as being awake most of the night
- Pulling away from people, or ignoring messages
- Thoughts like "what is the point" or "I cannot do this any more"
- Drinking or using drugs more
- Stopping things that usually help
- Certain dates, places, conversations or news stories

The earlier you notice warning signs, the more options you have.`,
    },
  ],
  'supporting-someone-suicidal': [
    {
      heading: 'Supporting them over time',
      body: `Suicidal feelings often come and go. After a crisis, keep checking in, even with a short message. Invite them to things without pressure, and keep asking how they are, including directly about suicide if you are worried again.

Encourage them to keep up with professional support, and help with practical barriers such as getting to appointments. Help them build or update a safety plan, and know your own role in it. Support from someone who keeps showing up can make a real difference, even when they cannot show their appreciation.`,
    },
  ],
  'after-a-suicide-attempt': [
    {
      heading: 'Returning to everyday life',
      body: `Going back to work, study or everyday routines after an attempt can feel daunting. It can help to return gradually, if possible, and to think in advance about what to tell people. You do not have to share details: something like "I have been unwell and I am recovering" is enough.

Talk to your GP, occupational health or student support about adjustments, such as reduced hours or extra breaks. Keep up your safety plan and follow-up care, as the first weeks and months are a time to be especially gentle with yourself.`,
    },
  ],
  'bereaved-by-suicide': [
    {
      heading: 'Grief over time',
      body: `In the early weeks, many people feel numb, in shock, or as if they are on autopilot. Later, the reality may hit harder, often just when others expect you to be moving on. Grief after suicide can come in waves for years, with triggers such as anniversaries, places, songs or news stories.

Over time, many people find ways to carry their loss: remembering the person's whole life, finding meaning, or supporting others. This does not mean forgetting or "getting over it", but learning to live alongside the grief. If, after many months, grief is still preventing you from functioning, or you feel stuck, specialist bereavement support can help.`,
    },
    {
      heading: 'Your own wellbeing',
      body: `People bereaved by suicide are at higher risk of depression, trauma and suicidal thoughts themselves. This is not a sign of weakness; it reflects how profound this kind of loss is.

Look after yourself by staying connected to people, keeping some routine, getting help for sleep problems, being careful with alcohol, and talking to your GP if you are struggling. If you have thoughts of ending your life, please reach out straight away.`,
    },
  ],
  'what-happens-in-a-crisis': [
    {
      heading: 'If you have had a difficult experience with services',
      body: `Some people have had difficult experiences when seeking crisis help, such as long waits, feeling unheard, or not getting the follow-up they needed. This can make it harder to reach out again.

Your safety matters, and it is worth trying again. If one route does not help, try another: a different crisis line, your GP, or a different service. You can bring someone with you to advocate for you. You can also give feedback or make a complaint afterwards, which can help services improve.`,
    },
  ],
};

for (const guide of CLINICAL_GUIDES_12) {
  const extra = MORE[guide.id];
  if (!extra) continue;
  const at = guide.sections.findIndex((s) => s.heading === 'When to look for more support');
  guide.sections.splice(at < 0 ? guide.sections.length : at, 0, ...extra);
}
