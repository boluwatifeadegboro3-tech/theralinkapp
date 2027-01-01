import { isListedPractice } from '@/lib/retired';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import { shareWithClients, type ShareWithClientInput } from '@/lib/shareWithClient';
import { CreateAssignmentDialog } from './CreateAssignmentDialog';
import type { Track, Skill } from './types';
import { useSay } from '@/i18n/plain';

interface SuggestResourceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clientId: string;
  clientName: string;
}

/** Only real web addresses can be shared as outside links. */
export function normaliseResourceUrl(raw: string): string | null {
  const v = raw.trim();
  if (!v) return null;
  const withScheme = /^https?:\/\//i.test(v) ? v : `https://${v}`;
  try {
    const u = new URL(withScheme);
    if (!['http:', 'https:'].includes(u.protocol) || !u.hostname.includes('.')) return null;
    return u.toString().slice(0, 2000);
  } catch { return null; }
}

/**
 * Sharing something with one client. This is the same form and the same
 * saved record as "Assign exercise" — there is no separate suggestion.
 */
export function SuggestResourceDialog({ open, onOpenChange, clientId, clientName }: SuggestResourceDialogProps) {
  const say = useSay();
  const { user } = useAuth();
  const { toast } = useToast();
  const [tracks, setTracks] = useState<Track[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    Promise.all([
      supabase.from('tracks').select('id, name, description').order('name'),
      supabase.from('skill_library').select('id, name, category').eq('is_active', true).order('name'),
    ]).then(([t, s]) => {
      if (!alive) return;
      setTracks((t.data as Track[] | null) ?? []);
      setSkills(((s.data as Skill[] | null) ?? []).filter(isListedPractice));
    }).catch(() => { /* the other kinds of share still work */ });
    return () => { alive = false; };
  }, [open]);

  const clients = useMemo(() => [{ client_user_id: clientId, profile: { nickname: clientName } }], [clientId, clientName]);
  const defaultIds = useMemo(() => [clientId], [clientId]);

  const send = async (data: ShareWithClientInput) => {
    if (!user?.id) return;
    setSending(true);
    try {
      const { failed } = await shareWithClients(user.id, { ...data, clientIds: [clientId] });
      if (failed > 0) throw new Error('failed');
      toast({ title: say('Sent to {{clientName}}', { clientName }), description: say('They have been notified.') });
      onOpenChange(false);
    } catch {
      toast({ title: say("Couldn't send that"), description: say('Nothing was sent. Please try again.'), variant: 'destructive' });
    } finally {
      setSending(false);
    }
  };

  return (
    <CreateAssignmentDialog
      open={open}
      onOpenChange={onOpenChange}
      activeClients={clients}
      tracks={tracks}
      skills={skills}
      onCreateAssignment={send}
      isCreating={sending}
      hideTrigger
      singleClient
      defaultClientIds={defaultIds}
    />
  );
}
