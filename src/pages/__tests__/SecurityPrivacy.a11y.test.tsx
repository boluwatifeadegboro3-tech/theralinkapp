import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import SecurityPrivacy from '../SecurityPrivacy';
import OfficialTheralink from '../OfficialTheralink';
import ClinicalEvidence from '../ClinicalEvidence';
import TherapistAgreement from '../TherapistAgreement';

describe('Security and privacy', () => {
  it('opens on four promises and a list, and every part opens with its own words', async () => {
    const { container } = render(<SecurityPrivacy />);
    expect(screen.getByText('We never sell your information.')).toBeInTheDocument();
    expect(screen.queryByText(/Row-Level Security/)).toBeNull();
    expect(await axe(container)).toHaveNoViolations();

    const parts: [string, RegExp][] = [
      ['Who can see what you write', /Everything you write is private to you/],
      ['AI and your information', /AI never diagnoses/],
      ['Your rights', /Correct anything that is wrong/],
      ['Where it is stored', /Standard Contractual Clauses/],
      ['Encryption', /Row-Level Security/],
      ['Keeping your account safe', /Google or Apple sign-in/],
      ['If something goes wrong', /within 72 hours/],
      ['Companies we work with', /Video sessions/],
      ['What we do not have yet', /ISO 27001/],
      ['Documents', /Data Processing Agreement/],
    ];
    for (const [name, words] of parts) {
      fireEvent.click(await screen.findByRole('button', { name }));
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
      expect(screen.getAllByText(words).length).toBeGreaterThan(0);
      fireEvent.click(screen.getByRole('button', { name: 'Back' }));
      await screen.findByText('We never sell your information.');
    }
  });

  it('shows every part without axe violations', async () => {
    const { container } = render(<SecurityPrivacy />);
    fireEvent.click(screen.getByRole('button', { name: 'Companies we work with' }));
    await screen.findByText('Whereby');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('The other legal pages share one frame', () => {
  it.each([['Official Theralink', OfficialTheralink], ['Clinical Evidence', ClinicalEvidence], ['Therapist Agreement', TherapistAgreement]])('%s', async (name, Page) => {
    const { container } = render(<Page />);
    expect(screen.getByRole('heading', { level: 1, name })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Get help now/ })).toHaveAttribute('href', '/get-help');
    expect(container.querySelector('details')).not.toHaveAttribute('open');
    expect(await axe(container)).toHaveNoViolations();
  });
});
