import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent } from '@/test/test-utils';
import { Link } from 'react-router-dom';
import '@/i18n';
vi.mock('@/hooks/useSavedWork', () => ({ useSavedWork: () => ({ loading: false, items: [{ id: 'draft', kind: 'journal', label: 'Paused writing', preview: 'My own words', createdAt: '2026-11-28T18:00:00Z', route: '/journal/new', source: 'journal' }] }) }));
import { SavedWorkCard } from '../SavedWorkCard';
describe('saved work disclosure is independent', () => {
  it('opens only its paused work and never activates an adjacent therapist link or parent action', async () => {
    const parent = vi.fn();
    const { container } = render(<div onClick={parent}><Link to="/find-support">Want support from a therapist?</Link><SavedWorkCard /></div>);
    const toggle = screen.getByRole('button', { name: /your saved work/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(parent).not.toHaveBeenCalled();
    expect(screen.getByRole('link', { name: /want support/i })).toHaveAttribute('href', '/find-support');
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
  });
});