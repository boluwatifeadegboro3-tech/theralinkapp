import { BrandLoader } from '@/components/BrandLoader';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Copy, Check, Share2, Link2, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';

import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const INVITE_BASE = 'https://theralinkapp.me/invite';

interface Props {
  variant?: 'card' | 'plain';
  className?: string;
}

export function TherapistInviteLinkCard({ variant = 'card', className = '' }: Props) {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [rotating, setRotating] = useState(false);
  const [copied, setCopied] = useState<'link' | 'code' | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.rpc('get_or_create_invite_token');
      if (cancelled) return;
      if (error) {
        toast({
          title: t('therapistInviteLinkCard.loadFailedTitle'),
          description: error.message,
          variant: 'destructive',
        });
      } else if (data) {
        setToken(String(data));
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [toast, t]);

  const link = token ? `${INVITE_BASE}/${token}` : '';
  const shortCode = token ? token.slice(-12).toUpperCase() : '';

  const copy = async (value: string, kind: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
      toast({ title: kind === 'link' ? t('therapistInviteLinkCard.linkCopied') : t('therapistInviteLinkCard.codeCopied') });
    } catch {
      toast({ title: t('therapistInviteLinkCard.copyFailed'), variant: 'destructive' });
    }
  };

  const share = async () => {
    if (!link) return;
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: t('therapistInviteLinkCard.shareTitle'),
          text: t('therapistInviteLinkCard.shareText'),
          url: link,
        });
      } catch {
        /* user cancelled */
      }
    } else {
      copy(link, 'link');
    }
  };

  const rotate = async () => {
    setRotating(true);
    const { data, error } = await supabase.rpc('rotate_invite_token');
    setRotating(false);
    if (error) {
      toast({ title: t('therapistInviteLinkCard.refreshFailedTitle'), description: error.message, variant: 'destructive' });
      return;
    }
    setToken(String(data));
    toast({ title: t('therapistInviteLinkCard.newLinkTitle'), description: t('therapistInviteLinkCard.newLinkDesc') });
  };

  const field = 'h-12 rounded-full border-border bg-card px-4';
  const copyBtn = 'h-12 shrink-0 rounded-full px-4';
  const body = (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        {t('therapistInviteLinkCard.bodyShort', 'Anyone who opens it connects with you.')}
      </p>
      <div className="flex gap-2">
        <label htmlFor="invite-link-value" className="sr-only">{t('therapistInviteLinkCard.shareableLink')}</label>
        <Input id="invite-link-value" readOnly value={loading ? t('therapistInviteLinkCard.loading') : link} className={`${field} text-sm`} onFocus={(e) => e.currentTarget.select()} />
        <Button type="button" variant="outline" className={copyBtn} onClick={() => link && copy(link, 'link')} disabled={!link} aria-label={t('therapistInviteLinkCard.copyLinkAria')}>
          {copied === 'link' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span>{t('therapistInviteLinkCard.copy', 'Copy')}</span>
        </Button>
      </div>
      <div>
        <label htmlFor="invite-short-code" className="mb-1.5 block text-[13.5px] font-semibold text-foreground">{t('therapistInviteLinkCard.orCode', 'Or give them a code')}</label>
        <div className="flex gap-2">
          <Input id="invite-short-code" readOnly value={loading ? t('therapistInviteLinkCard.shortCodeLoading') : shortCode} className={`${field} font-semibold tracking-[0.2em]`} onFocus={(e) => e.currentTarget.select()} />
          <Button type="button" variant="outline" className={copyBtn} onClick={() => shortCode && copy(shortCode, 'code')} disabled={!shortCode} aria-label={t('therapistInviteLinkCard.copyCodeAria')}>
            {copied === 'code' ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
            <span>{t('therapistInviteLinkCard.copy', 'Copy')}</span>
          </Button>
        </div>
      </div>
      <Button type="button" onClick={share} disabled={!link} className="h-12 w-full rounded-full">
        <Share2 className="h-4 w-4" aria-hidden="true" /> {t('therapistInviteLinkCard.shareLink', 'Share link')}
      </Button>
      <button type="button" onClick={rotate} disabled={rotating || loading} className="mx-auto flex min-h-11 items-center gap-2 text-[13.5px] text-muted-foreground underline underline-offset-4 hover:text-foreground disabled:opacity-50">
        {rotating && <BrandLoader className="h-4 w-4" />}
        {t('therapistInviteLinkCard.makeNewLink', 'Make a new link')}
      </button>
    </div>
  );

  if (variant === 'plain') {
    return <div className={className}>{body}</div>;
  }

  const OPEN_KEY = 'theralink_invite_link_card_open';
  const initialOpen = (() => { try { return localStorage.getItem(OPEN_KEY) === '1'; } catch { return false; } })();

  return (
    <Card className={className}>
      <Collapsible
        defaultOpen={initialOpen}
        onOpenChange={(v) => { try { localStorage.setItem(OPEN_KEY, v ? '1' : '0'); } catch {} }}
      >
        <CollapsibleTrigger asChild>
          <button type="button" className="w-full text-left" aria-label={t('therapistInviteLinkCard.toggleAria')}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Link2 className="h-4 w-4 text-primary" />
                <span className="flex-1">{t('therapistInviteLinkCard.cardTitle')}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground transition-transform data-[state=open]:rotate-180" />
              </CardTitle>
            </CardHeader>
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <CardContent>{body}</CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );

}
