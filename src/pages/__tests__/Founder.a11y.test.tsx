import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FOUNDER_EMAIL } from '@/config/founder';
import Founder from '../Founder';

const { rpc, auth } = vi.hoisted(() => ({ rpc: vi.fn(), auth: { user: { id: 'f', email: '' }, loading: false } }));
vi.mock('@/lib/auth', async (original) => ({ ...(await original<object>()), useAuth: () => auth }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc, functions: { invoke: vi.fn().mockResolvedValue({ data: {}, error: null }) } } }));

const person = { user_id: 'p1', name: 'Jordan', email: 'jordan@example.com', signed_up: null, last_active_at: null, usage_frequency: 'Daily', checkins_total: 3, moments_total: 1, moments_kinds: ['anxious'], ai_conversations: 0, therapist_connected: false, source: 'google', activated: true };
const data = {
  generated_at: '', header_health: { status: 'green', sentence: '' },
  quick_stats: { therapist_signups: { current: 3, prev: 2 }, client_signups: { current: 18, prev: 12 }, activated_therapists: 9, activated_clients: 41, live_pairs: 1, active_users_wow: { current: 64, prev: 51 } },
  acquisition: { new_this_week: { therapists: 3, clients: 18 }, source_breakdown: [{ source: 'google', count: 11 }], daily_signups_14d: [{ date: '2026-12-20', therapists: 1, clients: 2 }], three_week_comparison: { this_week: 21, last_week: 14, prior_week: 11 } },
  therapists: [], clients: [person],
  engagement: { checkins_this_week: 8, checkins_prev_week: 7, moments_breakdown: [], ai_conversations_this_week: 4, digests_opened_this_week: 1, focus_areas_updated_this_week: 1, voice_notes_this_week: 0 },
  pairs: [{ therapist_name: 'Leo', client_name: 'Jordan', connected_at: null, last_checkin_shared: null, last_digest_at: null, status: 'Stalled' }],
  retention: { day7_return: { numerator: 21, denominator: 40 }, day30_return: { numerator: 0, denominator: 0 }, never_returned: 6, at_risk: [] },
  focus_areas_ranked: [{ focus: 'sleep', count: 4 }], section_insights: {}, action_prompts: ['Write to two therapists.'],
};

describe('Founder', () => {
  beforeEach(() => {
    auth.user = { id: 'f', email: FOUNDER_EMAIL };
    rpc.mockReset().mockResolvedValue({ data, error: null });
  });

  it('opens on the week, with the rest behind rows', async () => {
    const { container } = render(<Founder />);
    expect(await screen.findByRole('heading', { name: 'A steady week' })).toBeInTheDocument();
    expect(screen.getByText('More people joined than last week.')).toBeInTheDocument();
    expect(screen.getByText('Write to two therapists.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['How people found you', 'What people use', 'Who comes back', 'Therapists and their clients', 'Everyone who joined'])('%s opens on its own page', async (name) => {
    const { container } = render(<Founder />);
    fireEvent.click(await screen.findByRole('button', { name: new RegExp(name) }));
    expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('lists where each person stopped signing up', async () => {
    rpc.mockImplementation((name: string) => Promise.resolve({ error: null, data: name === 'founder_signup_journeys' ? {
      generated_at: '', pre_signup: { window_days: 30, signup_started: 9, signup_completed: 6, dropped_off: 3 },
      therapist_steps: ['Account', 'Approved'], client_steps: ['Account', 'First check-in'], therapists: [],
      clients: [{ user_id: 'p1', name: 'Jordan', email: null, signed_up_at: null, last_active_at: null, furthest_step: 1, steps: [true, false] }],
    } : data }));
    const { container } = render(<Founder />);
    fireEvent.click(await screen.findByRole('button', { name: 'Where people stop signing up' }));
    expect(await screen.findByText(/Got to: Account \(1 of 2\)/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('never shows zeros online when the count could not be read', async () => {
    rpc.mockImplementation((name: string) => Promise.resolve(name === 'founder_live_users' ? { data: null, error: { message: 'no' } } : { data, error: null }));
    render(<Founder />);
    fireEvent.click(await screen.findByRole('button', { name: 'Online now' }));
    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.queryByText('0')).toBeNull();
  });

  it('says so when the numbers could not be read', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'no' } });
    render(<Founder />);
    expect(await screen.findByRole('alert')).toBeInTheDocument();
  });

  it('never asks for the numbers for anyone else', () => {
    auth.user = { id: 'x', email: 'someone@example.com' };
    render(<Founder />);
    expect(rpc).not.toHaveBeenCalledWith('founder_dashboard_data');
  });
});
