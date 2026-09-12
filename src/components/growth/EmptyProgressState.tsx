import { useNavigate } from 'react-router-dom';

const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';
const FOREST = 'hsl(var(--forest))';
const CARD = { background: 'hsl(var(--card))', border: '1px solid hsl(var(--card-border))' };

/**
 * What a brand-new person sees. No fake numbers, no empty charts — just the
 * one thing that starts everything off.
 */
export function EmptyProgressState() {
  const navigate = useNavigate();
  return (
    <div className="rounded-2xl p-6 text-center" style={CARD}>
      <p className="text-[20px] font-semibold leading-snug" style={{ color: INK }}>
        Your progress starts with one check-in
      </p>
      <p className="text-[13.5px] mt-2 leading-relaxed" style={{ color: INK_SOFT }}>
        There is nothing to show yet, and that is completely fine. Once you have a few check-ins, this page
        fills in on its own: how your mood and stress move, what tends to help you, and how far you have come.
      </p>
      <button
        type="button"
        onClick={() => navigate('/check-in')}
        className="mt-4 rounded-full px-5 py-2.5 text-[13.5px] font-medium"
        style={{ background: FOREST, color: '#fff' }}
      >
        Do your first check-in
      </button>
    </div>
  );
}
