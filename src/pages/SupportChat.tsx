import { useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SupportChatContainer } from '@/components/support';
import { RouteTransitionFallback } from '@/components/RouteTransitionFallback';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { momentReturnRoute } from '@/lib/momentContinuity';
import { ArrowLeft } from 'lucide-react';

export default function SupportChat() {
  const { t } = useTranslation('common');
  usePageMeta(PAGE_META.supportChat);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = momentReturnRoute(searchParams.get('returnTo'));

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div role="status">
        <RouteTransitionFallback />
        <span className="sr-only">{t('actions.loading')}</span>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="h-[100dvh] min-h-screen flex flex-col overflow-hidden bg-background">
      {/* Minimal top navigation */}
      <header className="border-b border-border/50 bg-background shrink-0 safe-pt">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
          {returnTo ? (
            <Button variant="ghost" size="sm" className="h-8" onClick={() => navigate(returnTo, { replace: true })}>
              <ArrowLeft className="mr-2 h-4 w-4" />{t('nav.back')}
            </Button>
          ) : <SmartBackButton label={t('nav.back')} className="h-8" />}

          
          <Button variant="ghost" size="sm" asChild className="h-8 text-muted-foreground">
            <Link to="/get-help">
              <Shield className="w-4 h-4 mr-1" />
              {t('nav.crisis')}
            </Link>
          </Button>
        </div>
      </header>

      {/* Main chat area - fills remaining height */}
      <main className="flex-1 min-h-0 overflow-hidden">
        <SupportChatContainer />
      </main>
    </div>
  );
}
