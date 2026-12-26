import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LoadFailed } from '@/components/common/LoadFailed';
import { BrandLoader } from '@/components/BrandLoader';
import { useLoadAttempt } from '@/hooks/useLoadAttempt';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { notifySaveFailed } from '@/lib/notifySaveFailed';
import { addToSafetyRecord, listSafetyAdditions, recordSections, type SafetyAddition, type SafetyRecord } from '@/lib/therapistSafety';
import { printSafetyRecord } from './printSafetyRecord';
import { Heading, Note, Words, linePill, mainPill } from './SafetyParts';

const KIND_TITLE = { conversation: 'Safety conversation', safeguarding: 'Safeguarding', danger: 'What happened' } as const;
export const when = (iso: string) => format(new Date(iso), 'd MMMM yyyy, HH:mm');
/** A plain date ("2026-12-26") at noon, so no time zone moves it to another day. */
export const day = (date: string) => format(new Date(`${date}T12:00:00`), 'EEEE d MMMM');

/** A finished record: read it, add to it, keep a copy. It can never be edited. */
export function SafetyRecordView({ record, onPlan, onTyping }: { record: SafetyRecord; onPlan?: () => void; onTyping?: (typed: boolean) => void }) {
  const say = useSay();
  const { t } = useTranslation('help');
  const name = record.client_label || say('Client');
  const title = say(KIND_TITLE[record.kind]);
  const [additions, setAdditions] = useState<SafetyAddition[] | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  // The same id is sent again after a failed save, so trying again never adds it twice.
  const draftId = useRef<string | null>(null);
  const { failed, setFailed, attempt, retry } = useLoadAttempt();

  useEffect(() => {
    let active = true;
    listSafetyAdditions(record.id).then(({ data, error }) => {
      if (!active) return;
      setFailed(!!error);
      if (!error) setAdditions(data ?? []);
    }, () => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [record.id, attempt, setFailed]);

  const write = (value: string) => { setDraft(value); onTyping?.(!!value.trim()); };
  const add = async () => {
    const body = draft.trim();
    if (!body || saving) return;
    setSaving(true);
    draftId.current ??= crypto.randomUUID();
    const id = draftId.current;
    const { error } = await addToSafetyRecord(id, record.id, body).catch((e) => ({ error: e }));
    setSaving(false);
    if (error) { notifySaveFailed(); return; }
    draftId.current = null;
    setAdditions((all) => [...(all ?? []), { id, body, created_at: new Date().toISOString() }]);
    write('');
    setAdding(false);
  };

  const sections = recordSections(record, name, say).filter((s) => s.body);
  return (
    <div className="space-y-6">
      <Heading title={title} body={when(record.saved_at ?? record.created_at)} />
      <dl className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
        {sections.map((s) => (
          <div key={s.key} className="px-5 py-4">
            <dt className="text-[14px] text-muted-foreground">{s.title}</dt>
            <dd className="mt-1 whitespace-pre-line break-words text-[16px] leading-relaxed text-foreground">{s.body}</dd>
          </div>
        ))}
        {record.review_on && (
          <div className="px-5 py-4"><dt className="text-[14px] text-muted-foreground">{say('Look at this again on')}</dt><dd className="mt-1 text-[16px] text-foreground">{day(record.review_on)}</dd></div>
        )}
      </dl>

      {failed ? <LoadFailed onRetry={retry} /> : additions === null ? <BrandLoader /> : additions.length > 0 && (
        <section aria-labelledby="safety-added">
          <h2 id="safety-added" className="mb-2.5 text-[15px] font-semibold text-foreground">{say('Added later')}</h2>
          <ul className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
            {additions.map((a) => (
              <li key={a.id} className="px-5 py-4"><p className="text-[14px] text-muted-foreground">{when(a.created_at)}</p><p className="mt-1 whitespace-pre-line break-words text-[16px] leading-relaxed text-foreground">{a.body}</p></li>
            ))}
          </ul>
        </section>
      )}

      <Note>{say('A saved record cannot be changed. You can add to it, and each addition shows its date.')}</Note>
      {adding ? (
        <div className="space-y-3">
          <Words label={say('Add to this record')} value={draft} onChange={write} />
          <button type="button" className={mainPill} onClick={add} disabled={saving || !draft.trim()}>{saving ? say('Saving…') : say('Add')}</button>
          <button type="button" className={linePill} disabled={saving} onClick={() => { write(''); draftId.current = null; setAdding(false); }}>{say('Cancel')}</button>
        </div>
      ) : (
        <div className="space-y-3">
          {onPlan && <button type="button" className={mainPill} onClick={onPlan}>{t('safetyPlan.makeTitle', 'Make a safety plan')}</button>}
          <button type="button" className={onPlan ? linePill : mainPill} onClick={() => setAdding(true)}>{say('Add to this record')}</button>
          {/* A copy without its additions would be wrong, so it waits for them. */}
          <button type="button" className={linePill} disabled={additions === null || failed} onClick={() => printSafetyRecord({ record, additions: additions ?? [], title, name, say })}>{say('Print or save as PDF')}</button>
        </div>
      )}
      <p className="text-center text-[14px] leading-relaxed text-muted-foreground">{say('Private to you. {{name}} and Theralink staff do not see it in the app.', { name })}</p>
    </div>
  );
}
