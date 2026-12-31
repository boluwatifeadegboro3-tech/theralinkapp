import { useTranslation } from 'react-i18next';
import { UnsubscribeScreen } from '@/components/email/UnsubscribeScreen';

export default function EmailUnsubscribe() {
  const { t } = useTranslation('common');
  return <UnsubscribeScreen endpoint="handle-email-unsubscribe" done={t('unsubscribePage.successMessage')} />;
}
