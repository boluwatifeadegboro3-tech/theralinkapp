import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { useBottomNavVisibility } from '@/hooks/useBottomNavVisibility';
import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ToastAction } from '@/components/ui/toast';
import { cn } from '@/lib/utils';

/**
 * CaptureFab — floating "capture this" button.
 *
 * One tap → blank capture surface. No prompts, no required fields, no tags.
 * Catches insights/waves/memories between sessions before they slip.
 *
 * Voice capture lands in the next iteration; this ships text only.
 */
export function CaptureFab() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const navVisible = useBottomNavVisibility();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const close = () => {
    if (saving) return;
    setOpen(false);
    setText('');
  };

  const save = async () => {
    const trimmed = text.trim();
    if (!trimmed || saving) return;
    setSaving(true);
    const { error } = await supabase.from('captured_moments').insert({
      user_id: user.id,
      kind: 'text',
      text: trimmed.slice(0, 4000),
      source: 'dashboard_fab',
    });
    setSaving(false);
    if (error) {
      toast({ title: 'Could not save', description: error.message, variant: 'destructive' });
      return;
    }
    void import('@/lib/activationAnalytics').then(({ fireActivation }) =>
      fireActivation('first_moment_used', user.id, { source: 'dashboard_fab' }),
    );
    setText('');
    setOpen(false);
    toast({
      title: 'Caught it.',
      description: "It's safe in your Memory.",
      action: (
        <ToastAction altText="View in Memory" onClick={() => navigate('/memory#captured')}>
          View
        </ToastAction>
      ),
    });
  };

  return (
    <>
      <button
        type="button"
        aria-label="Capture this moment"
        onClick={() => setOpen(true)}
        className={cn(
          'fixed z-40 right-5 md:right-8',
          'h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg',
          'flex items-center justify-center hover:scale-105 active:scale-95'
        )}
        style={{
          bottom: 'calc(var(--bottom-nav-height) + 16px)',
          opacity: navVisible ? 1 : 0,
          transform: navVisible ? 'translateY(0)' : 'translateY(6px)',
          transition:
            'opacity 380ms cubic-bezier(0.22, 1, 0.36, 1), transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
          pointerEvents: navVisible ? 'auto' : 'none',
          willChange: 'opacity, transform',
        }}
      >
        <Plus className="h-6 w-6" strokeWidth={2.25} />
      </button>

      <Dialog open={open} onOpenChange={(v) => (v ? setOpen(true) : close())}>
        <DialogContent className="sm:max-w-md p-0 overflow-hidden">
          <DialogTitle className="sr-only">Capture this</DialogTitle>
          <div className="px-5 pt-5 pb-3 border-b border-border/40">
            <p className="eyebrow" style={{ color: 'hsl(var(--sage))' }}>Capture this</p>
          </div>
          <div className="px-5 pb-5">
            <p className="text-xs text-muted-foreground mb-3">
              Catch the thing before it slips. No prompts. No pressure.
            </p>
            <textarea
              autoFocus
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="A wave, a memory, an insight…"
              rows={6}
              maxLength={4000}
              className="w-full resize-none rounded-xl border border-card-border bg-background px-3 py-2.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <div className="mt-3 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={close} disabled={saving}>
                Not now
              </Button>
              <Button size="sm" onClick={save} disabled={!text.trim() || saving}>
                {saving ? 'Saving…' : 'Keep it'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
