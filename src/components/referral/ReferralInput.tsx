import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Gift, Check, X, ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslation } from 'react-i18next';

interface ReferralInputProps {
  value: string;
  onChange: (value: string) => void;
  onValidate?: (code: string) => Promise<boolean>;
  className?: string;
}

export function ReferralInput({ value, onChange, onValidate, className }: ReferralInputProps) {
  const { t } = useTranslation('dashboard');
  const [expanded, setExpanded] = useState(!!value);
  const [validating, setValidating] = useState(false);
  const [isValid, setIsValid] = useState<boolean | null>(null);

  const handleValidate = async () => {
    if (!value || value.length < 6) return;
    
    setValidating(true);
    try {
      const valid = onValidate ? await onValidate(value) : value.length === 8;
      setIsValid(valid);
    } catch {
      setIsValid(false);
    } finally {
      setValidating(false);
    }
  };

  const handleChange = (newValue: string) => {
    // Uppercase and remove invalid characters
    const cleaned = newValue.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    onChange(cleaned);
    setIsValid(null);
  };

  return (
    <div className={cn('space-y-2', className)}>
      <button
        type="button"
        onClick={() => setExpanded(!expanded)}
        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
      >
        <Gift className="h-4 w-4" />
        <span>Have a referral code?</span>
        {expanded ? (
          <ChevronUp className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>

      {expanded && (
        <div className="flex gap-2 items-start">
          <div className="flex-1 relative">
            <Input
              type="text"
              placeholder="Enter code (e.g., HEAL7X2K)"
              value={value}
              onChange={(e) => handleChange(e.target.value)}
              className={cn(
                'font-mono uppercase tracking-wider',
                isValid === true && 'border-success focus-visible:ring-success',
                isValid === false && 'border-destructive focus-visible:ring-destructive'
              )}
              maxLength={8}
            />
            {isValid !== null && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                {isValid ? (
                  <Check className="h-4 w-4 text-success" />
                ) : (
                  <X className="h-4 w-4 text-destructive" />
                )}
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleValidate}
            disabled={!value || value.length < 6 || validating}
            className="shrink-0"
          >
            {validating ? '...' : 'Check'}
          </Button>
        </div>
      )}

      {isValid === true && (
        <Badge variant="secondary" className="gap-1">
          <Gift className="h-3 w-3" />
          You'll get 7 days of premium free!
        </Badge>
      )}

      {isValid === false && (
        <p className="text-xs text-destructive">
          Invalid referral code. Please check and try again.
        </p>
      )}
    </div>
  );
}
