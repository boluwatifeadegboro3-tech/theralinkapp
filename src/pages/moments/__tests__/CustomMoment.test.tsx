import { describe, expect, it, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'custom-test' }, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { functions: { invoke } } }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/components/moments/MomentChrome', () => ({ MomentChrome: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock('@/components/moments/GuidedStepsMoment', () => ({
  GuidedStepsMoment: ({ resumeTitle, steps }: { resumeTitle: string; steps: { label: string }[] }) => (
    <main><h1>{resumeTitle}</h1><ol>{steps.map((s) => <li key={s.label}>{s.label}</li>)}</ol></main>
  ),
}));

import CustomMoment from '@/pages/moments/CustomMoment';

describe('Make your own Moment', () => {
  beforeEach(() => { invoke.mockReset(); sessionStorage.clear(); });

  it('asks what is going on, then shows the built steps', async () => {
    invoke.mockResolvedValue({ data: { title: 'Landlord notice', steps: [
      { kind: 'choice', label: 'What worries you most?', body: 'Pick any.', options: ['Money', 'Finding a place'] },
      { kind: 'write', label: 'Your first call', body: 'Who can you ask today?' },
      { kind: 'do', label: 'Check your contract', body: 'Find the notice period.' },
    ] } });
    const { container } = render(<CustomMoment />);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.change(screen.getByLabelText(/what's going on/i), { target: { value: 'My landlord wants me out by Friday' } });
    fireEvent.click(screen.getByRole('button', { name: /make my steps/i }));
    expect(await screen.findByRole('heading', { name: 'Landlord notice' })).toBeInTheDocument();
    expect(screen.getByText('Your first call')).toBeInTheDocument();
  });

  it('shows a Moment that already fits while they write', async () => {
    const { container } = render(<CustomMoment />);
    fireEvent.change(screen.getByLabelText(/what's going on/i), { target: { value: 'my girlfriend dumped me' } });
    expect(screen.getByRole('link', { name: /after a breakup/i })).toHaveAttribute('href', '/moments/heartbreak?from=moment_finder');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('uses steps for their situation when the function cannot help', async () => {
    invoke.mockRejectedValue(new Error('offline'));
    render(<CustomMoment />);
    fireEvent.change(screen.getByLabelText(/what's going on/i), { target: { value: 'Too much at work' } });
    fireEvent.click(screen.getByRole('button', { name: /make my steps/i }));
    expect(await screen.findByText('What is happening at work?')).toBeInTheDocument();
  });

  it('points to human help instead of steps when someone may not be safe', async () => {
    const { container } = render(<CustomMoment />);
    fireEvent.change(screen.getByLabelText(/what's going on/i), { target: { value: 'I want to kill myself' } });
    fireEvent.click(screen.getByRole('button', { name: /make my steps/i }));
    await waitFor(() => expect(screen.getByRole('link', { name: /get help now/i })).toHaveAttribute('href', '/get-help'));
    expect(invoke).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });
});
