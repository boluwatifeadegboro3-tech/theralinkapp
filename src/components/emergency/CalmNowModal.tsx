import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wind, Brain, Heart, Flame, CloudRain, Zap, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

interface Experience {
  id: string;
  label: string;
  icon: React.ElementType;
  recommendation: {
    title: string;
    description: string;
    technique: 'breathing' | 'grounding' | 'body-scan' | 'box-breathing' | 'bilateral';
  };
}

const EXPERIENCES: Experience[] = [
  {
    id: 'panic',
    label: 'Panic / Anxiety',
    icon: Wind,
    recommendation: {
      title: '4-7-8 Breathing',
      description: 'This technique activates your parasympathetic nervous system, slowing your heart rate and calming panic.',
      technique: 'breathing',
    },
  },
  {
    id: 'racing',
    label: 'Racing Thoughts',
    icon: Brain,
    recommendation: {
      title: '5-4-3-2-1 Grounding',
      description: 'Engage your senses to interrupt thought spirals and bring you back to the present moment.',
      technique: 'grounding',
    },
  },
  {
    id: 'numb',
    label: 'Feeling Numb',
    icon: CloudRain,
    recommendation: {
      title: 'Body Scan',
      description: 'Gently reconnect with your body through progressive awareness and release tension.',
      technique: 'body-scan',
    },
  },
  {
    id: 'anger',
    label: 'Anger / Frustration',
    icon: Flame,
    recommendation: {
      title: 'Box Breathing',
      description: 'Equal-count breathing helps regulate the nervous system and create space between stimulus and response.',
      technique: 'breathing',
    },
  },
  {
    id: 'sadness',
    label: 'Sadness',
    icon: Heart,
    recommendation: {
      title: 'Bilateral Tapping',
      description: 'The butterfly hug with gentle tapping helps process emotions and provides self-soothing.',
      technique: 'body-scan',
    },
  },
  {
    id: 'unfocused',
    label: "Can't Focus",
    icon: Zap,
    recommendation: {
      title: 'Quick Body Scan',
      description: 'Release physical tension and create mental clarity through progressive relaxation.',
      technique: 'body-scan',
    },
  },
  {
    id: 'reset',
    label: 'Just Need to Reset',
    icon: RotateCcw,
    recommendation: {
      title: 'Breathing Reset',
      description: 'A simple, effective way to reset your nervous system and start fresh.',
      technique: 'breathing',
    },
  },
];

interface CalmNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CalmNowModal({ open, onOpenChange }: CalmNowModalProps) {
  const navigate = useNavigate();
  const [selectedExperience, setSelectedExperience] = useState<Experience | null>(null);

  const handleExperienceSelect = (experience: Experience) => {
    setSelectedExperience(experience);
  };

  const handleStartExercise = () => {
    if (selectedExperience) {
      onOpenChange(false);
      navigate(`/emergency-calm?start=${selectedExperience.recommendation.technique}`);
    }
  };

  const handleReset = () => {
    setSelectedExperience(null);
  };

  const handleClose = () => {
    setSelectedExperience(null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-md p-0 gap-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <div className="flex items-center justify-between">
            <DialogTitle className="text-lg font-semibold">
              {selectedExperience ? 'Recommended for you' : 'What are you experiencing right now?'}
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
            {!selectedExperience ? (
              <motion.div
                key="selection"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-2"
              >
                <p className="text-sm text-muted-foreground mb-4">
                  Tap what feels closest to how you're feeling. We'll suggest a proven technique.
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {EXPERIENCES.map((experience) => {
                    const Icon = experience.icon;
                    return (
                      <button
                        key={experience.id}
                        onClick={() => handleExperienceSelect(experience)}
                        className="p-3 rounded-lg bg-card border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left flex items-center gap-2"
                      >
                        <Icon className="h-4 w-4 text-primary shrink-0" />
                        <span className="text-sm">{experience.label}</span>
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="recommendation"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="flex items-center gap-2 mb-2">
                    {(() => {
                      const Icon = selectedExperience.icon;
                      return <Icon className="h-5 w-5 text-primary" />;
                    })()}
                    <span className="text-sm text-muted-foreground">
                      For {selectedExperience.label.toLowerCase()}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-1">
                    {selectedExperience.recommendation.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {selectedExperience.recommendation.description}
                  </p>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    onClick={handleReset}
                    className="flex-shrink-0"
                  >
                    Try another
                  </Button>
                  <Button
                    variant="hero"
                    onClick={handleStartExercise}
                    className="flex-1"
                  >
                    Start Exercise
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  This technique is backed by research on nervous system regulation.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
