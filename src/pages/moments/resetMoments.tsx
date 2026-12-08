import { Hand, Heart, Wind, Eye, Palette, Square, Ear, Scale, Sun, CloudRain, ListChecks, PenLine } from 'lucide-react';
import { GuidedStepsMoment } from '@/components/moments/GuidedStepsMoment';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Hand on heart: a two-minute soothing reset using warmth, slow breathing and kind words. */
export function HandOnHeartMoment() {
  usePageMeta({ title: 'Hand on heart', description: 'A two-minute reset: rest a hand where it feels comforting, breathe slowly, and offer yourself a few kind words.' });
  return (
    <GuidedStepsMoment
      momentId="hand-on-heart"
      route="/moments/hand-on-heart"
      resumeTitle="Hand on heart"
      headingPlain="Hand on"
      headingEmphasis="heart"
      subtitle="Two minutes of warmth and slow breathing when you feel shaken, hurt or on edge."
      howItWorks="Gentle touch and slower breathing can help your body feel a little safer. If touching your chest does not feel right, hold your own hand, a warm mug or something soft instead."
      steps={[
        { icon: Hand, label: 'Find a comforting place', body: 'Rest one hand on your chest, your stomach or your cheek, wherever feels kind. Or hold your own hand. Notice the warmth.' },
        { icon: Wind, label: 'Breathe under your hand', body: 'Breathe in gently, then let the out-breath be a little longer. Feel your hand rise and fall. Breathe naturally if this makes you dizzy.', kind: 'breath', durationSeconds: 60 },
        { icon: Heart, label: 'Offer kind words', body: 'Say quietly, or in your head: "This is hard right now. I am here with myself. I can take this one minute at a time."' },
      ]}
      finishLabel="I feel a little steadier"
      doneText="You gave yourself care in a hard moment. You can come back to this any time."
    />
  );
}

/** Look around the room: orienting to the space you are in, to show your body you are here and safe enough. */
export function LookAroundMoment() {
  usePageMeta({ title: 'Look around the room', description: 'A two-minute reset that helps you feel present: slowly look around, name what you see, and notice that you are here now.' });
  return (
    <GuidedStepsMoment
      momentId="look-around"
      route="/moments/look-around"
      resumeTitle="Look around the room"
      headingPlain="Look around"
      headingEmphasis="the room"
      subtitle="When you feel on alert, far away or stuck in your head, let your eyes show your body where you are."
      howItWorks="Slowly looking around the space you are in is a simple way to orient. It can help your body notice that, right now, you are here. Move at your own pace and stop whenever you like."
      steps={[
        { icon: Eye, label: 'Let your eyes wander', body: 'Turn your head slowly and let your eyes move around the room, left to right, then up and down. No need to look for anything.', kind: 'breath', durationSeconds: 30 },
        { icon: Palette, label: 'Find three colours', body: 'Find three different colours. Name each one quietly, and the thing it belongs to.' },
        { icon: Square, label: 'Notice the edges', body: 'Find a corner, a doorway or a window. Let your eyes rest on it for a breath or two.' },
        { icon: Ear, label: 'Add one sound', body: 'Notice one sound in the room or outside it. Then say to yourself: "I am here, in this room, right now."' },
      ]}
      finishLabel="I feel more here"
      doneText="You brought yourself back to the room you are in. That is a real skill, and it gets easier with practice."
    />
  );
}

/** Worst, best, most likely: shrink a catastrophic thought by weighing all three outcomes and planning for the likely one. */
export function WorstBestLikelyMoment() {
  usePageMeta({ title: 'Worst, best, most likely', description: 'When your mind jumps to the worst: write the worst case, the best case and the most likely outcome, then one thing that would help you cope.' });
  return (
    <GuidedStepsMoment
      momentId="worst-best-likely"
      route="/moments/worst-best-likely"
      resumeTitle="Worst, best, most likely"
      toolType="worst_best_likely"
      headingPlain="Worst, best,"
      headingEmphasis="most likely"
      subtitle="When your mind races to the worst outcome, look at the whole range, then plan for what is most likely."
      howItWorks="Anxious minds tend to treat the worst case as the only case. Writing the best case and the most likely case next to it can make the picture fairer, and a small plan helps you feel able to cope."
      steps={[
        { icon: CloudRain, label: 'The worst case', body: 'What is the worst thing your mind says could happen? Write it plainly.', kind: 'write', field: 'worst', placeholder: 'The worst that could happen is…' },
        { icon: Sun, label: 'The best case', body: 'Now the best possible outcome. It can feel silly; write it anyway.', kind: 'write', field: 'best', placeholder: 'The best that could happen is…' },
        { icon: Scale, label: 'The most likely', body: 'Somewhere between the two, what will most likely happen? Think about what usually happens in situations like this.', kind: 'write', field: 'likely', placeholder: 'Most likely…' },
        { icon: ListChecks, label: 'How I would cope', body: 'If the most likely thing happens, what is one thing you could do, or one person you could turn to?', kind: 'write', field: 'cope', placeholder: 'I could…' },
        { icon: PenLine, label: 'Notice the difference', body: 'Read your three outcomes. Notice how much space there is between the worst case and the most likely one.' },
      ]}
      finishLabel="I can see it more clearly"
      doneText="Your worry was heard, and you have a plan for what is most likely. You can come back to this when the worry returns."
    />
  );
}
