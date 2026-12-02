import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, it, expect, beforeAll } from 'vitest';
import { SleepSounds, SLEEP_TRACKS } from '../SleepSounds';

beforeAll(() => {
  window.HTMLMediaElement.prototype.play = function () { this.dispatchEvent(new Event('play')); return Promise.resolve(); };
  window.HTMLMediaElement.prototype.pause = function () { this.dispatchEvent(new Event('pause')); };
});

describe('Sleep sounds', () => {
  it('lists every sound and has no violations while playing', async () => {
    const { container } = render(<SleepSounds />);
    for (const t of SLEEP_TRACKS) expect(screen.getByText(t.label)).toBeInTheDocument();
    fireEvent.click(screen.getByText('Soft rain'));
    expect(await axe(container)).toHaveNoViolations();
  });
  it('spoken wind-downs do not loop, sounds do', () => {
    expect(SLEEP_TRACKS.filter((t) => !t.loop).map((t) => t.id)).toEqual(['let-the-day-go', 'body-scan-for-sleep']);
  });
});

describe('8D sound', () => {
  it('is off by default, can be switched on and is remembered', async () => {
    localStorage.clear();
    const { container, unmount } = render(<SleepSounds />);
    const toggle = screen.getByRole('switch', { name: '8D sound' });
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(await axe(container)).toHaveNoViolations();
    unmount();
    render(<SleepSounds />);
    expect(screen.getByRole('switch', { name: '8D sound' })).toHaveAttribute('aria-checked', 'true');
  });

  it('has a file for every sound', async () => {
    const fs = await import('node:fs');
    for (const t of SLEEP_TRACKS) expect(fs.existsSync(`public/audio/sleep/${t.id}.mp3`)).toBe(true);
  });
});
