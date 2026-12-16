import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
const consent = vi.hoisted(() => ({ memory: true }));
vi.mock('@/hooks/useAiConsent', () => ({
  useAiConsent: () => ({ loading: false, settings: { ai_features_enabled: true, ai_memory_enabled: consent.memory } }),
}));

import { RememberedMomentCard } from '../RememberedMomentCard';
import { saveMomentNextStep } from '@/lib/rememberedMoment';

describe('RememberedMomentCard', () => {
  beforeEach(() => {
    localStorage.clear();
    consent.memory = true;
    saveMomentNextStep('u1', { route: '/moments/overthinking', title: "I'm overthinking", label: 'Your next move', text: 'Text Sam back' });
  });

  it('asks how the planned step went and sends the answer once', async () => {
    const onAnswer = vi.fn();
    const { container, rerender } = render(<RememberedMomentCard onAnswer={onAnswer} />);
    expect(screen.getByText('Text Sam back')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'I did it' }));
    expect(onAnswer).toHaveBeenCalledWith(expect.stringContaining('my next step was "Text Sam back". I did it'));
    rerender(<RememberedMomentCard onAnswer={onAnswer} />);
    expect(screen.queryByText('Text Sam back')).toBeNull();
  });

  it('stays hidden when AI memory is off', () => {
    consent.memory = false;
    render(<RememberedMomentCard onAnswer={vi.fn()} />);
    expect(screen.queryByText('Text Sam back')).toBeNull();
  });
});
