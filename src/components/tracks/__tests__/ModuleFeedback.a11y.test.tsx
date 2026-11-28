import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { ModuleFeedback } from '../ModuleFeedback';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (key: string) => key }) }));

describe('Course feedback saving', () => {
  it('submits somewhat once while the answer is saving', async () => {
    let finish: (() => void) | undefined;
    const onSubmit = vi.fn(() => new Promise<void>((resolve) => { finish = resolve; }));
    render(<ModuleFeedback onSubmit={onSubmit} onSkip={vi.fn()} />);
    const answer = screen.getByRole('button', { name: 'moduleFeedback.somewhat' });
    fireEvent.click(answer);
    fireEvent.click(answer);
    expect(onSubmit).toHaveBeenCalledExactlyOnceWith('somewhat');
    expect(answer).toBeDisabled();
    expect(screen.getByRole('button', { name: 'moduleFeedback.skip' })).toBeDisabled();
    finish?.();
    await waitFor(() => expect(answer).not.toBeDisabled());
  });

  it('keeps a failed no answer available for retry', async () => {
    const onSubmit = vi.fn().mockRejectedValueOnce(new Error('Save failed')).mockResolvedValueOnce(undefined);
    const { container } = render(<ModuleFeedback onSubmit={onSubmit} onSkip={vi.fn()} />);
    const answer = screen.getByRole('button', { name: 'moduleFeedback.no' });
    fireEvent.click(answer);
    await screen.findByRole('alert');
    expect(answer).not.toBeDisabled();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(answer);
    await waitFor(() => expect(onSubmit).toHaveBeenNthCalledWith(2, 'no'));
  });

  it('has no accessibility violations while real answer controls are visible', async () => {
    const { container } = render(<ModuleFeedback onSubmit={vi.fn()} onSkip={vi.fn()} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});