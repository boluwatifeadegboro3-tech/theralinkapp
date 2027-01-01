import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/test-utils';
import { FeelNow } from '../FeelNow';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: () => ({ insert: () => Promise.resolve({ error: null }) }), auth: { getSession: () => Promise.resolve({ data: { session: null } }), onAuthStateChange: () => ({ data: { subscription: { unsubscribe() {} } } }) } },
}));

describe('how someone feels after the last thing', () => {
  it.each([['Better', /good to hear/], ['About the same', /all right/], ['Worse', /leave it there/]] as const)('%s has its own way on', async (answer, title) => {
    const { container } = render(<FeelNow userId="u1" onLeave={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: answer }));
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    if (answer === 'Worse') expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });
});
