import { useState } from 'react';
import { format } from 'date-fns';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useTranslation } from 'react-i18next';
import type { Client } from '../types';

interface QuickNoteCardProps {
  clients: Client[];
}

export function QuickNoteCard({ clients }: QuickNoteCardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const { t } = useTranslation('therapist');
  const [text, setText] = useState('');
  const [clientId, setClientId] = useState<string>('');
  const [saving, setSaving] = useState(false);

  const internalClients = clients.filter((c) => !c.is_external && c.client_user_id);

  const save = async () => {
    const trimmed = text.trim().slice(0, 500);
    if (!trimmed || !user || !clientId) return;
    setSaving(true);
    try {
      const { error } = await (supabase as any).from('therapist_quick_notes').insert({
        therapist_id: user.id,
        client_id: clientId,
        note_type: 'observation',
        session_date: format(new Date(), 'yyyy-MM-dd'),
        note_content: trimmed,
      });
      if (error) throw error;
      toast({ title: t('clients.quickNoteSaved') });
      setText('');
    } catch (e: any) {
      toast({
        title: t('clients.saveNameError'),
        description: e?.message || 'Please try again.',
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <h3 className="text-sm font-semibold text-foreground mb-3">{t('clients.quickNote')}</h3>

      {internalClients.length === 0 ? (
        <p className="text-xs text-muted-foreground py-4 text-center">Add a client first.</p>
      ) : (
        <div className="space-y-2.5">
          <select
            value={clientId}
            onChange={(e) => setClientId(e.target.value)}
            className="w-full text-xs rounded-lg border border-border bg-background px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            <option value="">{t('clients.selectClient')}</option>
            {internalClients.map((c) => (
              <option key={c.id} value={c.client_user_id!}>
                {c.profile.nickname || 'Client'}
              </option>
            ))}
          </select>

          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={t('clients.quickNotePlaceholder')}
            rows={3}
            className="text-sm resize-none"
            maxLength={500}
          />

          <div className="flex justify-end">
            <Button
              size="sm"
              onClick={save}
              disabled={!text.trim() || !clientId || saving}
              className="h-8 text-xs"
            >
              {saving ? '…' : t('clients.quickNoteSave')}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
