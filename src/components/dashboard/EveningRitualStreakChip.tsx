import { Link } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { useEveningRitualStreak } from '@/hooks/useEveningRitualStreak';
import { Moon, Flame } from 'lucide-react';

export function EveningRitualStreakChip() {
  const { user } = useAuth();
  const { streak, didToday, loading } = useEveningRitualStreak(user?.id);

  if (loading) return null;

  const showFlame = streak >= 3;

  return (
    <Link
      to="/ritual/evening"
      className="inline-flex items-center gap-2 rounded-full border border-card-border bg-card/60 px-3 py-1.5 text-xs font-medium text-foreground hover:border-primary/40 transition-colors"
    >
      <Moon className="h-3.5 w-3.5 text-primary" />
      <span className="text-muted-foreground">Evening ritual</span>
      {streak > 0 ? (
        <span className="flex items-center gap-1 text-foreground">
          {showFlame && <Flame className="h-3 w-3 text-primary" />}
          {streak}d
        </span>
      ) : (
        <span className="text-foreground">Start tonight</span>
      )}
      {!didToday && streak > 0 && (
        <span className="text-[10px] text-muted-foreground">· due tonight</span>
      )}
    </Link>
  );
}
