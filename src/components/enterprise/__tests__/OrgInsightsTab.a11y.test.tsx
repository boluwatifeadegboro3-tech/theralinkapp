import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { OrgInsightsTab } from '../OrgInsightsTab';

const weeks = [0, 1, 2, 3].map((i) => ({
  week_start: `2026-11-${String(2 + i * 7).padStart(2, '0')}`,
  active_members: 3 + i, check_ins: 5 + i, avg_mood: i > 1 ? 6.5 : null, avg_stress: i > 1 ? 4 : null, avg_sleep: null, tools_completed: i,
}));

const teams = [
  { department_id: 'd1', name: 'Nursing', members: 12, active: 6 },
  { department_id: 'd2', name: 'Pharmacy', members: 3, active: null },
];

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: (fn: string) => Promise.resolve({ data: fn === 'org_team_activity' ? teams : weeks, error: null }) },
}));

const base = {
  totalMembers: 8, averageMoodScore: 6, averageStressScore: 4,
  wellBeingDistribution: { good: 50, moderate: 30, low: 20 },
  engagementRate: 40, assessmentCompletionRate: 25, checkInsThisWeek: 8, modulesCompletedThisWeek: 2,
};

describe('OrgInsightsTab', () => {
  it('hides wellbeing below 5 people, with no axe violations', async () => {
    const { container } = render(<OrgInsightsTab organizationId="o1" organizationName="Northwind" isAdmin memberCount={8} analytics={{ ...base, peopleWithWellbeing: 2 }} />);
    expect(await screen.findByText('Wellbeing shows once 5 people take part')).toBeInTheDocument();
    expect(screen.getByText('2 of 5 so far. This keeps anyone from being singled out.')).toBeInTheDocument();
    expect(screen.queryByText('Doing well')).not.toBeInTheDocument();
    expect(screen.getByText('of 8 · 75%')).toBeInTheDocument();
    expect(screen.getByText('Up from 3 to 5 over 3 weeks')).toBeInTheDocument();
    expect(await screen.findByText('50% active')).toBeInTheDocument();
    expect(screen.getByText('Too small to show (under 5 people)')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the wellbeing split once 5 or more people take part, with no axe violations', async () => {
    const onInvite = vi.fn();
    const { container } = render(<OrgInsightsTab organizationId="o1" organizationName="Northwind" isAdmin memberCount={8} seatCount={50} freeSeats={32} onInvite={onInvite} analytics={{ ...base, peopleWithWellbeing: 6 }} />);
    expect(await screen.findByText('Doing well')).toBeInTheDocument();
    expect(screen.getByText('of 50 · 12%')).toBeInTheDocument();
    expect(screen.getByText('32 seats not used')).toBeInTheDocument();
    screen.getByRole('button', { name: /Invite/ }).click();
    expect(onInvite).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: '8 wks' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /Download report/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
