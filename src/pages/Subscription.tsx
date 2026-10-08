import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { SubscriptionCard, ReferralCard } from '@/components/subscription';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Destination for "Upgrade to Premium" CTAs (e.g. FeatureLimitOverlay). */
export default function Subscription() {
  const { t } = useTranslation('subscription');
  const navigate = useNavigate();

  usePageMeta({
    title: t('page.meta.title'),
    description: t('page.meta.description'),
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> {t('page.backToDashboard')}
        </button>

        <h1 className="text-xl font-semibold text-foreground mb-5">{t('page.heading')}</h1>

        <SubscriptionCard />
        <div className="mt-5">
          <ReferralCard />
        </div>
      </div>
    </div>
  );
}
