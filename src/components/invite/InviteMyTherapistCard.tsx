import { useState } from 'react';
import { Send, RotateCw, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useSay } from '@/i18n/plain';
import { useNavigate } from 'react-router-dom';
import { useTherapistInvites, INVITE_STATUS_LABEL } from '@/hooks/useTherapistInvites';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InviteMyTherapistCard({ compact = false }: { compact?: boolean }) {
  const say = useSay();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [note, setNote] = useState('');
  const { invites, busy, sendAgain, cancel } = useTherapistInvites();

  return (
    <div className={compact ? 'space-y-4' : 'rounded-2xl border border-border/70 bg-card p-5 sm:p-6 space-y-4'}>
      {!compact && (
        <div>
          <h2 className="font-display text-xl text-foreground">{say('Invite your own therapist')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{say('Already seeing someone? Invite them to Theralink so they can support you between sessions.')}</p>
        </div>
      )}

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

      <div className="space-y-3">
        <div className="space-y-1.5">
          <Label htmlFor="inv-name">{say('Their name')}</Label>
          <Input id="inv-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder={say('e.g. Dr Amara Okafor')} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inv-email">{say('Their email')}</Label>
          <Input id="inv-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} placeholder="name@practice.com" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="inv-note">{say('A short note')} <span className="font-normal text-muted-foreground">{say('(optional)')}</span></Label>
          <Input id="inv-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={280} />
        </div>
      </div>

      <Button className="w-full" disabled={busy !== null || !EMAIL_RE.test(email.trim())} onClick={() => navigate('/client-sharing-agreement', { state: { therapistName: name.trim(), therapistEmail: email.trim(), note: note.trim() } })}>
        <Send className="mr-2 h-4 w-4" aria-hidden="true" />{say('Invite my therapist')}
      </Button>
    </div>
  );
}
