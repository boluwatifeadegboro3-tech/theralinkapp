import * as React from 'react';
import { HelpCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Button } from '@/components/ui/button';

interface FeatureInfoProps {
  info: string;
  className?: string;
}

export const FeatureInfo = React.forwardRef<HTMLButtonElement, FeatureInfoProps>(
  function FeatureInfo({ info, className = '' }, ref) {
  const { t } = useTranslation('common');
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className={`h-6 w-6 text-muted-foreground hover:text-foreground ${className}`}
          aria-label={t('aria.featureInfo')}
        >
          <HelpCircle className="h-3.5 w-3.5" />
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        side="top" 
        className="max-w-[250px] text-xs leading-relaxed p-3"
      >
        {info}
      </PopoverContent>
    </Popover>
  );
  }
);
