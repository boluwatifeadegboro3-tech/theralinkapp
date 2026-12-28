import { describe, expect, it, vi } from 'vitest';
import { axe } from 'jest-axe';
import { fireEvent, render, screen } from '@/test/test-utils';
import { StuckIdeas } from '../StuckIdeas';
import { asksWhatToDo, saysDontKnow } from '@/lib/stuckAnswer';

describe('ideas when someone writes "I don\'t know"', () => {
  it('recognises not knowing, and nothing else', () => {
    for (const text of ["I don't know", 'i dont know.', 'idk', "I'm not sure", 'No idea', "I don't know what to do"]) expect(saysDontKnow(text)).toBe(true);
    for (const text of ['', "I don't know my neighbour well, so I will say hello", 'Call my sister']) expect(saysDontKnow(text)).toBe(false);
  });

  it('offers first steps only for questions about what to do', () => {
    expect(asksWhatToDo('What will you do first?')).toBe(true);
    expect(asksWhatToDo('What is one small step you could take?')).toBe(true);
    expect(asksWhatToDo('What went well today?')).toBe(false);
  });

  it('suggests steps that fit the exercise and puts the tapped one in the box', async () => {
    const onUse = vi.fn();
    const { container } = render(<StuckIdeas answer="I don't know" question="What will you do first?" about="Worry about my exam on Friday" onUse={onUse} />);
    expect(screen.getByRole('status')).toHaveTextContent("Since you said you don't know");
    fireEvent.click(screen.getByRole('button', { name: 'Write down the one topic or task due first.' }));
    expect(onUse).toHaveBeenCalledWith('Write down the one topic or task due first.');
    expect(await axe(container)).toHaveNoViolations();
  });

  it("leads with the question's own worked example", () => {
    render(<StuckIdeas answer="not sure" question="Who do you see in passing?" about="loneliness" example="The man with the greyhound." onUse={() => {}} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'The man with the greyhound.' })).toBeInTheDocument();
  });

  it("offers the exercise's own examples, closest first, without repeats", () => {
    render(<StuckIdeas answer="I don't know" question="My boundary" about="boundary Work" examples={['No work emails after 7pm', 'Need notice for visits', 'No work emails after 7pm']} onUse={() => {}} />);
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['No work emails after 7pm', 'Need notice for visits']);
  });

  it('stays out of the way for a real answer, or a question with nothing to suggest', () => {
    const { container, rerender } = render(<StuckIdeas answer="Call my sister" question="What will you do first?" about="family" onUse={() => {}} />);
    expect(container).toBeEmptyDOMElement();
    rerender(<StuckIdeas answer="I don't know" question="What went well today?" about="gratitude" onUse={() => {}} />);
    expect(container).toBeEmptyDOMElement();
  });
});
