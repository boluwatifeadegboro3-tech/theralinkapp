import { useEffect, useState } from 'react';
import { Users, UserPlus, UserMinus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useToast } from '@/hooks/use-toast';
import type { Circle, AgendaTemplate, Profile } from './types';
import { useTranslation } from 'react-i18next';

interface CirclesTabProps {
  circles: Circle[];
  agendaTemplates: AgendaTemplate[];
  moderators: Profile[];
  getModeratorName: (userId: string | null) => string;
  onAssignAgenda: (circleId: string, agendaId: string | null) => void;
  onAssignModerator: (circleId: string, moderatorId: string | null) => void;
}

interface MemberRow {
  id: string;
  circle_id: string;
  user_id: string;
  status: string;
  name: string;
}

const STATUS_LABEL_KEYS: Record<string, string> = {
  active: 'circlesTab.statusActive',
  waitlist: 'circlesTab.statusWaitlist',
  observer: 'circlesTab.statusObserver',
};

export function CirclesTab({
  circles,
  agendaTemplates,
  moderators,
  getModeratorName,
  onAssignAgenda,
  onAssignModerator,
}: CirclesTabProps) {
  const { t } = useTranslation('admin');
  const { user } = useAuth();
  const { toast } = useToast();

  const [members, setMembers] = useState<MemberRow[]>([]);
  const [candidates, setCandidates] = useState<{ id: string; name: string }[]>([]);
  const [addSelection, setAddSelection] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const circleIds = circles.map((c) => c.id).join(',');

  const loadMembers = async () => {
    if (circles.length === 0) {
      setMembers([]);
      return;
    }
    const { data: rows } = await supabase
      .from('circle_members')
      .select('id, circle_id, user_id, status')
      .in('circle_id', circles.map((c) => c.id))
      .in('status', ['active', 'waitlist', 'observer']);
    const userIds = Array.from(new Set((rows || []).map((r: any) => r.user_id)));
    const nameByUserId = new Map<string, string>();
    if (userIds.length > 0) {
      const { data: profs } = await supabase.from('profiles').select('id, nickname, email').in('id', userIds);
      (profs || []).forEach((p: any) => nameByUserId.set(p.id, p.nickname || p.email));
    }
    setMembers((rows || []).map((r: any) => ({
      id: r.id,
      circle_id: r.circle_id,
      user_id: r.user_id,
      status: r.status,
      name: nameByUserId.get(r.user_id) || t('circlesTab.unknownMember'),
    })));
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState runs after the awaited call resolves, not synchronously in the effect
    loadMembers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [circleIds]);

  // A separate, broader list of candidate users to add — distinct from the
  // member rows above, which only cover people already in a circle.
  useEffect(() => {
    (async () => {
      const { data } = await supabase.from('profiles').select('id, nickname, email').order('nickname', { ascending: true }).limit(300);
      setCandidates((data || []).map((p: any) => ({ id: p.id, name: p.nickname || p.email })));
    })();
  }, []);

  const logMembershipChange = async (circleId: string, userId: string, notes: string) => {
    const { error } = await supabase.from('moderation_logs').insert({
      circle_id: circleId,
      user_id: userId,
      moderator_user_id: user?.id,
      incident_type: 'other',
      notes,
    });
    // The membership write already succeeded by the time this runs — a
    // failed audit-log insert shouldn't roll that back or block the UI.
    if (error) console.error('Failed to log circle membership change:', error);
  };

  const handleAddMember = async (circleId: string) => {
    const userId = addSelection[circleId];
    if (!userId) return;
    setBusyId(`add-${circleId}`);
    const { error } = await supabase.from('circle_members').insert({ circle_id: circleId, user_id: userId, status: 'active' });
    setBusyId(null);
    if (error) {
      toast({ title: t('circlesTab.toastAddFailed'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
      return;
    }
    await logMembershipChange(circleId, userId, 'Added to circle by admin');
    setAddSelection((s) => ({ ...s, [circleId]: '' }));
    toast({ title: t('circlesTab.toastAdded'), description: t('circlesTab.toastAddedDesc') });
    await loadMembers();
  };

  const handleRemoveMember = async (member: MemberRow) => {
    setBusyId(member.id);
    const { error } = await supabase.from('circle_members').delete().eq('id', member.id);
    setBusyId(null);
    if (error) {
      toast({ title: t('circlesTab.toastRemoveFailed'), description: error.message || t('adminPage.toasts.somethingWentWrong'), variant: 'destructive' });
      return;
    }
    await logMembershipChange(member.circle_id, member.user_id, 'Removed from circle by admin');
    if (member.status === 'active') {
      // Someone may now have a seat — invite the next waitlisted member,
      // same as a member's own self-service "Leave" already does.
      await (supabase.rpc as any)('advance_circle_waitlist', { p_circle_id: member.circle_id });
    }
    toast({ title: t('circlesTab.toastRemoved'), description: t('circlesTab.toastRemovedDesc') });
    await loadMembers();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5 text-primary" />
          {t('circlesTab.title')}
        </CardTitle>
        <CardDescription>
          {t('circlesTab.description')}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {circles.map((circle) => {
            const circleMembers = members.filter((m) => m.circle_id === circle.id);
            const memberUserIds = new Set(circleMembers.map((m) => m.user_id));
            const availableCandidates = candidates.filter((c) => !memberUserIds.has(c.id));
            return (
            <div
              key={circle.id}
              className="p-4 border border-border rounded-lg space-y-3"
            >
              <div>
                <p className="font-medium text-foreground">{circle.title}</p>
                <p className="text-sm text-muted-foreground">{circle.topic}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                {/* Agenda selector */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t('circlesTab.agendaTemplateLabel')}</label>
                  <Select
                    value={circle.agenda_template_id || 'none'}
                    onValueChange={(value) => onAssignAgenda(circle.id, value)}
                  >
                    <SelectTrigger aria-label={t('circlesTab.agendaTemplateLabel')}>
                      <SelectValue placeholder={t('circlesTab.selectAgendaPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('circlesTab.noAgenda')}</SelectItem>
                      {agendaTemplates.map((agenda) => (
                        <SelectItem key={agenda.id} value={agenda.id}>
                          {agenda.agenda_title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Moderator selector */}
                <div>
                  <label className="text-xs text-muted-foreground mb-1 block">{t('circlesTab.moderatorLabel')}</label>
                  <Select
                    value={circle.moderator_user_id || 'none'}
                    onValueChange={(value) => onAssignModerator(circle.id, value)}
                  >
                    <SelectTrigger aria-label={t('circlesTab.moderatorLabel')}>
                      <SelectValue>
                        {getModeratorName(circle.moderator_user_id)}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">{t('circlesTab.noModerator')}</SelectItem>
                      {moderators.map((mod) => (
                        <SelectItem key={mod.id} value={mod.id}>
                          {mod.nickname || mod.email}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Member management */}
              <div className="pt-2 border-t border-border space-y-2">
                <label className="text-xs text-muted-foreground mb-1 block">
                  {t('circlesTab.membersHeading', { count: circleMembers.length })}
                </label>
                {circleMembers.length === 0 ? (
                  <p className="text-xs text-muted-foreground">{t('circlesTab.noMembers')}</p>
                ) : (
                  <div className="space-y-1.5">
                    {circleMembers.map((member) => (
                      <div key={member.id} className="flex items-center justify-between gap-2 rounded-md bg-muted/30 px-2.5 py-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-sm text-foreground truncate">{member.name}</span>
                          <Badge variant="outline" className="text-[10px] shrink-0">
                            {t(STATUS_LABEL_KEYS[member.status] || 'circlesTab.statusActive')}
                          </Badge>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={busyId === member.id}
                          onClick={() => handleRemoveMember(member)}
                          aria-label={t('circlesTab.removeMemberAria', { name: member.name })}
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-2 pt-1">
                  <Select
                    value={addSelection[circle.id] || ''}
                    onValueChange={(value) => setAddSelection((s) => ({ ...s, [circle.id]: value }))}
                  >
                    <SelectTrigger className="h-8 text-xs" aria-label={t('circlesTab.addMemberPlaceholder')}>
                      <SelectValue placeholder={t('circlesTab.addMemberPlaceholder')} />
                    </SelectTrigger>
                    <SelectContent>
                      {availableCandidates.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={!addSelection[circle.id] || busyId === `add-${circle.id}`}
                    onClick={() => handleAddMember(circle.id)}
                  >
                    <UserPlus className="h-3.5 w-3.5 mr-1" />
                    {t('circlesTab.addMemberButton')}
                  </Button>
                </div>
              </div>
            </div>
            );
          })}
          {circles.length === 0 && (
            <p className="text-center text-muted-foreground py-8">
              {t('circlesTab.noCirclesFound')}
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
