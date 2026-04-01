import { Link } from 'react-router-dom';
import { Crown } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface PremiumUpgradeBannerProps {
  isPremium: boolean;
}

export function PremiumUpgradeBanner({ isPremium }: PremiumUpgradeBannerProps) {
  // App is now free for all client users
  return null;
}
