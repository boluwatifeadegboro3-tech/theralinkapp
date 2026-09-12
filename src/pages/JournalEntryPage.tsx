import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Trash2 } from 'lucide-react';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useSmartBack } from '@/hooks/useSmartBack';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { cleanAiText } from '@/lib/text/cleanAiText';
import { visibleTags, needSlugLabel, functioningAreaLabel, functioningScoreLabel, copingActionLabel } from '@/lib/checkin/tagLabels';
import { describeFocusAreas } from '@/lib/lifeExperiences';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

const CREAM = 'hsl(var(--cream))';
const BORDER = '#e8e3d8';
const INK = 'hsl(var(--ink))';
const MUTED = 'hsl(var(--ink-muted))';

interface Row {
  id: string;
  title?: string | null;
  created_at: string;
  mood_int?: number | null;
  stress_int?: number | null;
  sleep_quality_int?: number | null;
  energy_level_int?: number | null;
  reflection_text?: string | null;
  free_text?: string | null;
  feeling_tags?: string[] | null;
  mode?: string | null;
  body_zones?: string[] | null;
  needs_help_now?: string[] | null;
}

interface Dimension {
  category: string;
  data: Record<string, any>;
}

const BODY_ZONE_LABELS: Record<string, string> = {
  head: 'Head',
  throat_chest: 'Throat / chest',
  stomach: 'Stomach',
  shoulders: 'Shoulders / upper back',
  hands: 'Hands',
  legs: 'Legs / feet',
};

/** Full-page, notepad-style reading view for a single journal entry. */
export default function JournalEntryPage() {
  usePageMeta(PAGE_META.journal);
  const { id } = useParams<{ id: string }>();
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { goBack } = useSmartBack('/journal');
  const { toast } = useToast();
  const [entry, setEntry] = useState<Row | null>(null);
  const [dimensions, setDimensions] = useState<Dimension[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate('/auth');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || !id) return;
    (async () => {
      setLoading(true);
      const [{ data }, { data: dims }] = await Promise.all([
        supabase
          .from('check_ins')
          .select('*')
          .eq('id', id)
          .eq('user_id', user.id)
          .maybeSingle(),
        supabase
          .from('check_in_dimensions')
          .select('category, data')
          .eq('check_in_id', id)
          .eq('user_id', user.id),
      ]);
      setEntry((data as Row) ?? null);
      setDimensions((dims as Dimension[]) ?? []);
      setLoading(false);
    })();
  }, [user, id]);

  const dimensionFor = (category: string) => dimensions.find((d) => d.category === category)?.data;
  const lifeContext = dimensionFor('life_context');
  const functioning = dimensionFor('functioning');
  const coping = dimensionFor('coping_behaviour');
  const adaptiveAnswers = dimensions.filter((d) => d.category !== 'life_context' && d.category !== 'functioning' && d.category !== 'coping_behaviour' && d.category !== 'core_wellbeing' && d.category !== 'emotional_state' && d.category !== 'physical');

  const bodyZoneLabels = (entry?.body_zones || []).map((z) => BODY_ZONE_LABELS[z] || z.replace(/_/g, ' '));
  const needsHelpLabels = (entry?.needs_help_now || []).map(needSlugLabel);
  const functioningEntries = functioning
    ? Object.entries(functioning).filter(([k, v]) => k !== 'note' && typeof v === 'number')
    : [];
  const lifeContextSummary = lifeContext?.tags?.length || lifeContext?.note
    ? describeFocusAreas(lifeContext.tags || [], lifeContext.note ? [lifeContext.note] : [])
    : '';

  const remove = async () => {
    if (!entry) return;
    const { error } = await supabase.from('check_ins').delete().eq('id', entry.id);
    if (error) {
      toast({ title: 'Could not delete', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Entry deleted' });
    navigate('/journal', { replace: true });
  };

  const body = cleanAiText(entry?.reflection_text || entry?.free_text || '');
  const tags = visibleTags(entry?.feeling_tags);
  const date = entry
    ? new Date(entry.created_at).toLocaleDateString(undefined, {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      })
    : '';
  const time = entry
    ? new Date(entry.created_at).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).toLowerCase()
    : '';

  const footnotes = [
    typeof entry?.mood_int === 'number' ? `Mood ${entry.mood_int}/10` : null,
    typeof entry?.stress_int === 'number' ? `Stress ${entry.stress_int}/10` : null,
    typeof entry?.sleep_quality_int === 'number' ? `Sleep ${entry.sleep_quality_int}/5` : null,
    typeof entry?.energy_level_int === 'number' ? `Energy ${entry.energy_level_int}/5` : null,
  ].filter(Boolean) as string[];

  // What kind of entry this is, so a check-in never reads as a journal entry.
  const kindLabel = (() => {
    if (!entry) return 'Entry';
    if (entry.mode === 'evening_ritual' || entry.feeling_tags?.includes('evening_ritual')) return 'Closing the day';
    if (entry.mode === 'reflection' || entry.mode === 'tool_reflection') return 'Reflection';
    if ((entry as any).entry_type === 'journal') return 'Journal entry';
    return 'Check in';
  })();

  const heading = entry?.title?.trim() || kindLabel;

  return (
    <div
      style={{
        background: CREAM,
        minHeight: '100vh',
        paddingBottom: 120,
        fontFamily: "'DM Sans', sans-serif",
        color: INK,
      }}
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500&family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500&display=swap');`}</style>

      <header
        style={{
          padding: '16px 20px 14px',
          borderBottom: `1px solid ${BORDER}`,
          background: CREAM,
          position: 'sticky',
          top: 0,
          zIndex: 20,
        }}
      >
        <div className="max-w-2xl mx-auto" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={() => goBack()}
            aria-label="Back"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8, color: '#6b6558', background: 'transparent', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 14 }}
          >
            <ArrowLeft size={18} /> Journal
          </button>
          {entry && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  aria-label="Delete entry"
                  style={{ color: '#b08a7a', background: 'transparent', border: 'none', cursor: 'pointer', padding: 4 }}
                >
                  <Trash2 size={17} />
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete this entry?</AlertDialogTitle>
                  <AlertDialogDescription>
                    This can't be undone — the entry will be permanently deleted.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={remove}>Delete</AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
        </div>
      </header>

      <main className="max-w-2xl mx-auto" style={{ padding: '28px 22px 0' }}>
        {loading ? (
          <p style={{ color: MUTED, fontSize: 13 }}>Opening…</p>
        ) : !entry ? (
          <p style={{ color: MUTED, fontSize: 13 }}>This entry is no longer here.</p>
        ) : (
          <>
            <p style={{ fontSize: 11, color: MUTED, letterSpacing: '0.08em', textTransform: 'uppercase', margin: 0 }}>
              {kindLabel} · {date} · {time}
            </p>
            <h1
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                fontWeight: 600,
                fontSize: 30,
                lineHeight: 1.2,
                margin: '10px 0 20px',
              }}
            >
              {heading}
            </h1>

            {body ? (
              <p
                style={{
                  whiteSpace: 'pre-wrap',
                  fontSize: 16.5,
                  lineHeight: 1.85,
                  color: '#2c2a24',
                  maxWidth: '38em',
                  margin: 0,
                }}
              >
                {body}
              </p>
            ) : (
              <p style={{ color: MUTED, fontSize: 14, fontStyle: 'italic' }}>Nothing was written on this entry.</p>
            )}

            {(tags.length > 0 || footnotes.length > 0) && (
              <div style={{ marginTop: 36, paddingTop: 16, borderTop: `1px solid ${BORDER}` }}>
                {footnotes.length > 0 && (
                  <p style={{ fontSize: 12, color: MUTED, margin: 0 }}>{footnotes.join(' · ')}</p>
                )}
                {tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                    {tags.map((t) => (
                      <span key={t} style={{ fontSize: 11.5, color: '#5a564e', background: '#ece6d6', borderRadius: 999, padding: '4px 10px' }}>
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {(bodyZoneLabels.length > 0 || lifeContextSummary || functioningEntries.length > 0 || coping || needsHelpLabels.length > 0 || adaptiveAnswers.length > 0) && (
              <div style={{ marginTop: 28, paddingTop: 16, borderTop: `1px solid ${BORDER}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
                {bodyZoneLabels.length > 0 && (
                  <DetailRow label="Noticed in the body" value={bodyZoneLabels.join(', ')} />
                )}
                {lifeContextSummary && (
                  <DetailRow label="What's going on" value={lifeContextSummary} />
                )}
                {functioningEntries.length > 0 && (
                  <DetailRow
                    label="How it's affecting things"
                    value={functioningEntries.map(([area, score]) => `${functioningAreaLabel(area)} — ${functioningScoreLabel(score as number)}`).join('; ')}
                  />
                )}
                {coping?.actions?.length > 0 && (
                  <DetailRow label="How you were coping" value={coping.actions.map(copingActionLabel).join(', ')} />
                )}
                {needsHelpLabels.length > 0 && (
                  <DetailRow label="What would help" value={needsHelpLabels.join(', ')} />
                )}
                {adaptiveAnswers.map((d, i) => (
                  d.data?.answer ? <DetailRow key={i} label="You also told us" value={String(d.data.answer)} /> : null
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <MobileBottomNav />
    </div>
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p style={{ fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: MUTED, margin: '0 0 3px' }}>
        {label}
      </p>
      <p style={{ fontSize: 13.5, color: INK, margin: 0, lineHeight: 1.5 }}>{value}</p>
    </div>
  );
}
