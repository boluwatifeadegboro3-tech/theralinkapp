import { useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslation } from 'react-i18next';

/** Only what's needed to count flags: no user, no resolution state. */
export interface RiskFlagCountRow {
  created_at: string;
  reason: string | null;
}

interface RiskFlagsTabProps {
  riskFlags: RiskFlagCountRow[];
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** "Crisis language in Thera chat: <terms>" → "Crisis language in Thera chat". The matched words are never shown. */
export function riskFlagSource(reason: string | null): string {
  const text = (reason ?? '').trim();
  const cut = text.indexOf(':');
  return (cut > 0 ? text.slice(0, cut) : text) || 'Other';
}

/**
 * Anonymised counts only. Theralink is not monitored by a person, so admins
 * are not shown who was flagged or what they wrote; a connected therapist
 * sees their own client's flags in the therapist console.
 */
export function RiskFlagsTab({ riskFlags }: RiskFlagsTabProps) {
  const { t } = useTranslation('admin');
  // Captured once per mount; the admin page refetches on open.
  const [now] = useState(() => Date.now());

  const { last7, last30, bySource } = useMemo(() => {
    let week = 0;
    let month = 0;
    const sources = new Map<string, number>();
    for (const flag of riskFlags) {
      const age = now - new Date(flag.created_at).getTime();
      if (age > 30 * DAY_MS) continue;
      month += 1;
      if (age <= 7 * DAY_MS) week += 1;
      const source = riskFlagSource(flag.reason);
      sources.set(source, (sources.get(source) ?? 0) + 1);
    }
    return {
      last7: week,
      last30: month,
      bySource: [...sources.entries()].sort((a, b) => b[1] - a[1]),
    };
  }, [riskFlags, now]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('riskFlagsTab.title')}</CardTitle>
        <CardDescription>
          {t('riskFlagsTab.countsOnlyDescription', "Counts only. Theralink isn't monitored by a person, so individual flags aren't listed here. A connected therapist sees their own client's flags.")}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <dl className="grid grid-cols-2 gap-4">
          <div className="rounded-lg border border-border p-4">
            <dt className="text-sm text-muted-foreground">{t('riskFlagsTab.last7Days', 'Last 7 days')}</dt>
            <dd className="text-2xl font-semibold text-foreground">{last7}</dd>
          </div>
          <div className="rounded-lg border border-border p-4">
            <dt className="text-sm text-muted-foreground">{t('riskFlagsTab.last30Days', 'Last 30 days')}</dt>
            <dd className="text-2xl font-semibold text-foreground">{last30}</dd>
          </div>
        </dl>
        {bySource.length > 0 ? (
          <table className="w-full text-sm">
            <caption className="sr-only">{t('riskFlagsTab.bySourceCaption', 'Flags in the last 30 days by where they came from')}</caption>
            <thead>
              <tr className="text-left text-muted-foreground">
                <th scope="col" className="py-2 font-medium">{t('riskFlagsTab.source', 'Source')}</th>
                <th scope="col" className="py-2 text-right font-medium">{t('riskFlagsTab.count', 'Count')}</th>
              </tr>
            </thead>
            <tbody>
              {bySource.map(([source, count]) => (
                <tr key={source} className="border-t border-border">
                  <td className="py-2 text-foreground">{source}</td>
                  <td className="py-2 text-right text-foreground">{count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-center text-muted-foreground py-8">{t('riskFlagsTab.noFlags')}</p>
        )}
      </CardContent>
    </Card>
  );
}
