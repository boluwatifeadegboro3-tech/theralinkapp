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
import { toCrisisPlan, writeLocalCrisisPlan } from '@/lib/crisisPlan';

describe('Get help page', () => {
  beforeEach(() => { localStorage.clear(); });

  it('puts the chosen country first, with its helpline ready to call', async () => {
    localStorage.setItem('theralink_crisis_country', 'NG');
    const { container } = render(<GetHelp />);
    expect(await screen.findByRole('link', { name: /call 112/i })).toHaveAttribute('href', 'tel:112');
    expect(document.querySelectorAll('a[href="tel:112"]:not(details a)')).toHaveLength(1);
    expect(await screen.findByText('SURPIN')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /800 078 7746/ })).toHaveAttribute('href', 'tel:+2348000787746');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('lists helplines straight after the emergency number, and lets the country be changed', async () => {
    localStorage.setItem('theralink_crisis_country', 'GB');
    const { container } = render(<GetHelp />);
    const samaritans = await screen.findByRole('link', { name: 'Call 116 123' });
    expect(samaritans).toHaveAttribute('href', 'tel:116123');
    expect(screen.getByRole('link', { name: 'Text 85258' })).toHaveAttribute('href', 'sms:85258');
    expect(document.querySelectorAll('a[href="tel:999"]')).toHaveLength(1);
    expect(screen.queryByRole('searchbox')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Change country' }));
    const search = screen.getByRole('searchbox', { name: 'Choose your country to see relevant support' });
    expect(search).toHaveFocus();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.change(search, { target: { value: 'United States' } });
    fireEvent.click(screen.getByRole('button', { name: 'United States' }));
    expect(await screen.findByRole('link', { name: /call 911/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Call 988' })).toHaveAttribute('href', 'tel:988');
    expect(screen.getByRole('button', { name: 'Change country' })).toHaveFocus();
  });

  it('keeps a safety plan already made one tap away, above the helplines', async () => {
    localStorage.setItem('theralink_crisis_country', 'GB');
    const plan = { ...toCrisisPlan({}), supportContacts: [{ name: 'Mum', phone: '07700 900123' }] };
    writeLocalCrisisPlan('u1', plan, true);
    auth.value = { user: { id: 'u1' }, profile: null };
    const { container } = render(<GetHelp />);
    const mine = await screen.findByText('My safety plan');
    expect(mine.compareDocumentPosition(screen.getByText('Samaritans')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(mine);
    expect(screen.getByRole('link', { name: /Call Mum/ })).toHaveAttribute('href', 'tel:07700900123');
    expect(await axe(container)).toHaveNoViolations();
    auth.value = { user: null, profile: null };
  });

  it('keeps every emergency number visible until a country is chosen', async () => {
    render(<GetHelp />);
    for (const n of ['112', '911', '999', '000']) expect(document.querySelector(`a[href="tel:${n}"]`)).not.toBeNull();
    fireEvent.click(await screen.findByText('Ghana'));
    expect(await screen.findByRole('link', { name: /Mental Health Authority on/ })).toHaveAttribute('href', 'tel:0800678678');
  });
});
