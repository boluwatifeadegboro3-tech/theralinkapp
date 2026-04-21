import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: string | number;
  sub?: string;
  icon: LucideIcon;
  warn?: boolean;
  delayClass?: string;
}

export function StatCard({ label, value, sub, icon: Icon, warn, delayClass = '' }: StatCardProps) {
  return (
    <div
      className={`rounded-2xl bg-card border border-border p-5 hover:shadow-sm transition-shadow animate-fade-up opacity-0 ${delayClass}`}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
        <Icon className={`h-4 w-4 ${warn ? 'text-amber-500' : 'text-muted-foreground/60'}`} />
      </div>
      <p className={`text-3xl font-semibold tracking-tight leading-none ${warn ? 'text-amber-600 dark:text-amber-400' : 'text-foreground'}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-muted-foreground mt-2">{sub}</p>}
    </div>
  );
}
