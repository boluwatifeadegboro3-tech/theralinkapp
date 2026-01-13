import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Check, Crown, LogOut, Loader2 } from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';

const features = [
  'Unlimited access to all guided self-help tracks',
  'Join peer support circles with trained moderators',
  'Daily mood check-ins with personalized insights',
  'Crisis support resources tailored to your location',
  'Track your progress and see patterns over time',
  'Ad-free, private, and secure experience',
];

export default function Subscribe() {
  const [loading, setLoading] = useState(false);
  const { user, signOut, createCheckout, subscription } = useAuth();
  const navigate = useNavigate();

  const handleSubscribe = async () => {
    setLoading(true);
    try {
      await createCheckout();
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  // If already subscribed, redirect to dashboard
  if (subscription.isSubscribed && !subscription.isLoading) {
    navigate('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TheralinkLogo size="md" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </div>
          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut className="h-4 w-4 mr-2" />
            Sign Out
          </Button>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Crown className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-2xl font-bold text-foreground mb-2">
              One Step Away from Support
            </h1>
            <p className="text-muted-foreground">
              Subscribe to access all of THERALINK's features and start your wellness journey.
            </p>
          </div>

          <Card className="mb-6">
            <CardHeader className="text-center pb-2">
              <CardTitle className="text-3xl font-bold">£9.99</CardTitle>
              <CardDescription>per month</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <Check className="h-5 w-5 text-success shrink-0 mt-0.5" />
                    <span className="text-sm text-foreground">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant="hero"
                className="w-full"
                size="lg"
                onClick={handleSubscribe}
                disabled={loading || subscription.isLoading}
              >
                {loading || subscription.isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  'Subscribe Now'
                )}
              </Button>

              <p className="text-xs text-center text-muted-foreground">
                Cancel anytime. Secure payment via Stripe.
              </p>
            </CardContent>
          </Card>

          <p className="text-center text-sm text-muted-foreground">
            Questions? <Link to="/get-help" className="text-primary hover:underline">Get help</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
