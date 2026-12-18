import { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  buildPreview, guessMapping, parsePastedRows, parseSpreadsheetFile,
  IMPORT_TEMPLATE_CSV, MAX_IMPORT_ROWS, type ClientField,
} from '@/lib/import/clientCsv';
import { importAllowance } from '@/lib/import/planAllowance';

interface Props {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  onImported: () => void;
  /** Places left on the therapist's plan; null when unlimited, undefined while unknown. */
  clientsRemaining?: number | null;
  onUpgrade?: () => void;
}

const FIELDS: { key: ClientField; label: string; required?: boolean }[] = [
  { key: 'name', label: 'Name', required: true },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'notes', label: 'Notes' },
];
const NO_MAP: Record<ClientField, number> = { name: -1, email: -1, phone: -1, notes: -1 };
/** The invitation sender allows this many per day; the rest can be invited later from each client. */
export const DAILY_INVITE_LIMIT = 10;

interface Created { externalClientId: string; name: string; email: string | null }
interface Summary { created: number; skipped: number; overLimit: number; invited: number; failed: Created[]; notSent: number }

async function sendInvite(c: Created): Promise<boolean> {
  try {
    const { data, error } = await supabase.functions.invoke('send-external-client-invite', { body: { externalClientId: c.externalClientId } });
    return !error && data?.ok === true;
  } catch { return false; }
}

export function ImportClientsDialog({ open, onOpenChange, onImported, clientsRemaining, onUpgrade }: Props) {
  const { toast } = useToast();
  const [grid, setGrid] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Record<ClientField, number>>(NO_MAP);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [pasting, setPasting] = useState(false);
  const [pasted, setPasted] = useState('');
  const [invite, setInvite] = useState(false);
  const [progress, setProgress] = useState<string | null>(null);
  const [summary, setSummary] = useState<Summary | null>(null);

  const reset = () => { setGrid(null); setError(null); setMap(NO_MAP); setPasting(false); setPasted(''); setInvite(false); setSummary(null); setProgress(null); };
  const rows = useMemo(() => (grid ? buildPreview(grid, map) : []), [grid, map]);
  const valid = rows.filter((r) => !r.error);
  const invalid = rows.length - valid.length;
  const { allowed, overLimit } = importAllowance(valid.length, clientsRemaining);
  const toImport = valid.slice(0, allowed);
  const withEmail = toImport.filter((r) => r.email).length;

  const loadGrid = (g: string[][]) => {
    if (g.length < 2) return setError('It needs a header row and at least one client.');
    if (g.length - 1 > MAX_IMPORT_ROWS) return setError(`Please import up to ${MAX_IMPORT_ROWS} clients at a time.`);
    setGrid(g); setMap(guessMapping(g[0]));
  };
  const onFile = async (file?: File) => {
    setError(null);
    if (!file) return;
    setGrid(null);
    try { loadGrid(await parseSpreadsheetFile(file)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not read that file.'); }
  };
  const onPaste = () => {
    setError(null);
    try { loadGrid(parsePastedRows(pasted)); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not read what you pasted.'); }
  };
  const downloadTemplate = () => {
    const url = URL.createObjectURL(new Blob([IMPORT_TEMPLATE_CSV], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url; a.download = 'theralink-client-template.csv'; a.click();
    URL.revokeObjectURL(url);
  };

  /** Emails invitations three at a time; only confirmed sends are counted. */
  const inviteAll = async (people: Created[]): Promise<{ invited: number; failed: Created[] }> => {
    let invited = 0; let done = 0; const failed: Created[] = [];
    const queue = [...people];
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) {
        if (await sendInvite(next)) invited += 1; else failed.push(next);
        done += 1;
        setProgress(`Inviting ${done} of ${people.length}…`);
      }
    };
    await Promise.all([worker(), worker(), worker()]);
    setProgress(null);
    return { invited, failed };
  };

  const submit = async () => {
    if (saving || !grid || map.name < 0 || !toImport.length || error) return;
    setSaving(true);
    try {
      const { data, error: err } = await supabase.rpc('import_external_clients', {
        _rows: toImport.map(({ name, email, phone, notes }) => ({ name, email, phone, notes })),
      });
      if (err) throw err;
      if (!data || typeof data !== 'object' || Array.isArray(data)
        || typeof data.created !== 'number' || typeof data.skipped !== 'number') {
        throw new Error('Unexpected import result');
      }
      const createdClients = (Array.isArray(data.createdClients) ? data.createdClients : []) as unknown as Created[];
      const serverOver = typeof data.overLimit === 'number' ? data.overLimit : 0;
      onImported();
      const eligible = invite ? createdClients.filter((c) => c.email) : [];
      const batch = eligible.slice(0, DAILY_INVITE_LIMIT);
      const result = batch.length ? await inviteAll(batch) : { invited: 0, failed: [] as Created[] };
      setSummary({
        created: data.created, skipped: data.skipped, overLimit: overLimit + serverOver,
        invited: result.invited, failed: result.failed, notSent: eligible.length - batch.length,
      });
      if (!invite && overLimit + serverOver === 0) {
        toast({ title: `${data.created} client${data.created === 1 ? '' : 's'} imported`, description: data.skipped ? `${data.skipped} skipped (already on your list). No emails were sent.` : 'No emails were sent.' });
        reset(); onOpenChange(false);
      }
    } catch {
      toast({ title: 'Import could not be confirmed', description: 'Please retry with the same file. Clients already imported will be skipped.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const retryFailed = async () => {
    if (!summary || saving) return;
    setSaving(true);
    const result = await inviteAll(summary.failed);
    setSummary({ ...summary, invited: summary.invited + result.invited, failed: result.failed });
    setSaving(false);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (saving) return; if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import your client list</DialogTitle>
          <DialogDescription>Upload a spreadsheet from your current system, or paste the rows. Clients are added privately to your list. No one is emailed unless you choose to invite them.</DialogDescription>
        </DialogHeader>

        {summary ? (
          <div className="space-y-3 text-sm" role="status">
            <p className="font-medium text-foreground">{summary.created} client{summary.created === 1 ? '' : 's'} added to your list.</p>
            <ul className="space-y-1.5 text-muted-foreground">
              {summary.skipped > 0 && <li>{summary.skipped} skipped because they were already on your list.</li>}
              {summary.overLimit > 0 && (
                <li>
                  {summary.overLimit} not imported because your plan's client limit is reached.{' '}
                  {onUpgrade && <button type="button" className="text-primary underline underline-offset-4" onClick={onUpgrade}>Upgrade plan</button>}
                </li>
              )}
              {invite && <li>{summary.invited} invitation{summary.invited === 1 ? '' : 's'} emailed.</li>}
              {summary.notSent > 0 && <li>{summary.notSent} not invited yet: up to {DAILY_INVITE_LIMIT} invitations can be emailed per day. Invite the rest from each client's card.</li>}
            </ul>
            {summary.failed.length > 0 && (
              <div className="rounded-lg border border-border p-3">
                <p className="text-foreground">{summary.failed.length} invitation{summary.failed.length === 1 ? '' : 's'} could not be sent:</p>
                <p className="mt-1 text-muted-foreground break-words">{summary.failed.map((f) => f.name).join(', ')}</p>
                <Button variant="outline" size="sm" className="mt-2" disabled={saving} onClick={retryFailed}>Retry failed</Button>
              </div>
            )}
            {progress && <p className="text-muted-foreground">{progress}</p>}
          </div>
        ) : !grid ? (
          <div className="space-y-3">
            {pasting ? (
              <div className="space-y-2">
                <Label htmlFor="import-paste">Paste rows from your spreadsheet</Label>
                <Textarea id="import-paste" rows={7} value={pasted} onChange={(e) => setPasted(e.target.value)} placeholder={'Name\tEmail\nAlex Example\talex@example.com'} className="font-mono text-xs" />
                <p className="text-xs text-muted-foreground">Include the header row. Copy straight from Excel, Google Sheets or Numbers.</p>
                <div className="flex gap-2">
                  <Button size="sm" disabled={!pasted.trim()} onClick={onPaste}>Use these rows</Button>
                  <Button size="sm" variant="ghost" onClick={() => { setPasting(false); setError(null); }}>Upload a file instead</Button>
                </div>
              </div>
            ) : (
              <>
                <label className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-8 text-center cursor-pointer hover:bg-muted/50">
                  <Upload className="h-6 w-6 text-muted-foreground" aria-hidden />
                  <span className="text-sm font-medium">Choose a spreadsheet file</span>
                  <span className="text-xs text-muted-foreground">CSV, Excel (.xlsx) or tab-separated. Needs a header row and a name column.</span>
                  <input type="file" accept=".csv,.tsv,.txt,.xlsx,text/csv,text/plain,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" className="sr-only" aria-label="Choose a spreadsheet file" onChange={(e) => onFile(e.target.files?.[0])} />
                </label>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  <button type="button" className="text-primary underline underline-offset-4" onClick={() => setPasting(true)}>Paste from a spreadsheet instead</button>
                  <a href="/templates/theralink-client-list.xlsx" download className="text-primary underline underline-offset-4">Download the Excel template</a>
                  <button type="button" className="text-primary underline underline-offset-4" onClick={downloadTemplate}>or a CSV template</button>
                </div>
                <details className="rounded-xl border border-border p-3 text-sm">
                  <summary className="cursor-pointer font-medium text-foreground">Moving from another system?</summary>
                  <ol className="mt-3 list-decimal space-y-2 pl-5 text-muted-foreground">
                    <li><span className="text-foreground">Export your client list</span> from your current system as a spreadsheet (usually under Clients, Reports or Export) and upload it here. Only a name column is needed.</li>
                    <li><span className="text-foreground">Your clients arrive privately.</span> No one is emailed until you choose to invite them, so you can check the list first.</li>
                    <li><span className="text-foreground">Keep your calendar.</span> In Settings, copy your private calendar link into Google, Apple or Outlook so Theralink sessions sit beside your existing appointments.</li>
                    <li><span className="text-foreground">Move over at your own pace.</span> Invite a few clients first and keep your old system running until you are comfortable.</li>
                  </ol>
                </details>
              </>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {FIELDS.map((f) => (
                <div key={f.key} className="space-y-1">
                  <Label htmlFor={`map-${f.key}`}>{f.label}{f.required ? ' *' : ''}</Label>
                  <select id={`map-${f.key}`} value={map[f.key]} disabled={saving} onChange={(e) => setMap({ ...map, [f.key]: Number(e.target.value) })}
                    className="w-full rounded-md border border-input bg-background px-2 py-1.5 text-sm">
                    <option value={-1}>Not used</option>
                    {grid[0].map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">{rows.length} rows found · {valid.length} ready · {invalid} need fixing</p>
            {invalid > 0 && <p className="text-sm text-muted-foreground">Only ready rows will be imported. Correct the other rows in your spreadsheet and upload them again.</p>}
            {overLimit > 0 && (
              <p className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground">
                Your plan has room for {allowed} more client{allowed === 1 ? '' : 's'}. This list has {valid.length}, so {allowed === 0 ? 'none' : `the first ${allowed}`} will be imported.{' '}
                {onUpgrade && <button type="button" className="text-primary underline underline-offset-4" onClick={onUpgrade}>Upgrade plan</button>}
              </p>
            )}
            <div className="rounded-lg border border-border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-left"><tr><th className="p-2">Row</th><th className="p-2">Name</th><th className="p-2">Email</th><th className="p-2">Status</th></tr></thead>
                <tbody>
                  {rows.slice(0, 20).map((r) => (
                    <tr key={r.line} className="border-t border-border">
                      <td className="p-2 text-muted-foreground">{r.line}</td>
                      <td className="p-2 break-words max-w-48">{r.name || '—'}</td>
                      <td className="p-2 break-all">{r.email || '—'}</td>
                      <td className={`p-2 ${r.error ? 'text-destructive' : 'text-primary'}`}>{r.error ?? 'Ready'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {rows.length > 20 && <p className="text-xs text-muted-foreground">Showing the first 20 rows.</p>}

            <fieldset className="space-y-2 rounded-lg border border-border p-3" disabled={saving}>
              <legend className="px-1 text-sm font-medium text-foreground">Email them an invitation?</legend>
              <label className="flex items-start gap-2.5 text-sm">
                <input type="radio" name="import-invite" className="mt-1 accent-[hsl(var(--primary))]" checked={!invite} onChange={() => setInvite(false)} />
                <span>Just add them to my list. No emails.</span>
              </label>
              <label className={`flex items-start gap-2.5 text-sm ${withEmail === 0 ? 'opacity-60' : ''}`}>
                <input type="radio" name="import-invite" className="mt-1 accent-[hsl(var(--primary))]" checked={invite} disabled={withEmail === 0} onChange={() => setInvite(true)} />
                <span>
                  Add them and email each person an invitation to join me on Theralink.
                  <span className="block text-xs text-muted-foreground">
                    {withEmail} of {toImport.length} have an email and will be invited{withEmail > DAILY_INVITE_LIMIT ? ` (${DAILY_INVITE_LIMIT} today; invite the rest later)` : ''}. The email comes in your name. They create a free account, and nothing is shared until they accept.
                  </span>
                </span>
              </label>
            </fieldset>
            {progress && <p className="text-sm text-muted-foreground" role="status">{progress}</p>}
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <DialogFooter className="gap-2">
          {summary ? (
            <Button disabled={saving} onClick={() => { reset(); onOpenChange(false); }}>Done</Button>
          ) : (
            <>
              {grid && <Button variant="outline" disabled={saving} onClick={reset}>Start again</Button>}
              <Button onClick={submit} disabled={!grid || map.name < 0 || toImport.length === 0 || saving || !!error}>
                {saving ? 'Importing…' : `Import ${toImport.length} client${toImport.length === 1 ? '' : 's'}`}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
