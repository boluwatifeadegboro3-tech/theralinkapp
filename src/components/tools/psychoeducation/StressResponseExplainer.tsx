import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const RESPONSES = [
  {
    key: 'fight',
    name: 'Fight',
    emoji: '👊',
    description: 'Confrontation, anger, aggression, feeling the need to control',
    signs: ['Clenched jaw or fists', 'Raised voice', 'Urge to argue', 'Feeling "fired up"'],
    color: 'bg-red-50 border-red-200',
  },
  {
    key: 'flight',
    name: 'Flight',
    emoji: '🏃',
    description: 'Escape, avoidance, restlessness, urge to leave',
    signs: ['Restless legs', 'Difficulty sitting still', 'Urge to run away', 'Avoiding situations'],
    color: 'bg-orange-50 border-orange-200',
  },
  {
    key: 'freeze',
    name: 'Freeze',
    emoji: '🧊',
    description: 'Shutdown, numbness, dissociation, feeling stuck',
    signs: ['Feeling "blank"', 'Unable to move or speak', 'Zoning out', 'Feeling detached'],
    color: 'bg-blue-50 border-blue-200',
  },
  {
    key: 'fawn',
    name: 'Fawn',
    emoji: '🤝',
    description: 'People-pleasing, over-accommodating, suppressing own needs',
    signs: ['Agreeing to avoid conflict', 'Difficulty saying no', 'Prioritising others\' feelings', 'Losing sense of self'],
    color: 'bg-green-50 border-green-200',
  },
];

export function StressResponseExplainer() {
  const { t } = useTranslation('tools');
  const navigate = useNavigate();
  const [activeResponse, setActiveResponse] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{t('stressResponseExplainer.title', 'The Stress Response')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('stressResponseExplainer.description', 'Your nervous system has four automatic responses to perceived threat. None are "wrong". they\'re survival strategies.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <ToolHowToCard howTo={{
            summary: t('stressResponseExplainer.howToSummary', 'Your nervous system has four automatic responses to perceived threat. Tap each one to see its signs and learn which one you default to.'),
            steps: t('stressResponseExplainer.howToSteps', { returnObjects: true, defaultValue: [
              'Tap each response to see its signs.',
              'Notice which one feels most familiar to you under stress.',
              'Try the TIPP skill below next time you notice yourself in one of these responses.',
            ] }) as string[],
          }} />
          <div className="grid grid-cols-2 gap-2">
            {RESPONSES.map((r, i) => (
              <button
                key={r.name}
                onClick={() => setActiveResponse(activeResponse === i ? null : i)}
                className={`text-left rounded-xl border p-3 transition-all ${r.color} ${activeResponse === i ? 'ring-2 ring-primary/30' : 'hover:ring-1 hover:ring-primary/20'}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-lg">{r.emoji}</span>
                  <p className="text-sm font-bold text-foreground">{t(`stressResponseExplainer.responses.${r.key}.name`, r.name)}</p>
                </div>
                <p className="text-xs text-muted-foreground leading-snug">{t(`stressResponseExplainer.responses.${r.key}.description`, r.description)}</p>
              </button>
            ))}
          </div>

          {activeResponse !== null && (
            <div className="bg-muted/50 rounded-xl p-3 space-y-1.5 animate-in fade-in-0 slide-in-from-top-2">
              <p className="text-xs font-semibold text-foreground">
                {t('stressResponseExplainer.signsOf', 'Signs of {{name}} response:', { name: t(`stressResponseExplainer.responses.${RESPONSES[activeResponse].key}.name`, RESPONSES[activeResponse].name) })}
              </p>
              <ul className="space-y-1">
                {(t(`stressResponseExplainer.responses.${RESPONSES[activeResponse].key}.signs`, { returnObjects: true, defaultValue: RESPONSES[activeResponse].signs }) as string[]).map((sign) => (
                  <li key={sign} className="text-xs text-muted-foreground flex items-start gap-1.5">
                    <span className="text-primary mt-0.5">•</span> {sign}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{t('stressResponseExplainer.keyTakeawayLabel', 'Key takeaway')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('stressResponseExplainer.keyTakeaway', 'These responses are automatic. Your body is trying to protect you. Learning to recognise which response you default to helps you choose a more intentional reaction.')}
                </p>
              </div>
            </div>
          </div>

          <Button variant="outline" size="sm" className="w-full" onClick={() => navigate('/tools?tool=tipp')}>
            {t('stressResponseExplainer.tryTipp', 'Try the TIPP Skill for regulation →')}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
