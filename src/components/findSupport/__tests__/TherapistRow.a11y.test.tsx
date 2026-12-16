import { describe, expect, it } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { TherapistRow } from '../TherapistRow';
import { TherapistMatching } from '../TherapistMatching';
import type { DiscoverableTherapist } from '../TherapistDiscoveryPanel';

const amara: DiscoverableTherapist = {
  id: 't1', nickname: 'Amara', public_display_name: 'Amara Okafor', public_bio: 'Anxiety and sleep.', public_region: 'London',
  public_modality: 'CBT', public_languages: ['English'], therapist_avatar_url: null, public_focus_areas: ['Anxiety', 'Sleep', 'Stress', 'Grief'],
  public_years_experience: 9, public_accepting_clients: true, public_session_format: 'online',
};

describe('Find a therapist list and Help me choose', () => {
  it('shows each therapist as one row that opens their profile', async () => {
    const { container } = render(<ul><li><TherapistRow t={amara} /></li><li><TherapistRow t={{ ...amara, id: 't2', public_display_name: 'Sam Doe', public_accepting_clients: false }} /></li></ul>);
    const row = screen.getByRole('link', { name: /amara okafor/i });
    expect(row).toHaveAttribute('href', '/therapists/t1');
    expect(row).toHaveTextContent('CBT · 9 years · Video');
    expect(row).toHaveTextContent('Anxiety, Sleep, Stress');
    expect(screen.getByText('Not taking new clients')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /request a session/i })).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps Help me choose folded until opened', async () => {
    const { container } = render(<TherapistMatching therapists={[amara]} onOpen={() => {}} />);
    const toggle = screen.getByRole('button', { name: /help me choose/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByText('What would you like support with?')).not.toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('What would you like support with?')).toBeVisible();
    expect(await axe(container)).toHaveNoViolations();
  });
});
