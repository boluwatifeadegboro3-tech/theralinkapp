import { CalendarDays, LayoutDashboard, Users, CheckSquare, Settings, CreditCard, ClipboardEdit, UserCircle, Inbox, Bell, BarChart3, Sparkles, MessageCircle } from 'lucide-react';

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

const mainItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard; tourId?: string }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, tourId: 'therapist-dashboard' },
  { key: 'clients', label: 'Clients', icon: Users, tourId: 'therapist-clients' },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'requests', label: 'Requests', icon: Inbox, tourId: 'therapist-requests' },
  { key: 'messages', label: 'Messages', icon: MessageCircle, tourId: 'therapist-messages' },
  { key: 'sessions', label: 'Sessions', icon: CalendarDays, tourId: 'therapist-sessions' },
  { key: 'workspace', label: 'Workspace', icon: ClipboardEdit },
  { key: 'insights', label: 'Thera Insights', icon: Sparkles, tourId: 'therapist-insights' },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const manageItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard; tourId?: string }[] = [
  { key: 'profile', label: 'Profile', icon: UserCircle, tourId: 'therapist-profile' },
  { key: 'admin', label: 'Billing & Plan', icon: CreditCard, tourId: 'therapist-billing' },
  { key: 'settings', label: 'Settings', icon: Settings, tourId: 'therapist-settings' },
];

export function TherapistSidebar({ activeView, onViewChange }: TherapistSidebarProps) {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed';
  const requestCount = useTherapistRequestCount();
  const unreadMessageCount = useTherapistUnreadMessageCount();
  const { unreadCount } = useNotifications();

  const renderItem = (item: { key: TherapistView; label: string; icon: typeof LayoutDashboard; tourId?: string }) => {
    const isActive = activeView === item.key;
    const badge =
      item.key === 'requests' ? requestCount
      : item.key === 'messages' ? unreadMessageCount
      : item.key === 'notifications' ? unreadCount
      : 0;
    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton
          aria-label={badge > 0 ? `${item.label}, ${badge} needing attention` : item.label}
          data-tour={item.tourId}
          onClick={() => {
            onViewChange(item.key);
            setOpenMobile(false);
          }}
          className={`relative gap-3 rounded-xl transition-colors ${
            isActive
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          }`}
          tooltip={collapsed ? item.label : undefined}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="flex-1">{item.label}</span>}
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
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarContent className="pt-4 flex flex-col justify-between h-full">
        <SidebarGroup>
          {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/70 px-3 mb-1">Main</SidebarGroupLabel>}
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map(renderItem)}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="mt-auto">
          <SidebarSeparator />
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground/70 px-3 mb-1">Manage</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>
                {manageItems.map(renderItem)}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
