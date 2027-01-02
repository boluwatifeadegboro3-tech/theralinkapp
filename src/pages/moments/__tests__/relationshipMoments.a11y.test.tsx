import { beforeEach, describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import '@/i18n';

const { from } = vi.hoisted(() => {
  const builder: Record<string, unknown> = {};
  for (const name of ['select', 'insert', 'update', 'delete', 'upsert', 'eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'not', 'order', 'limit', 'in', 'contains']) builder[name] = () => builder;
  builder.single = builder.maybeSingle = () => Promise.resolve({ data: null, error: null });
  builder.then = (ok: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(ok);
  return { from: () => builder };
});

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }), onAuthStateChange: vi.fn().mockReturnValue({ data: { subscription: { unsubscribe: vi.fn() } } }) },
    from,
    rpc: vi.fn().mockResolvedValue({ data: null, error: null }),
    functions: { invoke: vi.fn().mockResolvedValue({ data: null, error: null }) },
  },
}));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1', email: 'a@example.com' }, loading: false }) }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/lib/memory', () => ({ rememberFromText: vi.fn() }));
vi.mock('@/lib/intelligence', () => ({ triggerIntelligenceUpdate: vi.fn() }));

import { AfterArgumentMoment, MessageMyExMoment, NoReplyMoment, ThinkingAboutThemMoment } from '@/pages/moments/reliefMoments';

const choose = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
const goOn = () => fireEvent.click(screen.getByRole('button', { name: /^(Next|Continue|Okay|Done|Done, next)$/ }));

describe('relationship Moments', () => {
  beforeEach(() => { localStorage.clear(); sessionStorage.clear(); });

  it.each(['No', 'Not sure'])('leads someone who answers "%s" to a person, never to an apology', async (answer) => {
    const { container } = render(<AfterArgumentMoment />, { initialEntries: ['/moments/after-argument'] });
    await choose(answer);
    goOn();
    await screen.findByText("Let's look after you first");
    expect(screen.getAllByRole('link', { name: /Get help now/ }).length + screen.queryAllByRole('button', { name: /Get help now/ }).length).toBeGreaterThan(0);
    expect(screen.queryByText('Say sorry for your part')).toBeNull();
    expect(screen.queryByRole('button', { name: /^(Next|Continue|Okay|Done|Done, next|Skip.*)$/ })).toBeNull();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('goes on with the argument for someone who is safe', async () => {
    render(<AfterArgumentMoment />, { initialEntries: ['/moments/after-argument'] });
    await choose('Yes');
    goOn();
    await screen.findByText('Where do things stand?');
  });

  it('does not tell someone who already sent it to put the phone away unsent', async () => {
    const { container } = render(<MessageMyExMoment />, { initialEntries: ['/moments/message-my-ex'] });
    await choose("I've already sent it");
    goOn();
    await screen.findByText('You have sent it');
    expect(await axe(container)).toHaveNoViolations();
    goOn();
    await screen.findByText('What do you hope will happen?');
  });

  it('helps someone who is worried to reach them, without the ordinary reasons', async () => {
    const { container } = render(<NoReplyMoment />, { initialEntries: ['/moments/no-reply'] });
    await choose("Someone I'm worried about");
    goOn();
    await screen.findByText("If you think they may be in danger, don't wait");
    expect(await axe(container)).toHaveNoViolations();
    goOn();
    await screen.findByRole('heading', { name: 'What do you know?' });
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'I wrote this morning' } });
    goOn();
    await waitFor(() => expect(screen.getByRole('heading', { name: 'Who can look in on them?' })).toBeInTheDocument());
  });

  it('opens the thinking-about-them Moment on who it is', async () => {
    const { container } = render(<ThinkingAboutThemMoment />, { initialEntries: ['/moments/thinking-about-them'] });
    await screen.findByText('Who is it?');
    expect(await axe(container)).toHaveNoViolations();
  });
});
