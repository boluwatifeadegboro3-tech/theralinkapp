import { useTranslation } from 'react-i18next';
import { EARLY_ACCESS_DISPLAY_COUNT, therapistQuotes } from '@/config/landing';
import { Users } from 'lucide-react';

export function SocialProofStrip() {
  const { t } = useTranslation('landing');

  return (
    <section className="px-4 pt-2 pb-12 md:pb-16" aria-labelledby="social-proof-heading">
      <div className="max-w-5xl mx-auto">
        {/* Counter line */}
        <div className="flex items-center justify-center gap-2 mb-8 text-sm md:text-base text-muted-foreground">
          <Users className="h-4 w-4 text-primary" aria-hidden="true" />
          <span id="social-proof-heading">
            {t('socialProof.counter', { count: EARLY_ACCESS_DISPLAY_COUNT })}
          </span>
        </div>

        {/* Quotes — horizontal scroll on md+, stacked on mobile */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {therapistQuotes.map((q, i) => {
            const initials = q.author
              .split(' ')
              .map((w) => w[0])
              .join('')
              .slice(0, 2)
              .toUpperCase();
            return (
              <figure
                key={i}
                className="rounded-2xl border border-border/50 bg-card p-5 md:p-6 flex flex-col gap-3 shadow-sm"
              >
                <blockquote className="text-sm md:text-[15px] text-foreground/90 leading-relaxed">
                  “{q.quote}”
                </blockquote>
                <figcaption className="flex items-center gap-3 mt-auto pt-2 border-t border-border/40">
                  <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                    <span className="text-xs font-semibold text-primary">{initials}</span>
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {q.author}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {q.credential}
                    </p>
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}
