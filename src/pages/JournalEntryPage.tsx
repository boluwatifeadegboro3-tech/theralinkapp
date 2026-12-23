import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ArrowLeft, Check, Moon, Trash2, MessageCircle, HeartPulse, ListChecks, CheckCircle2 } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useSmartBack } from '@/hooks/useSmartBack';
import { markRouteGone } from '@/lib/navStack';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { cleanAiText } from '@/lib/text/cleanAiText';
import { visibleTags, splitVisibleTags } from '@/lib/checkin/tagLabels';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { historyEntryKind, historyKindLabel, type HistoryEntryKind } from '@/lib/historyEntry';
import type { NextStepsPlan } from '@/lib/checkin/nextSteps';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { dateLanguage } from '@/lib/dateFormat';

interface Turn { question: string; answer: string }
interface PromptAnswer { question: string; answer: string }
interface Concern { id: string; label: string; evidence?: string }
interface Entry {
  id: string;
  entry_type?: string | null;
  title?: string | null;
  created_at: string;
  mood_int?: number | null;
  stress_int?: number | null;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  reflection_text?: string | null;
  reflection?: string | null;
  free_text?: string | null;
  feeling_tags?: string[] | null;
  mode?: string | null;
  opening_question?: string | null;
  opening_answer?: string | null;
  one_sentence?: string | null;
  helped_response?: string | null;
  moment_type?: string | null;
  trigger_text?: string | null;
  additional_notes?: { turns?: Turn[]; prompts?: PromptAnswer[]; concerns?: Concern[]; source?: string } | null;
  next_steps?: NextStepsPlan | null;
}

const MUTED = 'hsl(var(--muted-foreground))';
const FOREST = 'hsl(var(--forest))';

export default function JournalEntryPage() {
  usePageMeta(PAGE_META.journal);
  const { t } = useTranslation('dashboard');
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/journal');
  const { toast } = useToast();
  const [entry, setEntry] = useState<Entry | null>(null);
  const [loading, setLoading] = useState(true);
  const { failed: loadFailed, setFailed: setLoadFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || !id) return;
    let cancelled = false;
    void supabase.from('check_ins').select('*').eq('id', id).eq('user_id', user.id).maybeSingle().then(({ data, error }) => {
      if (!cancelled) {
        setLoadFailed(!!error);
        setEntry((data as unknown as Entry) ?? null);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [user, id, attempt, setLoadFailed]);

  const kind = entry ? historyEntryKind(entry) : 'journal';
  const date = entry ? new Date(entry.created_at).toLocaleDateString(dateLanguage(), { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
  const time = entry ? new Date(entry.created_at).toLocaleTimeString(dateLanguage(), { hour: 'numeric', minute: '2-digit' }).toLowerCase() : '';
  const body = cleanAiText(entry?.reflection_text || entry?.free_text || '');
  const tags = visibleTags(t, entry?.feeling_tags);
  const tagGroups = useMemo(() => splitVisibleTags(t, entry?.feeling_tags), [entry, t]);
  const turns = useMemo(() => {
    if (entry?.additional_notes?.turns?.length) return entry.additional_notes.turns.filter((turn) => turn.question && turn.answer);
    if (entry?.opening_question && entry?.opening_answer) return [{ question: entry.opening_question, answer: entry.opening_answer }];
    return [];
  }, [entry]);

  const remove = async () => {
    if (!entry) return;
    const { error } = await supabase.from('check_ins').delete().eq('id', entry.id).eq('user_id', user?.id ?? '');
    if (error) {
      toast({ title: t('journalEntryPage.couldNotDelete'), description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: t('journalEntryPage.entryDeleted') });
    // Register this screen as gone so back skips over it.
    markRouteGone(window.location.pathname);
    navigate('/journal', { replace: true });
  };

  return (
    <div className="min-h-screen bg-background pb-28 text-foreground">
      <DesktopShell>
      <header className="sticky top-0 z-20 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-sm">
        <div className="mx-auto flex max-w-2xl items-center justify-between">
          <button type="button" onClick={() => goBack()} aria-label={t('journalEntryPage.backToHistory')} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowLeft className="h-4 w-4" /> {t('journalEntryPage.backToHistory')}
          </button>
          {entry && (
            <AlertDialog>
              <AlertDialogTrigger asChild><Button type="button" variant="ghost" size="icon" aria-label={t('journalEntryPage.deleteEntryAriaLabel')} className="h-9 w-9 text-muted-foreground"><Trash2 className="h-4 w-4" /></Button></AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader><AlertDialogTitle>{t('journalEntryPage.deleteThisEntry')}</AlertDialogTitle><AlertDialogDescription>{t('journalEntryPage.cannotBeUndone')}</AlertDialogDescription></AlertDialogHeader>
                <AlertDialogFooter><AlertDialogCancel>{t('journalEntryPage.cancel')}</AlertDialogCancel><AlertDialogAction onClick={remove}>{t('journalEntryPage.delete')}</AlertDialogAction></AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-5 py-8">
        {loading ? <p className="text-sm text-muted-foreground">{t('journalEntryPage.opening')}</p> : loadFailed ? <LoadFailed onRetry={() => { setLoading(true); retry(); }} /> : !entry ? <p className="text-sm text-muted-foreground">{t('journalEntryPage.entryGone')}</p> : (
          <>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: FOREST }}>{historyKindLabel(t, kind)}</p>
              <p className="mt-1 text-sm text-muted-foreground">{date} <span aria-hidden="true">·</span> {time}</p>
            </div>
            {kind === 'journal' && <JournalReader entry={entry} body={body} tags={tags} t={t} />}
            {kind === 'check_in' && <CheckInReader entry={entry} turns={turns} feelings={tagGroups.feelings} bodyZones={tagGroups.bodyZones} t={t} />}
            {kind === 'evening_ritual' && <RitualReader entry={entry} t={t} />}
            {kind === 'reflection' && <ReflectionReader entry={entry} body={body} t={t} />}
            {kind === 'moment' && <MomentReader entry={entry} />}
          </>
        )}
      </main>
      </DesktopShell>
      <MobileBottomNav />
    </div>
  );
}

/** A saved Moment shows the person's actual words and outcome, never an inferred improvement. */
export function MomentReader({ entry }: { entry: Entry }) {
  const { t } = useTranslation('moments');
  const label = entry.moment_type ? t(`labels.${entry.moment_type}`, { defaultValue: entry.moment_type.replace(/[_-]/g, ' ') }) : t('chrome.label');
  const words = entry.free_text?.trim() || entry.reflection_text?.trim();
  return <article className="mt-4 space-y-6">
    <h1 className="font-display text-3xl text-foreground">{label}</h1>
    {entry.trigger_text?.trim() && <section className="border-b border-border pb-5"><h2 className="text-sm font-medium text-muted-foreground">{t('reflection.triggerLabel')}</h2><p className="mt-2 whitespace-pre-wrap text-base leading-7">{entry.trigger_text.trim()}</p></section>}
    {words && <p className="whitespace-pre-wrap text-base leading-7 text-foreground">{words}</p>}
    {entry.helped_response && <section className="border-t border-border pt-5"><h2 className="text-sm font-medium text-muted-foreground">{t('reflection.howAreYouNow')}</h2><p className="mt-2 text-base text-foreground">{t(`reflection.${entry.helped_response}`, { defaultValue: entry.helped_response })}</p></section>}
  </article>;
}

function JournalReader({ entry, body, tags, t }: { entry: Entry; body: string; tags: string[]; t: TFunction }) {
  return <article className="mt-4">
    <h1 className="font-display text-3xl">{entry.title?.trim() || t('journalEntryPage.journalEntryDefaultTitle')}</h1>
    <p className="mt-8 whitespace-pre-wrap text-[17px] leading-8">{body || t('journalEntryPage.nothingWritten')}</p>
    {tags.length > 0 && <div className="mt-8 flex flex-wrap gap-2 border-t border-border pt-5">{tags.map((tag) => <span key={tag} className="rounded-full bg-muted px-3 py-1 text-xs text-muted-foreground">{tag}</span>)}</div>}
  </article>;
}

/** What the person actually did after this check-in, and how it felt. */
function useCheckInCompletions(checkInId: string) {
  const [rows, setRows] = useState<{ id: string; action_title: string; source_id: string | null; found_helpful: boolean | null; response_text: string | null }[]>([]);
  useEffect(() => {
    let cancelled = false;
    void supabase
      .from('action_completions')
      .select('id, action_title, source_id, found_helpful, response_text')
      .eq('checkin_id', checkInId)
      .order('completed_at', { ascending: true })
      .then(({ data }) => { if (!cancelled) setRows(data ?? []); });
    return () => { cancelled = true; };
  }, [checkInId]);
  return rows;
}

/** A real, entry-specific heading instead of literally restating the
 * "CHECK-IN" eyebrow label above it. */
function checkInHeading(entry: Entry, t: TFunction): string {
  const hour = new Date(entry.created_at).getHours();
  if (hour < 5) return t('journalEntryPage.nightCheckIn');
  if (hour < 12) return t('journalEntryPage.morningCheckIn');
  if (hour < 17) return t('journalEntryPage.afternoonCheckIn');
  if (hour < 21) return t('journalEntryPage.eveningCheckIn');
  return t('journalEntryPage.nightCheckIn');
}

/** Words that make a 1-10 number readable without inventing a score. */
function scaleWord(value: number, kind: 'mood' | 'stress', t: TFunction): string {
  if (kind === 'mood') {
    return value <= 3 ? t('journalEntryPage.moodLow') : value <= 6 ? t('journalEntryPage.moodMixed') : t('journalEntryPage.moodSteady');
  }
  return value <= 3 ? t('journalEntryPage.stressLow') : value <= 6 ? t('journalEntryPage.stressNoticeable') : t('journalEntryPage.stressHigh');
}

/** Mood + stress as one readable line instead of two disconnected rows. */
function moodStressSentence(mood: number | null | undefined, stress: number | null | undefined, t: TFunction): string {
  const parts: string[] = [];
  if (mood != null) parts.push(t('journalEntryPage.moodSummary', { word: scaleWord(mood, 'mood', t), score: mood }));
  if (stress != null) parts.push(t('journalEntryPage.stressSummary', { word: scaleWord(stress, 'stress', t), score: stress }));
  return parts.join(t('journalEntryPage.summarySeparator'));
}

/** The same question asked twice in one check-in reads once, with both answers. */
function mergeTurns(turns: Turn[]): { question: string; answers: string[] }[] {
  const out: { question: string; answers: string[] }[] = [];
  for (const turn of turns) {
    const last = out.find((item) => item.question.trim() === turn.question.trim());
    if (last) last.answers.push(turn.answer);
    else out.push({ question: turn.question, answers: [turn.answer] });
  }
  return out;
}

/**
 * A distinct, visually separated panel per section — replaces the old plain
 * "uppercase label over a thin top border" layout, which read as one long
 * scroll of continuous text (a "note pad") rather than a designed screen.
 */
function SectionCard({ icon: Icon, label, children }: { icon: LucideIcon; label: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl p-5" style={{ background: '#f7f4ee', border: '1px solid hsl(var(--sage) / 0.16)' }}>
      <div className="mb-3 flex items-center gap-2.5">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg" style={{ background: 'hsl(var(--sage) / 0.12)' }}>
          <Icon className="h-3.5 w-3.5" style={{ color: FOREST }} />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: FOREST }}>{label}</p>
      </div>
      {children}
    </section>
  );
}

function CheckInReader({ entry, turns, feelings, bodyZones, t }: { entry: Entry; turns: Turn[]; feelings: string[]; bodyZones: string[]; t: TFunction }) {
  const steps = entry.next_steps?.steps ?? [];
  const completions = useCheckInCompletions(entry.id);
  const stepById = new Map(steps.map((step) => [step.id, step]));
  const merged = mergeTurns(turns);
  const helpedLabel = entry.helped_response === 'yes'
    ? t('journalEntryPage.helpfulOutcome')
    : entry.helped_response === 'no'
      ? t('journalEntryPage.notDifferentOutcome')
      : t('journalEntryPage.aLittleHelpfulOutcome');
  return <article className="mt-4 space-y-5">
    <div className="flex items-center gap-3"><MessageCircle className="h-5 w-5" style={{ color: FOREST }} /><h1 className="font-display text-3xl">{checkInHeading(entry, t)}</h1></div>

    <SectionCard icon={MessageCircle} label={t('journalEntryPage.conversationAriaLabel')}>
      {merged.length > 0 ? <div className="divide-y" style={{ borderColor: 'hsl(var(--sage) / 0.14)' }}>{merged.map((item, index) => <div key={`${index}-${item.question}`} className={index === 0 ? 'pb-4' : 'py-4'}>
        <p className="text-[16px] font-semibold leading-6 tracking-[-0.01em]" style={{ color: FOREST }}>{item.question}</p>
        {item.answers.map((answer, ai) => <p key={ai} className="mt-2 whitespace-pre-wrap text-[15px] leading-7 text-foreground/85">{answer}</p>)}
      </div>)}</div> : <p className="whitespace-pre-wrap text-[15px] leading-7 text-foreground/85">{entry.free_text || entry.reflection_text || t('journalEntryPage.noConversationSaved')}</p>}
    </SectionCard>

    {entry.reflection && <SectionCard icon={TheralinkMark} label={t('journalEntryPage.whatIHeard')}>
      <p className="font-display text-xl italic leading-8">{cleanAiText(entry.reflection)}</p>
    </SectionCard>}

    {(feelings.length > 0 || bodyZones.length > 0 || entry.mood_int != null || entry.stress_int != null) && <SectionCard icon={HeartPulse} label={t('journalEntryPage.howItFelt')}>
      {(entry.mood_int != null || entry.stress_int != null) && <p className="text-[15px] leading-7">{moodStressSentence(entry.mood_int, entry.stress_int, t)}</p>}
      {feelings.length > 0 && <div className="mt-3">
        <p className="text-xs font-medium text-muted-foreground">{t('journalEntryPage.alsoCameUp')}</p>
        <div className="mt-2 flex flex-wrap gap-2">{feelings.map((tag) => <span key={tag} className="rounded-full bg-card px-3 py-1 text-xs font-medium" style={{ border: '1px solid hsl(var(--sage) / 0.18)' }}>{tag}</span>)}</div>
      </div>}
      {bodyZones.length > 0 && <div className="mt-3">
        <p className="text-xs font-medium text-muted-foreground">{t('journalEntryPage.noticedInBody')}</p>
        <div className="mt-2 flex flex-wrap gap-2">{bodyZones.map((tag) => <span key={tag} className="rounded-full bg-card px-3 py-1 text-xs font-medium" style={{ border: '1px solid hsl(var(--sage) / 0.18)' }}>{tag}</span>)}</div>
      </div>}
    </SectionCard>}

    {steps.length > 0 && <SectionCard icon={ListChecks} label={t('journalEntryPage.whatWasSuggested')}>
      <div className="divide-y" style={{ borderColor: 'hsl(var(--sage) / 0.14)' }}>{steps.map((step, index) => <div key={step.id} className={index === 0 ? 'pb-3' : 'py-3'}><p className="font-medium">{step.title}</p><p className="mt-1 text-sm text-muted-foreground">{step.detail}</p></div>)}</div>
      {entry.helped_response && <p className="mt-3 text-sm" style={{ color: MUTED }}>{t('journalEntryPage.markedHelpful', { outcome: helpedLabel })}</p>}
    </SectionCard>}

    {completions.length > 0 && <SectionCard icon={CheckCircle2} label={t('journalEntryPage.whatYouDid')}>
      <div className="divide-y" style={{ borderColor: 'hsl(var(--sage) / 0.14)' }}>{completions.map((item, index) => {
        const currentTitle = (item.source_id && stepById.get(item.source_id)?.title) || item.action_title;
        return <div key={item.id} className={index === 0 ? 'pb-3' : 'py-3'}><p className="font-medium">{currentTitle}</p><p className="mt-1 text-sm text-muted-foreground">{item.found_helpful === true ? t('journalEntryPage.saidThisHelped') : item.found_helpful === false ? t('journalEntryPage.saidNotMuchChange') : t('journalEntryPage.completed')}{item.response_text ? ` “${item.response_text}”` : ''}</p></div>;
      })}</div>
    </SectionCard>}
  </article>;
}


function RitualReader({ entry, t }: { entry: Entry; t: TFunction }) {
  const prompts = entry.additional_notes?.prompts?.filter((item) => item.answer) ?? [];
  return <article className="mt-4 space-y-8"><div className="flex items-center gap-3"><Moon className="h-5 w-5 text-primary" /><h1 className="font-display text-3xl">{t('journalEntryPage.closingTheDay')}</h1></div>{prompts.length > 0 ? prompts.map((item) => <section key={item.question} className="border-b border-border pb-6"><p className="text-sm text-muted-foreground">{item.question}</p><p className="mt-2 whitespace-pre-wrap text-[17px] leading-7">{item.answer}</p></section>) : <p className="whitespace-pre-wrap text-[17px] leading-8">{entry.reflection_text || t('journalEntryPage.noAnswersSaved')}</p>}</article>;
}

function ReflectionReader({ entry, body, t }: { entry: Entry; body: string; t: TFunction }) {
  const source = entry.mode === 'tool_reflection' ? t('journalEntryPage.savedFromTool') : t('journalEntryPage.momentYouChose');
  return <article className="mt-4"><div className="flex items-center gap-3"><Check className="h-5 w-5 text-primary" /><div><h1 className="font-display text-3xl">{entry.title || t('journalEntryPage.reflectionDefaultTitle')}</h1><p className="mt-1 text-sm text-muted-foreground">{source}</p></div></div><blockquote className="mt-8 border-l-2 border-primary/30 pl-5 font-display text-2xl italic leading-9">{body || entry.reflection || t('journalEntryPage.nothingWrittenReflection')}</blockquote></article>;
}