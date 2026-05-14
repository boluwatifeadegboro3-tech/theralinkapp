import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
import { usePageMeta } from '@/hooks/usePageMeta';

interface DiscoverableTherapist {
  id: string;
  nickname: string | null;
  public_bio: string | null;
  public_region: string | null;
  public_modality: string | null;
  public_languages: string[] | null;
  therapist_avatar_url: string | null;
}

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

const requestSchema = z.object({
  requester_name: z.string().trim().min(1, 'Required').max(120),
  requester_email: z.string().trim().email('Enter a valid email').max(254),
  context: z.string().trim().max(1000).optional().or(z.literal('')),
  preferred_times: z.string().trim().max(300).optional().or(z.literal('')),
});

const FOREST = '#3a5a4a';
const FOREST_DEEP = '#2d4a3a';
const SAGE = '#a8c0a0';
const CREAM = '#f7f4ef';
const SAGE_PALE = '#e8efe8';
const INK = '#2d2d2d';
const INK_SOFT = '#5a5a5a';

function Initials({ name }: { name: string }) {
  const initial = (name || '?').trim().charAt(0).toUpperCase();
  return (
    <div
      className="w-16 h-16 rounded-full flex items-center justify-center shrink-0"
      style={{
        background: `linear-gradient(135deg, ${SAGE} 0%, ${FOREST} 100%)`,
        color: CREAM,
        fontFamily: "'Cormorant Garamond', serif",
        fontSize: 28,
      }}
    >
      {initial}
    </div>
  );
}

function TherapistCard({
  t,
  onRequest,
}: {
  t: DiscoverableTherapist;
  onRequest: (t: DiscoverableTherapist) => void;
}) {
  const name = t.nickname || 'Therapist';
  const langs = (t.public_languages || []).filter((l) => l && l.toLowerCase() !== 'english');
  return (
    <article
      className="rounded-2xl p-5"
      style={{
        background: CREAM,
        border: `1px solid ${SAGE}55`,
        fontFamily: "'Outfit', sans-serif",
        color: INK,
      }}
    >
      <div className="flex gap-4 mb-3">
        {t.therapist_avatar_url ? (
          <img
            src={t.therapist_avatar_url}
            alt={name}
            className="w-16 h-16 rounded-full object-cover shrink-0"
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
          />
        ) : (
          <Initials name={name} />
        )}
        <div className="min-w-0 flex-1">
          <h3
            className="text-[22px] leading-tight truncate"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP }}
          >
            {name}
          </h3>
          <p className="text-[13px] mt-0.5" style={{ color: INK_SOFT }}>
            {[t.public_modality, t.public_region].filter(Boolean).join(' · ') || 'Therapist'}
          </p>
        </div>
      </div>

      {t.public_bio && (
        <p className="text-[14px] leading-relaxed mb-3" style={{ color: INK }}>
          {t.public_bio}
        </p>
      )}

      {langs.length > 0 && (
        <p className="text-[12px] mb-4" style={{ color: INK_SOFT }}>
          Also speaks: {langs.join(', ')}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => onRequest(t)}
          className="px-4 py-2 rounded-full text-[13px] font-medium transition-opacity hover:opacity-90"
          style={{ background: FOREST, color: CREAM }}
        >
          Request a session
        </button>
        <Link
          to={`/therapists/${t.id}`}
          className="text-[13px] underline-offset-4 hover:underline"
          style={{ color: FOREST }}
        >
          View profile
        </Link>
      </div>
    </article>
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
      setForm({ requester_name: '', requester_email: '', context: '', preferred_times: '' });
    }
  }, [open]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!therapist) return;
    const parsed = requestSchema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: 'Check the form',
        description: parsed.error.issues[0]?.message ?? 'Some fields need attention',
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
        title: "Couldn't send",
        description: 'Please try again in a moment.',
        variant: 'destructive',
      });
      return;
    }
    // Fire-and-forget therapist + admin notification (uses service role inside)
    supabase.functions.invoke('notify-therapist-session-request', {
      body: { requestId: newId },
    }).catch(() => {});
    toast({
      title: 'Request sent',
      description: `${therapist.nickname || 'The therapist'} will get back to you by email.`,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" style={{ background: CREAM }}>
        <DialogHeader>
          <DialogTitle
            style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP, fontSize: 24 }}
          >
            Request a session{therapist?.nickname ? ` with ${therapist.nickname}` : ''}
          </DialogTitle>
          <DialogDescription style={{ color: INK_SOFT, fontFamily: "'Outfit', sans-serif" }}>
            They'll reply by email — usually within a few days.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3" style={{ fontFamily: "'Outfit', sans-serif" }}>
          <div>
            <Label htmlFor="r-name">Your name</Label>
            <Input
              id="r-name"
              value={form.requester_name}
              onChange={(e) => setForm((f) => ({ ...f, requester_name: e.target.value }))}
              maxLength={120}
              required
            />
          </div>
          <div>
            <Label htmlFor="r-email">Email</Label>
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
            <Label htmlFor="r-ctx">A bit about what you're looking for</Label>
            <Textarea
              id="r-ctx"
              value={form.context}
              onChange={(e) => setForm((f) => ({ ...f, context: e.target.value }))}
              maxLength={1000}
              rows={3}
              placeholder="Optional. A few sentences is enough."
            />
          </div>
          <div>
            <Label htmlFor="r-times">Preferred days or times</Label>
            <Input
              id="r-times"
              value={form.preferred_times}
              onChange={(e) => setForm((f) => ({ ...f, preferred_times: e.target.value }))}
              maxLength={300}
              placeholder="e.g. Weekday evenings, Saturday mornings"
            />
          </div>
          <div className="flex gap-2 pt-2">
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1"
              style={{ background: FOREST, color: CREAM }}
            >
              {submitting ? 'Sending…' : 'Send request'}
            </Button>
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function FindSupport() {
  usePageMeta({
    title: 'Looking for a therapist? | Theralink',
    description:
      'Find a verified therapist on Theralink, or use the official UK directories — BACP, UKCP, BABCP, HCPC.',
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
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const openRequest = (t: DiscoverableTherapist) => {
    setActive(t);
    setRequestOpen(true);
  };

  return (
    <div
      className="min-h-screen"
      style={{
        background: SAGE_PALE,
        color: INK,
        fontFamily: "'Outfit', sans-serif",
      }}
    >
      {/* Header */}
      <header className="border-b" style={{ borderColor: `${SAGE}66`, background: CREAM }}>
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span
              className="text-lg font-semibold"
              style={{ color: FOREST_DEEP, letterSpacing: '0.02em' }}
            >
              THERALINK
            </span>
          </Link>
          <Link to="/" className="text-[13px]" style={{ color: FOREST }}>
            ← Home
          </Link>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12 max-w-5xl">
        {/* 1. Hero */}
        <section className="mb-16 text-center max-w-3xl mx-auto">
          <h1
            className="leading-[1.05] mb-6"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: FOREST_DEEP,
              fontSize: 'clamp(36px, 6vw, 48px)',
            }}
          >
            Looking for <em style={{ fontStyle: 'italic' }}>a therapist?</em>
          </h1>
          <p
            className="mb-6 italic"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: INK_SOFT,
              fontSize: 'clamp(18px, 2.4vw, 22px)',
            }}
          >
            You don't have to navigate this alone.
          </p>
          <p className="text-[15px] leading-relaxed max-w-2xl mx-auto" style={{ color: INK }}>
            Theralink doesn't run a full therapist directory — there are organisations who do that
            work better than we ever could. What we do is support the work that happens between
            sessions. Below are the therapists already on Theralink who're open to new clients,
            plus the official UK directories where you can find more.
          </p>
        </section>

        {/* 2. Therapists on Theralink */}
        <section className="mb-20">
          <h2
            className="text-center mb-8"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: FOREST_DEEP,
              fontSize: 'clamp(26px, 3.5vw, 32px)',
            }}
          >
            Therapists on Theralink
          </h2>

          {loading ? (
            <div
              className="text-center py-12 text-[14px]"
              style={{ color: INK_SOFT, fontStyle: 'italic' }}
            >
              Loading…
            </div>
          ) : therapists.length === 0 ? (
            <div
              className="rounded-2xl p-8 text-center max-w-2xl mx-auto"
              style={{
                background: CREAM,
                border: `1px solid ${SAGE}55`,
              }}
            >
              <p
                className="text-[16px] italic leading-relaxed"
                style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT }}
              >
                Theralink is in early access — our network of therapists is growing. In the
                meantime, please explore the official UK directories below.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {therapists.map((t) => (
                <TherapistCard key={t.id} t={t} onRequest={openRequest} />
              ))}
            </div>
          )}
        </section>

        {/* 3. UK directories */}
        <section className="mb-20">
          <h2
            className="text-center mb-8"
            style={{
              fontFamily: "'Cormorant Garamond', serif",
              color: FOREST_DEEP,
              fontSize: 'clamp(26px, 3.5vw, 32px)',
            }}
          >
            Other UK directories
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {DIRECTORIES.map((d) => (
              <a
                key={d.name}
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group rounded-2xl p-5 transition-all hover:shadow-md"
                style={{ background: CREAM, border: `1px solid ${SAGE}55` }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3
                      className="text-[22px] leading-tight"
                      style={{ fontFamily: "'Cormorant Garamond', serif", color: FOREST_DEEP }}
                    >
                      {d.name}
                    </h3>
                    <p className="text-[12px] mt-0.5" style={{ color: INK_SOFT }}>
                      {d.full}
                    </p>
                  </div>
                  <ExternalLink
                    className="w-4 h-4 mt-1 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    style={{ color: FOREST }}
                  />
                </div>
                <p className="text-[14px] leading-relaxed" style={{ color: INK }}>
                  {d.desc}
                </p>
              </a>
            ))}
          </div>
          <p
            className="text-center mt-6 italic text-[14px]"
            style={{ fontFamily: "'Cormorant Garamond', serif", color: INK_SOFT }}
          >
            If you find a therapist through one of these directories, you can invite them to
            Theralink so they can support you between sessions here too.
          </p>
        </section>

        {/* 4. Crisis */}
        <section
          className="rounded-2xl p-6 md:p-8 mb-12"
          style={{
            background: '#eef2ed',
            border: `1px solid ${SAGE}aa`,
          }}
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertTriangle className="w-5 h-5" style={{ color: FOREST_DEEP }} />
            <h2
              style={{
                fontFamily: "'Cormorant Garamond', serif",
                color: FOREST_DEEP,
                fontSize: 'clamp(22px, 3vw, 26px)',
              }}
            >
              If you're in crisis right now
            </h2>
          </div>
          <ul className="space-y-3">
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  Samaritans
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  Free, 24/7
                </p>
              </div>
              <a
                href="tel:116123"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: FOREST, color: CREAM }}
              >
                <Phone className="w-4 h-4" /> Call 116 123
              </a>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  Shout
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  Free, 24/7 — text support
                </p>
              </div>
              <a
                href="sms:85258&body=SHOUT"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: FOREST, color: CREAM }}
              >
                <MessageSquare className="w-4 h-4" /> Text SHOUT to 85258
              </a>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 sm:gap-4">
              <div>
                <p className="font-medium text-[15px]" style={{ color: INK }}>
                  If you are in immediate danger
                </p>
                <p className="text-[13px]" style={{ color: INK_SOFT }}>
                  Emergency services
                </p>
              </div>
              <a
                href="tel:999"
                className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-[13px] font-medium"
                style={{ background: '#a04040', color: CREAM }}
              >
                <Phone className="w-4 h-4" /> Call 999
              </a>
            </li>
          </ul>
        </section>

        {/* 5. Footer note */}
        <footer
          className="text-center text-[12px] leading-relaxed pb-12 max-w-2xl mx-auto"
          style={{ color: INK_SOFT }}
        >
          Theralink does not provide crisis support or emergency intervention. The directories
          listed above maintain their own verification standards. We don't accept liability for
          therapists found through external directories.
        </footer>
      </main>

      <RequestDialog therapist={active} open={requestOpen} onOpenChange={setRequestOpen} />
    </div>
  );
}
