import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { useTranslation } from 'react-i18next';

interface PremiumGateViewProps {
  title: string;
  description: string;
  features: string[];
}

export function PremiumGateView({ title, description, features }: PremiumGateViewProps) {
  const { t } = useTranslation('common');
  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="text-xl font-bold text-foreground">Theralink</span>
          </Link>
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              {t('actions.back')}
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <Card className="max-w-md text-center">
          <CardHeader>
            <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-muted-foreground" />
            </div>
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="text-left space-y-2 mb-6">
              {features.map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  {feature}
                </li>
              ))}
            </ul>
            <SubscriptionCard compact />
          </CardContent>
        </Card>
      </main>
      <MobileBottomNav />
    </div>
  );
}
