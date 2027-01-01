import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { PausableLink as Link } from '@/components/layout/PausableLink';
import { mainButton, NextCard, quietButton, StepActions } from '@/components/layout/StepParts';
import { REAL_EXERCISES, type AskStep, type RealExercise } from '@/config/realExercises';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { noticeWriting } from '@/lib/crisisWatch';
import { keepsNothing, NEUTRAL_PAGE } from '@/lib/privateExercises';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { chosenThings, dayFrom, followUpAt, liftedGroups, localDay, nextText, noPicks, pageAnswered, readEntry, type Picks } from '@/lib/realExercise';
import { saveToolEntry, updateToolEntry } from '@/lib/toolEntry';
import { markToolWorkSaved } from '@/lib/toolWorkSaved';
import { legacyExerciseRows } from '@/lib/legacyExercise';
import { useToolFrame } from '../toolFrame';
import { AskField } from './AskFields';
import { IntroPage } from './IntroPage';
import { Lines, StepScreen } from './Parts';

type Screen = { at: 'loading' | 'failed' | 'intro' | 'plan' | 'found' } | { at: 'legacy'; data: object } | { at: 'ask' | 'after'; page: number };

/** An exercise people take into real life and come back to; see src/config/realExercises. */
export function RealExerciseView({ id, title }: { id: string; title: string }) {
  const ex = REAL_EXERCISES[id];
  if (!keepsNothing(id)) return <Exercise key={id} ex={ex} title={title} />;
  return <><LeaveQuickly /><Exercise key={id} ex={ex} title={title} /></>;
}

/** Always in the same corner, on every page of an exercise that keeps nothing. */
function LeaveQuickly() {
  const say = useSay();
  return (
    <div className="flex justify-end">
      <button type="button" onClick={() => window.location.replace(NEUTRAL_PAGE)} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-card-border bg-card px-4 text-[15px] font-semibold text-foreground hover:bg-muted">
        <X className="h-4 w-4" aria-hidden="true" />{say('Leave quickly')}
      </button>
    </div>
  );
}

function Exercise({ ex, title }: { ex: RealExercise; title: string }) {
  const say = useSay();
  const { t } = useTranslation('tools');
  const { read } = useReading();
  const { user } = useAuth();
  const [params] = useSearchParams();
  const entryId = params.get('entryId');
  const keep = !keepsNothing(ex.id);
  const [screen, setScreen] = useState<Screen>({ at: keep ? 'loading' : 'intro' });
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [state, setState] = useState<Picks>(noPicks);
  /** The saved plan being carried out; empty until it is saved. */
  const [saved, setSaved] = useState<{ id: string; ask: Date | null } | null>(null);
  const [changed, setUnsaved] = useState(false);
  const unsaved = keep && changed;
  const [saving, setSaving] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [now] = useState(() => new Date());

  // The plan still waiting for its second part, or the one a link points to.
  const userId = user?.id;
  useEffect(() => {
    if (!userId || !keep) return;
    let gone = false;
    const types = ex.toolType === 'self_soothing' ? ['self_soothing', 'self_soothing_kit'] : [ex.toolType];
    const rows = supabase.from('user_tool_entries').select('id, entry_data, completed_at, follow_up_at').eq('user_id', userId).in('tool_type', types).is('dismissed_at', null);
    const ask = entryId ? rows.eq('id', entryId) : rows.is('completed_at', null).order('created_at', { ascending: false });
    void ask.limit(1).then(({ data, error }) => {
      if (gone) return;
      if (error) { setScreen({ at: 'failed' }); return; }
      const row = data?.[0];
      const entry = readEntry(row?.entry_data);
      if (!row) { setScreen({ at: entryId ? 'failed' : 'intro' }); return; }
      if (!entry) {
        const old = legacyExerciseRows(row.entry_data, ex.toolType, (key) => t(key), title);
        setScreen(old.length ? { at: 'legacy', data: row.entry_data as object } : { at: 'failed' });
        return;
      }
      setAnswers(entry.answers);
      setState(entry.state);
      const ask = row.follow_up_at ? new Date(row.follow_up_at) : null;
      setSaved({ id: row.id, ask });
      setScreen(row.completed_at ? { at: 'found' } : ask && ask <= new Date() && ex.after ? { at: 'after', page: 0 } : { at: 'plan' });
    });
    return () => { gone = true; };
  }, [userId, ex, entryId, attempt, keep]);

  const frame = useToolFrame(screen.at === 'intro' ? 'intro' : screen.at === 'found' ? 'done' : 'steps', unsaved);

  const answerOf = useCallback((step: AskStep): string => {
    if (step.kind === 'write') return answers[step.id]?.trim() ?? '';
    if (step.kind === 'when') { const at = state.when[step.id]; return at ? format(new Date(at), 'EEEE d MMMM, p') : ''; }
    if (step.kind === 'days') return chosenThings(ex, step, state, read).map((thing, i) => `${format(new Date(`${state.days[String(i)] ?? localDay(dayFrom(now, (i * 2 + 1) % 7))}T12:00`), 'EEEE')}: ${thing}`).join('\n');
    if (step.kind === 'each') return chosenThings(ex, step, state, read).filter((_, i) => state.each[String(i)] !== undefined).map((thing, i) => `${thing}: ${read(step.options?.[state.each[String(i)]] ?? '')}`).join('\n');
    return [...(state.picks[step.id] ?? []).filter((i) => i !== step.none).map((i) => read(step.options?.[i] ?? '')), ...(state.own[step.id] ?? [])].join(', ');
  }, [answers, state, ex, read, now]);

  /** What is stored: the words as the person saw them, and what was tapped. */
  const entry = () => {
    const words: Record<string, string> = {};
    for (const step of [...ex.ask.flat(), ...(ex.after ?? []).flat()]) { const text = answerOf(step); if (text) words[step.id] = text; }
    // Days are fixed when the plan is made, so "Tuesday" stays the same Tuesday.
    const days = { ...state.days };
    const daysStep = ex.ask.flat().find((s) => s.kind === 'days');
    if (daysStep) chosenThings(ex, daysStep, state, read).forEach((_, i) => { days[String(i)] ??= localDay(dayFrom(now, (i * 2 + 1) % 7)); });
    return { title, answers: words, state: { ...state, days } };
  };

  const steps = useMemo(() => [...ex.ask.flat(), ...(ex.after ?? []).flat()], [ex]);
  const lines = (rows: typeof ex.found.rows) => rows.flatMap((row) => {
    if (row.text) return [{ label: read(row.label), text: read(row.text) }];
    const from = steps.find((s) => s.id === row.from);
    const then = steps.find((s) => s.id === row.now);
    const a = from ? answerOf(from) : '';
    const b = then ? answerOf(then) : '';
    const text = b ? [say('Then: {{answer}}', { answer: a }), say('Now: {{answer}}', { answer: b })].join('\n') : a;
    return text ? [{ label: read(row.label), text }] : [];
  });

  const startAgain = () => { setAnswers({}); setState(noPicks()); setSaved(null); setUnsaved(false); setScreen({ at: 'ask', page: 0 }); };

  const save = async (done: boolean) => {
    // Still pointed to human help if their words need it; that check stays on this screen.
    if (!keep) { noticeWriting(answers); setScreen({ at: 'found' }); return; }
    if (!user || saving) return;
    setSaving(true);
    const ask = done ? null : followUpAt(ex, state, new Date());
    if (saved) {
      const { error } = await updateToolEntry(saved.id, { toolType: ex.toolType, entryData: entry(), done, followUpAt: ask });
      setSaving(false);
      if (error) { notifySaveFailed(); return; }
      setSaved({ id: saved.id, ask });
    } else {
      const { data, error } = await saveToolEntry({ userId: user.id, toolType: ex.toolType, entryData: entry(), inProgress: !done, followUpAt: ask });
      setSaving(false);
      if (error || !data?.[0]) { notifySaveFailed(); return; }
      setSaved({ id: data[0].id, ask });
    }
    setUnsaved(false);
    if (done) setScreen({ at: 'found' });
  };

  const removePlan = async () => {
    if (!saved) return;
    const { data, error } = await supabase.from('user_tool_entries').update({ dismissed_at: new Date().toISOString() }).eq('id', saved.id).select('id');
    if (error || !data?.length) { notifyChangeFailed(); return; }
    markToolWorkSaved();
    setAnswers({}); setState(noPicks()); setSaved(null); setUnsaved(false);
    setScreen({ at: 'intro' });
  };

  if (screen.at === 'loading') return <div className="flex justify-center py-24" role="status" aria-label={say('Loading')}><BrandLoader size="lg" className="text-primary" /></div>;
  if (screen.at === 'failed') return <LoadFailed onRetry={() => { setScreen({ at: 'loading' }); setAttempt((n) => n + 1); }} />;

  if (screen.at === 'legacy') return (
    <StepScreen onBack={frame.leave} title={title}>
      <Lines rows={legacyExerciseRows(screen.data, ex.toolType, (key) => t(key), title)} />
      <StepActions>
        <button type="button" onClick={frame.leave} className={mainButton}>{say('Done')}</button>
        <button type="button" onClick={startAgain} className={quietButton}>{say('Begin')}</button>
      </StepActions>
    </StepScreen>
  );

  if (screen.at === 'intro') {
    const eg = (list: AskStep[]) => list.filter((s) => s.eg).map((s) => ({ label: s.ask, text: s.eg! }));
    return <IntroPage why={ex.why} scene={ex.scene} careful={ex.careful} basis={ex.basis} example={eg(ex.ask.flat())} afterwards={eg((ex.after ?? []).flat())} unsaved={unsaved} onBegin={() => setScreen({ at: 'ask', page: 0 })} />;
  }

  if (screen.at === 'ask' || screen.at === 'after') {
    const { at, page } = screen;
    const pages = at === 'ask' ? ex.ask : ex.after!;
    const asked = pages[page];
    const [first, ...rest] = asked;
    // A page of choices that are all optional is one question with several lists.
    const lists = asked.length > 1 && asked.every((s) => s.kind === 'many' && s.optional);
    const last = page === pages.length - 1;
    const finishes = last && !(at === 'ask' && ex.go);
    const next = () => {
      if (!last) setScreen({ at, page: page + 1 });
      else if (at === 'ask' && ex.go) setScreen({ at: 'plan' });
      else void save(true);
    };
    const back = () => setScreen(page > 0 ? { at, page: page - 1 } : { at: at === 'ask' ? 'intro' : 'plan' });
    const field = (step: AskStep, alone: boolean) => (
      <AskField key={step.id} ex={ex} step={step} alone={alone} text={answers[step.id] ?? ''} state={state}
        onText={(text) => { setUnsaved(true); setAnswers((a) => ({ ...a, [step.id]: text })); }}
        onState={(change) => { setUnsaved(true); setState(change); }} />
    );
    const each = first.kind === 'each' ? answerOf(ex.ask.flat().find((s) => s.kind === 'days')!) : '';
    const reminder = at === 'after' && page === 0 && !each ? lines(ex.go!.rows.slice(0, 1))[0] : undefined;
    return (
      <StepScreen onBack={back} at={page} of={pages.length} title={lists ? say('What could you do this week?') : read(first.ask)}>
        {ex.careful && ex.carefulFirst && at === 'ask' && page === 0 && <p role="note" className="mt-3 rounded-[18px] border border-destructive/25 bg-destructive/[0.06] px-4 py-3 text-[15.5px] leading-relaxed text-foreground">{read(ex.careful)} <Link to="/get-help" className="font-semibold text-destructive underline underline-offset-4">{say('Get help now')}</Link></p>}
        {lists && <p className="mt-2 text-[16px] text-muted-foreground">{say('Small enough for a bad day.')}</p>}
        {reminder && <p className="mt-3 break-words rounded-[18px] bg-card px-4 py-3.5 text-[15.5px] leading-relaxed text-foreground"><span className="block text-[14px] text-muted-foreground">{reminder.label}</span>{reminder.text}</p>}
        {lists ? asked.map((s) => field(s, false)) : <>{field(first, true)}{rest.map((s) => field(s, false))}</>}
        <StepActions>
          <button type="button" disabled={saving || !pageAnswered(ex, asked, answers, state)} onClick={next} className={mainButton}>
            {finishes ? say('See what you found') : say('Next')}
          </button>
        </StepActions>
      </StepScreen>
    );
  }

  if (screen.at === 'plan') {
    const go = ex.go!;
    const ask = saved?.ask && !unsaved ? saved.ask : followUpAt(ex, state, new Date());
    const whenPage = ex.ask.findIndex((p) => p.some((s) => s.kind === 'when' || s.kind === 'days' || s.kind === 'wait'));
    const days = ex.go!.askInDays;
    const isSaved = !!saved && !unsaved;
    return (
      <StepScreen onBack={isSaved ? frame.leave : () => setScreen({ at: 'ask', page: ex.ask.length - 1 })} title={read(go.title)}>
        <Lines rows={lines(go.rows)} />
        {ask && <NextCard label={isSaved ? say('Saved. We will ask you how it went') : say('We will ask you how it went')}>{format(ask, days ? 'EEEE d MMMM' : 'EEEE, p')}</NextCard>}
        <StepActions>
          {isSaved ? (
            <>
              <button type="button" onClick={frame.next?.go ?? frame.leave} className={mainButton}>{frame.next?.label ?? say('Done')}</button>
              <button type="button" onClick={() => setScreen({ at: 'after', page: 0 })} className={quietButton}>{say('I have done it already')}</button>
              <button type="button" onClick={() => void removePlan()} className="min-h-11 text-[15px] text-muted-foreground underline-offset-4 hover:underline">{say('Remove this plan')}</button>
            </>
          ) : (
            <>
              <button type="button" disabled={saving} onClick={() => void save(false)} className={mainButton}>{say('Save my plan')}</button>
              {whenPage >= 0 && <button type="button" onClick={() => setScreen({ at: 'ask', page: whenPage })} className={quietButton}>{say('Change the time')}</button>}
            </>
          )}
        </StepActions>
      </StepScreen>
    );
  }

  const eachStep = ex.after?.flat().find((s) => s.kind === 'each');
  const groups = eachStep ? liftedGroups(chosenThings(ex, eachStep, state, read), state.each) : null;
  const best = groups && (groups[0][0] ?? groups[1][0]);
  const groupNames = [say('Helped most'), say('Helped a little'), say("Didn't help this time"), say("Didn't get to it")];
  return (
    <StepScreen onBack={frame.leave} title={read(ex.found.title)}>
      <Lines rows={[...(groups ?? []).flatMap((things, i) => (things.length ? [{ label: groupNames[i], text: things.join('\n') }] : [])), ...lines(ex.found.rows)]} />
      <NextCard label={groups ? say('Next week') : say('Try next')}>
        {!groups ? read(nextText(ex, state))
          : best ? say('Keep “{{thing}}”, and add one new small thing.', { thing: best })
            : say('Choose smaller things, or something with someone else. If nothing lifts for two weeks, talk to a doctor or therapist.')}
      </NextCard>
      <StepActions>
        {frame.next && <button type="button" onClick={frame.next.go} className={mainButton}>{frame.next.label}</button>}
        {ex.go && <button type="button" onClick={startAgain} className={frame.next ? quietButton : mainButton}>{groups ? say('Plan next week') : say('Plan the next one')}</button>}
        {!frame.next && <button type="button" onClick={frame.leave} className={ex.go ? quietButton : mainButton}>{say('Done')}</button>}
      </StepActions>
    </StepScreen>
  );
}
