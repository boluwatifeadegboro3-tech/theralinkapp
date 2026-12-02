import { describe, it, expect } from 'vitest';
import type { TFunction } from 'i18next';
import { adaptiveSubline } from '../HeroGreeting';

const t = ((key: string, fallback?: string) => fallback ?? key) as unknown as TFunction;
const at = (iso: string) => new Date(iso);

describe('dashboard greeting line', () => {
  const now = at('2026-12-02T19:00:00');
  it("reflects today's check-in first", () => {
    expect(adaptiveSubline([{ created_at: '2026-12-02T09:00:00', mood_int: 2 }], ['burnt_out'], t, now)).toMatch(/heavy/);
  });
  it('remembers a hard day yesterday', () => {
    expect(adaptiveSubline([{ created_at: '2026-12-01T20:00:00', mood_int: 3 }], [], t, now)).toMatch(/Yesterday was a hard one/);
  });
  it('welcomes people back after a few days', () => {
    expect(adaptiveSubline([{ created_at: '2026-11-25T20:00:00', mood_int: 6 }], [], t, now)).toMatch(/few days/);
  });
  it('falls back to the time of day, never guessing feelings', () => {
    expect(adaptiveSubline([{ created_at: '2026-12-01T20:00:00', mood_int: 7 }], [], t, now)).toMatch(/set it down/);
    expect(adaptiveSubline([{ created_at: '2026-12-01T20:00:00', mood_int: 7 }], [], t, at('2026-12-02T23:30:00'))).toMatch(/Still up/);
  });
  it('greets someone brand new gently', () => {
    expect(adaptiveSubline([], [], t, now)).toMatch(/wherever today is/);
  });
});
