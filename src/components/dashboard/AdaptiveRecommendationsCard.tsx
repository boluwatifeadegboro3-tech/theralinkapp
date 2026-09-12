import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import { useDashboardData } from '@/hooks/useDashboardData';
import { useUserIntelligence } from '@/hooks/useUserIntelligence';
import { useAdaptiveRecommendations } from '@/hooks/useAdaptiveRecommendations';
import { toolRouteInfo } from '@/lib/toolRoutes';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const FOREST_DEEP = 'hsl(var(--sage))';
const FOREST = 'hsl(var(--sage))';
const CREAM = 'hsl(var(--cream))';
const INK = 'hsl(var(--ink))';
const INK_SOFT = 'hsl(var(--ink-soft))';

const TOOL_KEYS = [
  'behavioral_activation',
  'micro_goals',
  'urge_surfing',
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
  'session_prep',
  'weekly_reflection',
  'worry_time',
  'change_readiness',
  'communication_templates',
  'social_confidence',
  'focus_block',
  'burnout_check',
  'safe_place',
  'self_soothing',
  'tipp',
  'moment_ground',
  'moment_overwhelmed',
  'moment_spiralling',
  'moment_grief',
  'moment_far_away',
];

export function AdaptiveRecommendationsCard() {
  const navigate = useNavigate();
  const { data: dash } = useDashboardData();
  const { data: intelligence } = useUserIntelligence();
  const tracks = dash?.tracks || [];

  const tools = useMemo(() => {
    return TOOL_KEYS.map((key) => {
      const route = toolRouteInfo(key);
      return { id: key, name: route.label, type: key, tags: [], route: route.route };
    });
  }, []);

  const { recommendations } = useAdaptiveRecommendations({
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
          const body = (
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[13.5px] font-semibold" style={{ color: INK }}>
                  {rec.offApp ? rec.action : rec.name}
                </p>
                <p className="text-[11.5px] mt-1 leading-relaxed" style={{ color: INK_SOFT }}>
                  {rec.reason}
                </p>
                {rec.offApp && (
                  <p className="text-[10px] mt-2 font-medium" style={{ color: FOREST }}>
                    Away from the app
                  </p>
                )}
              </div>
              {!rec.offApp && (
                <ArrowRight
                  className="h-4 w-4 shrink-0 mt-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: FOREST }}
                />
              )}
            </div>
          );

          if (rec.offApp) {
            return (
              <div
                key={rec.id}
                className="group text-left rounded-xl p-4 bg-white border border-transparent"
              >
                {body}
              </div>
            );
          }

          return (
            <button
              key={`${rec.id}`}
              onClick={() => navigate(rec.route)}
              className={cn(
                'group text-left rounded-xl p-4 transition-all',
                'bg-white border border-transparent hover:border-[#5f8f7b]/30 hover:shadow-sm'
              )}
            >
              {body}
            </button>
          );
        })}
      </div>
    </Card>
  );
}

