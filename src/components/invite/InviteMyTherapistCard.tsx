import { Link } from 'react-router-dom';
import { RotateCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';
import { useTherapistInvites, INVITE_STATUS_LABEL } from '@/hooks/useTherapistInvites';

/** Invitations already sent, and the way to the page where a therapist's details are given once. */
export function InviteMyTherapistCard() {
  const say = useSay();
  const { invites, busy, sendAgain, cancel } = useTherapistInvites();

  return (
    <div className="space-y-4">
      <p className="text-[15px] leading-relaxed text-muted-foreground">{say('Already seeing someone? Invite them to Theralink so they can support you between sessions.')}</p>

      {invites.length > 0 && (
        <ul className="space-y-2" aria-label={say('Your invitations')}>
          {invites.map((inv) => (
            <li key={inv.id} className="flex flex-wrap items-center gap-2 rounded-xl border border-border/60 bg-background px-3 py-2.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-foreground">{inv.therapist_name || inv.therapist_email}</p>
                <p className="text-xs text-muted-foreground">{say(INVITE_STATUS_LABEL[inv.status] ?? inv.status)}</p>
              </div>
              {inv.status === 'sent' && (
                <>
                  {inv.sharing_agreement_id && <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => void sendAgain(inv.id)}><RotateCw className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />{say('Send again')}</Button>}
                  <Button size="sm" variant="ghost" disabled={busy !== null} onClick={() => void cancel(inv.id)} aria-label={say('Cancel invitation to {{name}}', { name: inv.therapist_name || inv.therapist_email })}><X className="h-3.5 w-3.5" aria-hidden="true" /></Button>
                </>
              )}
            </li>
          ))}
        </ul>
      )}

      <Button asChild className="h-12 w-full rounded-full text-[16px]"><Link to="/client-sharing-agreement">{say('Invite your therapist')}</Link></Button>
    </div>
  );
}
