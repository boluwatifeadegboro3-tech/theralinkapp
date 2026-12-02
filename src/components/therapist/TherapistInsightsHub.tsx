import { useState, type ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type InsightsHubTab = 'patterns' | 'numbers';

/**
 * One Insights area for the therapist console: patterns across clients and
 * the practice numbers sit side by side as tabs instead of two sidebar items.
 * Both panels stay mounted so switching keeps what you were looking at.
 */
export function TherapistInsightsHub({ initialTab = 'patterns', patterns, numbers }: { initialTab?: InsightsHubTab; patterns: ReactNode; numbers: ReactNode }) {
  const [tab, setTab] = useState<InsightsHubTab>(initialTab);
  return (
    <Tabs value={tab} onValueChange={(v) => { if (v === 'patterns' || v === 'numbers') setTab(v); }}>
      <div className="px-4 pt-4 sm:px-6">
        <TabsList aria-label="Insights sections" className="h-auto gap-1 rounded-full border border-border/70 bg-muted/50 p-1">
          <TabsTrigger value="patterns" className="rounded-full px-4 py-2 text-[13px] data-[state=active]:bg-card data-[state=active]:shadow-sm">Patterns across clients</TabsTrigger>
          <TabsTrigger value="numbers" className="rounded-full px-4 py-2 text-[13px] data-[state=active]:bg-card data-[state=active]:shadow-sm">Practice numbers</TabsTrigger>
        </TabsList>
      </div>
      <TabsContent value="patterns" forceMount hidden={tab !== 'patterns'}>{patterns}</TabsContent>
      <TabsContent value="numbers" forceMount hidden={tab !== 'numbers'}>{numbers}</TabsContent>
    </Tabs>
  );
}
