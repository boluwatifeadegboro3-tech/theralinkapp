import { Link, useNavigate } from 'react-router-dom';
import { runBackOverride } from '@/lib/backOverride';
import { Shield, RefreshCw, ArrowLeft } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';

interface AdminHeaderProps {
  loading: boolean;
  onRefresh: () => void;
}

export function AdminHeader({ loading, onRefresh }: AdminHeaderProps) {
  const { t } = useTranslation('admin');
  const navigate = useNavigate();

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        <Link to="/dashboard" className="flex items-center gap-2">
          <TheralinkLogo size="lg" />
          <span className="text-base font-bold text-foreground hidden sm:inline">{t('adminHeader.brand')}</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2">
          <Badge className="gradient-calm text-primary-foreground text-xs">
            <Shield className="h-3 w-3 mr-1" />
            {t('adminHeader.roleLabel')}
          </Badge>
          <Button
            variant="ghost"
            size="icon"
            onClick={onRefresh}
            disabled={loading}
            className="h-8 w-8"
            aria-label={t('adminHeader.refreshAriaLabel')}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 px-2 sm:px-3"
            aria-label={t('adminHeader.back', 'Back')}
            onClick={() => { if (!runBackOverride()) navigate('/dashboard'); }}
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline ml-2">{t('adminHeader.back', 'Back')}</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
