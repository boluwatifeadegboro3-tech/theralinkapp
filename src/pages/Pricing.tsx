import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Check, Loader2, Crown, ArrowLeft } from 'lucide-react';
import { Footer } from '@/components/Footer';

const features = [
  'Unlimited access to all guided tracks',
  'Daily check-ins with mood tracking',
  'Peer support circles',
  'Pattern insights and analytics',
  'Personalized recommendations',
  'Silent support timer',
  'Bookmarks and progress saving',
];

export default function Pricing() {
  const navigate = useNavigate();
  const { user, subscription, createCheckout, openCustomerPortal } = useAuth();

  const handleSubscribe = async () => {
    if (!user) {
      navigate('/auth');
      return;
    }
    await createCheckout();
  };

  const handleManageSubscription = async () => {
    await openCustomerPortal();
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8">
          <Button 
            variant="ghost" 
            onClick={() => navigate(-1)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <div className="text-center">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              THERALINK Subscription
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Get unlimited access to all therapeutic tools and peer support to help you on your mental wellness journey.
            </p>
          </div>
        </div>

        {/* Pricing Card */}
        <Card className={`max-w-md mx-auto ${subscription.isSubscribed ? 'border-primary border-2' : ''}`}>
          {subscription.isSubscribed && (
            <div className="bg-primary text-primary-foreground text-center py-2 text-sm font-medium rounded-t-lg">
              <Crown className="w-4 h-4 inline mr-1" />
              Your Current Plan
            </div>
          )}
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-2xl">Premium Access</CardTitle>
            <CardDescription>Everything you need for your wellness journey</CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="mb-6">
              <span className="text-4xl font-bold text-foreground">£9.99</span>
              <span className="text-muted-foreground">/month</span>
            </div>
            
            {subscription.isSubscribed && subscription.subscriptionEnd && (
              <div className="mb-6 p-3 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Next billing date: <span className="font-medium text-foreground">{formatDate(subscription.subscriptionEnd)}</span>
                </p>
              </div>
            )}

            <ul className="space-y-3 text-left">
              {features.map((feature, index) => (
                <li key={index} className="flex items-start gap-3">
                  <Check className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm text-foreground">{feature}</span>
                </li>
              ))}
            </ul>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            {subscription.isLoading ? (
              <Button disabled className="w-full">
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </Button>
            ) : subscription.isSubscribed ? (
              <>
                <Badge variant="secondary" className="mb-2">
                  Active Subscription
                </Badge>
                <Button 
                  variant="outline" 
                  className="w-full"
                  onClick={handleManageSubscription}
                >
                  Manage Subscription
                </Button>
              </>
            ) : (
              <Button 
                className="w-full" 
                size="lg"
                onClick={handleSubscribe}
              >
                {user ? 'Subscribe Now' : 'Sign Up to Subscribe'}
              </Button>
            )}
          </CardFooter>
        </Card>

        {/* FAQ or additional info */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>Cancel anytime. No long-term commitment.</p>
          <p className="mt-2">
            Questions? Visit our{' '}
            <button 
              onClick={() => navigate('/get-help')}
              className="text-primary hover:underline"
            >
              Help Center
            </button>
          </p>
        </div>
      </div>
      <Footer />
    </div>
  );
}
