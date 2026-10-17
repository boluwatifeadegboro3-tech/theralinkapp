import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SmartBackButton } from '@/components/navigation/SmartBackButton';
import { usePageMeta } from '@/hooks/usePageMeta';

/**
 * /sit — Sit-with-this mode.
 *
 * No prompts. No questions. No timer that nags. Just a held space.
 * For the moments when something is moving and you can't name it yet.
 */
export default function Sit() {
  const { t } = useTranslation('tools');
  usePageMeta({
    title: t('sit.meta.title'),
    description: t('sit.meta.description'),
  });
  const navigate = useNavigate();

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: 'linear-gradient(180deg, #f5ede8 0%, #efe7df 100%)' }}
    >
      <header className="px-5 pt-4 pb-2">
        <SmartBackButton label={t('sit.back')} />
      </header>

      <main className="flex-1 flex items-center justify-center px-8">
        <div className="max-w-md text-center space-y-6">
          <div
            aria-hidden
            className="mx-auto h-16 w-16 rounded-full"
            style={{
              background: 'radial-gradient(circle, hsl(var(--sage) / 0.25) 0%, hsl(var(--sage) / 0) 70%)',
              animation: 'sit-breath 8s ease-in-out infinite',
            }}
          />
          <p className="font-display text-2xl md:text-3xl leading-snug" style={{ color: '#3a3a3a' }}>
            {t('sit.mainLine1')}
            <br />
            {t('sit.mainLine2')}
          </p>
          <p className="text-sm text-muted-foreground">
            {t('sit.subtitle')}
          </p>
        </div>
      </main>

      <footer className="px-5 pb-8 pt-4 text-center">
        <button
          type="button"
          onClick={() => navigate('/dashboard')}
          className="text-xs text-muted-foreground hover:text-foreground underline-offset-4 hover:underline"
        >
          {t('sit.returnToDashboard')}
        </button>
      </footer>

      <style>{`
        @keyframes sit-breath {
          0%, 100% { transform: scale(1); opacity: 0.6; }
          50% { transform: scale(1.4); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
