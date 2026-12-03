import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { ToolHowToCard } from '@/components/tools/ToolHowToCard';

const STYLES = [
  {
    key: 'secure',
    name: 'Secure',
    emoji: '🌿',
    core: 'Comfortable with closeness and independence',
    traits: ['Trusts others and themselves', 'Communicates needs openly', 'Handles conflict constructively', 'Can be alone without anxiety'],
    color: 'bg-green-50 border-green-200',
  },
  {
    key: 'anxious',
    name: 'Anxious',
    emoji: '💓',
    core: 'Craves closeness but fears rejection',
    traits: ['Needs frequent reassurance', 'Hyper-aware of partner\'s mood', 'Fear of abandonment', 'May become clingy under stress'],
    color: 'bg-rose-50 border-rose-200',
  },
  {
    key: 'avoidant',
    name: 'Avoidant',
    emoji: '🛡️',
    core: 'Values independence, uncomfortable with vulnerability',
    traits: ['Withdraws when things get close', 'Difficulty expressing emotions', 'Values self-reliance highly', 'May seem distant or dismissive'],
    color: 'bg-blue-50 border-blue-200',
  },
  {
    key: 'disorganised',
    name: 'Disorganised',
    emoji: '🌀',
    core: 'Wants closeness but fears it. Push-pull dynamic',
    traits: ['Unpredictable in relationships', 'Difficulty trusting others', 'May swing between anxious and avoidant', 'Often linked to early trauma'],
    color: 'bg-purple-50 border-purple-200',
  },
];

export function AttachmentStylesGuide() {
  const { t } = useTranslation('tools');
  const [activeStyle, setActiveStyle] = useState<number | null>(null);

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base font-bold">{t('attachmentStylesGuide.title', 'Attachment Styles')}</CardTitle>
          <p className="text-sm text-muted-foreground">
            {t('attachmentStylesGuide.description', 'How you learned to connect in early life shapes your relationship patterns today. Awareness is the first step to change.')}
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          <ToolHowToCard howTo={{
            summary: t('attachmentStylesGuide.howToSummary', 'How you learned to connect early in life shapes your relationship patterns now. Tap each style to see its traits.'),
            steps: t('attachmentStylesGuide.howToSteps', { returnObjects: true, defaultValue: [
              'Tap each attachment style to read its core pattern and traits.',
              "Notice which style(s) sound most like you — most people are a mix depending on the relationship.",
              'Use this as a starting point for self-understanding, not a fixed label.',
            ] }) as string[],
          }} />
          {STYLES.map((s, i) => (
            <button
              key={s.name}
              onClick={() => setActiveStyle(activeStyle === i ? null : i)}
              className={`w-full text-left rounded-xl border p-3 transition-all ${s.color} ${activeStyle === i ? 'ring-2 ring-primary/30' : 'hover:ring-1 hover:ring-primary/20'}`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{s.emoji}</span>
                <p className="text-sm font-bold text-foreground">{t(`attachmentStylesGuide.styles.${s.key}.name`, s.name)}</p>
              </div>
              <p className="text-xs text-muted-foreground">{t(`attachmentStylesGuide.styles.${s.key}.core`, s.core)}</p>
              {activeStyle === i && (
                <ul className="mt-2 space-y-1">
                  {(t(`attachmentStylesGuide.styles.${s.key}.traits`, { returnObjects: true, defaultValue: s.traits }) as string[]).map((trait) => (
                    <li key={trait} className="text-xs text-foreground/80 flex items-start gap-1.5">
                      <span className="text-primary mt-0.5">•</span> {trait}
                    </li>
                  ))}
                </ul>
              )}
            </button>
          ))}

          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <div className="flex items-start gap-2">
              <Lightbulb className="h-4 w-4 text-primary mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-foreground">{t('attachmentStylesGuide.keyTakeawayLabel', 'Key takeaway')}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {t('attachmentStylesGuide.keyTakeaway', 'Attachment styles aren\'t fixed. With awareness and practice. Often in therapy. You can develop "earned secure" attachment over time. Most people show a mix of styles depending on context.')}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
