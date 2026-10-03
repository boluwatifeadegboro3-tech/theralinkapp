import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const ZONES = [
  {
    key: 'hyperarousal',
    name: 'Hyperarousal',
    position: 'Above the window',
    description: 'Too activated. fight/flight mode',
    signs: ['Anxiety, panic, rage', 'Racing thoughts', 'Hypervigilance', 'Difficulty sleeping'],
    color: 'bg-red-100 border-red-300 text-red-800',
    regulation: 'Grounding, slow breathing, cold water (TIPP)',
  },
  {
    key: 'windowOfTolerance',
    name: 'Window of Tolerance',
    position: 'Optimal zone',
    description: 'Regulated. able to think, feel, and function',
    signs: ['Can process emotions', 'Thinking clearly', 'Connected to body', 'Present in the moment'],
    color: 'bg-green-100 border-green-300 text-green-800',
    regulation: 'This is where you want to be. the goal of regulation skills',
  },
  {
    key: 'hypoarousal',
    name: 'Hypoarousal',
    position: 'Below the window',
    description: 'Shutdown. freeze/collapse mode',
    signs: ['Numbness, flatness', 'Disconnection, dissociation', 'Feeling "foggy"', 'Lack of energy or motivation'],
    color: 'bg-blue-100 border-blue-300 text-blue-800',
    regulation: 'Movement, sensory stimulation, temperature change',
  },
];

export function WindowOfToleranceExplainer() {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{t('windowOfToleranceExplainer.title', 'The Window of Tolerance')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('windowOfToleranceExplainer.description', 'Your nervous system has a "window" where you can cope with stress. Outside this window, you become dysregulated.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <ToolHowToCard howTo={{
            summary: t('windowOfToleranceExplainer.howToSummary', 'Your nervous system has a zone where you can cope well with stress. Read each zone to recognize when you have left it and what helps you return.'),
            steps: t('windowOfToleranceExplainer.howToSteps', { returnObjects: true, defaultValue: [
              'Read through all three zones to understand the full range.',
              "Notice which zone you're in right now.",
              'Try the suggested regulation technique for that zone to help you return to your window.',
            ] }) as string[],
          }} />
          {/* Visual zones */}
          {ZONES.map((zone) => (
            <div key={zone.name} className={`rounded-xl border-2 p-4 ${zone.color}`}>
              <div className="flex items-center justify-between mb-1">
                <p className="text-sm font-bold">{t(`windowOfToleranceExplainer.zones.${zone.key}.name`, zone.name)}</p>
                <span className="text-xs opacity-70">{t(`windowOfToleranceExplainer.zones.${zone.key}.position`, zone.position)}</span>
              </div>
              <p className="text-xs mb-2">{t(`windowOfToleranceExplainer.zones.${zone.key}.description`, zone.description)}</p>
              <div className="grid grid-cols-2 gap-1">
                {(t(`windowOfToleranceExplainer.zones.${zone.key}.signs`, { returnObjects: true, defaultValue: zone.signs }) as string[]).map((sign) => (
                  <p key={sign} className="text-xs opacity-80">• {sign}</p>
                ))}
              </div>
              <div className="mt-2 pt-2 border-t border-current/10">
                <p className="text-xs font-medium">↳ {t(`windowOfToleranceExplainer.zones.${zone.key}.regulation`, zone.regulation)}</p>
              </div>
            </div>
          ))}

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{t('windowOfToleranceExplainer.keyTakeawayLabel', 'Key takeaway')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('windowOfToleranceExplainer.keyTakeaway', "Trauma, stress, and sleep deprivation all narrow your window. Therapy, regulation skills, and self care widen it. The goal isn't to never leave your window. it's to get back faster.")}
                </p>
              </div>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/emergency-calm')}>
            {t('windowOfToleranceExplainer.tryBreathing', 'Try breathing & grounding exercises →')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
