import { Sun, Moon, Clock, Coffee } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from 'react-i18next';

interface TimeAnchorBadgeProps {
  anchor: string;
}

const anchorConfig: Record<string, { icon: any; className: string }> = {
  morning: {
    icon: Sun,
    className: 'bg-amber-500/10 text-amber-600 border-amber-500/20',
  },
  midday: {
    icon: Coffee,
    className: 'bg-blue-500/10 text-blue-600 border-blue-500/20',
  },
  evening: {
    icon: Moon,
    className: 'bg-purple-500/10 text-purple-600 border-purple-500/20',
  },
  anytime: {
    icon: Clock,
    className: 'bg-muted text-muted-foreground border-border',
  },
};

export function TimeAnchorBadge({ anchor }: TimeAnchorBadgeProps) {
  const { t } = useTranslation('tracks');
  const config = anchorConfig[anchor] || anchorConfig.anytime;
  const Icon = config.icon;
  const label = anchorConfig[anchor]
    ? t(`timeAnchorBadge.${anchor}`)
    : t('timeAnchorBadge.anytime');

  return (
    <Badge variant="outline" className={`${config.className} font-normal`}>
      <Icon className="h-3 w-3 mr-1" />
      {label}
    </Badge>
  );
}
