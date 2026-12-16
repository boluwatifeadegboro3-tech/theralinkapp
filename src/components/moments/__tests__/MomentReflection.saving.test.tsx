import { describe, expect, it, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import '@/i18n';
const { saveMoment, saveTool, completion, outcome } = vi.hoisted(() => ({ saveMoment: vi.fn(), saveTool: vi.fn(), completion: vi.fn(), outcome: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'reflection-owner' }, loading: false }) }));
vi.mock('@/lib/momentCheckIn', () => ({ saveMomentCheckIn: saveMoment }));
vi.mock('@/lib/toolEntry', () => ({ saveToolEntry: saveTool }));
vi.mock('@/hooks/useActionCompletion', () => ({ useActionCompletion: () => ({ logCompletion: completion, logOutcome: outcome }) }));
vi.mock('@/hooks/useMomentClose', () => ({ useMomentClose: () => ({ close: vi.fn() }) }));
vi.mock('@/components/session/BringToSessionButton', () => ({ BringToSessionButton: () => null }));
vi.mock('@/lib/intelligence', () => ({ triggerIntelligenceUpdate: vi.fn() }));
import { MomentReflection } from '../MomentReflection';

describe('Moment reflection evidence and saving', () => {
  beforeEach(() => { vi.clearAllMocks(); saveMoment.mockResolvedValue({ error: null }); saveTool.mockResolvedValue({ error: null }); });
  it('a skipped activity may record a response but never creates a completion', async () => {
    render(<MomentReflection momentId="saying-no" engaged={false} />);
    fireEvent.click(screen.getByRole('button', { name: /^About the same/ }));
    await waitFor(() => expect(saveTool).toHaveBeenCalled());
    expect(saveMoment).toHaveBeenCalledWith({ userId: 'reflection-owner', momentType: 'saying-no', freeText: undefined, triggerText: '', helpedResponse: 'same' });
    expect(saveTool.mock.calls[0][0]).not.toHaveProperty('completedAt');
    expect(completion).not.toHaveBeenCalled();
    expect(outcome).not.toHaveBeenCalled();
  });
  it('failed History saving offers retry without falsely recording a completion', async () => {
    saveMoment.mockResolvedValueOnce({ error: { message: 'offline' } });
    render(<MomentReflection momentId="anxious" theraRef="My exam tomorrow" />);
    fireEvent.click(screen.getByRole('button', { name: /^Worse/ }));
    await screen.findByRole('alert');
    expect(saveTool).not.toHaveBeenCalled();
    expect(completion).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /^Worse/ }));
    await waitFor(() => expect(saveTool).toHaveBeenCalledTimes(1));
    expect(saveMoment).toHaveBeenCalledTimes(2);
    expect(saveMoment).toHaveBeenLastCalledWith({ userId: 'reflection-owner', momentType: 'anxious', freeText: 'My exam tomorrow', triggerText: '', helpedResponse: 'worse' });
  });
});