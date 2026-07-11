import { useState } from 'react';
import { Wrench, ChevronDown, ChevronUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ExposureLadder, ThoughtChallenger, WorryTimeScheduler } from '@/components/tools/anxiety';
import { BurnoutDiagnostic, EnergyAudit } from '@/components/tools/burnout';
import { BehavioralActivationLog } from '@/components/tools/depression';
import { RuminationTimer, WorryTree } from '@/components/tools/overthinking';
import { BoundaryBuilder, CommunicationTemplates } from '@/components/tools/relationships';
import { InnerCriticTranslator } from '@/components/tools/self-worth';
import { TIPPSkillTool } from '@/components/tools/emotional-regulation';
import { SocialConfidenceTracker } from '@/components/tools/social';
import { FocusBlockScheduler } from '@/components/tools/focus';
import { ChangeReadinessWorksheet } from '@/components/tools/transitions';
import { UrgeSurfingTimer } from '@/components/tools/recovery';

interface TrackToolsSectionProps {
  trackName: string;
}

interface Tool {
  id: string;
  name: string;
  description: string;
  component: React.ReactNode;
}

// Map track names to their available tools
const getToolsForTrack = (trackName: string): Tool[] => {
  const lowerName = trackName.toLowerCase();
  
  if (lowerName.includes('anxiety')) {
    return [
      { id: 'exposure-ladder', name: 'Exposure Ladder', description: 'Gradually face fears step by step with tracked progress', component: <ExposureLadder /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Examine and reframe anxious thoughts using CBT', component: <ThoughtChallenger /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', description: '\'Contain worry to a set window so it doesn\'t take over your day', component: <WorryTimeScheduler /> },
    ];
  }
  
  if (lowerName.includes('burnout') || lowerName.includes('fatigue')) {
    return [
      { id: 'burnout-diagnostic', name: 'Burnout Diagnostic', description: 'Measure your burnout across 3 clinical dimensions', component: <BurnoutDiagnostic /> },
      { id: 'energy-audit', name: 'Energy Audit', description: 'Map what drains and restores your energy each day', component: <EnergyAudit /> },
    ];
  }
  
  if (lowerName.includes('depression') || lowerName.includes('low mood')) {
    return [
      { id: 'behavioral-activation', name: 'Behavioral Activation Log', description: 'Schedule activities that bring pleasure and mastery', component: <BehavioralActivationLog /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Challenge negative automatic thoughts with evidence', component: <ThoughtChallenger /> },
    ];
  }
  
  if (lowerName.includes('overthinking') || lowerName.includes('rumination')) {
    return [
      { id: 'worry-tree', name: 'Worry Tree', description: 'Decide if a worry is actionable or needs to be let go', component: <WorryTree /> },
      { id: 'rumination-timer', name: 'Rumination Timer', description: 'Contain rumination to a 10-minute window, then redirect', component: <RuminationTimer /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Break the loop by examining the evidence for your thoughts', component: <ThoughtChallenger /> },
    ];
  }
  
  if (lowerName.includes('stress')) {
    return [
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Reframe catastrophic or unhelpful stress-driven thoughts', component: <ThoughtChallenger /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', description: 'Contain stress-thinking to a designated window', component: <WorryTimeScheduler /> },
      { id: 'energy-audit', name: 'Energy Audit', description: 'Identify what is draining your energy and restore balance', component: <EnergyAudit /> },
    ];
  }
  
  if (lowerName.includes('relationship') || lowerName.includes('conflict')) {
    return [
      { id: 'communication-templates', name: 'Communication Templates', description: 'Ready-made scripts for difficult conversations', component: <CommunicationTemplates /> },
      { id: 'boundary-builder', name: 'Boundary Builder', description: 'Define, practise, and track your personal boundaries', component: <BoundaryBuilder /> },
    ];
  }
  
  if (lowerName.includes('self-worth') || lowerName.includes('confidence') || lowerName.includes('self-esteem')) {
    return [
      { id: 'inner-critic-translator', name: 'Inner Critic Translator', description: 'Translate harsh self-criticism into self-compassionate language', component: <InnerCriticTranslator /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Challenge the beliefs your inner critic uses against you', component: <ThoughtChallenger /> },
    ];
  }
  
  // Emotional Regulation
  if (lowerName.includes('emotional regulation') || lowerName.includes('emotion')) {
    return [
      { id: 'tipp-skill', name: 'TIPP Skill', description: 'DBT physiological technique. reduce overwhelming emotions fast', component: <TIPPSkillTool /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Examine thoughts that are driving emotional dysregulation', component: <ThoughtChallenger /> },
      { id: 'rumination-timer', name: 'Rumination Timer', description: 'Contain looping emotional thoughts to a time-boxed window', component: <RuminationTimer /> },
    ];
  }
  
  // Loneliness & Social Confidence
  if (lowerName.includes('loneliness') || lowerName.includes('social')) {
    return [
      { id: 'social-confidence', name: 'Social Confidence Tracker', description: 'Set and track small social exposure challenges to build confidence', component: <SocialConfidenceTracker /> },
      { id: 'inner-critic-translator', name: 'Inner Critic Translator', description: 'Address the self-critical voice that makes social situations harder', component: <InnerCriticTranslator /> },
      { id: 'communication-templates', name: 'Communication Templates', description: 'Scripts for starting and maintaining conversations', component: <CommunicationTemplates /> },
    ];
  }
  
  // Focus, Discipline & Mental Clarity
  if (lowerName.includes('focus') || lowerName.includes('discipline') || lowerName.includes('clarity')) {
    return [
      { id: 'focus-block', name: 'Focus Block Scheduler', description: 'Pomodoro-style blocks with a distraction log to protect deep work', component: <FocusBlockScheduler /> },
      { id: 'rumination-timer', name: 'Rumination Timer', description: 'Prevent mental loops from derailing your concentration', component: <RuminationTimer /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', description: '\'Park intrusive worries so they don\'t interrupt focus', component: <WorryTimeScheduler /> },
    ];
  }
  
  // Life Transitions & Uncertainty
  if (lowerName.includes('transition') || lowerName.includes('uncertainty') || lowerName.includes('change')) {
    return [
      { id: 'change-readiness', name: 'Change Readiness Worksheet', description: 'Identify your stage of change and what you need to move forward', component: <ChangeReadinessWorksheet /> },
      { id: 'worry-tree', name: 'Worry Tree', description: 'Separate actionable uncertainty from things outside your control', component: <WorryTree /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Challenge catastrophic thinking about what the change means', component: <ThoughtChallenger /> },
    ];
  }
  
  // Addiction Recovery
  if (lowerName.includes('addiction') || lowerName.includes('regaining control') || lowerName.includes('habit')) {
    return [
      { id: 'urge-surfing', name: 'Urge Surfing Timer', description: '15-minute guided technique to ride out cravings without acting on them', component: <UrgeSurfingTimer /> },
      { id: 'behavioral-activation', name: 'Behavioral Activation Log', description: 'Replace urge-driven behaviour with positive activities', component: <BehavioralActivationLog /> },
      { id: 'thought-challenger', name: 'Thought Challenger', description: 'Challenge the rationalising thoughts that precede a lapse', component: <ThoughtChallenger /> },
    ];
  }
  
  // Default - no specialized tools yet
  return [];
};

export function TrackToolsSection({ trackName }: TrackToolsSectionProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);
  
  const tools = getToolsForTrack(trackName);
  
  // Don't render if no tools available
  if (tools.length === 0) {
    return null;
  }
  
  const activeTool = tools.find(t => t.id === activeToolId);

  return (
    <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <CardHeader className="cursor-pointer hover:bg-accent/50 transition-colors rounded-t-lg">
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wrench className="h-5 w-5 text-primary" />
                <span>Track Tools</span>
                <span className="text-sm font-normal text-muted-foreground">
                  ({tools.length} available)
                </span>
              </div>
              {isOpen ? (
                <ChevronUp className="h-5 w-5 text-muted-foreground" />
              ) : (
                <ChevronDown className="h-5 w-5 text-muted-foreground" />
              )}
            </CardTitle>
          </CardHeader>
        </CollapsibleTrigger>
        
        <CollapsibleContent>
          <CardContent className="pt-0">
            {activeToolId && activeTool ? (
              <div className="space-y-4">
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setActiveToolId(null)}
                  className="mb-2"
                >
                  ← Back to tools
                </Button>
                {activeTool.component}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground mb-4">
                  Specialized tools to support your journey through this track.
                </p>
                <div className="grid gap-2">
                  {tools.map((tool) => (
                    <Button
                      key={tool.id}
                      variant="outline"
                      className="justify-start h-auto py-3 px-4"
                      onClick={() => setActiveToolId(tool.id)}
                    >
                      <div className="text-left">
                        <div className="font-medium">{tool.name}</div>
                        <div className="text-xs text-muted-foreground font-normal mt-0.5">{tool.description}</div>
                      </div>
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </CollapsibleContent>
      </Collapsible>
    </Card>
  );
}
