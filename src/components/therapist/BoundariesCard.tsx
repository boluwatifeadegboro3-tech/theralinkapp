import { useEffect, useState } from 'react';
import { Shield, Loader2 } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import {
  BETWEEN_SESSION_OPTIONS,
  REVIEW_CADENCE_OPTIONS,
  type BetweenSessionModel,
  type ReviewCadence,
} from '@/lib/therapistBoundaries';

// Reusable card used inside TherapistSettingsView so therapists can update
// their boundaries after signup.
export function BoundariesCard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [model, setModel] = useState<BetweenSessionModel | ''>('');
  const [cadence, setCadence] = useState<ReviewCadence | ''>('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from('profiles')
        .select('between_session_model, review_cadence, boundaries_public_note')
        .eq('id', user.id)
        .maybeSingle();
      if (data) {
        setModel(((data as any).between_session_model ?? '') as BetweenSessionModel | '');
        setCadence(((data as any).review_cadence ?? '') as ReviewCadence | '');
        setNote((data as any).boundaries_public_note ?? '');
      }
      setLoading(false);
    })();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    if (!model || !cadence) {
      toast({
        title: 'Please choose both a between-session model and a review cadence.',
        variant: 'destructive',
      });
      return;
    }
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        between_session_model: model,
        review_cadence: cadence,
        boundaries_public_note: note.trim().slice(0, 500) || null,
        boundaries_configured_at: new Date().toISOString(),
      } as any)
      .eq('id', user.id);
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save boundaries', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Boundaries updated', description: 'Your clients will see the updated expectations.' });
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-border bg-card p-5 flex items-center justify-center">
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
      <div>
        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" /> Boundaries & between-session model
        </h3>
        <p className="text-xs text-muted-foreground mt-1">
          Clients see this on your profile and when they connect with you. Update it any time.
        </p>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">How would you like to use Theralink with your clients?</Label>
        <RadioGroup value={model} onValueChange={(v) => setModel(v as BetweenSessionModel)}>
          {BETWEEN_SESSION_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
            >
              <RadioGroupItem value={opt.value} className="mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.description}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-2">
        <Label className="text-sm">I review Theralink</Label>
        <RadioGroup value={cadence} onValueChange={(v) => setCadence(v as ReviewCadence)}>
          {REVIEW_CADENCE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className="flex items-start gap-3 rounded-md border border-border p-3 cursor-pointer hover:bg-muted/40"
            >
              <RadioGroupItem value={opt.value} className="mt-0.5" />
              <div>
                <p className="text-sm font-medium text-foreground">{opt.label}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{opt.clientCopy}</p>
              </div>
            </label>
          ))}
        </RadioGroup>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="boundaries_note" className="text-sm">
          Public note (optional)
        </Label>
        <Textarea
          id="boundaries_note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything else clients should know about how you work between sessions?"
          rows={3}
          maxLength={500}
        />
        <p className="text-[11px] text-muted-foreground">{note.length}/500</p>
      </div>

      <Button size="sm" onClick={handleSave} disabled={saving}>
        {saving ? (
          <>
            <Loader2 className="h-3 w-3 mr-2 animate-spin" /> Saving…
          </>
        ) : (
          'Save boundaries'
        )}
      </Button>
    </div>
  );
}
