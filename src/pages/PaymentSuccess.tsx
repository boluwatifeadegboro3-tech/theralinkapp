import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function PaymentSuccess() {
  const navigate = useNavigate();
  const { checkSubscription, user } = useAuth();

  useEffect(() => {
    // Refresh subscription status after successful payment
    const refreshStatus = async () => {
      await checkSubscription();
    };
    
    // Small delay to allow Stripe webhook to process
    const timer = setTimeout(refreshStatus, 2000);
    return () => clearTimeout(timer);
  }, [checkSubscription]);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="max-w-md w-full text-center">
        <CardHeader className="pb-4">
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="text-2xl">Payment Successful!</CardTitle>
          <CardDescription>
            Welcome to THERALINK Premium
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="p-4 bg-muted rounded-lg">
            <div className="flex items-center justify-center gap-2 text-foreground mb-2">
              <Sparkles className="w-5 h-5 text-primary" />
              <span className="font-medium">You now have full access</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Explore all guided tracks, join peer circles, and track your wellness journey.
            </p>
          </div>

          <div className="space-y-3">
            <Button 
              className="w-full" 
              size="lg"
              onClick={() => navigate('/dashboard')}
            >
              Go to Dashboard
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/tracks')}
            >
              Explore Tracks
            </Button>
          </div>

          <p className="text-xs text-muted-foreground">
            A confirmation email has been sent to {user?.email || 'your email address'}.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
