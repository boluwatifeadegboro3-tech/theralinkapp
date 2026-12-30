import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useSay, withParts } from '@/i18n/plain';
import forestPhoto from '@/assets/landing-forest.webp';

/** The first screen after approval, opened once by `useWelcomeOnce`: the good news and the one thing to do next. */
export default function TherapistWelcome() {
  const { t } = useTranslation(['therapist', 'common']);
  const say = useSay();
  usePageMeta({ title: t('welcome.meta.title'), description: t('welcome.meta.description') });
  const navigate = useNavigate();
  const { profile } = useAuth();
  const who = profile as { public_display_name?: string | null; nickname?: string | null } | null;
  const name = (who?.public_display_name || who?.nickname || '').trim();

  return (
    <main className="on-photo relative isolate flex min-h-dvh flex-col overflow-hidden text-white">
      <img src={forestPhoto} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
      <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(18,38,31,.45),rgba(18,38,31,.3)_35%,rgba(18,38,31,.94))]" />
      <p className="px-6 pt-10 font-display text-[26px] md:px-12">Theralink</p>
      {/* One level down: the app widens any width-capped block placed directly in a page. */}
      <div className="mt-auto px-6 pb-10 pt-24 md:px-12 md:pb-16">
        <div className="max-w-md">
        <h1 className="break-words font-display text-[38px] font-normal leading-[1.12] text-white md:text-[48px]">
          {name
            ? withParts(say("You're approved, <name>{{name}}</name>.", { name }), { name: (words) => <em>{words}</em> })
            : say("You're approved.")}
        </h1>
        <p className="mt-4 text-[18px] leading-relaxed text-white">{say('Clients can find you now. Start by setting the hours you work.')}</p>
        <Button
          className="mt-7 h-14 w-full rounded-full bg-white text-[17px] text-[#1f4636] hover:bg-white/90"
          onClick={() => navigate('/therapist?view=profile&section=availability', { state: { consoleView: 'profile' } })}
        >
          {say('Set my hours')}
        </Button>
        <Button variant="ghost" className="mt-2 h-12 w-full rounded-full text-[16px] text-white hover:bg-white/10 hover:text-white" onClick={() => navigate('/therapist')}>
          {t('common:errorUi.fallback.goToHome', 'Go to Home')}
        </Button>
        </div>
      </div>
    </main>
  );
}
