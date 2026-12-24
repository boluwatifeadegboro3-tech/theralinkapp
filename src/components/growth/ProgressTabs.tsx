import type { ReactNode } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useSay } from '@/i18n/plain';

export type ProgressTab = 'summary' | 'life' | 'checks' | 'steady' | 'more';
export const PROGRESS_TABS: [ProgressTab, string][] = [
  ['summary', 'Summary'], ['life', 'Life'], ['checks', 'Check-ups'],
  ['steady', 'Sleep'], ['more', 'Share'],
];

export function ProgressTabs({ value, onValueChange, children }: {
  value: ProgressTab;
  onValueChange: (value: ProgressTab) => void;
  children: ReactNode;
}) {
  const say = useSay();
  return (
    <Tabs value={value} onValueChange={(next) => {
      if (PROGRESS_TABS.some(([key]) => key === next)) onValueChange(next as ProgressTab);
    }} className="space-y-6">
      <div>
        <TabsList aria-label={say('Progress sections')} className="grid h-auto w-full grid-cols-5 gap-0.5 rounded-full border border-border/70 bg-muted/50 p-1">
          {PROGRESS_TABS.map(([key, label]) => (
            <TabsTrigger key={key} value={key} className="min-w-0 rounded-full px-1 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {children}
    </Tabs>
  );
}