import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  Heart, 
  Shield, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  Briefcase,
  Clock,
  DollarSign,
  Award,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export default function BecomeTherapist() {
  const { t } = useTranslation('common');
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [checkingApplication, setCheckingApplication] = useState(true);

  // Check if user already has an application
  useEffect(() => {
    const checkExistingApplication = async () => {
      if (!user) {
        setCheckingApplication(false);
        return;
      }

      const { data } = await supabase
        .from('therapist_applications')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      setExistingApplication(data);
      setCheckingApplication(false);
    };

    if (!authLoading) {
      checkExistingApplication();
    }
  }, [user, authLoading]);

  const handleApply = async () => {
    if (!user) {
      // Redirect to auth with return URL
      navigate('/auth?redirect=/become-therapist');
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase
        .from('therapist_applications')
        .insert({ user_id: user.id });

      if (error) throw error;

      toast({
        title: 'Application Submitted',
        description: 'We\'ll review your application and get back to you soon.',
      });

      // Refresh to show pending state
      setExistingApplication({ status: 'pending', submitted_at: new Date().toISOString() });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to submit application.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const benefits = [
    {
      icon: Users,
      title: 'Reach More Clients',
      description: 'Connect with people actively seeking mental health support.',
    },
    {
      icon: Briefcase,
      title: 'Flexible Practice',
      description: 'Work on your own schedule with remote session options.',
    },
    {
      icon: DollarSign,
      title: 'Competitive Rates',
      description: 'Set your own rates and keep a larger share of your earnings.',
    },
    {
      icon: Shield,
      title: 'Verified Platform',
      description: 'Join a trusted community with credential verification.',
    },
  ];

  const requirements = [
    'Licensed mental health professional (Therapist, Counselor, Psychologist)',
    'Valid credentials from recognized institution',
    'Minimum 2 years of clinical experience',
    'Commitment to ethical practice and client safety',
    'Ability to provide remote sessions',
  ];

  const steps = [
    { step: 1, title: 'Apply', description: 'Submit your application with basic details' },
    { step: 2, title: 'Verify', description: 'Upload your credentials for verification' },
    { step: 3, title: 'Setup', description: 'Complete your therapist profile' },
    { step: 4, title: 'Start', description: 'Begin connecting with clients' },
  ];

  if (authLoading || checkingApplication) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <button onClick={() => navigate('/')} className="flex items-center gap-2">
            <TheralinkLogo size="sm" />
            <span className="font-semibold text-foreground">THERALINK</span>
          </button>
          {!user && (
            <Button variant="outline" onClick={() => navigate('/auth')}>
              Sign In
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium mb-6">
            <Award className="h-4 w-4" />
            Join Our Therapist Network
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
            Become a TheraLink Therapist
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Help people regulate their emotions, find clarity, and rebuild self-trust. 
            Join our growing community of mental health professionals.
          </p>

          {/* Application Status */}
          {existingApplication ? (
            <Card className={`max-w-md mx-auto ${
              existingApplication.status === 'pending' ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' :
              existingApplication.status === 'approved' ? 'border-green-500/50 bg-green-50/50 dark:bg-green-950/20' :
              'border-red-500/50 bg-red-50/50 dark:bg-red-950/20'
            }`}>
              <CardContent className="pt-6">
                {existingApplication.status === 'pending' && (
                  <div className="text-center">
                    <Clock className="h-12 w-12 mx-auto text-amber-500 mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Application Pending</h3>
                    <p className="text-muted-foreground">
                      Your application is being reviewed. We'll notify you once a decision is made.
                    </p>
                  </div>
                )}
                {existingApplication.status === 'approved' && (
                  <div className="text-center">
                    <CheckCircle2 className="h-12 w-12 mx-auto text-green-500 mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">Application Approved!</h3>
                    <p className="text-muted-foreground mb-4">
                      Welcome to TheraLink! You can now access the therapist portal.
                    </p>
                    <Button onClick={() => navigate('/therapist')}>
                      Go to Therapist Portal
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                )}
                {existingApplication.status === 'rejected' && (
                  <div className="text-center">
                    <div className="h-12 w-12 mx-auto rounded-full bg-red-100 flex items-center justify-center mb-4">
                      <Heart className="h-6 w-6 text-red-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">Application Not Approved</h3>
                    <p className="text-muted-foreground">
                      {existingApplication.rejection_reason || 
                        'Unfortunately, we cannot approve your application at this time. Please contact support for more information.'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          ) : (
            <Button 
              size="lg" 
              onClick={handleApply}
              disabled={isSubmitting}
              className="text-lg px-8 py-6"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  Start Your Application
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          )}
        </div>

        {/* Benefits */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-center text-foreground mb-8">
            Why Join TheraLink?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {benefits.map((benefit) => (
              <Card key={benefit.title} className="border-border">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
                    <benefit.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-center text-foreground mb-8">
            How It Works
          </h2>
          <div className="grid md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {steps.map((step, i) => (
              <div key={step.step} className="relative">
                <Card className="border-border h-full">
                  <CardContent className="pt-6 text-center">
                    <div className="w-10 h-10 mx-auto rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold mb-3">
                      {step.step}
                    </div>
                    <h3 className="font-semibold text-foreground mb-1">{step.title}</h3>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </CardContent>
                </Card>
                {i < steps.length - 1 && (
                  <div className="hidden md:block absolute top-1/2 -right-2 transform -translate-y-1/2">
                    <ArrowRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Requirements */}
        <section className="mb-16 max-w-3xl mx-auto">
          <Card className="border-border">
            <CardHeader>
              <CardTitle className="text-center">Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {requirements.map((req) => (
                  <li key={req} className="flex items-start gap-3">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span className="text-foreground">{req}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </section>

        {/* CTA */}
        {!existingApplication && (
          <section className="text-center max-w-xl mx-auto">
            <Card className="border-primary/20 bg-primary/5">
              <CardContent className="pt-6">
                <h2 className="text-xl font-bold text-foreground mb-4">
                  Ready to Make a Difference?
                </h2>
                <p className="text-muted-foreground mb-6">
                  Join our network of verified therapists and help people on their journey to emotional wellness.
                </p>
                <Button 
                  size="lg" 
                  onClick={handleApply}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Apply Now
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </section>
        )}
      </main>
    </div>
  );
}
