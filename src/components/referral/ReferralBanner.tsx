import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Gift, X, Share2 } from 'lucide-react';
import { useReferral } from '@/hooks/useReferral';
import { useToast } from '@/hooks/use-toast';

export function ReferralBanner() {
  const { referralCode, generateReferralCode, getShareUrl, stats } = useReferral();
  const { toast } = useToast();
  const [dismissed, setDismissed] = useState(false);
  const [loading, setLoading] = useState(false);

  // Don't show if dismissed or user has already made referrals
  if (dismissed || stats.convertedInvites >= 3) {
    return null;
  }

  const handleShare = async () => {
    setLoading(true);
    
    // Generate code if doesn't exist
    let code = referralCode;
    if (!code) {
      code = await generateReferralCode();
    }
    
    setLoading(false);
    
    if (!code) {
      toast({
        title: 'Error',
        description: 'Failed to generate referral code. Please try again.',
        variant: 'destructive',
      });
      return;
    }

    const url = `${window.location.origin}/?ref=${code}`;
    const shareData = {
      title: 'Join me on Theralink',
      text: 'I\'ve been using Theralink for my mental wellness journey. Join using my link and we both get 7 days of premium free!',
      url
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch {
        await navigator.clipboard.writeText(url);
        toast({ title: 'Link copied!', description: 'Share this link with friends.' });
      }
    } else {
      await navigator.clipboard.writeText(url);
      toast({ title: 'Link copied!', description: 'Share this link with friends.' });
    }
  };

  return (
    <Card className="bg-gradient-to-r from-primary/10 via-primary/5 to-accent/10 border-primary/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
            <Gift className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">Invite friends, get 7 days free</p>
            <p className="text-xs text-muted-foreground">Share your link and both of you get premium access</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button 
              size="sm" 
              onClick={handleShare}
              disabled={loading}
              variant="hero"
            >
              <Share2 className="h-4 w-4 mr-1" />
              {loading ? '...' : 'Share'}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={() => setDismissed(true)}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
