import { useTranslation } from 'react-i18next';
import { LifeBuoy, Mail, BookOpen, MessageSquare, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

export function TherapistHelpSupportCard() {
  const { t } = useTranslation('therapist');
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  return (
    <Card>
    <CardContent className="p-5 space-y-4">
      <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
        <LifeBuoy className="h-4 w-4 text-primary" /> {t('therapistHelpSupportCard.title')}
      </h3>
      <div className="space-y-2">
        <a
          href="mailto:info@theralinkapp.me"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <Mail className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{t('therapistHelpSupportCard.emailSupport')}</p>
            <p className="text-xs text-muted-foreground">{t('therapistHelpSupportCard.emailSupportDesc')}</p>
          </div>
        </a>
        <a
          href="/contact"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <MessageSquare className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{t('therapistHelpSupportCard.contactForm')}</p>
            <p className="text-xs text-muted-foreground">{t('therapistHelpSupportCard.contactFormDesc')}</p>
          </div>
        </a>
        <a
          href="/therapist-agreement"
          className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
        >
          <BookOpen className="h-4 w-4 text-primary" />
          <div className="flex-1">
            <p className="text-sm font-medium text-foreground">{t('therapistHelpSupportCard.therapistAgreement')}</p>
            <p className="text-xs text-muted-foreground">{t('therapistHelpSupportCard.therapistAgreementDesc')}</p>
          </div>
        </a>
      </div>
      <div className="pt-2 border-t border-border">
        <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-muted-foreground">
          <LogOut className="h-4 w-4 mr-2" /> {t('therapistHelpSupportCard.signOut')}
        </Button>
      </div>
    </CardContent>
    </Card>
  );
}
