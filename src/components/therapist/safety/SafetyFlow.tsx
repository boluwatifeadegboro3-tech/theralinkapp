import { useState } from 'react';
import { ExternalLink, Heart, ListChecks, MessageCircle, Phone } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { UnsavedChangesDialog } from '@/components/common/UnsavedChangesDialog';
import { CHILD_HELPLINE_DIRECTORY, CHILD_PROTECTION, DANGER_STEPS, HARDER_CHOICES, HELPS_CHOICES, SAFEGUARDING_STEPS, TOLD_CHOICES } from '@/config/safetySteps';
import { countryName } from '@/config/countries';
import { useKnownCountry } from './useKnownCountry';
import { useUnsavedChangesGuard } from '@/hooks/useUnsavedChangesGuard';
import { useSay } from '@/i18n/plain';
import { telHref } from '@/lib/crisisDirectory';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';
import { keepPhoneOrder } from '@/lib/phoneDirection';
import { deleteSafetyDraft, hasContent, list, recordSections, text, type SafetyRecord } from '@/lib/therapistSafety';
import { EmergencyCall } from './EmergencyCall';
import { Choices, Heading, Note, Progress, Row, Rows, Ticks, Words, dangerPill, linePill, mainPill } from './SafetyParts';
import { useSafetyDraft, type DraftStart } from './useSafetyDraft';

interface Props {
  start: DraftStart;
  connectionId: string;
  name: string;
  /** Names on their safety plan, if they have one. */
  people?: string;
  /** Which part is open, held by the page so its Back steps through them. */
  part: number;
  onPart: (part: number) => void;
  onFinished: (record: SafetyRecord) => void;
  onDeleted: () => void;
  onDanger: () => void;
}

/** Safety conversation, safeguarding, and what to do when someone is in danger: one part at a time. */
export function SafetyFlow({ start, connectionId, name, people, part, onPart, onFinished, onDeleted, onDanger }: Props) {
  const say = useSay();
  const draft = useSafetyDraft(start, connectionId, name);
  const { content: c, update } = draft;
  const [asking, setAsking] = useState(false);
  const country = useKnownCountry();
  // Leaving always sends what is written; this only stops someone whose words could not be saved.
  const guard = useUnsavedChangesGuard(draft.state === 'failed');

  const go = (to: number) => { void draft.flush(); onPart(to); };
  const finish = async () => {
    const savedAt = await draft.finish();
    if (!savedAt) return;
    guard.allowNavigation();
    onFinished({ id: start.id, therapist_client_id: connectionId, client_label: name, kind: start.kind, content: draft.content, review_on: draft.reviewOn, created_at: savedAt, saved_at: savedAt });
  };
  const remove = async () => {
    await draft.stop();
    const { error } = await deleteSafetyDraft(start.id).catch((e) => ({ error: e }));
    if (error) { notifyChangeFailed(); onDeleted(); return; }
    guard.allowNavigation();
    onDeleted();
  };

  const footer = (
    <div className="space-y-1 text-center">
      <p role="status" className="text-[14px] text-muted-foreground">
        {draft.state === 'failed' ? say('Not saved yet. Your words are still here.') : draft.state === 'saving' ? say('Saving…') : say('Saved as you write. Only you can read it.')}
      </p>
      {hasContent(c) && <button type="button" onClick={() => setAsking(true)} className="min-h-11 px-4 text-[14px] font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground">{say('Delete this draft')}</button>}
    </div>
  );
  const next = (to: number) => <button type="button" className={mainPill} onClick={() => go(to)}>{say('Next')}</button>;
  const save = (ready: boolean) => (
    <button type="button" className={mainPill} disabled={!ready || draft.finishing} onClick={finish}>{draft.finishing ? say('Saving…') : say('Save')}</button>
  );
  const sections = recordSections({ kind: start.kind, content: c }, name, say);
  const body = (key: string) => sections.find((s) => s.key === key)?.body;

  let screen: React.ReactNode;
  if (start.kind === 'conversation') {
    const told = list(c, 'told');
    screen = part === 1 ? (
      <>
        <Heading title={say('What did {{name}} tell you?', { name })} body={say("Ask directly. Asking about suicide does not put the idea in someone's mind.")} />
        <Note>{say('You could ask: "Are you having thoughts of ending your life?"')}</Note>
        <Choices hideLabel label={say('What did {{name}} tell you?', { name })} choices={TOLD_CHOICES} value={told} onChange={(ids) => update({ told: ids })} />
        {(told.includes('plan') || told.includes('recent')) && (
          <div className="space-y-3">
            <Note warm>{say('Ask when, how, and whether they have what they would use. If it could happen soon, or they are hurt now, get help first.')}</Note>
            <button type="button" className={dangerPill} onClick={() => { void draft.flush(); onDanger(); }}>{say('Someone is in danger now')}</button>
          </div>
        )}
        <Words label={say('In their own words')} value={text(c, 'words')} onChange={(words) => update({ words })} />
        {next(2)}
      </>
    ) : part === 2 ? (
      <>
        <Heading title={say('What makes it harder')} />
        <Choices hideLabel label={say('What makes it harder')} choices={HARDER_CHOICES} value={list(c, 'harder')} onChange={(ids) => update({ harder: ids })} />
        <Words label={say('In their own words')} value={text(c, 'harderWords')} onChange={(harderWords) => update({ harderWords })} />
        {next(3)}
      </>
    ) : part === 3 ? (
      <>
        <Heading title={say('What helps to keep them safe')} body={say('Ask what has got them through before.')} />
        <Choices hideLabel label={say('What helps to keep them safe')} choices={HELPS_CHOICES} value={list(c, 'helps')} onChange={(ids) => update({ helps: ids })} />
        <Words label={say('In their own words')} value={text(c, 'helpsWords')} onChange={(helpsWords) => update({ helpsWords })} />
        {next(4)}
      </>
    ) : (
      <>
        <Heading title={say('What you and {{name}} understood', { name })} />
        <Rows>
          <Row icon={<MessageCircle className="h-5 w-5" />} title={say('What they told you')} detail={body('told')} onClick={() => go(1)} />
          <Row icon={<ListChecks className="h-5 w-5" />} title={say('What makes it harder')} detail={body('harder')} onClick={() => go(2)} />
          <Row icon={<Heart className="h-5 w-5" />} title={say('What helps to keep them safe')} detail={body('helps')} onClick={() => go(3)} />
        </Rows>
        <Words label={say('What you agreed')} value={text(c, 'agreed')} onChange={(agreed) => update({ agreed })} />
        <Note>{say('There is no score and no low, medium or high. These do not predict who is safe. What you agree together matters more.')}</Note>
        <DateField label={say('Look at this again on')} hint={say('We will remind you that day.')} value={draft.reviewOn} onChange={draft.setReviewOn} />
        {save(told.length > 0 || !!text(c, 'words').trim())}
      </>
    );
  } else if (start.kind === 'safeguarding') {
    const who = text(c, 'who');
    const code = country ?? '';
    const service = CHILD_PROTECTION[code];
    screen = part === 1 ? (
      <>
        <Heading title={say('Who may be at risk?')} body={say('You do not need proof. A worry is enough to ask for advice.')} />
        <Choices single hideLabel label={say('Who may be at risk?')} choices={[{ id: 'child', label: say('A child') }, { id: 'client', label: name }, { id: 'adult', label: say('Another adult') }]} value={who ? [who] : []} onChange={([id]) => update({ who: id })} />
        <Choices single label={say('Are they in danger right now?')} choices={[{ id: 'yes', label: say('Yes') }, { id: 'no', label: say('No') }, { id: 'unsure', label: say('I am not sure') }]} value={text(c, 'danger') ? [text(c, 'danger')] : []} onChange={([id]) => update({ danger: id })} />
        {text(c, 'danger') === 'yes' && (
          <div className="space-y-3">
            <Note warm>{say('Call first. You can finish this later.')}</Note>
            <EmergencyCall />
          </div>
        )}
        <Words label={say('What did you see or hear?')} hint={say('Write what was said or seen, not what you think it means.')} value={text(c, 'seen')} onChange={(seen) => update({ seen })} />
        {next(2)}
      </>
    ) : part === 2 ? (
      <>
        <Heading title={say('What else you know')} body={say('Only what you already know. You do not need to investigate.')} />
        <Words label={say('Who they are')} hint={say('Name, age and where they live, if you know.')} value={text(c, 'whoWords')} onChange={(whoWords) => update({ whoWords })} rows={3} />
        <Words label={say('Who you are worried about, and whether this has happened before.')} value={text(c, 'more')} onChange={(more) => update({ more })} />
        {next(3)}
      </>
    ) : part === 3 ? (
      <>
        <Heading title={say('What to do next')} body={say('Tick each one when it is done. You can come back.')} />
        <Ticks label={say('What to do next')} steps={SAFEGUARDING_STEPS.map((s) => ({ id: s.id, label: say(s.label, { name }), hint: say(s.hint) }))} done={list(c, 'steps')} onChange={(steps) => update({ steps })} />
        {who === 'child' && (
          <div className="rounded-3xl border border-card-border bg-card px-5 py-4">
            {service && <p className="text-[15px] font-semibold text-foreground">{countryName(code)}</p>}
            {service && <a href={telHref(service.phone)} className="mt-1 flex min-h-11 items-center gap-2 text-[16px] font-semibold text-forest underline underline-offset-4 dark:text-foreground"><Phone className="h-4 w-4" aria-hidden="true" />{service.name} {keepPhoneOrder(service.phone)}</a>}
            <a href={service?.url ?? CHILD_HELPLINE_DIRECTORY} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center gap-2 text-[15px] text-foreground underline underline-offset-4"><ExternalLink className="h-4 w-4" aria-hidden="true" />{service ? new URL(service.url).hostname.replace('www.', '') : say('Find a child helpline in your country')}</a>
          </div>
        )}
        <Words label={say('Who you told')} hint={say('Name, role and time.')} value={text(c, 'spoke')} onChange={(spoke) => update({ spoke })} rows={3} />
        <Words label={say('What they advised')} value={text(c, 'advised')} onChange={(advised) => update({ advised })} rows={3} />
        <Note>{say('If you are unsure whether you must report, ask your supervisor or your professional body. The law is different in each country.')}</Note>
        {next(4)}
      </>
    ) : (
      <>
        <Heading title={say('Safeguarding')} body={say('A saved record cannot be changed. You can add to it, and each addition shows its date.')} />
        {sections.some((s) => s.body) && <dl className="divide-y divide-border overflow-hidden rounded-3xl border border-card-border bg-card">
          {sections.filter((s) => s.body).map((s) => <div key={s.key} className="px-5 py-4"><dt className="text-[14px] text-muted-foreground">{s.title}</dt><dd className="mt-1 whitespace-pre-line break-words text-[16px] leading-relaxed text-foreground">{s.body}</dd></div>)}
        </dl>}
        {save(!!text(c, 'seen').trim())}
        <button type="button" className={linePill} onClick={() => go(1)}>{say('Change')}</button>
      </>
    );
  } else {
    screen = part === 1 ? (
      <>
        <Heading title={say('Someone is in danger now')} body={say('Do this first. You can write it down later.')} />
        <EmergencyCall />
        <Ticks label={say('What to do next')} steps={DANGER_STEPS.map((s) => ({ id: s.id, label: say(s.label), hint: s.id === 'person' && people ? `${people}\n${say(s.hint, { name })}` : say(s.hint, { name }) }))} done={list(c, 'done')} onChange={(done) => update({ done })} />
        <Note warm>{say('Theralink does not contact anyone for you. You make the call.')}</Note>
        <button type="button" className={linePill} onClick={() => go(2)}>{say('Write down what happened')}</button>
      </>
    ) : (
      <>
        <Heading title={say('What happened')} />
        <Words label={say('What happened')} value={text(c, 'happened')} onChange={(happened) => update({ happened })} rows={7} />
        <Words label={say('Who you told')} hint={say('Name, role and time.')} value={text(c, 'told')} onChange={(told) => update({ told })} rows={3} />
        <p className="text-[14px] leading-relaxed text-muted-foreground">{say('A saved record cannot be changed. You can add to it, and each addition shows its date.')}</p>
        {save(!!text(c, 'happened').trim())}
      </>
    );
  }

  return (
    <div className="space-y-6">
      {start.kind !== 'danger' && <Progress part={part} of={4} />}
      {screen}
      {(start.kind !== 'danger' || part === 2 || draft.state === 'failed') && footer}
      <UnsavedChangesDialog guard={guard} />
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader><AlertDialogTitle>{say('Delete this draft')}</AlertDialogTitle><AlertDialogDescription>{say('What you wrote here will be gone. This cannot be undone.')}</AlertDialogDescription></AlertDialogHeader>
          <AlertDialogFooter><AlertDialogCancel>{say('Cancel')}</AlertDialogCancel><AlertDialogAction onClick={remove}>{say('Delete this draft')}</AlertDialogAction></AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function DateField({ label, hint, value, onChange }: { label: string; hint: string; value: string | null; onChange: (date: string | null) => void }) {
  const [today] = useState(() => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); });
  return (
    <label className="block text-[15px] font-semibold text-foreground">
      {label}
      <input type="date" min={today} value={value ?? ''} onChange={(e) => onChange(e.target.value || null)} className="mt-2 block min-h-[52px] w-full rounded-2xl border border-input bg-card px-4 text-[16px] font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
      <span className="mt-2 block text-[14px] font-normal text-muted-foreground">{hint}</span>
    </label>
  );
}
