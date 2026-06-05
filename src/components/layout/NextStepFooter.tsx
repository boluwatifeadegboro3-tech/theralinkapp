import { useNavigate } from 'react-router-dom';
import { ArrowRight, PenLine, MessageCircle, Activity, ClipboardCheck, Users, LayoutDashboard } from 'lucide-react';

export type NextStepKey = 'dashboard' | 'check-in' | 'journal' | 'companion' | 'skill' | 'circle';

interface StepDef {
  key: NextStepKey;
  label: string;
  to: string;
  Icon: React.ComponentType<{ className?: string }>;
}

const POOL: StepDef[] = [
  { key: 'check-in',  label: 'Check in',         to: '/check-in',  Icon: ClipboardCheck },
  { key: 'journal',   label: 'Journal about this', to: '/journal',  Icon: PenLine },
  { key: 'companion', label: 'Talk to a Companion', to: '/companions', Icon: MessageCircle },
  { key: 'skill',     label: 'Try a skill',      to: '/tools',     Icon: Activity },
  { key: 'circle',    label: 'Explore a Circle', to: '/circles',   Icon: Users },
  { key: 'dashboard', label: 'Back to dashboard', to: '/dashboard', Icon: LayoutDashboard },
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
export function NextStepFooter({ currentPage, prefer, prompt = 'What would you like to do next?' }: NextStepFooterProps) {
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
      <p className="eyebrow mb-3" style={{ color: '#4a7c6a' }}>Next step</p>
      <p className="text-sm text-foreground/85 mb-4">{prompt}</p>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {items.map(({ key, label, to, Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => navigate(to)}
            className="group flex items-center justify-between gap-3 rounded-xl border-[1.5px] border-card-border bg-card px-4 py-3 text-left text-sm font-medium text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors"
          >
            <span className="inline-flex items-center gap-2.5">
              <Icon className="h-4 w-4 text-primary" />
              {label}
            </span>
            <ArrowRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
          </button>
        ))}
      </div>
    </section>
  );
}
