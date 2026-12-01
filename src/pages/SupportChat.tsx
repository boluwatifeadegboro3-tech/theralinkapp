import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Shield, PenSquare, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SupportChatContainer } from '@/components/support';
import type { SupportChatHandle } from '@/components/support/SupportChatContainer';
import { RouteTransitionFallback } from '@/components/RouteTransitionFallback';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { momentReturnRoute } from '@/lib/momentContinuity';
import { ArrowLeft } from 'lucide-react';

export default function SupportChat() {
  const { t } = useTranslation(['common', 'support']);
  usePageMeta(PAGE_META.supportChat);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = momentReturnRoute(searchParams.get('returnTo'));
  const chatRef = useRef<SupportChatHandle>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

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

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => chatRef.current?.newChat()}
              className="h-10 w-10 sm:w-auto px-0 sm:px-3 gap-1.5 rounded-full text-muted-foreground"
            >
              <PenSquare className="w-4 h-4" />
              <span className="sr-only sm:not-sr-only text-xs font-medium">{t('support:chatContainer.newChatLabel', 'New chat')}</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setHistoryOpen(true)}
              className="h-10 w-10 sm:w-auto px-0 sm:px-3 gap-1.5 rounded-full text-muted-foreground"
            >
              <History className="w-4 h-4" />
              <span className="sr-only sm:not-sr-only text-xs font-medium">{t('support:chatContainer.historyLabel', 'History')}</span>
            </Button>
            <Button variant="ghost" size="sm" asChild className="h-8 text-muted-foreground">
              <Link to="/get-help">
                <Shield className="w-4 h-4 mr-1" />
                {t('nav.crisis')}
              </Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Main chat area - fills remaining height */}
      <main className="flex-1 min-h-0 overflow-hidden">
        <h1 className="sr-only">{t('support:chatContainer.pageTitle', 'Talk with Thera')}</h1>
        <SupportChatContainer ref={chatRef} historyOpen={historyOpen} onHistoryOpenChange={setHistoryOpen} />
      </main>
      <p className="shrink-0 px-4 pb-2 pt-1 text-center text-[11px] text-muted-foreground safe-pb">
        {t('support:chatContainer.notCrisisNote', "Thera isn't a crisis service, and no one monitors it.")}{' '}
        <Link to="/get-help" className="text-primary underline underline-offset-2">
          {t('support:chatContainer.getHelpLink', 'Get help now')}
        </Link>
      </p>
    </div>
  );
}
