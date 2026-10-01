import { Search } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { RoleFilterBar } from './RoleFilterBar';
import { UserCard } from './UserCard';
import type { Profile, RoleFilter, RoleCounts } from './types';
import { useTranslation } from 'react-i18next';

interface UsersTabProps {
  profiles: Profile[];
  filteredProfiles: Profile[];
  searchTerm: string;
  roleFilter: RoleFilter;
  roleCounts: RoleCounts;
  getUserRole: (userId: string) => string;
  getUserHasGrant: (userId: string) => boolean;
  onSearchChange: (term: string) => void;
  onFilterChange: (filter: RoleFilter) => void;
  onRoleChange: (userId: string, newRole: string) => void;
  onAddStrike: (userId: string, currentStrikes: number) => void;
  onDeleteAccount?: (userId: string) => void;
  onGrantPremium: (userId: string, note: string, expiresAt: string | null) => void;
  onRevokePremium: (userId: string) => void;
  onModerationChange?: () => void;
  /** True while the initial fetch is still in flight - shows row
      skeletons instead of claiming "no users found" before data arrives. */
  loading?: boolean;
}

export function UsersTab({
  profiles,
  filteredProfiles,
  searchTerm,
  roleFilter,
  roleCounts,
  getUserRole,
  getUserHasGrant,
  onSearchChange,
  onFilterChange,
  onRoleChange,
  onAddStrike,
  onDeleteAccount,
  onGrantPremium,
  onRevokePremium,
  onModerationChange,
  loading,
}: UsersTabProps) {

  const { t } = useTranslation('admin');

  return (
    <Card>
      <CardHeader>
        <CardTitle>{t('users.title')}</CardTitle>
        <CardDescription>
          {t('usersTab.description')}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder={t('usersTab.searchPlaceholder')}
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9"
            />
          </div>
          <RoleFilterBar 
            roleFilter={roleFilter}
            roleCounts={roleCounts}
            onFilterChange={onFilterChange}
          />
        </div>

        {/* User count */}
        <p className="text-sm text-muted-foreground">
          {t('usersTab.showingCount', { filtered: filteredProfiles.length, total: profiles.length })}
        </p>

        {/* User list */}
        <div className="space-y-3">
          {loading && profiles.length === 0 ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-16 rounded-lg bg-muted animate-pulse" aria-hidden />
            ))
          ) : (
            <>
              {filteredProfiles.map((profile) => (
                <UserCard
                  key={profile.id}
                  profile={profile}
                  role={getUserRole(profile.id)}
                  hasGrant={getUserHasGrant(profile.id)}
                  onRoleChange={onRoleChange}
                  onAddStrike={onAddStrike}
                  onDeleteAccount={onDeleteAccount}
                  onGrantPremium={onGrantPremium}
                  onRevokePremium={onRevokePremium}
                  onModerationChange={onModerationChange}
                />
              ))}
              {filteredProfiles.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  {t('usersTab.noUsersFound')}
                </p>
              )}
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
