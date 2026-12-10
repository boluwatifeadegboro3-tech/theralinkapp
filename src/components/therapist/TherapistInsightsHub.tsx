import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import insightsPhoto from '@/assets/landing-hero-forest.webp';

export type InsightsHubTab = 'patterns' | 'numbers';

/**
 * One Insights area for the therapist console: patterns across clients and
 * the practice numbers sit side by side as tabs instead of two sidebar items.
 * Both panels stay mounted so switching keeps what you were looking at.
 */
export function TherapistInsightsHub({ initialTab = 'patterns', patterns, numbers }: { initialTab?: InsightsHubTab; patterns: ReactNode; numbers: ReactNode }) {
  const { t } = useTranslation('therapist');
  const [tab, setTab] = useState<InsightsHubTab>(initialTab);
  return (
    <Tabs value={tab} onValueChange={(v) => { if (v === 'patterns' || v === 'numbers') setTab(v); }}>
      <div className="mx-auto w-full max-w-[1280px] space-y-4 px-4 pt-4 sm:px-8">
        <PhotoHeader
          image={insightsPhoto}
          title={t('therapistInsightsHub.title', 'Insights')}
          subtitle={t('therapistInsightsHub.subtitle', 'Last 2 weeks, from what your clients share')}
        />
        <TabsList aria-label={t('therapistInsightsHub.tabsAria', 'Insights sections')} className="grid h-auto w-full grid-cols-2 gap-0.5 rounded-full bg-muted p-1">
          <TabsTrigger value="patterns" className="rounded-full py-2 text-[13.5px] font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">{t('therapistInsightsHub.patterns', 'Patterns')}</TabsTrigger>
          <TabsTrigger value="numbers" className="rounded-full py-2 text-[13.5px] font-semibold data-[state=active]:bg-card data-[state=active]:shadow-sm">{t('therapistInsightsHub.numbers', 'Numbers')}</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="patterns" forceMount hidden={tab !== 'patterns'} className="mt-0">{patterns}</TabsContent>
      <TabsContent value="numbers" forceMount hidden={tab !== 'numbers'} className="mt-0">{numbers}</TabsContent>
    </Tabs>
  );
}
