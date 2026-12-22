import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Globe, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { languages, getLanguageByCode } from '@/lib/languages';
import { useLanguageSync } from '@/hooks/useLanguageSync';
import { cn } from '@/lib/utils';

interface LanguageSelectorProps {
  variant?: 'compact' | 'full';
  className?: string;
}

export function LanguageSelector({ variant = 'compact', className }: LanguageSelectorProps) {
  const { t, i18n } = useTranslation('common');
  const { saveLanguage } = useLanguageSync();
  const [open, setOpen] = useState(false);
  
  const currentLanguage = getLanguageByCode(i18n.language) || languages[0];

  const handleLanguageChange = (code: string) => {
    saveLanguage(code);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          size={variant === 'compact' ? 'icon' : 'default'}
          className={cn(
            variant === 'full' && 'w-full justify-start gap-2',
            className
          )}
          aria-label={t('languagePicker.label', { defaultValue: 'Language: {{language}}', language: currentLanguage.nativeName })}
        >
          <Globe className="h-4 w-4" aria-hidden="true" />
          {variant === 'full' && (
            <span className="flex items-center gap-2">
              <span>{currentLanguage.flag}</span>
              <span>{currentLanguage.nativeName}</span>
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent 
        align="end" 
        className="max-h-[300px] overflow-y-auto w-[200px] z-50 bg-popover border border-border shadow-lg"
      >
        {languages.map((lang) => (
          <DropdownMenuItem
            key={lang.code}
            onClick={() => handleLanguageChange(lang.code)}
            className={cn(
              'flex items-center justify-between cursor-pointer',
              i18n.language === lang.code && 'bg-primary/10'
            )}
          >
            <span className="flex items-center gap-2">
              <span>{lang.flag}</span>
              <span>{lang.nativeName}</span>
            </span>
            {i18n.language === lang.code && (
              <Check className="h-4 w-4 text-primary" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
