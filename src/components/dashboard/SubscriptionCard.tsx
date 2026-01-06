import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Crown, CreditCard, Settings } from 'lucide-react';

export function SubscriptionCard() {
  const navigate = useNavigate();
  const { subscription, openCustomerPortal } = useAuth();

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  if (subscription.isLoading) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-muted rounded w-1/3" />
            <div className="h-6 bg-muted rounded w-2/3" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (subscription.isSubscribed) {
    return (
      <Card className="border-primary/50 bg-primary/5">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-primary" />
              <CardTitle className="text-lg">Premium Member</CardTitle>
            </div>
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Active
            </Badge>
          </div>
          <CardDescription>
            Full access to all THERALINK features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {subscription.subscriptionEnd && (
            <p className="text-sm text-muted-foreground">
              Renews on {formatDate(subscription.subscriptionEnd)}
            </p>
          )}
          <Button 
            variant="outline" 
            size="sm"
            onClick={openCustomerPortal}
            className="w-full"
          >
            <Settings className="w-4 h-4 mr-2" />
            Manage Subscription
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <CreditCard className="w-5 h-5 text-muted-foreground" />
          <CardTitle className="text-lg">Upgrade to Premium</CardTitle>
        </div>
        <CardDescription>
          Get full access to all tracks, circles, and features
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={() => navigate('/pricing')}
          className="w-full"
        >
          <Crown className="w-4 h-4 mr-2" />
          View Plans - £9.99/month
        </Button>
      </CardContent>
    </Card>
  );
}
