import { Link } from 'react-router-dom';
import { Wind, MessageCircle, Wrench, Search, Users, Book, Layers, ClipboardCheck, History, Moon, Snowflake, NotebookPen, Brain } from 'lucide-react';

const TILES = [
  {
    id: 'check-in',
    icon: ClipboardCheck,
    label: 'Check in',
    description: 'Log how you are right now',
    to: '/check-in',
  },
  {
    id: 'check-in-history',
    icon: History,
    label: 'Check-in history',
    description: 'Look back at past check ins',
    to: '/journal',
  },
  {
    id: 'journal',
    icon: NotebookPen,
    label: 'Journal',
    description: "Write whatever's on your mind",
    to: '/journal/new',
  },
  {
    id: 'evening-ritual',
    icon: Moon,
    label: 'Close the day',
    description: '2-minute evening ritual',
    to: '/ritual/evening',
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
    id: 'memory',
    icon: Brain,
    label: 'What Thera remembers',
    description: 'Themes and moments carried across your check-ins',
    to: '/memory',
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
    <section id="everyday-support" style={{ scrollMarginTop: '80px' }}>
      {!hideHeader && <p className="eyebrow mb-4">Everyday support</p>}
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
