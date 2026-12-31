import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render } from '@/test/test-utils';

const { rpc, certificate, circles } = vi.hoisted(() => ({ rpc: vi.fn(), certificate: vi.fn(), circles: { paused: false } }));
vi.mock('@/hooks/usePausedAreas', () => ({ usePausedAreas: () => ({ isMarkedPaused: (path: string) => path === '/circles' && circles.paused }) }));
vi.mock('@/integrations/supabase/client', async (original) => {
  const { supabase } = await original<typeof import('@/integrations/supabase/client')>();
  const query = { select: () => query, eq: () => query, maybeSingle: () => Promise.resolve({ data: { nickname: 'Ada' }, error: null }) };
  return { supabase: Object.assign(Object.create(supabase), { rpc, from: () => query }) };
});
vi.mock('@/lib/courseCertificate', () => ({ downloadCourseCertificate: certificate }));

import { CourseFinished } from '../CourseFinished';

expect.extend(toHaveNoViolations);
const course = { id: 'c1', name: 'Parenting a teenager', description: '', icon: '' };
const next = { id: 'c2', name: "When you're the one holding it all together", description: '', icon: '' };
const show = (over = {}) => render(<CourseFinished course={course} photo="a.webp" userId="u1" next={next} nextPhoto="b.webp" onBack={vi.fn()} {...over} />);

describe('A finished course', () => {
  beforeEach(() => { rpc.mockReset().mockResolvedValue({ data: [] }); certificate.mockReset(); circles.paused = false; });

  it('names the course and leads to the next one, the exercises and Home', async () => {
    rpc.mockResolvedValue({ data: [{ title: 'Sleep circle', topic: 'sleep' }, { title: 'Carers together', topic: 'carers' }] });
    const { container } = show();
    expect(screen.getByRole('heading', { level: 1, name: 'Parenting a teenager' })).toHaveFocus();
    expect(screen.getByRole('link', { name: next.name })).toHaveAttribute('href', '/tracks?trackId=c2');
    expect(screen.getByRole('link', { name: 'Exercises for this course' })).toHaveAttribute('href', '/library?area=parenting-caregiving&part=exercises');
    expect(screen.getByRole('link', { name: 'Back to Home' })).toHaveAttribute('href', '/dashboard');
    expect(await screen.findByRole('link', { name: 'Join Carers together' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers no circle while Peer circles are paused', async () => {
    circles.paused = true;
    rpc.mockResolvedValue({ data: [{ title: 'Carers together', topic: 'carers' }] });
    show();
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(screen.queryByRole('link', { name: 'Join Carers together' })).not.toBeInTheDocument();
  });

  it('offers no circle and no course when there is none that fits', async () => {
    show({ next: null });
    await waitFor(() => expect(rpc).toHaveBeenCalled());
    expect(within(screen.getByRole('main')).getAllByRole('link')).toHaveLength(2);
  });

  it('makes the certificate with the person’s name', async () => {
    show();
    fireEvent.click(screen.getByRole('button', { name: 'Download your certificate' }));
    await waitFor(() => expect(certificate).toHaveBeenCalledWith(expect.objectContaining({ name: 'Ada', course: 'Parenting a teenager' })));
  });
});
