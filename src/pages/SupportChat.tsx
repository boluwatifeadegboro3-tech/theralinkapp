import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PenSquare, History, SlidersHorizontal } from 'lucide-react';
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

/**
 * The part of the screen not covered by the on-screen keyboard. The chat is
 * sized to it, so the message box always sits directly above the keyboard
 * and the header stays in view, on iPhone and Android alike.
 */
function useVisibleViewport() {
  const read = () => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    return { height: vv ? vv.height : (typeof window !== 'undefined' ? window.innerHeight : 0), offsetTop: vv ? vv.offsetTop : 0 };
  };
  const [size, setSize] = useState(read);
  useEffect(() => {
    const vv = window.visualViewport;
    const update = () => {
      setSize(read());
      // iOS scrolls the whole page when the keyboard opens; keep it pinned.
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    update();
    vv?.addEventListener('resize', update);
    vv?.addEventListener('scroll', update);
    window.addEventListener('resize', update);
    return () => {
      vv?.removeEventListener('resize', update);
      vv?.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);
  return size;
}

export default function SupportChat() {
  const { t } = useTranslation(['common', 'support']);
  usePageMeta(PAGE_META.supportChat);
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = momentReturnRoute(searchParams.get('returnTo'));
  const chatRef = useRef<SupportChatHandle>(null);
  const [historyOpen, setHistoryOpen] = useState(false);
  const viewport = useVisibleViewport();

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
    <div
      data-keyboard-managed
      className="fixed inset-x-0 top-0 flex flex-col overflow-hidden bg-background"
      style={{ height: viewport.height, transform: viewport.offsetTop ? `translateY(${viewport.offsetTop}px)` : undefined }}
    >
      {/* Minimal top navigation */}
      <header className="border-b border-border/50 bg-background shrink-0 safe-pt">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
          {returnTo ? (
            <Button variant="ghost" size="sm" className="h-8" onClick={() => navigate(returnTo, { replace: true })}>
              <ArrowLeft className="mr-2 h-4 w-4" />{t('nav.back')}
            </Button>
          ) : <SmartBackButton label={t('nav.back')} className="h-8" />}

          {/* Three clear actions, each with a label: start over, past chats, how Thera talks to you. */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => chatRef.current?.newChat()}
              className="flex min-h-11 min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <PenSquare className="h-[18px] w-[18px]" aria-hidden="true" />
              {t('support:chatContainer.newChatShort', 'New chat')}
            </button>
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              className="flex min-h-11 min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <History className="h-[18px] w-[18px]" aria-hidden="true" />
              {t('support:chatContainer.historyLabel', 'History')}
            </button>
            <Link
              to="/settings#tone"
              aria-label={t('support:chatContainer.emptyState.adjustTone', 'Adjust tone and pronouns')}
              className="flex min-h-11 min-w-[60px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <SlidersHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
              {t('support:chatContainer.toneShort', 'Tone')}
            </Link>
          </div>
        </div>
      </header>

      {/* Main chat area - fills remaining height */}
      <main className="flex-1 min-h-0 overflow-hidden">
        <h1 className="sr-only">{t('support:chatContainer.pageTitle', 'Talk with Thera')}</h1>
        <SupportChatContainer ref={chatRef} historyOpen={historyOpen} onHistoryOpenChange={setHistoryOpen} />
      </main>
    </div>
  );
}
