import { supabase } from '@/integrations/supabase/client';
import { DANGER_STEPS, HARDER_CHOICES, HELPS_CHOICES, SAFEGUARDING_STEPS, TOLD_CHOICES, type SafetyChoice } from '@/config/safetySteps';
import type { Say } from '@/i18n/plain';

/**
 * A therapist's own safety records. Only they can read them; a finished record
 * can never be changed, only added to (the database enforces both, see
 * 20261227180000_therapist_safety_steps.sql). Write only through these functions.
 */
export type SafetyKind = 'conversation' | 'safeguarding' | 'danger';
export type SafetyContent = Record<string, string | string[] | undefined>;

export interface SafetyRecord {
  id: string;
  therapist_client_id: string | null;
  client_label: string;
  kind: SafetyKind;
  content: SafetyContent;
  review_on: string | null;
  created_at: string;
  saved_at: string | null;
}
export interface SafetyAddition { id: string; body: string; created_at: string }

// The tables are newer than the generated database types.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = supabase as any;
const COLUMNS = 'id, therapist_client_id, client_label, kind, content, review_on, created_at, saved_at';

// A draft is still on its way when its screen closes; the list waits for it.
let lastSave: Promise<unknown> = Promise.resolve();
export const trackSafetySave = (save: Promise<unknown>) => { lastSave = save; };

export const listSafetyRecords = async (connectionId: string): Promise<{ data: SafetyRecord[] | null; error: unknown }> => {
  await lastSave.catch(() => undefined);
  return db.from('therapist_safety_records').select(COLUMNS).eq('therapist_client_id', connectionId).order('created_at', { ascending: false });
};

export const listAllSafetyRecords = (): Promise<{ data: SafetyRecord[] | null; error: unknown }> =>
  db.from('therapist_safety_records').select(COLUMNS).not('saved_at', 'is', null).order('created_at', { ascending: false });

export const listSafetyAdditions = (recordId: string): Promise<{ data: SafetyAddition[] | null; error: unknown }> =>
  db.from('therapist_safety_record_additions').select('id, body, created_at').eq('record_id', recordId).order('created_at');

export const saveSafetyRecord = (record: {
  id: string; connectionId: string; kind: SafetyKind; content: SafetyContent; clientLabel: string; reviewOn: string | null; finish?: boolean;
}): Promise<{ data: string | null; error: unknown }> =>
  db.rpc('save_safety_record', {
    p_id: record.id, p_therapist_client_id: record.connectionId, p_kind: record.kind, p_content: record.content,
    p_client_label: record.clientLabel, p_review_on: record.reviewOn, p_finish: !!record.finish,
  });

export const addToSafetyRecord = (id: string, recordId: string, body: string): Promise<{ error: unknown }> =>
  db.rpc('add_to_safety_record', { p_id: id, p_record_id: recordId, p_body: body });

export const deleteSafetyDraft = (id: string): Promise<{ error: unknown }> => db.rpc('delete_safety_draft', { p_id: id });

export const text = (content: SafetyContent, key: string): string => { const v = content[key]; return typeof v === 'string' ? v : ''; };
export const list = (content: SafetyContent, key: string): string[] => { const v = content[key]; return Array.isArray(v) ? v : []; };
export const hasContent = (content: SafetyContent) => Object.values(content).some((v) => (Array.isArray(v) ? v.length > 0 : !!v?.trim()));

const chosen = (say: Say, choices: readonly SafetyChoice[], ids: string[]) =>
  choices.filter((c) => ids.includes(c.id)).map((c) => say(c.label)).join('. ');
const both = (...parts: string[]) => parts.map((p) => p.trim()).filter(Boolean).join('\n');

export interface RecordSection { key: string; title: string; body: string }

/** A record in plain sections, the same on the screen and on paper. */
export function recordSections(record: Pick<SafetyRecord, 'kind' | 'content'>, name: string, say: Say): RecordSection[] {
  const c = record.content;
  if (record.kind === 'conversation') {
    return [
      { key: 'told', title: say('What they told you'), body: both(chosen(say, TOLD_CHOICES, list(c, 'told')), text(c, 'words')) },
      { key: 'harder', title: say('What makes it harder'), body: both(chosen(say, HARDER_CHOICES, list(c, 'harder')), text(c, 'harderWords')) },
      { key: 'helps', title: say('What helps to keep them safe'), body: both(chosen(say, HELPS_CHOICES, list(c, 'helps')), text(c, 'helpsWords')) },
      { key: 'agreed', title: say('What you agreed'), body: text(c, 'agreed') },
    ];
  }
  if (record.kind === 'danger') {
    return [
      { key: 'done', title: say('What you did'), body: DANGER_STEPS.filter((s) => list(c, 'done').includes(s.id)).map((s) => say(s.label)).join('. ') },
      { key: 'happened', title: say('What happened'), body: text(c, 'happened') },
      { key: 'told', title: say('Who you told'), body: text(c, 'told') },
    ];
  }
  const who: Record<string, string> = { child: say('A child'), client: name, adult: say('Another adult') };
  const danger: Record<string, string> = { yes: say('Yes'), no: say('No'), unsure: say('I am not sure') };
  return [
    { key: 'who', title: say('Who may be at risk?'), body: both(who[text(c, 'who')] ?? '', text(c, 'whoWords')) },
    { key: 'danger', title: say('Are they in danger right now?'), body: danger[text(c, 'danger')] ?? '' },
    { key: 'seen', title: say('What did you see or hear?'), body: text(c, 'seen') },
    { key: 'more', title: say('What else you know'), body: text(c, 'more') },
    { key: 'steps', title: say('What you did'), body: SAFEGUARDING_STEPS.filter((s) => list(c, 'steps').includes(s.id)).map((s) => say(s.label, { name })).join('. ') },
    { key: 'spoke', title: say('Who you told'), body: text(c, 'spoke') },
    { key: 'advised', title: say('What they advised'), body: text(c, 'advised') },
  ];
}
