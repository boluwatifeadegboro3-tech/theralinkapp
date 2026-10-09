import { Link } from "react-router-dom";
import { Mail, ArrowLeft, LifeBuoy } from "lucide-react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { TheralinkLogo } from "@/components/TheralinkLogo";
import { usePageMeta } from "@/hooks/usePageMeta";
import { useAuth } from "@/lib/auth";

export default function Contact() {
  const { t } = useTranslation('common');
  const { user } = useAuth();
  usePageMeta({
    title: t('contactPage.meta.title'),
    description: t('contactPage.meta.description'),
  });
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4">
      <div className="w-full max-w-md text-center space-y-6">
        <TheralinkLogo size="lg" className="mx-auto" />

        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-foreground">{t('contactPage.title')}</h1>
          <p className="text-muted-foreground">
            {t('contactPage.subtitle')}
          </p>
        </div>

        {user && (
          <Button asChild size="lg" className="w-full gap-2">
            <Link to="/support/tickets">
              <LifeBuoy className="h-5 w-5" />
              {t('contactPage.openTicket')}
            </Link>
          </Button>
        )}

        <Button asChild size="lg" variant={user ? 'outline' : 'default'} className="w-full gap-2">
          <a href="mailto:info@theralinkapp.me">
            <Mail className="h-5 w-5" />
            {t('contactPage.sendEmail')}
          </a>
        </Button>

        <p className="text-sm text-muted-foreground">
          info@theralinkapp.me
        </p>

        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('contactPage.backToHome')}
        </Link>
      </div>
    </div>
  );
}
