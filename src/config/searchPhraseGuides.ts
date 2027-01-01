/**
 * Public reads written around the exact phrases people search when they are
 * struggling ("how to stop overthinking"). Educational, tentative and
 * non-diagnostic; serious topics point to human help. Node-safe: plain data.
 */
import type { LibraryGuide } from './libraryGuides';
import { SEARCH_PHRASE_GUIDES_1 } from './searchPhraseGuidesMore1';
import { SEARCH_PHRASE_GUIDES_2 } from './searchPhraseGuidesMore2';
import { SEARCH_PHRASE_GUIDES_3 } from './searchPhraseGuidesMore3';
import { SEARCH_PHRASE_GUIDES_4 } from './searchPhraseGuidesMore4';

const HELP = 'If you are in danger now, or think you might act on thoughts of harming yourself, contact your local emergency number or open Get help now and choose your country.';

const FIRST_SEARCH_PHRASE_GUIDES: LibraryGuide[] = [
  {
    id: 'how-to-stop-overthinking',
    category: 'thinking',
    title: 'How to stop overthinking',
    summary: 'Why your mind keeps replaying and rehearsing, and practical ways to step out of the loop tonight, without trying to force thoughts away.',
    minutes: 7,
    references: ['Watkins, E. R. (2016). Rumination-Focused Cognitive-Behavioral Therapy for Depression. Guilford Press.', 'Wells, A. (2009). Metacognitive Therapy for Anxiety and Depression. Guilford Press.'],
    tryIt: { label: 'Try the Worry tree', to: '/toolkit' },
    sections: [
      { heading: 'What overthinking usually looks like', body: 'Overthinking often shows up as replaying a conversation, rehearsing something that has not happened yet, or asking "why" and "what if" over and over. It can feel productive, as though one more lap of thinking will finally settle it. Usually it does not. You end up tired, tense and no closer to an answer. Many people notice it most at night, after a mistake, or before something that matters to them.' },
      { heading: 'Why the mind does it', body: 'Repetitive thinking is an attempt to feel safe or in control. When something feels uncertain or important, the brain keeps scanning for a solution or a danger. The problem is that most overthinking is about things you cannot settle by thinking: what someone else meant, what the future holds, or whether you are good enough. Thinking about those topics can bring brief relief, which teaches the mind to keep doing it.' },
      { heading: 'Problem-solving or a loop?', body: 'A helpful question is: "Is there one action I can take on this in the next day?" If yes, write that action down and when you will do it. That is problem-solving. If no, you are probably in a loop, and more thinking will not help. Naming it gently, for example "this is the replaying again", can create a little distance between you and the thought.' },
      { heading: 'Things that may help', body: '- Move your attention outward for two minutes: name five things you can see and three you can hear.\n- Set a short worry time each day, about 15 minutes. When a worry comes outside it, note it down for later.\n- Write the thought on paper. Thoughts often feel smaller and clearer outside your head.\n- Change your body state: a slow walk, washing your face with cool water, or longer out-breaths than in-breaths.\n- Do something with your hands that needs some focus, like cooking, tidying or a puzzle.' },
      { heading: 'If it happens at night', body: 'Keep a notepad by your bed. Write the thought down and add "I will look at this tomorrow at 10am". If you are still awake after about 20 minutes, get up and do something calm in low light until you feel sleepy. Trying hard to stop thinking in bed usually keeps the mind more alert.' },
      { heading: 'A small step for today', body: 'Pick one thought that keeps coming back. Ask: "Can I act on this today?" If you can, write the smallest first step. If you cannot, say to yourself, "I do not have to solve this right now," and give your attention to the next ordinary thing you are doing.' },
      { heading: 'When to look for more support', body: `If overthinking takes up hours of your day, stops you sleeping most nights, or comes with low mood or panic, talking to a GP, doctor or therapist may help. Approaches such as cognitive behavioural therapy can be tailored to repetitive thinking. ${HELP}` },
    ],
  },
  {
    id: 'what-to-do-during-sensory-overload',
    category: 'anxiety',
    title: 'What to do during sensory overload',
    summary: 'What sensory overload can feel like, steps to take in the moment, and ways to plan for busy places, for anyone who finds sound, light or crowds too much.',
    minutes: 7,
    references: ['National Autistic Society. Sensory differences. https://www.autism.org.uk', 'Dunn, W. (2007). Supporting children to participate successfully in everyday life by using sensory processing knowledge. Infants & Young Children, 20(2).'],
    sections: [
      { heading: 'What it can feel like', body: 'Sensory overload happens when what you see, hear, smell or feel is more than your brain can comfortably take in. Noise may feel painfully loud, lights too bright, clothes scratchy, and crowds impossible. You might feel panicky, irritable, tearful, frozen or desperate to leave. Some people shut down and find it hard to speak. It is common in autistic and ADHD people, but anyone can experience it when tired, stressed, unwell or in pain.' },
      { heading: 'Right now: reduce the input', body: '- Leave or step back if you can: a quieter room, a bathroom, outside, or your car.\n- Cover your ears or use earplugs or headphones.\n- Lower the light: close your eyes, wear sunglasses, or face a wall.\n- Stop extra demands: you do not have to talk or explain yet.\n- Use firm, steady pressure if it helps: hug yourself, press your palms together, or use a heavy blanket or coat.' },
      { heading: 'Then: help your body settle', body: 'Once the input is lower, slower breathing can help, with the out-breath a little longer than the in-breath. Focus on one simple, steady sense, such as the feel of your feet on the floor or a familiar object in your hand. Sip some water. Give yourself time: settling can take minutes or hours, and that is not a failure.' },
      { heading: 'Telling people what you need', body: 'It helps to have a short phrase ready, like "I am overloaded and need a few minutes somewhere quiet." You can save it on your phone to show someone if speaking feels too hard. Overload is not rudeness or overreacting. You are allowed to leave, take breaks and ask for adjustments at work, school or college.' },
      { heading: 'Planning ahead', body: '- Notice your early signs, like irritability, clenching or losing track of words, and take a break then.\n- Carry a small kit: earplugs, sunglasses, a fidget item, water and a snack.\n- Visit busy places at quieter times when you can.\n- Leave recovery time after big events, and be kind to yourself if you need a quiet evening.' },
      { heading: 'A small step for today', body: 'Write down the three things that most often overwhelm you and one thing that helps with each. Keep the list on your phone so it is there when thinking feels hard.' },
      { heading: 'When to look for more support', body: `If overload is frequent, stops you doing things that matter, or you wonder whether you might be autistic or have ADHD, a GP or doctor can talk through assessment and support. An occupational therapist can help plan sensory adjustments. Sudden new sensitivity together with headache, confusion or other physical symptoms needs prompt medical advice. ${HELP}` },
    ],
  },
  {
    id: 'how-to-calm-a-panic-attack',
    category: 'anxiety',
    title: 'How to calm a panic attack',
    summary: 'What happens in the body during a panic attack, what to do while it is happening, and how to feel less afraid of the next one.',
    minutes: 6,
    references: ['NHS. Panic disorder. https://www.nhs.uk/mental-health/conditions/panic-disorder/', 'Clark, D. M. (1986). A cognitive approach to panic. Behaviour Research and Therapy, 24(4).'],
    tryIt: { label: 'Open Calm now', to: '/toolkit' },
    sections: [
      { heading: 'What a panic attack is', body: 'A panic attack is a sudden rush of intense fear with strong body sensations: a racing heart, chest tightness, shaking, sweating, dizziness, tingling, or feeling unreal. Many people fear they are having a heart attack, losing control or going to faint. These feelings are frightening, but they come from the body\'s alarm system firing when there is no physical danger. They usually peak within about ten minutes and then ease.' },
      { heading: 'While it is happening', body: '- Remind yourself: "This is panic. It is very uncomfortable, and it will pass."\n- Slow your breathing: in gently through your nose for about four, out slowly for about six. Do not force deep breaths.\n- Plant your feet and press them into the floor. Notice the support under you.\n- Name things around you: five you can see, four you can touch, three you can hear.\n- Try not to fight the sensations. Let them rise and fall like a wave.' },
      { heading: 'Why fighting it can make it worse', body: 'Panic often grows when we treat body sensations as signs of danger. A fast heartbeat leads to the thought "something is wrong", which raises the alarm further. Allowing the sensations, even while they are unpleasant, can help them pass more quickly.' },
      { heading: 'After it passes', body: 'You might feel shaky, tired or tearful. Have some water, rest, and do something gentle. It can help to note what was happening before, without blaming yourself. Over time, this can show patterns such as tiredness, caffeine, crowded places or worry about health.' },
      { heading: 'Being less afraid of the next one', body: 'Many people start avoiding places where panic happened. That makes sense, but it can shrink life and keep the fear going. Therapy approaches like CBT help people slowly return to these places and learn that panic is survivable. Many people find they improve a lot.' },
      { heading: 'A small step for today', body: 'Write a short panic card for your phone: "This is panic. It peaks and passes.", one thing to hold or look at, and one person to text. Read it once now, while calm, so it is ready when you need it.' },
      { heading: 'When to look for more support', body: `If you have chest pain, breathlessness or symptoms that feel different from usual, or you have never been checked, get urgent medical advice, as these can have physical causes. If panic attacks are frequent or you are avoiding places, a GP or therapist can help. ${HELP}` },
    ],
  },
  {
    id: 'why-do-i-feel-guilty-resting',
    category: 'pressure-and-overload',
    title: 'Why do I feel guilty when I rest?',
    summary: 'Where rest guilt comes from, why your body still needs rest you have not "earned", and gentle ways to practise resting without the inner critic.',
    minutes: 6,
    references: ['Neff, K. D. (2011). Self-Compassion. William Morrow.', 'Sonnentag, S., & Fritz, C. (2015). Recovery from job stress. Journal of Organizational Behavior, 36(S1).'],
    sections: [
      { heading: 'What rest guilt feels like', body: 'You sit down and a voice says you should be doing something. You feel lazy, behind or selfish. Even on a day off you check messages, tidy, or plan, and it never feels like enough. Rest becomes something you must earn by finishing everything, which rarely happens.' },
      { heading: 'Where it often comes from', body: 'Many people learn early that their worth depends on being useful, busy or productive. Work cultures, money pressure, caring responsibilities and social media can add to this. Rest guilt is not a personal flaw. It is often a learned rule: "I am only allowed to stop when everything is done."' },
      { heading: 'Why rest still matters', body: 'Research on recovery suggests that real breaks, where you mentally switch off from demands, help restore energy, mood and concentration. Rest is part of how people keep going, not the opposite of it. Without it, stress and exhaustion tend to build.' },
      { heading: 'Things that may help', body: '- Notice the guilty thought and name it: "That is the rest-guilt rule."\n- Plan rest in advance, like an appointment, so it feels allowed.\n- Start small: ten minutes with no task and no phone.\n- Ask, "What would I say to a friend who was this tired?"\n- Rest in ways that actually restore you: walking, sleep, quiet, time with people you feel safe with.' },
      { heading: 'A small step for today', body: 'Choose ten minutes today to do nothing useful and put it in your calendar. When the guilt comes, write down the task it is pushing you towards and when you will do it, then carry on resting.' },
      { heading: 'When to look for more support', body: `If you cannot rest even when exhausted, or guilt and pressure come with low mood, sleep problems or burnout, a therapist can help you look at the rules behind it. ${HELP}` },
    ],
  },
  {
    id: 'how-to-stop-feeling-overwhelmed',
    category: 'pressure-and-overload',
    title: 'How to stop feeling overwhelmed',
    summary: 'A simple way to get through a day when everything feels like too much: shrink the list, settle your body, and pick one next step.',
    minutes: 6,
    references: ['Lazarus, R. S., & Folkman, S. (1984). Stress, Appraisal, and Coping. Springer.', 'Mental Health Foundation. Stress. https://www.mentalhealth.org.uk'],
    sections: [
      { heading: 'What overwhelm feels like', body: 'Overwhelm is the sense that demands are bigger than what you have to meet them. Your mind jumps between tasks, you cannot start anything, and small things feel huge. You may feel tearful, snappy, frozen or numb.' },
      { heading: 'First, settle your body', body: 'When you are overwhelmed, planning is harder. Take one minute first: feet on the floor, three slow out-breaths, shoulders down. This is not wasting time. It helps your thinking come back online.' },
      { heading: 'Then shrink the list', body: '- Write everything down, to get it out of your head.\n- Circle what truly has to happen today. Usually it is fewer things than it feels.\n- Move, delay or drop the rest, and tell people if needed.\n- Break the first circled task into a step that takes five minutes.' },
      { heading: 'One thing at a time', body: 'Multitasking adds to overwhelm. Do the five-minute step, then decide the next. Finishing something small gives a sense of movement, which can ease the frozen feeling.' },
      { heading: 'Ask for help', body: 'Overwhelm often comes from carrying too much alone. Is there one task someone else could do, or one deadline you could ask to move? Asking is a skill, not a weakness.' },
      { heading: 'A small step for today', body: 'Write a list, circle one must-do, and do the first five minutes of it. That counts.' },
      { heading: 'When to look for more support', body: `If overwhelm lasts for weeks, affects sleep and eating, or you feel hopeless, talk to a GP, doctor or therapist. ${HELP}` },
    ],
  },
  {
    id: 'how-to-deal-with-loneliness',
    category: 'relationships',
    title: 'How to deal with loneliness',
    summary: 'Loneliness is common and painful. Understand what it is telling you, and small, realistic steps toward feeling more connected.',
    minutes: 6,
    references: ['Cacioppo, J. T., & Patrick, W. (2008). Loneliness. W. W. Norton.', 'Campaign to End Loneliness. https://www.campaigntoendloneliness.org'],
    sections: [
      { heading: 'What loneliness is', body: 'Loneliness is the painful gap between the connection you want and the connection you have. You can feel lonely in a crowd, in a relationship, or after a move, break-up, loss or change of job. It is a signal, like hunger, that you need connection. It says nothing bad about your worth.' },
      { heading: 'Why it can be hard to reach out', body: 'When people feel lonely for a while, they can become more alert to rejection, and social situations can start to feel risky. This can lead to pulling back, which deepens loneliness. Noticing this loop can make it easier to take small steps anyway.' },
      { heading: 'Small steps toward connection', body: '- Send one low-pressure message, such as "Saw this and thought of you."\n- Go back to places with regular faces: a café, gym class, place of worship or library.\n- Join something built around an activity, like volunteering or a club, so talking is not the main task.\n- Have short, friendly exchanges with neighbours or shop staff. They count.' },
      { heading: 'Being with yourself', body: 'Time alone can also feel gentler when you treat yourself with care: a walk, music you love, cooking something nice. This is not a replacement for connection, but it can soften the edge.' },
      { heading: 'A small step for today', body: 'Think of one person you used to enjoy talking to. Send them a short message today, without expecting a long reply.' },
      { heading: 'When to look for more support', body: `If loneliness comes with low mood, losing interest in things, or thoughts that life is not worth living, please talk to a GP, doctor or therapist. ${HELP}` },
    ],
  },
  {
    id: 'how-to-stop-being-so-hard-on-yourself',
    category: 'self-compassion',
    title: 'How to stop being so hard on yourself',
    summary: 'Why the inner critic is so loud, and practical ways to speak to yourself with the fairness you would give a friend.',
    minutes: 6,
    references: ['Gilbert, P. (2009). The Compassionate Mind. Constable.', 'Neff, K. D. (2011). Self-Compassion. William Morrow.'],
    sections: [
      { heading: 'What it sounds like', body: 'You make a small mistake and the inner voice says "you are useless" or "you always mess things up". You hold yourself to standards you would never hold others to, and praise slides off while criticism sticks.' },
      { heading: 'Why the critic exists', body: 'Self-criticism is often an attempt to protect you: to avoid rejection, failure or embarrassment by pushing you harder. Many people learned it from past experiences. The trouble is that harsh criticism tends to increase shame and fear, which makes change harder, not easier.' },
      { heading: 'Things that may help', body: '- Notice the critic and give it a name, so you can see it as a voice rather than the truth.\n- Ask, "What would I say to a friend in this situation?" Then say that to yourself.\n- Separate the action from the person: "I made a mistake" instead of "I am a failure."\n- Place a hand on your chest and breathe slowly when shame rises. Soothing the body helps.\n- Write down one thing you handled well today, however small.' },
      { heading: 'Self-compassion is not letting yourself off', body: 'Being kind to yourself does not mean ignoring mistakes. It means looking at them honestly, from a steadier place, so you can learn and repair without being crushed.' },
      { heading: 'A small step for today', body: 'Next time the critic speaks, pause and rewrite the sentence as you would for a friend. Say it once, quietly.' },
      { heading: 'When to look for more support', body: `If self-criticism is constant, or comes with low mood, self-harm or feeling worthless, a therapist can help; compassion-focused therapy works directly with this. ${HELP}` },
    ],
  },
  {
    id: 'how-to-cope-with-grief',
    category: 'grief',
    title: 'How to cope with grief',
    summary: 'Grief has no correct timeline or order. Understand common reactions and gentle ways to carry loss day by day.',
    minutes: 7,
    references: ['Stroebe, M., & Schut, H. (1999). The dual process model of coping with bereavement. Death Studies, 23(3).', 'Cruse Bereavement Support. https://www.cruse.org.uk'],
    sections: [
      { heading: 'What grief can feel like', body: 'Grief can bring sadness, numbness, anger, guilt, relief, longing and exhaustion, sometimes all in one day. It can affect sleep, appetite, memory and concentration. You might feel fine one moment and overwhelmed the next. All of this is common.' },
      { heading: 'There is no right way', body: 'You may have heard of "stages" of grief, but most people do not move through them in order. Researchers describe people moving back and forth between facing the loss and taking breaks from it. Both are healthy. Laughing or having a good day does not mean you have stopped caring.' },
      { heading: 'Things that may help', body: '- Keep basic routines: eating, sleeping, getting outside.\n- Talk about the person or the loss with someone who will listen.\n- Allow waves of feeling, and let them pass.\n- Find small rituals: a photo, a letter, visiting a meaningful place.\n- Expect harder days around anniversaries and birthdays, and plan support for them.' },
      { heading: 'Grief is not only about death', body: 'People also grieve relationships, health, pregnancies, homes, jobs, countries and futures they hoped for. These losses are real and deserve care.' },
      { heading: 'A small step for today', body: 'Do one kind thing for your body today, like a short walk or a proper meal, and tell one person how you are actually doing.' },
      { heading: 'When to look for more support', body: `If grief stays very intense for a long time, stops you functioning, or you feel you cannot go on, talk to a GP, doctor, bereavement service or therapist. ${HELP}` },
    ],
  },
  {
    id: 'how-to-set-boundaries',
    category: 'boundaries',
    title: 'How to set boundaries without feeling guilty',
    summary: 'What boundaries are, why saying no feels so hard, and simple words for setting limits kindly and clearly.',
    minutes: 6,
    references: ['Linehan, M. M. (2015). DBT Skills Training Manual (2nd ed.), interpersonal effectiveness (DEAR MAN). Guilford Press.'],
    sections: [
      { heading: 'What a boundary is', body: 'A boundary is a limit you set about what you will and will not do, or what you need, to look after yourself. It is about your own actions, not controlling other people.' },
      { heading: 'Why it feels hard', body: 'Many people fear conflict, rejection or being seen as selfish. If you grew up keeping others happy to stay safe, saying no can feel dangerous. Guilt after setting a boundary is common and does not mean you did something wrong.' },
      { heading: 'Simple words you can use', body: '- "I can\'t take that on this week."\n- "I need to think about it and will let you know tomorrow."\n- "I\'m happy to help with X, but not Y."\n- "When that happens, I feel upset. I\'d like us to try it differently."\nKeep it short. You do not need a long explanation.' },
      { heading: 'Expect some pushback', body: 'People who are used to you saying yes may be surprised. Stay calm and repeat yourself kindly. Their discomfort is not a sign your boundary is wrong.' },
      { heading: 'A small step for today', body: 'Pick one small, low-risk request you would usually say yes to, and practise "Let me get back to you."' },
      { heading: 'When to look for more support', body: `If a relationship involves fear, threats, control or harm, boundaries alone may not keep you safe; speak to a domestic abuse service or emergency services. ${HELP}` },
    ],
  },
  {
    id: 'how-to-deal-with-burnout',
    category: 'burnout',
    title: 'How to recover from burnout',
    summary: 'Signs of burnout, why rest alone sometimes is not enough, and realistic steps toward recovery at work and at home.',
    minutes: 7,
    references: ['World Health Organization. Burn-out an "occupational phenomenon": ICD-11. https://www.who.int', 'Maslach, C., & Leiter, M. P. (2016). Understanding the burnout experience. World Psychiatry, 15(2).'],
    sections: [
      { heading: 'What burnout can feel like', body: 'Burnout often looks like deep exhaustion, feeling detached or cynical about work or caring, and feeling less effective. You may dread the day, feel numb, get ill more often, and find small tasks heavy.' },
      { heading: 'Why it happens', body: 'Burnout usually builds from long-term stress without enough recovery, control, support or recognition. It is often about the situation, not just the person, so recovery may involve changing demands as well as resting.' },
      { heading: 'Steps toward recovery', body: '- Protect sleep, food and some daily movement first.\n- Look at what you can reduce, delegate or pause, even temporarily.\n- Speak to a manager, HR or occupational health about workload or adjustments if it is safe to.\n- Create a clear end to the working day.\n- Reconnect with something outside work that is yours.' },
      { heading: 'Go slowly', body: 'Recovery is often slower than people hope. Energy may return in uneven steps. Pushing hard to "fix" burnout quickly can repeat the pattern.' },
      { heading: 'A small step for today', body: 'Choose one demand to drop or shrink this week, and tell the person it affects.' },
      { heading: 'When to look for more support', body: `If exhaustion is severe, lasting, or comes with low mood, a GP or doctor can check for physical causes and talk through time off and support. ${HELP}` },
    ],
  },
  {
    id: 'how-to-get-over-a-breakup',
    category: 'relationships',
    title: 'How to get over a breakup',
    summary: 'Why a breakup can hurt in your body as well as your mind, what tends to help in the first weeks, and how to rebuild a life that feels like yours.',
    minutes: 7,
    references: ['Fisher, H. E., Brown, L. L., Aron, A., Strong, G., & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1).', 'Sbarra, D. A., & Emery, R. E. (2005). The emotional sequelae of nonmarital relationship dissolution. Personal Relationships, 12(2).', 'Larson, G. M., & Sbarra, D. A. (2015). Participating in research on romantic breakups promotes emotional recovery via changes in self-concept clarity. Social Psychological and Personality Science, 6(4).'],
    tryIt: { label: 'Try the "My heart is broken" Moment', to: '/moments/heartbreak' },
    sections: [
      { heading: 'Why it hurts so much', body: 'The end of a relationship can feel physical: a heavy chest, poor sleep, no appetite, or a restless pull towards the other person. Research suggests rejection in love activates some of the same brain systems involved in craving and reward. These reactions are real, and they usually ease with time.' },
      { heading: 'What is normal in the first weeks', body: 'Waves of sadness, anger, relief, guilt or longing can all arrive in the same day. You may replay conversations or check their profiles. Many people feel worst in the evenings and at weekends, when the old routine leaves a gap.' },
      { heading: 'Things that tend to help', body: '- Keep a basic routine: meals, sleep, some daylight and movement.\n- Limit contact and checking for a while. Muting or archiving can feel kinder than deleting.\n- Tell one or two people what happened, so you are not carrying it alone.\n- Write about the relationship as a whole story, good and hard parts, rather than replaying single moments.\n- Plan small things for the hours that feel emptiest.' },
      { heading: 'When you want to message them', body: 'The urge to text often peaks late at night or after a trigger. Pause first: breathe out slowly, then write the message somewhere private instead of sending it. Ask what you need right now, such as comfort or answers, and whether someone else or something else could meet that need tonight.' },
      { heading: 'Rebuilding who you are', body: 'Breakups can blur your sense of who you are, especially after a long relationship. Small steps help: returning to a hobby, seeing friends you drifted from, or trying something that is only yours. A clearer sense of self is linked with feeling better over time.' },
      { heading: 'A small step for today', body: 'Choose one hour that feels hardest, often the evening, and plan one small thing for it: a call, a walk, a meal with someone, or a film you have wanted to see.' },
      { heading: 'When to look for more support', body: `If low mood lasts most days for more than two weeks, you stop eating or sleeping, or you feel unsafe, talk to a GP, doctor or therapist. ${HELP}` },
    ],
  },
  {
    id: 'how-to-stop-texting-your-ex',
    category: 'relationships',
    title: 'How to stop texting your ex',
    summary: 'Why the urge to message an ex can feel so strong, and simple steps to pause, meet the need underneath, and get through the hardest moments.',
    minutes: 6,
    references: ['Fisher, H. E., Brown, L. L., Aron, A., Strong, G., & Mashek, D. (2010). Reward, addiction, and emotion regulation systems associated with rejection in love. Journal of Neurophysiology, 104(1).', 'Marshall, T. C. (2012). Facebook surveillance of former romantic partners: Associations with postbreakup recovery and personal growth. Cyberpsychology, Behavior, and Social Networking, 15(10).'],
    tryIt: { label: 'Try the "I want to message my ex" Moment', to: '/moments/message-my-ex' },
    sections: [
      { heading: 'Why the urge is so strong', body: 'After a breakup the mind looks for the person who used to bring comfort. A message can promise relief, an answer or a sense of being close again. The urge usually comes in waves and passes within minutes if you do not act on it straight away.' },
      { heading: 'What usually happens next', body: 'A reply can bring brief relief and then more waiting and checking. No reply can feel like a fresh rejection. Research also links frequent checking of an ex online with slower recovery. This does not mean you did something wrong; it means the pull is strong.' },
      { heading: 'Pause before you send', body: '- Put the phone down and breathe out slowly a few times.\n- Write the message somewhere private instead, such as a note on your phone.\n- Wait 20 minutes, then reread it and decide calmly.\n- If you still want to send it the next day, you can choose then.' },
      { heading: 'Meet the need another way', body: 'Ask what you need right now. If it is comfort, message a friend or do something soothing. If it is answers, write down your questions; some may never be answered, and that is painful but survivable. If it is to feel less alone, be around people, even quietly.' },
      { heading: 'Make it easier on yourself', body: 'Mute or archive the chat for now. Remove shortcuts that lead to their profile. Notice your trigger times, such as late at night or after drinking, and plan something for those moments.' },
      { heading: 'A small step for today', body: 'Write the message you want to send, keep it private, and choose one person you could contact instead tonight.' },
      { heading: 'When to look for more support', body: `If the urge feels out of control, you feel unsafe, or there was abuse in the relationship, talk to someone you trust, a doctor or a support service. ${HELP}` },
    ],
  },
];

/** Common questions for the first reads, answered on the page and marked up for search. */
const FIRST_FAQ: Record<string, { q: string; a: string }[]> = {
  'how-to-stop-overthinking': [
    { q: 'Why do I overthink everything?', a: 'Overthinking is the mind trying to feel safe or in control when something feels uncertain or important. Stress and tiredness make it stronger.' },
    { q: 'How do I stop overthinking at night?', a: 'Write the thought down with a time to look at it tomorrow, then return to something calm. If you cannot settle, get up for a while.' },
    { q: 'Is overthinking a sign of anxiety?', a: 'It is common in anxiety and low mood. If it takes up hours of your day, talk to a doctor or therapist.' },
  ],
  'what-to-do-during-sensory-overload': [
    { q: 'What does sensory overload feel like?', a: 'Sounds, lights, smells or touch feel too intense, and you may feel panicky, irritable, frozen or desperate to escape.' },
    { q: 'How do I calm sensory overload quickly?', a: 'Reduce the input first: leave, cover your ears, dim lights or close your eyes. Then let your body settle somewhere quieter.' },
    { q: 'Is sensory overload linked to autism or ADHD?', a: 'It is common in autistic people and people with ADHD, but anyone can experience it, especially when stressed or tired.' },
  ],
  'how-to-calm-a-panic-attack': [
    { q: 'How long does a panic attack last?', a: 'Most panic attacks peak within about 10 minutes and ease within 20 to 30 minutes.' },
    { q: 'Can a panic attack hurt me?', a: 'A panic attack feels frightening but is not dangerous in itself. If you have chest pain or are unsure, get checked by a doctor.' },
    { q: 'What should I do during a panic attack?', a: 'Stay where you are if safe, remind yourself it will pass, and focus on something outside you. Fighting the feeling tends to make it stronger.' },
  ],
  'why-do-i-feel-guilty-resting': [
    { q: 'Why do I feel guilty when I rest?', a: 'Often because you learned that your worth comes from being productive. Rest can feel like breaking a rule, even when you need it.' },
    { q: 'Is rest productive?', a: 'Rest helps focus, memory, mood and health. It is part of working well, not the opposite of it.' },
    { q: 'How do I rest without feeling lazy?', a: 'Plan rest on purpose, as you would any task, and notice the guilt without obeying it. It eases with practice.' },
  ],
  'how-to-stop-feeling-overwhelmed': [
    { q: 'What do I do when everything feels like too much?', a: 'Write everything down, circle what truly has to happen today, and do the first five minutes of one task.' },
    { q: 'Why do I get overwhelmed so easily?', a: 'Tiredness, stress, carrying too much alone and not having clear priorities all make overwhelm more likely.' },
    { q: 'Is constant overwhelm a sign of burnout?', a: 'It can be. If overwhelm lasts for weeks with exhaustion and detachment, talk to a doctor.' },
  ],
  'how-to-deal-with-loneliness': [
    { q: 'How do I stop feeling lonely?', a: 'Small, regular contact helps most: one message, one regular activity, one conversation. Connection builds through repetition.' },
    { q: 'Can you feel lonely around people?', a: 'Yes. Loneliness is about not feeling understood or connected, not just about being alone.' },
    { q: 'Is loneliness bad for health?', a: 'Long-term loneliness is linked to poorer mental and physical health. Reaching out is worth the effort.' },
  ],
  'how-to-stop-being-so-hard-on-yourself': [
    { q: 'Why am I so hard on myself?', a: 'Harsh self-talk often comes from high standards learned early, or a belief that criticism keeps you on track.' },
    { q: 'Does self-compassion make you lazy?', a: 'Research suggests the opposite: people who treat themselves kindly after mistakes are more likely to try again.' },
    { q: 'How do I talk to myself more kindly?', a: 'Ask what you would say to a friend in the same situation, and say that to yourself.' },
  ],
  'how-to-cope-with-grief': [
    { q: 'How long does grief last?', a: 'There is no set time. The sharpest pain usually eases over months, but grief can come in waves for much longer.' },
    { q: 'Is it normal to feel angry when grieving?', a: 'Yes. Anger, guilt, numbness and even relief are all common parts of grief.' },
    { q: 'When does grief need professional help?', a: 'If grief stops you functioning for a long time, or you feel hopeless or unsafe, talk to a doctor or grief counsellor.' },
  ],
  'how-to-set-boundaries': [
    { q: 'What is an example of a healthy boundary?', a: '"I do not answer work messages after 7pm" or "I can stay for an hour, then I need to go." A boundary describes what you will do.' },
    { q: 'How do I set boundaries without feeling guilty?', a: 'Keep it short and kind, expect some discomfort, and remember the guilt is usually from breaking an old habit.' },
    { q: 'What if someone ignores my boundaries?', a: 'Repeat it calmly and follow through on what you said you would do. Repeated disregard is worth taking seriously.' },
  ],
  'how-to-deal-with-burnout': [
    { q: 'What are the signs of burnout?', a: 'Exhaustion, feeling detached or cynical about work, and feeling less effective, usually after long periods of stress.' },
    { q: 'How long does it take to recover from burnout?', a: 'It varies from weeks to months. Reducing load, resting properly and changing what caused it all matter.' },
    { q: 'Is burnout the same as depression?', a: 'They overlap but are not the same. Burnout is tied to work or caring stress. If low mood spreads to everything, talk to a doctor.' },
  ],
  'how-to-get-over-a-breakup': [
    { q: 'How long does it take to get over a breakup?', a: 'It varies widely. Cutting contact, leaning on friends and keeping routines usually helps the pain ease over weeks to months.' },
    { q: 'Should I stay friends with my ex?', a: 'Often not straight away. Some distance usually makes it easier to heal, whatever you decide later.' },
    { q: 'Is it normal to feel physically sick after a breakup?', a: 'Yes. Breakups can affect sleep, appetite and energy. If it lasts weeks, talk to a doctor.' },
  ],
  'how-to-stop-texting-your-ex': [
    { q: 'Why do I want to text my ex?', a: 'Missing someone, loneliness, or wanting closure can all create a strong urge. It usually peaks and then passes if you wait.' },
    { q: 'How do I stop myself from texting my ex?', a: 'Write the message somewhere private, wait 24 hours, and contact a friend instead. Muting or archiving their chat helps.' },
    { q: 'Is it bad to text your ex?', a: 'It often restarts the pain and delays healing, especially soon after a breakup.' },
  ],
};

export const SEARCH_PHRASE_GUIDES: LibraryGuide[] = [
  ...FIRST_SEARCH_PHRASE_GUIDES.map((g) => ({ ...g, faq: g.faq ?? FIRST_FAQ[g.id] })),
  ...SEARCH_PHRASE_GUIDES_1,
  ...SEARCH_PHRASE_GUIDES_2,
  ...SEARCH_PHRASE_GUIDES_3,
  ...SEARCH_PHRASE_GUIDES_4,
];
