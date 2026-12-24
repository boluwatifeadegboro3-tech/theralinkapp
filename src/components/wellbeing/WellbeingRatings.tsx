import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
export function RatingPicker({ label, value, onChange, low, high }: { label: string; value: number | null; onChange: (v: number) => void; low: string; high: string }) {
  const say = useSay();
  const id = useId();
  return <fieldset className="space-y-3"><legend className="text-base font-medium text-foreground">{label}</legend><div className="grid grid-cols-6 gap-1.5 sm:grid-cols-11" aria-describedby={`${id}-ends`}>{Array.from({ length: 11 }, (_, v) => <Button key={v} size="sm" type="button" aria-label={say('{{label}}: {{v}} out of 10', { label, v })} aria-pressed={value === v} variant={value === v ? 'default' : 'outline'} onClick={() => onChange(v)} className="min-h-11 px-0">{v}</Button>)}</div><div id={`${id}-ends`} className="flex justify-between gap-4 text-xs text-muted-foreground"><span>0 · {low}</span><span className="text-right">10 · {high}</span></div></fieldset>;
}