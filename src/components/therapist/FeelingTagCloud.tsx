import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Cloud } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatFeelingTag } from '@/lib/checkin/tagLabels';

interface FeelingTagCloudProps {
  feelingTags: string[];
}

export const FeelingTagCloud = ({ feelingTags }: FeelingTagCloudProps) => {
  const { t } = useTranslation('therapist');
  const tagCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    feelingTags.forEach(tag => {
      counts[tag] = (counts[tag] || 0) + 1;
    });
    
    // Sort by count descending
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 15); // Top 15 tags
  }, [feelingTags]);

  const maxCount = tagCounts.length > 0 ? tagCounts[0][1] : 1;

  const getTagSize = (count: number) => {
    const ratio = count / maxCount;
    if (ratio >= 0.8) return 'text-lg font-bold';
    if (ratio >= 0.5) return 'text-base font-semibold';
    if (ratio >= 0.3) return 'text-sm font-medium';
    return 'text-xs';
  };

  const getTagVariant = (count: number): 'default' | 'secondary' | 'outline' => {
    const ratio = count / maxCount;
    if (ratio >= 0.6) return 'default';
    if (ratio >= 0.3) return 'secondary';
    return 'outline';
  };

  if (tagCounts.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Cloud className="h-5 w-5 text-primary" />
            {t('feelingTagCloud.title')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            {t('feelingTagCloud.noData')}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Cloud className="h-5 w-5 text-primary" />
          {t('feelingTagCloud.title')}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-wrap gap-2 justify-center">
          {tagCounts.map(([tag, count]) => (
            <Badge
              key={tag}
              variant={getTagVariant(count)}
              className={`${getTagSize(count)} cursor-default transition-transform hover:scale-105`}
            >
              {formatFeelingTag(t, tag)}
              <span className="ml-1.5 opacity-60">×{count}</span>
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
