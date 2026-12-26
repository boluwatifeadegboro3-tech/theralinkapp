import { useEffect, useState } from 'react';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Switch } from '@/components/ui/switch';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

interface Choice { organization_name: string; allowed: boolean; left_out: boolean }

/** Lets someone in an organisation leave themselves out of its totals. The organisation cannot see who did. */
export function OrgInsightsChoice({ userId }: { userId: string }) {
  const say = useSay();
  const [choice, setChoice] = useState<Choice | null>(null);
  const [saving, setSaving] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    (supabase as any).rpc('my_org_insights_choice').then(({ data, error }: { data: Choice | null; error: unknown }) => {
      if (!live) return;
      setFailed(!!error);
      if (!error) setChoice(data);
    });
    return () => { live = false; };
  }, [userId, attempt, setFailed]);

  if (failed) return <LoadFailed onRetry={retry} />;
  // Someone who already left stays able to come back, even if the choice is no longer offered.
  if (!choice || (!choice.allowed && !choice.left_out)) return null;

  const change = async (counted: boolean) => {
    setChoice({ ...choice, left_out: !counted });
    setSaving(true);
    const table = (supabase as any).from('org_insights_opt_outs');
    const { error } = counted ? await table.delete().eq('user_id', userId) : await table.insert({ user_id: userId });
    setSaving(false);
    // Already left out in another tab is the same outcome.
    if (error && error.code !== '23505') {
      setChoice(choice);
      notifyChangeFailed();
    }
  };

  return (
    <section aria-labelledby="privacy-org-heading">
      <h2 id="privacy-org-heading" className="mx-1 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{say('Your organisation')}</h2>
      <div className="flex items-center gap-3.5 rounded-[20px] border border-border bg-card px-4 py-3.5">
        <label htmlFor="privacy-org" className="min-w-0 flex-1 cursor-pointer">
          <span className="block text-[15px] font-semibold text-foreground">{say('Count me in the totals')}</span>
          <span className="block text-[13px] text-muted-foreground">{say('{{org}} sees only how many people use Theralink, never who.', { org: choice.organization_name })}</span>
        </label>
        <Switch id="privacy-org" checked={!choice.left_out} disabled={saving} onCheckedChange={(v) => void change(v)} />
      </div>
    </section>
  );
}
