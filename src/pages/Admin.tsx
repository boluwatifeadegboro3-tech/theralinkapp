import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, Users, BookOpen, Flag, ArrowLeft, Check, RefreshCw, Search, Calendar, AlertTriangle, Layers, BarChart3 } from 'lucide-react';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { AnalyticsDashboard, FunnelAnalyticsDashboard, ModeratorAssignmentsTab, VerificationRequestsTab } from '@/components/admin';


interface Profile {
  id: string;
  email: string;
  nickname: string | null;
  strikes_count: number;
  created_at: string;
}

interface UserRole {
  user_id: string;
  role: string;
}

interface RiskFlag {
  id: string;
  user_id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
}

interface AgendaTemplate {
  id: string;
  agenda_title: string;
  objective: string;
  phase: string;
  topic_category: string;
}

interface Circle {
  id: string;
  title: string;
  topic: string;
  agenda_template_id: string | null;
  moderator_user_id: string | null;
}

interface Track {
  id: string;
  name: string;
  description: string | null;
}

interface TrackAssignment {
  id: string;
  track_id: string;
  moderator_user_id: string;
}

export default function Admin() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [trackAssignments, setTrackAssignments] = useState<TrackAssignment[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeCheckIns: 0,
    activeCircleMembers: 0,
    unresolvedFlags: 0,
  });
  const [loading, setLoading] = useState(false);
  
  // Search and filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'moderator' | 'therapist' | 'enterprise_admin' | 'partner' | 'admin'>('all');

  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && userRole !== 'admin') {
      navigate('/dashboard');
      return;
    }
    // Admins bypass subscription requirement
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (user && userRole === 'admin') {
      fetchData();
    }
  }, [user, userRole]);

  const fetchData = async () => {
    setLoading(true);

    // Fetch profiles
    const { data: profileData } = await supabase
      .from('profiles')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (profileData) setProfiles(profileData);

    // Fetch user roles
    const { data: roleData } = await supabase
      .from('user_roles')
      .select('*');

    if (roleData) setUserRoles(roleData);

    // Fetch risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (flagData) setRiskFlags(flagData);

    // Fetch agenda templates
    const { data: agendaData } = await supabase
      .from('agenda_templates')
      .select('id, agenda_title, objective, phase, topic_category')
      .order('phase', { ascending: true });

    if (agendaData) setAgendaTemplates(agendaData);

    // Fetch circles with moderator info
    const { data: circleData } = await supabase
      .from('circles')
      .select('id, title, topic, agenda_template_id, moderator_user_id')
      .order('title');

    if (circleData) setCircles(circleData);

    // Fetch tracks
    const { data: trackData } = await supabase
      .from('tracks')
      .select('id, name, description')
      .order('name');

    if (trackData) setTracks(trackData);

    // Fetch track assignments
    const { data: assignmentData } = await supabase
      .from('moderator_track_assignments')
      .select('id, track_id, moderator_user_id');

    if (assignmentData) setTrackAssignments(assignmentData);

    // Fetch stats
    const { count: userCount } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { count: checkInCount } = await supabase
      .from('check_ins')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    const { count: memberCount } = await supabase
      .from('circle_members')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    const { count: flagCount } = await supabase
      .from('risk_flags')
      .select('*', { count: 'exact', head: true })
      .eq('resolved', false);

    setStats({
      totalUsers: userCount || 0,
      activeCheckIns: checkInCount || 0,
      activeCircleMembers: memberCount || 0,
      unresolvedFlags: flagCount || 0,
    });

    setLoading(false);
  };

  const getUserRole = (userId: string) => {
    return userRoles.find((r) => r.user_id === userId)?.role || 'user';
  };


  // Filter profiles based on search and role
  const filteredProfiles = profiles.filter(profile => {
    const matchesSearch = 
      profile.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (profile.nickname?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false);
    
    const profileRole = getUserRole(profile.id);
    const matchesRole = roleFilter === 'all' || profileRole === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Get counts for filter badges
  const roleCounts = {
    all: profiles.length,
    user: profiles.filter(p => getUserRole(p.id) === 'user').length,
    moderator: profiles.filter(p => getUserRole(p.id) === 'moderator').length,
    therapist: profiles.filter(p => getUserRole(p.id) === 'therapist').length,
    enterprise_admin: profiles.filter(p => getUserRole(p.id) === 'enterprise_admin').length,
    partner: profiles.filter(p => getUserRole(p.id) === 'partner').length,
    admin: profiles.filter(p => getUserRole(p.id) === 'admin').length
  };

  // Helper to get role badge styling
  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-primary text-primary-foreground';
      case 'moderator':
        return 'bg-secondary text-secondary-foreground';
      case 'therapist':
        return 'bg-cyan-600 text-white';
      case 'enterprise_admin':
        return 'bg-indigo-600 text-white';
      case 'partner':
        return 'bg-purple-600 text-white';
      default:
        return '';
    }
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    try {
      // Delete existing role
      await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);

      // Insert new role
      await supabase
        .from('user_roles')
        .insert({ user_id: userId, role: newRole as any });

      await fetchData();
      
      toast({
        title: 'Role updated',
        description: `User role changed to ${newRole}.`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleResolveFlag = async (flagId: string) => {
    try {
      await supabase
        .from('risk_flags')
        .update({ resolved: true })
        .eq('id', flagId);

      await fetchData();
      
      toast({
        title: 'Flag resolved',
        description: 'User access has been restored.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleAddStrike = async (userId: string, currentStrikes: number) => {
    try {
      await supabase
        .from('profiles')
        .update({ strikes_count: currentStrikes + 1 })
        .eq('id', userId);

      await fetchData();
      
      toast({
        title: 'Strike added',
        description: `User now has ${currentStrikes + 1} strike(s).`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleAssignAgenda = async (circleId: string, agendaId: string | null) => {
    try {
      await supabase
        .from('circles')
        .update({ agenda_template_id: agendaId === 'none' ? null : agendaId })
        .eq('id', circleId);

      await fetchData();
      
      toast({
        title: 'Agenda assigned',
        description: 'Circle agenda has been updated.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleAssignModerator = async (circleId: string, moderatorId: string | null) => {
    try {
      await supabase
        .from('circles')
        .update({ moderator_user_id: moderatorId === 'none' ? null : moderatorId })
        .eq('id', circleId);

      await fetchData();
      
      toast({
        title: 'Moderator assigned',
        description: 'Circle moderator has been updated.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleAssignTrackModerator = async (trackId: string, moderatorId: string | null) => {
    try {
      if (moderatorId === 'none' || !moderatorId) {
        // Remove assignment
        await supabase
          .from('moderator_track_assignments')
          .delete()
          .eq('track_id', trackId);
      } else {
        // Check if assignment exists
        const existing = trackAssignments.find(
          a => a.track_id === trackId && a.moderator_user_id === moderatorId
        );
        
        if (existing) {
          toast({ title: 'Already assigned', description: 'This moderator is already assigned to this track.' });
          return;
        }
        
        // Insert new assignment
        const { error } = await supabase
          .from('moderator_track_assignments')
          .insert({ track_id: trackId, moderator_user_id: moderatorId });
        
        if (error) throw error;
      }

      await fetchData();
      
      toast({
        title: 'Track assignment updated',
        description: 'Moderator has been assigned to the track.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const handleRemoveTrackAssignment = async (assignmentId: string) => {
    try {
      const { error } = await supabase
        .from('moderator_track_assignments')
        .delete()
        .eq('id', assignmentId);
      
      if (error) throw error;
      
      await fetchData();
      
      toast({
        title: 'Assignment removed',
        description: 'Moderator has been removed from the track.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    }
  };

  const getTrackAssignments = (trackId: string) => {
    return trackAssignments.filter(a => a.track_id === trackId);
  };

  const getPhaseLabel = (phase: string) => {
    switch (phase) {
      case 'phase_1': return 'Phase 1';
      case 'phase_2': return 'Phase 2';
      case 'phase_3': return 'Phase 3';
      default: return phase;
    }
  };

  // Get moderators for assignment dropdown
  const moderators = profiles.filter(p => {
    const role = getUserRole(p.id);
    return role === 'moderator' || role === 'admin';
  });

  const getModeratorName = (userId: string | null) => {
    if (!userId) return 'No moderator assigned';
    const profile = profiles.find(p => p.id === userId);
    return profile?.nickname || profile?.email || 'Unknown';
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="text-xl font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2">
            <Badge className="gradient-calm text-primary-foreground text-xs">
              <Shield className="h-3 w-3 mr-1" />
              Admin
            </Badge>
            <Button variant="ghost" size="icon" onClick={fetchData} disabled={loading} className="h-8 w-8">
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Link to="/dashboard">
              <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden sm:inline ml-2">Dashboard</span>
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">Admin Console</h1>
            <p className="text-muted-foreground">
              Full platform management and oversight.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-primary">{stats.totalUsers}</div>
                <div className="text-sm text-muted-foreground">Total Users</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-foreground">{stats.activeCheckIns}</div>
                <div className="text-sm text-muted-foreground">Check-ins Today</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-foreground">{stats.activeCircleMembers}</div>
                <div className="text-sm text-muted-foreground">Active Members</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-destructive">{stats.unresolvedFlags}</div>
                <div className="text-sm text-muted-foreground">Flags</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="analytics" className="space-y-4">
            <div className="overflow-x-auto -mx-3 sm:-mx-4 px-3 sm:px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto gap-0.5 sm:gap-1">
                <TabsTrigger value="analytics" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <BarChart3 className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                  <span className="hidden sm:inline">Analytics</span>
                  <span className="sm:hidden">Stats</span>
                </TabsTrigger>
                <TabsTrigger value="funnel" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Funnel</span>
                  <span className="sm:hidden">Funnel</span>
                </TabsTrigger>
                <TabsTrigger value="users" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Users</TabsTrigger>
                <TabsTrigger value="verification" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Verification</span>
                  <span className="sm:hidden">Verify</span>
                </TabsTrigger>
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Risk Flags</span>
                  <span className="sm:hidden">Flags</span>
                </TabsTrigger>
                <TabsTrigger value="moderators" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">
                  <span className="hidden sm:inline">Moderators</span>
                  <span className="sm:hidden">Mods</span>
                </TabsTrigger>
                <TabsTrigger value="agendas" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Agendas</TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Circles</TabsTrigger>
                <TabsTrigger value="tracks" className="text-xs sm:text-sm px-2 sm:px-3 py-1.5">Tracks</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="analytics">
              <AnalyticsDashboard />
            </TabsContent>

            <TabsContent value="funnel">
              <FunnelAnalyticsDashboard />
            </TabsContent>

            <TabsContent value="verification">
              <VerificationRequestsTab />
            </TabsContent>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>
                    Manage user roles, subscriptions, and strikes.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Search and Filter */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search by email or nickname..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      <Button
                        variant={roleFilter === 'all' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('all')}
                      >
                        All ({roleCounts.all})
                      </Button>
                      <Button
                        variant={roleFilter === 'user' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('user')}
                      >
                        Users ({roleCounts.user})
                      </Button>
                      <Button
                        variant={roleFilter === 'moderator' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('moderator')}
                      >
                        Mods ({roleCounts.moderator})
                      </Button>
                      <Button
                        variant={roleFilter === 'therapist' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('therapist')}
                        className={roleFilter === 'therapist' ? 'bg-cyan-600 hover:bg-cyan-700' : ''}
                      >
                        Therapists ({roleCounts.therapist})
                      </Button>
                      <Button
                        variant={roleFilter === 'enterprise_admin' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('enterprise_admin')}
                        className={roleFilter === 'enterprise_admin' ? 'bg-indigo-600 hover:bg-indigo-700' : ''}
                      >
                        Enterprise ({roleCounts.enterprise_admin})
                      </Button>
                      <Button
                        variant={roleFilter === 'partner' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('partner')}
                        className={roleFilter === 'partner' ? 'bg-purple-600 hover:bg-purple-700' : ''}
                      >
                        Partners ({roleCounts.partner})
                      </Button>
                      <Button
                        variant={roleFilter === 'admin' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setRoleFilter('admin')}
                      >
                        Admins ({roleCounts.admin})
                      </Button>
                    </div>
                  </div>

                  {/* User count */}
                  <p className="text-sm text-muted-foreground">
                    Showing {filteredProfiles.length} of {profiles.length} users
                  </p>

                  {/* User list */}
                  <div className="space-y-3">
                    {filteredProfiles.map((profile) => {
                      const role = getUserRole(profile.id);
                      
                      return (
                        <div 
                          key={profile.id}
                          className="p-4 border border-border rounded-lg space-y-3"
                        >
                          {/* Top row: Name, role badge */}
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-medium text-foreground">
                                  {profile.nickname || 'No nickname'}
                                </p>
                                <Badge 
                                  variant={['admin', 'moderator', 'therapist', 'enterprise_admin', 'partner'].includes(role) ? 'default' : 'outline'}
                                  className={getRoleBadgeStyle(role)}
                                >
                                  {role === 'enterprise_admin' ? 'enterprise' : role}
                                </Badge>
                                {profile.strikes_count > 0 && (
                                  <Badge variant={profile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                                    <AlertTriangle className="h-3 w-3 mr-1" />
                                    {profile.strikes_count} strike{profile.strikes_count > 1 ? 's' : ''}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{profile.email}</p>
                              <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  Joined {new Date(profile.created_at).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {/* Bottom row: Actions */}
                          <div className="flex items-center gap-3 pt-2 border-t border-border">
                            <Select
                              value={role}
                              onValueChange={(value) => handleRoleChange(profile.id, value)}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="moderator">Moderator</SelectItem>
                                <SelectItem value="therapist">Therapist</SelectItem>
                                <SelectItem value="enterprise_admin">Enterprise Admin</SelectItem>
                                <SelectItem value="partner">Partner</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddStrike(profile.id, profile.strikes_count)}
                            >
                              +Strike
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                    {filteredProfiles.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No users found matching your search.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="flags" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Risk Flags</CardTitle>
                  <CardDescription>
                    Review and resolve risk flags to restore user access.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {riskFlags.map((flag) => {
                      const flaggedUser = profiles.find(p => p.id === flag.user_id);
                      return (
                        <div 
                          key={flag.id}
                          className={`p-4 border rounded-lg ${
                            flag.resolved 
                              ? 'border-border bg-muted/50' 
                              : 'border-destructive/30 bg-destructive/5'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-2 mb-1">
                                <Flag className={`h-4 w-4 ${flag.resolved ? 'text-muted-foreground' : 'text-destructive'}`} />
                                <span className={`font-medium ${flag.resolved ? 'text-muted-foreground' : 'text-foreground'}`}>
                                  {flag.resolved ? 'Resolved' : 'Active Flag'}
                                </span>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{flag.reason}</p>
                              <p className="text-xs text-muted-foreground">
                                User: {flaggedUser?.email || flag.user_id.slice(0, 8) + '...'} • 
                                {new Date(flag.created_at).toLocaleString()}
                              </p>
                            </div>
                            {!flag.resolved && (
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleResolveFlag(flag.id)}
                              >
                                <Check className="h-4 w-4" />
                                Resolve
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                    {riskFlags.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No risk flags found.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="moderators" className="space-y-4">
              <ModeratorAssignmentsTab />
            </TabsContent>

            <TabsContent value="agendas" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Agenda Templates
                  </CardTitle>
                  <CardDescription>
                    View all available peer circle agenda templates.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {['phase_1', 'phase_2', 'phase_3'].map((phase) => (
                      <div key={phase}>
                        <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                          <Badge variant="outline">{getPhaseLabel(phase)}</Badge>
                        </h3>
                        <div className="space-y-2">
                          {agendaTemplates
                            .filter(a => a.phase === phase)
                            .map((agenda) => (
                              <div 
                                key={agenda.id}
                                className="p-3 border border-border rounded-lg"
                              >
                                <p className="font-medium text-foreground">{agenda.agenda_title}</p>
                                <p className="text-sm text-muted-foreground mt-1">{agenda.objective}</p>
                                <Badge variant="secondary" className="mt-2">
                                  {agenda.topic_category}
                                </Badge>
                              </div>
                            ))}
                        </div>
                      </div>
                    ))}
                    {agendaTemplates.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No agenda templates found.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="circles" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    Circle Management
                  </CardTitle>
                  <CardDescription>
                    Assign agenda templates and moderators to peer circles.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {circles.map((circle) => (
                      <div 
                        key={circle.id}
                        className="p-4 border border-border rounded-lg space-y-3"
                      >
                        <div>
                          <p className="font-medium text-foreground">{circle.title}</p>
                          <p className="text-sm text-muted-foreground">{circle.topic}</p>
                        </div>
                        
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-border">
                          {/* Agenda selector */}
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Agenda Template</label>
                            <Select
                              value={circle.agenda_template_id || 'none'}
                              onValueChange={(value) => handleAssignAgenda(circle.id, value)}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select agenda" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">No agenda</SelectItem>
                                {agendaTemplates.map((agenda) => (
                                  <SelectItem key={agenda.id} value={agenda.id}>
                                    {agenda.agenda_title}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          
                          {/* Moderator selector */}
                          <div>
                            <label className="text-xs text-muted-foreground mb-1 block">Moderator</label>
                            <Select
                              value={circle.moderator_user_id || 'none'}
                              onValueChange={(value) => handleAssignModerator(circle.id, value)}
                            >
                              <SelectTrigger>
                                <SelectValue>
                                  {getModeratorName(circle.moderator_user_id)}
                                </SelectValue>
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="none">No moderator</SelectItem>
                                {moderators.map((mod) => (
                                  <SelectItem key={mod.id} value={mod.id}>
                                    {mod.nickname || mod.email}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      </div>
                    ))}
                    {circles.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No circles found.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="tracks" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Layers className="h-5 w-5 text-primary" />
                    Track Assignments
                  </CardTitle>
                  <CardDescription>
                    Assign moderators to guided tracks for oversight.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {tracks.map((track) => {
                      const assignments = getTrackAssignments(track.id);
                      return (
                        <div 
                          key={track.id}
                          className="p-4 border border-border rounded-lg space-y-3"
                        >
                          <div>
                            <p className="font-medium text-foreground">{track.name}</p>
                            <p className="text-sm text-muted-foreground">{track.description || 'No description'}</p>
                          </div>
                          
                          {/* Current assignments */}
                          {assignments.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {assignments.map((assignment) => {
                                const mod = profiles.find(p => p.id === assignment.moderator_user_id);
                                return (
                                  <Badge key={assignment.id} variant="secondary" className="flex items-center gap-1">
                                    {mod?.nickname || mod?.email || 'Unknown'}
                                    <button
                                      onClick={() => handleRemoveTrackAssignment(assignment.id)}
                                      className="ml-1 hover:text-destructive"
                                    >
                                      ×
                                    </button>
                                  </Badge>
                                );
                              })}
                            </div>
                          )}
                          
                          {/* Add moderator dropdown */}
                          <div className="pt-2 border-t border-border">
                            <label className="text-xs text-muted-foreground mb-1 block">Add Moderator</label>
                            <Select
                              value=""
                              onValueChange={(value) => handleAssignTrackModerator(track.id, value)}
                            >
                              <SelectTrigger className="w-full max-w-xs">
                                <SelectValue placeholder="Select moderator to add" />
                              </SelectTrigger>
                              <SelectContent>
                                {moderators
                                  .filter(mod => !assignments.some(a => a.moderator_user_id === mod.id))
                                  .map((mod) => (
                                    <SelectItem key={mod.id} value={mod.id}>
                                      {mod.nickname || mod.email}
                                    </SelectItem>
                                  ))}
                              </SelectContent>
                            </Select>
                          </div>
                        </div>
                      );
                    })}
                    {tracks.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No tracks found.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
