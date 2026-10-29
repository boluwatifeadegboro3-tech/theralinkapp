import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, PenLine, Activity, ClipboardCheck, Users, LayoutDashboard } from 'lucide-react';

export type NextStepKey = 'dashboard' | 'check-in' | 'journal' | 'skill' | 'circle';

interface StepDef {
  key: NextStepKey;
  labelKey: string;
  to: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const POOL: StepDef[] = [
  { key: 'check-in',  labelKey: 'nextStep.checkIn',   to: '/check-in',  Icon: ClipboardCheck },
   { key: 'journal',   labelKey: 'nextStep.journal',   to: '/journal/new',  Icon: PenLine },
  { key: 'skill',     labelKey: 'nextStep.skill',     to: '/tools',     Icon: Activity },
  { key: 'circle',    labelKey: 'nextStep.circle',    to: '/circles',   Icon: Users },
  { key: 'dashboard', labelKey: 'nextStep.dashboard', to: '/dashboard', Icon: LayoutDashboard },
];

interface NextStepFooterProps {
  /** Current page key, so it's not suggested as a next step. */
  currentPage: NextStepKey;
  /** Optional override order; otherwise uses pool order. */
  prefer?: NextStepKey[];
  /** Override the leading prompt copy. */
  prompt?: string;
}

/**
 * Never leave the user at a dead end. Renders 3-4 next-step suggestions
 * at the bottom of any feature page.
 */
export function NextStepFooter({ currentPage, prefer, prompt }: NextStepFooterProps) {
  const { t } = useTranslation('layout');
  const navigate = useNavigate();
  let ordered = POOL.filter((s) => s.key !== currentPage);
  if (prefer && prefer.length) {
    const preferSet = new Set(prefer);
    ordered = [
      ...prefer.map((k) => ordered.find((s) => s.key === k)).filter(Boolean) as StepDef[],
      ...ordered.filter((s) => !preferSet.has(s.key)),
    ];
  }
  const items = ordered.slice(0, 4);

  return (
    <section className="mt-10 mb-6 rounded-2xl border-[1.5px] border-card-border bg-card/60 p-5">
      <p className="eyebrow mb-3" style={{ color: 'hsl(var(--sage))' }}>{t('nextStep.eyebrow')}</p>
      <p className="text-sm text-foreground/85 mb-4">{prompt ?? t('nextStep.defaultPrompt')}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map(({ key, labelKey, to, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => navigate(to)}
            className="group flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-card-border bg-card px-4 py-3 text-left text-sm font-medium text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-primary" />
              {t(labelKey)}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </button>
        ))}
      </div>
    </section>
  );
}
