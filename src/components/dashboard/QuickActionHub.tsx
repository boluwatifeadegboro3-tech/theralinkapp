import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Wind, Brain, MessageCircle, AlertTriangle } from 'lucide-react';

interface QuickAction {
  id: string;
  icon: React.ElementType;
  labelKey: string;
  link: string;
  color: string;
  bgColor: string;
}

const quickActions: QuickAction[] = [
  {
    id: 'anxious',
    icon: Brain,
    labelKey: 'quickActions.anxious',
    link: '/emergency-calm?start=grounding',
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
  },
  {
    id: 'stressed',
    icon: Wind,
    labelKey: 'quickActions.stressed',
    link: '/emergency-calm?start=breathing',
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-500/10',
  },
  {
    id: 'sad',
    icon: MessageCircle,
    labelKey: 'quickActions.sad',
    link: '/support-chat',
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
  },
  {
    id: 'spiraling',
    icon: AlertTriangle,
    labelKey: 'quickActions.spiraling',
    link: '/emergency-calm',
    color: 'text-rose-500',
    bgColor: 'bg-rose-500/10',
  },
];

export function QuickActionHub() {
  const { t } = useTranslation('dashboard');
  const [dismissed, setDismissed] = useState(() => {
    return sessionStorage.getItem('theralink_quickhub_dismissed') === 'true';
  });

  if (dismissed) return null;

  return (
    <div className="mb-6">
      <p className="text-xs text-muted-foreground mb-2.5 px-0.5">How are you feeling right now?</p>
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {quickActions.map((action) => {
          const Icon = action.icon;
          return (
            <Link key={action.id} to={action.link} className="shrink-0">
              <div className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-border/40 bg-card hover:bg-accent/60 transition-colors cursor-pointer active:scale-[0.97] text-sm font-medium text-foreground`}>
                <div className={`w-5 h-5 rounded-full ${action.bgColor} flex items-center justify-center`}>
                  <Icon className={`h-3 w-3 ${action.color}`} />
                </div>
                {t(action.labelKey)}
              </div>
            </Link>
          );
        })}
        <button
          onClick={() => {
            sessionStorage.setItem('theralink_quickhub_dismissed', 'true');
            setDismissed(true);
          }}
          className="shrink-0 flex items-center px-3 py-2 rounded-full border border-border/30 text-xs text-muted-foreground hover:text-foreground hover:bg-accent/40 transition-colors"
          aria-label="Dismiss"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
