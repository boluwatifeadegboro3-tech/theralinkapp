import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { CrisisSupportLink } from '@/components/shared/CrisisSupportLink';
import { Conversation } from '../components/Conversation';

const props = {
  question: 'What part of it follows you home?', suggestions: ['Unfinished work', 'My manager'],
  thinking: false, onChange: vi.fn(), onVoiceFilled: vi.fn(), onFinish: vi.fn(),
};

describe('the check-in question', () => {
  it('has no accessibility faults with answers above it and quick answers to tap', async () => {
    const onSend = vi.fn();
    const turns = [{ question: 'How is today?', answer: 'Long.' }, { question: 'What made it long?', answer: 'Work.' }];
    const { container } = render(<><Conversation {...props} turns={turns} value="" onSend={onSend} /><CrisisSupportLink footer /></>);
    expect(screen.getByRole('heading', { name: props.question })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'My manager' }));
    expect(onSend).toHaveBeenCalledWith('My manager');
  });

  it('takes them to the box when Continue is tapped with nothing written', () => {
    const onSend = vi.fn();
    const { rerender } = render(<Conversation {...props} turns={[]} value="  " onSend={onSend} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(onSend).not.toHaveBeenCalled();
    expect(screen.getByRole('textbox')).toHaveFocus();
    rerender(<Conversation {...props} turns={[]} value="My manager" onSend={onSend} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue/ }));
    expect(onSend).toHaveBeenCalledTimes(1);
  });

  it('opens urgent help from the foot of the screen, by hand or by the safety check', async () => {
    const { rerender } = render(<CrisisSupportLink footer openSignal={0} />);
    expect(screen.getByText(/In danger right now\?/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Get help now' }));
    fireEvent.keyDown(await screen.findByRole('dialog'), { key: 'Escape' });
    rerender(<CrisisSupportLink footer openSignal={1} />);
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });
});
