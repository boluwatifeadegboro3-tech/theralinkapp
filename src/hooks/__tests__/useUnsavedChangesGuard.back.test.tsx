import { describe, it, expect } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, useNavigate } from 'react-router-dom';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';

function Form() {
  const [text, setText] = useState('');
  const navigate = useNavigate();
  const guard = useUnsavedChangesGuard(text.trim().length > 0);
  return (
    <div>
      <UnsavedChangesDialog guard={guard} />
      <label>Note<textarea value={text} onChange={(e) => setText(e.target.value)} /></label>
      <button type="button" onClick={() => navigate(-1)}>Back</button>
    </div>
  );
}

describe('discard and leave with Back', () => {
  it('goes back after Discard and leave', async () => {
    const router = createMemoryRouter(
      [{ path: '/form', element: <Form /> }, { path: '/home', element: <p>Home screen</p> }],
      { initialEntries: ['/home', '/form'], initialIndex: 1 },
    );
    render(<RouterProvider router={router} />);
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'half a thought' } });
    await act(async () => { fireEvent.click(screen.getByText('Back')); });
    const btn = await screen.findByText('Discard and leave');
    await act(async () => {
      fireEvent.pointerDown(btn); fireEvent.mouseDown(btn); fireEvent.pointerUp(btn); fireEvent.mouseUp(btn); fireEvent.click(btn);
    });
    expect(await screen.findByText('Home screen')).toBeInTheDocument();
  });
});
