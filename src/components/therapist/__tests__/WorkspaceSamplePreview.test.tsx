import { render, screen, fireEvent } from '@testing-library/react';
import { axe } from 'jest-axe';
import { describe, it, expect } from 'vitest';
import { WorkspaceSamplePreview } from '../WorkspaceSamplePreview';

describe('WorkspaceSamplePreview', () => {
  it('stays folded until the therapist chooses to view the sample', () => {
    render(<WorkspaceSamplePreview />);
    expect(screen.queryByRole('tab', { name: 'Notes' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /view sample workspace/i }));
    expect(screen.getByRole('tab', { name: 'Notes' })).toBeInTheDocument();
  });

  it('lets a therapist open every section and fill in a note', async () => {
    const { container } = render(<WorkspaceSamplePreview defaultOpen />);
    for (const name of ['Notes', 'Between sessions', 'Goals', 'Messages', 'Session prep']) {
      fireEvent.click(screen.getByRole('tab', { name }));
      expect(screen.getByRole('tab', { name })).toHaveAttribute('aria-selected', 'true');
    }
    fireEvent.click(screen.getByRole('tab', { name: 'Notes' }));
    fireEvent.change(screen.getByLabelText('Subjective'), { target: { value: 'Typed by me' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save note' }));
    expect(screen.getByText('Today — Typed by me')).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });
});
