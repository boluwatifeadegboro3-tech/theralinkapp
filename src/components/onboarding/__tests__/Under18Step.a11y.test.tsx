import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { YOUNG_PEOPLE_LINES } from '@/config/youngPeopleLines';
import { telHref } from '@/lib/crisisDirectory';
import { supabase } from '@/integrations/supabase/client';
import * as crisis from '@/config/crisisResources';
import { Under18Step } from '../Under18Step';

const stored = (data: unknown) => vi.spyOn(supabase, 'from').mockReturnValue({
  select: () => ({ returns: () => Promise.resolve({ data, error: null }) }),
} as never);

describe('Under18Step', () => {
  beforeEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

  it("shows the young people's line and the emergency number for the chosen country", async () => {
    localStorage.setItem('theralink_crisis_country', 'GB');
    const { container } = render(<Under18Step />);
    expect(screen.getByRole('heading', { name: 'You deserve real support' })).toHaveFocus();
    expect(screen.getByRole('link', { name: /Childline 0800 1111 Free, day or night/ })).toHaveAttribute('href', 'tel:08001111');
    expect(screen.getByRole('link', { name: /Emergency services 999/ })).toHaveAttribute('href', 'tel:999');
    expect(screen.getByRole('link', { name: 'More help, or change country' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it("uses the country's stored helplines when it has no young people's line", async () => {
    localStorage.setItem('theralink_crisis_country', 'GH');
    stored([
      { id: '1', country: 'Ghana', title: 'A helpline', description: 'Weekdays only.', phone: '0800 123', url: null, is_global: false },
      { id: '2', country: 'Kenya', title: 'Elsewhere', description: null, phone: '1', url: null, is_global: false },
    ]);
    render(<Under18Step />);
    expect(await screen.findByRole('link', { name: /A helpline 0800 123 Weekdays only\./ })).toBeInTheDocument();
    expect(screen.queryByText('Elsewhere')).toBeNull();
    expect(screen.queryByText('Free, day or night')).toBeNull();
  });

  it('opens the help page when the country is not known', async () => {
    vi.spyOn(crisis, 'suggestCountryCode').mockReturnValue(null);
    const { container } = render(<Under18Step />);
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('holds only numbers that can be dialled, each with a source', () => {
    for (const line of Object.values(YOUNG_PEOPLE_LINES)) {
      expect(telHref(line.phone)).toMatch(/^tel:\d{3,}$/);
      expect(line.source).toMatch(/^https:\/\//);
    }
  });
});
