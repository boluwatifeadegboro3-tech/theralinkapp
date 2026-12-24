import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, ChevronDown, ChevronUp } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';
import { useSay } from '@/i18n/plain';

const DISTORTIONS = [
  { name: 'All-or-nothing thinking', example: '"If I\'m not perfect, I\'m a total failure."', fix: 'Look for the middle ground. Most things exist on a spectrum.' },
  { name: 'Catastrophising', example: '"I made a mistake at work. I\'ll definitely get fired."', fix: 'Ask: "What\'s the most likely outcome?" not the worst.' },
  { name: 'Mind reading', example: '"They think I\'m boring and weird."', fix: 'You can\'t read minds. Check the evidence.' },
  { name: 'Fortune telling', example: '"This will definitely go wrong."', fix: 'Predictions aren\'t facts. What\'s happened in similar situations before?' },
  { name: 'Emotional reasoning', example: '"I feel anxious, so something must be dangerous."', fix: 'Feelings aren\'t facts. Anxiety can fire without real danger.' },
  { name: 'Should statements', example: '"I should be over this by now."', fix: 'Replace "should" with "I\'d like to". It\'s gentler and more realistic.' },
  { name: 'Labelling', example: '"I\'m such an idiot."', fix: 'Describe the behaviour, not the person: "I made a mistake."' },
  { name: 'Discounting the positive', example: '"That compliment doesn\'t count; they were just being nice."', fix: 'Would you dismiss a friend\'s achievement the same way?' },
  { name: 'Personalisation', example: '"My friend cancelled, so it must be because of me."', fix: 'Consider all possible explanations, not just self-blame.' },
  { name: 'Mental filter', example: 'Focusing on one negative comment and ignoring ten positive ones.', fix: 'Zoom out. What does the full picture look like?' },
];

export function CognitiveDistortionsGuide() {
  const say = useSay();
  const { t } = useTranslation('tools');
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);
  const howToSteps = t('cognitiveDistortions.howToSteps', { returnObjects: true }) as string[];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{say('10 Common Cognitive Distortions')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {say('Thinking traps that make situations feel worse than they are. Tap each one to learn more.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-2">
          <ToolHowToCard howTo={{
            summary: t('cognitiveDistortions.howToSummary'),
            steps: howToSteps,
          }} />
          {DISTORTIONS.map((d, i) => (
            <button
              key={d.name}
              onClick={() => setExpandedIndex(expandedIndex === i ? null : i)}
              className="w-full text-left border border-border/50 rounded-lg p-3 hover:border-primary/30 transition-all"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold text-foreground">{i + 1}. {say(d.name)}</p>
                {expandedIndex === i ? (
                  <ChevronUp className="h-4 w-4 text-muted-foreground shrink-0" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </div>
              {expandedIndex === i && (
                <div className="mt-2 space-y-2">
                  <div className="bg-muted/50 rounded-md p-2">
                    <p className="text-xs text-muted-foreground italic">{say(d.example)}</p>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <Lightbulb className="h-3.5 w-3.5 text-primary mt-0.5 shrink-0" />
                    <p className="text-xs text-foreground">{say(d.fix)}</p>
                  </div>
                </div>
              )}
            </button>
          ))}

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 mt-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{t('cognitiveDistortions.keyTakeaway')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {say("Everyone uses these thinking traps sometimes. The goal isn't to eliminate them; it's to notice them, so you can choose a more balanced perspective.")}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
