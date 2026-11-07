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
      <div className="overflow-x-auto">
        <TabsList aria-label="Progress sections" className="h-auto w-max min-w-full justify-start gap-1 rounded-none border-0 border-b border-border bg-transparent p-0">
          {PROGRESS_TABS.map(([key, label]) => (
            <TabsTrigger key={key} value={key} className="shrink-0 rounded-none border-b-2 border-transparent px-3 py-2.5 data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none">
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {children}
    </Tabs>
  );
}