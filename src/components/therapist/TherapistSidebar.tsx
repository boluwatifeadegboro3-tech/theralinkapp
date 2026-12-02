import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Users, CheckSquare, Settings, CreditCard, ClipboardEdit, UserCircle, Inbox, Bell, BarChart3, MessageCircle, LogOut, BookMarked } from 'lucide-react';
import { TheralinkMark } from '@/components/TheralinkMark';
import { useAuth } from '@/lib/auth';

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  useSidebar,
} from '@/components/ui/sidebar';
import { useTherapistRequestCount } from '@/hooks/useTherapistRequestCount';
import { useTherapistUnreadMessageCount } from '@/hooks/useTherapistUnreadMessageCount';
import { useNotifications } from '@/hooks/useNotifications';

export type TherapistView =
  | 'dashboard'
  | 'clients'
  | 'tasks'
  | 'requests'
  | 'sessions'
  | 'messages'
  | 'workspace'
  | 'saved'
  | 'insights'
  | 'notifications'
  | 'analytics'
  | 'admin'
  | 'settings'
  | 'profile';

interface TherapistSidebarProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

type SidebarItem = { key: TherapistView; labelKey: string; icon: typeof LayoutDashboard; tourId?: string };

// Grouped by the job a therapist is doing, with visible headings, instead of
// one flat list of eleven destinations.
const mainGroups: { id: string; labelKey: string; label: string; items: SidebarItem[] }[] = [
  { id: 'today', labelKey: 'therapistSidebar.groups.today', label: 'Today', items: [
    { key: 'dashboard', labelKey: 'therapistSidebar.items.dashboard', icon: LayoutDashboard, tourId: 'therapist-dashboard' },
    { key: 'requests', labelKey: 'therapistSidebar.items.requests', icon: Inbox, tourId: 'therapist-requests' },
    { key: 'messages', labelKey: 'therapistSidebar.items.messages', icon: MessageCircle, tourId: 'therapist-messages' },
    { key: 'sessions', labelKey: 'therapistSidebar.items.sessions', icon: CalendarDays, tourId: 'therapist-sessions' },
    { key: 'notifications', labelKey: 'therapistSidebar.items.notifications', icon: Bell, tourId: 'therapist-notifications' },
  ] },
  { id: 'clients', labelKey: 'therapistSidebar.groups.clientWork', label: 'Clients', items: [
    { key: 'clients', labelKey: 'therapistSidebar.items.clients', icon: Users, tourId: 'therapist-clients' },
    { key: 'workspace', labelKey: 'therapistSidebar.items.workspace', icon: ClipboardEdit, tourId: 'therapist-workspace' },
    { key: 'tasks', labelKey: 'therapistSidebar.items.tasks', icon: CheckSquare, tourId: 'therapist-tasks' },
    { key: 'saved', labelKey: 'therapistSidebar.items.saved', icon: BookMarked, tourId: 'therapist-saved' },
  ] },
  { id: 'insights', labelKey: 'therapistSidebar.groups.insights', label: 'Insights', items: [
    { key: 'insights', labelKey: 'therapistSidebar.items.insights', icon: TheralinkMark, tourId: 'therapist-insights' },
    { key: 'analytics', labelKey: 'therapistSidebar.items.analytics', icon: BarChart3, tourId: 'therapist-analytics' },
  ] },
];

const manageItems: SidebarItem[] = [
  { key: 'profile', labelKey: 'therapistSidebar.items.profile', icon: UserCircle, tourId: 'therapist-profile' },
  { key: 'admin', labelKey: 'therapistSidebar.items.admin', icon: CreditCard, tourId: 'therapist-billing' },
  { key: 'settings', labelKey: 'therapistSidebar.items.settings', icon: Settings, tourId: 'therapist-settings' },
];

export function TherapistSidebar({ activeView, onViewChange }: TherapistSidebarProps) {
  const { t } = useTranslation('therapist');
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed';
  const requestCount = useTherapistRequestCount();
  const unreadMessageCount = useTherapistUnreadMessageCount();
  const { unreadCount } = useNotifications();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const renderItem = (item: { key: TherapistView; labelKey: string; icon: typeof LayoutDashboard; tourId?: string }) => {
    const isActive = activeView === item.key;
    const badge =
      item.key === 'requests' ? requestCount
      : item.key === 'messages' ? unreadMessageCount
      : item.key === 'notifications' ? unreadCount
      : 0;
    const label = item.key === 'admin' ? 'Billing & superbills' : t(item.labelKey);
    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton
          aria-label={badge > 0 ? t('therapistSidebar.ariaNeedsAttention', { label, count: badge }) : label}
          data-tour={item.tourId}
          onClick={() => {
            onViewChange(item.key);
            setOpenMobile(false);
          }}
          className={`relative h-11 gap-3 rounded-xl px-3 text-[15px] transition-colors ${
            isActive
              ? 'bg-sage-pale/80 text-forest font-medium'
              : 'text-foreground/75 hover:bg-card hover:text-foreground'
          }`}
          tooltip={collapsed ? label : undefined}
        >
          <item.icon className="h-5 w-5 shrink-0" strokeWidth={1.6} />
          {!collapsed && <span className="flex-1">{label}</span>}
          {badge > 0 && (
            collapsed ? (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-destructive" aria-hidden="true" />
            ) : (
              <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-semibold leading-[18px] text-center">
                {badge > 9 ? '9+' : badge}
              </span>
            )
          )}
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar collapsible="none" className="h-screen border-r border-border/60 bg-muted/40 text-foreground">
      <SidebarContent className="pt-6 flex flex-col justify-between h-full">
        <div className={`flex items-center gap-2.5 px-4 pb-6 ${collapsed ? 'justify-center px-0' : ''}`}>
          <TheralinkMark className="h-7 w-7 text-forest" />
          {!collapsed && <span className="font-display text-[24px] leading-none tracking-tight text-forest">Theralink</span>}
        </div>
        {mainGroups.map((group) => (
          <SidebarGroup key={group.id}>
            <SidebarGroupLabel className={collapsed ? 'sr-only' : 'text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'}>
              {t(group.labelKey, group.label)}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map(renderItem)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <div className="mt-auto">
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel className={collapsed ? 'sr-only' : 'text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground'}>{t('therapistSidebar.groups.yourPractice', 'Your practice')}</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {manageItems.map(renderItem)}
                <SidebarMenuItem>
                  <SidebarMenuButton
                    aria-label={t('therapistHelpSupportCard.signOut')}
                    onClick={handleSignOut}
                    className="gap-3 rounded-xl text-muted-foreground hover:bg-accent hover:text-destructive"
                    tooltip={collapsed ? t('therapistHelpSupportCard.signOut') : undefined}
                  >
                    <LogOut className="h-5 w-5 shrink-0" strokeWidth={1.6} />
                    {!collapsed && <span className="flex-1">{t('therapistHelpSupportCard.signOut')}</span>}
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
