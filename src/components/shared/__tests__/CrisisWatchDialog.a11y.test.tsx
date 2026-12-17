import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { act } from 'react';
import { render, screen } from '@/test/test-utils';
import { CrisisWatchDialog } from '../CrisisWatchDialog';
import { CRISIS_WORDS_EVENT } from '@/lib/crisisWatch';

describe('CrisisWatchDialog', () => {
  it('opens with human help when crisis words are saved, with no axe violations', async () => {
    render(<CrisisWatchDialog />);
    act(() => { window.dispatchEvent(new CustomEvent(CRISIS_WORDS_EVENT)); });
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
    expect(await axe(document.body)).toHaveNoViolations();
  });
});
