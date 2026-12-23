import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SubscriptionCard } from '@/components/subscription';
import { PhotoHeader } from '@/components/layout/PhotoHeader';
import { Button } from '@/components/ui/button';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/lib/auth';
import { useSubscription } from '@/hooks/useSubscription';
import HERO from '@/assets/moments/life-figured-out.webp';
import SHARE from '@/assets/moments/disappointing-people.webp';

/** Theralink is free for clients: say so plainly, list what's included, and offer a share link. Legacy paid plans still see their manage card. */
export default function Subscription() {
  const { t } = useTranslation('subscription');
  const { profile } = useAuth();
  const { toast } = useToast();
  const { isPremium, tier, subscriptionEnd } = useSubscription();
  const hasLegacyPlan = isPremium && tier !== 'free' && !!subscriptionEnd;

  usePageMeta({ title: t('page.meta.title'), description: t('page.meta.description') });

  const code = profile?.referral_code ?? null;
  const shareUrl = code ? `https://theralinkapp.me/?ref=${encodeURIComponent(code)}` : 'https://theralinkapp.me/';
  const share = async () => {
    const data = { title: 'Theralink', text: t('free.shareText', 'Theralink helps me look after my mental health. It is free.'), url: shareUrl };
    try { if (navigator.share) { await navigator.share(data); return; } } catch { /* cancelled: fall back to copy */ }
    try { await navigator.clipboard.writeText(shareUrl); toast({ description: t('free.copied', 'Link copied') }); } catch { /* no clipboard */ }
  };

  const included = [
    t('free.theraDaily', 'Thera, up to 100 replies a day'),
    t('free.moments', 'All Moments and the Toolkit'),
    t('free.checkins', 'Daily check-ins and Progress'),
    t('free.library', 'The Library and courses'),
    t('free.therapist', 'Connecting with your own therapist'),
  ];

  return (
    <div className="min-h-screen bg-background pb-24">
      <main className="mx-auto max-w-2xl px-4 pt-4">
        <PhotoHeader
          image={HERO}
          title={hasLegacyPlan ? t('free.yourPlan', 'Your plan') : t('free.title', 'Theralink is free')}
          subtitle={hasLegacyPlan ? undefined : t('free.subtitle', 'Everything below is yours, at no cost.')}
          back={{ fallback: '/profile', label: t('free.back', 'Back') }}
        />

        {hasLegacyPlan && (
          <section aria-labelledby="plan-heading" className="mt-5">
            <h2 id="plan-heading" className="sr-only">{t('free.planDetails', 'Plan details')}</h2>
            <SubscriptionCard />
          </section>
        )}

        <section aria-labelledby="included-heading" className="mt-5 rounded-3xl border border-card-border bg-card p-5">
          <h2 id="included-heading" className="mb-2 font-display text-xl text-foreground">{t('free.included', "What's included")}</h2>
          <ul>
            {included.map((item) => (
              <li key={item} className="flex items-center gap-3 py-2 text-[15px] text-foreground">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest/10 text-forest"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="share-heading" className="on-photo relative mt-4 overflow-hidden rounded-3xl">
          <img src={SHARE} alt="" width={800} height={400} className="absolute inset-0 h-full w-full object-cover" />
          <span className="absolute inset-0 bg-gradient-to-t from-foreground/85 via-foreground/40 to-foreground/10" aria-hidden="true" />
          <div className="relative px-5 pb-5 pt-16 text-background">
            <h2 id="share-heading" className="font-display text-xl">{t('free.shareTitle', 'Share Theralink')}</h2>
            <p className="mt-1 text-[14px] text-background/90">{t('free.shareBody', 'Know someone it could help? Send them your link.')}</p>
            <Button onClick={() => void share()} variant="secondary" className="mt-3 rounded-full bg-card px-5 text-foreground hover:bg-card/90">
              {t('free.shareButton', 'Share my link')}
            </Button>
          </div>
        </section>

        {!hasLegacyPlan && (
          <p className="mt-5 text-center text-[13px] text-muted-foreground">
            {t('free.plusNote', 'Want to talk to Thera more? Thera Plus is optional: up to 1,000 replies a day for £4.99 a month.')}{' '}
            <Link to="/settings#theraPlus" className="font-semibold text-forest underline underline-offset-2">{t('free.plusLink', 'See Thera Plus')}</Link>
          </p>
        )}
        <p className="mt-5 text-center text-[13px] text-muted-foreground">{t('free.sessions', "Paying for sessions with a therapist happens on their booking page.")}</p>
      </main>
    </div>
  );
}
