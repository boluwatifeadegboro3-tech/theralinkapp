import { describe, it, expect, vi } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import { SkillPracticeModal } from '../SkillPracticeModal';
import type { Skill } from '@/hooks/useSkillPractice';

const skill: Skill = {
  id: 'test-practice', name: 'Alternate Nostril Breathing', description: 'A gentle guided practice.',
  category: 'breathing', difficulty: 'beginner', duration_minutes: 5,
  instructions: 'Sit comfortably.', icon: null, track_id: null,
};

describe('skill practice accessibility', () => {
  it('has no violations while practising and reflecting with confidence and notes', async () => {
    const onComplete = vi.fn();
    render(<SkillPracticeModal skill={skill} isOpen onClose={vi.fn()} onComplete={onComplete} />);
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
    fireEvent.click(await screen.findByRole('button', { name: /one step at a time/i }));
    fireEvent.click(await screen.findByRole('button', { name: /begin practice/i }));
    await screen.findByRole('button', { name: /finish practice/i });
    await waitFor(() => expect(screen.queryByRole('button', { name: /begin practice/i })).not.toBeInTheDocument());
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /finish practice/i }));
    const notes = await screen.findByRole('textbox');
    await waitFor(() => expect(screen.queryByRole('button', { name: /finish practice/i })).not.toBeInTheDocument());
    fireEvent.change(notes, { target: { value: 'I feel steadier.' } });
    fireEvent.click(screen.getByRole('button', { name: '4 / 5' }));
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: /save and log/i }));
    expect(onComplete).toHaveBeenCalledWith(expect.objectContaining({ skillId: 'test-practice', notes: 'I feel steadier.', confidenceRating: 4 }));
  });
});