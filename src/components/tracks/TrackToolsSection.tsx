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
import { useTranslation } from 'react-i18next';
import type { TFunction } from 'i18next';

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
const getToolsForTrack = (trackName: string, t: TFunction): Tool[] => {
  const lowerName = trackName.toLowerCase();
  const tool = (category: string, id: string, key: string, component: React.ReactNode): Tool => ({
    id,
    name: t(`trackToolsSection.categories.${category}.${key}.name`),
    description: t(`trackToolsSection.categories.${category}.${key}.description`),
    component,
  });

  if (lowerName.includes('anxiety')) {
    return [
      tool('anxiety', 'exposure-ladder', 'exposureLadder', <ExposureLadder />),
      tool('anxiety', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
      tool('anxiety', 'worry-time', 'worryTime', <WorryTimeScheduler />),
    ];
  }

  if (lowerName.includes('burnout') || lowerName.includes('fatigue')) {
    return [
      tool('burnout', 'burnout-diagnostic', 'burnoutDiagnostic', <BurnoutDiagnostic />),
      tool('burnout', 'energy-audit', 'energyAudit', <EnergyAudit />),
    ];
  }

  if (lowerName.includes('depression') || lowerName.includes('low mood')) {
    return [
      tool('depression', 'behavioral-activation', 'behavioralActivation', <BehavioralActivationLog />),
      tool('depression', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
    ];
  }

  if (lowerName.includes('overthinking') || lowerName.includes('rumination')) {
    return [
      tool('overthinking', 'worry-tree', 'worryTree', <WorryTree />),
      tool('overthinking', 'rumination-timer', 'ruminationTimer', <RuminationTimer />),
      tool('overthinking', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
    ];
  }

  if (lowerName.includes('stress')) {
    return [
      tool('stress', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
      tool('stress', 'worry-time', 'worryTime', <WorryTimeScheduler />),
      tool('stress', 'energy-audit', 'energyAudit', <EnergyAudit />),
    ];
  }

  if (lowerName.includes('relationship') || lowerName.includes('conflict')) {
    return [
      tool('relationships', 'communication-templates', 'communicationTemplates', <CommunicationTemplates />),
      tool('relationships', 'boundary-builder', 'boundaryBuilder', <BoundaryBuilder />),
    ];
  }

  if (lowerName.includes('self-worth') || lowerName.includes('confidence') || lowerName.includes('self-esteem')) {
    return [
      tool('selfWorth', 'inner-critic-translator', 'innerCriticTranslator', <InnerCriticTranslator />),
      tool('selfWorth', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
    ];
  }

  // Emotional Regulation
  if (lowerName.includes('emotional regulation') || lowerName.includes('emotion')) {
    return [
      tool('emotionalRegulation', 'tipp-skill', 'tippSkill', <TIPPSkillTool />),
      tool('emotionalRegulation', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
      tool('emotionalRegulation', 'rumination-timer', 'ruminationTimer', <RuminationTimer />),
    ];
  }

  // Loneliness & Social Confidence
  if (lowerName.includes('loneliness') || lowerName.includes('social')) {
    return [
      tool('social', 'social-confidence', 'socialConfidence', <SocialConfidenceTracker />),
      tool('social', 'inner-critic-translator', 'innerCriticTranslator', <InnerCriticTranslator />),
      tool('social', 'communication-templates', 'communicationTemplates', <CommunicationTemplates />),
    ];
  }

  // Focus, Discipline & Mental Clarity
  if (lowerName.includes('focus') || lowerName.includes('discipline') || lowerName.includes('clarity')) {
    return [
      tool('focus', 'focus-block', 'focusBlock', <FocusBlockScheduler />),
      tool('focus', 'rumination-timer', 'ruminationTimer', <RuminationTimer />),
      tool('focus', 'worry-time', 'worryTime', <WorryTimeScheduler />),
    ];
  }

  // Life Transitions & Uncertainty
  if (lowerName.includes('transition') || lowerName.includes('uncertainty') || lowerName.includes('change')) {
    return [
      tool('transitions', 'change-readiness', 'changeReadiness', <ChangeReadinessWorksheet />),
      tool('transitions', 'worry-tree', 'worryTree', <WorryTree />),
      tool('transitions', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
    ];
  }

  // Addiction Recovery
  if (lowerName.includes('addiction') || lowerName.includes('regaining control') || lowerName.includes('habit')) {
    return [
      tool('addiction', 'urge-surfing', 'urgeSurfing', <UrgeSurfingTimer />),
      tool('addiction', 'behavioral-activation', 'behavioralActivation', <BehavioralActivationLog />),
      tool('addiction', 'thought-challenger', 'thoughtChallenger', <ThoughtChallenger />),
    ];
  }

  // Default - no specialized tools yet
  return [];
};

export function TrackToolsSection({ trackName }: TrackToolsSectionProps) {
  const { t } = useTranslation('tracks');
  const [isOpen, setIsOpen] = useState(false);
  const [activeToolId, setActiveToolId] = useState<string | null>(null);

  const tools = getToolsForTrack(trackName, t);
  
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
                <span>{t('trackToolsSection.title')}</span>
                <span className="text-sm font-normal text-muted-foreground">
                  {t('trackToolsSection.availableCount', { count: tools.length })}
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
                  {t('trackToolsSection.backToTools')}
                </Button>
                {activeTool.component}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground mb-4">
                  {t('trackToolsSection.intro')}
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
