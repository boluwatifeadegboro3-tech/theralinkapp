import { beforeEach, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, waitFor } from '@testing-library/react';
import { render, screen } from '@/test/test-utils';

const { rpc, insert } = vi.hoisted(() => ({ rpc: vi.fn(), insert: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc, from: () => ({ insert }) } }));
import { OrgInsightsChoice } from '../OrgInsightsChoice';

beforeEach(() => {
  rpc.mockResolvedValue({ data: { organization_name: 'Northbridge', allowed: true, left_out: false }, error: null });
  insert.mockReset().mockResolvedValue({ error: null });
});

it('lets someone leave themselves out', async () => {
  const { container } = render(<OrgInsightsChoice userId="u1" />);
  const toggle = await screen.findByRole('switch', { name: /Count me in the totals/ });
  expect(toggle).toBeChecked();
  expect(await axe(container)).toHaveNoViolations();
  fireEvent.click(toggle);
  await waitFor(() => expect(insert).toHaveBeenCalledWith({ user_id: 'u1' }));
  expect(toggle).not.toBeChecked();
});

it('puts the switch back when it did not save', async () => {
  insert.mockResolvedValue({ error: { code: 'x' } });
  render(<OrgInsightsChoice userId="u1" />);
  const toggle = await screen.findByRole('switch');
  fireEvent.click(toggle);
  await waitFor(() => expect(insert).toHaveBeenCalled());
  await waitFor(() => expect(toggle).toBeChecked());
});

it('is not shown when the organisation does not offer it', async () => {
  rpc.mockResolvedValue({ data: { organization_name: 'N', allowed: false, left_out: false }, error: null });
  const { container } = render(<OrgInsightsChoice userId="u1" />);
  await waitFor(() => expect(rpc).toHaveBeenCalled());
  expect(container.querySelector('[role=switch]')).toBeNull();
});
