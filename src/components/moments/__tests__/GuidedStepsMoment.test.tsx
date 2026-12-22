import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor, cleanup } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { Wind, PenLine, Compass } from 'lucide-react';
import '@/i18n';

const { save, clearActivity, momentNav } = vi.hoisted(() => ({ save: vi.fn(), clearActivity: vi.fn(), momentNav: vi.fn() }));
vi.mock('@/lib/auth', () => ({ useAuth: () => ({ user: { id: 'moment-test' } }) }));
vi.mock('@/hooks/useMomentState', () => ({ useMomentNavigate: () => momentNav, useMomentState: (_key: string, initial: unknown) => useState(initial) }));
vi.mock('@/lib/toolEntry', () => ({ saveToolEntry: save }));
vi.mock('@/lib/activeActivity', () => ({ resumeStepFor: () => 0, saveActiveActivity: vi.fn(), clearActiveActivity: clearActivity }));
vi.mock('@/lib/memory', () => ({ rememberFromText: vi.fn() }));
vi.mock('@/hooks/usePageMeta', () => ({ usePageMeta: vi.fn() }));
vi.mock('@/components/moments/MomentChrome', () => ({ MomentChrome: ({ children }: { children: React.ReactNode }) => <main>{children}</main> }));
vi.mock('@/components/moments/MomentReflection', () => ({ MomentReflection: ({ engaged }: { engaged: boolean }) => <output data-testid="engaged">{String(engaged)}</output> }));
vi.mock('@/components/transitions/SoftTransition', () => ({ SoftTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('framer-motion', () => ({ AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</> }));
vi.mock('@/components/BreathingVisual', () => ({ BreathingVisual: () => <div /> }));
vi.mock('@/components/library/ListenToGuide', () => ({ ListenToGuide: ({ onEnded }: { onEnded: () => void }) => <button onClick={onEnded}>End test narration</button> }));

import { GuidedStepsMoment, type GuidedStep } from '../GuidedStepsMoment';
import { PRESSURE_MOMENTS } from '@/pages/moments/pressureMoments';
import { orderStepsForChoice } from '@/lib/momentChoice';

const show = (steps: GuidedStep[], address = '/moments/test') => render(<MemoryRouter initialEntries={[address]}><GuidedStepsMoment momentId="test" route="/moments/test" resumeTitle="Test" toolType="test_words" headingPlain="Test" headingEmphasis="Moment" subtitle="" howItWorks="" steps={steps} finishLabel="Finish" doneText="Pause here" /></MemoryRouter>);

describe('Moment practice and saving', () => {
  it('an instruction advances without a Done/next tap and never invents completed practice', async () => {
    vi.useFakeTimers();
    show([{ icon: Wind, label: 'Notice the room', body: 'Look around at your pace.' }, { icon: PenLine, label: 'Write', body: '', kind: 'write', field: 'thought' }]);
    await act(async () => { vi.advanceTimersByTime(12000); });
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
    expect(screen.getByTestId('engaged')).toHaveTextContent('false');
  });
  beforeEach(() => { vi.clearAllMocks(); vi.stubGlobal('IntersectionObserver', undefined); save.mockResolvedValue({ error: null }); });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('narration cannot complete breathing; completing the visible practice advances once', async () => {
    vi.useFakeTimers();
    show([{ icon: Wind, label: 'Breathe', body: '', kind: 'breath', durationSeconds: 30 }, { icon: PenLine, label: 'Write', body: '', kind: 'write', field: 'thought' }]);
    fireEvent.click(screen.getByRole('button', { name: 'End test narration' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(29000); });
    expect(screen.queryByRole('textbox')).toBeNull();
    await act(async () => { vi.advanceTimersByTime(1000); });
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    await act(async () => { vi.advanceTimersByTime(60000); });
    expect(screen.queryByTestId('engaged')).toBeNull();
  });

  it('coming back from writing or Thera asks how you are now instead of starting over', () => {
    show([{ icon: Wind, label: 'Notice the room', body: 'Look around.' }], '/moments/test?reflect=1');
    expect(screen.getByTestId('engaged')).toBeInTheDocument();
    expect(screen.queryByText('Notice the room')).toBeNull();
  });

  it('a final choice saves the selected answer, not the previous render', async () => {
    show([{ icon: Compass, label: 'Choose support', body: '', kind: 'choice', field: 'support', options: ['Ask for help', 'Rest'] }]);
    fireEvent.click(screen.getByRole('button', { name: 'Ask for help' }));
    fireEvent.click(screen.getByRole('button', { name: 'Finish this Moment' }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ userId: 'moment-test', toolType: 'test_words', entryData: { support: 'Ask for help' } }));
    expect(await screen.findByTestId('engaged')).toHaveTextContent('true');
  });

  it('a choice takes several answers plus their own words, saved together', async () => {
    show([{ icon: Compass, label: 'Choose support', body: '', kind: 'choice', field: 'support', options: ['Ask for help', 'Rest'] }]);
    expect(screen.getByRole('button', { name: 'Finish this Moment' })).toBeDisabled();
    fireEvent.click(screen.getByRole('button', { name: 'Ask for help' }));
    fireEvent.click(screen.getByRole('button', { name: 'Rest' }));
    expect(screen.getByRole('button', { name: 'Rest' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(screen.getByRole('button', { name: 'Something else' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'In your own words' }), { target: { value: 'A walk outside' } });
    fireEvent.click(screen.getByRole('button', { name: 'Finish this Moment' }));
    await waitFor(() => expect(save).toHaveBeenCalledWith({ userId: 'moment-test', toolType: 'test_words', entryData: { support: 'Ask for help; Rest; A walk outside' } }));
  });

  it('their own words move the matching steps first, the same as tapping that option', async () => {
    show([
      { icon: Compass, label: 'What is strongest?', body: '', kind: 'choice', field: 'feel', options: ['Heart', 'Air'], optionTags: ['For a pounding heart', 'For short breath'], optionKeywords: [['heart'], ['breath', 'air']] },
      { icon: Wind, label: 'Heart step', body: '', forOption: [0], waitForTap: true },
      { icon: Wind, label: 'Air step', body: '', forOption: [1], waitForTap: true },
    ]);
    fireEvent.click(screen.getByRole('button', { name: 'Something else' }));
    fireEvent.change(screen.getByRole('textbox', { name: 'In your own words' }), { target: { value: 'I am so short of breath' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(await screen.findByRole('heading', { name: 'Air step' })).toBeInTheDocument();
    expect(screen.getByText('For short breath')).toBeInTheDocument();
  });

  it('a question offers Thera, carrying the Moment, the step and what they have chosen so far', async () => {
    show([{ icon: Compass, label: 'Choose support', body: '', kind: 'choice', field: 'support', options: ['Ask for help', 'Rest'] }]);
    fireEvent.click(screen.getByRole('button', { name: 'Rest' }));
    fireEvent.click(screen.getByRole('button', { name: 'Talk to Thera' }));
    const url = new URL(momentNav.mock.calls[0][0], 'https://x.test');
    expect(url.pathname).toBe('/thera');
    expect(url.searchParams.get('from')).toBe('moment_test');
    expect(url.searchParams.get('paused')).toBe('Test');
    expect(url.searchParams.get('pausedStep')).toBe('Choose support');
    expect(url.searchParams.get('ref')).toBe('Rest');
    expect(await axe(document.body)).toHaveNoViolations();
  });

  it('practice does not advance while its instructions are below the screen', async () => {
    vi.useFakeTimers();
    let observeVisibility: ((entries: { isIntersecting: boolean }[]) => void) | undefined;
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback: typeof observeVisibility) { observeVisibility = callback; }
      observe() {} disconnect() {}
    });
    show([{ icon: Wind, label: 'Breathe', body: '', kind: 'breath', durationSeconds: 30 }, { icon: PenLine, label: 'Write', body: '', kind: 'write', field: 'thought' }]);
    await act(async () => { vi.advanceTimersByTime(60000); });
    expect(screen.queryByRole('textbox')).toBeNull();
    observeVisibility?.([{ isIntersecting: true }]);
    await act(async () => { vi.advanceTimersByTime(30000); });
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('failed saving keeps the words editable and permits a successful retry', async () => {
    save.mockResolvedValueOnce({ error: { message: 'offline' } });
    show([{ icon: PenLine, label: 'My next step', body: '', kind: 'write', field: 'step' }]);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Ask my friend to listen' } });
    fireEvent.click(screen.getByRole('button', { name: 'Finish this Moment' }));
    await screen.findByRole('alert');
    expect(screen.getByRole('textbox')).toHaveValue('Ask my friend to listen');
    expect(screen.queryByTestId('engaged')).toBeNull();
    expect(clearActivity).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Finish this Moment' }));
    expect(await screen.findByTestId('engaged')).toHaveTextContent('true');
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('skipping every step leaves the activity uncompleted and saves no invented writing', async () => {
    show([{ icon: Wind, label: 'Breathe', body: '' }, { icon: PenLine, label: 'Write', body: '', kind: 'write', field: 'thought' }]);
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
    fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
    expect(await screen.findByTestId('engaged')).toHaveTextContent('false');
    expect(save).not.toHaveBeenCalled();
  });

  it('choice and writing states have no accessibility violations', async () => {
    const { container } = show([{ icon: Compass, label: 'Choose support', body: '', kind: 'choice', field: 'support', options: ['Rest', 'Ask for help'] }, { icon: PenLine, label: 'My words', body: '', kind: 'write', field: 'words' }]);
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Rest' }));
    fireEvent.click(screen.getByRole('button', { name: 'Something else' }));
    expect(await axe(container)).toHaveNoViolations();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'I need a pause' } });
    expect(await axe(container)).toHaveNoViolations();
  });

  for (const [id, { meta: _meta, ...props }] of Object.entries(PRESSURE_MOMENTS)) {
    it(`${id} carries the person's choice and exact writing into its own saved entry`, async () => {
      render(<MemoryRouter><GuidedStepsMoment {...props} /></MemoryRouter>);
      const expected: Record<string, string> = {};
      // Follow the steps this person would see after tapping each choice's first option.
      const choiceIndex = props.steps.findIndex((s) => s.kind === 'choice' && s.field && (s.optionTags || s.optionKeywords || props.steps.some((x) => x.forOption || x.onlyFor)));
      const visible = orderStepsForChoice(props.steps, choiceIndex, choiceIndex >= 0 ? [0] : [], props.steps[choiceIndex]?.optionTags);
      const next = /^(Continue|Done, next|Finish this Moment)$/;
      for (const step of visible) {
        if (step.kind === 'choice' && step.field && step.options?.[0]) {
          expected[step.field] = step.options[0];
          fireEvent.click(screen.getByRole('button', { name: step.options[0] }));
          fireEvent.click(screen.getByRole('button', { name: next }));
        } else if (step.kind === 'write' && step.field) {
          expected[step.field] = `My real answer for ${id}`;
          fireEvent.change(screen.getByRole('textbox'), { target: { value: expected[step.field] } });
          fireEvent.click(screen.getByRole('button', { name: next }));
        } else {
          fireEvent.click(screen.getByRole('button', { name: 'Skip this step' }));
        }
      }
      await screen.findByTestId('engaged');
      expect(save).toHaveBeenCalledWith({ userId: 'moment-test', toolType: props.toolType, entryData: expected });
    });
  }
});