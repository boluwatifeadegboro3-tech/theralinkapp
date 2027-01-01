import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

const s = vi.hoisted(() => ({ days: [] as unknown[], goals: [] as unknown[], error: null as unknown }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' } }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { from: (table: string) => {
  const q: Record<string, unknown> = { then: (ok: (v: unknown) => unknown) => Promise.resolve(table === 'stability_sprint_progress' ? { data: s.days, error: s.error } : { data: table === 'wellbeing_goals' ? s.goals : [], error: null }).then(ok) };
  for (const m of ['select', 'eq', 'order', 'limit']) q[m] = () => q;
  return q;
} } }));
import { GuideReflectionsSection } from '../GuideReflectionsSection';

beforeEach(() => { s.days = []; s.goals = []; s.error = null; });

describe('Reflections in History', () => {
  it('keeps what people wrote in the removed week, and skips days with nothing written', async () => {
    s.days = [
      { id: 'a', day_number: 1, reflection_notes: 'My sister and the money.', completed_at: '2026-11-02T10:00:00Z' },
      { id: 'b', day_number: 2, reflection_notes: null, completed_at: '2026-11-03T10:00:00Z' },
    ];
    const { container } = render(<GuideReflectionsSection />);
    expect(await screen.findByText('My sister and the money.')).toBeInTheDocument();
    expect(screen.getByText('Say what is actually going on')).toBeInTheDocument();
    expect(screen.queryByText('A plan for the hardest moment')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('keeps the goals people set, with what they wrote about them', async () => {
    s.goals = [{ id: 'g', statement: 'Sleep better most nights', context: 'I work late.', review_note: 'Phone out of the room helped.', started_on: '2026-10-01' }];
    const { container } = render(<GuideReflectionsSection />);
    expect(await screen.findByText('Sleep better most nights')).toBeInTheDocument();
    expect(screen.getByText('Phone out of the room helped.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('says so when it could not be read', async () => {
    s.error = { message: 'down' };
    render(<GuideReflectionsSection />);
    expect(await screen.findByRole('button', { name: /try again/i }, { timeout: 8000 })).toBeInTheDocument();
  }, 10000);
});
