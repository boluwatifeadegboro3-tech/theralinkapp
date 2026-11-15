import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AlertTriangle, ClipboardList, FileText, HeartPulse, ListChecks, NotebookPen, Sparkles, Wrench } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

interface Props {
  clientUserId: string;
  clientName: string;
}

interface Intake {
  presenting_concerns: string | null;
  relevant_history: string | null;
  current_medications: string | null;
  safety_considerations: string | null;
  goals_for_therapy: string | null;
  updated_at: string | null;
}
interface CheckIn {
  id: string; mood_int: number | null; stress_int: number | null; sleep_quality_int: number | null;
  energy_level_int: number | null; feeling_tags: string[] | null; reflection_text: string | null; created_at: string;
}
interface Assessment { id: string; assessment_type: string; total_score: number; severity: string; created_at: string }
interface ToolUse { tool_type: string; usage_count: number; last_used: string }
interface Flag { id: string; reason: string; resolved: boolean; created_at: string }
interface Assignment { id: string; title: string; status: string; completed_at: string | null; client_notes: string | null }

const pretty = (s: string) => s.replace(/[_-]+/g, ' ').trim();

function Section({ icon: Icon, title, children }: { icon: React.ElementType; title: string; children: React.ReactNode }) {
  return (
  <section className="rounded-2xl border border-border bg-card p-4">
    <h3 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
      <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" /> {title}
    </h3>
    {children}
  </section>
  );
}
const Field = ({ label, value }: { label: string; value: string | null | undefined }) =>
  value?.trim() ? (
    <div className="text-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-0.5 whitespace-pre-wrap text-foreground">{value}</p>
    </div>
  ) : null;
const Chips = ({ items }: { items: string[] }) => (
  <ul className="flex flex-wrap gap-1.5">
    {items.map((x) => <li key={x} className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-foreground capitalize">{x}</li>)}
  </ul>
);


/**
 * Everything a therapist wants within reach during a live session: intake
 * answers (including past therapy history), onboarding answers, the last
 * week of check-ins, questionnaires, what they've practised and how
 * between-session work went, plus a quick note. Read-only except the note.
 */
export function SessionClientBrief({ clientUserId, clientName }: Props) {
  const { user } = useAuth();
  const { t } = useTranslation('communication');
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [intake, setIntake] = useState<Intake | null>(null);
  const [onboarding, setOnboarding] = useState<{ goals: string[]; coping: string[]; experiences: string[] }>({ goals: [], coping: [], experiences: [] });
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [tools, setTools] = useState<ToolUse[]>([]);
  const [flags, setFlags] = useState<Flag[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [note, setNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      const args = { p_therapist_id: user.id, p_client_id: clientUserId };
      const [intakeRes, profRes, ciRes, asRes, toolRes, flagRes, asgRes] = await Promise.all([
        supabase.from('client_intake_forms')
          .select('presenting_concerns, relevant_history, current_medications, safety_considerations, goals_for_therapy, updated_at')
          .eq('client_user_id', clientUserId).eq('therapist_user_id', user.id)
          .order('updated_at', { ascending: false }).limit(1).maybeSingle(),
        supabase.rpc('get_client_profile_for_therapist', args),
        supabase.rpc('get_client_checkins_for_therapist', { ...args, p_limit: 7 }),
        supabase.rpc('get_client_assessments_for_therapist', args),
        supabase.rpc('get_client_tool_usage_for_therapist', args),
        supabase.rpc('get_client_risk_flags_for_therapist', args),
        supabase.from('therapist_assignments')
          .select('id, title, status, completed_at, client_notes')
          .eq('therapist_id', user.id).eq('client_id', clientUserId)
          .order('created_at', { ascending: false }).limit(6),
      ]);
      if (cancelled) return;
      setIntake((intakeRes.data as Intake | null) ?? null);
      const prof = (profRes.data as any[] | null)?.[0];
      if (prof) {
        setOnboarding({
          goals: [...(prof.support_goals ?? []), ...(prof.custom_focus_areas ?? [])].map(String).map(pretty).filter(Boolean),
          coping: (prof.coping_patterns ?? []).map(String).map(pretty).filter(Boolean),
          experiences: (Array.isArray(prof.life_experiences) ? prof.life_experiences : [])
            .map((v: any) => (typeof v === 'string' ? v : v?.label ?? v?.id ?? '')).map(String).map(pretty).filter(Boolean),
        });
      }
      setCheckIns((ciRes.data as CheckIn[]) ?? []);
      const seen = new Set<string>();
      setAssessments(((asRes.data as Assessment[]) ?? []).filter((a) => (seen.has(a.assessment_type) ? false : (seen.add(a.assessment_type), true))));
      setTools(((toolRes.data as ToolUse[]) ?? []).slice(0, 5));
      setFlags(((flagRes.data as Flag[]) ?? []).filter((f) => !f.resolved).slice(0, 3));
      setAssignments((asgRes.data as Assignment[]) ?? []);
      setLoading(false);
    })().catch(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [user, clientUserId]);

  const saveNote = async () => {
    if (!user || !note.trim()) return;
    setSavingNote(true);
    const { error } = await supabase.from('therapist_quick_notes').insert({
      therapist_id: user.id,
      client_id: clientUserId,
      note_type: 'session',
      session_date: new Date().toISOString().slice(0, 10),
      note_content: note.trim(),
    });
    setSavingNote(false);
    if (error) {
      toast({ title: t('sessionRoom.noteFailed', 'Could not save the note'), variant: 'destructive' });
      return;
    }
    setNote('');
    toast({ title: t('sessionRoom.noteSaved', 'Note saved to {{name}}’s record', { name: clientName }) });
  };

  if (loading) {
    return <div className="space-y-3" aria-busy="true">{[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>;
  }

  const empty = (text: string) => <p className="text-sm text-muted-foreground">{text}</p>;

  return (
    <div className="space-y-3">
      {flags.length > 0 && (
        <section className="rounded-2xl border border-destructive/30 bg-destructive/5 p-4" role="status">
          <h3 className="mb-1.5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-destructive">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" /> {t('sessionRoom.openFlags', 'Open safety flags')}
          </h3>
          <ul className="space-y-1 text-sm text-foreground">
            {flags.map((f) => <li key={f.id}>{f.reason} <span className="text-xs text-muted-foreground">· {formatDistanceToNow(new Date(f.created_at), { addSuffix: true })}</span></li>)}
          </ul>
        </section>
      )}

      <Section icon={FileText} title={t('sessionRoom.intake', 'Intake and history')}>
        {intake ? (
          <div className="space-y-2.5">
            <Field label={t('sessionRoom.concerns', 'What brings them')} value={intake.presenting_concerns} />
            <Field label={t('sessionRoom.history', 'Past therapy and history')} value={intake.relevant_history} />
            <Field label={t('sessionRoom.goals', 'Goals for therapy')} value={intake.goals_for_therapy} />
            <Field label={t('sessionRoom.medication', 'Medication')} value={intake.current_medications} />
            <Field label={t('sessionRoom.safety', 'Safety notes')} value={intake.safety_considerations} />
            {intake.updated_at && <p className="text-[11px] text-muted-foreground">{t('sessionRoom.updated', 'Last updated {{when}}', { when: format(new Date(intake.updated_at), 'd MMM yyyy') })}</p>}
          </div>
        ) : empty(t('sessionRoom.noIntake', 'No intake form yet.'))}
      </Section>

      <Section icon={Sparkles} title={t('sessionRoom.onboarding', 'Onboarding answers')}>
        {onboarding.goals.length + onboarding.coping.length + onboarding.experiences.length === 0 ? empty(t('sessionRoom.noOnboarding', 'Nothing shared from onboarding.')) : (
          <div className="space-y-2.5">
            {onboarding.experiences.length > 0 && <div><p className="mb-1 text-xs font-medium text-muted-foreground">{t('sessionRoom.experiences', 'Going through')}</p><Chips items={onboarding.experiences} /></div>}
            {onboarding.goals.length > 0 && <div><p className="mb-1 text-xs font-medium text-muted-foreground">{t('sessionRoom.wants', 'Wants help with')}</p><Chips items={onboarding.goals} /></div>}
            {onboarding.coping.length > 0 && <div><p className="mb-1 text-xs font-medium text-muted-foreground">{t('sessionRoom.coping', 'Usually copes by')}</p><Chips items={onboarding.coping} /></div>}
          </div>
        )}
      </Section>

      <Section icon={HeartPulse} title={t('sessionRoom.checkIns', 'Last check-ins')}>
        {checkIns.length === 0 ? empty(t('sessionRoom.noCheckIns', 'No check-ins shared yet.')) : (
          <ul className="space-y-2">
            {checkIns.map((c) => (
              <li key={c.id} className="text-sm">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                  <span className="text-xs text-muted-foreground w-14">{format(new Date(c.created_at), 'EEE d')}</span>
                  {c.mood_int != null && <span className={c.mood_int <= 3 ? 'font-medium text-destructive' : 'text-foreground'}>{t('sessionRoom.mood', 'Mood')} {c.mood_int}</span>}
                  {c.stress_int != null && <span className="text-muted-foreground">{t('sessionRoom.stress', 'Stress')} {c.stress_int}</span>}
                  {c.sleep_quality_int != null && <span className="text-muted-foreground">{t('sessionRoom.sleep', 'Sleep')} {c.sleep_quality_int}/5</span>}
                  {c.energy_level_int != null && <span className="text-muted-foreground">{t('sessionRoom.energy', 'Energy')} {c.energy_level_int}/5</span>}
                </div>
                {(c.feeling_tags?.length ?? 0) > 0 && <p className="ml-[4.25rem] text-xs text-muted-foreground capitalize">{c.feeling_tags!.map(pretty).join(', ')}</p>}
                {c.reflection_text && <p className="ml-[4.25rem] mt-0.5 text-xs italic text-foreground/80 line-clamp-2">“{c.reflection_text}”</p>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={ClipboardList} title={t('sessionRoom.questionnaires', 'Questionnaires')}>
        {assessments.length === 0 ? empty(t('sessionRoom.noQuestionnaires', 'None completed yet.')) : (
          <ul className="space-y-1 text-sm">
            {assessments.map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-2">
                <span className="font-medium uppercase">{a.assessment_type.replace(/_/g, '-')}</span>
                <span className="text-muted-foreground">{a.total_score} · {pretty(a.severity)} · {format(new Date(a.created_at), 'd MMM')}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={ListChecks} title={t('sessionRoom.between', 'Between-session work')}>
        {assignments.length === 0 ? empty(t('sessionRoom.noBetween', 'Nothing assigned yet.')) : (
          <ul className="space-y-1.5 text-sm">
            {assignments.map((a) => (
              <li key={a.id}>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-foreground">{a.title}</span>
                  <span className={`text-xs ${a.status === 'completed' ? 'text-primary' : 'text-muted-foreground'}`}>{t(`sessionRoom.status.${a.status}`, pretty(a.status))}</span>
                </div>
                {a.client_notes && <p className="text-xs italic text-foreground/80">“{a.client_notes}”</p>}
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={Wrench} title={t('sessionRoom.tools', 'What they’ve practised')}>
        {tools.length === 0 ? empty(t('sessionRoom.noTools', 'No shared practice yet.')) : (
          <ul className="space-y-1 text-sm">
            {tools.map((x) => (
              <li key={x.tool_type} className="flex items-center justify-between gap-2">
                <span className="capitalize text-foreground">{pretty(x.tool_type)}</span>
                <span className="text-xs text-muted-foreground">×{x.usage_count} · {formatDistanceToNow(new Date(x.last_used), { addSuffix: true })}</span>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <Section icon={NotebookPen} title={t('sessionRoom.quickNote', 'Quick note')}>
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value.slice(0, 2000))}
          rows={3}
          placeholder={t('sessionRoom.notePlaceholder', 'Jot something down while you talk…')}
          aria-label={t('sessionRoom.quickNote', 'Quick note')}
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" className="rounded-full" onClick={saveNote} disabled={!note.trim() || savingNote}>
            {savingNote ? t('sessionRoom.saving', 'Saving…') : t('sessionRoom.saveNote', 'Save note')}
          </Button>
        </div>
      </Section>
    </div>
  );
}
