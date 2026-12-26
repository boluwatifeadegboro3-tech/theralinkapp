import { AlertTriangle, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import type { RiskFlag } from './types';
import { useTranslation } from 'react-i18next';
import { useSay } from '@/i18n/plain';
import { dateLanguage } from '@/lib/dateFormat';

interface RiskFlagCardProps {
  flag: RiskFlag;
  resolvingFlagId: string | null;
  resolveNotes: string;
  loading: boolean;
  onResolve: (flagId: string) => void;
  onSetResolvingId: (id: string | null) => void;
  onSetResolveNotes: (notes: string) => void;
}

export function RiskFlagCard({
  flag,
  resolvingFlagId,
  resolveNotes,
  loading,
  onResolve,
  onSetResolvingId,
  onSetResolveNotes,
}: RiskFlagCardProps) {
  const say = useSay();
  const { t } = useTranslation('moderator');

  return (
    <Card className="border-destructive/30">
      <CardContent className="pt-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="h-4 w-4 text-destructive" />
              <span className="font-medium text-foreground">{t('flags.cardLabel')}</span>
            </div>
            <p className="text-sm text-muted-foreground mb-2">{flag.reason}</p>
            <p className="text-xs text-muted-foreground">
              {t('flags.userMeta', { id: flag.user_id.slice(0, 8), date: new Date(flag.created_at).toLocaleDateString(dateLanguage()) })}
            </p>
            {flag.has_therapist && <p className="mt-2 text-sm text-foreground">{say('Their therapist looks after this one.')}</p>}
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="destructive">{t('flags.active')}</Badge>
            {!flag.has_therapist && <Dialog open={resolvingFlagId === flag.id} onOpenChange={(open) => !open && onSetResolvingId(null)}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSetResolvingId(flag.id)}
                >
                  <Check className="h-4 w-4 mr-1" />
                  {t('flags.resolve')}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-sm">
                <DialogHeader>
                  <DialogTitle>{t('flags.resolveDialogTitle')}</DialogTitle>
                  <DialogDescription>
                    {t('flags.resolveDialogDescription')}
                  </DialogDescription>
                </DialogHeader>
                <Textarea
                  placeholder={t('flags.notesPlaceholder')}
                  value={resolveNotes}
                  onChange={(e) => onSetResolveNotes(e.target.value)}
                />
                <DialogFooter>
                  <Button variant="outline" onClick={() => onSetResolvingId(null)}>
                    {t('flags.cancel')}
                  </Button>
                  <Button
                    variant="hero"
                    onClick={() => onResolve(flag.id)}
                    disabled={loading}
                  >
                    {loading ? t('flags.resolving') : t('flags.markResolved')}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
