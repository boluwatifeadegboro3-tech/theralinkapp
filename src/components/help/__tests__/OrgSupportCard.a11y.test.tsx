import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    rpc: () => Promise.resolve({
      data: { organization_name: 'Northbridge Ltd', support_line_name: 'Health Assured', support_line_contact: '0800 030 5182', wellbeing_contact_name: 'Sam Okoro', wellbeing_contact_email: 'people@example.com' },
      error: null,
    }),
  },
}));

import { OrgSupportCard } from '../OrgSupportCard';

describe('OrgSupportCard', () => {
  it('shows the organisation support line and contact with no violations', async () => {
    const { container } = render(<OrgSupportCard enabled />);
    expect(await screen.findByText('Support from Northbridge Ltd')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /health assured/i })).toHaveAttribute('href', 'tel:08000305182');
    expect(screen.getByRole('link', { name: /sam okoro/i })).toHaveAttribute('href', 'mailto:people@example.com');
    expect(await axe(container)).toHaveNoViolations();
  });
});
