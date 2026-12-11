import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { OrgInsightsTab } from '../OrgInsightsTab';

const weeks = [0, 1, 2, 3].map((i) => ({
  week_start: `2026-11-${String(2 + i * 7).padStart(2, '0')}`,
  active_members: 3 + i, check_ins: 5 + i, avg_mood: i > 1 ? 6.5 : null, avg_stress: i > 1 ? 4 : null, avg_sleep: null, tools_completed: i,
}));

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { rpc: () => Promise.resolve({ data: weeks, error: null }) },
}));

const base = {
  totalMembers: 8, averageMoodScore: 6, averageStressScore: 4,
  wellBeingDistribution: { good: 50, moderate: 30, low: 20 },
  engagementRate: 40, assessmentCompletionRate: 25, checkInsThisWeek: 8, modulesCompletedThisWeek: 2,
};

describe('OrgInsightsTab', () => {
  it('hides wellbeing below 5 people, with no axe violations', async () => {
    const { container } = render(<OrgInsightsTab organizationId="o1" organizationName="Northwind" isAdmin memberCount={8} analytics={{ ...base, peopleWithWellbeing: 2 }} />);
    expect(await screen.findByText('Not enough people yet')).toBeInTheDocument();
    expect(screen.queryByText('Doing well')).not.toBeInTheDocument();
    expect(screen.getByText('This week: 6 of 8')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows the wellbeing split once 5 or more people take part, with no axe violations', async () => {
    const { container } = render(<OrgInsightsTab organizationId="o1" organizationName="Northwind" isAdmin memberCount={8} analytics={{ ...base, peopleWithWellbeing: 6 }} />);
    expect(await screen.findByText('Doing well')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Download report/ })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
