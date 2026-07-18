import { ArrowDown, ArrowRight, ArrowUp, Minus } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import type { WellbeingDimension } from "@/hooks/useWellbeingDimensions";
import { DimensionTrendChart } from "@/components/wellbeing/DimensionTrendChart";
import { dimensionHasHistory } from "@/hooks/useDimensionHistory";

const LABELS: Record<string, string> = {
  mood: "Mood",
  stress: "Stress",
  sleep: "Sleep",
  anxiety: "Anxiety",
  overthinking: "Overthinking",
  burnout: "Energy & burnout",
  reflection_consistency: "Reflection consistency",
  coping_usage: "Coping tool use",
  emotional_regulation: "Emotional regulation",
  confidence: "Confidence",
  self_esteem: "Self-worth",
  motivation: "Motivation",
  energy: "Energy",
  social_connection: "Social connection",
  relationships: "Relationships",
  work_study_stress: "Work / study stress",
  recovery: "Recovery",
};

function directionMeta(d: WellbeingDimension["direction"]) {
  if (d === "improving") return { label: "Improving", Icon: ArrowUp, tone: "text-emerald-600" };
  if (d === "worsening") return { label: "Needs attention", Icon: ArrowDown, tone: "text-rose-600" };
  if (d === "stable") return { label: "Stable", Icon: Minus, tone: "text-muted-foreground" };
  return { label: "New signal", Icon: ArrowRight, tone: "text-muted-foreground" };
}

interface Props {
  dimension: WellbeingDimension;
}

export function DimensionCard({ dimension }: Props) {
  const nav = useNavigate();
  const { label, Icon, tone } = directionMeta(dimension.direction);
  const title = LABELS[dimension.dimension] ?? dimension.dimension;
  const score = dimension.status_score;

  return (
    <Card className="hover:shadow-sm transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{title}</CardTitle>
          <span className={`inline-flex items-center gap-1 text-xs font-medium ${tone}`}>
            <Icon className="h-3.5 w-3.5" />
            {label}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {score != null ? (
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-semibold tabular-nums">{score}</span>
              <span className="text-xs text-muted-foreground">/ 100</span>
            </div>
            {dimensionHasHistory(dimension.dimension) ? (
              <DimensionTrendChart dimension={dimension.dimension} days={30} height={56} />
            ) : (
              <Progress value={score} className="h-1.5" />
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Not enough signal yet.</p>
        )}
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Based on {dimension.signal_count} signals</span>
          <span>Confidence {Math.round((dimension.confidence ?? 0) * 100)}%</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-between px-2"
          onClick={() => nav(`/wellbeing/${dimension.dimension}`)}
        >
          View history
          <ArrowRight className="h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
