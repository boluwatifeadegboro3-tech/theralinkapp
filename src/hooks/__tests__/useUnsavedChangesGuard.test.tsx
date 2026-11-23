import { describe, it, expect } from 'vitest';
import { useState } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { createMemoryRouter, RouterProvider, Link, useNavigate } from 'react-router-dom';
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
      <Link to="/home">Leave</Link>
      <Link to="/form?tab=2">Same screen</Link>
      <button type="button" onClick={() => { guard.allowNavigation(); navigate('/home'); }}>Save</button>
    </div>
  );
}

function setup() {
  const router = createMemoryRouter(
    [
      { path: '/form', element: <Form /> },
      { path: '/home', element: <p>Home screen</p> },
    ],
    { initialEntries: ['/form'] },
  );
  render(<RouterProvider router={router} />);
  return router;
}

describe('unsaved changes guard', () => {
  it('lets people leave freely when nothing was typed', async () => {
    setup();
    await act(async () => { fireEvent.click(screen.getByText('Leave')); });
    expect(screen.getByText('Home screen')).toBeInTheDocument();
  });

  it('asks before leaving with typed text, and Keep editing keeps the text', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'half a thought' } });
    await act(async () => { fireEvent.click(screen.getByText('Leave')); });
    expect(await screen.findByText('Leave without saving?')).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByText('Keep editing')); });
    expect(screen.queryByText('Home screen')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Note')).toHaveValue('half a thought');
  });

  it('Discard and leave goes to the chosen screen', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'half a thought' } });
    await act(async () => { fireEvent.click(screen.getByText('Leave')); });
    await act(async () => { fireEvent.click(await screen.findByText('Discard and leave')); });
    expect(await screen.findByText('Home screen')).toBeInTheDocument();
  });

  it('does not ask after a successful save', async () => {
    setup();
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'saved words' } });
    await act(async () => { fireEvent.click(screen.getByText('Save')); });
    expect(screen.getByText('Home screen')).toBeInTheDocument();
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument();
  });

  it('does not ask when only the same screen changes', async () => {
    const router = setup();
    fireEvent.change(screen.getByLabelText('Note'), { target: { value: 'typing' } });
    await act(async () => { fireEvent.click(screen.getByText('Same screen')); });
    expect(router.state.location.search).toBe('?tab=2');
    expect(screen.queryByText('Leave without saving?')).not.toBeInTheDocument();
  });
});
