import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { describe, it, expect, beforeAll } from 'vitest';
import { ListenToGuide } from '../ListenToGuide';
import { WaysToUse } from '../WaysToUse';

beforeAll(() => {
  // @ts-expect-error minimal stub
  window.speechSynthesis = { speak() {}, cancel() {}, pause() {}, resume() {} };
  // @ts-expect-error minimal stub
  window.SpeechSynthesisUtterance = class { constructor(public text: string) {} };
});

describe('Library modes', () => {
  it('shows all four ways and no violations', async () => {
    const { container } = render(<MemoryRouter><WaysToUse /></MemoryRouter>);
    for (const l of ['Read', 'Listen', 'Do', 'Talk']) expect(screen.getByText(l)).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
  it('offers a Listen control with no violations', async () => {
    const { container } = render(<ListenToGuide guideId="test" text="Hello" />);
    expect(screen.getByRole('button', { name: /listen/i })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
