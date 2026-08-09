import { useEffect, useState } from 'react';
import { Copy, Check, RefreshCw, Share2, Link2, Loader2, ChevronDown } from 'lucide-react';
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
          title: "Couldn't load your invite link",
          description: error.message,
          variant: 'destructive',
        });
      } else if (data) {
        setToken(String(data));
      }
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, [toast]);

  const link = token ? `${INVITE_BASE}/${token}` : '';
  const shortCode = token ? token.slice(-8).toUpperCase() : '';

  const copy = async (value: string, kind: 'link' | 'code') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(kind);
      setTimeout(() => setCopied(null), 1500);
      toast({ title: kind === 'link' ? 'Link copied' : 'Code copied' });
    } catch {
      toast({ title: 'Copy failed', variant: 'destructive' });
    }
  };

  const share = async () => {
    if (!link) return;
    if (typeof navigator !== 'undefined' && (navigator as any).share) {
      try {
        await (navigator as any).share({
          title: 'Join me on Theralink',
          text: 'Use this private link to connect with me on Theralink.',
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
      toast({ title: "Couldn't refresh link", description: error.message, variant: 'destructive' });
      return;
    }
    setToken(String(data));
    toast({ title: 'New invite link generated', description: 'Any previous link is now inactive.' });
  };

  const body = (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Share this with a client. When they sign up on Theralink and paste it at step 3,
        you'll be connected automatically. This link doesn't expire — once a client uses it,
        a fresh link is generated automatically so it can't be reused by anyone else.
      </p>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Shareable link
        </label>
        <div className="flex gap-2">
          <Input
            readOnly
            value={loading ? 'Loading…' : link}
            className="font-mono text-xs"
            onFocus={(e) => e.currentTarget.select()}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => link && copy(link, 'link')}
            disabled={!link}
            aria-label="Copy link"
          >
            {copied === 'link' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
          Short code (if they can't paste a link)
        </label>
        <div className="flex gap-2">
          <Input
            readOnly
            value={loading ? '…' : shortCode}
            className="font-mono text-base tracking-widest"
            onFocus={(e) => e.currentTarget.select()}
          />
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => shortCode && copy(shortCode, 'code')}
            disabled={!shortCode}
            aria-label="Copy code"
          >
            {copied === 'code' ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 pt-1">
        <Button type="button" onClick={share} disabled={!link} size="sm">
          <Share2 className="h-4 w-4 mr-2" /> Share
        </Button>
        <Button type="button" variant="outline" onClick={rotate} disabled={rotating || loading} size="sm">
          {rotating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-2" />}
          Generate new link
        </Button>
      </div>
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
          <button type="button" className="w-full text-left" aria-label="Toggle invite link">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Link2 className="h-4 w-4 text-primary" />
                <span className="flex-1">Your client invite link</span>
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
