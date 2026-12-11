import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen } from '@/test/test-utils';
import { LegalPage } from '../LegalPage';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import Terms from '@/pages/Terms';

describe('LegalPage', () => {
  it('builds an "On this page" list from the section headings, with no axe violations', async () => {
    const { container } = render(
      <LegalPage title="Sample policy" meta="Effective 1 January 2026">
        <section><h2>Who we are</h2><p>Text.</p></section>
        <section><h2>What we collect</h2><p>Text.</p></section>
        <section><h2>Your rights</h2><p>Text.</p></section>
      </LegalPage>,
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Sample policy' })).toBeInTheDocument();
    const nav = screen.getByRole('navigation', { name: 'On this page' });
    expect(nav.querySelectorAll('a')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Your rights' }).getAttribute('href')).toMatch(/^#your-rights/);
    expect(screen.getByRole('link', { name: /Get help now/ })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('renders the Privacy Policy and Terms in the shared layout', async () => {
    const { container, unmount } = render(<PrivacyPolicy />);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    render(<Terms />);
    expect(screen.getByRole('navigation', { name: 'On this page' })).toBeInTheDocument();
  });
});
