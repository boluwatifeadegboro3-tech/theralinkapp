import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, Brain, Heart, Sparkles, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';

interface Technique {
  id: string;
  name: string;
  description: string;
}

interface Recommendation {
  technique: Technique;
  reason: string;
  insight?: string;
  confidence: 'low' | 'medium' | 'high';
}

interface CalmNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TECHNIQUE_ROUTES: Record<string, string> = {
  'breathing': 'breathing',
  'grounding': 'grounding',
  'body-scan': 'body-scan',
  'box-breathing': 'breathing',
  'bilateral': 'body-scan',
};

export function CalmNowModal({ open, onOpenChange }: CalmNowModalProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && user) {
      fetchRecommendation();
    }
  }, [open, user]);

  const fetchRecommendation = async () => {
    setLoading(true);
    setError(null);

    try {
      const { data, error: fnError } = await supabase.functions.invoke('recommend-regulation');
      
      if (fnError) throw fnError;
      
      if (data && data.technique) {
        setRecommendation(data);
      } else {
        // Fallback recommendation
        setRecommendation({
          technique: {
            id: 'breathing',
            name: '4-7-8 Breathing',
            description: 'Activates your calm response by slowing heart rate.'
          },
          reason: 'Start with calming breaths to help you feel more grounded.',
          confidence: 'low'
        });
      }
    } catch (err: any) {
      console.error('Failed to get recommendation:', err);
      // Fallback on error
      setRecommendation({
        technique: {
          id: 'breathing',
          name: '4-7-8 Breathing',
          description: 'Activates your calm response by slowing heart rate.'
        },
        reason: 'Let\'s start with a calming breathing exercise.',
        confidence: 'low'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleStartExercise = () => {
    if (recommendation) {
      const route = TECHNIQUE_ROUTES[recommendation.technique.id] || 'breathing';
      onOpenChange(false);
      navigate(`/emergency-calm?start=${route}`);
    }
  };

  const handleTryAnother = () => {
    fetchRecommendation();
  };

  const handleClose = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Personalized for you
            </DialogTitle>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleClose}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="p-4">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="py-8 flex flex-col items-center justify-center"
              >
                <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
                <p className="text-sm text-muted-foreground">
                  Analyzing your recent patterns...
                </p>
              </motion.div>
            ) : recommendation ? (
              <motion.div
                key="recommendation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                {/* AI Insight */}
                {recommendation.insight && (
                  <div className="p-3 bg-accent/50 rounded-lg border border-accent">
                    <p className="text-sm text-accent-foreground flex items-start gap-2">
                      <Brain className="h-4 w-4 shrink-0 mt-0.5" />
                      {recommendation.insight}
                    </p>
                  </div>
                )}

                {/* Recommendation Card */}
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    <Wind className="h-5 w-5 text-primary" />
                    <span className="text-xs text-muted-foreground uppercase tracking-wide">
                      Recommended technique
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">
                    {recommendation.technique.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {recommendation.reason}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {recommendation.technique.description}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleTryAnother}
                    className="flex-shrink-0"
                  >
                    Try another
                  </Button>
                  <Button
                    variant="hero"
                    onClick={handleStartExercise}
                    className="flex-1"
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Start Now
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Based on your recent check-ins and emotional patterns
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="error"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="py-6 text-center"
              >
                <p className="text-sm text-muted-foreground mb-4">
                  Unable to load recommendation. Try a breathing exercise to start.
                </p>
                <Button variant="hero" onClick={() => navigate('/emergency-calm?start=breathing')}>
                  Start Breathing Exercise
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
