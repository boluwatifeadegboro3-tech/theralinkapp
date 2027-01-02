import { AlarmClock, Archive, ArrowRightLeft, BookOpen, CalendarClock, Clock, Compass, Eye, EyeOff, Gift, Heart, HeartCrack, HelpCircle, Home, ListChecks, MapPin, MessageCircle, MessageSquare, PenLine, Phone, PhoneOff, Repeat, Scale, Search, Signpost, Sofa, Soup, Sunset, Undo2, Users } from 'lucide-react';
import { GuidedStepsMoment, UrgentHelpLine } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay } from '@/i18n/plain';

const justEnded = { field: 'since', options: [0] };
const longAgo = { field: 'since', options: [2] };

/** After a breakup: only tonight, one hour at a time. */
export function HeartbreakMoment() {
  usePageMeta({ title: 'After a breakup', description: 'For the ache after a break-up or a relationship ending: name what is hardest, decide about contact, and plan this evening.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="heartbreak" route="/moments/heartbreak" resumeTitle="After a breakup" toolType="heartbreak_kind_thing"
      headingPlain="When your heart" headingEmphasis="is hurting" subtitle="" howItWorks=""
      steps={[
        { icon: CalendarClock, label: 'When did it happen?', body: "We'll only take tonight. The rest can wait.", kind: 'choice', field: 'since', single: true, options: ['Today or this week', 'Some weeks ago', 'A long time ago, but it has come back'] },
        { icon: Soup, label: 'Have you had something to eat and drink?', body: 'Toast counts. Get something now, and come back. This will wait for you.', when: justEnded, doneLabel: 'Done', waitForTap: true },
        { icon: Repeat, label: 'What brought it back today?', body: "A song, a date, a picture? It isn't a step backwards. It is a reminder, and it usually passes sooner than it did before.", kind: 'write', field: 'reminder', when: longAgo, notAPlan: true },
        {
          icon: Scale, label: 'What is hardest right now?', body: 'Pick any that fit.', kind: 'choice', field: 'hardest',
          options: ['Missing them', 'Anger at how it ended', 'Being alone', 'Not knowing what happens next', 'I left, and it hurts anyway'],
          optionKeywords: [['miss', 'missing', 'want them back', 'think about them'], ['angry', 'anger', 'cheated', 'lied', 'unfair', 'how it ended'], ['alone', 'lonely', 'on my own', 'empty house', 'nobody'], ['next', 'future', "don't know", 'what now', 'uncertain', 'start again'], ['i left', 'i ended', 'my decision', 'guilty']],
        },
        { icon: Heart, label: 'Let it hurt for a minute', body: 'Put a hand where you feel it. Say, "This hurts because it mattered." You don\'t have to make it go.', doneLabel: 'I said it', waitForTap: true },
        { icon: PhoneOff, label: 'Decide about the phone now', body: 'Decide it now, and not at midnight. Mute the chat, or give the phone to someone until the morning.', onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'Say it here', body: 'Write what you would like to say to them, as strongly as you feel it. Nothing is sent.', kind: 'write', field: 'anger', onlyFor: [1], notAPlan: true },
        { icon: Users, label: 'Who can you call?', body: 'Write a name. These words are ready to send, if they help.', kind: 'write', field: 'support', copyText: "It's over between us, and I don't want to be alone with it. Can you talk for ten minutes?", onlyFor: [2] },
        { icon: Compass, label: 'What is still there?', body: 'Write three things that are the same next week. Work, a friend, the swimming on Thursday.', kind: 'write', field: 'known', onlyFor: [3] },
        { icon: HeartCrack, label: 'You are allowed to be sad', body: 'You can be sure, and still miss them. Write what you are losing too.', kind: 'write', field: 'also_lost', onlyFor: [4], notAPlan: true },
        { icon: Sunset, label: 'Tonight, hour by hour', body: 'What will you do until you go to bed? Keep it small: soup, a call, a series you know, bed.', kind: 'write', field: 'kind_thing' },
      ]}
      endNote={() => say("You have a plan for tonight. That is all you needed today. If you feel that you can't go on without them, open Get help now.")}
    />
  );
}

const fearOfLosing = { field: 'about', options: [0, 2], unanswered: true };
const wantingTheirs = { field: 'about', options: [1, 2] };

/** Jealousy about a person, or envy of what somebody has: they need different things. */
export function JealousMoment() {
  usePageMeta({ title: 'I feel jealous', description: 'When jealousy or envy shows up: name what set it off, find what it is pointing to, and choose a response you will feel okay about.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="jealous" route="/moments/jealous" resumeTitle="I feel jealous" toolType="jealous_wish"
      headingPlain="When jealousy" headingEmphasis="shows up" subtitle="" howItWorks=""
      steps={[
        { icon: HelpCircle, label: 'What is it about?', body: "It's an alarm. Let's see what set it off, before you do anything.", kind: 'choice', field: 'about', single: true, options: ["I'm afraid of losing someone", 'I want what someone else has', 'A bit of both'] },
        { icon: Eye, label: 'What set it off?', body: 'What did you see, hear or imagine just before? Write it as a camera would have seen it.', kind: 'write', field: 'trigger', notAPlan: true },
        { icon: Scale, label: 'What do you know, and what are you guessing?', body: 'Write what you know. Then what you are guessing. The second list is usually the longer one.', kind: 'write', field: 'know_and_guess', when: fearOfLosing, notAPlan: true },
        { icon: PhoneOff, label: "Don't check just now", body: 'Leave their phone, their page and where they are for twenty minutes. Checking gives you one calm minute, and then something new to look for.', when: fearOfLosing, doneLabel: 'Okay', waitForTap: true },
        { icon: Heart, label: 'What are you afraid of underneath?', body: 'Pick any that fit.', kind: 'choice', field: 'afraid_of', when: fearOfLosing, options: ['Not being chosen', 'Being lied to again', 'Being compared', 'Being alone'] },
        { icon: Signpost, label: 'What would you like some of?', body: 'Not all of their life. Which part? Their calm, the job, having someone? Write one thing.', kind: 'write', field: 'wish', when: wantingTheirs },
        { icon: EyeOff, label: "What don't you know about their life?", body: 'You are comparing your whole day with their best picture. Write one thing that may be hard for them.', kind: 'write', field: 'not_seen', when: wantingTheirs, notAPlan: true },
        { icon: MapPin, label: 'One small step your way', body: 'If it is something you really want, what could you do this week that goes a little in that direction?', kind: 'write', field: 'small_step', when: wantingTheirs },
        { icon: MessageCircle, label: 'What will you do about it?', body: 'Pick the one you will feel okay about tomorrow.', kind: 'choice', field: 'response', single: true, when: fearOfLosing, options: ['Wait until tomorrow', 'Ask them calmly about it', 'Say what I need'] },
        { icon: MessageSquare, label: 'Your sentence', body: 'You could begin: "I got scared when… I know you may not have done anything. What I need is…" Write yours.', kind: 'write', field: 'need', when: { field: 'response', options: [1, 2] } },
      ]}
      endNote={() => say('You felt it, and you didn\'t let it decide for you. If you are often afraid, or if they give you reason to be, "Jealousy and trust" in the Library goes further.')}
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

const isSafe = { field: 'safe', options: [0], unanswered: true };

/**
 * After an argument: first whether this person is safe to be with. Anyone who
 * isn't, or isn't sure, is led to a person, and never helped to apologise.
 */
export function AfterArgumentMoment() {
  usePageMeta({ title: 'After an argument', description: 'After a row or a hard conversation: work out what it was really about, own your part, and write the first thing you will say.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="after-argument" route="/moments/after-argument" resumeTitle="After an argument" toolType="after_argument_step"
      headingPlain="After an" headingEmphasis="argument" subtitle="" howItWorks=""
      steps={[
        { icon: Heart, label: 'Do you feel safe with this person?', body: "You don't have to fix anything this minute.", kind: 'choice', field: 'safe', single: true, options: ['Yes', 'Not sure', 'No'] },
        { icon: Phone, label: "Let's look after you first", body: "This isn't about finding better words. You don't have to message them, explain or make it up tonight. Talk to someone who knows about this.", when: { field: 'safe', options: [1, 2] }, getHelp: true, notAPlan: true, waitForTap: true },
        {
          icon: Scale, label: 'Where do things stand?', body: 'Pick any that fit.', kind: 'choice', field: 'state', when: isSafe,
          options: ['We are still not speaking', 'It ended but nothing is resolved', 'I said something I regret', 'They said something that hurt'],
          optionKeywords: [['not speaking', 'silent', 'ignoring', 'blocked', 'walked out'], ['resolved', 'unfinished', 'left it', 'still tense', 'awkward'], ['regret', 'i said', 'my fault', 'shouted', 'sorry', 'i went too far'], ['hurt', 'they said', 'called me', 'mean', 'insulted']],
        },
        { icon: Clock, label: 'Send nothing for half an hour', body: 'Put the phone in another room. Walk, wash up, go up and down some stairs. Your body got ready for a fight, and it needs somewhere to put it. The time counts with the screen off too, and you can go on sooner.', when: isSafe, durationSeconds: 1800, keepsTime: true },
        { icon: HeartCrack, label: 'What was the worst part?', body: 'Write the one sentence, or the one thing, that hurt the most. Only that.', kind: 'write', field: 'worst', when: isSafe, notAPlan: true },
        { icon: PenLine, label: 'What did you need just then?', body: "To be listened to? Some peace? For them to be on your side? Then guess what they may have needed. You don't have to think that they were right.", kind: 'write', field: 'about', when: isSafe, notAPlan: true },
        { icon: Undo2, label: 'Say sorry for your part', body: 'For example: "I shouted, and you went quiet. I\'m sorry. Next time I\'ll say that I need a break." No "but". Write yours.', kind: 'write', field: 'apology', when: isSafe, onlyFor: [2] },
        { icon: Gift, label: 'What would put it right?', body: "An apology? That they know how it felt? That it doesn't happen again? Write one thing that you can ask for.", kind: 'write', field: 'need', when: isSafe, onlyFor: [3] },
        { icon: MessageCircle, label: 'Your first sentence', body: "You don't have to solve it in the first sentence. You only have to open the door. Use this one, or write your own.", kind: 'write', field: 'next_step', copyText: "I don't want us to be like this. Can we talk after dinner?", when: isSafe, onlyFor: [0, 1] },
        { icon: CalendarClock, label: 'When?', body: 'All three are fine. You are allowed to go to sleep while you are still cross.', kind: 'choice', field: 'when', single: true, when: isSafe, options: ["Tonight, when we're both calm", 'Tomorrow', "I'm not ready yet"] },
      ]}
      endNote={() => say('You know what it was about, and how you want to begin. That is a good deal more than an hour ago. "Arguing without doing damage" in the Library has more for next time.')}
    />
  );
}

const notSentYet = { field: 'sent', options: [0], unanswered: true };

/** The urge to message an ex, or the hour after having done it. */
export function MessageMyExMoment() {
  usePageMeta({ title: 'I want to message my ex', description: 'When the pull to text or check on an ex is strong: pause, write it here where nothing is sent, and find another way to meet what you need.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="message-my-ex" route="/moments/message-my-ex" resumeTitle="I want to message my ex" toolType="ex_unsent_message"
      headingPlain="Before you" headingEmphasis="send it" subtitle="" howItWorks=""
      safetyNote={<UrgentHelpLine text={say("If this person has frightened or hurt you, or has asked you not to write, don't send it. There are people you can talk to.")} linkLabel={say('Get help now')} />}
      steps={[
        { icon: HelpCircle, label: 'Where are you now?', body: 'Give it ten minutes here.', kind: 'choice', field: 'sent', single: true, options: ["I haven't sent anything", "I've already sent it"] },
        { icon: Archive, label: 'You have sent it', body: "Then it is sent. You haven't ruined anything. Don't send another to explain the first. Put the phone away for an hour. If they answer, you don't have to answer straight away.", when: { field: 'sent', options: [1] }, doneLabel: 'Okay', waitForTap: true },
        { icon: PhoneOff, label: 'Put the phone out of reach', body: 'In another room, or with someone else. You are not deciding never. You are deciding not now.', when: notSentYet, doneLabel: 'Done', waitForTap: true },
        { icon: PenLine, label: 'Write it here instead', body: 'Say everything you want to say. Nothing is sent to them.', kind: 'write', field: 'unsent', when: notSentYet, notAPlan: true },
        {
          icon: Heart, label: 'What do you hope will happen?', body: 'Pick any that fit.', kind: 'choice', field: 'hope',
          options: ['That they miss me too', 'That I get an explanation', 'That it stops hurting', "That I'm not alone tonight", 'There is something practical'],
          optionKeywords: [['miss me', 'back together', 'come back', 'love me'], ['why', 'answers', 'closure', 'understand', 'explain'], ['hurt', 'pain', 'comfort', 'stop feeling'], ['alone', 'lonely', 'company', 'someone'], ['keys', 'things', 'money', 'children', 'kids', 'rent', 'stuff']],
        },
        { icon: Repeat, label: 'What would be different this time?', body: "Write one thing that has really changed since it ended. If you can't find one, it's the longing that is writing.", kind: 'write', field: 'changed', onlyFor: [0], notAPlan: true },
        { icon: Search, label: 'The explanation you want', body: 'Write the question. Then write the best answer you could get. Would it be enough, or would you need one more?', kind: 'write', field: 'questions', onlyFor: [1], notAPlan: true },
        { icon: Gift, label: 'What has helped for an hour before?', body: 'An answer would only help for as long as it takes to read it. Write something that has helped for longer, and do that.', kind: 'write', field: 'helps', onlyFor: [2] },
        { icon: Users, label: 'Write to someone else', body: 'Who could you be with tonight, or hear from? Write a name. These words are ready to send.', kind: 'write', field: 'friend', copyText: 'Hard evening. Do you have ten minutes?', onlyFor: [3] },
        { icon: ListChecks, label: 'Only the practical part', body: 'Then write only that. One thing, one question, and send it in daylight.', kind: 'write', field: 'practical', onlyFor: [4] },
        { icon: AlarmClock, label: 'Until tomorrow', body: 'Decide again tomorrow after breakfast. If it is still a good idea then, it can be sent then.', doneLabel: 'Okay', waitForTap: true },
      ]}
      endNote={() => say('You stayed with it instead of acting on it. Tomorrow you can choose, instead of the feeling choosing for you.')}
    />
  );
}

/** When someone keeps filling your thoughts: an ex, or someone you never had. */
export function ThinkingAboutThemMoment() {
  usePageMeta({ title: "I can't stop thinking about them", description: 'When an ex keeps filling your thoughts: remove one reminder, give the thoughts a set time, see the whole picture, and choose one thing for today.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="thinking-about-them" route="/moments/thinking-about-them" resumeTitle="I can't stop thinking about them" toolType="ex_whole_picture"
      headingPlain="When they're" headingEmphasis="on your mind" subtitle="" howItWorks=""
      steps={[
        { icon: Users, label: 'Who is it?', body: "You can't throw the thoughts out. You can give them a little less room.", kind: 'choice', field: 'who', single: true, options: ['Someone I was with', "Someone I can't have", "Someone who doesn't know it"] },
        {
          icon: Scale, label: 'What keeps pulling you back?', body: 'Pick any that fit.', kind: 'choice', field: 'pull',
          options: ['Something I saw or heard', 'Wondering what they are doing', 'Replaying what went wrong', 'Imagining us together'],
          optionKeywords: [['saw', 'heard', 'song', 'photo', 'post', 'place', 'reminder'], ['wondering', 'doing', 'checking', 'stalk', 'online', 'new partner'], ['replay', 'went wrong', 'should have', 'my fault', 'why'], ['together', 'get back', 'reunite', 'second chance', 'try again']],
        },
        { icon: Archive, label: 'Put one reminder away', body: 'A picture, a song, a jumper. One is enough for today.', onlyFor: [0], doneLabel: 'Done', waitForTap: true },
        { icon: EyeOff, label: 'Mute them for a week', body: "You don't have to make a point of it, and they won't be told. Each look gives you something new to think about.", onlyFor: [1], doneLabel: 'Done', waitForTap: true },
        { icon: BookOpen, label: 'Tell it as you would about a friend', body: 'Write what happened in three sentences, as you would tell it about someone you care for.', kind: 'write', field: 'reasons', onlyFor: [2], notAPlan: true },
        { icon: Eye, label: 'The whole person', body: "Write one thing that you miss, and one that wasn't good for you.", kind: 'write', field: 'whole_picture', when: { field: 'who', options: [0], unanswered: true }, notAPlan: true },
        { icon: Eye, label: 'What do you know about them?', body: 'Write only what you really know. Often it is surprisingly little, and you have made up the rest.', kind: 'write', field: 'really_know', when: { field: 'who', options: [1, 2] }, notAPlan: true },
        { icon: HeartCrack, label: 'What is it that you miss?', body: 'Pick any that fit.', kind: 'choice', field: 'missing', options: ['Being chosen', 'Being touched', 'Someone to tell things to', 'Who I was then', 'The future I had imagined'] },
        { icon: Clock, label: 'Ten minutes for them', body: 'Think, cry, be angry. The time counts with the screen off too. When it is over, get up.', durationSeconds: 600, keepsTime: true },
        { icon: ArrowRightLeft, label: 'Something that needs your hands', body: 'What will you do now? Wash up, go out, cook something, mend something.', kind: 'write', field: 'today' },
      ]}
      endNote={() => say('They will come back into your head, and you know what to say: "Yes. Tomorrow, at the same time." If it takes up most of your day after several months, talk to a therapist about it.')}
    />
  );
}

const waitingOn = { field: 'who', options: [0, 1, 2], unanswered: true };
const worriedFor = { field: 'who', options: [3] };

/**
 * A message with no answer. Fear that something has happened to somebody is
 * never talked down: that person is helped to reach them instead.
 */
export function NoReplyMoment() {
  usePageMeta({ title: "They haven't replied", description: 'For when a message goes unanswered: separate what you know from what you are guessing, decide whether to write again, and get your evening back.' });
  const say = useSay();
  return (
    <GuidedStepsMoment
      momentId="no-reply" route="/moments/no-reply" resumeTitle="They haven't replied" toolType="no_reply"
      headingPlain="When they" headingEmphasis="haven't replied" subtitle="" howItWorks=""
      steps={[
        { icon: Users, label: 'Who are you waiting for?', body: "There is a silence, and your mind is filling it. Let's see what is really there.", kind: 'choice', field: 'who', single: true, options: ["Someone I'm seeing", 'My partner', 'A friend or someone in my family', "Someone I'm worried about"] },
        { icon: Phone, label: "If you think they may be in danger, don't wait", body: 'If they have talked about hurting themselves, or you think that something has happened, call them. If they don\'t pick up, call someone who is near them, or your local emergency number.', when: worriedFor, doneLabel: 'Okay', waitForTap: true },
        { icon: Search, label: 'What do you know?', body: 'When did you write, and what? That is all that you know. Write it in one line.', kind: 'write', field: 'know', notAPlan: true },
        { icon: MapPin, label: 'Who can look in on them?', body: 'Write who is near them, or who spoke to them last. Then call that person now.', kind: 'write', field: 'near_them', when: worriedFor },
        { icon: HelpCircle, label: 'What has your mind filled in?', body: 'Pick any that fit.', kind: 'choice', field: 'filled_in', when: waitingOn, options: ["They're angry with me", "They're tired of me", 'I wrote something wrong', "They're with someone else"] },
        { icon: ListChecks, label: 'Three ordinary reasons', body: "Write three dull explanations. They're driving. They thought of an answer, and believe that they sent it. You don't have to believe them. You only need to see that there is more than one story.", kind: 'write', field: 'reasons', when: waitingOn, notAPlan: true },
        { icon: Undo2, label: 'Have you ever done it yourself?', body: 'When did you last forget to answer someone you like? What did it say about how you felt about them?', when: waitingOn, notAPlan: true, waitForTap: true },
        { icon: MessageCircle, label: 'Should you write again?', body: "If you have written once and it is important, send one line, like this one. If you have written twice, it's their turn.", copyText: 'No rush, I just need to know about Friday.', when: waitingOn, waitForTap: true },
        { icon: AlarmClock, label: 'When will you look next?', body: "Turn the sound off until then, and put the phone where you can't see it.", kind: 'choice', field: 'look_next', single: true, when: waitingOn, options: ['In an hour', 'After dinner', 'Tomorrow morning'] },
        { icon: Sunset, label: 'What were you going to do before this?', body: 'Pick it up again. Write one thing, and start with that.', kind: 'write', field: 'instead', when: waitingOn },
      ]}
      endNote={(picked) => picked.who?.[0] === 3
        ? say("It is right to take this seriously. Keep trying to reach them, and don't carry it alone. Get help now has people who can tell you what to do.")
        : say("You don't know yet, and you have your evening back. If they often keep you waiting and it makes you feel small, say so out loud. If there is never an answer, that is an answer too.")}
    />
  );
}
