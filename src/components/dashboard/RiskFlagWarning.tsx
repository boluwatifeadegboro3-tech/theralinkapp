import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AlertTriangle } from 'lucide-react';

interface RiskFlagWarningProps {
  hasRiskFlag: boolean;
}

export function RiskFlagWarning({ hasRiskFlag }: RiskFlagWarningProps) {
  const { t } = useTranslation('dashboard');
  const { t: tCommon } = useTranslation('common');

  if (!hasRiskFlag) return null;

  return (
    <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
      <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
      <div>
        <p className="font-medium text-destructive">{t('riskWarning.title')}</p>
        <p className="text-sm text-destructive/80">
          {t('riskWarning.message')}{' '}
          <Link to="/get-help" className="underline">{tCommon('nav.getHelp')}</Link>
        </p>
      </div>
    </div>
  );
}
