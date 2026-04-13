import { motion } from 'framer-motion';
import { Brain, Zap, Heart, AlertTriangle, ChevronRight, PhoneCall } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export interface ConversationAnalysis {
  primaryEmotion: string;
  intensity: number;
  suggestions: string[];
  shouldEscalate: boolean;
  escalationReason: string | null;
}

const SUGGESTION_ACTIONS: Record<string, { path: string; emoji: string }> = {
  "Practice a grounding skill": { path: "/skill-library", emoji: "🌱" },
  "Log how you're feeling": { path: "/check-in", emoji: "📊" },
  "Try a breathing exercise": { path: "/skill-library", emoji: "🫁" },
  "Write about it in your journal": { path: "/journal", emoji: "📔" },
  "Explore coping strategies": { path: "/skill-library", emoji: "🧰" },
  "Take a moment to calm down": { path: "/emergency-calm", emoji: "🌊" },
};

const EMOTION_COLORS: Record<string, string> = {
  anxious: "bg-secondary text-secondary-foreground",
  sad: "bg-secondary text-secondary-foreground",
  overwhelmed: "bg-destructive/10 text-destructive",
  hopeful: "bg-primary/10 text-primary",
  neutral: "bg-muted text-muted-foreground",
  stressed: "bg-destructive/10 text-destructive",
  calm: "bg-primary/10 text-primary",
};

/** Crisis keywords that indicate the user needs immediate help (not just a therapist) */
const CRISIS_KEYWORDS = [
  'suicid', 'kill myself', 'end my life', 'self-harm', 'self harm',
  'hurt myself', 'cutting', 'overdose', 'not want to live', "don't want to live",
  'want to die', 'harm myself', 'no reason to live',
];

function isCrisisLevel(reason: string | null): boolean {
  if (!reason) return false;
  const lower = reason.toLowerCase();
  return CRISIS_KEYWORDS.some((kw) => lower.includes(kw));
}

interface Props {
  analysis: ConversationAnalysis;
}

export function ConversationInsightCard({ analysis }: Props) {
  const { t } = useTranslation('support');
  const navigate = useNavigate();
  const emotionColor = EMOTION_COLORS[analysis.primaryEmotion.toLowerCase()] || EMOTION_COLORS.neutral;
  const crisisLevel = analysis.shouldEscalate && isCrisisLevel(analysis.escalationReason);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="ml-9 mt-2 space-y-2"
    >
      {/* Emotion + intensity */}
      <div className="flex items-center gap-2 flex-wrap">
        <div className="flex items-center gap-1.5">
          <Brain className="w-3.5 h-3.5 text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Detected:</span>
        </div>
        <Badge
          variant="secondary"
          className={cn("text-xs font-medium capitalize", emotionColor)}
        >
          {analysis.primaryEmotion}
        </Badge>
        {/* Intensity bar */}
        <div className="flex items-center gap-1">
          {Array.from({ length: 10 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "w-1.5 h-3 rounded-full transition-colors",
                i < analysis.intensity
                  ? analysis.intensity >= 7
                    ? "bg-destructive"
                    : analysis.intensity >= 4
                    ? "bg-secondary-foreground/60"
                    : "bg-primary"
                  : "bg-muted"
              )}
            />
          ))}
          <span className="text-xs text-muted-foreground ml-1">{analysis.intensity}/10</span>
        </div>
      </div>

      {/* Suggested actions */}
      {analysis.suggestions.length > 0 && (
        <div className="flex items-start gap-1.5">
          <Zap className="w-3.5 h-3.5 text-muted-foreground mt-0.5 flex-shrink-0" />
          <div className="flex gap-1.5 flex-wrap">
            {analysis.suggestions.map((suggestion) => {
              const action = SUGGESTION_ACTIONS[suggestion];
              if (!action) return null;
              return (
                <button
                  key={suggestion}
                  onClick={() => navigate(action.path)}
                  className="inline-flex items-center gap-1 text-xs bg-muted hover:bg-accent/60 text-foreground px-2.5 py-1 rounded-full transition-colors border border-border/50"
                >
                  <span>{action.emoji}</span>
                  <span>{suggestion}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Crisis-level escalation banner (suicidal/self-harm language) */}
      {crisisLevel && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-start gap-2 bg-destructive/10 border border-destructive/40 rounded-lg p-3"
        >
          <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-destructive">
              You may need immediate support
            </p>
            <p className="text-xs text-destructive/80 mt-0.5">
              If you're in crisis or feeling unsafe, please reach out to a crisis line or emergency services right now.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                variant="destructive"
                size="sm"
                onClick={() => navigate("/get-help")}
                className="text-xs h-7 px-3 gap-1.5"
              >
                <PhoneCall className="w-3 h-3" />
                Get Help Now
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Standard escalation banner (high distress, non-crisis) */}
      {analysis.shouldEscalate && !crisisLevel && (
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex items-start gap-2 bg-secondary/40 border border-border rounded-lg p-3"
        >
          <AlertTriangle className="w-4 h-4 text-secondary-foreground flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-foreground">
              Speaking with a therapist might help
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              It sounds like you're going through something difficult. A real therapist can provide personalised support.
            </p>
          </div>
          <div className="flex flex-col gap-1.5 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/therapists")}
              className="text-xs text-muted-foreground hover:text-foreground h-7 px-2"
            >
              Therapists
              <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/get-help")}
              className="text-xs text-muted-foreground hover:text-foreground h-7 px-2"
            >
              Get Help
              <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
