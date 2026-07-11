import { useEffect, useState } from 'react';
import { Calendar, Clock } from 'lucide-react';
import { format, isToday, parseISO } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Appointment {
  id: string;
  scheduled_for: string;
  duration_minutes: number;
  client_name: string;
  notes?: string;
}

export function TodaysAppointments() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<Appointment[]>([]);

  useEffect(() => {
    if (!user) return;
    const fetchToday = async () => {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const { data } = await supabase
        .from('therapist_client_video_sessions' as any)
        .select('id, scheduled_for, duration_minutes, notes, therapist_client_id')
        .eq('status', 'scheduled')
        .gte('scheduled_for', todayStart.toISOString())
        .lte('scheduled_for', todayEnd.toISOString())
        .order('scheduled_for');

      if (data && data.length > 0) {
        const tcIds = [...new Set(data.map((d: any) => d.therapist_client_id))];
        const { data: tcData } = await supabase
          .from('therapist_clients')
          .select('id, client_user_id')
          .in('id', tcIds);

        const clientIds = tcData?.map((tc: any) => tc.client_user_id) || [];
        const { data: profiles } = await supabase
          .from('client_profiles_safe')
          .select('id, nickname')
          .in('id', clientIds);

        const profileMap: Record<string, string> = {};
        const tcMap: Record<string, string> = {};
        tcData?.forEach((tc: any) => { tcMap[tc.id] = tc.client_user_id; });
        profiles?.forEach((p: any) => { profileMap[p.id] = p.nickname || 'Client'; });

        setAppointments(data.map((d: any) => ({
          id: d.id,
          scheduled_for: d.scheduled_for,
          duration_minutes: d.duration_minutes || 50,
          client_name: profileMap[tcMap[d.therapist_client_id]] || 'Client',
          notes: d.notes,
        })));
      } else {
        setAppointments([]);
      }
    };
    fetchToday();
  }, [user]);

  return (
    <div className="rounded-2xl border bg-card p-5 space-y-3">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <Calendar className="h-4 w-4 text-primary" />
        Today's Appointments
      </h3>

      {appointments.length === 0 ? (
        <p className="text-xs text-muted-foreground py-2">No sessions scheduled today.</p>
      ) : (
        <div className="space-y-2.5">
          {appointments.map(a => (
            <div key={a.id} className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/50">
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium truncate">{a.client_name}</p>
                <p className="text-[11px] text-muted-foreground">
                  {format(parseISO(a.scheduled_for), 'h:mm a')} · {a.duration_minutes}min
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
