import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { screen, fireEvent } from '@testing-library/react';

import { render } from '@/test/test-utils';
import { WhatYouGetBack } from '../WhatYouGetBack';

const response = {
  reflection: 'You miss easy, regular contact, not only one person.',
  stands_out: 'You miss easy, regular contact, not only one person.',
  worth_knowing: 'Worrying about being a bother is common, and usually wrong.',
  ready: { label: 'A message you could send', text: 'Hey, I was thinking of you. Fancy a call this week?' },
  this_week: 'Send one short message a day.',
  next_step: { label: 'Join a Circle', route: '/circles' },
  severity: 1,
};

describe('WhatYouGetBack accessibility', () => {
  it('has no violations with the full card, including the ready-to-use message', async () => {
    const { container } = render(<WhatYouGetBack response={response} loading={false} toolType="lonely_letter" />);
    expect(screen.getByText('A message you could send')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /edit/i }));
    expect(await axe(container)).toHaveNoViolations();
  });

  it('uses the fixed fallback when the AI gives only a short reply', async () => {
    const { container } = render(
      <WhatYouGetBack response={{ reflection: 'Thank you for writing this down.' }} loading={false} toolType="moment_low" />,
    );
    expect(screen.getByText(/Mood often lifts after small actions/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('has no violations while reading', async () => {
    const { container } = render(<WhatYouGetBack response={null} loading toolType="lonely_letter" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
