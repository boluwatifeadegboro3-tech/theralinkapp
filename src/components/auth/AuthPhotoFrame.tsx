import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import authForestLake from '@/assets/auth-forest-lake.webp';
import { LanguageSelector } from '@/components/LanguageSelector';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { TheralinkMark } from '@/components/TheralinkMark';
import { Button } from '@/components/ui/button';
import { useSay } from '@/i18n/plain';

/** The photo, Back and language button around every sign-in and password screen. */
export function AuthPhotoFrame({ onBack, children }: { onBack: () => void; children: ReactNode }) {
  const { t } = useTranslation('auth');
  const say = useSay();
  return (
    <div className="auth-page min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Always a way back to the landing page, even when this screen was
          opened in a fresh tab and the browser has no history to go back to. */}
      <div className="absolute top-4 left-4 z-50">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          className="rounded-full bg-background/80 text-foreground backdrop-blur-sm hover:bg-background"
          onClick={onBack}
        >
          <ArrowLeft className="h-4 w-4 mr-1" />
          {say('Back')}
        </Button>
      </div>

      {/* Language selector */}
      <div className="absolute top-4 right-4 z-50 rounded-full bg-background/80 backdrop-blur-sm">
        <LanguageSelector />
      </div>

      {/* Photo brand panel: full height on desktop, a banner on phones */}
      <div className="relative w-full h-[210px] shrink-0 lg:h-auto lg:min-h-screen lg:w-1/2 overflow-hidden">
        <img
          src={authForestLake}
          alt=""
          width={900}
          height={1575}
          loading="eager"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-forest/30 via-forest/35 to-forest/90" aria-hidden="true" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-8 pb-7 pt-12 text-center text-forest-foreground lg:items-start lg:justify-between lg:p-12 lg:text-left">
          <Link to="/" className="flex flex-col items-center gap-2 lg:mt-12 lg:flex-row lg:gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-foreground">
            <span className="hidden lg:block"><TheralinkLogo size="md" /></span>
            <span className="font-display text-[40px] leading-none tracking-tight lg:text-3xl">Theralink</span>
          </Link>
          <div className="hidden lg:block max-w-md space-y-5">
            <p className="text-base leading-relaxed text-forest-foreground/85">
              {t('authPage.brandSubtitle')}
            </p>
          </div>

          <p className="hidden lg:flex items-center gap-2 text-sm text-forest-foreground/80">
            <TheralinkMark className="h-4 w-4" />
            {t('authPage.trustedByThousands')}
          </p>
        </div>
      </div>

      <div className="relative z-10 -mt-8 flex flex-1 flex-col items-center rounded-t-[28px] bg-background px-6 pb-10 pt-8 lg:mt-0 lg:justify-center lg:rounded-none lg:p-12">
        {children}
      </div>
    </div>
  );
}
