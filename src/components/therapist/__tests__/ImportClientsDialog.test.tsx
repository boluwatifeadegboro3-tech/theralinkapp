import { describe, it, expect, vi, beforeEach } from 'vitest';
import { axe } from 'jest-axe';
import { render, screen, fireEvent, waitFor } from '@/test/test-utils';
import { ImportClientsDialog } from '../ImportClientsDialog';

const { rpc, toast, invoke } = vi.hoisted(() => ({ rpc: vi.fn(), toast: vi.fn(), invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({ supabase: { rpc, functions: { invoke } } }));
vi.mock('@/hooks/use-toast', () => ({ useToast: () => ({ toast }) }));

function upload(text: string) {
  const file = new File([text], 'clients.csv', { type: 'text/csv' });
  Object.defineProperty(file, 'text', { value: () => Promise.resolve(text) });
  fireEvent.change(screen.getByLabelText('Choose a spreadsheet file'), { target: { files: [file] } });
}

describe('client import dialog', () => {
  beforeEach(() => { vi.clearAllMocks(); rpc.mockResolvedValue({ data: { created: 1, skipped: 0 }, error: null }); });

  it('imports only validated rows and refreshes the client list after saving', async () => {
    const onImported = vi.fn();
    const onOpenChange = vi.fn();
    render(<ImportClientsDialog open onOpenChange={onOpenChange} onImported={onImported} />);
    upload('Name,Email,Phone,Notes\nAlex,ALEX@example.com,123,Intake\nBob,invalid,,');
    fireEvent.click(await screen.findByRole('button', { name: 'Import clients (1)' }));
    await waitFor(() => expect(onImported).toHaveBeenCalledOnce());
    expect(rpc).toHaveBeenCalledWith('import_external_clients', {
      _rows: [{ name: 'Alex', email: 'alex@example.com', phone: '123', notes: 'Intake' }],
    });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it('has no accessibility violations with the actual preview and mapping controls shown', async () => {
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={vi.fn()} />);
    upload('Name,Email\nAlex,alex@example.com');
    await screen.findByRole('button', { name: 'Import clients (1)' });
    expect(await axe(screen.getByRole('dialog'))).toHaveNoViolations();
  });

  it('recovers from a thrown request without closing or reporting success', async () => {
    rpc.mockRejectedValue(new Error('Network failed'));
    const onImported = vi.fn();
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={onImported} />);
    upload('Name\nAlex');
    const submit = await screen.findByRole('button', { name: 'Import clients (1)' });
    fireEvent.click(submit);
    await waitFor(() => expect(toast).toHaveBeenCalledWith(expect.objectContaining({ title: 'Import could not be confirmed' })));
    expect(onImported).not.toHaveBeenCalled();
    expect(submit).toBeEnabled();
  });

  it('rejects more than 500 client rows without calling the import function', async () => {
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={vi.fn()} />);
    upload('Name\n' + Array.from({ length: 501 }, (_, i) => `Client ${i}`).join('\n'));
    await screen.findByRole('alert');
    expect(screen.getByRole('button', { name: /^Import( 0 clients)?$/ })).toBeDisabled();
    expect(rpc).not.toHaveBeenCalled();
  });

  it('does not email anyone unless the therapist chooses to, and reports only confirmed invitations', async () => {
    rpc.mockResolvedValue({ data: { created: 2, skipped: 0, overLimit: 0, createdClients: [
      { externalClientId: 'e1', name: 'Alex', email: 'alex@example.com' },
      { externalClientId: 'e2', name: 'Bo', email: 'bo@example.com' },
      { externalClientId: 'e3', name: 'Cy', email: null },
    ] }, error: null });
    invoke.mockImplementation((_fn: string, { body }: { body: { externalClientId: string } }) =>
      Promise.resolve(body.externalClientId === 'e1' ? { data: { ok: true }, error: null } : { data: null, error: new Error('rate') }));
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={vi.fn()} />);
    upload('Name,Email\nAlex,alex@example.com\nBo,bo@example.com\nCy,');
    await screen.findByRole('button', { name: 'Import clients (3)' });
    expect(screen.getByRole('radio', { name: /just add them to my list/i })).toBeChecked();
    fireEvent.click(screen.getByRole('radio', { name: /email each person an invitation/i }));
    fireEvent.click(screen.getByRole('button', { name: 'Import clients (3)' }));
    expect(await screen.findByText('Invitations emailed: 1')).toBeInTheDocument();
    expect(invoke).toHaveBeenCalledTimes(2);
    expect(screen.getByText('Invitations that could not be sent: 1')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Retry failed' })).toBeInTheDocument();
  });

  it('imports only as many clients as the plan has room for', async () => {
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={vi.fn()} clientsRemaining={2} onUpgrade={vi.fn()} />);
    upload('Name\nAlex\nBo\nCy\nDee');
    fireEvent.click(await screen.findByRole('button', { name: 'Import clients (2)' }));
    await waitFor(() => expect(rpc).toHaveBeenCalledOnce());
    expect(rpc.mock.calls[0][1]._rows.map((r: { name: string }) => r.name)).toEqual(['Alex', 'Bo']);
    expect(screen.getByRole('button', { name: 'Upgrade plan' })).toBeInTheDocument();
  });

  it('accepts rows pasted from a spreadsheet', async () => {
    render(<ImportClientsDialog open onOpenChange={vi.fn()} onImported={vi.fn()} />);
    fireEvent.click(screen.getByRole('button', { name: /paste rows instead/i }));
    fireEvent.change(screen.getByLabelText(/paste rows/i), { target: { value: 'Name\tEmail\nAlex\talex@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Use these rows' }));
    expect(await screen.findByRole('button', { name: 'Import clients (1)' })).toBeEnabled();
  });
});