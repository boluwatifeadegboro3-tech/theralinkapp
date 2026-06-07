import { Link } from 'react-router-dom';
import { BookOpen, Wind, MessageCircle, Wrench, Search, Users, Book, Layers, Brain, Moon, Snowflake } from 'lucide-react';

const TILES = [
  {
    id: 'memory',
    icon: Brain,
    label: 'Your memory',
    description: 'Themes, reflections, where you are',
    to: '/memory',
  },
  {
    id: 'evening-ritual',
    icon: Moon,
    label: 'Close the day',
    description: '2-minute evening ritual',
    to: '/ritual/evening',
  },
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
    id: 'cold-reset',
    icon: Snowflake,
    label: 'Cold reset',
    description: '30-second physiological reset',
    to: '/tools/cold-reset',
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
    label: 'Toolkit · Tools',
    description: 'Evidence-based exercises',
    to: '/tools',
  },
  {
    id: 'find-therapist',
    icon: Search,
    label: 'Find a Therapist',
    description: 'Browse vetted professionals',
    to: '/therapists',
  },
  {
    id: 'circles',
    icon: Users,
    label: 'Support Circles',
    description: 'Connect with others going through the same thing',
    to: '/circles',
  },
  {
    id: 'skills',
    icon: Book,
    label: 'Toolkit · Skills',
    description: 'Bite-sized coping skills',
    to: '/skill-library',
  },
  {
    id: 'library',
    icon: Layers,
    label: 'Library',
    description: 'Reads & longer programs, on demand.',
    to: '/library',
  },
];

interface BetweenSessionGridProps {
  limit?: number;
  hideHeader?: boolean;
}

export function BetweenSessionGrid({ limit, hideHeader = false }: BetweenSessionGridProps = {}) {
  const visible = typeof limit === 'number' ? TILES.slice(0, limit) : TILES;
  return (
    <section>
      {!hideHeader && <p className="eyebrow mb-4">Between-session support</p>}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {visible.map((t) => {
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

BetweenSessionGrid.total = TILES.length;
