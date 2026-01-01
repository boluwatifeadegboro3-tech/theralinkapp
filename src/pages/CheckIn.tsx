import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, ArrowRight, AlertTriangle, CheckCircle2, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const CRISIS_KEYWORDS = ['self-harm', 'suicide', 'kill myself', 'end it', "can't go on", 'want to die', 'hurt myself'];

export default function CheckIn() {
  const [mood, setMood] = useState([5]);
  const [stress, setStress] = useState([5]);
  const [reflection, setReflection] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [completed, setCompleted] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  const handleSubmit = async () => {
    if (!user) return;
    
    setLoading(true);

    const lowerReflection = reflection.toLowerCase();
    const hasCrisisKeywords = CRISIS_KEYWORDS.some((kw) => lowerReflection.includes(kw));
    const hasLowMood = mood[0] <= 3;
    const hasHighStress = stress[0] >= 8;

    try {
      // Create check-in
      const { data: checkIn, error: checkInError } = await supabase
        .from('check_ins')
        .insert({
          user_id: user.id,
          mood_int: mood[0],
          stress_int: stress[0],
          reflection_text: reflection.trim() || null
        })
        .select()
        .single();

      if (checkInError) throw checkInError;

      // Tier 2: True crisis (keywords detected) - create risk flag
      if (hasCrisisKeywords) {
        let reason = [];
        if (hasLowMood) reason.push(`Low mood: ${mood[0]}/10`);
        if (hasHighStress) reason.push(`High stress: ${stress[0]}/10`);
        reason.push('Crisis keywords detected in reflection');

        await supabase
          .from('risk_flags')
          .insert({
            user_id: user.id,
            checkin_id: checkIn.id,
            reason: reason.join('; ')
          });

        setShowCrisisModal(true);
      } 
      // Tier 1: Elevated concern (high stress/low mood without keywords)
      else if (hasLowMood || hasHighStress) {
        setShowSupportModal(true);
        setCompleted(true);
      } 
      // Normal completion
      else {
        setCompleted(true);
        toast({
          title: 'Check-in complete',
          description: 'Great job taking time to reflect today.',
        });
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (completed && !showSupportModal) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center animate-scale-in">
          <CardContent className="pt-8 pb-6">
            <div className="w-16 h-16 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="h-8 w-8 text-success" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">Check-in Complete!</h2>
            <p className="text-muted-foreground mb-6">
              Great job taking time to reflect today. Consistency builds self-awareness.
            </p>
            <div className="flex flex-col gap-3">
              <Link to="/tracks">
                <Button variant="hero" className="w-full">
                  Continue to Guided Tracks
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="w-full">
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8 px-4">
      <div className="max-w-lg mx-auto">
        <Link to="/dashboard" className="flex items-center justify-center gap-2 mb-8">
          <Heart className="h-8 w-8 text-primary" />
          <span className="text-2xl font-bold text-foreground">THERALINK</span>
        </Link>

        <Card className="animate-scale-in">
          <CardHeader className="text-center">
            <CardTitle>Daily Check-in</CardTitle>
            <CardDescription>
              Take 60 seconds to reflect on how you're feeling right now.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Mood Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-base">How is your mood?</Label>
                <span className="text-2xl font-bold text-primary">{mood[0]}/10</span>
              </div>
              <Slider
                value={mood}
                onValueChange={setMood}
                min={1}
                max={10}
                step={1}
                className="py-4"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Very low</span>
                <span>Very good</span>
              </div>
            </div>

            {/* Stress Slider */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Label className="text-base">How stressed are you?</Label>
                <span className="text-2xl font-bold text-primary">{stress[0]}/10</span>
              </div>
              <Slider
                value={stress}
                onValueChange={setStress}
                min={1}
                max={10}
                step={1}
                className="py-4"
              />
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>Very calm</span>
                <span>Very stressed</span>
              </div>
            </div>

            {/* Reflection */}
            <div className="space-y-3">
              <Label className="text-base">Brief reflection (optional)</Label>
              <div className="p-3 bg-accent/50 rounded-lg text-xs text-accent-foreground flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                Please do not include names, addresses, or identifying details.
              </div>
              <Textarea
                placeholder="What's on your mind today?"
                value={reflection}
                onChange={(e) => setReflection(e.target.value.slice(0, 200))}
                className="resize-none"
                rows={3}
              />
              <p className="text-xs text-muted-foreground text-right">
                {reflection.length}/200 characters
              </p>
            </div>

            <Button 
              variant="hero" 
              className="w-full" 
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? 'Saving...' : 'Complete Check-in'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Support Modal - For elevated stress/low mood without crisis keywords */}
      <Dialog open={showSupportModal} onOpenChange={setShowSupportModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-primary">
              <Sparkles className="h-5 w-5" />
              We noticed you're going through a tough time
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              High stress and low mood are signals worth paying attention to. Here are some ways we can help:
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Link to="/tracks" className="block">
              <Button variant="hero" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">Explore Guided Tracks</div>
                  <div className="text-xs opacity-80 font-normal">Learn practical skills for managing stress and mood</div>
                </div>
              </Button>
            </Link>
            <Link to="/get-help" className="block">
              <Button variant="outline" className="w-full justify-start h-auto py-3 px-4">
                <div className="text-left">
                  <div className="font-semibold">Talk to Someone – Get Help</div>
                  <div className="text-xs text-muted-foreground font-normal">Connect with crisis support if you need it</div>
                </div>
              </Button>
            </Link>
            <Link to="/dashboard" className="block">
              <Button variant="ghost" className="w-full">
                Continue to Dashboard
              </Button>
            </Link>
          </div>
        </DialogContent>
      </Dialog>

      {/* Crisis Modal - For true crisis (keywords detected) */}
      <Dialog open={showCrisisModal} onOpenChange={setShowCrisisModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              We're concerned about you
            </DialogTitle>
            <DialogDescription className="pt-4 text-foreground">
              Based on your check-in, it seems like you might be going through a difficult time. 
              Your safety is our priority.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              We've temporarily limited some features to prioritize your safety. 
              Please reach out to professional support services.
            </p>
            <div className="flex flex-col gap-3">
              <Link to="/get-help">
                <Button variant="safety" className="w-full">
                  <AlertTriangle className="h-4 w-4" />
                  Get Help Now
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="outline" className="w-full">
                  Return to Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}