import { beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import ToolkitNeeds, { ToolkitNeedsStart } from '../ToolkitNeeds';
import { clearNeeds } from '@/lib/needsChoice';

const auth = { user: { id: 'u1' }, profile: { country: 'GB' } };
vi.mock('@/lib/auth', () => ({ useAuth: () => auth }));
vi.mock('@/hooks/useSkillPractice', () => ({ useSkillPractice: () => ({ skills: [{ id: 'p1', name: 'Start Softly', duration_minutes: 5, category: 'social' }] }) }));
vi.mock('@/components/layout/DesktopShell', () => ({ DesktopShell: ({ children }: { children: React.ReactNode }) => <div>{children}</div> }));
vi.mock('@/components/MobileBottomNav', () => ({ MobileBottomNav: () => null }));

const open = (path = '/toolkit/needs') => render(
  <MemoryRouter initialEntries={[path]}>
    <Routes>
      <Route path="/toolkit/needs" element={<ToolkitNeeds />} />
      <Route path="/toolkit/needs/start" element={<ToolkitNeedsStart />} />
    </Routes>
  </MemoryRouter>,
);
const tick = (name: string) => fireEvent.click(screen.getByRole('checkbox', { name }));

describe('What do you need right now?', () => {
  beforeEach(() => clearNeeds());

  it('allows three, but always lets someone tick staying safe', async () => {
    const { container } = open();
    expect(screen.queryByRole('button', { name: 'Show me' })).not.toBeInTheDocument();
    ['To calm down', 'To sleep', 'To make a decision'].forEach(tick);
    expect(screen.getByRole('checkbox', { name: 'To feel less alone' })).toBeDisabled();
    expect(screen.getByRole('checkbox', { name: 'To stay safe' })).toBeEnabled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('shows one place to start, then the rest', async () => {
    const { container } = open();
    tick('To calm down'); tick('To say something difficult');
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Start here' })).toBeInTheDocument();
    const practice = screen.getByRole('link', { name: /Start Softly/ });
    expect(practice).toHaveAttribute('href', '/toolkit?view=skills&openSkill=p1&returnTo=%2Ftoolkit%2Fneeds%2Fstart');
    expect(await axe(container)).toHaveNoViolations();
  });

  it('puts people first when someone needs to stay safe, whatever else is ticked', async () => {
    const { container } = open();
    tick('To calm down'); tick('To stay safe');
    fireEvent.click(screen.getByRole('button', { name: 'Show me' }));
    expect(screen.getByRole('link', { name: 'Call Samaritans' })).toHaveAttribute('href', 'tel:116123');
    expect(screen.getByRole('link', { name: 'Emergency services: 999' })).toHaveAttribute('href', 'tel:999');
    expect(screen.queryByText('Start here')).not.toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('goes back to the list when nothing was ticked', () => {
    open('/toolkit/needs/start');
    expect(screen.getByRole('checkbox', { name: 'To calm down' })).not.toBeChecked();
  });
});
