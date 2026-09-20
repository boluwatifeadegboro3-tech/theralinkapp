import { Button } from '@/components/ui/button';
import type { RoleFilter, RoleCounts } from './types';
import { useTranslation } from 'react-i18next';

interface RoleFilterBarProps {
  roleFilter: RoleFilter;
  roleCounts: RoleCounts;
  onFilterChange: (filter: RoleFilter) => void;
}

export function RoleFilterBar({ roleFilter, roleCounts, onFilterChange }: RoleFilterBarProps) {
  const { t } = useTranslation('admin');

  return (
    <div className="flex gap-2 flex-wrap">
      <Button
        variant={roleFilter === 'all' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('all')}
      >
        {t('roleFilterBar.all', { count: roleCounts.all })}
      </Button>
      <Button
        variant={roleFilter === 'user' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('user')}
      >
        {t('roleFilterBar.users', { count: roleCounts.user })}
      </Button>
      <Button
        variant={roleFilter === 'moderator' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('moderator')}
      >
        {t('roleFilterBar.mods', { count: roleCounts.moderator })}
      </Button>
      <Button
        variant={roleFilter === 'therapist' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('therapist')}
        className={roleFilter === 'therapist' ? 'bg-cyan-600 hover:bg-cyan-700' : ''}
      >
        {t('roleFilterBar.therapists', { count: roleCounts.therapist })}
      </Button>
      <Button
        variant={roleFilter === 'enterprise_admin' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('enterprise_admin')}
        className={roleFilter === 'enterprise_admin' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
      >
        {t('roleFilterBar.enterprise', { count: roleCounts.enterprise_admin })}
      </Button>
      <Button
        variant={roleFilter === 'partner' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('partner')}
        className={roleFilter === 'partner' ? 'bg-purple-600 hover:bg-purple-700' : ''}
      >
        {t('roleFilterBar.partners', { count: roleCounts.partner })}
      </Button>
      <Button
        variant={roleFilter === 'admin' ? 'default' : 'outline'}
        size="sm"
        onClick={() => onFilterChange('admin')}
      >
        {t('roleFilterBar.admins', { count: roleCounts.admin })}
      </Button>
    </div>
  );
}
