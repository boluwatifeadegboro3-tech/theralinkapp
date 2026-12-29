import { ProductEvidence } from './ProductEvidence';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { LoadFailed } from '@/components/common/LoadFailed';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { AdminList, AdminRow, adminLabel } from './AdminList';

type Pair = [number, number];
interface FounderEvent { kind: string; at: string; text: string }
export interface FounderWeekData {
  newClients: Pair;
  newTherapists: Pair;
  activePeople: Pair;
  connections: Pair;
  sessions: Pair;
  paid: { currency: string; amount: number; count: number }[];
  refunds: { count: number; amount: number } | number;
  failedPayments: number;
  errors24h: number;
  events: FounderEvent[];
}

const FIRST_EVENTS = 3;

function money(amount: number, currency: string, language: string) {
  try {
    return new Intl.NumberFormat(language, { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${Math.round(amount)}`;
  }
}

const PAIR_KEYS = ['newClients', 'newTherapists', 'activePeople', 'connections', 'sessions'] as const;

/** One unexpected reply from the server must not take the whole admin console down. */
function isFounderWeekData(d: unknown): d is FounderWeekData {
  if (!d || typeof d !== 'object') return false;
  const v = d as Record<string, unknown>;
  return PAIR_KEYS.every((k) => Array.isArray(v[k])) && Array.isArray(v.paid) && Array.isArray(v.events);
}

/** One bar per week, oldest first; this week is the dark one. */
function WeeklyBars({ weeks }: { weeks: number[] }) {
  const say = useSay();
  const top = Math.max(...weeks, 1);
  // Each bar is the seven days ending today, or that many weeks before.
  const week = (i: number) => {
    const back = weeks.length - 1 - i;
    if (back === 0) return say('This week');
    const start = new Date();
    start.setDate(start.getDate() - (back + 1) * 7);
    return format(start, 'd MMM');
  };
  return (
    <div className="mt-6">
      <ol aria-label={say('People who used Theralink each week')} className="flex h-32 items-end gap-2">
        {weeks.map((n, i) => (
          <li key={i} title={`${week(i)}: ${n}`} className="flex h-full flex-1 items-end">
            <span className="sr-only">{`${week(i)}: ${n}`}</span>
            <span aria-hidden="true" style={{ height: `${Math.max(3, (n / top) * 100)}%` }} className={`block w-full rounded-t-[4px] ${i === weeks.length - 1 ? 'bg-forest' : 'bg-sage/40'}`} />
          </li>
        ))}
      </ol>
      <div aria-hidden="true" className="mt-2.5 flex justify-between text-[14px] text-muted-foreground">
        <span>{week(0)}</span><span>{week(weeks.length - 1)}</span>
      </div>
    </div>
  );
}

/** This week in one main number, three smaller ones, and what just happened. */
export function FounderWeek({ refreshKey = 0 }: { refreshKey?: number }) {
  const { i18n } = useTranslation();
  const say = useSay();
  const [data, setData] = useState<FounderWeekData | null>(null);
  const [weeks, setWeeks] = useState<number[]>([]);
  const [allEvents, setAllEvents] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let live = true;
    const rpc = supabase.rpc.bind(supabase) as any;
    rpc('admin_founder_week').then(({ data: d, error }: { data: unknown; error: unknown }) => {
      if (!live) return;
      if (error || !isFounderWeekData(d)) setFailed(true);
      else { setFailed(false); setData(d); }
    });
    // The bars are extra: without them the numbers above still stand.
    rpc('admin_weekly_active').then(({ data: d, error }: { data: unknown; error: unknown }) => {
      if (live) setWeeks(!error && Array.isArray(d) && d.length > 1 && d.every((n) => typeof n === 'number') ? d : []);
    });
    return () => { live = false; };
  }, [refreshKey, attempt, setFailed]);

  if (failed) return <LoadFailed message={say("This week's numbers could not load.")} onRetry={retry} />;
  if (!data) return <div className="flex justify-center py-6 text-sage"><BrandLoader size="md" /></div>;

  const [active, before] = data.activePeople;
  const difference = active === before ? say('The same as last week')
    : active > before ? say('{{number}} more than last week', { number: active - before })
    : say('{{number}} fewer than last week', { number: before - active });
  const paid = data.paid.length ? data.paid.map((p) => money(p.amount, p.currency, i18n.language)).join(' · ') : money(0, 'GBP', i18n.language);
  const events = allEvents ? data.events : data.events.slice(0, FIRST_EVENTS);

  return (
    <div className="space-y-9">
      <section aria-labelledby="founder-week">
        <h2 id="founder-week" className={adminLabel}>{say('This week')}</h2>
        <div className="rounded-[22px] border border-card-border bg-card px-6 py-6">
          <p className="font-display text-[44px] leading-none text-foreground">{active}</p>
          <p className="mt-2.5 text-[16px] text-foreground">{say('people used Theralink this week')}</p>
          <p className="mt-0.5 text-[15px] text-muted-foreground">{difference}</p>
          {weeks.length > 0 && <WeeklyBars weeks={weeks} />}
        </div>
        <div className="mt-4">
          <AdminList>
            <AdminRow title={say('New clients')} value={data.newClients[0]} />
            <AdminRow title={say('Sessions booked')} value={data.sessions[0]} />
            <AdminRow title={say('Paid through Theralink')} value={paid} />
            {data.failedPayments > 0 && <AdminRow title={say('Card payments started but not finished')} value={data.failedPayments} />}
          </AdminList>
        </div>
      </section>

      <ProductEvidence refreshKey={refreshKey} />

      <section aria-labelledby="founder-events">
        <h2 id="founder-events" className={adminLabel}>{say('Just happened')}</h2>
        {data.events.length === 0 ? (
          <p className="px-1 text-[16px] text-foreground">{say('Nothing new yet this week.')}</p>
        ) : (
          <AdminList>
            {events.map((e, i) => <AdminRow key={`${e.at}-${i}`} title={e.text} sub={formatDistanceToNow(new Date(e.at), { addSuffix: true })} />)}
          </AdminList>
        )}
        {!allEvents && data.events.length > FIRST_EVENTS && (
          <Button variant="ghost" className="mt-3 h-11 w-full rounded-full font-semibold text-forest dark:text-foreground" onClick={() => setAllEvents(true)}>{say('See everything')}</Button>
        )}
      </section>
    </div>
  );
}
