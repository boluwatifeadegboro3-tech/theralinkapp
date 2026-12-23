import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/test-utils';
import '@/i18n';
import { ChatInput } from '../ChatInput';
import { TheraUnavailable } from '../TheraUnavailable';

vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast: vi.fn() }) }));

describe('when a message to Thera does not go through', () => {
  it('puts the words back in the box', () => {
    const view = render(<ChatInput onSend={vi.fn()} isLoading={false} placeholder="Say it" />);
    const box = screen.getByLabelText('Say it') as HTMLTextAreaElement;
    fireEvent.change(box, { target: { value: 'I froze' } });
    fireEvent.keyDown(box, { key: 'Enter' });
    expect(box.value).toBe('');
    view.unmount();
    render(<ChatInput onSend={vi.fn()} isLoading={false} placeholder="Say it" returned={{ text: 'I froze' }} />);
    expect((screen.getByLabelText('Say it') as HTMLTextAreaElement).value).toBe('I froze');
  });
  it('never replaces something typed since', () => {
    render(<ChatInput onSend={vi.fn()} isLoading={false} placeholder="Say it" initialInput="new words" returned={{ text: 'old' }} />);
    expect((screen.getByLabelText('Say it') as HTMLTextAreaElement).value).toBe('new words');
  });
  it('always offers crisis help, and the therapist only when there is one', () => {
    const view = render(<TheraUnavailable hasTherapist={false} />);
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(screen.queryByRole('link', { name: 'Message my therapist' })).toBeNull();
    view.unmount();
    render(<TheraUnavailable hasTherapist />);
    expect(screen.getByRole('link', { name: 'Message my therapist' })).toBeInTheDocument();
  });
});
