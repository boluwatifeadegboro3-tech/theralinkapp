import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { OrgDashboard } from '../OrgDashboard';

const base = { totalMembers: 8, averageMoodScore: 5, averageStressScore: 4, wellBeingDistribution: { good: 40, moderate: 40, low: 20 }, engagementRate: 13, assessmentCompletionRate: 13, moodTrend: 'stable' as const, checkInsThisWeek: 7, modulesCompletedThisWeek: 0 };
const org = { id: 'o', name: 'Northwind', type: 'employer' };

describe('OrgDashboard', () => {
  it('hides wellbeing and averages for fewer than five people', async () => {
    const { container } = render(<OrgDashboard organization={org} memberCount={8} license={null} analytics={{ ...base, peopleCheckedIn: 1, peopleWithWellbeing: 1 }} />);
    expect(screen.getByText('Not enough check-ins yet')).toBeInTheDocument();
    expect(screen.queryByText(/Average mood/)).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('shows the split once the group is big enough', async () => {
    const { container } = render(<OrgDashboard organization={org} memberCount={8} license={null} analytics={{ ...base, peopleCheckedIn: 6, peopleWithWellbeing: 6 }} />);
    expect(screen.getAllByText('40%', { selector: 'dd' })).toHaveLength(2);
    expect(screen.getByText(/Average mood/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
