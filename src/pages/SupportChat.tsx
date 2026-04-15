import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SupportChatContainer } from '@/components/support';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

export default function SupportChat() {
  const { t } = useTranslation('common');
  usePageMeta(PAGE_META.supportChat);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && !user) {
      navigate('/auth');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">{t('actions.loading')}</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-[100dvh] flex flex-col overflow-hidden bg-background">
      {/* Minimal top navigation */}
      <header className="border-b border-border/50 bg-background shrink-0">
        <div className="max-w-6xl mx-auto px-4 py-2 flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild className="h-8">
            <Link to="/dashboard">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t('nav.back')}
            </Link>
          </Button>
          
          <Button variant="ghost" size="sm" asChild className="h-8 text-muted-foreground">
            <Link to="/get-help">
              <Shield className="w-4 h-4 mr-1" />
              {t('nav.crisis')}
            </Link>
          </Button>
        </div>
      </header>

      {/* Main chat area - fills remaining height */}
      <main className="flex-1 min-h-0">
        <SupportChatContainer />
      </main>
    </div>
  );
}
