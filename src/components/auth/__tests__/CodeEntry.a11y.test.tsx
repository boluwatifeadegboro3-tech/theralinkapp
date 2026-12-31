import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@/i18n';
import { MfaGate } from '../MfaGate';

const setup = (error: Error | null = null) => {
  const onVerify = vi.fn(async () => ({ error })), onSignOut = vi.fn(), onWriteToUs = vi.fn();
  return { ...render(<MfaGate onVerify={onVerify} onSignOut={onSignOut} onWriteToUs={onWriteToUs} />), onVerify, onSignOut, onWriteToUs };
};

describe('Two-step code screen', () => {
  it('takes a pasted code with spaces and sends the six digits', async () => {
    const { onVerify } = setup();
    fireEvent.change(screen.getByLabelText('Verification code'), { target: { value: '407 281' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    await waitFor(() => expect(onVerify).toHaveBeenCalledWith('407281'));
  });

  it('says when a code is short or refused, and clears a refused one', async () => {
    const { container, onVerify } = setup(new Error('no'));
    const input = screen.getByLabelText('Verification code');
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(screen.getByRole('alert')).toHaveTextContent('6-digit code');
    expect(onVerify).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: '111111' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('not accepted');
    expect(input).toHaveValue('');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('gives a way on to someone who lost their phone', async () => {
    const { container, onWriteToUs } = setup();
    expect(screen.queryByRole('button', { name: 'Write to us' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: "Can't get your code?" }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Write to us' }));
    expect(onWriteToUs).toHaveBeenCalled();
  });
});
