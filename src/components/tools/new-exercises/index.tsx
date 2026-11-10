import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { notifySaved } from '@/lib/notifySaved';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { GuidedWorksheet } from './GuidedWorksheet';

export function OppositeActionPlanner() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'opposite_action',
        title: 'Opposite action',
        summary: 'When a feeling pushes you toward something that keeps it going, plan one small action in the other direction.',
        howTo: [
          'Name the feeling that is strongest right now.',
          'Notice what it is urging you to do.',
          'Check whether acting on that urge would help today.',
          'Pick one small opposite action you can do in the next hour.',
        ],
        fields: [
          { id: 'emotion', label: 'What feeling is strongest right now?', options: ['Fear', 'Sadness', 'Anger', 'Shame', 'Guilt'] },
          { id: 'urge', label: 'What is it urging you to do?', hint: 'For example: stay in bed, avoid the call, snap at someone.' },
          { id: 'fits', label: 'Would acting on that urge help you today?', options: ['Yes, it fits', 'Not really', 'No, it would make things harder'] },
          { id: 'opposite', label: 'What is one small opposite action?', hint: 'For sadness: step outside for 5 minutes. For fear: send the message. For anger: speak softly and step back.' },
          { id: 'when', label: 'When will you do it?', options: ['Right now', 'Within the hour', 'This evening'] },
        ],
      }}
    />
  );
}

export function ValuesCompass() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'values_compass',
        title: 'Values compass',
        summary: 'Check how today lines up with what matters to you, then choose one small step toward it.',
        howTo: [
          'Pick the area of life that feels most out of line.',
          'Describe the kind of person you want to be there.',
          'Rate how close today felt.',
          'Choose one step you can take this week.',
        ],
        fields: [
          { id: 'area', label: 'Which area of life feels most out of line?', options: ['Relationships', 'Work or study', 'Health', 'Rest and fun', 'Growth', 'Community'] },
          { id: 'value', label: 'In that area, what kind of person do you want to be?', hint: 'For example: patient, present, brave, kind to myself.' },
          { id: 'distance', label: 'How close did today feel?', options: ['Far away', 'Somewhere in between', 'Quite close'] },
          { id: 'step', label: 'What is one small step toward it this week?' },
        ],
      }}
    />
  );
}

export function JoyMenu() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'joy_menu',
        title: 'Joy menu',
        summary: 'Build a short menu of things that lift you, sorted by how much time they take, so you can pick one on a low day.',
        howTo: [
          'List quick things that take 5 minutes or less.',
          'List longer things that really restore you.',
          'Add small comforts you can pair with everyday tasks.',
          'Save it and pick one item today.',
        ],
        fields: [
          { id: 'quick', label: 'Quick lifts (5 minutes or less)', hint: 'For example: a favourite song, stepping outside, a warm drink.' },
          { id: 'main', label: 'Longer things that restore you (20 minutes or more)', hint: 'For example: a walk with a friend, cooking, a long bath.' },
          { id: 'sides', label: 'Small comforts to pair with chores', hint: 'For example: a podcast while washing up, a candle while working.' },
          { id: 'today', label: 'Which one will you pick today?' },
        ],
      }}
    />
  );
}

/** ACT defusion: place each thought on a leaf and watch it float away. */
export function LeavesOnAStream() {
  const { user } = useAuth();
  const [text, setText] = useState('');
  const [leaves, setLeaves] = useState<{ id: number; text: string }[]>([]);
  const [released, setReleased] = useState<string[]>([]);

  const place = () => {
    const v = text.trim();
    if (!v) return;
    const id = Date.now();
    setLeaves((l) => [...l, { id, text: v }]);
    setReleased((r) => [...r, v]);
    setText('');
    setTimeout(() => setLeaves((l) => l.filter((x) => x.id !== id)), 9000);
  };

  const save = async () => {
    if (!user || !released.length) return;
    await saveToolEntry({
      userId: user.id,
      toolType: 'leaves_on_stream',
      entryData: { title: 'Leaves on a stream', thoughts: released },
      completedAt: new Date().toISOString(),
    });
    import('@/lib/memory').then(({ rememberFromText }) =>
      rememberFromText({ text: `Noticed and let pass: ${released.join('; ')}`, source_type: 'tool_entry' })
    );
    notifySaved('Leaves on a stream saved');
    setReleased([]);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-semibold">Leaves on a stream</CardTitle>
          <p className="text-sm text-muted-foreground">Notice a thought, place it on a leaf, and let it float past without arguing with it.</p>
        </CardHeader>
        <CardContent className="space-y-5">
          <ToolHowToCard
            howTo={{
              summary: 'You are not trying to get rid of thoughts, only to watch them pass.',
              steps: [
                'Breathe slowly and picture a gentle stream.',
                'When a thought shows up, type it in a few words.',
                'Tap Place on a leaf and watch it drift away.',
                'If the same thought returns, that is fine. Place it again.',
              ],
            }}
          />
          <div className="relative h-44 overflow-hidden rounded-2xl bg-primary/5">
            <div className="absolute inset-x-0 top-1/2 h-16 -translate-y-1/2 bg-primary/10 blur-xl" />
            <AnimatePresence>
              {leaves.map((leaf, i) => (
                <motion.div
                  key={leaf.id}
                  initial={{ x: '-40%', opacity: 0 }}
                  animate={{ x: '110%', opacity: [0, 1, 1, 0], y: [0, -6, 6, 0] }}
                  transition={{ duration: 9, ease: 'linear' }}
                  className="absolute left-0 max-w-[60%] truncate rounded-full border border-primary/30 bg-card px-3 py-1.5 text-sm text-foreground shadow-sm"
                  style={{ top: `${25 + (i % 3) * 22}%` }}
                >
                  🍃 {leaf.text}
                </motion.div>
              ))}
            </AnimatePresence>
            {!leaves.length && (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">The stream is quiet.</p>
            )}
          </div>
          <div className="flex gap-2">
            <Input value={text} onChange={(e) => setText(e.target.value.slice(0, 120))} onKeyDown={(e) => e.key === 'Enter' && place()} placeholder="A thought, in a few words" />
            <Button onClick={place}>Place on a leaf</Button>
          </div>
          {released.length > 0 && (
            <Button variant="outline" className="w-full" onClick={save}>Save the thoughts I noticed ({released.length})</Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function VagusNerveReset() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'vagus_reset',
        title: 'Body reset',
        summary: 'A short body-based sequence that signals safety to your nervous system: slow out-breaths, humming, looking around the room and a gentle neck stretch.',
        howTo: [
          'Breathe in through your nose, then take a second small sip of air, then breathe out slowly through your mouth. Repeat three times.',
          'Hum a low, steady note for one long out-breath. Feel the buzz in your chest and throat.',
          'Slowly turn your head and let your eyes rest on five things around you. Notice that you are here, now.',
          'Lace your fingers behind your head and look to one side with your eyes only for 30 seconds, then the other side.',
        ],
        fields: [
          { id: 'before', label: 'How tense did your body feel before?', options: ['Very tense', 'Somewhat tense', 'A little tense'] },
          { id: 'helped', label: 'Which part helped most?', options: ['Slow out-breaths', 'Humming', 'Looking around', 'Neck stretch', 'Not sure yet'] },
          { id: 'after', label: 'How does your body feel now?', options: ['Calmer', 'About the same', 'More tense'] },
          { id: 'note', label: 'Anything you noticed?', hint: 'For example: my shoulders dropped, my jaw unclenched.' },
        ],
      }}
    />
  );
}

export function TaskDeescalator() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'task_deescalator',
        title: 'Getting unstuck',
        summary: 'When a task feels too big to start, shrink it until the first step takes two minutes or less. Helpful for ADHD, low mood and overwhelm.',
        howTo: [
          'Name the task you keep avoiding.',
          'Notice what makes it feel hard to start.',
          'Shrink it to a first step that takes two minutes or less.',
          'Do just that step. Stopping after it still counts.',
        ],
        fields: [
          { id: 'task', label: 'What task are you stuck on?' },
          { id: 'blocker', label: 'What makes it hard to start?', options: ['Too big', 'Boring', 'Not sure where to begin', 'Worried it will go badly', 'Low energy'] },
          { id: 'step', label: 'What is a first step that takes two minutes or less?', hint: 'For example: open the document, put the first dish in the sink, write one sentence.' },
          { id: 'support', label: 'What would make starting easier?', options: ['A timer', 'Music', 'Someone nearby', 'A reward after', 'Nothing extra'] },
        ],
      }}
    />
  );
}
