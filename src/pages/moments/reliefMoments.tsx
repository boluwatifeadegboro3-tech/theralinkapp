import { Heart, PenLine, Scale, Phone, Home, BookOpen, MessageCircle, Clock, Gift, ListChecks, MapPin, MessageSquare, Repeat, Signpost, Sofa, Users } from 'lucide-react';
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
        { icon: Scale, label: 'What is hardest right now?', body: 'Pick the one that is loudest today. The rest of this is about that.', kind: 'choice', field: 'hardest', options: ['Missing them', 'Anger at how it ended', 'Being alone', 'Not knowing what happens next'] },
        { icon: Heart, label: 'Let it be real', body: 'Say quietly: "This hurts because it mattered."' },
        { icon: Phone, label: 'Decide about contact now', body: 'Decide it now, not at midnight: no messages and no checking their profile today. Mute or archive the chat so it is not the first thing you see.' },
        { icon: Users, label: 'Who is with you in this?', body: 'Name one person you can be honest with, and what you will say to them today.', kind: 'write', field: 'support', placeholder: 'I will tell… that…' },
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
        { icon: Scale, label: 'Fact or fear?', body: 'What do you know happened? What is your mind guessing?' },
        { icon: Signpost, label: 'What it points to', body: 'Jealousy often shows what we want. What might you be wishing for?', kind: 'write', field: 'wish', placeholder: 'I think I want…' },
        { icon: MessageCircle, label: 'Choose your response', body: 'Pick the one you will feel okay about tomorrow. Do not reply, post or say anything until you have.', kind: 'choice', field: 'response', options: ['Wait until tomorrow', 'Ask them calmly about it', 'Say what I need', 'Step away from what set it off'] },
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
        { icon: Sofa, label: 'Something familiar', body: 'A warm drink, a song from home, or something that reminds you of it.' },
        { icon: Home, label: 'Name what you miss', body: 'What do you miss most right now?', kind: 'write', field: 'miss', placeholder: 'I miss…' },
        { icon: Phone, label: 'One small connection', body: 'Plan one message or call to someone you miss.' },
        { icon: MapPin, label: 'Here as well', body: 'One thing about where you are now that is okay.' },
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
        { icon: Scale, label: 'What are you most afraid of?', body: 'Pick the one that worries you most.', kind: 'choice', field: 'fear', options: ['Going blank', 'Running out of time', 'A question I cannot answer', 'Being judged'] },
        { icon: MessageSquare, label: 'Have an answer ready', body: 'Going blank: write down the first thing you know and build from it. Out of time: move on and come back. A question you cannot answer: say what you do know. Being judged: they want to see how you think, not a perfect answer.' },
        { icon: BookOpen, label: 'What you already know', body: 'Name three things you have prepared or already do well.', kind: 'write', field: 'prepared', placeholder: 'I have prepared…' },
        { icon: ListChecks, label: 'Sort the practical things', body: 'Check the time, the place and what you need to bring. Decide when you will leave.' },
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
        { icon: Scale, label: 'Where do things stand?', body: 'Pick the closest. It changes what the next step is.', kind: 'choice', field: 'state', options: ['We are still not speaking', 'It ended but nothing is resolved', 'I said something I regret', 'They said something that hurt'] },
        { icon: Phone, label: 'Send nothing for thirty minutes', body: 'Do not message or go back in yet. If something needs saying, write it in the next steps instead of sending it.' },
        { icon: PenLine, label: 'What it was really about', body: 'Under the words, what did you need that you did not get? What might they have needed?', kind: 'write', field: 'about', placeholder: 'I needed… They may have needed…' },
        { icon: Heart, label: 'Your part', body: 'Anything you would say differently next time? You do not have to take all the blame.' },
        { icon: MessageCircle, label: 'Your opening line', body: 'Write the first sentence you will say when you talk again. Start with "I", not "You".', kind: 'write', field: 'next_step', placeholder: 'I want to sort this out. When… I felt…' },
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
        { icon: Phone, label: 'Put the phone out of reach', body: 'Close the chat and put your phone face down across the room. You are not deciding never. You are deciding not now.' },
        { icon: Scale, label: 'Notice the pull', body: 'How strong is the urge, from 0 to 10? It will rise and fall. You do not have to act on it now.' },
        { icon: PenLine, label: 'Write it here instead', body: 'Say everything you want to say. This stays private. Nothing is sent.', kind: 'write', field: 'unsent', placeholder: 'What I want to say is…' },
        { icon: Heart, label: 'What do you need most?', body: 'Pick the one that fits best right now.', kind: 'choice', field: 'need', options: ['Comfort', 'To feel less alone', 'Answers', 'To let it out'] },
        { icon: Repeat, label: 'Meet that need another way', body: 'Message a friend, write more here, or go and do one thing with your hands. If you still want to send it tomorrow, read it again in daylight and decide then.' },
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
        { icon: Scale, label: 'What keeps pulling you back?', body: 'Pick the closest.', kind: 'choice', field: 'pull', options: ['Something I saw or heard', 'Wondering what they are doing', 'Replaying what went wrong', 'Imagining getting back together'] },
        { icon: Phone, label: 'Remove one reminder', body: 'Mute their profile, move the photos to a folder you will not open, or put one object away. One is enough for today.' },
        { icon: Clock, label: 'Give the thoughts a time', body: 'Let yourself think about them for ten minutes now, then move on to the next step. You can come back to it tomorrow.' },
        { icon: PenLine, label: 'See the whole picture', body: 'Write one thing you miss, and one thing that was not right for you.', kind: 'write', field: 'whole_picture', placeholder: 'I miss… and what was not right was…' },
        { icon: Gift, label: 'One thing for you today', body: 'What is one thing you will do today that has nothing to do with them?', kind: 'write', field: 'today', placeholder: 'Today I will…' },
      ]}
      finishLabel="I'm back in today"
      doneText="Thinking about them does not mean you are stuck. Each time you come back to today, it gets a little easier."
    />
  );
}
