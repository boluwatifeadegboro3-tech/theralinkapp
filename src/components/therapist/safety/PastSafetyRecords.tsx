import { useEffect, useState } from 'react';
import { ArrowLeft, Clock } from 'lucide-react';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { DiscardChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSafetySteps } from '@/hooks/useSafetySteps';
import { useSay } from '@/i18n/plain';
import { listAllSafetyRecords, type SafetyRecord } from '@/lib/therapistSafety';
import { SafetyRecordView, when } from './SafetyRecordView';
import { Row, Rows } from './SafetyParts';

/**
 * Safety records of people the therapist no longer works with. Their own page
 * closes when the connection ends, but these records must stay in reach.
 */
export function PastSafetyRecords({ activeConnectionIds }: { activeConnectionIds: string[] }) {
  const say = useSay();
  const on = useSafetySteps();
  const [records, setRecords] = useState<SafetyRecord[]>([]);
  const [open, setOpen] = useState(false);
  const [record, setRecord] = useState<SafetyRecord | null>(null);
  const [typing, setTyping] = useState(false);
  const [leaving, setLeaving] = useState<(() => void) | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    if (!on) return;
    let active = true;
    listAllSafetyRecords().then(({ data, error }) => {
      if (!active) return;
      setFailed(!!error);
      if (!error) setRecords(data ?? []);
    }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [on, attempt, setFailed]);

  const past = records.filter((r) => !r.therapist_client_id || !activeConnectionIds.includes(r.therapist_client_id));
  if (!on) return null;
  if (failed) return <LoadFailed onRetry={retry} />;
  if (!past.length) return null;

  const leave = (go: () => void) => {
    const done = () => { setTyping(false); setLeaving(null); go(); };
    if (typing) setLeaving(() => done); else done();
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 text-[15px] font-semibold text-foreground underline underline-offset-4">{say('Safety records of past clients')}</button>
      <Sheet open={open} onOpenChange={(o) => { if (!o) leave(() => { setOpen(false); setRecord(null); }); }}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-md">
          <SheetHeader className="mb-5 text-left">
            {record && <button type="button" onClick={() => leave(() => setRecord(null))} className="-ml-2 inline-flex min-h-11 w-fit items-center gap-2 px-2 text-[15px] text-foreground"><ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />{say('Back')}</button>}
            <SheetTitle className="font-display text-[24px] font-normal">{record ? record.client_label : say('Safety records of past clients')}</SheetTitle>
          </SheetHeader>
          {record
            ? <SafetyRecordView key={record.id} record={record} onTyping={setTyping} />
            : <Rows>{past.map((r) => <Row key={r.id} icon={<Clock className="h-5 w-5" />} title={r.client_label || say('Client')} detail={when(r.saved_at ?? r.created_at)} onClick={() => setRecord(r)} />)}</Rows>}
        </SheetContent>
      </Sheet>
      <DiscardChangesDialog open={!!leaving} onKeepEditing={() => setLeaving(null)} onDiscard={() => leaving?.()} />
    </>
  );
}
