import { ConnectWithCodeCard } from '@/components/findSupport/ConnectWithCodeCard';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';
import { ExternalLink, Phone, MessageSquare, AlertTriangle, X } from 'lucide-react';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSmartBack } from '@/hooks/useSmartBack';

import { TherapistDiscoveryPanel, type DiscoverableTherapist } from '@/components/findSupport/TherapistDiscoveryPanel';
import { UKDirectoriesSection } from '@/components/findSupport/UKDirectoriesSection';
import { TherapistCardShell } from '@/components/findSupport/TherapistCard';


const DIRECTORIES = [
  {
    name: 'BACP',
    full: 'British Association for Counselling and Psychotherapy',
    desc: "The UK's largest professional body for counsellors and psychotherapists.",
    href: 'https://www.bacp.co.uk/search/Therapists',
  },
  {
    name: 'UKCP',
    full: 'UK Council for Psychotherapy',
    desc: 'Find a registered psychotherapist or psychotherapeutic counsellor.',
    href: 'https://www.psychotherapy.org.uk/find-a-therapist/',
  },
  {
    name: 'BABCP',
    full: 'British Association for Behavioural and Cognitive Psychotherapies',
    desc: 'The professional body for CBT therapists in the UK.',
    href: 'https://cbtregisteruk.com/',
  },
  {
    name: 'HCPC',
    full: 'Health and Care Professions Council',
    desc: 'The statutory regulator for clinical and counselling psychologists.',
    href: 'https://www.hcpc-uk.org/check-the-register/',
  },
];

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
const SAGE_PALE = 'hsl(var(--sage-pale))';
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
  const [active, setActive] = useState<DiscoverableTherapist | null>(null);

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
  const { goBack } = useSmartBack('/');
  const navigateTo = useNavigate();
  // One request form everywhere: the therapist's profile request (with intake).
  const openRequest = (t: DiscoverableTherapist) => {
    navigateTo(`/therapists/${t.id}?request=1`);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: 'hsl(var(--background))',
        color: INK,
        fontFamily: "var(--font-sans)",
      }}
    >
      {/* Header */}
      <header style={{ background: 'hsl(var(--background))' }}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span
              className="font-display text-2xl tracking-tight"
              style={{ color: FOREST_DEEP }}
            >
              Theralink
            </span>
          </Link>
          <button type="button" onClick={() => goBack(user ? '/dashboard' : '/')} className="text-[13px]" style={{ color: FOREST }}>
            ← {t('findSupportPage.back', 'Back')}
          </button>
        </div>
      </header>

      <main className="w-full max-w-screen-2xl mx-auto px-4 lg:px-8 py-12">
        {/* 1. Hero */}
        <section className="mb-12 max-w-3xl">
          <h1
            className="leading-[1.05] mb-4 tracking-tight"
            style={{
              fontFamily: "var(--font-display)",
              color: FOREST_DEEP,
              fontSize: 'clamp(40px, 6vw, 60px)',
            }}
          >
            {t('findSupportPage.heroTitlePrefix')} {t('findSupportPage.heroTitleEmphasis')}
          </h1>
          <p
            className="mb-5"
            style={{
              color: INK_SOFT,
              fontSize: 'clamp(17px, 2.2vw, 20px)',
            }}
          >
            {t('findSupportPage.heroSubtitle')}
          </p>
          <p className="text-[15px] leading-relaxed max-w-2xl" style={{ color: INK_SOFT }}>
            {t('findSupportPage.heroBody')}
          </p>
          {user && <div className="mt-6 max-w-xl"><ConnectWithCodeCard /></div>}
        </section>

        {/* 2. Therapists on Theralink */}
        <section className="mb-20">
          <h2
            className="mb-6"
            style={{
              fontFamily: "var(--font-display)",
              color: FOREST_DEEP,
              fontSize: 'clamp(26px, 3.5vw, 32px)',
            }}
          >
            {t('findSupportPage.therapistsOnTheralink')}
          </h2>

          <TherapistDiscoveryPanel
            therapists={therapists}
            loading={loading}
            ink={INK}
            inkSoft={INK_SOFT}
            forestDeep={FOREST_DEEP}
            sage={SAGE}
            cream={CREAM}
            renderCard={(t) => (
              <TherapistCard key={t.id} t={t} onRequest={openRequest} />
            )}
          />

        </section>

        {/* 3. UK directories */}
        <UKDirectoriesSection
          forestDeep={FOREST_DEEP}
          forest={FOREST}
          sage={SAGE}
          cream={CREAM}
          ink={INK}
          inkSoft={INK_SOFT}
        />


        {/* 4. Crisis */}
        <section
          className="rounded-2xl p-6 md:p-8 mb-12"
          style={{
            background: SAGE_PALE,
            border: `1px solid ${SAGE}aa`,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" style={{ color: FOREST_DEEP }} />
            <h2
              style={{
                fontFamily: "var(--font-display)",
                color: FOREST_DEEP,
                fontSize: 'clamp(22px, 3vw, 26px)',
              }}
            >
              {t('findSupportPage.ifInCrisisNow')}
            </h2>
          </div>
          <ul className="space-y-3">
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  Samaritans
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  {t('findSupportPage.free24_7')}
                </p>
              </div>
              <a
                href="tel:116123"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: FOREST, color: CREAM }}
              >
                <Phone className="w-4 h-4" /> {t('findSupportPage.call116123')}
              </a>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  Shout
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  {t('findSupportPage.free24_7TextSupport')}
                </p>
              </div>
              <a
                href="sms:85258&body=SHOUT"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: FOREST, color: CREAM }}
              >
                <MessageSquare className="w-4 h-4" /> {t('findSupportPage.textShoutTo85258')}
              </a>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  {t('findSupportPage.ifInImmediateDanger')}
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  {t('findSupportPage.emergencyServices')}
                </p>
              </div>
              <a
                href="tel:999"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: '#a04040', color: CREAM }}
              >
                <Phone className="w-4 h-4" /> {t('findSupportPage.call999')}
              </a>
            </li>
          </ul>
        </section>

        {/* 5. Footer note */}
        <footer
          className="text-center text-[12px] leading-relaxed pb-12 max-w-2xl mx-auto"
          style={{ color: INK_SOFT }}
        >
          {t('findSupportPage.footerDisclaimer')}
        </footer>
      </main>

      <RequestDialog therapist={active} open={requestOpen} onOpenChange={setRequestOpen} />
    </div>
  );
}
