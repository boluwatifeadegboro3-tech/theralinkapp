import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import { Check, Globe, Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogOverlay, DialogPortal, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { appLanguageOf, getLanguageByCode, languages, type Language } from '@/lib/languages';
import { inAlphabeticalOrder, searchLanguages } from '@/lib/languageSearch';
import { useLanguageSync } from '@/hooks/useLanguageSync';
import { cn } from '@/lib/utils';

/**
 * The globe. Opens every language in a panel that fills most of a phone (a box
 * in the middle on computers), with the one in use first.
 */
export function LanguageSelector({ className }: { className?: string }) {
  const { t, i18n } = useTranslation('common');
  const { saveLanguage } = useLanguageSync();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const panelRef = useRef<HTMLDivElement>(null);

  // Devices say 'en-GB' or 'fr-CA'; the list has 'en' and 'fr'.
  const current = getLanguageByCode(appLanguageOf(i18n.language)) ?? languages[0];
  const found = inAlphabeticalOrder(searchLanguages(query));
  const shown = query.trim() ? found : [current, ...found.filter((l) => l !== current)];

  const changeOpen = (next: boolean) => { setOpen(next); if (next) setQuery(''); };
  const choose = (lang: Language) => {
    void saveLanguage(lang.code);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className={className} aria-label={t('languagePicker.label', { language: current.nativeName })}>
          <Globe className="h-4 w-4" aria-hidden="true" />
        </Button>
      </DialogTrigger>
      <DialogPortal>
        <DialogOverlay />
        <DialogPrimitive.Content
          ref={panelRef}
          aria-describedby={undefined}
          // Focusing the search box would open the phone keyboard over the list.
          onOpenAutoFocus={(e) => { e.preventDefault(); panelRef.current?.focus(); }}
          className="fixed inset-x-0 bottom-0 z-50 flex h-[88dvh] flex-col rounded-t-[28px] bg-background pt-5 text-foreground shadow-soft duration-200 focus:outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 motion-reduce:animate-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:h-[min(640px,88dvh)] sm:w-full sm:max-w-md sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[28px]"
        >
          <div className="flex items-center justify-between gap-3 pe-3 ps-5">
            <DialogTitle className="font-normal text-[27px]">{t('languagePicker.title')}</DialogTitle>
            <DialogPrimitive.Close asChild>
              <Button variant="ghost" size="icon" className="h-11 w-11 shrink-0 rounded-full" aria-label={t('actions.close')}>
                <X className="h-5 w-5" aria-hidden="true" />
              </Button>
            </DialogPrimitive.Close>
          </div>
          <div className="relative mx-4 mt-3.5">
            <Search className="pointer-events-none absolute start-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('languagePicker.search')}
              aria-label={t('languagePicker.search')}
              autoComplete="off"
              className="h-[52px] rounded-full bg-card ps-11 text-[16px]"
            />
          </div>
          <ul className="mt-3 min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {shown.map((lang, i) => {
              const active = lang === current;
              return (
                <li key={lang.code} className={cn(active && i === 0 && !query.trim() && 'mb-2 border-b border-border pb-2')}>
                  <button
                    type="button"
                    onClick={() => choose(lang)}
                    aria-current={active ? 'true' : undefined}
                    className={cn(
                      'flex min-h-[54px] w-full items-center gap-3.5 rounded-2xl px-4 text-start text-[17px] transition-colors hover:bg-forest/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring',
                      active && 'bg-forest/[0.08] font-semibold hover:bg-forest/[0.08]',
                    )}
                  >
                    <span className="text-[22px] leading-none" aria-hidden="true">{lang.flag}</span>
                    <span lang={lang.code} className="min-w-0 flex-1"><bdi>{lang.nativeName}</bdi></span>
                    {active && <Check className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />}
                  </button>
                </li>
              );
            })}
          </ul>
          {shown.length === 0 && <p role="status" className="absolute inset-x-6 top-40 text-center text-[15px] text-muted-foreground">{t('languagePicker.empty')}</p>}
        </DialogPrimitive.Content>
      </DialogPortal>
    </Dialog>
  );
}
