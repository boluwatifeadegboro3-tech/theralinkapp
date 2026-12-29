import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@/test/test-utils';
import { setCheckInReturn } from '@/lib/checkin/planReturn';
import { ResumeCheckInBanner, setActiveCheckInPlan } from '../ResumeCheckInBanner';

describe('Back to your check-in plan', () => {
  beforeEach(() => { sessionStorage.clear(); setActiveCheckInPlan('c1'); setCheckInReturn('c1', 'breathe_now', '/emergency-calm?start=breathing'); });

  it('stays out of the way on the step they opened', () => {
    render(<ResumeCheckInBanner />, { initialEntries: ['/emergency-calm'] });
    expect(screen.queryByRole('button', { name: /check-in plan/ })).toBeNull();
  });

  it('is there on any other screen', () => {
    render(<ResumeCheckInBanner />, { initialEntries: ['/library'] });
    expect(screen.getByRole('button', { name: /check-in plan/ })).toBeInTheDocument();
  });
});
