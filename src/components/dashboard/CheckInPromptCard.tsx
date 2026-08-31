import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const MOODS = [
  { emoji: '😔', value: 2, label: 'Low' },
  { emoji: '😕', value: 4, label: 'Down' },
  { emoji: '😐', value: 6, label: 'Okay' },
  { emoji: '🙂', value: 8, label: 'Good' },
  { emoji: '😊', value: 10, label: 'Great' },
];

interface CheckInPromptCardProps {
  todayCheckedIn?: boolean;
}

export function CheckInPromptCard({ todayCheckedIn = false }: CheckInPromptCardProps) {
  const navigate = useNavigate();

  const handleMood = (value: number) => {
    navigate(`/check-in?mood=${value}`);
  };

  const headlineLead = todayCheckedIn ? 'Add another' : 'How are you feeling';
  const headlineItalic = todayCheckedIn ? 'reflection?' : 'right now?';
  const ctaLabel = todayCheckedIn ? 'Add a reflection' : 'Start check in';

  return (
    <div
      className="rounded-[20px] p-6 md:p-7 text-cream"
      style={{ background: 'hsl(var(--forest))' }}
    >
      <h2 className="font-display font-light text-[26px] md:text-[28px] leading-[1.15] tracking-tight">
        {headlineLead}{' '}
        <em className="font-display italic" style={{ color: '#b8975a' }}>
          {headlineItalic}
        </em>
      </h2>

      <div className="mt-5 grid grid-cols-5 gap-2">
        {MOODS.map((m) => (
          <button
            key={m.value}
            onClick={() => handleMood(m.value)}
            aria-label={m.label}
            className="aspect-square rounded-2xl flex items-center justify-center text-2xl bg-white/[0.06] hover:bg-white/[0.12] transition-colors border border-white/[0.08]"
          >
            {m.emoji}
          </button>
        ))}
      </div>

      <button
        onClick={() => navigate('/check-in')}
        className="mt-5 w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-primary text-primary-foreground text-sm font-medium font-sans hover:bg-primary/90 transition-colors"
      >
        {ctaLabel}
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
