import { afterEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { fireEvent, render, screen } from '@testing-library/react';
import '@/i18n';
import { UnsubscribeScreen } from './UnsubscribeScreen';

const open = (address: string) => render(
  <MemoryRouter initialEntries={[address]}><UnsubscribeScreen endpoint="handle-email-unsubscribe" done="All done." /></MemoryRouter>,
);
const reply = (status: number) => ({ ok: status < 400, status }) as Response;

afterEach(() => vi.unstubAllGlobals());

describe('UnsubscribeScreen', () => {
  it('leads a run-out link to the email choices', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(400)));
    const { container } = open('/unsubscribe?token=old');
    expect(await screen.findByRole('heading', { name: 'This link has run out' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Choose my emails' })).toHaveAttribute('href', '/settings/notifications');
    expect(screen.getByRole('link', { name: 'Write to us' })).toHaveAttribute('href', '/contact');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says it is done when the link worked', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply(200)));
    const { container } = open('/unsubscribe?token=good');
    expect(await screen.findByText('All done.')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('never calls a link run out when nothing answered, and lets the person try again', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(reply(200));
    vi.stubGlobal('fetch', fetcher);
    open('/unsubscribe?token=good');
    fireEvent.click(await screen.findByRole('button', { name: /try again/i }));
    expect(await screen.findByText('All done.')).toBeInTheDocument();
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});
