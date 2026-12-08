import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { useToolSections, type ToolDef } from '@/components/tools/useToolSections';
import { cn } from '@/lib/utils';

interface PlanGroup {
  id: string;
  title: string;
  intro: string;
  shown: string[];
  more: string[];
  moreLabel?: string;
  /** Plainer names for a few tools, matching how people describe them. */
  rename?: Record<string, string>;
}

/**
 * Tools for calmer times, grouped by what they are for. Every Toolkit tool
 * that is not a quick reset (those live on Moments) or a skill to practise
 * (Daily practice) has a home here.
 */
export const PLAN_GROUPS: PlanGroup[] = [
  {
    id: 'safe', title: 'Stay safe', intro: "Write it down now, so it's ready if things get hard.",
    shown: ['crisis-plan', 'relapse-prevention'], more: [],
    rename: { 'crisis-plan': 'My safety plan', 'relapse-prevention': 'Staying well plan' },
  },
  {
    id: 'checkups', title: 'Check in with yourself', intro: 'Short question sets used in mental healthcare. Private to you.',
    shown: ['phq9', 'gad7', 'burnout-check'],
    more: ['who5', 'dass21', 'core10', 'ors', 'srs', 'assessment-history'],
    moreLabel: 'Show 5 more and past results',
    rename: { phq9: 'Mood check (PHQ-9)', gad7: 'Anxiety check (GAD-7)', 'burnout-check': 'Burnout check' },
  },
  {
    id: 'therapy', title: 'Get ready for therapy', intro: 'Gather your thoughts so sessions go further.',
    shown: ['session-prep', 'weekly-reflection', 'trigger-tracker'],
    more: ['worry-time', 'communication-templates', 'change-readiness', 'social-confidence'],
  },
  {
    id: 'habits', title: 'Habits and goals', intro: 'Small, steady changes you can track.',
    shown: ['habit-tracker', 'values-compass', 'energy-audit'],
    more: ['micro-goals', 'task-deescalator', 'focus-block', 'behaviour-log', 'joy-menu', 'one-small-win'],
    rename: { 'values-compass': 'What matters to me' },
  },
  {
    id: 'thoughts', title: 'Work through a thought', intro: 'Written exercises for worries, self-criticism and hard patterns.',
    shown: ['thought-challenge', 'worry-tree', 'park-the-worry'],
    more: ['belief-examination', 'exposure-ladder', 'leaves-stream', 'rejection-reframe', 'rumination-timer', 'boundary-builder', 'reach-out', 'opposite-action', 'urge-surfing'],
  },
  {
    id: 'soothe', title: 'Soothe and settle', intro: 'Longer calming practices for when you have a little time.',
    shown: ['safe-place', 'self-soothing', 'sleep-wind-down'],
    more: ['vagus-reset', 'butterfly-tap'],
  },
  {
    id: 'understand', title: "Understand what's happening", intro: 'Short explainers about how stress, anxiety and thinking work.',
    shown: ['anxiety-cycle', 'stress-response', 'cognitive-distortions'],
    more: ['window-of-tolerance', 'attachment-styles'],
  },
];

export function PlansPanel() {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const sections = useToolSections(t);
  const [open, setOpen] = useState<Record<string, boolean>>({});

  const byId = useMemo(() => {
    const map = new Map<string, ToolDef>();
    sections.forEach((s) => s.tools.forEach((tool) => map.set(tool.id, tool)));
    return map;
  }, [sections]);

  const openTool = (tool: ToolDef) => {
    const back = '/toolkit?view=plans';
    if (tool.externalPath) {
      const sep = tool.externalPath.includes('?') ? '&' : '?';
      navigate(`${tool.externalPath}${sep}returnTo=${encodeURIComponent(back)}`);
    } else {
      navigate(`/toolkit?view=plans&tool=${encodeURIComponent(tool.id)}&returnTo=${encodeURIComponent(back)}`);
    }
  };

  return (
    <div className="space-y-8">
      {PLAN_GROUPS.map((g) => {
        const expanded = !!open[g.id];
        const ids = expanded ? [...g.shown, ...g.more] : g.shown;
        const tools = ids.map((id) => byId.get(id)).filter((tool): tool is ToolDef => Boolean(tool));
        return (
          <section key={g.id} aria-labelledby={`plans-${g.id}`}>
            <h3 id={`plans-${g.id}`} className="font-display text-[21px] leading-tight text-foreground">{t(`plansPanel.groups.${g.id}.title`, g.title)}</h3>
            <p className="mt-0.5 text-[14px] text-muted-foreground">{t(`plansPanel.groups.${g.id}.intro`, g.intro)}</p>
            <ul className="mt-3 divide-y divide-border/60 rounded-2xl border border-card-border bg-card px-1">
              {tools.map((tool) => (
                <li key={tool.id}>
                  <button
                    type="button"
                    onClick={() => openTool(tool)}
                    className="flex min-h-[60px] w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] font-semibold text-foreground">{g.rename?.[tool.id] ?? tool.title}</span>
                      <span className="mt-0.5 block truncate text-[13px] text-muted-foreground">{tool.description}</span>
                    </span>
                    {tool.time && <span className="shrink-0 text-[13px] text-muted-foreground">{tool.time}</span>}
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
            {g.more.length > 0 && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen((o) => ({ ...o, [g.id]: !expanded }))}
                className="mt-1.5 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-[14px] font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {expanded ? t('plansPanel.showFewer', 'Show fewer') : g.moreLabel ?? t('plansPanel.showMore', { count: g.more.length, defaultValue: 'Show {{count}} more' })}
                <ChevronDown className={cn('h-4 w-4 transition-transform', expanded && 'rotate-180')} aria-hidden="true" />
              </button>
            )}
          </section>
        );
      })}
    </div>
  );
}
