import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { SubscriptionCard } from '@/components/subscription';
import { usePageMeta } from '@/hooks/usePageMeta';

/** Destination for "Upgrade to Premium" CTAs (e.g. FeatureLimitOverlay). */
export default function Subscription() {
  const navigate = useNavigate();

  usePageMeta({
    title: 'Subscription | Theralink',
    description: 'Manage your Theralink subscription.',
  });

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-6">
        <button
          onClick={() => navigate('/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-4"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </button>

        <h1 className="text-xl font-semibold text-foreground mb-5">Subscription</h1>

        <SubscriptionCard />
      </div>
    </div>
  );
}
