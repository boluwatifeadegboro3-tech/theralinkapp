import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Crown, MessageCircle, Gift, X, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface RotatingPromoBannerProps {
  isPremium: boolean;
  hasRiskFlag?: boolean;
}

interface BannerConfig {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  accentClass: string;
  iconBgClass: string;
}

const ALL_BANNERS: BannerConfig[] = [
  {
    id: 'premium',
    icon: <Crown className="w-5 h-5" />,
    title: 'Unlock Premium',
    description: 'Access guided tracks, peer circles, AI insights & more.',
    ctaLabel: 'View Plans',
    ctaHref: '/profile',
    accentClass: 'border-primary/30 bg-gradient-to-r from-primary/8 to-accent/8',
    iconBgClass: 'bg-gradient-to-br from-primary to-accent text-primary-foreground',
  },
  {
    id: 'ai-support',
    icon: <MessageCircle className="w-5 h-5" />,
    title: 'Chat with Thera',
    description: 'Your AI support companion is ready to listen anytime.',
    ctaLabel: 'Start Chat',
    ctaHref: '/support-chat',
    accentClass: 'border-secondary/30 bg-gradient-to-r from-secondary/8 to-primary/5',
    iconBgClass: 'bg-gradient-to-br from-secondary to-primary text-primary-foreground',
  },
  {
    id: 'referral',
    icon: <Gift className="w-5 h-5" />,
    title: 'Invite a Friend',
    description: 'Share Theralink and earn free Premium days together.',
    ctaLabel: 'Share Link',
    ctaHref: '/profile',
    accentClass: 'border-accent/30 bg-gradient-to-r from-accent/8 to-secondary/5',
    iconBgClass: 'bg-gradient-to-br from-accent to-secondary text-accent-foreground',
  },
];

export function RotatingPromoBanner({ isPremium }: RotatingPromoBannerProps) {
  const [dismissed, setDismissed] = useState<Set<string>>(() => {
    try {
      const stored = sessionStorage.getItem('dismissed_promo_banners');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch {
      return new Set();
    }
  });
  const [activeIndex, setActiveIndex] = useState(0);
  const [fading, setFading] = useState(false);

  // Filter out dismissed banners + premium/referral banners if user is premium
  const activeBanners = ALL_BANNERS.filter(b => {
    if (dismissed.has(b.id)) return false;
    if (isPremium && (b.id === 'premium' || b.id === 'referral')) return false;
    return true;
  });

  const dismissBanner = useCallback((id: string) => {
    setDismissed(prev => {
      const next = new Set(prev);
      next.add(id);
      try {
        sessionStorage.setItem('dismissed_promo_banners', JSON.stringify([...next]));
      } catch {}
      return next;
    });
    setActiveIndex(0);
  }, []);

  const goTo = useCallback((idx: number) => {
    setFading(true);
    setTimeout(() => {
      setActiveIndex(idx);
      setFading(false);
    }, 200);
  }, []);

  useEffect(() => {
    if (activeBanners.length <= 1) return;
    const interval = setInterval(() => {
      setFading(true);
      setTimeout(() => {
        setActiveIndex(prev => (prev + 1) % activeBanners.length);
        setFading(false);
      }, 200);
    }, 6000);
    return () => clearInterval(interval);
  }, [activeBanners.length]);

  // Reset index if it's out of bounds
  useEffect(() => {
    if (activeIndex >= activeBanners.length && activeBanners.length > 0) {
      setActiveIndex(0);
    }
  }, [activeBanners.length, activeIndex]);

  if (activeBanners.length === 0) return null;

  const safeIndex = Math.min(activeIndex, activeBanners.length - 1);
  const banner = activeBanners[safeIndex];

  return (
    <div className="mb-6">
      <Card className={`border ${banner.accentClass} transition-all duration-300`}>
        <CardContent className="p-4">
          <div
            className="transition-opacity duration-200"
            style={{ opacity: fading ? 0 : 1 }}
          >
            <div className="flex items-center gap-3">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${banner.iconBgClass}`}>
                {banner.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm text-foreground leading-tight">{banner.title}</p>
                <p className="text-xs text-muted-foreground truncate">{banner.description}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" asChild>
                  <Link to={banner.ctaHref}>
                    {banner.ctaLabel}
                    <ChevronRight className="w-3 h-3 ml-1" />
                  </Link>
                </Button>
                <button
                  onClick={() => dismissBanner(banner.id)}
                  className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
                  aria-label="Dismiss"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Progress dots */}
            {activeBanners.length > 1 && (
              <div className="flex justify-center gap-1.5 mt-3">
                {activeBanners.map((b, i) => (
                  <button
                    key={b.id}
                    onClick={() => goTo(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === safeIndex
                        ? 'w-4 bg-primary'
                        : 'w-1.5 bg-muted-foreground/30 hover:bg-muted-foreground/50'
                    }`}
                    aria-label={`Go to banner ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
