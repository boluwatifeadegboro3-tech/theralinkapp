import { useEffect, useState } from 'react';
import { ListChecks, ChevronDown, ChevronRight, UserCheck, UserX } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CircleRow {
  id: string;
  title: string;
  topic: string;
  max_size: number | null;
  active: number;
  waitlist: number;
}

interface WaitlistMember {
  id: string;
  user_id: string;
  joined_at: string;
  nickname: string | null;
}

export function CircleWaitlistTab() {
  const { toast } = useToast();
  const [circles, setCircles] = useState<CircleRow[]>([]);
  const [open, setOpen] = useState<string | null>(null);
  const [members, setMembers] = useState<Record<string, WaitlistMember[]>>({});
  const [loading, setLoading] = useState(false);
  const [busyMember, setBusyMember] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const [{ data: circleData }, { data: counts }] = await Promise.all([
      supabase.from('circles').select('id, title, topic, max_size').order('title'),
      supabase.rpc('get_circle_member_counts'),
    ]);
    const countMap = new Map<string, { active: number; waitlist: number }>();
    (counts ?? []).forEach((c: any) => {
      countMap.set(c.circle_id, {
        active: Number(c.active_count) || 0,
        waitlist: Number(c.waitlist_count) || 0,
      });
    });
    const rows: CircleRow[] = (circleData ?? []).map((c: any) => ({
      id: c.id,
      title: c.title,
      topic: c.topic,
      max_size: c.max_size,
      active: countMap.get(c.id)?.active ?? 0,
      waitlist: countMap.get(c.id)?.waitlist ?? 0,
    }));
    setCircles(rows);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const loadMembers = async (circleId: string) => {
    const { data: cm, error } = await supabase
      .from('circle_members')
      .select('id, user_id, joined_at')
      .eq('circle_id', circleId)
      .eq('status', 'waitlist')
      .order('joined_at', { ascending: true });
    if (error) {
      toast({ title: 'Could not load waitlist', description: error.message, variant: 'destructive' });
      return;
    }
    const userIds = (cm ?? []).map(m => m.user_id);
    let nickMap = new Map<string, string | null>();
    if (userIds.length > 0) {
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, nickname')
        .in('id', userIds);
      (profs ?? []).forEach((p: any) => nickMap.set(p.id, p.nickname));
    }
    setMembers(prev => ({
      ...prev,
      [circleId]: (cm ?? []).map(m => ({
        id: m.id,
        user_id: m.user_id,
        joined_at: m.joined_at,
        nickname: nickMap.get(m.user_id) ?? null,
      })),
    }));
  };

  const toggle = async (circleId: string) => {
    if (open === circleId) {
      setOpen(null);
      return;
    }
    setOpen(circleId);
    if (!members[circleId]) await loadMembers(circleId);
  };

  const promote = async (circleId: string, userId: string, memberId: string) => {
    setBusyMember(memberId);
    const { error } = await supabase.rpc('promote_circle_waitlist_member', {
      p_circle_id: circleId,
      p_user_id: userId,
    });
    setBusyMember(null);
    if (error) {
      toast({ title: 'Could not promote', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Promoted', description: 'Member moved into the active circle.' });
    await Promise.all([loadMembers(circleId), load()]);
  };

  const remove = async (circleId: string, memberId: string) => {
    setBusyMember(memberId);
    const { error } = await supabase
      .from('circle_members')
      .delete()
      .eq('id', memberId);
    setBusyMember(null);
    if (error) {
      toast({ title: 'Could not remove', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Removed from waitlist' });
    await Promise.all([loadMembers(circleId), load()]);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5 text-primary" />
          Circle Waitlists
        </CardTitle>
        <CardDescription>
          Promote waitlisted members into a circle when seats open up. Auto-promotion still happens when an active member leaves.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {loading ? (
          <p className="text-sm text-muted-foreground py-8 text-center">Loading…</p>
        ) : circles.length === 0 ? (
          <p className="text-sm text-muted-foreground py-8 text-center">No circles yet.</p>
        ) : (
          circles.map(c => {
            const isOpen = open === c.id;
            const list = members[c.id] ?? [];
            const max = c.max_size ?? 10;
            const seatsLeft = Math.max(0, max - c.active);
            return (
              <div key={c.id} className="border border-border rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => toggle(c.id)}
                  className="w-full flex items-center justify-between p-3 hover:bg-muted/30 transition-colors text-left"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isOpen ? <ChevronDown className="h-4 w-4 text-muted-foreground" /> : <ChevronRight className="h-4 w-4 text-muted-foreground" />}
                    <div className="min-w-0">
                      <p className="font-medium text-sm text-foreground truncate">{c.title}</p>
                      <p className="text-xs text-muted-foreground truncate">{c.topic}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge variant="outline" className="text-[10px]">Active {c.active}/{max}</Badge>
                    <Badge variant={c.waitlist > 0 ? 'default' : 'secondary'} className="text-[10px]">
                      Waitlist {c.waitlist}
                    </Badge>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-border p-3 space-y-2 bg-muted/10">
                    {list.length === 0 ? (
                      <p className="text-xs text-muted-foreground py-2 text-center">No one on the waitlist.</p>
                    ) : (
                      <>
                        <p className="text-[11px] text-muted-foreground">
                          {seatsLeft > 0 ? `${seatsLeft} seat${seatsLeft === 1 ? '' : 's'} available — Promote moves them straight in.` : 'Circle is full — Promote will fail until a seat frees up.'}
                        </p>
                        {list.map((m, idx) => (
                          <div key={m.id} className="flex items-center justify-between gap-2 p-2 rounded-md bg-card">
                            <div className="min-w-0">
                              <p className="text-sm text-foreground truncate">
                                <span className="text-muted-foreground mr-2">#{idx + 1}</span>
                                {m.nickname || 'Member'}
                              </p>
                              <p className="text-[11px] text-muted-foreground">
                                Joined {new Date(m.joined_at).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="default"
                                disabled={busyMember === m.id || seatsLeft === 0}
                                onClick={() => promote(c.id, m.user_id, m.id)}
                              >
                                <UserCheck className="h-3.5 w-3.5 mr-1" />
                                Promote
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                disabled={busyMember === m.id}
                                onClick={() => remove(c.id, m.id)}
                              >
                                <UserX className="h-3.5 w-3.5 mr-1" />
                                Remove
                              </Button>
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </CardContent>
    </Card>
  );
}
