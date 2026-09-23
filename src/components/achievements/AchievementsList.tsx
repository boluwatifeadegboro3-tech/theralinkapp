import { useTranslation } from 'react-i18next';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { AchievementBadge } from './AchievementBadge';
import { useAchievements } from '@/hooks/useAchievements';
import { Award } from 'lucide-react';

interface AchievementsListProps {
  showAll?: boolean;
  maxItems?: number;
}

export function AchievementsList({ showAll = true, maxItems }: AchievementsListProps) {
  const { t } = useTranslation('achievements');
  const { achievements, userAchievements, loading, isUnlocked } = useAchievements();

  if (loading) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="animate-pulse text-center text-muted-foreground">
            {t('list.loading')}
          </div>
        </CardContent>
      </Card>
    );
  }

  const displayAchievements = showAll
    ? achievements
    : achievements.filter(a => isUnlocked(a.id));

  const limitedAchievements = maxItems
    ? displayAchievements.slice(0, maxItems)
    : displayAchievements;

  const unlockedCount = userAchievements.length;

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Award className="h-5 w-5 text-primary" />
          {t('title')}
          <span className="text-sm font-normal text-muted-foreground">
            {t('list.countLabel', { unlocked: unlockedCount, total: achievements.length })}
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {limitedAchievements.length === 0 ? (
          <div className="text-center py-6 text-muted-foreground">
            <p>{t('list.noneUnlocked')}</p>
            <p className="text-sm mt-1">{t('list.keepGoing')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {limitedAchievements.map((achievement) => {
              const userAchievement = userAchievements.find(
                ua => ua.achievement_id === achievement.id
              );
              return (
                <AchievementBadge
                  key={achievement.id}
                  name={achievement.name}
                  description={achievement.description}
                  icon={achievement.icon}
                  category={achievement.category}
                  unlocked={!!userAchievement}
                  unlockedAt={userAchievement?.unlocked_at}
                  size="sm"
                />
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
