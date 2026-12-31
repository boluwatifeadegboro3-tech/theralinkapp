import { useTranslation } from 'react-i18next';
import { UnsubscribeScreen } from '@/components/email/UnsubscribeScreen';

export default function Unsubscribe() {
  const { t } = useTranslation('common');
  return <UnsubscribeScreen endpoint="unsubscribe-reengagement" done={t('unsubscribe.successBody')} />;
}
