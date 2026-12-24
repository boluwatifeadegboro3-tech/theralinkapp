import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { saveToolEntry } from '@/lib/toolEntry';
import { useAuth } from '@/lib/auth';
import { notifySaved } from '@/lib/notifySaved';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { GuidedWorksheet } from './GuidedWorksheet';
import { useSay } from '@/i18n/plain';

export function OppositeActionPlanner() {
  return (
    <GuidedWorksheet
      config={{
        toolType: 'opposite_action',
        title: 'Opposite action',
        summary: 'Plan one small step against an urge that keeps a feeling going.',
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
  const say = useSay();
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
    const { error } = await saveToolEntry({
      userId: user.id,
      toolType: 'leaves_on_stream',
      entryData: { title: 'Leaves on a stream', thoughts: released },
      completedAt: new Date().toISOString(),
    });
    if (error) { notifySaveFailed(); return; }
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
          <CardTitle className="text-base font-semibold">{say('Leaves on a stream')}</CardTitle>
          <p className="text-sm text-muted-foreground">{say('Notice a thought, place it on a leaf, and let it float past without arguing with it.')}</p>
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
                  {leaf.text}
                </motion.div>
              ))}
            </AnimatePresence>
            {!leaves.length && (
              <p className="absolute inset-0 flex items-center justify-center text-sm text-muted-foreground">{say('The stream is quiet.')}</p>
            )}
          </div>
          <div className="flex gap-2">
            <Input value={text} onChange={(e) => setText(e.target.value.slice(0, 120))} onKeyDown={(e) => e.key === 'Enter' && place()} placeholder={say('A thought, in a few words')} />
            <Button onClick={place}>{say('Place on a leaf')}</Button>
          </div>
          {released.length > 0 && (
            <Button variant="outline" className="w-full" onClick={save}>{say('Save the thoughts I noticed ({{number}})', { number: released.length })}</Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function VagusNerveReset() {
  const { t } = useTranslation('tools');
  return (
    <GuidedWorksheet
      config={{
        toolType: 'vagus_reset',
        title: t('allToolsHub.sections.emotions.tools.vagus-reset.title'),
        summary: t('newExercises.vagusReset.summary'),
        howTo: t('newExercises.vagusReset.howTo', { returnObjects: true }) as string[],
        fields: [
          {
            id: 'before',
            label: t('newExercises.vagusReset.fields.before.label'),
            options: t('newExercises.vagusReset.fields.before.options', { returnObjects: true }) as string[],
          },
          {
            id: 'helped',
            label: t('newExercises.vagusReset.fields.helped.label'),
            options: t('newExercises.vagusReset.fields.helped.options', { returnObjects: true }) as string[],
          },
          {
            id: 'after',
            label: t('newExercises.vagusReset.fields.after.label'),
            options: t('newExercises.vagusReset.fields.after.options', { returnObjects: true }) as string[],
          },
          {
            id: 'note',
            label: t('newExercises.vagusReset.fields.note.label'),
            hint: t('newExercises.vagusReset.fields.note.hint'),
          },
        ],
      }}
    />
  );
}

export function TaskDeescalator() {
  const { t } = useTranslation('tools');
  return (
    <GuidedWorksheet
      config={{
        toolType: 'task_deescalator',
        title: t('allToolsHub.sections.behaviour-change.tools.task-deescalator.title'),
        summary: t('newExercises.taskDeescalator.summary'),
        howTo: t('newExercises.taskDeescalator.howTo', { returnObjects: true }) as string[],
        fields: [
          {
            id: 'task',
            label: t('newExercises.taskDeescalator.fields.task.label'),
          },
          {
            id: 'blocker',
            label: t('newExercises.taskDeescalator.fields.blocker.label'),
            options: t('newExercises.taskDeescalator.fields.blocker.options', { returnObjects: true }) as string[],
          },
          {
            id: 'step',
            label: t('newExercises.taskDeescalator.fields.step.label'),
            hint: t('newExercises.taskDeescalator.fields.step.hint'),
          },
          {
            id: 'support',
            label: t('newExercises.taskDeescalator.fields.support.label'),
            options: t('newExercises.taskDeescalator.fields.support.options', { returnObjects: true }) as string[],
          },
        ],
      }}
    />
  );
}
