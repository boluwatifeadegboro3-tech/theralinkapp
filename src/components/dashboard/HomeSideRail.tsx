import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, LifeBuoy, MessageCircleHeart } from 'lucide-react';

/** Right-hand column on wide screens: quick way into Thera plus crisis help. */
export function HomeSideRail({ nickname }: { nickname?: string | null }) {
  const { t } = useTranslation('dashboard');
  const prompts = [
    t('homeRail.prompt1', { defaultValue: 'I have a lot on my mind' }),
    t('homeRail.prompt2', { defaultValue: "I'm feeling anxious" }),
    t('homeRail.prompt3', { defaultValue: 'I could use some perspective' }),
  ];
  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-border/70 bg-card p-5 shadow-sm">
        <div className="flex items-center gap-2">
          <MessageCircleHeart className="h-5 w-5 text-forest" aria-hidden="true" />
          <h2 className="font-display text-lg text-foreground">Thera</h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('homeRail.theraSub', { defaultValue: 'A supportive space, anytime.' })}
        </p>
        <p className="mt-4 rounded-2xl bg-muted px-4 py-3 text-sm text-foreground">
          {nickname
            ? t('homeRail.hiName', { name: nickname, defaultValue: 'Hi {{name}}, how are you feeling today?' })
            : t('homeRail.hi', { defaultValue: 'Hi, how are you feeling today?' })}
        </p>
        <div className="mt-3 flex flex-col items-start gap-2">
          {prompts.map((p) => (
            <Link
              key={p}
              to={`/thera?prompt=${encodeURIComponent(p)}`}
              className="rounded-full border border-border px-3.5 py-1.5 text-[13px] text-foreground transition-colors hover:bg-muted"
            >
              {p}
            </Link>
          ))}
        </div>
        <Link
          to="/thera"
          className="mt-4 flex items-center justify-between rounded-full border border-border px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted"
        >
          {t('homeRail.message', { defaultValue: 'Message Thera…' })}
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-forest text-forest-foreground">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </section>

      <section className="rounded-2xl border border-destructive/20 bg-destructive/5 p-5">
        <div className="flex items-center gap-2">
          <LifeBuoy className="h-5 w-5 text-destructive" aria-hidden="true" />
          <h2 className="font-display text-lg text-foreground">
            {t('homeRail.helpTitle', { defaultValue: 'Get help now' })}
          </h2>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">
          {t('homeRail.helpSub', { defaultValue: "If you're in crisis or need immediate support, you're not alone." })}
        </p>
        <Link
          to="/get-help"
          className="mt-4 flex items-center justify-center rounded-xl bg-forest px-4 py-2.5 text-sm font-medium text-forest-foreground"
        >
          {t('homeRail.viewResources', { defaultValue: 'View resources' })}
        </Link>
      </section>
    </div>
  );
}
