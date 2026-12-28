import { axe } from 'jest-axe';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@/test/test-utils';
import { mockSupabaseClient } from '@/test/mocks/supabase';

vi.mock('@/integrations/supabase/client', () => ({ supabase: mockSupabaseClient }));

import { useLocation } from 'react-router-dom';
import ResetPassword from '../ResetPassword';

/** Shows where the person was sent, and what went with them. */
const Where = () => {
  const { pathname, search, state } = useLocation();
  return <output>{`${pathname}${search} ${state?.email ?? ''}`}</output>;
};

describe('an old password link', () => {
  it('says so calmly, offers a new one and human help, and has no accessibility faults', async () => {
    mockSupabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session: null }, error: null });
    const { container } = render(<ResetPassword />);
    expect(await screen.findByRole('heading', { name: 'This link has expired' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Get a new link' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Back' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Get help now' })).toHaveAttribute('href', '/get-help');
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe('a working password link', () => {
  const open = async () => {
    mockSupabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session: { user: { id: 'u1' } } }, error: null });
    const result = render(<ResetPassword />);
    await screen.findByRole('heading', { name: 'Choose a new password' });
    return result;
  };
  const save = (password: string) => {
    fireEvent.change(screen.getByLabelText('New password'), { target: { value: password } });
    fireEvent.click(screen.getByRole('button', { name: 'Save password' }));
  };

  it('says the rule from the start and refuses a short password on the page', async () => {
    const { container } = await open();
    expect(screen.getByText('At least 6 characters')).toBeInTheDocument();
    save('abc');
    expect(await screen.findByRole('alert')).toHaveTextContent('Password must be at least 6 characters');
    expect(screen.getByLabelText('New password')).toHaveFocus();
    expect(mockSupabaseClient.auth.updateUser).not.toHaveBeenCalled();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('keeps what was typed when saving fails, and says why', async () => {
    await open();
    mockSupabaseClient.auth.updateUser.mockResolvedValueOnce({ error: { code: 'same_password', status: 422, message: 'x' } });
    save('sunflower9');
    expect(await screen.findByRole('alert')).toHaveTextContent("That's already your password.");
    expect(screen.getByLabelText('New password')).toHaveValue('sunflower9');
  });

  it('saves the new password, signs out everywhere and waits for the person to go on', async () => {
    const { container } = await open();
    mockSupabaseClient.auth.updateUser.mockResolvedValueOnce({ data: { user: { email: 'ada@example.com' } }, error: null });
    save('sunflower9');
    await waitFor(() => expect(mockSupabaseClient.auth.updateUser).toHaveBeenCalledWith({ password: 'sunflower9' }));
    expect(await screen.findByRole('heading', { name: 'Your new password is saved' })).toHaveFocus();
    expect(mockSupabaseClient.auth.signOut).toHaveBeenCalledWith();
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument();
    expect(await axe(container)).toHaveNoViolations();
  });

  it('signs out on this device when someone goes back without saving', async () => {
    await open();
    fireEvent.click(screen.getByRole('button', { name: 'Back' }));
    await waitFor(() => expect(mockSupabaseClient.auth.signOut).toHaveBeenCalledWith({ scope: 'local' }));
  });

  it('takes the email along to sign in, but never in the address', async () => {
    mockSupabaseClient.auth.getSession.mockResolvedValueOnce({ data: { session: { user: { id: 'u1' } } }, error: null });
    render(<><ResetPassword /><Where /></>);
    await screen.findByRole('heading', { name: 'Choose a new password' });
    mockSupabaseClient.auth.updateUser.mockResolvedValueOnce({ data: { user: { email: 'ada@example.com' } }, error: null });
    save('sunflower9');
    fireEvent.click(await screen.findByRole('button', { name: 'Sign in' }));
    expect(screen.getByRole('status')).toHaveTextContent('/auth?mode=login ada@example.com');
  });
});
