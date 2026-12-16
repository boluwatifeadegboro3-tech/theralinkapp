import { BookOpen, Clock, Compass, Gift, Heart, Home, ListChecks, MapPin, MessageCircle, MessageSquare, PenLine, Phone, Repeat, Scale, Signpost, Sofa, Users } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Heartbreak — after a break-up or a relationship ending. */
export function HeartbreakMoment() {
  usePageMeta({ title: 'Heartbreak', description: 'For the ache after a break-up or a relationship ending: name what is hardest, decide about contact, and plan this evening.' });
  return (
    <GuidedStepsMoment
      momentId="heartbreak"
      route="/moments/heartbreak"
      resumeTitle="Heartbreak"
      toolType="heartbreak_kind_thing"
      headingPlain="When your heart"
      headingEmphasis="is hurting"
      subtitle="A relationship ending can hurt in the body as well as the mind. You do not have to make sense of it all today."
      howItWorks="The hardest hours after a break-up are predictable: evenings, weekends, the moment you want to check your phone. Deciding ahead of time what you will do in them is what gets you through."
      steps={[
        {
          icon: Scale, label: 'What is hardest right now?', body: 'Pick any that fit. The rest of this is about that.', kind: 'choice', field: 'hardest',
          options: ['Missing them', 'Anger at how it ended', 'Being alone', 'Not knowing what happens next'],
          optionTags: ['For missing them', 'For anger', 'For being alone', 'For not knowing'],
          optionKeywords: [['miss', 'missing', 'want them back', 'think about them'], ['angry', 'anger', 'cheated', 'lied', 'unfair', 'how it ended'], ['alone', 'lonely', 'on my own', 'empty house', 'nobody'], ['next', 'future', "don't know", 'what now', 'uncertain', 'start again']],
        },
        { icon: Heart, label: 'Let it be real', body: 'Say quietly: "This hurts because it mattered."', doneLabel: 'I said it', waitForTap: true },
        { icon: Phone, label: 'Decide about contact now', body: 'Decide it now, not at midnight: no messages and no checking their profile today. Mute or archive the chat so it is not the first thing you see.', forOption: [0], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'Let the anger out here', body: 'Write what you want to say to them, as strongly as you feel it. Nothing is sent.', kind: 'write', field: 'anger', placeholder: 'What I want to say is…', onlyFor: [1] },
        { icon: Compass, label: 'One thing you do know', body: 'Write one thing about next week that is already in place: work, a friend, a routine.', kind: 'write', field: 'known', placeholder: 'Next week I still have…', onlyFor: [3] },
        { icon: Users, label: 'Who is with you in this?', body: 'Name one person you can be honest with, and what you will say to them today.', kind: 'write', field: 'support', placeholder: 'I will tell… that…', forOption: [2] },
        { icon: PenLine, label: 'A plan for this evening', body: 'Evenings are usually the hardest part. What will you do this evening? Go hour by hour if it helps.', kind: 'write', field: 'kind_thing', placeholder: 'This evening I will…' },
      ]}
      finishLabel="I have a plan for tonight"
      doneText="Heartbreak eases in waves. Come back whenever one arrives."
    />
  );
}

/** Jealousy or envy — notice it without acting on it. */
export function JealousMoment() {
  usePageMeta({ title: 'Feeling jealous', description: 'When jealousy or envy shows up: name what set it off, find what it is pointing to, and choose a response you will feel okay about.' });
  return (
    <GuidedStepsMoment
      momentId="jealous"
      route="/moments/jealous"
      resumeTitle="Feeling jealous"
      toolType="jealous_wish"
      headingPlain="When jealousy"
      headingEmphasis="shows up"
      subtitle="Jealousy is a common feeling. It often points to something you care about or fear losing."
      howItWorks="Jealousy fires quickly and pushes you to act straight away. Separating what happened from what you are guessing lets you answer in a way that fits your values."
      steps={[
        { icon: PenLine, label: 'What set it off?', body: 'What did you see, hear or imagine just before the feeling arrived?', kind: 'write', field: 'trigger', placeholder: 'It started when…' },
        { icon: Scale, label: 'Fact or fear?', body: 'What do you know happened? What is your mind guessing?', doneLabel: 'Done', waitForTap: true },
        { icon: Signpost, label: 'What it points to', body: 'Jealousy often shows what we want. What might you be wishing for?', kind: 'write', field: 'wish', placeholder: 'I think I want…' },
        {
          icon: MessageCircle, label: 'Choose your response', body: 'Pick the one you will feel okay about tomorrow. Do not reply, post or say anything until you have.', kind: 'choice', field: 'response',
          options: ['Wait until tomorrow', 'Ask them calmly about it', 'Say what I need', 'Step away from what set it off'],
          optionTags: ['For waiting', 'For asking calmly', 'For saying what you need', 'For stepping away'],
          optionKeywords: [['wait', 'tomorrow', 'sleep on it', 'later'], ['ask', 'question', 'talk to them', 'check'], ['need', 'tell them', 'say', 'want'], ['step away', 'mute', 'unfollow', 'leave', 'close the app', 'block']],
        },
        { icon: Clock, label: 'Set it down until tomorrow', body: 'Put the phone away. If it still matters tomorrow, you can decide what to do with a clearer head.', onlyFor: [0], doneLabel: 'Okay', waitForTap: true },
        { icon: MessageSquare, label: 'Your calm question', body: 'Ask, do not accuse. Write how you will ask.', kind: 'write', field: 'ask', placeholder: 'I noticed… and wondered…', onlyFor: [1] },
        { icon: MessageSquare, label: 'What you need', body: 'Start with "I". Say what would help you feel secure.', kind: 'write', field: 'need', placeholder: 'I need…', onlyFor: [2] },
        { icon: Phone, label: 'Step away', body: 'Mute, close the app or leave the room for now. Out of sight really does help.', onlyFor: [3], doneLabel: 'Done', waitForTap: true },
      ]}
      finishLabel="I know my next move"
      doneText="Feeling jealous does not make you a bad person. What you do next is your choice."
    />
  );
}

/** Missing home or someone far away. */
export function HomesickMoment() {
  usePageMeta({ title: 'Missing home', description: 'For homesickness or missing someone far away: comfort your body, name what you miss, and plan one small connection.' });
  return (
    <GuidedStepsMoment
      momentId="homesick"
      route="/moments/homesick"
      resumeTitle="Missing home"
      toolType="homesick_connection"
      headingPlain="When you're missing"
      headingEmphasis="home"
      subtitle="Missing home or people far away is a sign of real bonds. These steps can make the feeling a little gentler."
      howItWorks="Familiar comforts and small moments of connection can help when you are away from the places and people you know."
      steps={[
        { icon: Sofa, label: 'Something familiar', body: 'A warm drink, a song from home, or something that reminds you of it.', doneLabel: 'Done', waitForTap: true },
        { icon: Home, label: 'Name what you miss', body: 'What do you miss most right now?', kind: 'write', field: 'miss', placeholder: 'I miss…' },
        { icon: Phone, label: 'One small connection', body: 'Write who you will message or call, and when.', kind: 'write', field: 'connect', placeholder: 'I will call… on…' },
        { icon: MapPin, label: 'Here as well', body: 'One thing about where you are now that is okay.', kind: 'write', field: 'here', placeholder: 'Here, I like…' },
      ]}
      finishLabel="I feel a bit closer"
      doneText="You can miss home and still find small places of comfort where you are."
    />
  );
}

/** Exam, test or interview nerves. */
export function ExamNervesMoment() {
  usePageMeta({ title: 'Exam or interview nerves', description: 'Before an exam, test or interview: name the fear, have an answer ready for it, and plan your first five minutes.' });
  return (
    <GuidedStepsMoment
      momentId="exam-nerves"
      route="/moments/exam-nerves"
      resumeTitle="Exam or interview nerves"
      toolType="exam_nerves_focus"
      headingPlain="Before an exam"
      headingEmphasis="or interview"
      subtitle="Some nerves are normal and can even help you focus. These steps help keep them at a useful level."
      howItWorks="Nerves shrink when the thing you fear has an answer. A plan for the worst moment and a clear first step give your mind somewhere to go instead of worst-case thinking."
      steps={[
        {
          icon: Scale, label: 'What are you most afraid of?', body: 'Pick any that fit.', kind: 'choice', field: 'fear',
          options: ['Going blank', 'Running out of time', 'A question I cannot answer', 'Being judged'],
          optionTags: ['For going blank', 'For running out of time', 'For a hard question', 'For being judged'],
          optionKeywords: [['blank', 'forget', 'mind goes', 'freeze'], ['time', 'finish', 'slow', 'run out'], ['question', "don't know", 'hard', 'not revised', 'cannot answer'], ['judged', 'examiner', 'interview', 'look stupid', 'what they think']],
        },
        { icon: MessageSquare, label: 'If you go blank', body: 'Write down the first thing you do know, however small, and build from it. Memory comes back once you start.', onlyFor: [0], doneLabel: 'Got it', waitForTap: true },
        { icon: Clock, label: 'If time runs short', body: 'Move on and come back. Answer what you can first. A rough answer gets more marks than a blank one.', onlyFor: [1], doneLabel: 'Got it', waitForTap: true },
        { icon: MessageSquare, label: 'If you cannot answer', body: 'Say or write what you do know about it. Partial answers count.', onlyFor: [2], doneLabel: 'Got it', waitForTap: true },
        { icon: MessageSquare, label: 'If you feel judged', body: 'They want to see how you think, not a perfect answer. It is fine to pause and say "Let me think about that."', onlyFor: [3], doneLabel: 'Got it', waitForTap: true },
        { icon: BookOpen, label: 'What you already know', body: 'Name three things you have prepared or already do well.', kind: 'write', field: 'prepared', placeholder: 'I have prepared…' },
        { icon: ListChecks, label: 'Sort the practical things', body: 'Check the time, the place and what you need to bring. Decide when you will leave.', doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'Your first five minutes', body: 'What exactly will you do in the first five minutes?', kind: 'write', field: 'focus', placeholder: 'I will start by…' },
      ]}
      finishLabel="I'm ready to start"
      doneText="You do not need to feel calm to do well. One question at a time."
    />
  );
}

/** After an argument — let things cool before deciding what to do. */
export function AfterArgumentMoment() {
  usePageMeta({ title: 'After an argument', description: 'After a row or a hard conversation: work out what it was really about, own your part, and write the first thing you will say.' });
  return (
    <GuidedStepsMoment
      momentId="after-argument"
      route="/moments/after-argument"
      resumeTitle="After an argument"
      toolType="after_argument_step"
      headingPlain="After an"
      headingEmphasis="argument"
      subtitle="You do not have to fix it this minute. These steps help you work out what it was about and what to say next."
      howItWorks="Most arguments are about a need underneath the words. Waiting half an hour, naming that need and preparing one opening sentence makes repair, or a boundary, far easier."
      steps={[
        {
          icon: Scale, label: 'Where do things stand?', body: 'Pick any that fit. It changes what the next step is.', kind: 'choice', field: 'state',
          options: ['We are still not speaking', 'It ended but nothing is resolved', 'I said something I regret', 'They said something that hurt'],
          optionTags: ['For not speaking', 'For nothing resolved', 'For something you regret', 'For being hurt'],
          optionKeywords: [['not speaking', 'silent', 'ignoring', 'blocked', 'walked out'], ['resolved', 'unfinished', 'left it', 'still tense', 'awkward'], ['regret', 'i said', 'my fault', 'shouted', 'sorry', 'i went too far'], ['hurt', 'they said', 'called me', 'mean', 'insulted']],
        },
        { icon: Phone, label: 'Send nothing for thirty minutes', body: 'Do not message or go back in yet. If something needs saying, write it in the next steps instead of sending it.', doneLabel: 'Okay', waitForTap: true },
        { icon: PenLine, label: 'What it was really about', body: 'Under the words, what did you need that you did not get? What might they have needed?', kind: 'write', field: 'about', placeholder: 'I needed… They may have needed…' },
        { icon: Heart, label: 'Your apology', body: 'Name what you said and that you are sorry, without "but". Keep it short.', kind: 'write', field: 'apology', placeholder: 'I am sorry I said…', onlyFor: [2] },
        { icon: Heart, label: 'What you need from them', body: 'What would help you move past what they said? An apology, an explanation, some space?', kind: 'write', field: 'need', placeholder: 'I need…', onlyFor: [3] },
        { icon: MessageCircle, label: 'Your opening line', body: 'Write the first sentence you will say when you talk again. Start with "I", not "You".', kind: 'write', field: 'next_step', placeholder: 'I want to sort this out. When… I felt…', onlyFor: [0, 1] },
      ]}
      finishLabel="I know what I will say"
      doneText="You do not have to sort it out today. If you ever feel unsafe with someone, please get help from someone you trust or the Get help page."
    />
  );
}

/** The urge to message an ex — write it here instead, then meet the need another way. */
export function MessageMyExMoment() {
  usePageMeta({ title: 'I want to message my ex', description: 'When the pull to text or check on an ex is strong: pause, write it here where nothing is sent, and find another way to meet what you need.' });
  return (
    <GuidedStepsMoment
      momentId="message-my-ex"
      route="/moments/message-my-ex"
      resumeTitle="I want to message my ex"
      toolType="ex_unsent_message"
      headingPlain="Before you"
      headingEmphasis="send it"
      subtitle="The pull to reach out after a breakup can be very strong. It is normal, and it passes."
      howItWorks="Urges rise, peak and fall like a wave, usually within 20 to 30 minutes. Writing the message somewhere safe lets the feeling out without acting on it in the moment."
      steps={[
        { icon: Phone, label: 'Put the phone out of reach', body: 'Close the chat and put your phone face down across the room. You are not deciding never. You are deciding not now.', doneLabel: 'Done', waitForTap: true },
        { icon: Scale, label: 'Notice the pull', body: 'How strong is the urge, from 0 to 10? It will rise and fall. You do not have to act on it now.' },
        { icon: PenLine, label: 'Write it here instead', body: 'Say everything you want to say. This stays private. Nothing is sent.', kind: 'write', field: 'unsent', placeholder: 'What I want to say is…' },
        {
          icon: Heart, label: 'What do you need most?', body: 'Pick any that fit.', kind: 'choice', field: 'need',
          options: ['Comfort', 'To feel less alone', 'Answers', 'To let it out'],
          optionTags: ['For comfort', 'For feeling less alone', 'For answers', 'For letting it out'],
          optionKeywords: [['comfort', 'held', 'soothed', 'cared for', 'hug'], ['alone', 'lonely', 'company', 'someone'], ['answers', 'why', 'closure', 'understand', 'explain'], ['let it out', 'vent', 'angry', 'cry', 'scream', 'say it']],
        },
        { icon: Sofa, label: 'Comfort yourself', body: 'A warm drink, a blanket, a favourite show. Do one now.', onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: Users, label: 'Message a friend instead', body: 'Write who you will message and what you will say. It does not have to be about them.', kind: 'write', field: 'friend', placeholder: 'I will message…', onlyFor: [1] },
        { icon: Scale, label: 'The answers you want', body: 'Write the questions. Then ask: would their answer really give you peace, or open it up again?', kind: 'write', field: 'questions', placeholder: 'I want to know…', onlyFor: [2] },
        { icon: PenLine, label: 'Keep going', body: 'Write more. Everything you have not said yet. It still stays here.', kind: 'write', field: 'more', placeholder: 'And another thing…', onlyFor: [3] },
        { icon: Repeat, label: 'Decide tomorrow', body: 'If you still want to send it tomorrow, read it again in daylight and decide then.', doneLabel: 'Okay', waitForTap: true },
      ]}
      finishLabel="I paused before sending"
      doneText="You let the wave pass without acting on it. That takes real strength."
    />
  );
}

/** When an ex keeps filling your thoughts. */
export function ThinkingAboutThemMoment() {
  usePageMeta({ title: "I can't stop thinking about them", description: 'When an ex keeps filling your thoughts: remove one reminder, give the thoughts a set time, see the whole picture, and choose one thing for today.' });
  return (
    <GuidedStepsMoment
      momentId="thinking-about-them"
      route="/moments/thinking-about-them"
      resumeTitle="I can't stop thinking about them"
      toolType="ex_whole_picture"
      headingPlain="When they're"
      headingEmphasis="on your mind"
      subtitle="Replaying a relationship after it ends is common. You can make room for it without letting it take the whole day."
      howItWorks="After a loss the mind keeps returning to what mattered. Seeing the full picture, not only the best moments, and coming back to the present can loosen the loop."
      steps={[
        {
          icon: Scale, label: 'What keeps pulling you back?', body: 'Pick any that fit.', kind: 'choice', field: 'pull',
          options: ['Something I saw or heard', 'Wondering what they are doing', 'Replaying what went wrong', 'Imagining getting back together'],
          optionTags: ['For a reminder', 'For wondering', 'For replaying', 'For imagining getting back'],
          optionKeywords: [['saw', 'heard', 'song', 'photo', 'post', 'place', 'reminder'], ['wondering', 'doing', 'checking', 'stalk', 'online', 'new partner'], ['replay', 'went wrong', 'should have', 'my fault', 'why'], ['back together', 'get back', 'reunite', 'second chance', 'try again']],
        },
        { icon: Phone, label: 'Remove one reminder', body: 'Mute their profile, move the photos to a folder you will not open, or put one object away. One is enough for today.', forOption: [0], doneLabel: 'Done', waitForTap: true },
        { icon: Phone, label: 'Close the window', body: 'Checking keeps the wound open. Log out or mute them for today.', onlyFor: [1], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'See the whole picture', body: 'Write one thing you miss, and one thing that was not right for you.', kind: 'write', field: 'whole_picture', placeholder: 'I miss… and what was not right was…', forOption: [2, 3] },
        { icon: Scale, label: 'Why it ended', body: 'Write the real reasons it ended. Would they be different now?', kind: 'write', field: 'reasons', placeholder: 'It ended because…', onlyFor: [3] },
        { icon: Clock, label: 'Give the thoughts a time', body: 'Let yourself think about them for ten minutes now, then move on to the next step. You can come back to it tomorrow.', durationSeconds: 30 },
        { icon: Gift, label: 'One thing for you today', body: 'What is one thing you will do today that has nothing to do with them?', kind: 'write', field: 'today', placeholder: 'Today I will…' },
      ]}
      finishLabel="I'm back in today"
      doneText="Thinking about them does not mean you are stuck. Each time you come back to today, it gets a little easier."
    />
  );
}
