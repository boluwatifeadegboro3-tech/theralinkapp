import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import Trust from '../Trust';
import Contact from '../Contact';

vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: null }) }));

describe('Trust Centre and Contact', () => {
  it('Trust Centre shows promises, learn-more rows and documents, with no axe violations', async () => {
    const { container } = render(<Trust />);
    expect(screen.getByRole('heading', { level: 1, name: /Your privacy, in plain words/ })).toBeInTheDocument();
    expect(screen.getByText('Never used to train AI')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /How AI is used/ })).toHaveAttribute('href', '/ai-transparency');
    expect(screen.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', 'mailto:info@theralinkapp.me');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('Contact shows the email action, quick answers and crisis link, with no axe violations', async () => {
    const { container } = render(<Contact />);
    expect(screen.getByRole('heading', { level: 1, name: /We're here to help/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', 'mailto:info@theralinkapp.me');
    expect(screen.getByRole('link', { name: /Get help now/ })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });
});
