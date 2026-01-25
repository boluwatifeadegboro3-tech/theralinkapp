import { Plus } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import type { ProfileWithStrikes } from './types';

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
  return (
    <Card className={userProfile.strikes_count >= 3 ? 'border-destructive/30' : ''}>
      <CardContent className="pt-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-medium text-foreground">
              {userProfile.nickname || 'User'}
            </p>
            <p className="text-xs text-muted-foreground">{userProfile.id.slice(0, 8)}...</p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={userProfile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
              {userProfile.strikes_count} strike{userProfile.strikes_count !== 1 ? 's' : ''}
            </Badge>
            <Dialog open={addingStrikeUserId === userProfile.id} onOpenChange={(open) => !open && onSetAddingStrikeId(null)}>
              <DialogTrigger asChild>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => onSetAddingStrikeId(userProfile.id)}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Strike
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add Strike</DialogTitle>
                  <DialogDescription>
                    Are you sure you want to add a strike to {userProfile.nickname || 'this user'}? 
                    They currently have {userProfile.strikes_count} strike(s).
                  </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <Button variant="outline" onClick={() => onSetAddingStrikeId(null)}>
                    Cancel
                  </Button>
                  <Button 
                    variant="destructive" 
                    onClick={() => onAddStrike(userProfile.id)}
                    disabled={loading}
                  >
                    {loading ? 'Adding...' : 'Add Strike'}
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
