/**
 * More public reads written around the exact phrases people search
 * (batch 1: anxiety, sleep, conflict and reaching out). Educational,
 * tentative and non-diagnostic; every read ends by pointing to human help.
 * Node-safe: plain data.
 */
import type { LibraryGuide } from './libraryGuides';

export const SEARCH_HELP = 'If you are in danger now, or think you might act on thoughts of harming yourself, contact your local emergency number or open Get help now and choose your country.';

export const SEARCH_PHRASE_GUIDES_1: LibraryGuide[] = [
  {
    id: 'how-to-calm-down-after-an-argument',
    category: 'relationships',
    title: 'How to calm down after an argument',
    summary: 'What to do in the hour after a row so you do not say more you regret, and how to go back and repair it once you are both calmer.',
    minutes: 6,
    references: ['Gottman, J. M., & Silver, N. (1999). The Seven Principles for Making Marriage Work. Crown.', 'Relate. Arguing and conflict. https://www.relate.org.uk'],
    tryIt: { label: 'Try the "After an argument" Moment', to: '/moments/after-argument' },
    sections: [
      { heading: 'Why you cannot think straight yet', body: 'After an argument your body is still in fight mode for a while, often 20 minutes or more. Replaying it, texting more, or trying to win it now usually makes it worse. The first job is to let things cool before you decide anything.' },
      { heading: 'In the first 20 minutes', body: '- Put physical distance in: another room, a walk round the block.\n- Do not send messages yet. Write them in your notes app instead.\n- Do something practical and absorbing: cook, tidy, shower.\n- If you live together, say one sentence: "I need 30 minutes, then I want to talk."' },
      { heading: 'Then work out what it was really about', body: 'Arguments are often about something underneath: feeling ignored, not trusted, or carrying more than your share. Write down: what happened, what I felt, and what I needed. The need is usually the part worth talking about.' },
      { heading: 'Going back to repair', body: '- Start with your part, however small: "I raised my voice, and I am sorry for that."\n- Say the need, not the charge: "I need to know you will tell me if plans change."\n- Ask what it was like for them, and listen without correcting.\n- Agree one thing to do differently next time.' },
      { heading: 'A small step for today', body: 'Write the message you would send if you were calm. Read it in an hour. Send it only if it still feels fair.' },
      { heading: 'When to look for more support', body: `If arguments happen often, frighten you, or you feel controlled or unsafe, talk to someone you trust or a domestic abuse service. Relationship counselling can help with repeated conflict. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'How long should you wait to talk after an argument?', a: 'Usually at least 20 to 30 minutes, until you both feel calm enough to listen. Agree a time to come back to it so the break does not feel like walking away.' },
      { q: 'Should I apologise first?', a: 'Owning your part, even a small one, often makes it easier for the other person to own theirs. Apologise for what you did, not for how they feel.' },
      { q: 'Is it normal to argue a lot?', a: 'Some disagreement is normal. If arguments are frequent, cruel, or leave you afraid, that is worth taking seriously and getting support for.' },
    ],
  },
  {
    id: 'feeling-lonely-at-university',
    category: 'loneliness',
    title: 'Feeling lonely at university',
    summary: 'Lots of students feel lonely, even when everyone seems to be having fun. Why it happens and practical ways to build real connection.',
    minutes: 6,
    references: ['Student Minds. Loneliness. https://www.studentminds.org.uk', 'Cacioppo, J. T., & Patrick, W. (2008). Loneliness: Human Nature and the Need for Social Connection. Norton.'],
    tryIt: { label: 'Try the "I feel lonely" Moment', to: '/moments/lonely' },
    sections: [
      { heading: 'You are far from the only one', body: 'Surveys of students regularly find that a large share feel lonely, especially in the first year. Social media makes it look like everyone found their people in the first week. Most did not.' },
      { heading: 'Why it happens', body: 'You have left the people who knew you well, and new friendships take time and repeated contact. Freshers events are loud and brief, which suits some people and not others. It is normal for the first few months to feel thin.' },
      { heading: 'Ways to meet people that actually work', body: '- Pick one society or club and go three times. Friendship grows from seeing the same faces repeatedly.\n- Choose activities with a shared task, like volunteering, sport, a band or a study group. Talking is easier side by side.\n- Ask one coursemate to go for a coffee after a lecture.\n- Keep your door open in halls when you are in.' },
      { heading: 'Keep the old connections too', body: 'A weekly call with a friend or family member from home is not a sign you are failing to settle. It keeps you steady while new friendships form.' },
      { heading: 'A small step for today', body: 'Message one person you have spoken to at least once and suggest something specific: "Library at 2 tomorrow?"' },
      { heading: 'When to look for more support', body: `If loneliness comes with low mood most days, or you have stopped going to lectures or eating well, contact your university wellbeing service or a GP. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'Is it normal to feel lonely in first year?', a: 'Yes, very. Many students feel lonely in their first months. Friendships usually form through repeated contact over weeks, not in freshers week.' },
      { q: 'How do I make friends at uni if I am shy?', a: 'Choose one regular activity with a shared task, such as a sport, volunteering or a study group, and keep going. Repeated contact does most of the work.' },
      { q: 'Where can students get help with loneliness?', a: 'Your university wellbeing or counselling service, your students union, and your GP can all help. Many universities also run peer support groups.' },
    ],
  },
  {
    id: 'how-to-tell-someone-you-are-struggling',
    category: 'relationships',
    title: 'How to tell someone you are struggling',
    summary: 'Words to use, who to choose and what to do if it does not go as hoped, for when you know you need to tell someone but cannot start.',
    minutes: 6,
    references: ['Mind. How to tell people about your mental health. https://www.mind.org.uk', 'Time to Change. Talking about mental health. https://www.time-to-change.org.uk'],
    tryIt: { label: 'Try the "Asking for help" Moment', to: '/moments/asking-for-help' },
    sections: [
      { heading: 'Why it is so hard to say', body: 'You might worry about being a burden, being judged, or that saying it out loud makes it real. These worries are common, and they are usually louder than what actually happens. Most people feel relieved after telling someone.' },
      { heading: 'Choose who and when', body: '- Pick one person who has been kind before, not the person you feel you should tell.\n- Choose a time without rushing, like a walk or a drive, where you do not have to hold eye contact.\n- Text first if speaking feels too much.' },
      { heading: 'Words you can borrow', body: '- "I have not been doing great lately and I wanted to tell someone."\n- "I do not need you to fix it. I just do not want to carry it alone."\n- "Can I tell you something? It is hard for me to say."\n- "I think I might need some help and I do not know where to start."' },
      { heading: 'Say what you need from them', body: 'People often do not know how to respond. Telling them helps: listen, check in next week, come with me to the doctor, or just keep me company.' },
      { heading: 'If it does not go well', body: 'Some people react badly because they feel helpless, not because you were wrong to tell them. One poor reaction does not mean nobody will understand. Try someone else, or a doctor, helpline or therapist.' },
      { heading: 'A small step for today', body: 'Write the first sentence you would say, and the name of the person you would say it to.' },
      { heading: 'When to look for more support', body: `If you are struggling to cope day to day, a GP, doctor or therapist can help you work out next steps. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'How do I tell my parents I am struggling?', a: 'Pick a calm moment, start with one sentence such as "I have not been doing well and I wanted to tell you", and say what you need from them. Texting first is fine if it is easier.' },
      { q: 'What if I feel like a burden?', a: 'Most people want to know when someone they care about is struggling. Saying exactly what would help makes it easier for them to support you.' },
      { q: 'Who can I talk to if I do not want to tell family?', a: 'A friend, a GP or doctor, a teacher or manager you trust, a therapist, or a helpline. You only need to start with one person.' },
    ],
  },
  {
    id: 'how-to-deal-with-a-difficult-boss',
    category: 'work-and-money',
    title: 'How to deal with a difficult boss',
    summary: 'Practical ways to protect yourself and your work with a manager who is critical, unpredictable or unfair, and when to escalate.',
    minutes: 7,
    references: ['Acas. Bullying and harassment at work. https://www.acas.org.uk', 'Health and Safety Executive. Management Standards for work-related stress. https://www.hse.gov.uk'],
    tryIt: { label: 'Try the "Dreading something" Moment', to: '/moments/dreading' },
    sections: [
      { heading: 'Difficult is not always the same as wrong', body: 'Some managers are blunt, disorganised or stressed. Others criticise in public, change goals without warning, or single people out. The first can often be worked with. The second may be bullying, and you have rights.' },
      { heading: 'Make expectations clear', body: '- After any instruction, send a short email: "Just to confirm, you would like X by Friday."\n- Ask what good looks like: "What would make this a success for you?"\n- In one-to-ones, agree your top three priorities so you have something to point back to.' },
      { heading: 'Keep a record', body: 'Write down dates, what was said, and who was there, as close to the time as you can. Save emails. This is not about building a case for its own sake. It protects you if things get worse, and it helps you see patterns clearly.' },
      { heading: 'Protect yourself day to day', body: '- Decide in advance how you will respond to criticism: "Thank you, I will look at that."\n- Do not check messages late at night if you do not have to.\n- Have one person at work you can talk to.\n- Notice what you do well and write it down weekly.' },
      { heading: 'When to escalate', body: 'If you are being humiliated, threatened, or treated differently because of who you are, speak to HR, another manager, your union, or an employment advice service such as Acas in the UK.' },
      { heading: 'A small step for today', body: 'Start a simple log with today\'s date and one interaction, with the facts only.' },
      { heading: 'When to look for more support', body: `If work stress is affecting your sleep, health or mood for weeks, talk to a GP or doctor, and consider an employee assistance programme if your work has one. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'How do I know if my boss is bullying me?', a: 'Bullying is repeated behaviour that intimidates, humiliates or undermines you, such as public criticism, exclusion or impossible targets. Keep notes and speak to HR, a union or an advice service.' },
      { q: 'Should I quit because of a bad manager?', a: 'It depends on your situation. Clarifying expectations, keeping records and escalating can help first. If your health is suffering, leaving can be a reasonable choice.' },
      { q: 'How do I handle a boss who criticises everything?', a: 'Confirm expectations in writing, ask what good looks like, and respond to criticism with a short neutral line. Keep a note of your achievements too.' },
    ],
  },
  {
    id: 'how-to-cope-with-money-worries',
    category: 'work-and-money',
    title: 'How to cope with money worries',
    summary: 'Money stress affects sleep, mood and relationships. Practical first steps to get control back, and where to find free debt advice.',
    minutes: 7,
    references: ['Money and Mental Health Policy Institute. https://www.moneyandmentalhealth.org', 'MoneyHelper (UK government-backed). Debt advice. https://www.moneyhelper.org.uk'],
    tryIt: { label: 'Try the "Overwhelmed" Moment', to: '/moments/overwhelmed' },
    sections: [
      { heading: 'Money and mood affect each other', body: 'Worrying about money can make it harder to sleep, think clearly and open letters, and feeling low can make money harder to manage. Breaking that loop starts with one small, concrete step.' },
      { heading: 'Get it out of your head', body: '- Write down every bill, debt and regular cost, even if you do not know the exact amount.\n- Mark which are priority debts: rent or mortgage, energy, council tax, and anything with legal consequences.\n- Write your income next to it. Seeing the whole picture is often less frightening than the fog.' },
      { heading: 'Open the post', body: 'Avoiding letters is common and understandable, but problems usually grow faster unopened. Open them with someone you trust, or set a timer for ten minutes and open them all at once.' },
      { heading: 'Get free advice', body: 'Free, confidential debt advice services can help you make a plan, talk to lenders and check benefits you may be entitled to. Avoid paid debt management companies unless you have checked them first.' },
      { heading: 'Talk to the people you owe', body: 'Most companies have hardship teams. Calling before you miss a payment, and saying what you can afford, often leads to reduced payments or paused interest.' },
      { heading: 'A small step for today', body: 'Write down your three biggest money worries and one action for each, such as one phone call or one letter to open.' },
      { heading: 'When to look for more support', body: `If money worries are making you feel hopeless or you cannot see a way out, please talk to someone today: a doctor, a debt advice service, or a person you trust. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'How do I stop worrying about money?', a: 'Write everything down, sort priority debts first, open the post, and get free debt advice. Taking one concrete step usually reduces the worry more than thinking about it.' },
      { q: 'Where can I get free debt advice?', a: 'In the UK, free services include MoneyHelper, StepChange, Citizens Advice and National Debtline. Other countries have similar non-profit services.' },
      { q: 'Can money stress cause depression?', a: 'Money problems and low mood are closely linked. If you feel low for more than two weeks, talk to a doctor as well as getting money advice.' },
    ],
  },
  {
    id: 'how-to-stop-procrastinating',
    category: 'pressure-and-overload',
    title: 'How to stop procrastinating',
    summary: 'Procrastination is usually about feelings, not laziness. How to spot what you are avoiding, and tricks that make starting easier.',
    minutes: 6,
    references: ['Sirois, F., & Pychyl, T. (2013). Procrastination and the priority of short-term mood regulation. Social and Personality Psychology Compass, 7(2), 115–127.', 'Steel, P. (2007). The nature of procrastination. Psychological Bulletin, 133(1), 65–94.'],
    tryIt: { label: 'Try the "I feel stuck" Moment', to: '/moments/feeling-stuck' },
    sections: [
      { heading: 'It is not laziness', body: 'Research shows procrastination is mostly about avoiding an uncomfortable feeling: boredom, doubt, fear of doing it badly, or not knowing where to start. Putting it off brings short relief, then more pressure.' },
      { heading: 'Name the feeling', body: 'Ask: "What feeling am I avoiding by not starting?" Common answers are "I do not know how", "It will not be good enough" and "It is boring." Each has a different fix.' },
      { heading: 'Make starting tiny', body: '- Shrink the first step until it is almost silly: open the document and write the title.\n- Set a timer for ten minutes. You are allowed to stop when it rings.\n- Decide exactly when and where: "At 9am, at the kitchen table, I will write three bullet points."' },
      { heading: 'Change the setting', body: '- Put your phone in another room.\n- Work alongside someone, in person or on a video call.\n- Tell someone what you will have done by a set time.' },
      { heading: 'Lower the bar', body: 'If perfectionism is the problem, aim for a rough first draft you are allowed to throw away. You can improve something that exists. You cannot improve a blank page.' },
      { heading: 'A small step for today', body: 'Pick the task you have avoided longest and do the first ten minutes with a timer.' },
      { heading: 'When to look for more support', body: `If you cannot start anything most days, or procrastination comes with low mood, constant restlessness or problems with focus since childhood, talk to a GP, doctor or therapist. ${SEARCH_HELP}` },
    ],
    faq: [
      { q: 'Why do I procrastinate even when I want to do something?', a: 'Procrastination is usually about avoiding an uncomfortable feeling linked to the task, such as doubt or boredom, not about not caring.' },
      { q: 'What is the fastest way to stop procrastinating?', a: 'Make the first step tiny and specific, set a ten-minute timer, and remove your phone. Starting is the hardest part.' },
      { q: 'Is procrastination a sign of ADHD?', a: 'It can be one part of ADHD, but most people who procrastinate do not have ADHD. If focus problems have been there since childhood, a doctor can assess this.' },
    ],
  },
];
