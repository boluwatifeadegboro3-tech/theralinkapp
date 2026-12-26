import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ClipboardList, Clock, Heart, PenLine, Shield } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { DiscardChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { SafetyPlan } from '@/components/coping/SafetyPlan';
import { hasPlan, loadSafetyPlan, toPlanValues } from '@/components/coping/safetyPlan';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { useBackOverride } from '@/lib/backOverride';
import { format } from '@/lib/dateFormat';
import { hasContent, listSafetyRecords, type SafetyKind, type SafetyRecord } from '@/lib/therapistSafety';
import { SafetyFlow } from './SafetyFlow';
import { SafetyRecordView, day } from './SafetyRecordView';
import { Heading, Row, Rows, dangerPill } from './SafetyParts';
import type { DraftStart } from './useSafetyDraft';

const KIND_TITLE: Record<SafetyKind, string> = { conversation: 'Safety conversation', safeguarding: 'Safeguarding', danger: 'What happened' };

type Screen =
  | { at: 'home' }
  | { at: 'plan' }
  | { at: 'record'; record: SafetyRecord }
  | { at: 'flow'; start: DraftStart; part: number };

interface Props {
  connectionId: string;
  /** The client's account, or null for an imported client, who cannot open a shared plan. */
  clientUserId: string | null;
  therapistId: string;
  name: string;
  openPlan?: boolean;
}

/** Everything about one client's safety, private to the therapist. */
export function SafetyPage({ connectionId, clientUserId, therapistId, name, openPlan }: Props) {
  const say = useSay();
  const { t } = useTranslation('common');
  const [records, setRecords] = useState<SafetyRecord[] | null>(null);
  const [plan, setPlan] = useState<{ made: boolean; people: string; updated: string | null }>({ made: false, people: '', updated: null });
  const [screen, setScreen] = useState<Screen>(openPlan && clientUserId ? { at: 'plan' } : { at: 'home' });
  const [typing, setTyping] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  // Read again each time the first page opens, so it always shows what is stored.
  const atHome = screen.at === 'home';
  useEffect(() => {
    if (!atHome) return;
    let active = true;
    Promise.all([listSafetyRecords(connectionId), clientUserId ? loadSafetyPlan(therapistId, clientUserId) : null]).then(([list, saved]) => {
      if (!active) return;
      setFailed(!!list.error || !!saved?.error);
      if (list.error || saved?.error) return;
      setRecords(list.data ?? []);
      const values = toPlanValues(saved?.row);
      setPlan({ made: hasPlan(values), people: values.people_to_contact.trim(), updated: saved?.row?.updated_at ?? null });
    }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [atHome, connectionId, clientUserId, therapistId, attempt, setFailed]);

  const open = useCallback((next: Screen) => {
    setTyping(false);
    setScreen(next);
    window.scrollTo({ top: 0 });
  }, []);
  const begin = (kind: SafetyKind) => open({ at: 'flow', part: 1, start: { id: crypto.randomUUID(), kind, content: {}, reviewOn: null, stored: false } });
  const resume = (r: SafetyRecord) => open({ at: 'flow', part: 1, start: { id: r.id, kind: r.kind, content: r.content, reviewOn: r.review_on, stored: true } });

  const back = () => {
    if (typing) { setLeaving(true); return; }
    if (screen.at === 'flow' && screen.part > 1) open({ ...screen, part: screen.part - 1 });
    else open({ at: 'home' });
  };
  useBackOverride(atHome ? null : back);

  if (screen.at === 'flow') {
    return (
      <SafetyFlow
        key={screen.start.id}
        start={screen.start}
        part={screen.part}
        onPart={(part) => open({ ...screen, part })}
        connectionId={connectionId}
        name={name}
        people={plan.people}
        onFinished={(record) => open({ at: 'record', record })}
        onDeleted={() => open({ at: 'home' })}
        onDanger={() => begin('danger')}
      />
    );
  }

  const leaveDialog = <DiscardChangesDialog open={leaving} onKeepEditing={() => setLeaving(false)} onDiscard={() => { setLeaving(false); open({ at: 'home' }); }} />;
  if (screen.at === 'record') {
    return (
      <>
        <SafetyRecordView record={screen.record} onTyping={setTyping} onPlan={screen.record.kind !== 'safeguarding' && clientUserId && !plan.made ? () => open({ at: 'plan' }) : undefined} />
        {leaveDialog}
      </>
    );
  }
  if (screen.at === 'plan' && clientUserId) {
    return (
      <div className="space-y-6">
        <Heading title={say('Safety plan')} />
        <SafetyPlan viewer="therapist" therapistId={therapistId} clientId={clientUserId} otherName={name} onTyping={setTyping} />
        {leaveDialog}
      </div>
    );
  }

  const drafts = (records ?? []).filter((r) => !r.saved_at && hasContent(r.content));
  const saved = (records ?? []).filter((r) => r.saved_at);
  const date = (iso: string) => format(new Date(iso), 'd MMMM');
  return (
    <div className="space-y-7">
      <Heading title={say('Safety')} body={clientUserId ? say('Private to you. {{name}} only sees a safety plan you make together.', { name }) : undefined} />
      <Rows>
        <Row icon={<Heart className="h-5 w-5" />} title={say('Safety conversation')} detail={say('When you are worried they may hurt themselves')} onClick={() => begin('conversation')} />
        {clientUserId && <Row icon={<ClipboardList className="h-5 w-5" />} title={say('Safety plan')} detail={plan.made && plan.updated ? t('common:myTherapist.care.updated', { date: date(plan.updated) }) : say('What to do when it gets hard, made together')} onClick={() => open({ at: 'plan' })} />}
        <Row icon={<Shield className="h-5 w-5" />} title={say('Safeguarding')} detail={say('When a child or adult may be at risk from someone')} onClick={() => begin('safeguarding')} />
      </Rows>
      <button type="button" className={dangerPill} onClick={() => begin('danger')}>{say('Someone is in danger now')}</button>

      {failed ? <LoadFailed onRetry={retry} /> : records === null ? <BrandLoader /> : (
        <>
          {drafts.length > 0 && (
            <section aria-labelledby="safety-drafts">
              <h2 id="safety-drafts" className="mb-2.5 text-[15px] font-semibold text-foreground">{say('Draft')}</h2>
              <Rows>{drafts.map((r) => <Row key={r.id} icon={<PenLine className="h-5 w-5" />} title={say(KIND_TITLE[r.kind])} detail={date(r.created_at)} onClick={() => resume(r)} />)}</Rows>
            </section>
          )}
          {saved.length > 0 && (
            <section aria-labelledby="safety-earlier">
              <h2 id="safety-earlier" className="mb-2.5 text-[15px] font-semibold text-foreground">{say('Earlier')}</h2>
              <Rows>{saved.map((r) => <Row key={r.id} icon={<Clock className="h-5 w-5" />} title={say(KIND_TITLE[r.kind])} detail={r.review_on ? `${date(r.saved_at!)}\n${say('Look at this again on')}: ${day(r.review_on)}` : date(r.saved_at!)} onClick={() => open({ at: 'record', record: r })} />)}</Rows>
            </section>
          )}
        </>
      )}
    </div>
  );
}
