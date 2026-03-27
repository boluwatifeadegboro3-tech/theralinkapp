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
    <header className="border-b border-border/60 bg-background/80 backdrop-blur-md sticky top-0 z-40">
      <div className="container mx-auto px-3 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link to="/dashboard" className="flex items-center shrink-0">
            <TheralinkLogo size="lg" />
          </Link>
          <Badge variant="secondary" className="bg-primary/8 text-primary border-primary/15 text-[11px] font-medium tracking-wide uppercase shrink-0">
            <span className="hidden sm:inline">{t('header.title')}</span>
            <span className="sm:hidden">Therapist</span>
          </Badge>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <MessageNotificationBell />

          {(onInviteClient || onNewAssignment) && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="h-8 w-8 p-0 rounded-full hover:bg-primary/10" title="Quick actions">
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
            <Button variant="ghost" size="sm" className="h-8 px-2 rounded-full hover:bg-muted">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-1.5 text-xs">{t('header.backToDashboard')}</span>
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}
