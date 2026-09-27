import { useState, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Clock, ChevronRight, ArrowLeft, Star } from 'lucide-react';
import { FeatureInfo } from '@/components/ui/feature-info';
import { Button } from '@/components/ui/button';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/lib/auth';
import { useNavigate, useSearchParams } from 'react-router-dom';

// Tool components
import { ThoughtChallenger, ExposureLadder, WorryTimeScheduler } from './anxiety';
import { WorryTree } from './overthinking';
import { BurnoutDiagnostic, EnergyAudit } from './burnout';
import { BehavioralActivationLog } from './depression';
import { RuminationTimer } from './overthinking';
import { BoundaryBuilder, CommunicationTemplates } from './relationships';
import { InnerCriticTranslator } from './self-worth';
import { TIPPSkillTool, SafePlaceVisualization, SelfSoothingKit } from './emotional-regulation';
import { SocialConfidenceTracker } from './social';
import { FocusBlockScheduler } from './focus';
import { ChangeReadinessWorksheet } from './transitions';
import { UrgeSurfingTimer } from './recovery';
import { TriggerTracker, SessionPrep, WeeklyReflection } from './session-prep';
import { AnxietyCycleExplainer, CognitiveDistortionsGuide, StressResponseExplainer, AttachmentStylesGuide, WindowOfToleranceExplainer } from './psychoeducation';
import { HabitTracker, MicroTaskGoals } from './behaviour-change';
import { CrisisCopingPlan, RelapsePreventionPlan } from './safety';
import { useTranslation } from 'react-i18next';

interface ToolDef {
  id: string;
  title: string;
  description: string;
  time: string;
  component: React.ReactNode | null;
  externalPath?: string;
}

interface Section {
  id: string;
  label: string;
  subtitle: string;
  emoji: string;
  info: string;
  tools: ToolDef[];
}

const SECTIONS: Section[] = [
  {
    id: 'thinking',
    label: 'Thinking',
    subtitle: 'CBT-based thought work',
    emoji: '🧠',
    info: 'CBT-based tools to identify and reframe unhelpful thoughts, core beliefs, and worry patterns.',
    tools: [
      {
        id: 'thought-challenge',
        title: 'Thought challenge',
        description: 'Identify and reframe negative thinking patterns',
        time: '3–5 min',
        component: <ThoughtChallenger />,
      },
      {
        id: 'belief-examination',
        title: 'Belief examination',
        description: 'Challenge harsh inner criticism and core beliefs',
        time: '5 min',
        component: <InnerCriticTranslator />,
      },
      {
        id: 'worry-tree',
        title: 'Worry tree',
        description: 'Decide if a worry is actionable or needs letting go',
        time: '3 min',
        component: <WorryTree />,
      },
      {
        id: 'exposure-ladder',
        title: 'Exposure ladder',
        description: 'Gradually face fears step by step with tracking',
        time: '10 min',
        component: <ExposureLadder />,
      },
    ],
  },
  {
    id: 'emotions',
    label: 'Emotions',
    subtitle: 'Regulation and stabilisation',
    emoji: '💙',
    info: 'DBT and somatic-based tools to regulate intense emotions, reduce distress, and calm the nervous system.',
    tools: [
      {
        id: 'breathing',
        title: 'Breathing regulation',
        description: 'Guided breathing to calm the nervous system',
        time: '2–5 min',
        component: null,
        externalPath: '/emergency-calm',
      },
      {
        id: 'grounding',
        title: 'Grounding exercise',
        description: '5-4-3-2-1 sensory grounding method',
        time: '3 min',
        component: null,
        externalPath: '/emergency-calm',
      },
      {
        id: 'tipp',
        title: 'TIPP skill',
        description: 'DBT physiological technique. reduce intense emotions fast',
        time: '5 min',
        component: <TIPPSkillTool />,
      },
      {
        id: 'urge-surfing',
        title: 'Urge surfing',
        description: 'Ride out cravings without acting on them',
        time: '15 min',
        component: <UrgeSurfingTimer />,
      },
      {
        id: 'safe-place',
        title: 'Safe place visualization',
        description: 'Build a mental safe place for moments of overwhelm',
        time: '5 min',
        component: <SafePlaceVisualization />,
      },
      {
        id: 'self-soothing',
        title: 'Self-soothing kit',
        description: 'Personalised 5-senses coping menu for distress',
        time: '5 min',
        component: <SelfSoothingKit />,
      },
    ],
  },
  {
    id: 'patterns',
    label: 'Patterns',
    subtitle: 'Behavioural awareness',
    emoji: '🔁',
    info: 'Track triggers, behaviours, and daily patterns to understand what drives your emotional responses.',
    tools: [
      {
        id: 'behaviour-log',
        title: 'Behaviour log',
        description: 'Schedule activities that bring pleasure and mastery',
        time: '5 min',
        component: <BehavioralActivationLog />,
      },
      {
        id: 'rumination-timer',
        title: 'Rumination timer',
        description: 'Contain overthinking to a focused window, then redirect',
        time: '10 min',
        component: <RuminationTimer />,
      },
      {
        id: 'trigger-tracker',
        title: 'Trigger tracker',
        description: 'Log triggers, emotions and responses. spot patterns over time',
        time: '3 min',
        component: <TriggerTracker />,
      },
      {
        id: 'energy-audit',
        title: 'Energy audit',
        description: 'Map what drains and restores your energy each day',
        time: '5 min',
        component: <EnergyAudit />,
      },
      {
        id: 'boundary-builder',
        title: 'Boundary builder',
        description: 'Define, practise, and track your personal boundaries',
        time: '8 min',
        component: <BoundaryBuilder />,
      },
    ],
  },
  {
    id: 'psychoeducation',
    label: 'Psychoeducation',
    subtitle: 'Understanding your mind and body',
    emoji: '📚',
    info: 'Visual explainers to help you understand anxiety cycles, cognitive distortions, stress responses, attachment styles, and the window of tolerance.',
    tools: [
      {
        id: 'anxiety-cycle',
        title: 'The anxiety cycle',
        description: 'Understand the trigger → avoidance → reinforcement loop',
        time: '3 min',
        component: <AnxietyCycleExplainer />,
      },
      {
        id: 'cognitive-distortions',
        title: 'Cognitive distortions',
        description: '10 common thinking traps with examples and fixes',
        time: '5 min',
        component: <CognitiveDistortionsGuide />,
      },
      {
        id: 'stress-response',
        title: 'The stress response',
        description: 'Fight, flight, freeze, and fawn explained',
        time: '3 min',
        component: <StressResponseExplainer />,
      },
      {
        id: 'attachment-styles',
        title: 'Attachment styles',
        description: 'Secure, anxious, avoidant, and disorganised patterns',
        time: '4 min',
        component: <AttachmentStylesGuide />,
      },
      {
        id: 'window-of-tolerance',
        title: 'Window of tolerance',
        description: 'Hyper/hypoarousal zones and how to stay regulated',
        time: '3 min',
        component: <WindowOfToleranceExplainer />,
      },
    ],
  },
  {
    id: 'behaviour-change',
    label: 'Behaviour change',
    subtitle: 'Build habits and track goals',
    emoji: '🎯',
    info: 'Tools to build daily habits, set micro-goals, and track your progress toward meaningful behaviour change.',
    tools: [
      {
        id: 'habit-tracker',
        title: 'Habit tracker',
        description: 'Track daily habits with a weekly completion grid',
        time: '2 min',
        component: <HabitTracker />,
      },
      {
        id: 'micro-goals',
        title: 'Micro-task goals',
        description: 'Break goals into small steps. track your progress',
        time: '5 min',
        component: <MicroTaskGoals />,
      },
    ],
  },
  {
    id: 'safety',
    label: 'Safety planning',
    subtitle: 'Crisis support and prevention',
    emoji: '🛡️',
    info: 'Structured safety plans for crisis moments and relapse prevention. ideally completed with your therapist.',
    tools: [
      {
        id: 'crisis-plan',
        title: 'Crisis coping plan',
        description: 'Stanley-Brown safety plan. structured crisis support',
        time: '15 min',
        component: <CrisisCopingPlan />,
      },
      {
        id: 'relapse-prevention',
        title: 'Relapse prevention plan',
        description: 'Identify triggers, warning signs, and coping strategies',
        time: '10 min',
        component: <RelapsePreventionPlan />,
      },
    ],
  },
  {
    id: 'session-prep',
    label: 'Preparation',
    subtitle: 'Between-session awareness',
    emoji: '📋',
    info: 'Prepare for your therapy sessions and reflect on your week. your therapist can see your session prep notes.',
    tools: [
      {
        id: 'session-prep',
        title: 'Session preparation',
        description: 'Prepare notes for your next therapy session. therapist can see these',
        time: '5 min',
        component: <SessionPrep />,
      },
      {
        id: 'weekly-reflection',
        title: 'Weekly reflection',
        description: 'Three prompts to close the week with intention',
        time: '5 min',
        component: <WeeklyReflection />,
      },
      {
        id: 'worry-time',
        title: 'Worry time scheduler',
        description: "Contain worry to a set window so it doesn't take over",
        time: '5 min',
        component: <WorryTimeScheduler />,
      },
      {
        id: 'change-readiness',
        title: 'Change readiness',
        description: 'Identify your stage of change and what moves you forward',
        time: '10 min',
        component: <ChangeReadinessWorksheet />,
      },
      {
        id: 'communication-templates',
        title: 'Communication scripts',
        description: 'Ready-made scripts for difficult conversations',
        time: '5 min',
        component: <CommunicationTemplates />,
      },
      {
        id: 'social-confidence',
        title: 'Social confidence tracker',
        description: 'Set and track small social exposure challenges',
        time: '5 min',
        component: <SocialConfidenceTracker />,
      },
    ],
  },
  {
    id: 'quick',
    label: 'Quick support',
    subtitle: 'Under 5 minutes',
    emoji: '⚡',
    info: 'Fast-access tools for moments when you need immediate support. breathing resets, focus timers, and burnout checks.',
    tools: [
      {
        id: 'reset',
        title: '2-minute reset',
        description: 'Quick calm. breathing and grounding combined',
        time: '2 min',
        component: null,
        externalPath: '/emergency-calm',
      },
      {
        id: 'focus-block',
        title: 'Focus block',
        description: 'Pomodoro-style deep work with a distraction log',
        time: 'Pomodoro',
        component: <FocusBlockScheduler />,
      },
      {
        id: 'burnout-check',
        title: 'Burnout diagnostic',
        description: 'Measure burnout across 3 clinical dimensions',
        time: '5 min',
        component: <BurnoutDiagnostic />,
      },
    ],
  },
  {
    id: 'assessments',
    label: 'Clinical assessments',
    subtitle: 'Validated mental health screenings',
    emoji: '🩺',
    info: 'Standardised, clinically validated assessments (PHQ-9, GAD-7, CORE-10 and more) to measure your mental health over time.',
    tools: [
      {
        id: 'phq9',
        title: 'PHQ-9. Depression',
        description: 'Gold-standard 9-item depression severity screening',
        time: '2–3 min',
        component: null,
        externalPath: '/assessment/phq9',
      },
      {
        id: 'gad7',
        title: 'GAD-7. Anxiety',
        description: 'Validated 7-item anxiety severity measure',
        time: '2 min',
        component: null,
        externalPath: '/assessment/gad7',
      },
      {
        id: 'who5',
        title: 'WHO-5. Wellbeing',
        description: 'Positive wellbeing index. higher scores = better',
        time: '2 min',
        component: null,
        externalPath: '/assessment/who5',
      },
      {
        id: 'dass21',
        title: 'DASS-21. Depression, Anxiety & Stress',
        description: 'Three subscales in one comprehensive assessment',
        time: '5 min',
        component: null,
        externalPath: '/assessment/dass21',
      },
      {
        id: 'core10',
        title: 'CORE-10. Psychological distress',
        description: 'BACP-aligned distress measure widely used in UK therapy',
        time: '3 min',
        component: null,
        externalPath: '/assessment/core10',
      },
      {
        id: 'ors',
        title: 'ORS. Outcome Rating Scale',
        description: 'Quick 4-item session outcome measure (start of session)',
        time: '1 min',
        component: null,
        externalPath: '/assessment/ors',
      },
      {
        id: 'srs',
        title: 'SRS. Session Rating Scale',
        description: 'Quick 4-item therapeutic alliance measure (end of session)',
        time: '1 min',
        component: null,
        externalPath: '/assessment/srs',
      },
      {
        id: 'assessment-history',
        title: 'View assessment history',
        description: 'Review past scores and track your progress over time',
        time: '',
        component: null,
        externalPath: '/assessment/history',
      },
    ],
  },
];

// ─── Therapist-assigned tools block ────────────────────────────────────────
interface Assignment {
  id: string;
  title: string;
  instructions: string | null;
  assignment_type: string;
  status: string;
}

function TherapistAssignedSection({ onOpen }: { onOpen: (assignment: Assignment) => void }) {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<Assignment[]>([]);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('therapist_assignments')
      .select('id, title, instructions, assignment_type, status')
      .eq('client_id', user.id)
      .neq('status', 'completed')
      .limit(5)
      .then(({ data }) => {
        if (data) setAssignments(data as Assignment[]);
      });
  }, [user]);

  if (!assignments.length) return null;

  return (
    <div className="mb-6">
      <div className="flex items-center gap-2 mb-3">
        <Star className="h-4 w-4 text-primary" />
        <h3 className="text-sm font-semibold text-foreground uppercase tracking-wide">From your therapist</h3>
      </div>
      <div className="space-y-2">
        {assignments.map((a) => (
          <button
            key={a.id}
            onClick={() => onOpen(a)}
            className="w-full text-left bg-primary/5 border border-primary/20 rounded-xl px-4 py-3 hover:bg-primary/10 transition-colors"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground leading-tight">{a.title}</p>
                {a.instructions && (
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.instructions}</p>
                )}
              </div>
              <Badge variant="secondary" className="shrink-0 text-xs capitalize">{a.assignment_type}</Badge>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * A flat, searchable index of every evidence-based exercise, used by the
 * Toolkit finder so a person can describe what is happening and get only
 * the exercises that match.
 */
export const TOOL_INDEX = SECTIONS.flatMap((section) =>
  section.tools.map((tool) => ({
    id: tool.id,
    title: tool.title,
    detail: tool.description,
    meta: `${tool.time} · ${section.label}`,
    text: `${tool.title} ${tool.description} ${section.label} ${section.subtitle} ${section.info}`,
  })),
);

// ─── Tool card ───────────────────────────────────────────────────────────────
function ToolCard({ tool, onClick }: { tool: ToolDef; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-card border border-border/50 rounded-2xl px-5 py-4 hover:border-primary/30 hover:bg-primary/5 transition-colors group"
    >
      <div className="flex items-center gap-4">
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10" aria-hidden>
          <span className="absolute inset-0 rounded-full bg-primary/20 animate-[toolkit-breathe_4s_ease-in-out_infinite] motion-reduce:animate-none" />
          <span className="h-4 w-4 rounded-full bg-primary/70" />
        </span>
        <div className="min-w-0 flex-1">
          <span className="inline-block rounded-full bg-secondary px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-secondary-foreground">
            Exercise
          </span>
          <p className="mt-1.5 text-sm font-semibold text-foreground leading-tight group-hover:text-primary transition-colors">
            {tool.title}
          </p>
          <p className="text-xs text-muted-foreground mt-1 leading-snug line-clamp-2">{tool.description}</p>
          <span className="mt-2 inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Clock className="h-3 w-3" /> {tool.time}
          </span>
        </div>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary transition-colors" />
      </div>
    </button>
  );
}

// ─── Main hub ────────────────────────────────────────────────────────────────
export function AllToolsHub({ onActiveChange }: { onActiveChange?: (active: boolean) => void } = {}) {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  const [therapistAssignment, setTherapistAssignment] = useState<Assignment | null>(null);

  // Deep link straight into a tool: /tools?tool=behaviour-log
  const requestedTool = searchParams.get('tool');
  useEffect(() => {
    if (!requestedTool) return;
    const section = SECTIONS.find((s) => s.tools.some((tl) => tl.id === requestedTool));
    if (section) {
      setActiveSectionId(section.id);
      setActiveToolId(requestedTool);
    }
    const next = new URLSearchParams(searchParams);
    next.delete('tool');
    setSearchParams(next, { replace: true });
  }, [requestedTool]);

  useEffect(() => {
    if (activeSectionId || activeToolId) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [activeSectionId, activeToolId]);

  // Let the page around the hub know a tool is open, so the finder and the
  // section switcher can step out of the way instead of sitting above it.
  useEffect(() => {
    onActiveChange?.(Boolean(activeSectionId || activeToolId || therapistAssignment));
  }, [activeSectionId, activeToolId, therapistAssignment, onActiveChange]);

  const activeSection = SECTIONS.find((s) => s.id === activeSectionId);
  const activeTool = activeSection?.tools.find((t) => t.id === activeToolId);

  // Therapist assignment detail view
  if (therapistAssignment) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setTherapistAssignment(null)}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> Back
        </Button>
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
          <div className="flex items-center gap-2 mb-1">
            <Star className="h-4 w-4 text-primary" />
            <span className="text-xs text-primary font-medium uppercase tracking-wide">From your therapist</span>
          </div>
          <h3 className="font-semibold text-foreground">{therapistAssignment.title}</h3>
          {therapistAssignment.instructions && (
            <p className="text-sm text-muted-foreground mt-1">{therapistAssignment.instructions}</p>
          )}
        </div>
      </div>
    );
  }

  // Tool view
  if (activeTool && activeSection) {
    if (activeTool.externalPath) {
      navigate(activeTool.externalPath);
      return null;
    }
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveToolId(null)}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> {activeSection.label}
        </Button>
        {activeTool.component}
      </div>
    );
  }

  // Section view
  if (activeSection) {
    return (
      <div className="space-y-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveSectionId(null)}
          className="text-muted-foreground -ml-1"
        >
          <ArrowLeft className="h-3.5 w-3.5 mr-1" /> All exercises
        </Button>
        <div className="mb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-foreground flex items-center gap-2">
              <span>{activeSection.emoji}</span> {activeSection.label}
            </h3>
            <FeatureInfo info={activeSection.info} />
          </div>
          <p className="text-xs text-muted-foreground mt-0.5">{activeSection.subtitle}</p>
        </div>
        <div className="space-y-4">
          {activeSection.tools.map((tool) => (
            <ToolCard
              key={tool.id}
              tool={tool}
              onClick={() => setActiveToolId(tool.id)}
            />
          ))}
        </div>
      </div>
    );
  }

  // Hub overview
  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs text-muted-foreground">Evidence-based exercises used between sessions</p>
      </div>

      {/* Therapist-assigned tools */}
      <TherapistAssignedSection onOpen={setTherapistAssignment} />

      {/* Section pills */}
      <div className="space-y-3">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            onClick={() => setActiveSectionId(section.id)}
            className="w-full text-left bg-card border border-border/50 rounded-2xl px-5 py-4 hover:border-primary/30 hover:bg-primary/5 transition-colors group"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-xl leading-none">{section.emoji}</span>
                <div>
                  <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
                    {section.label}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{section.subtitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Badge variant="secondary" className="h-5 px-1.5 text-xs">
                  {section.tools.length}
                </Badge>
                <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
