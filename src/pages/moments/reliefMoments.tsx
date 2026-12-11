import { Wind, Hand, Heart, PenLine, Droplets, Footprints, Scale, Sprout, Phone, Home, BookOpen, MessageCircle } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Heartbreak — after a break-up or a relationship ending. */
export function HeartbreakMoment() {
  usePageMeta({ title: 'Heartbreak', description: 'For the ache after a break-up or a relationship ending: steady your body, let the hurt be real, and choose one kind thing for today.' });
  return (
    <GuidedStepsMoment
      momentId="heartbreak"
      route="/moments/heartbreak"
      resumeTitle="Heartbreak"
      toolType="heartbreak_kind_thing"
      headingPlain="When your heart"
      headingEmphasis="is hurting"
      subtitle="A relationship ending can hurt in the body as well as the mind. You do not have to make sense of it all today."
      howItWorks="Loss of a close bond activates the same stress systems as other losses. Slowing down, comfort and one small act of care can help the ache feel more bearable for now."
      steps={[
        { icon: Wind, label: 'Breathe into the ache', body: 'A hand where it hurts, if that feels okay. In for four, out for six. Stop if you feel dizzy.', kind: 'breath', durationSeconds: 50 },
        { icon: Heart, label: 'Let it be real', body: 'Say quietly: "This hurts because it mattered."' },
        { icon: Phone, label: 'Pause the urge to check', body: 'Pulled to check their messages? Put your phone face down for ten minutes.' },
        { icon: PenLine, label: 'One kind thing', body: 'What is one small, kind thing you can do for yourself today?', kind: 'write', field: 'kind_thing', placeholder: 'Today I will…' },
      ]}
      finishLabel="I have one kind thing"
      doneText="Heartbreak eases in waves. Come back whenever one arrives."
    />
  );
}

/** Jealousy or envy — notice it without acting on it. */
export function JealousMoment() {
  usePageMeta({ title: 'Feeling jealous', description: 'When jealousy or envy shows up: settle the rush, find what it is pointing to, and choose a response you will feel okay about.' });
  return (
    <GuidedStepsMoment
      momentId="jealous"
      route="/moments/jealous"
      resumeTitle="Feeling jealous"
      toolType="jealous_wish"
      headingPlain="When jealousy"
      headingEmphasis="shows up"
      subtitle="Jealousy is a common feeling. It often points to something you care about or fear losing."
      howItWorks="Strong comparison feelings fire quickly. Giving the body a moment first makes it easier to respond in a way that fits your values."
      steps={[
        { icon: Wind, label: 'Let the rush settle', body: 'Breathe out slowly three times before you reply, post or say anything.', kind: 'breath', durationSeconds: 30 },
        { icon: Scale, label: 'Fact or fear?', body: 'What do you know happened? What is your mind guessing?' },
        { icon: Sprout, label: 'What it points to', body: 'Jealousy often shows what we want. What might you be wishing for?', kind: 'write', field: 'wish', placeholder: 'I think I want…' },
        { icon: MessageCircle, label: 'Choose your response', body: 'Pick one you will feel okay about tomorrow: wait, talk calmly later, or step away.' },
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
        { icon: Droplets, label: 'Something familiar', body: 'A warm drink, a song from home, or something that reminds you of it.' },
        { icon: Home, label: 'Name what you miss', body: 'What do you miss most right now?', kind: 'write', field: 'miss', placeholder: 'I miss…' },
        { icon: Phone, label: 'One small connection', body: 'Plan one message or call to someone you miss.' },
        { icon: Footprints, label: 'Here as well', body: 'One thing about where you are now that is okay.' },
      ]}
      finishLabel="I feel a bit closer"
      doneText="You can miss home and still find small places of comfort where you are."
    />
  );
}

/** Exam, test or interview nerves. */
export function ExamNervesMoment() {
  usePageMeta({ title: 'Exam or interview nerves', description: 'Before an exam, test or interview: calm your body, turn worry into preparation, and set one simple focus.' });
  return (
    <GuidedStepsMoment
      momentId="exam-nerves"
      route="/moments/exam-nerves"
      resumeTitle="Exam or interview nerves"
      toolType="exam_nerves_focus"
      headingPlain="Before an exam"
      headingEmphasis="or interview"
      subtitle="Some nerves are normal and can even help you focus. These steps help keep them at a useful level."
      howItWorks="Longer out-breaths calm the stress response, and a single clear focus gives your mind somewhere to go instead of worst-case thinking."
      steps={[
        { icon: Wind, label: 'Steady breathing', body: 'In for four, out for six. Let your hands rest loosely.', kind: 'breath', durationSeconds: 60 },
        { icon: Hand, label: 'Name the feeling', body: 'Say: "My body is getting ready." Butterflies are energy, not danger.' },
        { icon: BookOpen, label: 'What you already know', body: 'One thing you have prepared or already do well.' },
        { icon: PenLine, label: 'One simple focus', body: 'What will you focus on first?', kind: 'write', field: 'focus', placeholder: 'I will start by…' },
      ]}
      finishLabel="I'm ready to start"
      doneText="You do not need to feel calm to do well. One question at a time."
    />
  );
}

/** After an argument — let things cool before deciding what to do. */
export function AfterArgumentMoment() {
  usePageMeta({ title: 'After an argument', description: 'After a row or a hard conversation: let your body cool down, see both sides more clearly, and decide on a calm next step.' });
  return (
    <GuidedStepsMoment
      momentId="after-argument"
      route="/moments/after-argument"
      resumeTitle="After an argument"
      toolType="after_argument_step"
      headingPlain="After an"
      headingEmphasis="argument"
      subtitle="Arguments can leave your body buzzing for a while. Let it settle before deciding what comes next."
      howItWorks="After conflict the body can stay on alert for twenty minutes or more. Cooling down first makes repair or boundaries easier."
      steps={[
        { icon: Wind, label: 'Cool down', body: 'Breathe out slowly and drop your shoulders. Step away for a few minutes if you can.', kind: 'breath', durationSeconds: 60 },
        { icon: Scale, label: 'Both sides', body: 'What were you trying to say? What might they have meant?' },
        { icon: Heart, label: 'Your part', body: 'Anything you would say differently next time? You do not have to take all the blame.' },
        { icon: PenLine, label: 'Calm next step', body: 'One calm next step: wait, apologise for your part, or say what you need?', kind: 'write', field: 'next_step', placeholder: 'When things are calmer I will…' },
      ]}
      finishLabel="I know my next step"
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
        { icon: Wind, label: 'Pause before you type', body: 'Put the phone down for a moment. In for four, out for six. Stop if you feel dizzy.', kind: 'breath', durationSeconds: 40 },
        { icon: Scale, label: 'Notice the pull', body: 'How strong is the urge, from 0 to 10? It will rise and fall. You do not have to act on it now.' },
        { icon: PenLine, label: 'Write it here instead', body: 'Say everything you want to say. This stays private. Nothing is sent.', kind: 'write', field: 'unsent', placeholder: 'What I want to say is…' },
        { icon: Heart, label: 'What do you need most?', body: 'Pick the one that fits best right now.', kind: 'choice', field: 'need', options: ['Comfort', 'To feel less alone', 'Answers', 'To let it out'] },
        { icon: Phone, label: 'Meet that need another way', body: 'Message a friend, write more here, or try a calming Moment. If you still want to send it tomorrow, you can decide then, calmly.' },
      ]}
      finishLabel="I paused before sending"
      doneText="You let the wave pass without acting on it. That takes real strength."
    />
  );
}

/** When an ex keeps filling your thoughts. */
export function ThinkingAboutThemMoment() {
  usePageMeta({ title: "I can't stop thinking about them", description: 'When an ex keeps filling your thoughts: give the thoughts a set time, see the whole picture, and bring yourself back to today.' });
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
        { icon: Wind, label: 'Slow down first', body: 'Three slow breaths, out longer than in. Stop if you feel dizzy.', kind: 'breath', durationSeconds: 30 },
        { icon: Footprints, label: 'Give the thoughts a time', body: 'Let yourself think about them for ten minutes now, then gently move on. You can come back to it tomorrow.' },
        { icon: Scale, label: 'See the whole picture', body: 'Write one thing you miss, and one thing that was not right for you.', kind: 'write', field: 'whole_picture', placeholder: 'I miss… and what was not right was…' },
        { icon: Hand, label: 'Come back to the room', body: 'Name three things you can see and two things you can hear right now.' },
        { icon: Sprout, label: 'One thing for you today', body: 'What is one small thing you will do today just for you?', kind: 'write', field: 'today', placeholder: 'Today I will…' },
      ]}
      finishLabel="I'm back in today"
      doneText="Thinking about them does not mean you are stuck. Each time you come back to today, it gets a little easier."
    />
  );
}
