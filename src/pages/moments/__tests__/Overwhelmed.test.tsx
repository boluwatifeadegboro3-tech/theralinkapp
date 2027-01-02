import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import '@/i18n';
import { axe } from 'jest-axe';

const { saveTool, from, toast } = vi.hoisted(() => ({ saveTool: vi.fn(), from: vi.fn(), toast: vi.fn() }));
vi.mock('@/lib/toolEntry', () => ({ saveToolEntry: saveTool }));
vi.mock('@/hooks/use-toast', () => ({ toast, useToast: () => ({ toast }) }));
vi.mock('@/lib/memory', () => ({ rememberFromText: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, profile: null, loading: false }) }));
vi.mock('@/integrations/supabase/client', () => {
  const b: Record<string, unknown> = { then: (r: (v: unknown) => unknown) => Promise.resolve({ data: [], error: null }).then(r) };
  for (const k of ['select', 'eq', 'order', 'limit', 'gte', 'not', 'in', 'is', 'maybeSingle', 'single', 'insert']) b[k] = () => b;
  b.update = (v: unknown) => { from('update', v); return b; };
  return { supabase: { from: (t: string) => { from(t); return b; }, functions: { invoke: () => Promise.resolve({ data: null, error: null }) }, rpc: () => Promise.resolve({ data: null, error: null }) } };
});

import Overwhelmed from '@/pages/moments/Overwhelmed';

const write = async () => {
  render(<Overwhelmed />, { initialEntries: ['/moments/overwhelmed'] });
  fireEvent.click(await screen.findByRole('button', { name: 'Too many things to do' }));
  fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
  fireEvent.change(await screen.findByLabelText('The loudest thing'), { target: { value: 'The report due tomorrow' } });
  fireEvent.click(screen.getByRole('button', { name: 'Help me pick one' }));
};

describe('Overwhelmed', () => {
  beforeEach(() => { vi.clearAllMocks(); sessionStorage.clear(); });

  it('saves the list like every other Moment, then adds the step to it', async () => {
    saveTool.mockResolvedValue({ data: [{ id: 'row1' }], error: null });
    await write();
    expect(await screen.findByRole('heading', { name: 'The report due tomorrow' }, { timeout: 4000 })).toBeInTheDocument();
    expect(saveTool).toHaveBeenCalledWith({ userId: 'u1', toolType: 'moment_overwhelmed', entryData: { loudest: 'The report due tomorrow' } });
    await waitFor(() => expect(from).toHaveBeenCalledWith('update', { entry_data: expect.objectContaining({ loudest: 'The report due tomorrow', next_step: expect.any(String) }) }));
    // That table only accepts 'text' and 'voice', so every save there failed.
    expect(from).not.toHaveBeenCalledWith('captured_moments');
  });

  it('still gives one small step when saving fails', async () => {
    saveTool.mockResolvedValue({ data: null, error: new Error('refused') });
    await write();
    expect(await screen.findByRole('heading', { name: 'The report due tomorrow' }, { timeout: 4000 })).toBeInTheDocument();
    expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: "We couldn't save this, but you can carry on." }));
  });

  it('lets the rest wait until tomorrow, and keeps what was chosen', async () => {
    saveTool.mockResolvedValue({ data: [{ id: 'row1' }], error: null });
    const { container } = render(<Overwhelmed />, { initialEntries: ['/moments/overwhelmed'] });
    fireEvent.click(await screen.findByRole('button', { name: "I don't know, just everything" }));
    fireEvent.click(await screen.findByRole('button', { name: 'Next' }));
    fireEvent.change(await screen.findByLabelText('The loudest thing'), { target: { value: 'The report' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add another…' }));
    fireEvent.change(screen.getByLabelText('Also on my mind'), { target: { value: 'The laundry' } });
    fireEvent.click(screen.getByRole('button', { name: 'Help me pick one' }));
    fireEvent.click(await screen.findByRole('button', { name: "I'll start there" }, { timeout: 4000 }));
    await screen.findByRole('heading', { name: 'What can wait until tomorrow?' });
    fireEvent.click(screen.getByRole('button', { name: 'The laundry' }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(from).toHaveBeenCalledWith('update', { entry_data: expect.objectContaining({ can_wait: 'The laundry' }) }));
    fireEvent.click(await screen.findByRole('button', { name: 'Drink a glass of water' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish this Moment' }));
    expect(await screen.findByText(/Everything is still there/)).toBeInTheDocument();
  });

  it('gives someone everybody needs a list of names and words to send, not a task list', async () => {
    render(<Overwhelmed />, { initialEntries: ['/moments/overwhelmed'] });
    fireEvent.click(await screen.findByRole('button', { name: 'Too many people need me' }));
    expect(await screen.findByRole('heading', { name: 'Put both feet on the floor' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
    expect(await screen.findByRole('heading', { name: 'Who needs what?' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
    expect(await screen.findByText("I've seen this. I'll get back to you tomorrow.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Copy these words' })).toBeInTheDocument();
  });
});
