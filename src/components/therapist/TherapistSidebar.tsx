import { LayoutDashboard, Users, Activity, BarChart3, CheckSquare, Settings, Shield } from 'lucide-react';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';

export type TherapistView = 'dashboard' | 'clients' | 'activity' | 'insights' | 'tasks' | 'admin' | 'settings';

interface TherapistSidebarProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

const navItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'clients', label: 'Clients', icon: Users },
  { key: 'activity', label: 'Activity', icon: Activity },
  { key: 'insights', label: 'Insights', icon: BarChart3 },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'admin', label: 'Admin', icon: Shield },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function TherapistSidebar({ activeView, onViewChange }: TherapistSidebarProps) {
  const { state, setOpenMobile } = useSidebar();
  const collapsed = state === 'collapsed';

  return (
    <Sidebar collapsible="icon" className="border-r border-border bg-sidebar">
      <SidebarContent className="pt-4">
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {navItems.map((item) => {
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
                      {!collapsed && <span>{item.label}</span>}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}
