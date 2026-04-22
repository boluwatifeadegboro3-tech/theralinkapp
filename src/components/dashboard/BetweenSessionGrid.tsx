import { Link } from 'react-router-dom';
import { BookOpen, Wind, MessageCircle, Wrench } from 'lucide-react';

const TILES = [
  {
    id: 'journal',
    icon: BookOpen,
    label: 'Journal',
    description: 'Reflect & view past entries',
    to: '/journal',
  },
  {
    id: 'regulate',
    icon: Wind,
    label: 'Regulate emotions',
    description: 'Breathing & grounding',
    to: '/emergency-calm',
  },
  {
    id: 'thera',
    icon: MessageCircle,
    label: 'Chat with Thera',
    description: '24/7 AI companion',
    to: '/support-chat',
  },
  {
    id: 'tools',
    icon: Wrench,
    label: 'Therapeutic Tools',
    description: 'Evidence-based exercises',
    to: '/tools',
  },
];

export function BetweenSessionGrid() {
  return (
    <section>
      <p className="eyebrow mb-4">Between-session support</p>
      <div className="grid grid-cols-2 gap-3">
        {TILES.map((t) => {
          const Icon = t.icon;
          return (
            <Link
              key={t.id}
              to={t.to}
              className="group relative rounded-[18px] bg-card border-[1.5px] border-card-border p-4 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md overflow-hidden"
            >
              {/* Top edge accent on hover */}
              <span className="absolute inset-x-0 top-0 h-px bg-primary opacity-0 group-hover:opacity-100 transition-opacity" />
              <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:bg-primary/20 transition-colors">
                <Icon className="h-4 w-4" />
              </div>
              <p className="font-display text-base font-normal text-foreground leading-tight">
                {t.label}
              </p>
              <p className="text-xs text-muted-foreground mt-1 leading-snug">
                {t.description}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
