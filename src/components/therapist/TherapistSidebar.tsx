import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, Users, CheckSquare, Settings, CreditCard, ClipboardEdit, UserCircle, Inbox, Bell, BarChart3, MessageCircle, LogOut, Sprout } from 'lucide-react';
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

const mainItems: { key: TherapistView; labelKey: string; icon: typeof LayoutDashboard; tourId?: string }[] = [
  { key: 'dashboard', labelKey: 'therapistSidebar.items.dashboard', icon: LayoutDashboard, tourId: 'therapist-dashboard' },
  { key: 'clients', labelKey: 'therapistSidebar.items.clients', icon: Users, tourId: 'therapist-clients' },
  { key: 'tasks', labelKey: 'therapistSidebar.items.tasks', icon: CheckSquare, tourId: 'therapist-tasks' },
  { key: 'requests', labelKey: 'therapistSidebar.items.requests', icon: Inbox, tourId: 'therapist-requests' },
  { key: 'messages', labelKey: 'therapistSidebar.items.messages', icon: MessageCircle, tourId: 'therapist-messages' },
  { key: 'sessions', labelKey: 'therapistSidebar.items.sessions', icon: CalendarDays, tourId: 'therapist-sessions' },
  { key: 'workspace', labelKey: 'therapistSidebar.items.workspace', icon: ClipboardEdit, tourId: 'therapist-workspace' },
  { key: 'insights', labelKey: 'therapistSidebar.items.insights', icon: TheralinkMark, tourId: 'therapist-insights' },
  { key: 'notifications', labelKey: 'therapistSidebar.items.notifications', icon: Bell, tourId: 'therapist-notifications' },
  { key: 'analytics', labelKey: 'therapistSidebar.items.analytics', icon: BarChart3, tourId: 'therapist-analytics' },
];

const manageItems: { key: TherapistView; labelKey: string; icon: typeof LayoutDashboard; tourId?: string }[] = [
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
    const label = t(item.labelKey);
    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton
          aria-label={badge > 0 ? t('therapistSidebar.ariaNeedsAttention', { label, count: badge }) : label}
          data-tour={item.tourId}
          onClick={() => {
            onViewChange(item.key);
            setOpenMobile(false);
          }}
          className={`relative gap-3 rounded-xl transition-colors ${
            isActive
              ? 'bg-sage-pale text-forest font-medium'
              : 'text-muted-foreground hover:bg-muted hover:text-foreground'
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
    <Sidebar collapsible="none" className="h-screen w-[236px] border-r border-border bg-card text-foreground">
      <SidebarContent className="pt-5 flex flex-col justify-between h-full">
        {!collapsed && (
          <div className="flex items-center gap-2.5 px-5 pb-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-forest text-forest-foreground">
              <Sprout className="h-[18px] w-[18px]" strokeWidth={1.8} aria-hidden="true" />
            </span>
            <span className="font-display text-[22px] tracking-tight text-foreground" style={{ fontFamily: 'var(--font-display)' }}>Theralink</span>
          </div>
        )}
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/70 px-3 mb-1">{t('therapistSidebar.groups.main')}</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map(renderItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto">
          {!collapsed && (
            <div className="mx-4 mb-3 flex items-end gap-3 rounded-2xl bg-sage-pale/60 p-4">
              <Sprout className="h-8 w-8 shrink-0 text-forest/70" strokeWidth={1.4} aria-hidden="true" />
              <p className="text-[13px] leading-snug text-muted-foreground">{t('therapistSidebar.brandNote', 'Better care brings brighter days.')}</p>
            </div>
          )}
          <SidebarSeparator />
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/70 px-3 mb-1">{t('therapistSidebar.groups.manage')}</SidebarGroupLabel>}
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
