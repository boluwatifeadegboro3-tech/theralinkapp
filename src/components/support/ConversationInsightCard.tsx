import { scanForCrisisLanguage } from '@/lib/riskDetection';
import { motion } from 'framer-motion';
import { Brain, ChevronRight, PhoneCall, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useReading } from '@/hooks/useReading';
import { useSay } from '@/i18n/plain';

export interface ConversationAnalysis {
  primaryEmotion: string;
  intensity: number;
  suggestions: string[];
  shouldEscalate: boolean;
  escalationReason: string | null;
}

const SUGGESTION_ACTIONS: Record<string, { path: string }> = {
  "Practice a grounding skill": { path: "/skill-library" },
  "Log how you're feeling": { path: "/check-in" },
  "Try a breathing exercise": { path: "/skill-library" },
  "Write about it in your journal": { path: "/journal" },
  "Explore coping strategies": { path: "/skill-library" },
  "Take a moment to calm down": { path: "/emergency-calm" },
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

function isCrisisLevel(reason: string | null): boolean {
  if (!reason) return false;
  // The reason is written about the person ("mentions cutting"), so a few summary words count too.
  return scanForCrisisLanguage(reason).flagged || /\b(cutting|suicid\w*|not want(ing)? to live)\b/i.test(reason);
}

interface Props {
  analysis: ConversationAnalysis;
}

export function ConversationInsightCard({ analysis }: Props) {
  const say = useSay();
  const { read } = useReading();
  const { t } = useTranslation('support');
  const navigate = useNavigate();
  const emotionColor = EMOTION_COLORS[analysis.primaryEmotion.toLowerCase()] || EMOTION_COLORS.neutral;
  const crisisLevel = analysis.shouldEscalate && isCrisisLevel(analysis.escalationReason);

  const intensityColor =
    analysis.intensity >= 7
      ? '[&>div]:bg-destructive'
      : analysis.intensity >= 4
      ? '[&>div]:bg-secondary-foreground/60'
      : '[&>div]:bg-primary';

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.1 }}
      className="ml-9 mt-2"
    >
      <div className="rounded-xl border border-border/60 bg-muted/30 p-3 space-y-3">
        {/* Emotion + intensity row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Brain className="w-3.5 h-3.5 text-muted-foreground" />
            <Badge
              variant="secondary"
              className={cn("text-xs font-medium capitalize", emotionColor)}
            >
              {EMOTION_COLORS[analysis.primaryEmotion.toLowerCase()] ? read(analysis.primaryEmotion.toLowerCase()) : analysis.primaryEmotion}
            </Badge>
          </div>
          <div className="flex items-center gap-2 flex-1 max-w-[140px]">
            <Progress
              value={analysis.intensity * 10}
              className={cn("h-1.5", intensityColor)}
            />
            <span className="text-[11px] text-muted-foreground tabular-nums whitespace-nowrap">
              {analysis.intensity}/10
            </span>
          </div>
        </div>

        {/* Suggested actions */}
        {analysis.suggestions.length > 0 && (
          <div className="flex gap-1.5 flex-wrap">
            {analysis.suggestions.map((suggestion) => {
              const action = SUGGESTION_ACTIONS[suggestion];
              if (!action) return null;
              return (
                <button
                  key={suggestion}
                  onClick={() => navigate(action.path)}
                  className="inline-flex items-center gap-1 text-[11px] bg-background hover:bg-accent/60 text-foreground px-2 py-1 rounded-full transition-colors border border-border/40"
                >
                  <span>{read(suggestion)}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Crisis-level escalation banner */}
        {crisisLevel && (
          <div className="flex items-start gap-2 bg-destructive/10 border border-destructive/40 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-destructive">
                {say('You may need immediate support')}
              </p>
              <p className="text-xs text-destructive/80 mt-0.5">
                {say("If you're in crisis or feeling unsafe, please reach out to a crisis line or emergency services right now.")}
              </p>
              <div className="mt-2">
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => navigate("/get-help")}
                  className="text-xs h-7 px-3 gap-1.5"
                >
                  <PhoneCall className="w-3 h-3" />
                  {say('Get Help Now')}
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Standard escalation banner */}
        {analysis.shouldEscalate && !crisisLevel && (
          <div className="flex items-start gap-2 bg-secondary/30 border border-border/60 rounded-lg p-3">
            <AlertTriangle className="w-4 h-4 text-secondary-foreground shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-foreground">
                {say('Speaking with a therapist might help')}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {say("It sounds like you're going through something difficult.")}
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/therapists")}
              className="text-xs text-muted-foreground hover:text-foreground h-7 px-2 shrink-0"
            >
              {say('Find help')}
              <ChevronRight className="w-3 h-3 ml-1" />
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
