import { axe } from 'jest-axe';
import { expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@/test/test-utils';
import { IntroPage } from '../IntroPage';

it('says who the example is about, then shows their answers and how it went', async () => {
  const begin = vi.fn();
  const { container } = render(<IntroPage why="It helps." scene="Ada misses talking to her husband." careful="Only if you are safe." basis="Research" example={[{ label: 'What do you need?', text: 'To talk at dinner.' }]} afterwards={[{ label: 'How was it?', text: 'Good.' }]} onBegin={begin} />);
  expect(await axe(container)).toHaveNoViolations();
  fireEvent.click(screen.getByRole('button', { name: /See what they wrote/ }));
  expect(screen.getByText('Ada misses talking to her husband.')).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'How it went' })).toBeInTheDocument();
  expect(await axe(container)).toHaveNoViolations();
  fireEvent.click(screen.getByRole('button', { name: 'Now you' }));
  expect(begin).toHaveBeenCalled();
});
