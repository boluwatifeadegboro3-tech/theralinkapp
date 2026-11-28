import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, it, expect } from 'vitest';
import { WorkspaceSamplePreview } from '../WorkspaceSamplePreview';

describe('WorkspaceSamplePreview', () => {
  it('lets a therapist with no clients open every workspace section', async () => {
    const { container } = render(<WorkspaceSamplePreview />);
    for (const name of ['Notes', 'Between sessions', 'Goals', 'Messages', 'Session prep']) {
      fireEvent.click(screen.getByRole('tab', { name }));
      expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true');
    }
    fireEvent.click(screen.getByRole('tab', { name: 'Goals' }));
    expect(await axe(container)).toHaveNoViolations();
  });
});
