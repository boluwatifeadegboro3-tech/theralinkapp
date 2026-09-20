import { Card, CardContent } from '@/components/ui/card';
import { StrikeUserCard } from './StrikeUserCard';
import type { ProfileWithStrikes } from './types';
import { useTranslation } from 'react-i18next';

interface StrikesTabProps {
  usersWithStrikes: ProfileWithStrikes[];
  addingStrikeUserId: string | null;
  loading: boolean;
  onAddStrike: (userId: string) => void;
  onSetAddingStrikeId: (id: string | null) => void;
}

export function StrikesTab({
  usersWithStrikes,
  addingStrikeUserId,
  loading,
  onAddStrike,
  onSetAddingStrikeId,
}: StrikesTabProps) {
  const { t } = useTranslation('moderator');

  if (usersWithStrikes.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          {t('strikesTab.noStrikes')}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {usersWithStrikes.map((userProfile) => (
        <StrikeUserCard
          key={userProfile.id}
          userProfile={userProfile}
          addingStrikeUserId={addingStrikeUserId}
          loading={loading}
          onAddStrike={onAddStrike}
          onSetAddingStrikeId={onSetAddingStrikeId}
        />
      ))}
    </div>
  );
}
