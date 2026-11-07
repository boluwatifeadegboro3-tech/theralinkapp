import { useState } from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { axe } from 'jest-axe';
import { ProgressTabs, PROGRESS_TABS, type ProgressTab } from '../ProgressTabs';
import { TabsContent } from '@/components/ui/tabs';

function Review() {
  const [value, setValue] = useState<ProgressTab>('summary');
  return <ProgressTabs value={value} onValueChange={setValue}>
    {PROGRESS_TABS.map(([key, label]) => <TabsContent key={key} value={key}>
      <h2>{label}</h2><a href="/history">View saved entries</a>
    </TabsContent>)}
  </ProgressTabs>;
}

describe('Progress section navigation', () => {
  it('has no accessibility violations with each section open', async () => {
    const { container } = render(<Review />);
    for (const [, label] of PROGRESS_TABS) {
      fireEvent.mouseDown(screen.getByRole('tab', { name: label }), { button: 0, ctrlKey: false });
      await waitFor(() => expect(screen.getByRole('tabpanel')).toHaveAccessibleName(label));
      expect(await axe(container)).toHaveNoViolations();
    }
  });

  it('supports arrow and End keys with one tab stop', async () => {
    render(<Review />);
    const summary = screen.getByRole('tab', { name: 'Summary' });
    act(() => summary.focus());
    fireEvent.keyDown(summary, { key: 'ArrowRight' });
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Your life' })).toHaveFocus());
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'End' });
    await waitFor(() => expect(screen.getByRole('tab', { name: 'Review & share' })).toHaveFocus());
    expect(screen.getAllByRole('tab').filter((el) => el.tabIndex === 0)).toHaveLength(1);
  });
});