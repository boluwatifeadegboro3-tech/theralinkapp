import { beforeEach, describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { Route, Routes } from 'react-router-dom';
import { fireEvent, render, screen } from '@/test/test-utils';
import type { ClinicalAssessment } from '@/hooks/useClinicalAssessments';
import { checkupChange } from '@/lib/checkups';

const store = vi.hoisted(() => ({ assessments: [] as unknown[], failed: false, refetch: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u' }, profile: { country: 'United Kingdom' }, roles: [] }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => children }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));
vi.mock('@/hooks/useClinicalAssessments', async (actual) => ({
  ...(await actual<typeof import('@/hooks/useClinicalAssessments')>()),
  useClinicalAssessments: () => ({ ...store, loading: false, saveAssessment: vi.fn() }),
}));

import Assessment from '../Assessment';

const one = (id: string, type: string, responses: number[], severity: string, day: string) => ({
  id, user_id: 'u', assessment_type: type, responses, severity,
  total_score: responses.reduce((a, b) => a + b, 0), created_at: `2026-12-${day}T10:00:00Z`,
}) as unknown as ClinicalAssessment;
const now = one('now', 'phq9', [1, 1, 1, 1, 1, 1, 0, 0, 0], 'mild', '20');
const before = one('before', 'phq9', [2, 2, 2, 2, 1, 1, 1, 1, 0], 'moderate', '01');

const show = (path: string) => render(
  <Routes><Route path="/assessment" element={<Assessment />} /><Route path="/assessment/:type" element={<Assessment />} /></Routes>,
  { initialEntries: [path] },
);

beforeEach(() => Object.assign(store, { assessments: [now, before], failed: false }));

describe('check-ups', () => {
  it('the first page has no axe violations', async () => {
    const { container } = show('/assessment');
    expect(screen.getByRole('heading', { name: 'Your check-ups' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it.each(['/assessment/phq9', '/assessment/gad7', '/assessment/history', '/assessment/history?result=before'])('%s has no axe violations', async (path) => {
    const { container } = show(path);
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    container.querySelectorAll('details').forEach((d) => { d.open = true; });
    expect(await axe(container)).toHaveNoViolations();
  });

  it('says what changed in words, with no score', () => {
    const { container } = show('/assessment');
    expect(screen.getByRole('heading', { name: 'A little lighter than last time' })).toBeInTheDocument();
    expect(container.textContent).not.toMatch(/\/\s*27|\b6\b/);
  });

  it('keeps the number with the answers, for a doctor', () => {
    show('/assessment/phq9');
    expect(screen.getByText(/A doctor or therapist may ask/).closest('details')).not.toBeNull();
  });

  it('shows help, never "lighter" or a level, after an answer about self-harm', async () => {
    store.assessments = [one('sh', 'phq9', [0, 0, 0, 0, 0, 0, 0, 0, 1], 'minimal', '21'), before];
    const { container, unmount } = show('/assessment');
    expect(screen.getByRole('link', { name: /crisis help/i })).toHaveAttribute('href', '/get-help');
    expect(container.textContent).not.toMatch(/lighter|minimal/i);
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    const page = show('/assessment/phq9');
    expect(document.querySelector('a[href="tel:999"]')).not.toBeNull();
    expect(page.container.textContent).not.toMatch(/lighter|minimal/i);
    expect(await axe(page.container)).toHaveNoViolations();
  });

  it('does not say there are no results when they could not load', () => {
    Object.assign(store, { assessments: [], failed: true });
    show('/assessment/history');
    expect(screen.queryByText(/Nothing here yet/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /try again/i }));
    expect(store.refetch).toHaveBeenCalled();
  });

  it('keeps the mood check reachable and repeatable after a self-harm answer', async () => {
    store.assessments = [one('sh', 'phq9', [0, 0, 0, 0, 0, 0, 0, 0, 1], 'minimal', '21'), before];
    show('/assessment');
    const link = screen.getByRole('link', { name: 'See the full result' });
    expect(link).toHaveAttribute('href', '/assessment/phq9');
    fireEvent.click(link);
    const again = await screen.findByRole('button', { name: 'Take it again' });
    expect(screen.getByRole('link', { name: /crisis help/i })).toHaveAttribute('href', '/get-help');
    fireEvent.click(again);
    expect(await screen.findByText('Little interest or pleasure in doing things')).toBeInTheDocument();
  });

  it('calls a small difference the same, and reads the WHO-5 the other way up', () => {
    const phq = (n: number) => ({ ...now, total_score: n });
    expect([checkupChange(phq(10), phq(14)), checkupChange(phq(10), phq(15)), checkupChange(phq(15), phq(10)), checkupChange(phq(5), undefined)]).toEqual(['same', 'lighter', 'heavier', null]);
    const who = (n: number) => ({ ...now, assessment_type: 'who5' as const, total_score: n });
    expect(checkupChange(who(20), who(10))).toBe('lighter');
  });
});
