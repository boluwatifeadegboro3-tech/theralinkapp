import { useEffect, useState } from 'react';
import { Shield, Info } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';

type Bucket = { key: string | null; count: number | null; suppressed: boolean };
type MoodBucket = { region: string | null; avg_mood: number | null; n: number | null; suppressed: boolean };

interface Aggregates {
  range_start: string;
  range_end: string;
  total_checkins: number;
  by_region: Bucket[];
  by_age_range: Bucket[];
  by_therapy_type: Bucket[];
  by_track_focus: Bucket[];
  avg_mood_by_region: MoodBucket[];
  onboarding_demographics: {
    by_age_range: Bucket[];
    by_region: Bucket[];
    by_therapy_type: Bucket[];
  };
}

const RANGE_DAYS = [7, 30, 90, 365];

function BreakdownCard({ title, buckets }: { title: string; buckets: Bucket[] }) {
  const { t } = useTranslation('admin');
  const visible = (buckets || []).filter((b) => b.key);
  const max = Math.max(1, ...visible.map((b) => b.count || 0));
  const total = visible.reduce((sum, b) => sum + (b.count || 0), 0);

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium text-foreground">{title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        {visible.length === 0 && (
          <p className="text-xs text-muted-foreground">{t('demographicInsightsTab.noDataInRange')}</p>
        )}
        {visible.map((b) => {
          const pct = b.count && total > 0 ? Math.round((b.count / total) * 100) : 0;
          return (
            <div key={b.key} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-foreground capitalize">{b.key?.replace(/_/g, ' ')}</span>
                <span className="text-muted-foreground">
                  {b.suppressed ? t('demographicInsightsTab.suppressed') : t('demographicInsightsTab.countPct', { count: b.count, pct })}
                </span>
              </div>
              <div className="h-2 rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary"
                  style={{ width: b.suppressed ? '4%' : `${((b.count || 0) / max) * 100}%`, opacity: b.suppressed ? 0.3 : 1 }}
                />
              </div>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

export function DemographicInsightsTab() {
  const { t } = useTranslation('admin');
  const rangeLabels: Record<number, string> = {
    7: t('demographicInsightsTab.range7'),
    30: t('demographicInsightsTab.range30'),
    90: t('demographicInsightsTab.range90'),
    365: t('demographicInsightsTab.range365'),
  };
  const [days, setDays] = useState(90);
  const [data, setData] = useState<Aggregates | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);
      const end = new Date();
      const start = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
      const { data: rpc, error: err } = await supabase.rpc('get_demographic_aggregates' as any, {
        p_start: start.toISOString(),
        p_end: end.toISOString(),
      });
      if (err) {
        setError(err.message);
        setData(null);
      } else {
        setData(rpc as unknown as Aggregates);
      }
      setLoading(false);
    };
    load();
  }, [days]);

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-primary/20 bg-primary/5 p-3 flex gap-3">
        <Shield className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <div className="text-xs text-foreground">
          <p className="font-medium mb-1">{t('demographicInsightsTab.privacyTitle')}</p>
          <p className="text-muted-foreground">
            {t('demographicInsightsTab.privacyDescription')}
          </p>
        </div>
      </div>

      <p className="font-serif italic text-foreground/80 text-base">
        {t('demographicInsightsTab.intro')}
      </p>

      <div className="flex flex-wrap items-center gap-2">
        {RANGE_DAYS.map((rangeDays) => (
          <Button
            key={rangeDays}
            size="sm"
            variant={days === rangeDays ? 'default' : 'outline'}
            onClick={() => setDays(rangeDays)}
          >
            {rangeLabels[rangeDays]}
          </Button>
        ))}
        {data && (
          <span className="ml-auto text-xs text-muted-foreground inline-flex items-center gap-1">
            <Info className="h-3 w-3" />
            {t('demographicInsightsTab.checkInsInWindow', { count: data.total_checkins })}
          </span>
        )}
      </div>

      {loading && <p className="text-sm text-muted-foreground">{t('demographicInsightsTab.loading')}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}

      {data && (
        <>
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">{t('demographicInsightsTab.checkingInHeading')}</h3>
            <p className="font-serif italic text-foreground/80 text-sm mb-3">{t('demographicInsightsTab.checkingInDescription')}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <BreakdownCard title={t('demographicInsightsTab.byLocation')} buckets={data.by_region} />
              <BreakdownCard title={t('demographicInsightsTab.byAge')} buckets={data.by_age_range} />
              <BreakdownCard title={t('demographicInsightsTab.byTherapyType')} buckets={data.by_therapy_type} />
              <BreakdownCard title={t('demographicInsightsTab.byFocusArea')} buckets={data.by_track_focus} />
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">{t('demographicInsightsTab.feelingHeading')}</h3>
            <p className="font-serif italic text-foreground/80 text-sm mb-3">{t('demographicInsightsTab.feelingDescription')}</p>
            <Card>
              <CardContent className="pt-4 space-y-2">
                {(data.avg_mood_by_region || []).filter((r) => r.region).length === 0 && (
                  <p className="text-xs text-muted-foreground">{t('demographicInsightsTab.noData')}</p>
                )}
                {(data.avg_mood_by_region || []).filter((r) => r.region).map((r) => (
                  <div key={r.region} className="flex items-center justify-between text-xs">
                    <span className="capitalize">{r.region?.replace(/_/g, ' ')}</span>
                    <span className="text-muted-foreground">
                      {r.suppressed ? t('demographicInsightsTab.moodSuppressed') : t('demographicInsightsTab.moodScore', { avg: r.avg_mood, count: r.n })}
                    </span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-foreground mb-1">{t('demographicInsightsTab.signedUpHeading')}</h3>
            <p className="font-serif italic text-foreground/80 text-sm mb-3">{t('demographicInsightsTab.signedUpDescription')}</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <BreakdownCard title={t('demographicInsightsTab.byAge')} buckets={data.onboarding_demographics.by_age_range} />
              <BreakdownCard title={t('demographicInsightsTab.byLocation')} buckets={data.onboarding_demographics.by_region} />
              <BreakdownCard title={t('demographicInsightsTab.byTherapyType')} buckets={data.onboarding_demographics.by_therapy_type} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
