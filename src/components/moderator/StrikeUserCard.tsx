import { Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import type { ProfileWithStrikes } from './types';
import { useTranslation } from 'react-i18next';

interface StrikeUserCardProps {
  userProfile: ProfileWithStrikes;
  addingStrikeUserId: string | null;
  loading: boolean;
  onAddStrike: (userId: string) => void;
  onSetAddingStrikeId: (id: string | null) => void;
}

export function StrikeUserCard({
  userProfile,
  addingStrikeUserId,
  loading,
  onAddStrike,
  onSetAddingStrikeId,
}: StrikeUserCardProps) {
  const { t } = useTranslation('moderator');

  return (
    <Card className={userProfile.strikes_count >= 3 ? 'border-destructive/30' : ''}>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-foreground">
              {userProfile.nickname || t('strikeUserCard.defaultUser')}
            </p>
            <p className="text-xs text-muted-foreground">{userProfile.id.slice(0, 8)}...</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={userProfile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
              {t('strikeUserCard.strikeCount', { count: userProfile.strikes_count })}
            </Badge>
            <Dialog open={addingStrikeUserId === userProfile.id} onOpenChange={(open) => !open && onSetAddingStrikeId(null)}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSetAddingStrikeId(userProfile.id)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  {t('strikeUserCard.addStrike')}
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>{t('strikeUserCard.confirmTitle')}</DialogTitle>
                  <DialogDescription>
                    {t('strikeUserCard.confirmDescription', {
                      name: userProfile.nickname || t('strikeUserCard.defaultUserLower'),
                      count: userProfile.strikes_count,
                    })}
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => onSetAddingStrikeId(null)}>
                    {t('strikeUserCard.cancel')}
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={() => onAddStrike(userProfile.id)}
                    disabled={loading}
                  >
                    {loading ? t('strikeUserCard.adding') : t('strikeUserCard.addStrike')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
