import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarPlus, Check, Copy, RefreshCw } from 'lucide-react';
import { BrandLoader } from '@/components/BrandLoader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const FEED_BASE = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/therapist-calendar-feed`;

/**
 * One-way calendar link: the therapist adds it to Google, Apple or Outlook
 * and their Theralink sessions appear beside everything else. Events carry
 * no client names. The link is a secret, so it can be replaced or turned off.
 */
export function CalendarFeedCard() {
  const { t } = useTranslation('therapist');
  const { toast } = useToast();
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const { data, error } = await supabase.rpc('get_calendar_feed_token');
      if (cancelled) return;
      if (error) setLoadFailed(true);
      else setToken(data ? String(data) : null);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  const failed = () => toast({
    title: t('calendarFeedCard.failed', 'That did not go through'),
    description: t('calendarFeedCard.failedDesc', 'Nothing was changed. Please try again.'),
    variant: 'destructive',
  });

  const issue = async (rotate: boolean) => {
    setBusy(true);
    const { data, error } = await supabase.rpc('issue_calendar_feed_token', { p_rotate: rotate });
    setBusy(false);
    if (error || !data) { failed(); return; }
    setToken(String(data));
    setLoadFailed(false);
    if (rotate) toast({ title: t('calendarFeedCard.replaced', 'New link created. The old one has stopped working.') });
  };

  const turnOff = async () => {
    setBusy(true);
    const { error } = await supabase.rpc('revoke_calendar_feed_token');
    setBusy(false);
    if (error) { failed(); return; }
    setToken(null);
    toast({ title: t('calendarFeedCard.turnedOff', 'Calendar link turned off.') });
  };

  const link = token ? `${FEED_BASE}?token=${token}` : '';
  // Calendar apps subscribe to webcal:// links; each "Add to" button opens
  // that app's own subscribe screen with the link already filled in.
  const webcal = link.replace(/^https?:\/\//, 'webcal://');
  const addTo = [
    { key: 'google', label: t('calendarFeedCard.addGoogle', 'Add to Google Calendar'), href: `https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcal)}` },
    { key: 'apple', label: t('calendarFeedCard.addApple', 'Add to Apple Calendar'), href: webcal },
    { key: 'outlook', label: t('calendarFeedCard.addOutlook', 'Add to Outlook'), href: `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(link)}&name=${encodeURIComponent('Theralink sessions')}` },
  ];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
      toast({ title: t('calendarFeedCard.copied', 'Calendar link copied') });
    } catch {
      toast({ title: t('calendarFeedCard.copyFailed', 'Could not copy. Select the link and copy it by hand.'), variant: 'destructive' });
    }
  };

  return (
    <Card>
      <CardContent className="p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <CalendarPlus className="h-4 w-4 text-primary" aria-hidden="true" />
            {t('calendarFeedCard.title', 'Calendar link')}
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {t('calendarFeedCard.intro', 'See your Theralink sessions in Google, Apple or Outlook calendar, next to everything else. Sessions show as "Theralink session" with no client names.')}
          </p>
        </div>

        {loading ? (
          <BrandLoader className="h-5 w-5" />
        ) : loadFailed && !token ? (
          <p className="text-sm text-muted-foreground" role="status">
            {t('calendarFeedCard.loadFailed', 'Your calendar link could not be loaded just now. Reopen this section to try again.')}
          </p>
        ) : !token ? (
          <Button size="sm" onClick={() => issue(false)} disabled={busy}>
            {t('calendarFeedCard.create', 'Create my calendar link')}
          </Button>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              {addTo.map((a) => (
                <Button key={a.key} asChild size="sm" variant={a.key === 'google' ? 'default' : 'outline'}>
                  <a href={a.href} target={a.key === 'apple' ? undefined : '_blank'} rel="noopener noreferrer">{a.label}</a>
                </Button>
              ))}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="calendar-feed-link" className="text-xs">{t('calendarFeedCard.linkLabel', 'Your private calendar link')}</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input id="calendar-feed-link" readOnly value={link} onFocus={(e) => e.currentTarget.select()} className="font-mono text-xs" />
                <Button size="sm" onClick={copy} className="shrink-0">
                  {copied ? <Check className="h-4 w-4 mr-1.5" aria-hidden="true" /> : <Copy className="h-4 w-4 mr-1.5" aria-hidden="true" />}
                  {t('calendarFeedCard.copy', 'Copy link')}
                </Button>
              </div>
            </div>

            <div className="rounded-lg bg-muted/30 p-3 text-sm text-muted-foreground space-y-1.5">
              <p className="font-medium text-foreground">{t('calendarFeedCard.howTitle', 'How to add it')}</p>
              <ul className="list-disc pl-5 space-y-1">
                <li>{t('calendarFeedCard.howGoogle', 'Google Calendar: the button above opens it with the link filled in. To do it by hand, use a computer at calendar.google.com: Other calendars, the plus sign, then "From URL". The Google Calendar phone app cannot add links.')}</li>
                <li>{t('calendarFeedCard.howApple', 'Apple Calendar: File, then "New Calendar Subscription". Paste the link.')}</li>
                <li>{t('calendarFeedCard.howOutlook', 'Outlook: Add calendar, then "Subscribe from web". Paste the link.')}</li>
              </ul>
              <p>{t('calendarFeedCard.delay', 'Calendar apps refresh on their own schedule, so a new booking can take a few hours to appear there. Theralink itself is always up to date.')}</p>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">
                {t('calendarFeedCard.secret', 'Anyone with this link can see your session times, so keep it to yourself. If it gets shared by mistake, replace it.')}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" onClick={() => issue(true)} disabled={busy}>
                  <RefreshCw className="h-4 w-4 mr-1.5" aria-hidden="true" />
                  {t('calendarFeedCard.replace', 'Replace link')}
                </Button>
                <Button size="sm" variant="ghost" onClick={turnOff} disabled={busy}>
                  {t('calendarFeedCard.turnOff', 'Turn off')}
                </Button>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
