import type { ReactNode } from 'react';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export type ProgressTab = 'summary' | 'life' | 'checks' | 'steady' | 'more';
export const PROGRESS_TABS: [ProgressTab, string][] = [
  ['summary', 'Summary'], ['life', 'Your life'], ['checks', 'Check-ups & focus'],
  ['steady', 'Steadiness'], ['more', 'Review & share'],
];

export function ProgressTabs({ value, onValueChange, children }: {
  value: ProgressTab;
  onValueChange: (value: ProgressTab) => void;
  children: ReactNode;
}) {
  return (
    <Tabs value={value} onValueChange={(next) => {
      if (PROGRESS_TABS.some(([key]) => key === next)) onValueChange(next as ProgressTab);
    }} className="space-y-6">
      <div className="-mx-1 overflow-x-auto px-1 pb-1">
        <TabsList aria-label="Progress sections" className="h-auto w-max min-w-full justify-start gap-1 rounded-full border border-border/70 bg-muted/50 p-1">
          {PROGRESS_TABS.map(([key, label]) => (
            <TabsTrigger key={key} value={key} className="shrink-0 rounded-full px-4 py-2 text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground data-[state=active]:bg-card data-[state=active]:text-foreground data-[state=active]:shadow-sm">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {children}
    </Tabs>
  );
}