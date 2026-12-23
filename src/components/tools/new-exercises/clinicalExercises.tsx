import { GuidedWorksheet } from './GuidedWorksheet';

/*
 * Exercises that go with the full-length Library reads for presentations
 * beyond anxiety and low mood (libraryGuidesClinical.ts). One question at a
 * time on the shared GuidedWorksheet, so they save to Saved work like every
 * other exercise, and each ends with something practical to do.
 */

/** Childhood emotional neglect: link a reaction now to a need then (schema / compassion-focused). */
export function NeedsYouMissed() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'needs_you_missed',
        title: 'What I needed then',
        summary: 'Connect a strong reaction today with a need that was not met growing up, and find one way to meet it now.',
        howTo: [
          'Think of a recent moment when your reaction felt bigger than the situation.',
          'Notice what you felt, and where in your body.',
          'Ask what you needed as a child in moments like this.',
          'Choose one way to give yourself, or ask for, some of that today.',
        ],
        fields: [
          { id: 'moment', label: 'A recent moment that hit hard', hint: 'For example: my partner was on their phone while I was telling them about my day.' },
          { id: 'feeling', label: 'What did you feel?', options: ['Invisible', 'Alone', 'Not important', 'Ashamed of needing anything', 'Angry', 'Numb'] },
          { id: 'then', label: 'As a child, what did you need in moments like this?', hint: 'For example: someone to put their things down and really listen.' },
          { id: 'now', label: 'What do you need now?', options: ['To be listened to', 'Comfort', 'Reassurance that I matter', 'Help with something', 'Time to myself'] },
          { id: 'act', label: 'One way to meet some of that need today', hint: 'Ask someone, or do it for yourself. For example: tell my partner I need ten minutes of their full attention.' },
        ],
        saveLabel: 'Save my reflection',
      }}
    />
  );
}

/** OCD: delay or drop one compulsion and record what happens (exposure and response prevention). */
export function RideOutACompulsion() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'ride_out_a_compulsion',
        title: 'Ride out a compulsion',
        summary: 'Notice an intrusive thought, delay or drop one compulsion, and see what happens to the anxiety.',
        howTo: [
          'Name the thought as an intrusive thought. You do not need to argue with it.',
          'Notice the urge to check, wash, ask, count or go over it.',
          'Choose a small step: delay it, shorten it, or skip it once.',
          'Afterwards, write what happened to the anxiety over time.',
        ],
        fields: [
          { id: 'thought', label: 'What is the intrusive thought, in a few words?', hint: 'You can keep it vague. For example: a harm thought about someone I love.' },
          { id: 'urge', label: 'What does it push you to do?', options: ['Check', 'Wash or clean', 'Ask for reassurance', 'Go over it in my head', 'Count, tap or repeat', 'Avoid something'] },
          { id: 'step', label: 'Your step this time', options: ['Wait 5 minutes before doing it', 'Wait 15 minutes', 'Do it once only', 'Not do it this time'] },
          { id: 'say', label: 'What will you say to yourself instead?', hint: 'For example: Maybe, maybe not. That is OCD, and I can carry on.' },
          { id: 'result', label: 'What happened to the anxiety? (fill in afterwards)', hint: 'Many people find it rises, peaks, then falls on its own.' },
        ],
        saveLabel: 'Save my practice',
      }}
    />
  );
}

/** ADHD: plan one day around interest, urgency and external structure. Neuro-affirming. */
export function AdhdDaySetup() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'adhd_day_setup',
        title: 'Set up your day your way',
        summary: 'Plan one day around how your attention really works, with less willpower and more structure.',
        howTo: [
          'Pick the one thing that matters most today.',
          'Make the first step tiny and specific.',
          'Choose something outside your head to help you start and keep going.',
          'Plan what you will do if the day goes off track.',
        ],
        fields: [
          { id: 'one', label: 'The one thing that matters most today', hint: 'For example: send the invoice to my client.' },
          { id: 'first', label: 'The tiniest first step', hint: 'For example: open the invoice template.' },
          { id: 'help', label: 'What will help you start?', options: ['A timer', 'Working alongside someone', 'Music or a podcast', 'Changing where I work', 'A reward afterwards', 'A reminder on my phone'] },
          { id: 'when', label: 'When will you start?', options: ['First thing', 'After my next meal', 'At a set time with an alarm', 'Right now'] },
          { id: 'reset', label: 'If the day goes off track, I will', hint: 'For example: take a five-minute walk, then do just the first step again.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Autism: see where masking and sensory load use energy, and plan one change. Neuro-affirming. */
export function EnergyAndMasking() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'energy_and_masking',
        title: 'Energy and masking map',
        summary: 'See where masking and sensory load use up your energy, what refills it, and one change to make.',
        howTo: [
          'Think about the last few days.',
          'Notice where you were masking and what it cost.',
          'Notice what drained you through your senses, and what recharged you.',
          'Choose one adjustment to protect your energy.',
        ],
        fields: [
          { id: 'mask', label: 'Where were you masking most?', options: ['At work or school', 'With family', 'With friends', 'In shops or public places', 'On calls or video'] },
          { id: 'cost', label: 'How did you feel afterwards?', options: ['Tired', 'Completely drained', 'Irritable', 'Shut down', 'Fine, it was worth it'] },
          { id: 'senses', label: 'What drained you through your senses?', hint: 'For example: the noise in the open-plan office, bright lights in the shop.' },
          { id: 'recharge', label: 'What recharges you?', hint: 'For example: time alone with my special interest, a quiet walk, stimming freely.' },
          { id: 'change', label: 'One adjustment you will make or ask for', options: ['Use headphones', 'Book recovery time after a busy event', 'Ask for written instructions', 'Skip one optional social thing', 'Spend time where I can unmask'] },
        ],
        saveLabel: 'Save my map',
      }}
    />
  );
}

/** Alcohol: notice the pattern, set a goal and plan for risky moments (motivational interviewing, relapse prevention). */
export function DrinkingCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'drinking_check',
        title: 'Look at your drinking',
        summary: 'Notice when and why you drink, choose a goal that suits you, and plan for your hardest moments. If you drink heavily every day, talk to a doctor before stopping.',
        howTo: [
          'Notice when you usually drink and what is happening beforehand.',
          'Weigh up what drinking gives you and what it costs.',
          'Choose a goal: cut down, take a break or stop.',
          'Plan what you will do instead at your riskiest times.',
        ],
        fields: [
          { id: 'when', label: 'When do you usually drink?', options: ['After work', 'At weekends', 'When I am alone', 'When I feel anxious or low', 'To help me sleep', 'With certain people'] },
          { id: 'gives', label: 'What does drinking give you?', hint: 'For example: it helps me switch off after a hard day.' },
          { id: 'costs', label: 'What is it costing you?', hint: 'For example: poor sleep, feeling anxious the next day, money, arguments.' },
          { id: 'goal', label: 'Your goal for the next two weeks', options: ['Drink less on the days I drink', 'Have more drink-free days', 'Take a complete break', 'Stop, with support from a doctor or service'] },
          { id: 'plan', label: 'At my riskiest time, instead of drinking I will', hint: 'For example: have a cold alcohol-free beer, go for a walk, call my sister.' },
          { id: 'tell', label: 'Who will you tell about your goal?', hint: 'One person who will support you.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Infidelity: sort what you know, what you need now and what can wait (trauma-informed couples work). */
export function AfterBetrayal() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_betrayal',
        title: 'After a betrayal',
        summary: 'Sort what you know, what you need right now and what can wait, so you are not trying to decide everything at once.',
        howTo: [
          'Write down what you know so far, as plainly as you can.',
          'Name what hurts most.',
          'Decide what you need right now to feel steadier and safer.',
          'Choose what can wait until the shock has settled.',
        ],
        fields: [
          { id: 'know', label: 'What do you know so far?', hint: 'Just the facts you are sure of.' },
          { id: 'hurts', label: 'What hurts most?', options: ['The lying', 'Feeling replaced', 'Not knowing what was real', 'Feeling foolish', 'What it means for our future', 'What it means for our family'] },
          { id: 'need', label: 'What do you need right now?', options: ['Space', 'Honest answers', 'Support from a friend', 'Contact with the other person to end', 'Sleep and food', 'Professional support'] },
          { id: 'wait', label: 'What can wait until you feel steadier?', hint: 'For example: deciding whether to stay, telling my family.' },
          { id: 'today', label: 'One thing you will do for yourself today', hint: 'For example: call my friend, go to bed early, eat a proper meal.' },
        ],
        saveLabel: 'Save my notes',
      }}
    />
  );
}

/** Complex trauma: map your window of tolerance (phase-based trauma work, Siegel). */
export function KnowYourWindow() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'know_your_window',
        title: 'Know your window',
        summary: 'Map the signs that you are leaving your window of tolerance, and what brings you back. You do not need to write about what happened.',
        howTo: [
          'Think about what you feel like when you are steady and present.',
          'Notice your signs of going into overdrive: panic, anger, racing.',
          'Notice your signs of shutting down: numb, blank, far away.',
          'Write what helps you come back from each.',
        ],
        fields: [
          { id: 'steady', label: 'When I am in my window, I feel', options: ['Calm enough', 'Able to think', 'Connected to people', 'Present in my body'] },
          { id: 'up', label: 'Signs I am going into overdrive', hint: 'For example: heart racing, snapping at people, cannot sit still.' },
          { id: 'down', label: 'Signs I am shutting down', hint: 'For example: going blank, numb, feeling far away, cannot speak.' },
          { id: 'calm', label: 'What helps when I am in overdrive', options: ['Slow breathing', 'Moving my body', 'Cold water on my face', 'Leaving the room for a few minutes', 'Talking to someone safe'] },
          { id: 'wake', label: 'What helps when I am shutting down', options: ['Naming things I can see', 'Strong smell or taste', 'Standing and moving', 'Holding something cold', 'Saying where I am and the date'] },
        ],
        saveLabel: 'Save my window',
      }}
    />
  );
}

/** Dissociation: a ready-made grounding and orienting plan. */
export function ComingBackToNow() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'coming_back_to_now',
        title: 'Coming back to now',
        summary: 'Write a plan for when you feel far away or unreal, so it is ready when it is hard to think.',
        howTo: [
          'Notice your early signs of drifting away.',
          'Choose senses-based things that bring you back.',
          'Write a short statement about where and when you are.',
          'Decide who you could tell, and what they can do.',
        ],
        fields: [
          { id: 'signs', label: 'My early signs', options: ['Everything looks flat or far away', 'Sounds go quiet or distant', 'My body feels not mine', 'Going blank', 'Staring', 'Losing track of time'] },
          { id: 'senses', label: 'What brings me back', options: ['Something cold to hold', 'A strong smell like mint or coffee', 'Sour sweets', 'Pressing my feet into the floor', 'Naming five things I can see', 'Moving around'] },
          { id: 'orient', label: 'My statement for right now', hint: 'For example: I am at home. It is 2026. I am 32. I am safe now.' },
          { id: 'who', label: 'Someone I could tell, and what helps', hint: 'For example: my partner, ask me what I can see and stay with me.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Medical trauma: prepare for an appointment and ask for what helps. */
export function PrepareForAppointment() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'prepare_for_appointment',
        title: 'Prepare for an appointment',
        summary: 'Plan what you want to say and ask, and what will help you feel more in control, before a medical appointment or procedure.',
        howTo: [
          'Write what the appointment is for.',
          'Note what worries you most.',
          'Decide what you want to tell the staff and ask them.',
          'Choose what will help you stay steady.',
        ],
        fields: [
          { id: 'what', label: 'What is the appointment?', hint: 'For example: a blood test, a scan, a check-up after surgery.' },
          { id: 'worry', label: 'What worries me most', options: ['Pain', 'Bad news', 'Not being listened to', 'Feeling out of control', 'Reminders of last time', 'The smell or sounds'] },
          { id: 'tell', label: 'What I want to tell them', hint: 'For example: I had a frightening experience last time, please explain each step before you do it.' },
          { id: 'ask', label: 'Questions I want to ask', hint: 'Write them down so you do not have to remember them.' },
          { id: 'help', label: 'What will help me stay steady', options: ['Bringing someone with me', 'Agreeing a signal to pause', 'Music or headphones', 'Slow breathing', 'Holding something familiar', 'Seeing my notes afterwards'] },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Moral injury: responsibility, values and repair (adaptive disclosure, ACT). */
export function CarryingWhatHappened() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'carrying_what_happened',
        title: 'Carrying what happened',
        summary: 'Look at what happened with fairness, separate guilt from shame, and choose one step that fits your values.',
        howTo: [
          'Describe what happened in a sentence or two. Keep it brief.',
          'Write what you knew and what choices you really had at the time.',
          'Notice who else shared responsibility.',
          'Choose one step towards repair or living your values now.',
        ],
        fields: [
          { id: 'what', label: 'What happened, briefly', hint: 'One or two sentences is enough.' },
          { id: 'then', label: 'What did you know, and what choices did you really have, at the time?', hint: 'Try not to judge with what you know now.' },
          { id: 'shared', label: 'Who else shared responsibility?', options: ['People in charge', 'The system or organisation', 'The situation itself', 'Other people involved', 'Mostly me'] },
          { id: 'value', label: 'What value of yours was hurt?', options: ['Caring for others', 'Honesty', 'Fairness', 'Protecting people', 'Loyalty', 'Faith'] },
          { id: 'step', label: 'One step towards repair or living that value now', hint: 'For example: write an unsent letter, speak up about it, help someone in a similar situation.' },
        ],
        saveLabel: 'Save my reflection',
      }}
    />
  );
}

/** Fertility struggles: plan for hard moments and protect the rest of life. */
export function FertilityCarePlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'fertility_care_plan',
        title: 'Protecting myself through fertility',
        summary: 'Plan for the moments that hurt most, and keep some space in your life that is not about trying to conceive.',
        howTo: [
          'Name what is hardest right now.',
          'Pick the triggers you want a plan for.',
          'Write a short answer for intrusive questions.',
          'Choose one protected time each week for the rest of your life.',
        ],
        fields: [
          { id: 'hardest', label: 'What is hardest right now?', options: ['The monthly wait', 'Treatment and appointments', 'Pregnancy announcements', 'Questions from others', 'Money', 'Strain between us'] },
          { id: 'trigger', label: 'A moment I want a plan for, and what I will do', hint: 'For example: if a friend announces a pregnancy, I will reply later, not straight away.' },
          { id: 'answer', label: 'My short answer when people ask', hint: 'For example: We are not sharing plans right now.' },
          { id: 'protected', label: 'One protected time each week', options: ['A walk together', 'A hobby', 'Time with friends', 'A film night', 'Time outdoors', 'No fertility talk after a set time'] },
          { id: 'support', label: 'Who knows, or who could I tell?', hint: 'One person or group who can support you.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Anticipatory grief: what to say and do while there is time. */
export function BeforeGoodbye() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'before_goodbye',
        title: 'Before goodbye',
        summary: 'When someone you love is very ill, think through what you would like to say, do or keep, and how to look after yourself too.',
        howTo: [
          'Think about what matters most to you in the time you have.',
          'Write anything you would like to say.',
          'Choose something to do or keep together.',
          'Plan one way to look after yourself.',
        ],
        fields: [
          { id: 'who', label: 'Who are you thinking about?', hint: 'A first name or how you know them.' },
          { id: 'say', label: 'Things I would like to say', options: ['Thank you', 'I love you', 'I am sorry', 'I forgive you', 'I will be okay', 'A memory we share'] },
          { id: 'words', label: 'In my own words', hint: 'You do not have to say it out loud. Writing it can help too.' },
          { id: 'do', label: 'Something to do or keep together', options: ['Look at old photos', 'Record their voice or stories', 'Play music they love', 'Simply sit together', 'Write down a recipe or saying of theirs'] },
          { id: 'me', label: 'One way I will look after myself', hint: 'For example: accept the offer of help with meals, take one afternoon off.' },
        ],
        saveLabel: 'Save my thoughts',
      }}
    />
  );
}

/** Prolonged grief: plan time for grief and time for life (dual process model). */
export function GriefAndLife() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'grief_and_life',
        title: 'Grief and life alongside',
        summary: 'Plan a little time to remember and grieve, and a little time to rebuild, so neither takes over completely.',
        howTo: [
          'Choose a way to spend time with your grief this week.',
          'Choose one small step back towards life.',
          'Notice anything you have been avoiding.',
          'Decide on one gentle step towards it, with support.',
        ],
        fields: [
          { id: 'remember', label: 'A way to remember them this week', options: ['Look at photos', 'Visit a special place', 'Write to them', 'Talk about them with someone', 'Do something they loved'] },
          { id: 'life', label: 'One small step back towards life', options: ['See a friend', 'Try a class or group', 'Go for a walk somewhere new', 'Help someone else', 'Make a plan for the weekend'] },
          { id: 'avoid', label: 'Something I have been avoiding', hint: 'For example: their room, a song, a place we went together.' },
          { id: 'step', label: 'One gentle step towards it, and who could be with me', hint: 'For example: sit in their room for five minutes with my daughter.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Job loss: feelings, money, routine and what matters next. */
export function AfterJobLoss() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_job_loss',
        title: 'After losing a job',
        summary: 'Sort out how you feel, the practical next steps and what you want next, one piece at a time.',
        howTo: [
          'Name how you are feeling about it.',
          'Pick the first practical step, especially about money.',
          'Set a simple daily routine.',
          'Remind yourself what you bring, beyond a job title.',
        ],
        fields: [
          { id: 'feel', label: 'How I am feeling', options: ['Shocked', 'Angry', 'Worried about money', 'Ashamed', 'Relieved', 'Lost'] },
          { id: 'first', label: 'The first practical step', options: ['Look at my money and bills', 'Get free money or benefits advice', 'Update my CV', 'Tell people I am looking', 'Check my redundancy rights'] },
          { id: 'routine', label: 'My simple daily routine', hint: 'For example: up at 7, walk, two hours of applications, call a friend.' },
          { id: 'bring', label: 'What I bring, beyond my job title', hint: 'For example: I am reliable, good with people, I can fix things.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Panic: record each attack to collect evidence (Clark's cognitive model). */
export function PanicRecord() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'panic_record',
        title: 'Panic record',
        summary: 'Write down what happened in a panic attack, what you feared, and what actually happened. Over time, it builds evidence that panic passes.',
        howTo: [
          'Note where you were and what was going on.',
          'Write the sensations you noticed.',
          'Write what you feared would happen.',
          'Write what actually happened, and what helped.',
        ],
        fields: [
          { id: 'where', label: 'Where was I, and what was happening?', hint: 'For example: in the supermarket queue, tired after work.' },
          { id: 'sensations', label: 'What I felt in my body', options: ['Racing heart', 'Breathless', 'Dizzy', 'Chest tight', 'Tingling', 'Shaking', 'Hot or sweaty', 'Unreal or detached'] },
          { id: 'feared', label: 'What I feared would happen', options: ['Heart attack', 'Fainting', 'Losing control', 'Going mad', 'Being sick', 'Embarrassing myself'] },
          { id: 'actual', label: 'What actually happened?', hint: 'For example: it peaked after a few minutes and eased. I did not faint.' },
          { id: 'helped', label: 'What helped, and did I escape or stay?', hint: 'Staying, even a little longer, teaches your brain panic passes on its own.' },
        ],
        saveLabel: 'Save my record',
      }}
    />
  );
}

/** Social anxiety: replace the post-mortem with a fair review (Clark and Wells). */
export function AfterSocialEvent() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_social_event',
        title: 'After a social event',
        summary: 'Instead of replaying everything that might have gone wrong, take a fair look at what happened, then let it go.',
        howTo: [
          'Name the event.',
          'Write what you feared beforehand.',
          'Write what actually happened, including what went well.',
          'Notice any safety behaviours, and one to try dropping next time.',
        ],
        fields: [
          { id: 'event', label: 'What was the event?', hint: 'For example: team meeting, a friend\'s birthday, a phone call.' },
          { id: 'feared', label: 'What did I fear would happen?', hint: 'For example: I would say something stupid and everyone would notice.' },
          { id: 'happened', label: 'What actually happened?', hint: 'Stick to what you saw and heard, not what you guess people thought.' },
          { id: 'well', label: 'Something that went well', hint: 'Even a small thing counts.' },
          { id: 'safety', label: 'Safety behaviours I used', options: ['Rehearsing what to say', 'Avoiding eye contact', 'Staying quiet', 'Holding a drink or phone', 'Leaving early', 'Drinking to cope'] },
          { id: 'next', label: 'One I will try dropping next time', hint: 'For example: say what I think without rehearsing it first.' },
        ],
        saveLabel: 'Save and let it go',
      }}
    />
  );
}

/** Health anxiety: work through one worry without checking or searching. */
export function HealthWorryCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'health_worry_check',
        title: 'Health worry check',
        summary: 'Work through a health worry step by step, consider other explanations, and decide what to do instead of checking or searching.',
        howTo: [
          'Name the sensation and the worry.',
          'Notice the urge to check, search or ask.',
          'Think of other explanations.',
          'Decide what you will do, using the plan agreed with your doctor.',
        ],
        fields: [
          { id: 'sensation', label: 'What sensation did I notice?', hint: 'For example: a headache, a lump, my heart skipping.' },
          { id: 'worry', label: 'What am I afraid it means?' },
          { id: 'urge', label: 'The urge I notice', options: ['Check my body', 'Search online', 'Ask someone for reassurance', 'Book an appointment', 'Avoid thinking about it'] },
          { id: 'other', label: 'Other explanations', options: ['Stress or anxiety', 'Tiredness', 'Posture or strain', 'Something I ate', 'An ordinary body change', 'Something already checked'] },
          { id: 'plan', label: 'What I will do instead', hint: 'For example: wait 30 minutes, then decide. Save it for worry time. Follow my GP plan if it gets worse.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Performance anxiety: plan before, review fairly after. */
export function PerformancePrep() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'performance_prep',
        title: 'Performance prep',
        summary: 'Get ready for a presentation, interview, exam or performance, and review it fairly afterwards.',
        howTo: [
          'Name the event and what worries you most.',
          'Choose how you will practise.',
          'Pick a short routine for just before.',
          'Decide where your attention will go during it.',
        ],
        fields: [
          { id: 'event', label: 'What is coming up?', hint: 'For example: Thursday\'s presentation to the board.' },
          { id: 'worry', label: 'What worries me most', options: ['My mind going blank', 'Shaking or blushing', 'My voice wobbling', 'Being judged', 'Making a mistake', 'Questions I cannot answer'] },
          { id: 'practise', label: 'How I will practise', options: ['Out loud at home', 'In front of a friend', 'On video', 'Standing up, as on the day', 'Opening lines by heart'] },
          { id: 'routine', label: 'My routine just before', options: ['Slow breaths, long out-breath', 'Loosen shoulders', 'Tell myself: this is energy, not danger', 'Sip of water', 'Find a friendly face'] },
          { id: 'focus', label: 'Where my attention will go', hint: 'For example: the one thing I want them to understand.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Estrangement: think through what contact, if any, feels right. */
export function ContactDecision() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'contact_decision',
        title: 'Deciding about contact',
        summary: 'Think through what kind of contact, if any, feels right with a family member, and what you need to feel safe.',
        howTo: [
          'Name who this is about and how things are now.',
          'Notice the feelings you have about them.',
          'Choose the kind of contact that fits right now.',
          'Write the boundaries you would need.',
        ],
        fields: [
          { id: 'who', label: 'Who is this about, and how are things now?', hint: 'For example: my dad, we have not spoken for a year.' },
          { id: 'feel', label: 'What I feel about them', options: ['Grief', 'Relief', 'Anger', 'Guilt', 'Love', 'Fear', 'Confusion'] },
          { id: 'contact', label: 'The kind of contact that fits right now', options: ['No contact', 'Occasional message or card', 'Short calls', 'Meeting in a public place', 'Family events only', 'Regular contact'] },
          { id: 'boundaries', label: 'What I would need for contact to feel okay', hint: 'For example: no talk about my partner, leave if voices are raised.' },
          { id: 'support', label: 'Who supports me with this', hint: 'A friend, partner or therapist.' },
        ],
        saveLabel: 'Save my thoughts',
      }}
    />
  );
}

/** Co-parenting: write a brief, informative, friendly, firm message (Eddy). */
export function CoParentingMessage() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'co_parenting_message',
        title: 'Co-parenting message',
        summary: 'Write a message to your co-parent that is brief, sticks to facts, stays civil and makes one clear request.',
        howTo: [
          'Name what the message is about.',
          'Write the facts only, about the children.',
          'Write one clear request or statement.',
          'Check it for blame, sarcasm or history, and take them out.',
        ],
        fields: [
          { id: 'topic', label: 'What is this about?', options: ['Handover times', 'Holidays', 'School or health', 'Money', 'Rules at each home', 'A change of plan'] },
          { id: 'facts', label: 'The facts, about the children', hint: 'For example: Mia has a dentist appointment on Tuesday at 4pm.' },
          { id: 'request', label: 'My clear request or statement', hint: 'For example: Can you take her, or shall I pick her up at 3.30?' },
          { id: 'check', label: 'Before I send it, I have removed', options: ['Blame', 'Sarcasm', 'The past', 'Comments about them as a person', 'Anything I would not want my child to read'] },
          { id: 'final', label: 'My final message', hint: 'Short and polite. Read it once more before you send.' },
        ],
        saveLabel: 'Save my message',
      }}
    />
  );
}

/** Perinatal: a gentle check-in on how a new parent is doing. */
export function NewParentCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'new_parent_check',
        title: 'New parent check-in',
        summary: 'Notice how you are really doing since the baby arrived, and what support would help. If anything here worries you, talk to your midwife, health visitor or doctor.',
        howTo: [
          'Notice how you have been feeling most days.',
          'Check your sleep and support.',
          'Name anything that worries you.',
          'Choose one thing to ask for this week.',
        ],
        fields: [
          { id: 'feeling', label: 'Most days lately, I have felt', options: ['Okay, mostly', 'Tearful', 'Numb or flat', 'Worried all the time', 'Irritable', 'Disconnected from the baby', 'Happy and tired'] },
          { id: 'sleep', label: 'My sleep and rest', options: ['Getting some rest', 'Broken but manageable', 'Cannot sleep even when I could', 'Exhausted all the time'] },
          { id: 'worry', label: 'Anything that worries me', hint: 'Including frightening thoughts. These are common and treatable. Saying them to a professional will not make them happen.' },
          { id: 'ask', label: 'One thing I will ask for this week', options: ['Someone to take a night feed', 'A meal or shopping', 'Time to shower or nap', 'A walk with a friend', 'To talk to my health visitor or doctor'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Parenting stress: plan a repair after shouting or a hard moment. */
export function RepairWithChild() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'repair_with_child',
        title: 'Repair with my child',
        summary: 'After shouting or a hard moment with your child, plan how to come back together. Repair matters more than never getting it wrong.',
        howTo: [
          'Name what happened, briefly.',
          'Notice what was going on for you.',
          'Plan what you will say to your child.',
          'Choose one thing that might help next time.',
        ],
        fields: [
          { id: 'what', label: 'What happened?', hint: 'For example: I shouted at bedtime when he would not get in bed.' },
          { id: 'me', label: 'What was going on for me', options: ['Tired', 'Stressed about work or money', 'Running late', 'Already overwhelmed', 'Reminded of my own childhood'] },
          { id: 'say', label: 'What I will say', hint: 'For example: I am sorry I shouted. I was tired and it was not your fault. I love you.' },
          { id: 'next', label: 'One thing that might help next time', options: ['Start bedtime earlier', 'Take a breath before responding', 'Prepare the night before', 'Ask for help at that time', 'A short break for me first'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Carers: see what you carry and what could be shared. */
export function CarerLoad() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'carer_load',
        title: 'What I carry',
        summary: 'List what you do as a carer, notice what is wearing you down, and choose something to share or a break to protect.',
        howTo: [
          'Write who you care for.',
          'Tick the things you do.',
          'Pick one task someone else could take on.',
          'Choose one break or thing just for you.',
        ],
        fields: [
          { id: 'who', label: 'Who do I care for?', hint: 'For example: my mum, who has dementia.' },
          { id: 'tasks', label: 'What I do', options: ['Personal care', 'Medication', 'Appointments', 'Shopping and meals', 'Money and paperwork', 'Emotional support', 'Night-time care', 'Constant worrying'] },
          { id: 'share', label: 'One task someone else could take, and who I could ask', hint: 'For example: my brother could do the weekly shop.' },
          { id: 'break', label: 'One break or thing just for me', options: ['A walk', 'Time with a friend', 'A class or hobby', 'Respite care', 'A carers\' group', 'My own doctor\'s appointment'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Sensory differences: map what drains and restores you. */
export function SensoryProfile() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'sensory_profile',
        title: 'My sensory profile',
        summary: 'Notice which senses feel too much or not enough, and what helps, so you can shape your day around how your body works.',
        howTo: [
          'Choose what feels too much.',
          'Choose what you seek more of.',
          'Notice your early signs of overload.',
          'Pick what helps, and one change to try.',
        ],
        fields: [
          { id: 'too_much', label: 'What feels too much', options: ['Noise', 'Bright or flickering light', 'Clothing textures', 'Smells', 'Crowds and busy places', 'Being touched', 'Certain food textures'] },
          { id: 'seek', label: 'What I seek more of', options: ['Movement', 'Deep pressure', 'Fidgeting', 'Strong flavours', 'Music or sound', 'Chewing'] },
          { id: 'signs', label: 'My early signs of overload', options: ['Irritable', 'Cannot think', 'Want to escape', 'Go quiet', 'Headache', 'Tearful'] },
          { id: 'helps', label: 'What helps', options: ['Headphones or earplugs', 'Sunglasses', 'Soft clothes', 'A quiet room', 'Weighted blanket', 'A walk outside'] },
          { id: 'change', label: 'One change I will try this week', hint: 'For example: wear headphones on the train, shop at quieter times.' },
        ],
        saveLabel: 'Save my profile',
      }}
    />
  );
}

/** Rejection sensitivity: check the facts before acting on the wave. */
export function RejectionCheck() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'rejection_check',
        title: 'Did they really reject me?',
        summary: 'When criticism or rejection hits hard, slow down, check the facts, and decide what to do once the wave has eased.',
        howTo: [
          'Write what actually happened, just the facts.',
          'Name what you felt and what you assumed.',
          'Think of other explanations.',
          'Decide what to do, after waiting a while.',
        ],
        fields: [
          { id: 'facts', label: 'What actually happened?', hint: 'Just what was said or done. For example: she replied "ok" to my message.' },
          { id: 'felt', label: 'What I felt', options: ['Shame', 'Hurt', 'Anger', 'Panic', 'Wanting to disappear', 'Wanting to quit'] },
          { id: 'assumed', label: 'What I assumed it meant', hint: 'For example: she is annoyed with me.' },
          { id: 'other', label: 'Other explanations', options: ['They were busy', 'They were tired or stressed', 'It was about the task, not me', 'They did not mean it that way', 'I cannot know yet'] },
          { id: 'do', label: 'What I will do, once the wave has eased', options: ['Wait until tomorrow', 'Ask them gently', 'Let it go', 'Talk to someone I trust', 'Do something soothing first'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Neurodivergence at work or study: identify and ask for adjustments. */
export function AdjustmentsPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'adjustments_plan',
        title: 'Adjustments I need',
        summary: 'Work out what gets in the way at work or study, which changes would help, and how to ask for them.',
        howTo: [
          'Name what gets in the way.',
          'Choose the adjustments that would help most.',
          'Decide who to ask and what to share.',
          'Write what you will say.',
        ],
        fields: [
          { id: 'barriers', label: 'What gets in the way', options: ['Noise or busy space', 'Spoken instructions only', 'Interruptions', 'Too many meetings', 'Unclear expectations', 'Reading or writing load', 'Time pressure'] },
          { id: 'adjust', label: 'Adjustments that would help', options: ['Quieter space or headphones', 'Written instructions', 'Focus time without meetings', 'Flexible hours or home working', 'Regular check-ins', 'Assistive software', 'Extra time'] },
          { id: 'share', label: 'Who I will ask, and how much I will share', hint: 'For example: my manager. I will say what helps without naming a diagnosis.' },
          { id: 'say', label: 'What I will say', hint: 'For example: I work best with written instructions and a quieter space. Could we try that for a month?' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Late diagnosis: revisit past experiences with understanding. */
export function LookingBack() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'looking_back',
        title: 'Looking back with new eyes',
        summary: 'Revisit a past experience you blamed yourself for, and see it again with what you now know about how your brain works.',
        howTo: [
          'Choose a memory that you used to blame yourself for.',
          'Write what you believed about yourself then.',
          'Write what you understand now.',
          'Say something kind to your younger self.',
        ],
        fields: [
          { id: 'memory', label: 'A memory I used to blame myself for', hint: 'For example: always getting in trouble for daydreaming at school.' },
          { id: 'then', label: 'What I believed about myself then', options: ['Lazy', 'Stupid', 'Too sensitive', 'Difficult', 'Weird', 'A failure'] },
          { id: 'now', label: 'What I understand now', hint: 'For example: my brain needed more stimulation, and nobody knew.' },
          { id: 'kind', label: 'Something kind to my younger self', hint: 'For example: you were doing your best without the help you needed.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Recovery: a relapse prevention plan (Marlatt and Gordon). */
export function RelapsePlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'relapse_plan',
        title: 'Relapse prevention plan',
        summary: 'Build a plan to protect the changes you are making to drinking, drugs, gambling or another habit, including what to do if you slip.',
        howTo: [
          'Write why this change matters to you.',
          'Name your high-risk situations and warning signs.',
          'Choose what you will do instead, and who you will contact.',
          'Decide what you will do if you slip.',
        ],
        fields: [
          { id: 'why', label: 'Why this change matters to me', hint: 'For example: to be there for my kids, to feel healthy, to get out of debt.' },
          { id: 'risky', label: 'My high-risk situations', options: ['Payday', 'Weekends', 'Certain people', 'Stress', 'Loneliness', 'Boredom', 'Celebrations', 'After arguments'] },
          { id: 'signs', label: 'My early warning signs', options: ['Skipping what helps', 'Isolating', 'Thinking one will not hurt', 'Romanticising the past', 'Not sleeping', 'Keeping secrets'] },
          { id: 'instead', label: 'What I will do instead, and who I will contact', hint: 'For example: go for a run, call my sister, go to a meeting.' },
          { id: 'slip', label: 'If I slip, I will', hint: 'For example: tell someone the same day, look at what led to it, get back to my plan.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Gambling: choose barriers that slow urges down. */
export function GamblingBarriers() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'gambling_barriers',
        title: 'Gambling barriers',
        summary: 'Choose barriers that put time and distance between an urge and a bet, and plan what to do when urges hit.',
        howTo: [
          'Name when you gamble most.',
          'Pick barriers to set up this week.',
          'Choose what you will do when an urge hits.',
          'Decide who you will tell.',
        ],
        fields: [
          { id: 'when', label: 'When I gamble most', options: ['Payday', 'During sports', 'Late at night', 'When bored', 'When stressed', 'After drinking'] },
          { id: 'barriers', label: 'Barriers I will set up', options: ['Self-exclusion scheme', 'Blocking software', 'Bank gambling block', 'Someone else manages my money', 'Delete apps and accounts', 'Unsubscribe from offers'] },
          { id: 'urge', label: 'When an urge hits, I will', options: ['Wait 30 minutes', 'Go for a walk', 'Call someone', 'Look at what I have lost', 'Use a helpline'] },
          { id: 'tell', label: 'Who I will tell, and what I will ask of them', hint: 'For example: my partner, to look after my bank card for a while.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Screens: change the environment rather than relying on willpower. */
export function ScreenReset() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'screen_reset',
        title: 'Screen reset',
        summary: 'Notice what pulls you into scrolling or gaming, and choose a few changes to your devices and day that make it easier to stop.',
        howTo: [
          'Name what takes most of your time.',
          'Notice when and why you reach for it.',
          'Pick changes to your devices.',
          'Choose what you will do instead.',
        ],
        fields: [
          { id: 'what', label: 'What takes most of my time', options: ['Social media', 'Gaming', 'Videos or streaming', 'News', 'Messaging', 'Shopping'] },
          { id: 'why', label: 'When and why I reach for it', options: ['Bored', 'Avoiding a task', 'Stressed', 'Lonely', 'In bed', 'Habit, without thinking'] },
          { id: 'changes', label: 'Changes I will make', options: ['Turn off notifications', 'App timers or downtime', 'Phone out of the bedroom', 'Move apps off home screen', 'Greyscale mode', 'Log out after use'] },
          { id: 'instead', label: 'What I will do instead', hint: 'For example: read before bed, meet a friend, go to the gym.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Family of someone with an addiction: boundaries, self-care and words (CRAFT). */
export function LovedOneUses() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'loved_one_uses',
        title: 'When someone I love uses',
        summary: 'Plan how to look after yourself, the boundaries you will keep, and what you want to say, when someone you love is struggling with drink, drugs or gambling.',
        howTo: [
          'Name how this is affecting you.',
          'Choose the boundaries you will keep.',
          'Plan what to say, at a calm time.',
          'Choose one thing to look after yourself.',
        ],
        fields: [
          { id: 'effect', label: 'How this is affecting me', options: ['Worried all the time', 'Angry', 'Exhausted', 'Money problems', 'Ashamed', 'Isolated', 'Not sleeping'] },
          { id: 'boundaries', label: 'Boundaries I will keep', options: ['Not lending money', 'Not covering for them', 'Not in the home when using', 'Leaving if they are drunk or high', 'Protecting my own money'] },
          { id: 'say', label: 'What I want to say, when they are sober', hint: 'For example: I love you, and I feel scared when you drive after drinking. I will help you find support when you are ready.' },
          { id: 'me', label: 'One thing I will do for myself', options: ['A family support group', 'Counselling', 'Time with friends', 'Rest', 'Something I enjoy'] },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Eating disorders: plan who to tell and how to get help. */
export function EdSupportPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'ed_support_plan',
        title: 'Eating disorder support plan',
        summary: 'Plan who to tell, what to say and how to get professional help, for yourself or someone you are worried about.',
        howTo: [
          'Name what you have noticed.',
          'Choose who you will tell or talk to.',
          'Write what you want to say.',
          'Choose your first step towards help.',
        ],
        fields: [
          { id: 'noticed', label: 'What I have noticed', options: ['Skipping meals or eating very little', 'Eating a lot and feeling out of control', 'Making myself sick or using laxatives', 'Exercising when I should rest', 'Constant thoughts about food or body', 'Avoiding eating with others'] },
          { id: 'who', label: 'Who I will tell', options: ['A friend', 'A family member', 'My partner', 'My GP', 'My therapist', 'A helpline'] },
          { id: 'say', label: 'What I want to say', hint: 'For example: I have been struggling with food and I am scared. Could you help me book a doctor\'s appointment?' },
          { id: 'step', label: 'My first step towards help', options: ['Book a GP appointment', 'Call a helpline', 'Tell my therapist', 'Look up an eating disorder service'] },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Bulimia and binge eating: plan regular eating times (CBT-ED), never amounts. */
export function RegularEating() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'regular_eating',
        title: 'Regular eating plan',
        summary: 'Plan when you will eat through the day, without long gaps. Regular eating is one of the first steps in treatment for binge eating and bulimia. This plan is about times, not amounts.',
        howTo: [
          'Choose rough times for meals and snacks.',
          'Notice the times that are hardest.',
          'Plan what helps after eating.',
          'Decide what you will do after a hard moment.',
        ],
        fields: [
          { id: 'times', label: 'When I plan to eat', hint: 'For example: breakfast 8, snack 10.30, lunch 1, snack 4, dinner 7, snack 9.' },
          { id: 'hard', label: 'The hardest times', options: ['Mornings', 'Afternoons at work', 'Evenings alone', 'Late at night', 'Weekends', 'After stress'] },
          { id: 'after', label: 'What helps after eating', options: ['Talk to someone', 'Go for a gentle walk', 'Watch something', 'Write down my feelings', 'Stay in a shared space'] },
          { id: 'reset', label: 'After a hard moment, I will', hint: 'For example: eat my next planned meal as normal, rather than skipping it.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** ARFID: small, gradual steps with a new food (food chaining and exposure). */
export function NewFoodSteps() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'new_food_steps',
        title: 'Trying a new food',
        summary: 'Plan small, gradual steps towards a new food, building on foods that already feel safe.',
        howTo: [
          'Choose a food close to one you already eat.',
          'Pick a small step.',
          'Notice what made it hard.',
          'Plan the next step.',
        ],
        fields: [
          { id: 'safe', label: 'A safe food I already eat', hint: 'For example: plain pasta.' },
          { id: 'new', label: 'A similar food to try', hint: 'For example: a different pasta shape.' },
          { id: 'step', label: 'My step', options: ['Look at it', 'Touch it', 'Smell it', 'Lick it', 'Taste a tiny amount', 'Eat a small amount'] },
          { id: 'hard', label: 'What made it hard', options: ['Texture', 'Smell', 'Taste', 'Fear of choking', 'Fear of being sick', 'Not hungry'] },
          { id: 'next', label: 'Next step', hint: 'For example: repeat this three more times, then try tasting it.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Body image and BDD: notice and reduce checking, comparing and hiding. */
export function BodyChecking() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'body_checking',
        title: 'Breaking body checking',
        summary: 'Notice the ways you check, compare or hide your body, and choose one to cut back on, so the worry gets less attention.',
        howTo: [
          'Name what you do.',
          'Notice how you feel afterwards.',
          'Choose one to cut back on.',
          'Choose what you will do instead.',
        ],
        fields: [
          { id: 'do', label: 'What I do', options: ['Checking mirrors', 'Pinching or measuring', 'Weighing', 'Comparing with others', 'Asking how I look', 'Hiding with clothes or make-up', 'Avoiding mirrors or photos'] },
          { id: 'after', label: 'How I feel afterwards', options: ['Briefly relieved', 'Worse', 'Anxious', 'Ashamed', 'Want to check again'] },
          { id: 'cut', label: 'One I will cut back on, and how', hint: 'For example: only use the mirror for brushing teeth.' },
          { id: 'instead', label: 'What I will do instead', hint: 'For example: when I want to check, I will leave the room and text a friend.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Identity: reflect on who you are, at your own pace. */
export function IdentityReflection() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'identity_reflection',
        title: 'Who I am, at my pace',
        summary: 'Reflect on who you are and who you are becoming, with no pressure to reach an answer.',
        howTo: [
          'Name what you are exploring.',
          'Notice moments that feel right, and ones that do not.',
          'Choose what matters to you.',
          'Pick one small, safe step.',
        ],
        fields: [
          { id: 'exploring', label: 'What I am exploring', options: ['My gender', 'My sexuality', 'My faith or beliefs', 'My culture or heritage', 'Who I am after a big change', 'What I want from life'] },
          { id: 'right', label: 'Moments that feel right', hint: 'For example: when friends use my new name.' },
          { id: 'wrong', label: 'Moments that feel wrong or uncomfortable', hint: 'For example: when I have to play a role at work.' },
          { id: 'values', label: 'What matters to me', options: ['Honesty', 'Freedom', 'Family', 'Belonging', 'Safety', 'Creativity', 'Faith', 'Kindness'] },
          { id: 'step', label: 'One small, safe step', hint: 'For example: read one book by someone with a similar experience.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Coming out: plan who to tell, safely and on your terms. */
export function ComingOutPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'coming_out_plan',
        title: 'Telling someone who I am',
        summary: 'Plan whether, who and how to tell someone about your sexuality or gender, with your safety first. You never have to tell anyone.',
        howTo: [
          'Choose who you are thinking of telling.',
          'Check your safety.',
          'Choose how, and write what you might say.',
          'Plan your support for afterwards.',
        ],
        fields: [
          { id: 'who', label: 'Who I am thinking of telling', options: ['A friend', 'A sibling', 'A parent', 'A partner', 'Someone at work', 'Not sure yet'] },
          { id: 'safe', label: 'Is it safe?', options: ['Yes, I think so', 'I am not sure', 'I depend on them for housing or money', 'They might react badly', 'I need a back-up plan'] },
          { id: 'how', label: 'How I might tell them', options: ['Face to face', 'In a letter or message', 'With a friend there', 'Casually, in conversation'] },
          { id: 'say', label: 'What I might say', hint: 'For example: I trust you, and I want you to know I am bisexual. I would love your support.' },
          { id: 'support', label: 'Who I will talk to afterwards', hint: 'For example: my best friend, or an LGBTQ+ helpline.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Faith: reflect on beliefs, doubts and what you want to keep. */
export function FaithValues() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'faith_values',
        title: 'Faith and values',
        summary: 'Reflect on your faith or beliefs, the questions you are carrying, and what you want to keep whatever your path.',
        howTo: [
          'Name what you are struggling with.',
          'Write the question you keep returning to.',
          'Notice what still brings meaning.',
          'Choose who you could talk to.',
        ],
        fields: [
          { id: 'struggle', label: 'What I am struggling with', options: ['Doubt', 'Feeling far from God', 'Guilt or fear', 'Conflict with my community', 'Faith and my identity', 'Leaving my faith', 'Harm I experienced'] },
          { id: 'question', label: 'The question I keep returning to', hint: 'For example: how could a loving God let this happen?' },
          { id: 'meaning', label: 'What still brings meaning', options: ['Prayer or meditation', 'Community', 'Music', 'Nature', 'Helping others', 'Family traditions'] },
          { id: 'talk', label: 'Who I could talk to', options: ['A faith leader', 'A chaplain', 'A friend', 'A therapist', 'Someone outside my community'] },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Bicultural identity: name the tension and what you want to keep. */
export function BetweenCultures() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'between_cultures',
        title: 'Between two cultures',
        summary: 'Name the expectations pulling you in different directions, and what you want to keep from each part of who you are.',
        howTo: [
          'Name the expectations you feel.',
          'Notice where they pull against each other.',
          'Choose what you want to keep.',
          'Decide one conversation or step.',
        ],
        fields: [
          { id: 'expect', label: 'Expectations I feel', options: ['Career', 'Marriage or relationships', 'Religion', 'Living at home', 'Language', 'How I dress or behave', 'Success and achievement'] },
          { id: 'pull', label: 'Where they pull against each other', hint: 'For example: my parents expect me to study medicine; I want to do design.' },
          { id: 'keep', label: 'What I want to keep from each culture', hint: 'For example: family meals and our language; independence in my career.' },
          { id: 'step', label: 'One conversation or step', hint: 'For example: talk to my mum about why this matters to me.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Racism: process an experience and decide what you need. */
export function AfterRacism() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'after_racism',
        title: 'After a racist experience',
        summary: 'Write down what happened, how it affected you and what you need, so you can decide how to respond and look after yourself.',
        howTo: [
          'Write what happened, in your words.',
          'Name how it affected you.',
          'Choose how you want to respond.',
          'Choose something to restore you.',
        ],
        fields: [
          { id: 'what', label: 'What happened', hint: 'Write it as you remember it. Your experience is valid.' },
          { id: 'felt', label: 'How it affected me', options: ['Angry', 'Hurt', 'Shocked', 'Afraid', 'Exhausted', 'Doubting myself', 'Numb'] },
          { id: 'respond', label: 'How I want to respond', options: ['Talk to someone who understands', 'Report it', 'Raise it at work', 'Keep a record', 'Get legal advice', 'Not engage, and protect my energy'] },
          { id: 'restore', label: 'Something to restore me', hint: 'For example: time with friends, music, rest, being with my community.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** Chronic pain and fatigue: pace activity to break boom and bust. */
export function PacingPlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'pacing_plan',
        title: 'Pacing my energy',
        summary: 'Plan a steady amount of activity each day, with breaks before you need them, so good days do not turn into crashes.',
        howTo: [
          'Notice your boom and bust pattern.',
          'Choose activities to break into smaller pieces.',
          'Plan breaks before pain or tiredness build.',
          'Choose a small, steady starting point.',
        ],
        fields: [
          { id: 'pattern', label: 'My pattern on good days', options: ['I do everything at once', 'I catch up on chores', 'I skip breaks', 'I say yes to everything', 'I pay for it later'] },
          { id: 'activities', label: 'Activities I will break into smaller pieces', hint: 'For example: housework in 15-minute chunks across the day.' },
          { id: 'breaks', label: 'How I will take breaks', options: ['Set a timer', 'Rest before I need to', 'Change position', 'Short lie down', 'Relaxation or breathing'] },
          { id: 'start', label: 'My steady starting point', hint: 'For example: a 10-minute walk every day, good day or bad, for two weeks.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Long-term illness: make room for illness and keep hold of what matters (ACT). */
export function LivingWithIllness() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'living_with_illness',
        title: 'Living alongside illness',
        summary: 'Name what your condition has taken and what it asks of you, and choose how to keep hold of what matters most.',
        howTo: [
          'Name what feels hardest right now.',
          'Notice what you can and cannot control.',
          'Choose what matters most to you.',
          'Pick one small way to do some of it.',
        ],
        fields: [
          { id: 'hardest', label: 'What feels hardest right now', options: ['Symptoms', 'Fatigue', 'Appointments and treatment', 'Uncertainty', 'Not being understood', 'What I have lost', 'Work or money'] },
          { id: 'control', label: 'What I can influence', options: ['Sleep', 'Pacing', 'Asking for help', 'Questions for my team', 'How I speak to myself', 'Time with people'] },
          { id: 'matters', label: 'What matters most to me', options: ['Family', 'Friends', 'Work', 'Creativity', 'Faith', 'Being outdoors', 'Learning', 'Helping others'] },
          { id: 'step', label: 'One small, adapted way to do some of it', hint: 'For example: a short video call with a friend instead of going out.' },
        ],
        saveLabel: 'Save',
      }}
    />
  );
}

/** PMDD and perimenopause: track mood with the cycle to share with a doctor. */
export function CycleMoodDiary() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'cycle_mood_diary',
        title: 'Cycle and mood diary',
        summary: 'Note your mood and symptoms alongside your cycle, so you can spot patterns and share them with your doctor. Save one entry a day for at least two cycles.',
        howTo: [
          'Note where you are in your cycle.',
          'Choose how you feel today.',
          'Note body symptoms and sleep.',
          'Add anything else that stood out.',
        ],
        fields: [
          { id: 'cycle', label: 'Where I am in my cycle', options: ['Period', 'Week after my period', 'Middle of my cycle', 'Week before my period', 'Periods irregular', 'Periods have stopped'] },
          { id: 'mood', label: 'How I feel today', options: ['Calm', 'Low', 'Anxious', 'Irritable', 'Tearful', 'Hopeless', 'Overwhelmed', 'Foggy'] },
          { id: 'body', label: 'Body and sleep', options: ['Hot flushes', 'Night sweats', 'Poor sleep', 'Bloating', 'Headache', 'Very tired', 'Sore breasts'] },
          { id: 'notes', label: 'Anything else that stood out', hint: 'For example: snapped at my partner, cried at work, felt like myself again.' },
        ],
        saveLabel: 'Save today',
      }}
    />
  );
}

/** Bipolar disorder and psychosis: a relapse signature and action plan. */
export function EarlyWarningSigns() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'early_warning_signs',
        title: 'My early warning signs',
        summary: 'Map the early signs that you may be becoming unwell, and agree what you and people you trust will do. Share it with your care team.',
        howTo: [
          'Choose your early signs.',
          'Note what tends to trigger them.',
          'Plan what you will do.',
          'Name who to contact.',
        ],
        fields: [
          { id: 'signs', label: 'My early signs', options: ['Sleeping much less', 'Sleeping much more', 'Racing thoughts', 'Talking fast', 'Spending more', 'Feeling suspicious', 'Withdrawing from people', 'Hearing or seeing things', 'Feeling hopeless'] },
          { id: 'triggers', label: 'What tends to set them off', options: ['Lost sleep', 'Stress', 'Alcohol or drugs', 'Missing medication', 'Big life changes', 'Conflict'] },
          { id: 'do', label: 'What I will do', options: ['Protect my sleep', 'Contact my care team', 'Reduce plans', 'Avoid alcohol and drugs', 'Take medication as agreed', 'Tell someone I trust'] },
          { id: 'contact', label: 'Who to contact, and their number', hint: 'For example: my care coordinator, my sister, the crisis line.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Self-harm: a plan for when the urge comes, always with human contact. */
export function UrgePlan() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'urge_plan',
        title: 'When the urge comes',
        summary: 'Plan what you will try and who you will contact when the urge to hurt yourself comes. If you are in danger now, use Get help now.',
        howTo: [
          'Name what usually comes before the urge.',
          'Choose things to try instead.',
          'Choose who you will contact.',
          'Write a reminder to yourself.',
        ],
        fields: [
          { id: 'before', label: 'What usually comes before the urge', options: ['Feeling overwhelmed', 'Feeling numb', 'Anger', 'Shame', 'Feeling rejected', 'Being alone at night', 'Arguments'] },
          { id: 'try', label: 'Things I will try instead', options: ['Wait 15 minutes', 'Hold ice or take a cold shower', 'Intense exercise', 'Write or draw', 'Go somewhere with people', 'Soothing music', 'Put things out of reach'] },
          { id: 'contact', label: 'Who I will contact', hint: 'For example: my friend Sam, my mum, a helpline. Add their numbers.' },
          { id: 'reminder', label: 'A reminder to myself', hint: 'For example: this feeling will pass. I deserve care, not pain.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}

/** Worried about someone: prepare to ask directly about suicide and connect them to help. */
export function AskSomeone() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'ask_someone',
        title: 'Asking someone if they are okay',
        summary: 'Prepare to ask someone you are worried about whether they are thinking about suicide, and plan how to help them reach support. If they are in danger now, call emergency services.',
        howTo: [
          'Name what you have noticed.',
          'Choose the words you will use.',
          'Plan who you will help them contact.',
          'Plan support for yourself.',
        ],
        fields: [
          { id: 'noticed', label: 'What I have noticed', options: ['Talking about wanting to die', 'Saying they are a burden', 'Withdrawing', 'Giving things away', 'Drinking more', 'Seeming hopeless', 'Sudden calm'] },
          { id: 'words', label: 'What I will say', hint: 'For example: I have noticed you seem really low. Are you thinking about suicide?' },
          { id: 'help', label: 'Who I will help them contact', options: ['A crisis line, together', 'Their GP', 'A mental health team', 'Emergency services if in danger', 'Someone else they trust'] },
          { id: 'me', label: 'Who I will talk to afterwards', hint: 'For example: my partner, a crisis line, a friend.' },
        ],
        saveLabel: 'Save my plan',
      }}
    />
  );
}
