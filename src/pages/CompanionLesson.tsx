import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { COMPANIONS, TRACK_META, COMPANION_TRACK_IDS } from '@/data/companions';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export default function CompanionLesson() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const [completing, setCompleting] = useState(false);
  const [completed, setCompleted] = useState(false);

  const companion = useMemo(() => COMPANIONS.find((c) => c.id === id), [id]);

  if (!companion) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <p className="text-sm text-muted-foreground mb-4">This companion isn't here anymore.</p>
        <Button variant="outline" onClick={() => navigate('/companions')}>Back to companions</Button>
      </div>
    );
  }

  const total = companion.sections.length;
  const isLast = step === total - 1;
  const section = companion.sections[step];
  const progressPct = Math.round(((step + 1) / total) * 100);

  const markComplete = async () => {
    if (!user) {
      navigate('/companions');
      return;
    }
    setCompleting(true);
    try {
      // Best-effort persistence to user_tool_entries (existing therapeutic-tools log).
      await (supabase as any).from('user_tool_entries').insert({
        user_id: user.id,
        tool_category: 'companion',
        tool_name: companion.id,
        entry_data: { title: companion.title, sections: total },
      });
    } catch {
      /* non-blocking */
    } finally {
      setCompleting(false);
      setCompleted(true);
      toast({ title: 'Marked complete', description: 'Saved to your activity.' });
      setTimeout(() => navigate('/companions'), 800);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-20 bg-background/85 backdrop-blur border-b border-border/40">
        <div className="container mx-auto px-4 h-14 flex items-center gap-3 max-w-2xl">
          <Button variant="ghost" size="icon" onClick={() => navigate('/companions')} aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="flex-1 min-w-0">
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground truncate">
              Companion · {step + 1} of {total}
            </p>
            <div className="mt-1 h-[2px] w-full bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-5 py-8 max-w-2xl">
        {step === 0 && (
          <div className="mb-8">
            <h1 className="font-display text-3xl md:text-4xl font-light tracking-tight text-foreground leading-tight">
              {companion.title}
            </h1>
            <p className="text-sm text-muted-foreground mt-3 leading-relaxed">
              {companion.description}
            </p>
          </div>
        )}

        <article className="space-y-4">
          {section.heading && (
            <h2 className="font-display text-xl md:text-2xl font-light text-foreground leading-snug">
              {section.heading}
            </h2>
          )}
          <p className="text-base md:text-[17px] text-foreground/90 leading-relaxed whitespace-pre-line">
            {section.body}
          </p>
        </article>

        <div className="mt-10 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            disabled={step === 0}
          >
            Back
          </Button>

          {!isLast ? (
            <Button onClick={() => setStep((s) => Math.min(total - 1, s + 1))}>
              Next <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          ) : (
            <Button onClick={markComplete} disabled={completing || completed}>
              {completed ? (
                <><Check className="h-4 w-4 mr-1.5" /> Complete</>
              ) : (
                <>Mark as complete</>
              )}
            </Button>
          )}
        </div>

        {isLast && (
          <div className="mt-6 pt-5 border-t border-border/40 text-center space-y-2">
            <p className="text-xs text-muted-foreground">
              Want to run this as a guided track with progress?
            </p>
            {COMPANION_TRACK_IDS[companion.id] && (
              <button
                onClick={() => navigate(`/tracks?trackId=${COMPANION_TRACK_IDS[companion.id]}`)}
                className="text-sm font-medium text-primary hover:underline inline-flex items-center"
              >
                Open "{companion.title}" as a guided track
                <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </button>
            )}
            <div>
              <button
                onClick={() => navigate(`/tracks?trackId=${TRACK_META[companion.track_slug].id}`)}
                className="text-xs text-muted-foreground hover:text-foreground inline-flex items-center"
              >
                Or explore the {TRACK_META[companion.track_slug].name} track
                <ArrowRight className="h-3 w-3 ml-1" />
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
