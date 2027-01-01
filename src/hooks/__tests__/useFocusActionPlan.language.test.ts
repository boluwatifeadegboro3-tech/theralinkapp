import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook, waitFor } from '@testing-library/react';

const h = vi.hoisted(() => ({ rows: [] as Record<string, unknown>[], invoke: vi.fn(), i18n: { language: 'en' } }));
vi.mock('react-i18next', async (load) => ({ ...(await load<object>()), useTranslation: () => ({ i18n: h.i18n, t: (k: string) => k }) }));
vi.mock('@/lib/auth', () => { const user = { id: 'u1' }; return { useAuth: () => ({ user }) }; });
vi.mock('@/lib/invokeFn', () => ({ invokeFn: h.invoke }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { from: (table: string) => ({ select: () => ({ eq: () => ({
    eq: async () => ({ data: h.rows, error: null }),
    maybeSingle: async () => ({ data: table === 'profiles' ? { life_experiences: ['burnt_out'], custom_focus_areas: [] } : null, error: null }),
  }) }) }) },
}));

const english = { id: 's1', user_id: 'u1', slot: 'right_now', title: 'Ten minutes outside', body: 'Walk once round the block.', reason: null, status: 'completed', route: '/focus/action?x=1', language: 'en', concern: 'burnt out' };
const french = { ...english, title: 'Dix minutes dehors', body: 'Fais le tour du pâté de maisons.', language: 'fr' };

const open = async () => {
  vi.resetModules();
  const mod = await import('../useFocusActionPlan');
  return { ...mod, ...renderHook(() => mod.useFocusActionPlan()) };
};

describe("Today's focus when the language changes", () => {
  beforeEach(() => { localStorage.clear(); h.i18n.language = 'en'; h.rows = [english]; h.invoke.mockReset(); });

  it('shows the same steps in the new language, and goes back without asking', async () => {
    const { result, rerender } = await open();
    await waitFor(() => expect(result.current.data[0]?.title).toBe(english.title));
    expect(h.invoke).not.toHaveBeenCalled();

    h.invoke.mockImplementation(async () => { h.rows = [french]; return { data: { recommendations: [french], translated: true }, error: null }; });
    h.i18n.language = 'fr';
    rerender();
    await waitFor(() => expect(result.current.data[0]?.title).toBe(french.title));
    expect(h.invoke).toHaveBeenCalledWith('generate-focus-plan', expect.objectContaining({ language: 'fr', force: false }));
    expect(result.current.data[0].status).toBe('completed');

    h.i18n.language = 'en-GB';
    rerender();
    await waitFor(() => expect(result.current.data[0]?.title).toBe(english.title));
    await act(async () => { await result.current.reload(); });
    expect(result.current.data[0].title).toBe(english.title);
    expect(h.invoke).toHaveBeenCalledTimes(1);
  });

  it('asks as soon as the language is chosen, and only once', async () => {
    const { result, rerender, prepareFocusPlan } = await open();
    await waitFor(() => expect(result.current.data).toHaveLength(1));
    let answer!: (v: unknown) => void;
    h.invoke.mockReturnValue(new Promise((r) => { answer = r; }));
    const ready = prepareFocusPlan('u1', 'fr');
    h.i18n.language = 'fr';
    rerender();
    await waitFor(() => expect(result.current.generating).toBe(true));
    await act(async () => { answer({ data: { recommendations: [french], translated: true }, error: null }); await ready; });
    await waitFor(() => expect(result.current.data[0]?.title).toBe(french.title));
    expect(h.invoke).toHaveBeenCalledTimes(1);
  });

  it('never brings back the words of an earlier plan', async () => {
    const { keepPlanWords, planInLanguage } = await import('@/lib/focusPlanWords');
    keepPlanWords('u1', 'd', [english]);
    keepPlanWords('u1', 'd', [french], [english]);
    expect(planInLanguage('u1', 'd', [french], 'en')?.[0].title).toBe(english.title);
    const newPlan = { ...french, title: 'Autre chose' };
    expect(planInLanguage('u1', 'd', [newPlan], 'en')).toBeNull();
    keepPlanWords('u1', 'd', [newPlan]);
    expect(planInLanguage('u1', 'd', [newPlan], 'en')).toBeNull();
  });
});
