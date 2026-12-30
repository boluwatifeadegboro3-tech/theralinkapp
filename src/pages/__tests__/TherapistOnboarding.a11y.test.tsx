import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { GUEST_THERAPIST_DRAFT_KEY } from '@/lib/guestTherapistOnboarding';

vi.mock('@/lib/auth', async (original) => ({ ...(await original<object>()), useAuth: () => ({ user: null, profile: null, loading: false, refreshProfile: vi.fn() }) }));

import TherapistOnboarding from '../TherapistOnboarding';

const open = (step: number, answers = {}) => {
  localStorage.setItem(GUEST_THERAPIST_DRAFT_KEY, JSON.stringify({ version: 2, savedAt: Date.now() - 1000, step, answers }));
  return render(<TherapistOnboarding />);
};

describe('therapist application', () => {
  beforeEach(() => localStorage.clear());

  it('asks how clients see them on its own page', async () => {
    const { container } = open(3, { title: 'Dr', name: 'Ada Mensah' });
    expect(await screen.findByRole('heading', { level: 1, name: 'How clients see you' })).toBeInTheDocument();
    expect(screen.getByText('Step 3 of 7')).toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Your name' })).toHaveValue('Dr Ada Mensah');
    fireEvent.click(screen.getByRole('button', { name: 'Add your pronouns' }));
    expect(screen.getByRole('textbox', { name: 'Pronouns' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('asks who they help, with the areas folded into groups', async () => {
    const { container } = open(4, { focusAreas: ['Grief & loss'] });
    expect(await screen.findByRole('button', { name: 'Trauma and loss Grief & loss' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('button', { name: 'French' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Add another' }));
    fireEvent.click(screen.getByRole('button', { name: 'French' }));
    expect(screen.getByRole('button', { name: 'French' })).toHaveAttribute('aria-pressed', 'true');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('lists the six pages on the last one, each opening its page', async () => {
    const { container } = open(7);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(await screen.findByRole('button', { name: /^Who you help: needed/ }));
    expect(await screen.findByText('What you help with')).toBeInTheDocument();
  });
});
