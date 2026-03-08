import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, UserPlus, FileText } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MessageNotificationBell } from '@/components/notifications/MessageNotificationBell';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TherapistHeaderProps {
  onInviteClient?: () => void;
  onNewAssignment?: () => void;
}

export function TherapistHeader({ onInviteClient, onNewAssignment }: TherapistHeaderProps) {
  const { t } = useTranslation('therapist');

  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-base font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <Badge variant="secondary" className="bg-primary/10 text-primary text-xs sm:text-sm shrink-0">
            <span className="hidden sm:inline">{t('header.title')}</span>
            <span className="sm:hidden">Therapist</span>
          </Badge>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <MessageNotificationBell />

          {/* Quick actions dropdown */}
          {(onInviteClient || onNewAssignment) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0" title="Quick actions">
                  <Plus className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44">
                {onInviteClient && (
                  <DropdownMenuItem onClick={onInviteClient}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    {t('clients.inviteClient')}
                  </DropdownMenuItem>
                )}
                {onNewAssignment && (
                  <DropdownMenuItem onClick={onNewAssignment}>
                    <FileText className="h-4 w-4 mr-2" />
                    {t('assignments.create')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">{t('header.backToDashboard')}</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
