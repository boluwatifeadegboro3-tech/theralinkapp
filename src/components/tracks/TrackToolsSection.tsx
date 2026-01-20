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

interface TrackToolsSectionProps {
  trackName: string;
}

// Map track names to their available tools
const getToolsForTrack = (trackName: string): { id: string; name: string; component: React.ReactNode }[] => {
  const lowerName = trackName.toLowerCase();
  
  if (lowerName.includes('anxiety')) {
    return [
      { id: 'exposure-ladder', name: 'Exposure Ladder', component: <ExposureLadder /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', component: <WorryTimeScheduler /> },
    ];
  }
  
  if (lowerName.includes('burnout') || lowerName.includes('fatigue')) {
    return [
      { id: 'burnout-diagnostic', name: 'Burnout Diagnostic', component: <BurnoutDiagnostic /> },
      { id: 'energy-audit', name: 'Energy Audit', component: <EnergyAudit /> },
    ];
  }
  
  if (lowerName.includes('depression') || lowerName.includes('low mood')) {
    return [
      { id: 'behavioral-activation', name: 'Behavioral Activation Log', component: <BehavioralActivationLog /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
    ];
  }
  
  if (lowerName.includes('overthinking') || lowerName.includes('rumination')) {
    return [
      { id: 'worry-tree', name: 'Worry Tree', component: <WorryTree /> },
      { id: 'rumination-timer', name: 'Rumination Timer', component: <RuminationTimer /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
    ];
  }
  
  if (lowerName.includes('stress')) {
    return [
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', component: <WorryTimeScheduler /> },
    ];
  }
  
  if (lowerName.includes('relationship') || lowerName.includes('conflict')) {
    return [
      { id: 'communication-templates', name: 'Communication Templates', component: <CommunicationTemplates /> },
      { id: 'boundary-builder', name: 'Boundary Builder', component: <BoundaryBuilder /> },
    ];
  }
  
  if (lowerName.includes('self-worth') || lowerName.includes('confidence') || lowerName.includes('self-esteem')) {
    return [
      { id: 'inner-critic-translator', name: 'Inner Critic Translator', component: <InnerCriticTranslator /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
    ];
  }
  
  // Emotional Regulation
  if (lowerName.includes('emotional regulation') || lowerName.includes('emotion')) {
    return [
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
      { id: 'rumination-timer', name: 'Rumination Timer', component: <RuminationTimer /> },
      { id: 'worry-tree', name: 'Worry Tree', component: <WorryTree /> },
    ];
  }
  
  // Loneliness & Social Confidence
  if (lowerName.includes('loneliness') || lowerName.includes('social')) {
    return [
      { id: 'inner-critic-translator', name: 'Inner Critic Translator', component: <InnerCriticTranslator /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
      { id: 'communication-templates', name: 'Communication Templates', component: <CommunicationTemplates /> },
    ];
  }
  
  // Focus, Discipline & Mental Clarity
  if (lowerName.includes('focus') || lowerName.includes('discipline') || lowerName.includes('clarity')) {
    return [
      { id: 'rumination-timer', name: 'Rumination Timer', component: <RuminationTimer /> },
      { id: 'worry-time', name: 'Worry Time Scheduler', component: <WorryTimeScheduler /> },
      { id: 'energy-audit', name: 'Energy Audit', component: <EnergyAudit /> },
    ];
  }
  
  // Life Transitions & Uncertainty
  if (lowerName.includes('transition') || lowerName.includes('uncertainty') || lowerName.includes('change')) {
    return [
      { id: 'worry-tree', name: 'Worry Tree', component: <WorryTree /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
      { id: 'energy-audit', name: 'Energy Audit', component: <EnergyAudit /> },
    ];
  }
  
  // Addiction Recovery
  if (lowerName.includes('addiction') || lowerName.includes('regaining control') || lowerName.includes('habit')) {
    return [
      { id: 'behavioral-activation', name: 'Behavioral Activation Log', component: <BehavioralActivationLog /> },
      { id: 'rumination-timer', name: 'Rumination Timer', component: <RuminationTimer /> },
      { id: 'thought-challenger', name: 'Thought Challenger', component: <ThoughtChallenger /> },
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
