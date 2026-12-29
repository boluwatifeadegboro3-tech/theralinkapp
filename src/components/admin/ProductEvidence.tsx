import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useSay } from '@/i18n/plain';
import { LoadFailed } from '@/components/common/LoadFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { AdminList, AdminRow, adminLabel } from './AdminList';

export interface ProductEvidenceData { eligible: number; returned: number; answers: number; helped: number; replyHours: number | null; replyCount: number; briefAnswers: number; briefUseful: number; briefSavedTime: number; errors: number }
export function rateOf(yes: number, total: number): string | null { return total > 0 ? `${Math.round(100 * yes / total)}%` : null; }
export function ProductEvidence({ refreshKey = 0 }: { refreshKey?: number }) {
  const say = useSay();
  const q = useQuery({ queryKey: ['product-evidence', refreshKey], queryFn: async () => {
    const { data, error } = await supabase.rpc('admin_product_evidence' as never);
    if (error) throw error;
    return data as unknown as ProductEvidenceData;
  } });
  if (q.isPending) return <BrandLoader />;
  if (q.isError) return <LoadFailed onRetry={() => void q.refetch()} />;
  const d = q.data;
  const no = say('Not enough evidence yet');
  const sample = (n: number) => say('Answers: {{number}}', { number: n });
  return <section aria-labelledby="product-evidence">
    <h2 id="product-evidence" className={adminLabel}>{say('Is it working?')}</h2>
    <AdminList>
      <AdminRow title={say('Week-1 return')} value={rateOf(d.returned, d.eligible) ?? no} sub={say('Clients eligible: {{number}}. A second visit with a check-in or practice on days 2 to 7 after joining.', { number: d.eligible })} />
      <AdminRow title={say('Helpfulness this week')} value={rateOf(d.helped, d.answers) ?? no} sub={sample(d.answers)} />
      <AdminRow title={say('Typical request reply time')} value={d.replyHours === null ? no : say('{{number}} hours', { number: Math.round(d.replyHours * 10) / 10 })} sub={say('Median over 30 days. Answered requests: {{number}}. Unanswered requests are not included.', { number: d.replyCount })} />
      <AdminRow title={say('Brief usefulness')} value={rateOf(d.briefUseful, d.briefAnswers) ?? no} sub={`${sample(d.briefAnswers)} · ${say('Saved time: {{number}}', { number: d.briefSavedTime })}`} />
      <AdminRow title={say('Errors in the last 24 hours')} value={d.errors} />
    </AdminList>
    <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{say('These are early product signals, not proof of clinical effectiveness. Read the sample sizes and listen to people who did not find it helpful.')}</p>
    <p className="mt-2 text-sm text-muted-foreground">{say('Helpfulness and brief answers cover seven days. Return cohorts cover 30 days with a full first week available. Admin activity is excluded.')}</p>
  </section>;
}
