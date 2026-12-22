import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { LucideIcon } from 'lucide-react';
import { AlertTriangle, Bug, CreditCard, Link2, RotateCcw, UserPlus, FileSignature } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { BrandLoader } from '@/components/BrandLoader';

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

const EVENT_ICON: Record<string, LucideIcon> = {
  signup: UserPlus,
  application: FileSignature,
  connection: Link2,
  payment: CreditCard,
  refund: RotateCcw,
  error: Bug,
};

function money(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: currency.toUpperCase(), maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${currency.toUpperCase()} ${Math.round(amount)}`;
  }
}

function ago(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 60) return `${mins}m`;
  const h = Math.round(mins / 60);
  if (h < 24) return `${h}h`;
  return `${Math.round(h / 24)}d`;
}

function change([now, before]: Pair) {
  const d = now - before;
  if (d === 0) return { text: 'same as last week', up: null as boolean | null };
  return { text: `${d > 0 ? '+' : ''}${d} vs last week`, up: d > 0 };
}

const PAIR_KEYS = ['newClients', 'newTherapists', 'activePeople', 'connections', 'sessions'] as const;

/** One unexpected reply from the server must not take the whole admin console down. */
function isFounderWeekData(d: unknown): d is FounderWeekData {
  if (!d || typeof d !== 'object') return false;
  const v = d as Record<string, unknown>;
  return PAIR_KEYS.every((k) => Array.isArray(v[k])) && Array.isArray(v.paid) && Array.isArray(v.events);
}

/** Founder summary: this week vs last week, money, and what just happened. */
export function FounderWeek({ refreshKey = 0 }: { refreshKey?: number }) {
  const { t } = useTranslation('admin');
  const [data, setData] = useState<FounderWeekData | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    (supabase.rpc as any)('admin_founder_week').then(({ data: d, error }: { data: FounderWeekData | null; error: unknown }) => {
      if (!live) return;
      if (error || !isFounderWeekData(d)) setFailed(true);
      else { setFailed(false); setData(d); }
    });
    return () => { live = false; };
  }, [refreshKey]);

  const label = 'mb-2 px-1 font-sans text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground';

  if (failed) {
    return (
      <p className="rounded-[20px] border border-border/70 bg-card px-5 py-4 text-sm text-muted-foreground">
        {t('founder.failed', 'This week’s numbers could not load. Try refresh.')}
      </p>
    );
  }
  if (!data) return <div className="flex justify-center py-6 text-sage"><BrandLoader size="md" /></div>;

  const paidText = data.paid.length
    ? data.paid.map((p) => money(p.amount, p.currency)).join(' · ')
    : money(0, 'GBP');
  const refunds = typeof data.refunds === 'number' ? { count: data.refunds, amount: 0 } : (data.refunds ?? { count: 0, amount: 0 });
  const paidSub = refunds.count
    ? t('founder.refunds', '{{count}} refunded', { count: refunds.count })
    : t('founder.sessionsPaid', '{{count}} paid sessions', { count: data.paid.reduce((n, p) => n + p.count, 0) });

  const tiles: { key: string; title: string; value: string; sub: string; up: boolean | null }[] = [
    { key: 'clients', title: t('founder.newClients', 'New clients'), value: String(data.newClients[0]), ...pick(change(data.newClients)) },
    { key: 'therapists', title: t('founder.newTherapists', 'New therapists'), value: String(data.newTherapists[0]), ...pick(change(data.newTherapists)) },
    { key: 'active', title: t('founder.active', 'Active people'), value: String(data.activePeople[0]), ...pick(change(data.activePeople)) },
    { key: 'connections', title: t('founder.connections', 'Connections made'), value: String(data.connections[0]), ...pick(change(data.connections)) },
    { key: 'sessions', title: t('founder.sessions', 'Sessions booked'), value: String(data.sessions[0]), ...pick(change(data.sessions)) },
    { key: 'paid', title: t('founder.paid', 'Paid through Theralink'), value: paidText, sub: paidSub, up: null },
  ];

  return (
    <div className="space-y-7">
      {(data.failedPayments > 0) && (
        <p className="flex items-start gap-2.5 rounded-[16px] border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-foreground">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
          {t('founder.failedPayments', '{{count}} card checkouts were started over a day ago and never paid.', { count: data.failedPayments })}
        </p>
      )}

      <section aria-labelledby="founder-week">
        <h2 id="founder-week" className={label}>{t('founder.thisWeek', 'This week')}</h2>
        <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3">
          {tiles.map((tile) => (
            <li key={tile.key} className="rounded-[20px] border border-border/70 bg-card px-4 py-3.5">
              <p className="text-[12px] text-muted-foreground">{tile.title}</p>
              <p className="mt-1 font-display text-[26px] font-light leading-tight text-foreground">{tile.value}</p>
              <p className={`mt-0.5 text-[12px] ${tile.up === true ? 'text-forest' : 'text-muted-foreground'}`}>{tile.sub}</p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="founder-events">
        <h2 id="founder-events" className={label}>{t('founder.justHappened', 'Just happened')}</h2>
        {data.events.length === 0 ? (
          <p className="rounded-[20px] border border-border/70 bg-card px-5 py-4 text-sm text-muted-foreground">
            {t('founder.quiet', 'Nothing new yet this week.')}
          </p>
        ) : (
          <ul className="divide-y divide-border/60 rounded-[20px] border border-border/70 bg-card">
            {data.events.map((e, i) => {
              const Icon = EVENT_ICON[e.kind] ?? UserPlus;
              return (
                <li key={`${e.at}-${i}`} className="flex items-center gap-3 px-4 py-3">
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${e.kind === 'error' || e.kind === 'refund' ? 'bg-destructive/10 text-destructive' : 'bg-sage-pale text-sage'}`}>
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1 text-sm text-foreground">{e.text}</span>
                  <time dateTime={e.at} className="shrink-0 text-[12px] text-muted-foreground">{ago(e.at)}</time>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function pick(c: { text: string; up: boolean | null }) {
  return { sub: c.text, up: c.up };
}
