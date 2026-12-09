import { ConnectWithCodeCard } from '@/components/findSupport/ConnectWithCodeCard';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';

import { TherapistDiscoveryPanel, type DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
import { TherapistMatching } from '@/components/findSupport/TherapistMatching';
import { CompactDirectories } from '@/components/findSupport/DirectoriesSection';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import HERO from '@/assets/moments/asking-for-help.webp';
import { TherapistCardShell } from '@/components/findSupport/TherapistCard';



const buildRequestSchema = (t: TFunction) => z.object({
  requester_name: z.string().trim().min(1, t('findSupportPage.requiredField')).max(120),
  requester_email: z.string().trim().email(t('findSupportPage.enterValidEmail')).max(254),
  context: z.string().trim().max(1000).optional().or(z.literal('')),
  preferred_times: z.string().trim().max(300).optional().or(z.literal('')),
});

const FOREST = 'hsl(var(--forest-soft))';
const FOREST_DEEP = 'hsl(var(--forest))';
const SAGE = 'hsl(var(--sage-soft))';
const CREAM = 'hsl(var(--cream))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

function TherapistCard({
  t: therapist,
  onRequest,
}: {
  t: DiscoverableTherapist;
  onRequest: (t: DiscoverableTherapist) => void;
}) {
  const { t } = useTranslation('therapist');
  const navigate = useNavigate();
  return (
    <TherapistCardShell
      t={therapist}
      onOpen={(id) => navigate(`/therapists/${id}`)}
      footer={
        <button
          type="button"
          onClick={() => onRequest(therapist)}
          className="w-full text-[13px] font-semibold rounded-full py-2.5 transition-all"
          style={{ background: FOREST_DEEP, color: CREAM, border: '1px solid transparent' }}
        >
          {t('findSupportPage.requestASession')}
        </button>
      }
    />
  );
}

function RequestDialog({
  therapist,
  open,
  onOpenChange,
}: {
  therapist: DiscoverableTherapist | null;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    requester_name: '',
    requester_email: '',
    context: '',
    preferred_times: '',
  });

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- resets the dialog's form fields each time it reopens; the Dialog stays mounted while closed (visibility only, not unmount), so this can't be a lazy initializer or a key-based remount without restructuring how this dialog is invoked
      setForm({ requester_name: '', requester_email: '', context: '', preferred_times: '' });
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapist) return;
    const parsed = buildRequestSchema(t).safeParse(form);
    if (!parsed.success) {
      toast({
        title: t('findSupportPage.checkTheForm'),
        description: parsed.error.issues[0]?.message ?? t('findSupportPage.someFieldsNeedAttention'),
        variant: 'destructive',
      });
      return;
    }
    setSubmitting(true);
    const newId = (typeof crypto !== 'undefined' && 'randomUUID' in crypto)
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const { error } = await supabase.from('public_session_requests').insert({
      id: newId,
      therapist_user_id: therapist.id,
      requester_name: parsed.data.requester_name,
      requester_email: parsed.data.requester_email,
      context: parsed.data.context || null,
      preferred_times: parsed.data.preferred_times || null,
    });
    setSubmitting(false);
    if (error) {
      toast({
        title: t('findSupportPage.couldNotSend'),
        description: t('findSupportPage.pleaseTryAgainMoment'),
        variant: 'destructive',
      });
      return;
    }
    // Fire-and-forget therapist + admin notification (uses service role inside)
    supabase.functions.invoke('notify-therapist-session-request', {
      body: { requestId: newId },
    }).catch(() => {});
    toast({
      title: t('findSupportPage.requestSent'),
      description: t('findSupportPage.willReplyByEmail', { name: therapist.nickname || t('findSupportPage.theTherapist') }),
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" style={{ background: CREAM }}>
        <DialogHeader>
          <DialogTitle
            style={{ fontFamily: "var(--font-display)", color: FOREST_DEEP, fontSize: 24 }}
          >
            {therapist?.nickname ? t('findSupportPage.requestSessionWith', { name: therapist.nickname }) : t('findSupportPage.requestASession')}
          </DialogTitle>
          <DialogDescription style={{ color: INK_SOFT, fontFamily: "var(--font-sans)" }}>
            {t('findSupportPage.theyllReplyByEmail')}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3" style={{ fontFamily: "var(--font-sans)" }}>
          <div>
            <Label htmlFor="r-name">{t('findSupportPage.yourName')}</Label>
            <Input
              id="r-name"
              value={form.requester_name}
              onChange={(e) => setForm((f) => ({ ...f, requester_name: e.target.value }))}
              maxLength={120}
              required
            />
          </div>
          <div>
            <Label htmlFor="r-email">{t('findSupportPage.email')}</Label>
            <Input
              id="r-email"
              type="email"
              value={form.requester_email}
              onChange={(e) => setForm((f) => ({ ...f, requester_email: e.target.value }))}
              maxLength={254}
              required
            />
          </div>
          <div>
            <Label htmlFor="r-ctx">{t('findSupportPage.aBitAboutLookingFor')}</Label>
            <Textarea
              id="r-ctx"
              value={form.context}
              onChange={(e) => setForm((f) => ({ ...f, context: e.target.value }))}
              maxLength={1000}
              rows={3}
              placeholder={t('findSupportPage.optionalFewSentences')}
            />
          </div>
          <div>
            <Label htmlFor="r-times">{t('findSupportPage.preferredDaysOrTimes')}</Label>
            <Input
              id="r-times"
              value={form.preferred_times}
              onChange={(e) => setForm((f) => ({ ...f, preferred_times: e.target.value }))}
              maxLength={300}
              placeholder={t('findSupportPage.preferredTimesPlaceholder')}
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1"
              style={{ background: FOREST, color: CREAM }}
            >
              {submitting ? t('findSupportPage.sending') : t('findSupportPage.sendRequest')}
            </Button>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              {t('findSupportPage.cancel')}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function FindSupport() {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  usePageMeta({
    title: t('findSupportPage.metaTitle'),
    description: t('findSupportPage.metaDescription'),
  });

  const [therapists, setTherapists] = useState<DiscoverableTherapist[]>([]);
  const [loading, setLoading] = useState(true);
  const [requestOpen, setRequestOpen] = useState(false);
  const [active] = useState<DiscoverableTherapist | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.rpc('get_discoverable_therapists');
      if (cancelled) return;
      if (!error && data) {
        setTherapists(data as DiscoverableTherapist[]);
      } else if (error) {
        console.error('FindSupport fetch failed', error);
        toast({ title: t('marketplace.loadErrorTitle'), description: t('marketplace.loadErrorDesc'), variant: 'destructive' });
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [t, toast]);

  const { user } = useAuth();
  const navigateTo = useNavigate();
  // One request form everywhere: the therapist's profile request (with intake).
  const openRequest = (t: DiscoverableTherapist) => {
    navigateTo(`/therapists/${t.id}?request=1`);
  };

  return (
    <div className="min-h-screen bg-background pb-24 text-foreground">
      <main className="mx-auto w-full max-w-2xl px-4 pt-4">
        <PhotoHeader
          image={HERO}
          title={t('findSupportPage.titlePlain', 'Find a therapist')}
          subtitle={t('findSupportPage.subtitlePlain', "You don't have to do this alone.")}
          back={{ fallback: user ? '/dashboard' : '/', label: t('findSupportPage.back', 'Back') }}
        />

        {user && (
          <section aria-labelledby="code-heading" className="mt-4 rounded-3xl border border-card-border bg-card p-4">
            <h2 id="code-heading" className="mb-3 font-display text-lg text-foreground">{t('findSupportPage.haveCode', 'Have a code from your therapist?')}</h2>
            <ConnectWithCodeCard compact />
          </section>
        )}

        {!loading && <TherapistMatching therapists={therapists} onOpen={(id) => navigateTo(`/therapists/${id}`)} />}

        <section aria-labelledby="on-theralink-heading" className="mt-6">
          <h2 id="on-theralink-heading" className="mb-3 px-1 font-display text-xl text-foreground">{t('findSupportPage.therapistsOnTheralink')}</h2>
          <TherapistDiscoveryPanel
            therapists={therapists}
            loading={loading}
            ink={INK}
            inkSoft={INK_SOFT}
            forestDeep={FOREST_DEEP}
            sage={SAGE}
            cream="hsl(var(--card))"
            renderCard={(t) => (
              <TherapistCard key={t.id} t={t} onRequest={openRequest} />
            )}
          />
        </section>

        <CompactDirectories />

        <Link to="/get-help" className="mt-6 flex items-center justify-between rounded-2xl border border-destructive/20 bg-destructive/[0.06] px-4 py-3.5 text-[15px] text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-destructive">
          {t('findSupportPage.inCrisisShort', 'In crisis right now?')}
          <span className="font-semibold text-destructive">{t('findSupportPage.getHelpNow', 'Get help now')} ›</span>
        </Link>

        <p className="mt-6 text-center text-[12px] text-muted-foreground">
          {t('findSupportPage.footerShort', 'Directories check their own members. Theralink is not a crisis service.')}
        </p>
      </main>

      <RequestDialog therapist={active} open={requestOpen} onOpenChange={setRequestOpen} />
    </div>
  );
}
