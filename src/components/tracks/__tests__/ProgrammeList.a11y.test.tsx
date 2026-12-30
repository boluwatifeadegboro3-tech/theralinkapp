import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { axe } from 'jest-axe';
import { ProgrammeList } from '../ProgrammeList';

const tracks = [
  { id: 't1', name: 'Anxiety: 4-week course' },
  { id: 't2', name: 'Low mood: 4-week course' },
  { id: 't3', name: 'Better sleep' },
];
const mods: Record<string, { id: string; title: string; order_index: number }[]> = {
  t1: [1, 2, 3, 4].map((n) => ({ id: `m1${n}`, title: `Anxiety module ${n}`, order_index: n })),
  t2: [1, 2].map((n) => ({ id: `m2${n}`, title: `Mood module ${n}`, order_index: n })),
  t3: [1, 2, 3].map((n) => ({ id: `m3${n}`, title: `Sleep module ${n}`, order_index: n })),
};
const base = {
  tracks,
  getTrackModules: (id: string) => mods[id] ?? [],
  getTrackProgress: (id: string) => (id === 't1' ? 50 : 10),
  onResume: vi.fn(),
  onOpen: vi.fn(),
  onBrowse: vi.fn(),
};
const renderList = (started: Parameters<typeof ProgrammeList>[0]['started']) =>
  render(<MemoryRouter><ProgrammeList {...base} started={started} /></MemoryRouter>);

describe('ProgrammeList', () => {
  it('shows the course in progress with what comes next, with no violations', async () => {
    const { container } = renderList([
      { track_id: 't1', last_module_id: 'm13', last_lesson_index: 1 },
      { track_id: 't3', last_module_id: 'm31', last_lesson_index: 0 },
    ]);
    expect(screen.getByText('Lesson 3 of 4')).toBeInTheDocument();
    expect(screen.getByText('Anxiety module 3')).toBeInTheDocument();
    expect(screen.getByText('Page 2')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeInTheDocument();
    expect(screen.getByText('Better sleep')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('offers popular courses when none is started, with no violations', async () => {
    const { container } = renderList([]);
    expect(screen.getByRole('button', { name: /Anxiety: 4-week course, Short lessons: 4/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'See all programmes' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
