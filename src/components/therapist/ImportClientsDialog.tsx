import { useMemo, useState } from 'react';
import { Upload } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { buildPreview, guessMapping, parseCsv, MAX_IMPORT_ROWS, type ClientField } from '@/lib/import/clientCsv';

interface Props { open: boolean; onOpenChange: (o: boolean) => void; onImported: () => void; }

const FIELDS: { key: ClientField; label: string; required?: boolean }[] = [
  { key: 'name', label: 'Name', required: true },
  { key: 'email', label: 'Email' },
  { key: 'phone', label: 'Phone' },
  { key: 'notes', label: 'Notes' },
];

export function ImportClientsDialog({ open, onOpenChange, onImported }: Props) {
  const { toast } = useToast();
  const [grid, setGrid] = useState<string[][] | null>(null);
  const [map, setMap] = useState<Record<ClientField, number>>({ name: -1, email: -1, phone: -1, notes: -1 });
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const reset = () => { setGrid(null); setError(null); setMap({ name: -1, email: -1, phone: -1, notes: -1 }); };
  const rows = useMemo(() => (grid ? buildPreview(grid, map) : []), [grid, map]);
  const valid = rows.filter((r) => !r.error);
  const invalid = rows.length - valid.length;

  const onFile = async (file?: File) => {
    setError(null);
    if (!file) return;
    setGrid(null);
    if (file.size > 2_000_000) return setError('That file is too large. Please keep it under 2 MB.');
    try {
      const g = parseCsv(await file.text());
      if (g.length < 2) return setError('The file needs a header row and at least one client.');
      if (g.length - 1 > MAX_IMPORT_ROWS) return setError(`Please import up to ${MAX_IMPORT_ROWS} clients at a time.`);
      setGrid(g); setMap(guessMapping(g[0]));
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not read that file.'); }
  };

  const submit = async () => {
    if (saving || !grid || map.name < 0 || !valid.length || error) return;
    setSaving(true);
    try {
      const { data, error: err } = await supabase.rpc('import_external_clients', {
        _rows: valid.map(({ name, email, phone, notes }) => ({ name, email, phone, notes })),
      });
      if (err) throw err;
      if (!data || typeof data !== 'object' || Array.isArray(data)
        || typeof data.created !== 'number' || typeof data.skipped !== 'number') {
        throw new Error('Unexpected import result');
      }
      toast({ title: `${data.created} client${data.created === 1 ? '' : 's'} imported`, description: data.skipped ? `${data.skipped} skipped (already on your list). No emails were sent.` : 'No emails were sent.' });
      onImported(); reset(); onOpenChange(false);
    } catch {
      toast({ title: 'Import could not be confirmed', description: 'Please retry with the same file. Clients already imported will be skipped.', variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (saving) return; if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="max-w-2xl max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import clients from a spreadsheet</DialogTitle>
          <DialogDescription>Upload a CSV file exported from your current system. Clients are added privately to your list. No one is emailed.</DialogDescription>
        </DialogHeader>

        {!grid ? (
          <label className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border p-8 text-center cursor-pointer hover:bg-muted/50">
            <Upload className="h-6 w-6 text-muted-foreground" aria-hidden />
            <span className="text-sm font-medium">Choose a CSV file</span>
            <span className="text-xs text-muted-foreground">Needs a header row. A name column is required.</span>
            <input type="file" accept=".csv,text/csv" className="sr-only" aria-label="Choose a CSV file" onChange={(e) => onFile(e.target.files?.[0])} />
          </label>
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
          </div>
        )}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}

        <DialogFooter className="gap-2">
          {grid && <Button variant="outline" disabled={saving} onClick={reset}>Choose another file</Button>}
          <Button onClick={submit} disabled={!grid || map.name < 0 || valid.length === 0 || saving || !!error}>
            {saving ? 'Importing…' : `Import ${valid.length} client${valid.length === 1 ? '' : 's'}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
