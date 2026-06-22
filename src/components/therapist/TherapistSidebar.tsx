import { LayoutDashboard, Users, CheckSquare, Settings, Shield, ClipboardEdit, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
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

export type TherapistView = 'dashboard' | 'clients' | 'tasks' | 'workspace' | 'admin' | 'settings';

interface TherapistSidebarProps {
  activeView: TherapistView;
  onViewChange: (view: TherapistView) => void;
}

const mainItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'clients', label: 'Clients', icon: Users },
  { key: 'workspace', label: 'Workspace', icon: ClipboardEdit },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
];

const manageItems: { key: TherapistView; label: string; icon: typeof LayoutDashboard }[] = [
  { key: 'admin', label: 'Admin', icon: Shield },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function TherapistSidebar({ activeView, onViewChange }: TherapistSidebarProps) {
  const { state, setOpenMobile } = useSidebar();
  const navigate = useNavigate();
  const collapsed = state === 'collapsed';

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
          {!collapsed && <span>{item.label}</span>}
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
          {!collapsed && (
            <button
              type="button"
              onClick={() => {
                navigate('/therapist/demo-client');
                setOpenMobile(false);
              }}
              className="mx-3 mb-3 mt-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
            >
              <Eye className="h-3.5 w-3.5" />
              View sample client
            </button>
          )}
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
