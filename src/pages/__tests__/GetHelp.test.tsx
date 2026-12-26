import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@/test/test-utils';
import { axe } from 'jest-axe';

const rows = [
  { id: '1', country: 'Nigeria', title: 'SURPIN', description: null, phone: '+234 806 210 6493', url: null, is_global: false },
  { id: '2', country: 'Ghana', title: 'Mental Health Authority', description: null, phone: '+233 302 662 626', url: null, is_global: false },
];
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ select: () => ({ order: () => Promise.resolve({ data: rows }) }) }) },
}));
const auth = vi.hoisted(() => ({ value: { user: null, profile: null } as { user: unknown; profile: unknown } }));
vi.mock('@/lib/auth', () => ({ useAuth: () => auth.value }));
vi.mock('@/lib/milestones', () => ({ fireMilestone: vi.fn() }));

import GetHelp from '../GetHelp';

describe('Get help page', () => {
  beforeEach(() => { localStorage.clear(); });

  it('puts the chosen country first, with its helpline ready to call', async () => {
    localStorage.setItem('theralink_crisis_country', 'NG');
    const { container } = render(<GetHelp />);
    expect(await screen.findByRole('link', { name: /call 112/i })).toHaveAttribute('href', 'tel:112');
    expect(document.querySelectorAll('a[href="tel:112"]:not(details a)')).toHaveLength(1);
    expect(await screen.findByText('Resources in Nigeria')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /800 078 7746/ })).toHaveAttribute('href', 'tel:+2348000787746');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps every emergency number visible until a country is chosen', async () => {
    render(<GetHelp />);
    for (const n of ['112', '911', '999', '000']) expect(document.querySelector(`a[href="tel:${n}"]`)).not.toBeNull();
    fireEvent.click(await screen.findByText('Ghana'));
    expect(await screen.findByRole('link', { name: /Mental Health Authority on/ })).toHaveAttribute('href', 'tel:0800678678');
  });
});
