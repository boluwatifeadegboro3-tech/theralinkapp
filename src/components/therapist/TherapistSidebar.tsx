import { LayoutDashboard, Users, CheckSquare, Settings, CreditCard, ClipboardEdit, UserCircle, Inbox, Bell, BarChart3, Sparkles } from 'lucide-react';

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

export type TherapistView =
  | 'dashboard'
  | 'clients'
  | 'tasks'
  | 'requests'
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

const mainItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'clients', label: 'Clients', icon: Users },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'requests', label: 'Requests', icon: Inbox },
  { key: 'workspace', label: 'Workspace', icon: ClipboardEdit },
  { key: 'insights', label: 'Thera Insights', icon: Sparkles },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
];

const manageItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'profile', label: 'Profile', icon: UserCircle },
  { key: 'admin', label: 'Billing & Plan', icon: CreditCard },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function TherapistSidebar({ activeView, onViewChange }: TherapistSidebarProps) {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed';
  const requestCount = useTherapistRequestCount();

  const renderItem = (item: { key: TherapistView; label: string; icon: typeof LayoutDashboard }) => {
    const isActive = activeView === item.key;
    return (
      <SidebarMenuItem key={item.key}>
        <SidebarMenuButton
          onClick={() => {
            onViewChange(item.key);
            setOpenMobile(false);
          }}
          className={`gap-3 rounded-xl transition-colors ${
            isActive
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-muted-foreground hover:bg-accent hover:text-foreground'
          }`}
          tooltip={collapsed ? item.label : undefined}
        >
          <item.icon className="h-4 w-4 shrink-0" />
          {!collapsed && <span className="flex-1">{item.label}</span>}
          {item.key === 'requests' && requestCount > 0 && (
            <span className="ml-auto min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold leading-[18px] text-center">
              {requestCount > 9 ? '9+' : requestCount}
            </span>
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
