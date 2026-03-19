import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExposureLadder, ThoughtChallenger, WorryTimeScheduler } from './anxiety';
import { BurnoutDiagnostic, EnergyAudit } from './burnout';
import { BehavioralActivationLog } from './depression';
import { RuminationTimer, WorryTree } from './overthinking';
import { BoundaryBuilder, CommunicationTemplates } from './relationships';
import { InnerCriticTranslator } from './self-worth';
import { TIPPSkillTool } from './emotional-regulation';
import { SocialConfidenceTracker } from './social';
import { FocusBlockScheduler } from './focus';
import { ChangeReadinessWorksheet } from './transitions';
import { UrgeSurfingTimer } from './recovery';

interface Tool {
  id: string;
  name: string;
  description: string;
  component: React.ReactNode;
}

interface ToolCategory {
  id: string;
  label: string;
  tools: Tool[];
}

const ALL_CATEGORIES: ToolCategory[] = [
  {
    id: 'anxiety',
    label: 'Anxiety',
    tools: [
      { id: 'exposure-ladder', name: 'Exposure Ladder', description: 'Gradually face fears step-by-step with tracked progress', component: <ExposureLadder /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Examine and reframe anxious thoughts using CBT', component: <ThoughtChallenger /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', description: "Contain worry to a set window so it doesn't take over your day", component: <WorryTimeScheduler /> },
    ],
  },
  {
    id: 'burnout',
    label: 'Burnout',
    tools: [
      { id: 'burnout-diagnostic', name: 'Burnout Diagnostic', description: 'Measure your burnout across 3 clinical dimensions', component: <BurnoutDiagnostic /> },
      { id: 'energy-audit', name: 'Energy Audit', description: 'Map what drains and restores your energy each day', component: <EnergyAudit /> },
    ],
  },
  {
    id: 'depression',
    label: 'Low Mood',
    tools: [
      { id: 'behavioral-activation', name: 'Behavioral Activation Log', description: 'Schedule activities that bring pleasure and mastery', component: <BehavioralActivationLog /> },
    ],
  },
  {
    id: 'overthinking',
    label: 'Overthinking',
    tools: [
      { id: 'worry-tree', name: 'Worry Tree', description: 'Decide if a worry is actionable or needs to be let go', component: <WorryTree /> },
      { id: 'rumination-timer', name: 'Rumination Timer', description: 'Contain rumination to a 10-minute window, then redirect', component: <RuminationTimer /> },
    ],
  },
  {
    id: 'relationships',
    label: 'Relationships',
    tools: [
      { id: 'communication-templates', name: 'Communication Templates', description: 'Ready-made scripts for difficult conversations', component: <CommunicationTemplates /> },
      { id: 'boundary-builder', name: 'Boundary Builder', description: 'Define, practise, and track your personal boundaries', component: <BoundaryBuilder /> },
    ],
  },
  {
    id: 'self-worth',
    label: 'Self-Worth',
    tools: [
      { id: 'inner-critic-translator', name: 'Inner Critic Translator', description: 'Translate harsh self-criticism into self-compassionate language', component: <InnerCriticTranslator /> },
    ],
  },
  {
    id: 'emotional-regulation',
    label: 'Emotional Regulation',
    tools: [
      { id: 'tipp-skill', name: 'TIPP Skill', description: 'DBT physiological technique — reduce overwhelming emotions fast', component: <TIPPSkillTool /> },
    ],
  },
  {
    id: 'social',
    label: 'Social Confidence',
    tools: [
      { id: 'social-confidence', name: 'Social Confidence Tracker', description: 'Set and track small social exposure challenges to build confidence', component: <SocialConfidenceTracker /> },
    ],
  },
  {
    id: 'focus',
    label: 'Focus & Clarity',
    tools: [
      { id: 'focus-block', name: 'Focus Block Scheduler', description: 'Pomodoro-style blocks with a distraction log to protect deep work', component: <FocusBlockScheduler /> },
    ],
  },
  {
    id: 'transitions',
    label: 'Life Transitions',
    tools: [
      { id: 'change-readiness', name: 'Change Readiness Worksheet', description: 'Identify your stage of change and what you need to move forward', component: <ChangeReadinessWorksheet /> },
    ],
  },
  {
    id: 'recovery',
    label: 'Recovery',
    tools: [
      { id: 'urge-surfing', name: 'Urge Surfing Timer', description: '15-minute guided technique to ride out cravings without acting on them', component: <UrgeSurfingTimer /> },
    ],
  },
];

export function AllToolsHub() {
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);

  const activeCategory = ALL_CATEGORIES.find(c => c.id === activeCategoryId);
  const activeTool = activeCategory?.tools.find(t => t.id === activeToolId);

  if (activeTool && activeCategory) {
    return (
      <div className="space-y-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveToolId(null)}
          className="text-muted-foreground"
        >
          ← Back to {activeCategory.label}
        </Button>
        {activeTool.component}
      </div>
    );
  }

  if (activeCategory) {
    return (
      <div className="space-y-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setActiveCategoryId(null)}
          className="text-muted-foreground"
        >
          ← All categories
        </Button>
        <p className="text-sm text-muted-foreground">{activeCategory.label} tools</p>
        <div className="grid gap-2">
          {activeCategory.tools.map(tool => (
            <Button
              key={tool.id}
              variant="outline"
              className="justify-start h-auto py-3 px-4"
              onClick={() => setActiveToolId(tool.id)}
            >
              <div className="text-left">
                <div className="font-medium text-sm">{tool.name}</div>
                <div className="text-xs text-muted-foreground font-normal mt-0.5">{tool.description}</div>
              </div>
            </Button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Browse all therapeutic tools by focus area.</p>
      <div className="flex flex-wrap gap-2">
        {ALL_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategoryId(cat.id)}
            className="group flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-border/60 bg-muted/40 hover:bg-accent hover:border-accent-foreground/20 transition-colors"
          >
            <span className="text-sm font-medium text-foreground group-hover:text-accent-foreground">{cat.label}</span>
            <Badge variant="secondary" className="h-4 px-1.5 text-xs">{cat.tools.length}</Badge>
          </button>
        ))}
      </div>
    </div>
  );
}
