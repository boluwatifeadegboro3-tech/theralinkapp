import { useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { AddToCalendarMenu } from '@/components/communication/AddToCalendarMenu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import type { VideoSession } from '@/hooks/useVideoSessions';
import { format, formatDistanceToNow } from '@/lib/dateFormat';
import { useSay } from '@/i18n/plain';

export interface AskedSession { id: string; proposed_time: string; client_note: string | null }

const WHEN = 'EEE d MMM, HH:mm';
const minutesOf = (s: VideoSession) => s.duration_minutes || 50;
const endOf = (s: VideoSession) => new Date(s.scheduled_for).getTime() + minutesOf(s) * 60_000;

/** Still to come, or going on now: someone running late must keep their Join button. */
// eslint-disable-next-line react-refresh/only-export-components -- belongs with the cards that show it
export function isStillOn(s: VideoSession, now: number) {
  return s.status === 'active' || (s.status === 'scheduled' && endOf(s) > now);
}

/** The time, kept fresh so Join appears by itself ten minutes before. */
// eslint-disable-next-line react-refresh/only-export-components -- belongs with the cards that use it
export function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 20_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
}

function CancelSession({ therapistName, className, onCancel }: { therapistName: string; className: string; onCancel: () => void }) {
  const { t } = useTranslation('common');
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button type="button" className={className}>{t('myTherapist.cancelSession', 'Cancel session')}</button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t('myTherapist.cancelSessionConfirmTitle', 'Cancel this session?')}</AlertDialogTitle>
          <AlertDialogDescription>{t('myTherapist.cancelSessionConfirmDesc', '{{name}} will be told. Under 24 hours before the start, a paid session is not refunded.', { name: therapistName })}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t('myTherapist.keepSession', 'Keep it')}</AlertDialogCancel>
          <AlertDialogAction onClick={onCancel} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">{t('myTherapist.cancelSession', 'Cancel session')}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const calendarOf = (s: VideoSession) => ({ id: s.id, start: new Date(s.scheduled_for), durationMinutes: s.duration_minutes, joinPageUrl: `${window.location.origin}/session/${s.id}` });

interface Changes { therapistName: string; onMove: (s: VideoSession) => void; onCancel: (id: string) => void }

/** The next session: when it is, and one button. Join takes the calendar's place when it opens. */
export function NextSession({ session, now, therapistName, onMove, onCancel }: Changes & { session: VideoSession; now: number }) {
  const { t } = useTranslation('common');
  const navigate = useNavigate();
  const start = new Date(session.scheduled_for);
  const joinable = session.status === 'active' || start.getTime() - now <= 10 * 60_000;
  const started = start.getTime() <= now;
  const link = 'min-h-11 px-1 hover:text-white hover:underline';
  return (
    <section aria-labelledby="next-session-title" className="rounded-[22px] bg-[#1F3B2D] p-5 text-white">
      <p className="text-[15px] text-white/85">{t('myTherapist.nextSession', 'Next session')}</p>
      <h2 id="next-session-title" className="mt-1 font-display text-[26px] leading-tight text-white">{format(start, 'EEEE d MMM, HH:mm')}</h2>
      <p className="mt-1.5 text-[15px] text-white/85">{t('myTherapist.nextSessionMeta', 'Video · {{minutes}} minutes · {{when}}', { minutes: minutesOf(session), when: formatDistanceToNow(start, { addSuffix: true }) })}</p>
      <div className="mt-5">
        {joinable ? (
          <button type="button" onClick={() => navigate(`/session/${session.id}`)} className="min-h-12 w-full rounded-full bg-white px-4 sm:w-auto sm:px-10 text-[16px] font-semibold text-[#1F3B2D]">{t('myTherapist.joinNow', 'Join session')}</button>
        ) : (
          <>
            <div className="[&_button]:min-h-12 [&_button]:w-full sm:[&_button]:w-auto sm:[&_button]:px-8 [&_button]:rounded-full [&_button]:border-0 [&_button]:bg-white [&_button]:text-[16px] [&_button]:font-semibold [&_button]:text-[#1F3B2D]"><AddToCalendarMenu session={calendarOf(session)} /></div>
            <p className="mt-3 text-center text-[14px] sm:text-start text-white/85">{t('myTherapist.joinOpens', 'Join opens 10 min before')}</p>
          </>
        )}
      </div>
      {!started && (
        <div className="mt-1.5 flex flex-wrap items-center justify-center gap-x-6 sm:-ms-1 sm:justify-start text-[14px] font-medium text-white/85">
          <button type="button" className={link} onClick={() => onMove(session)}>{t('myTherapist.requestReschedule')}</button>
          <CancelSession therapistName={therapistName} className={link} onCancel={() => onCancel(session.id)} />
        </div>
      )}
    </section>
  );
}

/** One line that opens to show what can be done with it. */
function Line({ when, status, children }: { when: string; status: string; children: ReactNode }) {
  return (
    <li>
      <details className="group">
        <summary className="flex min-h-[60px] cursor-pointer list-none items-center gap-3 px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1 text-[15px] font-semibold text-foreground">{when}</span>
          <span className="text-[14px] text-muted-foreground">{status}</span>
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-1 px-4 pb-3">{children}</div>
      </details>
    </li>
  );
}

const ACTION = 'min-h-11 text-[14px] font-semibold text-forest hover:underline dark:text-foreground';

/** Later sessions and the times asked for, together in the order they happen. */
export function LaterSessions({ booked, asked, cancellingId, onCancelAsked, ...changes }: Changes & {
  booked: VideoSession[];
  asked: AskedSession[];
  cancellingId: string | null;
  onCancelAsked: (id: string) => void;
}) {
  const say = useSay();
  const { t } = useTranslation('common');
  const { t: tT } = useTranslation('therapist');
  const lines = [
    ...booked.map((s) => ({ at: s.scheduled_for, session: s, ask: null })),
    ...asked.map((r) => ({ at: r.proposed_time, session: null, ask: r })),
  ].sort((a, b) => new Date(a.at).getTime() - new Date(b.at).getTime());
  if (lines.length === 0) return null;
  return (
    <section aria-labelledby="later-sessions">
      <h2 id="later-sessions" className="mb-2 px-1 font-display text-[20px] leading-tight text-foreground">{tT('workspace.sessions.upcoming')}</h2>
      <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
        {lines.map(({ at, session, ask }) => {
          const when = format(new Date(at), WHEN);
          return session ? (
            <Line key={session.id} when={when} status={say('Booked')}>
              {session.notes && <p className="w-full text-[14px] text-muted-foreground">{session.notes}</p>}
              <AddToCalendarMenu session={calendarOf(session)} />
              <button type="button" className={ACTION} onClick={() => changes.onMove(session)}>{t('myTherapist.requestReschedule')}</button>
              <CancelSession therapistName={changes.therapistName} className={ACTION} onCancel={() => changes.onCancel(session.id)} />
            </Line>
          ) : ask && (
            <Line key={ask.id} when={when} status={say('Requested')}>
              {ask.client_note && <p className="w-full break-words text-[14px] text-muted-foreground">{ask.client_note}</p>}
              <Button size="sm" variant="outline" disabled={cancellingId === ask.id} onClick={() => onCancelAsked(ask.id)}>
                {cancellingId === ask.id ? t('myTherapist.cancelling') : t('actions.cancel')}
              </Button>
            </Line>
          );
        })}
      </ul>
    </section>
  );
}

/** Past sessions, folded: a date a line, and a word only when it was cancelled. */
export function PastSessions({ sessions }: { sessions: VideoSession[] }) {
  const { t } = useTranslation('common');
  const { t: tC } = useTranslation('communication');
  if (sessions.length === 0) return null;
  return (
    <details className="group rounded-2xl border border-border bg-card">
      <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-3 px-4 text-[15px] font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {t('myTherapist.pastSessionsCount', 'Past sessions ({{count}})', { count: sessions.length })}
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="divide-y divide-border border-t border-border">
        {sessions.map((s) => (
          <li key={s.id} className="flex min-h-[52px] items-center justify-between gap-3 px-4 py-2.5 text-[15px]">
            <span className="text-foreground">{format(new Date(s.scheduled_for), WHEN)}</span>
            {s.status === 'cancelled' && <span className="text-[14px] text-muted-foreground">{tC('videoSessionCard.cancelled')}</span>}
          </li>
        ))}
      </ul>
    </details>
  );
}
