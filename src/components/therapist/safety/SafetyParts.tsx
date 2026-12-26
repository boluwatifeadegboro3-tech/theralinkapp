import { useId, type ReactNode } from 'react';
import { ArrowRight, Check, Circle, CheckCircle2 } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useSay } from '@/i18n/plain';
import type { SafetyChoice } from '@/config/safetySteps';

export const pill = 'inline-flex min-h-[52px] w-full items-center justify-center rounded-full px-6 text-center text-[16px] font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-60';
export const mainPill = `${pill} bg-forest text-forest-foreground hover:opacity-90`;
export const linePill = `${pill} border border-border bg-transparent text-foreground hover:bg-muted/50`;
export const dangerPill = `${pill} bg-destructive text-destructive-foreground hover:opacity-90`;

export function Heading({ title, body }: { title: string; body?: string }) {
  return (
    <div>
      <h1 className="font-display text-[28px] font-normal leading-tight text-foreground">{title}</h1>
      {body && <p className="mt-2 text-[15px] leading-relaxed text-muted-foreground">{body}</p>}
    </div>
  );
}

export function Progress({ part, of }: { part: number; of: number }) {
  const say = useSay();
  return (
    <div>
      <p className="text-[14px] text-muted-foreground">{say('Step {{index}} of {{number}}', { index: part, number: of })}</p>
      <div aria-hidden="true" className="mt-2 h-1 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-forest" style={{ width: `${(part / of) * 100}%` }} /></div>
    </div>
  );
}

export const Note = ({ children, warm }: { children: ReactNode; warm?: boolean }) => (
  <p className={`rounded-2xl px-4 py-3.5 text-[15px] leading-relaxed text-foreground ${warm ? 'bg-destructive/10' : 'bg-sage-pale'}`}>{children}</p>
);

/** Several answers, or one when `single`. "none" stands alone. */
export function Choices({ label, choices, value, onChange, single, hideLabel }: { label: string; /** When the page heading already asks it. */ hideLabel?: boolean; choices: readonly SafetyChoice[]; value: string[]; onChange: (ids: string[]) => void; single?: boolean }) {
  const say = useSay();
  const id = useId();
  const pick = (choice: string) => {
    if (single) return onChange([choice]);
    if (value.includes(choice)) return onChange(value.filter((v) => v !== choice));
    onChange(choice === 'none' ? ['none'] : [...value.filter((v) => v !== 'none'), choice]);
  };
  return (
    <div role="group" aria-labelledby={id}>
      <p id={id} className={hideLabel ? 'sr-only' : 'mb-2.5 text-[15px] font-semibold text-foreground'}>{label}</p>
      <div className="flex flex-wrap gap-2">
        {choices.map((c) => {
          const on = value.includes(c.id);
          return (
            <button key={c.id} type="button" aria-pressed={on} onClick={() => pick(c.id)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-left text-[15px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${on ? 'border-forest bg-sage-pale font-semibold text-foreground' : 'border-border bg-card text-foreground hover:bg-muted/50'}`}>
              {on && <Check className="h-4 w-4 shrink-0" aria-hidden="true" />}{say(c.label)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function Words({ label, hint, value, onChange, rows = 4 }: { label: string; hint?: string; value: string; onChange: (value: string) => void; rows?: number }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-[15px] font-semibold text-foreground">{label}</label>
      <Textarea id={id} rows={rows} maxLength={6000} value={value} onChange={(e) => onChange(e.target.value)} aria-describedby={hint ? `${id}-hint` : undefined} className="rounded-2xl bg-card text-[16px] leading-relaxed" />
      {hint && <p id={`${id}-hint`} className="mt-2 text-[14px] leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Ticks({ label, steps, done, onChange }: { label: string; steps: { id: string; label: string; hint: string }[]; done: string[]; onChange: (ids: string[]) => void }) {
  return (
    <ul aria-label={label} className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
      {steps.map((s) => {
        const on = done.includes(s.id);
        const Icon = on ? CheckCircle2 : Circle;
        return (
          <li key={s.id}>
            <button type="button" role="checkbox" aria-checked={on} onClick={() => onChange(on ? done.filter((d) => d !== s.id) : [...done, s.id])}
              className="flex min-h-[64px] w-full items-center gap-3.5 px-5 py-3.5 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
              <Icon className={`h-6 w-6 shrink-0 ${on ? 'text-forest dark:text-foreground' : 'text-muted-foreground'}`} aria-hidden="true" />
              <span className="min-w-0"><span className="block text-[16px] font-medium text-foreground">{s.label}</span><span className="mt-0.5 block whitespace-pre-line text-[14px] leading-snug text-muted-foreground">{s.hint}</span></span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function Row({ icon, title, detail, onClick }: { icon: ReactNode; title: string; detail?: string; onClick: () => void }) {
  return (
    <li>
      <button type="button" onClick={onClick} className="flex min-h-[64px] w-full items-center gap-3.5 px-5 py-3.5 text-left hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring">
        <span className="shrink-0 text-forest dark:text-foreground" aria-hidden="true">{icon}</span>
        <span className="min-w-0 flex-1"><span className="block text-[16px] font-medium text-foreground">{title}</span>{detail && <span className="mt-0.5 line-clamp-2 block whitespace-pre-line text-[14px] leading-snug text-muted-foreground">{detail}</span>}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground rtl:rotate-180" aria-hidden="true" />
      </button>
    </li>
  );
}
export const Rows = ({ children, label }: { children: ReactNode; label?: string }) => <ul aria-label={label} className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">{children}</ul>;
