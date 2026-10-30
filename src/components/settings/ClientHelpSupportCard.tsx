import { useTranslation } from 'react-i18next';
import { Mail, MessageSquare } from 'lucide-react';

export function ClientHelpSupportCard() {
  const { t } = useTranslation('settings');

  return (
    <div className="space-y-2">
      <a
        href="mailto:info@theralinkapp.me"
        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
      >
        <Mail className="h-4 w-4 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{t('clientHelpSupportCard.emailSupport')}</p>
          <p className="text-xs text-muted-foreground">{t('clientHelpSupportCard.emailSupportDesc')}</p>
        </div>
      </a>
      <a
        href="/contact"
        className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
      >
        <MessageSquare className="h-4 w-4 text-primary" />
        <div className="flex-1">
          <p className="text-sm font-medium text-foreground">{t('clientHelpSupportCard.contactForm')}</p>
          <p className="text-xs text-muted-foreground">{t('clientHelpSupportCard.contactFormDesc')}</p>
        </div>
      </a>
    </div>
  );
}
