import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Trash2 } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { LoadFailed } from '@/components/common/LoadFailed';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from '@/hooks/use-toast';
import { codeWorks, inviteLink, useInviteCodes } from '@/hooks/useInviteCodes';
import { useSay } from '@/i18n/plain';
import { format } from '@/lib/dateFormat';
import { notifyChangeFailed } from '@/lib/notifyChangeFailed';

/** One code to share. Older codes and their limits open in a window. */
export function InviteCard({ organizationId, freeSeats }: { organizationId: string; freeSeats: number }) {
  const { t } = useTranslation('enterprise');
  const say = useSay();
  const { codes, failed, reload, create, remove } = useInviteCodes(organizationId);
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [days, setDays] = useState(30);
  const [uses, setUses] = useState('');

  if (failed) return <LoadFailed onRetry={() => void reload()} />;
  if (!codes) return <div className="flex justify-center py-8"><BrandLoader /></div>;

  const current = codes.find(codeWorks);
  const copy = async (text: string, done: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: done });
    } catch {
      toast({ title: t('orgInsights.copyFailed'), variant: 'destructive' });
    }
  };
  const make = async () => {
    setBusy(true);
    const ok = await create(Math.min(365, Math.max(1, days || 30)), uses ? Math.max(1, parseInt(uses, 10)) : null);
    setBusy(false);
    if (!ok) notifyChangeFailed();
    else setUses('');
  };
  const drop = async (id: string) => {
    setBusy(true);
    const ok = await remove(id);
    setBusy(false);
    if (!ok) notifyChangeFailed();
  };
  const until = (d: string | null) => (d ? t('orgInviteManager.until', { date: format(new Date(d), 'd MMM') }) : t('orgInviteManager.noLimit'));

  return (
    <section aria-label={t('orgInviteManager.inviteTitle')} className="rounded-[22px] border border-card-border bg-card p-6">
      {freeSeats <= 0 ? (
        <p className="text-[16px] text-foreground">{say('Your plan is full. Add places under More.')}</p>
      ) : current ? (
        <>
          <p className="text-[15px] text-muted-foreground">{t('setupPage.inviteCodeLabel')} · {until(current.expires_at)}</p>
          <p className="mt-2 break-all font-display text-[26px] tracking-[0.06em] text-foreground">{current.code}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button className="h-12 flex-1 rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90" onClick={() => void copy(inviteLink(current.code), t('orgInviteManager.toastCopiedTitle'))}>{say('Copy link')}</Button>
            <Button variant="outline" className="h-12 flex-1 rounded-full text-[15px]" onClick={() => void copy(current.code, t('orgInviteManager.toastCopiedTitle'))}>{say('Copy code')}</Button>
          </div>
        </>
      ) : (
        <>
          <p className="text-[16px] text-foreground">{say('Share one code or link.')}</p>
          <Button className="mt-5 h-12 w-full rounded-full bg-forest text-[15px] text-forest-foreground hover:bg-forest/90" disabled={busy} onClick={() => void make()}>{t('orgInviteManager.createCode')}</Button>
        </>
      )}
      {codes.length > 0 && (
        <button type="button" onClick={() => setOpen(true)} className="mt-3 min-h-11 text-[15px] font-semibold text-forest hover:underline dark:text-foreground">{t('orgInviteManager.codesLabel')}</button>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-display text-[24px] font-normal">{t('orgInviteManager.codesLabel')}</DialogTitle>
            <DialogDescription>{say('Deleting a code stops new people joining with it.')}</DialogDescription>
          </DialogHeader>
          <ul className="divide-y divide-border/60">
            {codes.map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className={`block break-all text-[16px] font-semibold ${codeWorks(c) ? 'text-foreground' : 'text-muted-foreground line-through'}`}>{c.code}</span>
                  <span className="block text-[14px] text-muted-foreground">
                    {codeWorks(c) ? until(c.expires_at) : t('orgInviteManager.expiredBadge')}
                    {codeWorks(c) && c.uses_remaining !== null && ` · ${t('orgInviteManager.usesLeft', { count: c.uses_remaining })}`}
                  </span>
                </span>
                <Button variant="ghost" size="icon" disabled={busy} aria-label={t('orgInviteManager.deleteCode', { code: c.code })} onClick={() => void drop(c.id)}><Trash2 className="h-4 w-4" aria-hidden="true" /></Button>
              </li>
            ))}
          </ul>
          {freeSeats > 0 && (
            <form className="border-t border-border/60 pt-4" onSubmit={(e) => { e.preventDefault(); void make(); }}>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="invite-days">{t('orgInviteManager.expiresInLabel')}</Label>
                  <Input id="invite-days" type="number" min={1} max={365} value={days || ''} onChange={(e) => setDays(parseInt(e.target.value, 10) || 0)} />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="invite-uses">{t('orgInviteManager.maxUsesLabel')}</Label>
                  <Input id="invite-uses" type="number" min={1} value={uses} placeholder={t('orgInviteManager.unlimitedPlaceholder')} onChange={(e) => setUses(e.target.value)} />
                </div>
              </div>
              <Button type="submit" disabled={busy} className="mt-4 h-12 w-full rounded-full bg-forest text-forest-foreground hover:bg-forest/90">{t('orgInviteManager.createCode')}</Button>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
