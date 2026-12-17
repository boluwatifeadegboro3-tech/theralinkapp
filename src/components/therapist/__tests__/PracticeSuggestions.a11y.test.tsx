import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';

vi.mock('@/lib/shareWithClient', () => ({ shareWithClients: vi.fn().mockResolvedValue({ sent: 1, failed: 0 }) }));
vi.mock('@/lib/smartSearch', async (orig) => {
  const actual = await orig<typeof import('@/lib/smartSearch')>();
  return {
    ...actual,
    buildCatalog: () => [
      { key: 'm:sleep', kind: 'moment', title: "I can't sleep", about: 'Sleep', to: '/moments/sleep' },
      { key: 'e:thought-record', kind: 'exercise', title: 'Thought record', about: 'Check an anxious thought', to: '/tools?tool=thought-record' },
    ],
  };
});

import { PracticeSuggestions } from '../PracticeSuggestions';

describe('PracticeSuggestions', () => {
  it('shows matched practices with send buttons and has no axe violations', async () => {
    const { container } = render(<PracticeSuggestions therapistId="t" clientId="c" clientName="Jordan" note="Lying awake. Anxious thought about work." onDone={() => {}} />);
    expect(screen.getByRole('button', { name: /send i can't sleep/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
