import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Share2, Gift, Users, Crown } from 'lucide-react';
import { useReferral } from '@/hooks/useReferral';
import { useToast } from '@/hooks/use-toast';

export function ReferralCard() {
  const { referralCode, stats, loading, generateReferralCode, getShareUrl } = useReferral();
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleGenerateCode = async () => {
    setGenerating(true);
    const code = await generateReferralCode();
    setGenerating(false);
    
    if (code) {
      toast({
        title: 'Referral code generated!',
        description: 'Share it with friends to earn free premium days.',
      });
    }
  };

  const handleCopyCode = async () => {
    const url = getShareUrl();
    if (!url) return;

    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({
        title: 'Link copied!',
        description: 'Share this link with your friends.',
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: 'Failed to copy',
        description: 'Please copy the link manually.',
        variant: 'destructive',
      });
    }
  };

  const handleShare = async () => {
    const url = getShareUrl();
    if (!url) return;

    const shareData = {
      title: 'Join me on Theralink',
      text: 'I\'ve been using Theralink for my mental wellness journey. Join using my link and we both get 7 days of premium free!',
      url
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
      } catch (error) {
        // User cancelled or share failed
        handleCopyCode();
      }
    } else {
      handleCopyCode();
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-6 bg-muted rounded w-1/2" />
            <div className="h-10 bg-muted rounded" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          Invite Friends, Get Rewards
        </CardTitle>
        <CardDescription>
          Share Theralink and earn 7 days of premium for each friend who joins
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!referralCode ? (
          <Button 
            onClick={handleGenerateCode} 
            disabled={generating}
            className="w-full"
            variant="hero"
          >
            <Share2 className="h-4 w-4 mr-2" />
            {generating ? 'Generating...' : 'Get Your Invite Link'}
          </Button>
        ) : (
          <>
            {/* Referral Code Display */}
            <div className="bg-background/50 rounded-lg p-4 border border-border">
              <p className="text-xs text-muted-foreground mb-1">Your referral code</p>
              <div className="flex items-center gap-2">
                <code className="text-lg font-mono font-bold text-primary flex-1">
                  {referralCode}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCopyCode}
                  className="shrink-0"
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-success" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>

            {/* Share Button */}
            <Button onClick={handleShare} className="w-full" variant="hero">
              <Share2 className="h-4 w-4 mr-2" />
              Share Invite Link
            </Button>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="text-center p-3 bg-background/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Users className="h-4 w-4 text-muted-foreground" />
                </div>
                <p className="text-2xl font-bold">{stats.totalInvites}</p>
                <p className="text-xs text-muted-foreground">Invited</p>
              </div>
              <div className="text-center p-3 bg-background/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Check className="h-4 w-4 text-success" />
                </div>
                <p className="text-2xl font-bold">{stats.convertedInvites}</p>
                <p className="text-xs text-muted-foreground">Joined</p>
              </div>
              <div className="text-center p-3 bg-background/50 rounded-lg">
                <div className="flex items-center justify-center gap-1 mb-1">
                  <Crown className="h-4 w-4 text-primary" />
                </div>
                <p className="text-2xl font-bold">{stats.bonusDaysRemaining}</p>
                <p className="text-xs text-muted-foreground">Bonus Days</p>
              </div>
            </div>

            {stats.bonusDaysRemaining > 0 && (
              <Badge variant="secondary" className="w-full justify-center py-1">
                🎉 You have {stats.bonusDaysRemaining} bonus premium days active!
              </Badge>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
