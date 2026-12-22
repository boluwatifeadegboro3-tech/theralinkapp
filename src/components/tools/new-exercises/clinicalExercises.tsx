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
