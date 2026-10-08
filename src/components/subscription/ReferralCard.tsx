import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { Gift, Copy, Check, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

/** Matches referral_rewards.premium_days / referrals.reward_days_granted default. */
const REFERRAL_REWARD_DAYS = 7;

/**
 * referral_code, referrals, and referral_rewards have all existed since an
 * earlier migration (handle_new_user() assigns every new signup a code),
 * but nothing ever rendered a share screen for it — the i18n strings below
 * were already fully translated across all 19 locales and simply unused.
 */
export function ReferralCard() {
  const { t } = useTranslation('subscription');
  const { user, profile } = useAuth();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const { data: counts } = useQuery({
    queryKey: ['referrals-summary', user?.id],
    enabled: !!user?.id,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('referrals')
        .select('status')
        .eq('referrer_id', user!.id);
      if (error) throw error;
      const rows = data ?? [];
      return {
        pending: rows.filter((r) => r.status === 'pending').length,
        converted: rows.filter((r) => r.status === 'converted').length,
      };
    },
  });

  const code = profile?.referral_code ?? null;
  if (!code) return null;

  const shareUrl = `https://theralinkapp.me/?ref=${encodeURIComponent(code)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      toast({ description: t('referral.copied') });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({ description: t('referral.copied') });
    }
  };

  const handleShare = async () => {
    const shareData = { title: t('referral.title'), text: t('referral.description', { days: REFERRAL_REWARD_DAYS }), url: shareUrl };
    try {
      if (navigator.share) {
        await navigator.share(shareData);
        return;
      }
    } catch {
      // user cancelled the share sheet, or it's unsupported — fall through to copy
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast({ description: t('referral.copied') });
    } catch {
      // clipboard unavailable; nothing else to fall back to
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Gift className="h-4 w-4 text-primary" />
          {t('referral.title')}
        </CardTitle>
        <CardDescription>{t('referral.description', { days: REFERRAL_REWARD_DAYS })}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <p className="text-xs text-muted-foreground mb-1.5">{t('referral.yourCode')}</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-md border bg-muted px-3 py-2 text-sm font-mono tracking-wider">
              {code}
            </code>
            <Button type="button" variant="outline" size="sm" onClick={handleCopy}>
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              <span className="ml-1.5">{copied ? t('referral.copied') : t('referral.copy')}</span>
            </Button>
            <Button type="button" size="sm" onClick={handleShare}>
              <Share2 className="h-3.5 w-3.5" />
              <span className="ml-1.5">{t('referral.share')}</span>
            </Button>
          </div>
        </div>

        {counts && (counts.pending > 0 || counts.converted > 0) && (
          <div className="flex items-center gap-4 text-sm pt-2 border-t">
            <span className="text-muted-foreground">{t('referral.referrals')}</span>
            {counts.pending > 0 && (
              <span className="text-muted-foreground">{t('referral.pending')}: {counts.pending}</span>
            )}
            {counts.converted > 0 && (
              <span className="text-foreground font-medium">{t('referral.converted')}: {counts.converted}</span>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
