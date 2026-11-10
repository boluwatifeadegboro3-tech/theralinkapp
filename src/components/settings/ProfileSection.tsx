import { useState, useEffect } from 'react';
import { User, Calendar, CheckCircle2, BookOpen, Users } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { format } from '@/lib/dateFormat';
import { useTranslation } from 'react-i18next';

interface Profile {
  email: string;
  nickname: string | null;
  created_at: string | null;
}

interface ProfileSectionProps {
  profile: Profile;
  nickname: string;
  onNicknameChange: (value: string) => void;
  userId: string;
}

interface AccountStats {
  checkInsCount: number;
  modulesCompleted: number;
  circlesJoined: number;
}

export function ProfileSection({ profile, nickname, onNicknameChange, userId }: ProfileSectionProps) {
  const { t } = useTranslation('settings');
  const [stats, setStats] = useState<AccountStats>({
    checkInsCount: 0,
    modulesCompleted: 0,
    circlesJoined: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      const [checkIns, completions, circles] = await Promise.all([
        supabase.from('check_ins').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('module_completions').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('circle_members').select('id', { count: 'exact', head: true }).eq('user_id', userId).eq('status', 'active')
      ]);

      setStats({
        checkInsCount: checkIns.count || 0,
        modulesCompleted: completions.count || 0,
        circlesJoined: circles.count || 0
      });
    };

    fetchStats();
  }, [userId]);

  const memberSince = profile.created_at
    ? format(new Date(profile.created_at), 'MMMM yyyy')
    : t('profile.unknownDate');

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="h-5 w-5 text-primary" />
          {t('profile.title')}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="profile-email">{t('profile.email')}</Label>
          <Input id="profile-email" value={profile.email} disabled className="bg-muted" />
        </div>

        <div className="space-y-2">
          <Label htmlFor="nickname">{t('profile.nicknameLabel')}</Label>
          <Input
            id="nickname"
            value={nickname}
            onChange={(e) => onNicknameChange(e.target.value)}
            placeholder={t('profile.nicknamePlaceholder')}
          />
        </div>

        <div className="pt-4 border-t border-border">
          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
            <Calendar className="h-4 w-4" />
            {t('profile.memberSince', { date: memberSince })}
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-1 mb-1">
                <CheckCircle2 className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats.checkInsCount}</div>
              <div className="text-xs text-muted-foreground">{t('profile.stats.checkIns')}</div>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-1 mb-1">
                <BookOpen className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats.modulesCompleted}</div>
              <div className="text-xs text-muted-foreground">{t('profile.stats.modules')}</div>
            </div>
            <div className="p-3 rounded-lg bg-muted/50">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div className="text-2xl font-bold text-foreground">{stats.circlesJoined}</div>
              <div className="text-xs text-muted-foreground">{t('profile.stats.circles')}</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
