import { Users, CheckCircle2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { COMMUNITY_RULES } from './types';

export function CommunityRulesCard() {
  const { t } = useTranslation('circles');

  return (
    <Card className="mb-6 border-primary/20 bg-primary/5">
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Users className="h-4 w-4 text-primary" />
          {t('communityRulesCard.title', 'Community Rules')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-1 text-sm text-muted-foreground">
          {COMMUNITY_RULES.map((rule, i) => (
            <li key={i} className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
              {t(`communityRulesCard.rules.${i}`, rule)}
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
