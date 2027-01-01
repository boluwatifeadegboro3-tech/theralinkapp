import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';

const save = vi.hoisted(() => vi.fn().mockResolvedValue({ error: null }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'u1' }, loading: false }) }));
vi.mock('@/lib/toolEntry', () => ({ saveToolEntry: save }));

import ColdReset from '../ColdReset';
import NameIt from '../NameIt';
import TIPP from '../TIPP';

describe('Quick exercises', () => {
  it('cold reset shows who should skip it before Start, then one step at a time, with a way back', async () => {
    const { container } = render(<ColdReset />);
    expect(screen.getByText(/Skip the cold steps if you have a heart condition/)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Cold water on your face' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Next step' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Hold something cold' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Cold reset' })).toBeInTheDocument();
  });

  it('name it keeps the chosen word and saves it', async () => {
    const { container } = render(<NameIt />);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Resentment' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Resentment' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip the pause' }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: "I'm done" }));
    expect(save).toHaveBeenCalledWith(expect.objectContaining({ entryData: { feeling: 'Resentment' } }));
  });

  it('TIPP puts its photo away once a technique is open', async () => {
    const { container } = render(<TIPP />);
    expect(screen.getByRole('heading', { level: 1, name: 'TIPP skill' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Temperature/ }));
    expect(screen.queryByRole('heading', { name: 'TIPP skill' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(await axe(container)).toHaveNoViolations();
  });
});
