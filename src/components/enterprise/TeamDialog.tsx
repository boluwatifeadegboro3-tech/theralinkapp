import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { OrganizationMember } from '@/hooks/useEnterprise';
import { useSay } from '@/i18n/plain';
import { supabase } from '@/integrations/supabase/client';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

export interface Team { id: string; name: string }

interface TeamDialogProps {
  organizationId: string;
  /** Null while making a new one. */
  team: Team | null;
  members: OrganizationMember[];
  onClose: () => void;
  onChanged: () => Promise<void>;
}

/** Name a team, choose who is in it, or delete it. */
export function TeamDialog({ organizationId, team, members, onClose, onChanged }: TeamDialogProps) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const [name, setName] = useState(team?.name ?? '');
  const [busy, setBusy] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const nameOf = (m: OrganizationMember) => m.profile?.nickname || m.profile?.email || t('orgMemberList.unnamed');
  const inTeam = team ? members.filter((m) => m.department_id === team.id) : [];
  const others = team ? members.filter((m) => m.department_id !== team.id) : [];

  const run = async (request: PromiseLike<{ error: unknown }>, close = false) => {
    setBusy(true);
    const { error } = await request;
    if (error) notifyChangeFailed();
    else await onChanged();
    setBusy(false);
    if (!error && close) onClose();
  };
  const move = (id: string, department_id: string | null) => void run(supabase.from('organization_members').update({ department_id }).eq('id', id));
  const saveName = () => {
    const table = supabase.from('organization_departments');
    void run(team ? table.update({ name: name.trim() }).eq('id', team.id) : table.insert({ organization_id: organizationId, name: name.trim() }), true);
  };

  return (
    <Dialog open onOpenChange={(o) => { if (!o) onClose(); }}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-[24px] font-normal">{team ? team.name : t('orgDepartmentsTab.newTeam')}</DialogTitle>
          <DialogDescription>{t('orgDepartmentsTab.privacyLine', { count: 5 })}</DialogDescription>
        </DialogHeader>
        <form className="space-y-1.5" onSubmit={(e) => { e.preventDefault(); if (name.trim()) saveName(); }}>
          <Label htmlFor="team-name">{say('Team name')}</Label>
          <div className="flex gap-2">
            <Input id="team-name" value={name} maxLength={80} onChange={(e) => setName(e.target.value)} className="h-11" />
            <Button type="submit" className="h-11 rounded-full bg-forest px-5 text-forest-foreground hover:bg-forest/90" disabled={busy || !name.trim() || name.trim() === team?.name}>{say('Save')}</Button>
          </div>
        </form>
        {team && (
          <>
            {inTeam.length > 0 && (
              <ul className="divide-y divide-border/60">
                {inTeam.map((m) => (
                  <li key={m.id} className="flex min-h-12 items-center gap-3">
                    <span className="min-w-0 flex-1 truncate text-[16px] text-foreground">{nameOf(m)}</span>
                    <Button variant="ghost" size="icon" disabled={busy} aria-label={t('orgDepartmentsTab.removeFromTeam', { name: nameOf(m), team: team.name })} onClick={() => move(m.id, null)}><X className="h-4 w-4" aria-hidden="true" /></Button>
                  </li>
                ))}
              </ul>
            )}
            {others.length > 0 && (
              <Select value="" onValueChange={(id) => move(id, team.id)} disabled={busy}>
                <SelectTrigger aria-label={say('Add someone to this team')} className="h-11"><SelectValue placeholder={say('Add someone to this team')} /></SelectTrigger>
                <SelectContent>{others.map((m) => <SelectItem key={m.id} value={m.id}>{nameOf(m)}</SelectItem>)}</SelectContent>
              </Select>
            )}
            {deleting ? (
              <div role="alert" className="rounded-2xl bg-destructive/10 p-4">
                <p className="text-[15px] text-foreground">{t('orgDepartmentsTab.deleteDialogDescription', { name: team.name, count: inTeam.length })}</p>
                <div className="mt-3 flex gap-2">
                  <Button variant="destructive" className="rounded-full" disabled={busy} onClick={() => void run(supabase.from('organization_departments').delete().eq('id', team.id), true)}>{t('orgDepartmentsTab.delete')}</Button>
                  <Button variant="ghost" className="rounded-full" onClick={() => setDeleting(false)}>{t('orgDepartmentsTab.cancel')}</Button>
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => setDeleting(true)} className="min-h-11 text-left text-[15px] font-semibold text-destructive hover:underline">{t('orgDepartmentsTab.delete')}</button>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
