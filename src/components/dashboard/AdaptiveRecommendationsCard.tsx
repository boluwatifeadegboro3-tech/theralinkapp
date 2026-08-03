import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useUserIntelligence } from '@/hooks/useUserIntelligence';
import { useAdaptiveRecommendations } from '@/hooks/useAdaptiveRecommendations';
import { toolRoutes } from '@/lib/toolRoutes';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const FOREST_DEEP = '#4a7c6a';
const FOREST = '#5f8f7b';
const CREAM = '#f9f7f1';
const INK = '#3a3a3a';
const INK_SOFT = '#6c6c6c';

const TOOL_KEYS = [
  'grounding',
  'breathing',
  'safe_place',
  'tipp',
  'self_soothing',
  'worry_time',
  'thought_challenge',
  'worry_tree',
  'exposure_ladder',
  'rumination_timer',
  'trigger_tracker',
  'energy_audit',
  'boundary_builder',
  'habit_tracker',
  'crisis_plan',
  'relapse_prevention',
  'change_readiness',
  'communication_templates',
  'social_confidence',
  'focus_block',
  'burnout_check',
  'weekly_reflection',
  'session_prep',
  'micro_goals',
  'behavioral_activation',
  'urge_surfing',
];

export function AdaptiveRecommendationsCard() {
  const navigate = useNavigate();
  const { data: dash } = useDashboardData();
  const { data: intelligence } = useUserIntelligence();
  const tracks = dash?.tracks || [];

  const tools = useMemo(() => {
    return TOOL_KEYS.map((key) => {
      const route = toolRoutes(key, true);
      return { key, label: route.label, route: route.route };
    }).filter((t) => t.route && t.route !== '/tools');
  }, []);

  const recommendations = useAdaptiveRecommendations({
    tracks,
    tools,
    limit: 4,
  });

  if (!intelligence || recommendations.length === 0) return null;

  return (
    <Card
      className="rounded-[0.75rem] border-none p-5"
      style={{ background: CREAM }}
    >
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="h-4 w-4" style={{ color: FOREST_DEEP }} />
        <p className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: FOREST_DEEP }}>
          Recommended for you right now
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {recommendations.map((rec) => {
          const isTrack = rec.type === 'track';
          return (
            <button
              key={`${rec.type}-${rec.id}`}
              onClick={() => navigate(rec.route)}
              className={cn(
                'group text-left rounded-xl p-4 transition-all',
                'bg-white border border-transparent hover:border-[#5f8f7b]/30 hover:shadow-sm'
              )}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[13.5px] font-semibold" style={{ color: INK }}>
                    {rec.title}
                  </p>
                  <p className="text-[11.5px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                    {rec.reason}
                  </p>
                  {rec.score && rec.score > 0 && (
                    <p className="text-[10px] mt-2 font-medium" style={{ color: FOREST }}>
                      {isTrack ? 'Track' : 'Tool'} · {Math.round(rec.score)}% match
                    </p>
                  )}
                </div>
                <ArrowRight
                  className="h-4 w-4 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: FOREST }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </Card>
  );
}
