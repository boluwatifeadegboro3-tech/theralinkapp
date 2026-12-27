import { useEffect, useId, useState } from 'react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Input } from '@/components/ui/input';
import { mainButton, PlanActions, quietButton } from '@/components/plan/PlanParts';
import { NextCard } from '@/components/plan/PlanHowItWent';
import { DIARY_INTRO, DOCTOR_LINE, FACTOR_CHANGES, FINDINGS, GET_UP_CARE, GET_UP_MEANS } from '@/config/realExercises/sleepDiary';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { localDay } from '@/lib/realExercise';
import { AWAKE, FACTORS, FALL_ASLEEP, findPattern, lastNights, NIGHTS_NEEDED, readNight, RESTED, type Night } from '@/lib/sleepDiary';
import { saveToolEntry, updateToolEntry } from '@/lib/toolEntry';
import { useToolFrame } from '../toolFrame';
import { IntroPage } from './IntroPage';
import { chipClass, Lines, StepScreen } from './Parts';

type Screen = 'loading' | 'failed' | 'intro' | 'nights' | 'result' | 0 | 1 | 2;
interface Row { id: string; night: Night }
const PAGES = 3;
const at = (time: string) => new Date(`2026-01-01T${time.slice(0, 5)}`);

function Choice({ label, options, picked, onPick }: { label: string; options: string[]; picked: number[]; onPick: (i: number) => void }) {
  const { read } = useReading();
  const id = useId();
  return (
    <div className="mt-7">
      <p id={id} className="text-[17px] font-semibold leading-snug text-foreground">{label}</p>
      <div role="group" aria-labelledby={id} className="mt-3 flex flex-wrap gap-2.5">
        {options.map((o, i) => <button key={o} type="button" aria-pressed={picked.includes(i)} onClick={() => onPick(i)} className={chipClass(picked.includes(i))}>{read(o)}</button>)}
      </div>
    </div>
  );
}

function Time({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="mt-6 flex items-center justify-between gap-4 border-b border-card-border pb-4 text-[17px] font-semibold leading-snug text-foreground">
      {label}
      <Input type="time" value={value} onChange={(e) => onChange(e.target.value)} className="h-12 w-36 shrink-0 rounded-full bg-card px-4 text-[16px] font-normal" />
    </label>
  );
}

/** One minute a morning; after seven nights, what stands out and one change for the week. */
export function SleepDiaryView({ title }: { title: string }) {
  const say = useSay();
  const { read } = useReading();
  const { user } = useAuth();
  const [screen, setScreen] = useState<Screen>('loading');
  const [rows, setRows] = useState<Row[]>([]);
  const [change, setChange] = useState<{ id: string; text: string; since: string } | null>(null);
  const [draft, setDraft] = useState<Partial<Night>>({});
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [today] = useState(() => localDay(new Date()));

  const userId = user?.id;
  useEffect(() => {
    if (!userId) return;
    let gone = false;
    const mine = (type: string) => supabase.from('user_tool_entries').select('id, entry_data, created_at').eq('user_id', userId).eq('tool_type', type).is('dismissed_at', null);
    void Promise.all([
      mine('sleep_diary').order('created_at', { ascending: false }).limit(30),
      mine('sleep_change').is('completed_at', null).order('created_at', { ascending: false }).limit(1),
    ]).then(([nights, changes]) => {
      if (gone) return;
      if (nights.error || changes.error) { setScreen('failed'); return; }
      const found = (nights.data ?? []).flatMap((r) => { const night = readNight(r.entry_data); return night ? [{ id: r.id, night }] : []; });
      const c = changes.data?.[0];
      const words = (c?.entry_data as { answers?: { this_week?: string }; state?: { since?: string } } | undefined);
      const current = c && words?.answers?.this_week ? { id: c.id, text: words.answers.this_week, since: words.state?.since ?? '' } : null;
      setRows(found);
      setChange(current);
      setScreen(!found.length ? 'intro' : lastNights(found.map((r) => r.night).filter((n) => n.morning > (current?.since ?? '')), today).length >= NIGHTS_NEEDED ? 'result' : 'nights');
    });
    return () => { gone = true; };
  }, [userId, attempt, today]);

  // A change starts a fresh seven nights, so the next look back is about that week.
  const nights = lastNights(rows.map((r) => r.night).filter((n) => n.morning > (change?.since ?? '')), today);
  const all = lastNights(rows.map((r) => r.night), today);
  const written = rows.find((r) => r.night.morning === today);
  const typing = typeof screen === 'number';
  const unsaved = typing && Object.keys(draft).length > 0;
  const frame = useToolFrame(screen === 'intro' ? 'intro' : screen === 'nights' || screen === 'result' ? 'done' : 'steps', unsaved);

  const set = (patch: Partial<Night>) => setDraft((d) => ({ ...d, ...patch }));
  const begin = () => { setDraft(written?.night ?? {}); setScreen(0); };

  const saveNight = async () => {
    if (!user || saving) return;
    const night: Night = { morning: today, off: draft.off ?? '', up: draft.up ?? '', fall: draft.fall ?? null, awake: draft.awake ?? null, factors: draft.factors ?? [], rested: draft.rested ?? null };
    const say1 = (options: string[], i: number | null) => (i === null ? '' : read(options[i]));
    const entryData = {
      title,
      answers: {
        turned_the_light_off: format(at(night.off), 'p'), fell_asleep_in: say1(FALL_ASLEEP, night.fall), awake_in_the_night: say1(AWAKE, night.awake),
        got_up: format(at(night.up), 'p'), may_have_played_a_part: night.factors.map((f) => read(FACTORS[f])).join(', '), how_rested: say1(RESTED, night.rested),
      },
      state: { night },
    };
    setSaving(true);
    let id = written?.id;
    let failed: unknown;
    if (id) failed = (await updateToolEntry(id, { toolType: 'sleep_diary', entryData, done: true })).error;
    else {
      const { data, error } = await saveToolEntry({ userId: user.id, toolType: 'sleep_diary', entryData });
      failed = error; id = data?.[0]?.id;
    }
    setSaving(false);
    if (failed || !id) { notifySaveFailed(); return; }
    const next = [{ id, night }, ...rows.filter((r) => r.id !== id)];
    setRows(next);
    setDraft({});
    setScreen(lastNights(next.map((r) => r.night).filter((n) => n.morning > (change?.since ?? '')), today).length >= NIGHTS_NEEDED ? 'result' : 'nights');
  };

  if (screen === 'loading') return <div className="flex justify-center py-24" role="status" aria-label={say('Loading')}><BrandLoader size="lg" className="text-primary" /></div>;
  if (screen === 'failed') return <LoadFailed onRetry={() => { setScreen('loading'); setAttempt((n) => n + 1); }} />;
  if (screen === 'intro') return <IntroPage {...DIARY_INTRO} begin={say('Write down last night')} onBegin={begin} />;

  if (screen === 0 || screen === 1 || screen === 2) {
    const ready = screen === 0 ? !!draft.off && draft.fall != null : screen === 1 ? !!draft.up && draft.awake != null : draft.rested != null;
    return (
      <StepScreen at={screen} of={PAGES} onBack={() => { if (screen > 0) setScreen((screen - 1) as 0 | 1); else { setDraft({}); setScreen(rows.length ? 'nights' : 'intro'); } }}
        title={screen === 0 ? say('Going to sleep') : screen === 1 ? say('The night and the morning') : say('How it left you')}>
        {screen < 2 && <p className="mt-2 text-[16px] text-muted-foreground">{say('A rough guess is fine. Please do not watch the clock.')}</p>}
        {screen === 0 && <>
          <Time label={say('When did you turn the light off?')} value={draft.off ?? ''} onChange={(off) => set({ off })} />
          <Choice label={say('How long did it take to fall asleep?')} options={FALL_ASLEEP} picked={draft.fall == null ? [] : [draft.fall]} onPick={(fall) => set({ fall })} />
        </>}
        {screen === 1 && <>
          <Choice label={say('How long were you awake in the night?')} options={AWAKE} picked={draft.awake == null ? [] : [draft.awake]} onPick={(awake) => set({ awake })} />
          <Time label={say('When did you get up?')} value={draft.up ?? ''} onChange={(up) => set({ up })} />
        </>}
        {screen === 2 && <>
          <Choice label={say('How rested do you feel?')} options={RESTED} picked={draft.rested == null ? [] : [draft.rested]} onPick={(rested) => set({ rested })} />
          <Choice label={say('Did any of these play a part?')} options={FACTORS} picked={draft.factors ?? []}
            onPick={(i) => set({ factors: (draft.factors ?? []).includes(i) ? (draft.factors ?? []).filter((f) => f !== i) : [...(draft.factors ?? []), i] })} />
        </>}
        <PlanActions>
          <button type="button" disabled={!ready || saving} onClick={() => (screen < 2 ? setScreen((screen + 1) as 1 | 2) : void saveNight())} className={mainButton}>{screen < 2 ? say('Next') : say('Save last night')}</button>
        </PlanActions>
      </StepScreen>
    );
  }

  if (screen === 'result' && nights.length) {
    const found = findPattern(nights);
    const fixed = found.kind === 'get_up' ? null : FINDINGS[found.kind];
    const out = found.kind === 'get_up'
      ? say('You got up at very different times, from {{first}} to {{last}}.', { first: format(at(found.from), 'p'), last: format(at(found.to), 'p') })
      : found.kind === 'factor' ? `${read(FACTORS[found.factor])}. ${read(fixed!.out)}` : read(fixed!.out);
    const doThis = found.kind === 'get_up' ? say('Get up by {{time}} every day, weekends too.', { time: format(at(found.by), 'p') })
      : found.kind === 'factor' ? read(FACTOR_CHANGES[found.factor]) : read(fixed!.change);
    const start = async () => {
      if (!user || saving) return;
      setSaving(true);
      const { data, error } = await saveToolEntry({
        userId: user.id, toolType: 'sleep_change', inProgress: true, followUpAt: new Date(Date.now() + 7 * 86400000),
        entryData: { title, answers: { this_week: doThis, what_stood_out: out }, state: { since: today } },
      });
      // The week before is over; its change is finished rather than left waiting.
      if (!error && change) await supabase.from('user_tool_entries').update({ completed_at: new Date().toISOString() }).eq('id', change.id);
      setSaving(false);
      if (error || !data?.[0]) { notifySaveFailed(); return; }
      setChange({ id: data[0].id, text: doThis, since: today });
      setScreen('nights');
    };
    return (
      <StepScreen onBack={frame.leave} title={say('Your seven nights')}>
        <Lines rows={[
          { label: say('What stands out'), text: out },
          { label: say('What this can mean'), text: found.kind === 'get_up' ? read(GET_UP_MEANS) : read(fixed!.means) },
        ]} />
        <NextCard label={say('One change for this week')}>{doThis}</NextCard>
        <p className="mt-5 text-[15px] leading-relaxed text-muted-foreground">{read(DOCTOR_LINE)}{found.kind === 'get_up' && ` ${read(GET_UP_CARE)}`}</p>
        <PlanActions>
          <button type="button" disabled={saving} onClick={() => void start()} className={mainButton}>{say('Start this week')}</button>
          <button type="button" onClick={() => setScreen('nights')} className={quietButton}>{say('See my nights')}</button>
        </PlanActions>
      </StepScreen>
    );
  }

  const left = NIGHTS_NEEDED - nights.length;
  return (
    <StepScreen onBack={frame.leave} title={say('Your nights')}>
      <p className="mt-2 text-[16.5px] leading-relaxed text-muted-foreground">
        {left > 0 ? say('Nights still to write down before we look for a pattern: {{number}}', { number: left }) : say('Seven nights are written down.')}
      </p>
      {change && <NextCard label={say('One change for this week')}>{change.text}</NextCard>}
      <ul className="mt-5 divide-y divide-card-border">
        {[...all].reverse().map((n) => (
          <li key={n.morning} className="py-3.5">
            <p className="text-[16.5px] font-semibold text-foreground">{format(new Date(`${n.morning}T12:00`), 'EEEE d MMMM')}</p>
            <p className="mt-0.5 text-[15.5px] leading-relaxed text-muted-foreground">
              {say('Light off {{off}}, up {{up}}', { off: format(at(n.off), 'p'), up: format(at(n.up), 'p') })}{n.rested !== null && `. ${read(RESTED[n.rested])}`}
            </p>
          </li>
        ))}
      </ul>
      <PlanActions>
        {left <= 0 && <button type="button" onClick={() => setScreen('result')} className={mainButton}>{say('See what stands out')}</button>}
        <button type="button" onClick={begin} className={left <= 0 || written ? quietButton : mainButton}>{written ? say('Change last night') : say('Write down last night')}</button>
        <button type="button" onClick={frame.leave} className={quietButton}>{say('Done')}</button>
      </PlanActions>
    </StepScreen>
  );
}
