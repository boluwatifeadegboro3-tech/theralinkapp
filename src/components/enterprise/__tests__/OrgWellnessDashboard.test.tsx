import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@/test/test-utils';
vi.mock('recharts', () => ({ ResponsiveContainer: () => null, XAxis: () => null, YAxis: () => null, Tooltip: () => null, BarChart: () => null, Bar: () => null, Cell: () => null }));
import { OrgWellnessDashboard } from '../OrgWellnessDashboard';

describe('organisation report evidence', () => {
  it('never generates random history from a single aggregate mood value', () => {
    const random = vi.spyOn(Math, 'random');
    render(<OrgWellnessDashboard memberCount={8} organizationName="Practice" analytics={{ totalMembers: 8, averageMoodScore: 6.2, averageStressScore: 4.1, wellBeingDistribution: { good: 50, moderate: 50, low: 0 }, engagementRate: 50, assessmentCompletionRate: 25, moodTrend: 'stable', checkInsThisWeek: 12, modulesCompletedThisWeek: 3 }} />);
    expect(screen.getByText('6.2/10')).toBeInTheDocument();
    expect(random).not.toHaveBeenCalled();
    random.mockRestore();
  });
});