import { useTranslation } from 'react-i18next';
import orgPhoto from '@/assets/auth-misty-river.webp';
import { PhotoHeader } from '@/components/layout/PhotoHeader';

export function OrgHeader({ title, subtitle, logo }: { title: string; subtitle?: string; logo?: string | null }) {
  const { t } = useTranslation('enterprise');
  return (
    <PhotoHeader
      image={orgPhoto}
      back={{ label: t('header.backToDashboard'), fallback: '/dashboard' }}
      title={title}
      subtitle={subtitle}
      corner={logo ? <img src={logo} alt="" width={40} height={40} decoding="async" referrerPolicy="no-referrer" className="h-10 w-10 rounded-xl bg-card object-cover" /> : undefined}
    />
  );
}
