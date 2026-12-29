import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { InvitedStep } from '../InvitedStep';

describe('InvitedStep', () => {
  it('names the therapist and says the person stays in control', async () => {
    const { container } = render(<InvitedStep therapistName="Dr. Amara Cole" />);
    expect(screen.getByRole('heading', { name: "You'll be connected with Dr. Amara Cole" })).toBeInTheDocument();
    expect(screen.getByText('This happens when you create your account.')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(['You choose what they see.', 'You can disconnect at any time.']);
    expect(await axe(container)).toHaveNoViolations();
  });
});
