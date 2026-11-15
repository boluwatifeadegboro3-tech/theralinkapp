import { ArrowLeft } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useSmartBack } from '@/hooks/useSmartBack';

/** Back button shared by the standalone legal/policy pages: returns to the
 *  previous screen, or Home when opened directly. */
export function BackToHomeLink() {
  const { t } = useTranslation('common');
  const { goBack } = useSmartBack('/');
  return (
    <Button type="button" variant="ghost" size="sm" onClick={() => goBack('/')}>
      <ArrowLeft className="h-4 w-4 mr-1" aria-hidden="true" />{t('actions.back')}
    </Button>
  );
}
