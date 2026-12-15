import { CheckCircle2, ChevronDown, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { COMMUNITY_RULES } from './types';

/** One quiet row that opens the full list of rules every member agrees to. */
export function CommunityRulesCard() {
  const { t } = useTranslation('circles');
  return (
    <details className="group rounded-[20px] border border-border/70 bg-card">
      <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
        <span aria-hidden="true" className="flex h-10 w-10 flex-none items-center justify-center rounded-xl bg-forest/10 text-forest">
          <ShieldCheck className="h-5 w-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-semibold text-foreground">{t('communityRulesCard.title', 'Community Rules')}</span>
          <span className="block text-[13px] text-muted-foreground">{t('communityRulesCard.summary', '{{n}} rules every member agrees to', { n: COMMUNITY_RULES.length })}</span>
        </span>
        <ChevronDown className="h-5 w-5 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <ul className="grid gap-2 px-4 pb-4 text-[14px] text-muted-foreground">
        {COMMUNITY_RULES.map((rule, i) => (
          <li key={i} className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
            {t(`communityRulesCard.rules.${i}`, rule)}
          </li>
        ))}
      </ul>
    </details>
  );
}
