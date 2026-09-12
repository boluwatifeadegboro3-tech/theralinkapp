import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetFooter } from '@/components/ui/sheet';
import { LifeExperienceStep } from '@/components/onboarding/LifeExperienceStep';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { normaliseLifeExperiences, type UserLifeExperience } from '@/lib/lifeExperiences';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function LifeExperiencesSheet({ open, onOpenChange }: Props) {
  const { user, profile, refreshProfile } = useAuth();
  const { toast } = useToast();
  const [value, setValue] = useState<UserLifeExperience[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) setValue(normaliseLifeExperiences((profile as any)?.life_experiences));
  }, [open, profile]);

  const selectedCount = useMemo(
    () => value.reduce((n, g) => n + g.items.length, 0),
    [value],
  );

  const handleSave = async () => {
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from('profiles')
      .update({
        life_experiences: value as any,
        life_experiences_prompted_at: new Date().toISOString(),
        focus_areas_updated_at: new Date().toISOString(),
      })
      .eq('id', user.id);
    if (error) {
      setSaving(false);
      toast({ title: "Couldn't save", description: error.message, variant: 'destructive' });
      return;
    }
    await refreshProfile();
    // Notify Today's Focus + related surfaces to re-generate silently so
    // the dashboard reflects the latest emotional context without a reload.
    // The dirty flag also covers the case where the dashboard card isn't
    // mounted right now to catch the event below.
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('theralink:focus-plan-dirty', new Date().toISOString().slice(0, 10));
        window.dispatchEvent(new CustomEvent('theralink:life-context-saved'));
      }
    } catch (err) {
      console.warn('Focus regeneration failed after carrying update', err);
    }
    setSaving(false);
    toast({ title: 'Saved', description: "Refreshing today's focus to match what you're carrying." });
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        className="h-[90vh] max-h-[90vh] rounded-t-2xl flex flex-col p-0"
      >
        <SheetHeader className="px-5 pt-5 pb-3 text-left border-b border-border/50">
          <SheetTitle className="font-display font-light text-xl">
            What you're carrying
          </SheetTitle>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              {selectedCount === 0
                ? 'Pick anything that feels true. You can change this any time.'
                : `${selectedCount} selected`}
            </p>
            {selectedCount > 0 && (
              <button
                type="button"
                onClick={() => setValue([])}
                className="text-xs text-muted-foreground hover:text-foreground underline-offset-2 hover:underline"
              >
                Clear all
              </button>
            )}
          </div>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          <LifeExperienceStep value={value} onChange={setValue} />
        </div>

        <SheetFooter className="px-5 py-4 border-t border-border/50 flex-row gap-2 sm:flex-row">
          <Button
            variant="ghost"
            className="flex-1"
            onClick={() => onOpenChange(false)}
            disabled={saving}
          >
            Cancel
          </Button>
          <Button
            variant="hero"
            className="flex-1"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving…' : 'Save'}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
