import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useTodaysFocus } from '@/hooks/useTodaysFocus';

export function TodaysFocusCard() {
  const navigate = useNavigate();
  const { focus } = useTodaysFocus();
  if (!focus) return null;

  return (
    <button
      type="button"
      onClick={() => navigate(focus.to)}
      className="w-full text-left rounded-2xl p-5 border-[1.5px] border-primary/20 hover:border-primary/35 transition-colors"
      style={{ background: 'linear-gradient(135deg, #f5ede8 0%, #f0faf4 100%)' }}
      aria-label={`${focus.eyebrow}: ${focus.cta}`}
    >
      <p className="eyebrow mb-1.5" style={{ color: '#4a7c6a' }}>{focus.eyebrow}</p>
      <p className="font-display font-light text-lg text-foreground leading-snug mb-3">
        {focus.message}
      </p>
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        {focus.cta}
        <ArrowRight className="h-4 w-4" />
      </span>
    </button>
  );
}
