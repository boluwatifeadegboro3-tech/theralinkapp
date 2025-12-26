import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Shield, Users, BookOpen, Flag, Database, ArrowLeft, Check, X, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { GetHelpButton } from '@/components/GetHelpButton';
import { Footer } from '@/components/Footer';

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

export default function Admin() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [userRoles, setUserRoles] = useState<UserRole[]>([]);
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeCheckIns: 0,
    activeCircleMembers: 0,
    unresolvedFlags: 0
  });
  const [loading, setLoading] = useState(false);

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
    }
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
      .limit(50);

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
      unresolvedFlags: flagCount || 0
    });

    setLoading(false);
  };

  const getUserRole = (userId: string) => {
    return userRoles.find((r) => r.user_id === userId)?.role || 'user';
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
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Heart className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </Link>
          <div className="flex items-center gap-2">
            <Badge className="gradient-calm text-primary-foreground">
              <Shield className="h-3 w-3 mr-1" />
              Admin
            </Badge>
            <Button variant="ghost" size="icon" onClick={fetchData} disabled={loading}>
              <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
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
                <div className="text-3xl font-bold text-success">{stats.activeCheckIns}</div>
                <div className="text-sm text-muted-foreground">Check-ins Today</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-foreground">{stats.activeCircleMembers}</div>
                <div className="text-sm text-muted-foreground">Active Circle Members</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-destructive">{stats.unresolvedFlags}</div>
                <div className="text-sm text-muted-foreground">Unresolved Flags</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="users" className="space-y-4">
            <TabsList>
              <TabsTrigger value="users">Users</TabsTrigger>
              <TabsTrigger value="flags">Risk Flags</TabsTrigger>
            </TabsList>

            <TabsContent value="users" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>User Management</CardTitle>
                  <CardDescription>
                    Manage user roles and strikes.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {profiles.map((profile) => {
                      const role = getUserRole(profile.id);
                      return (
                        <div 
                          key={profile.id}
                          className="flex items-center justify-between p-3 border border-border rounded-lg"
                        >
                          <div className="flex-1 min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {profile.nickname || profile.email}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {profile.email} • Joined {new Date(profile.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            {profile.strikes_count > 0 && (
                              <Badge variant={profile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                                {profile.strikes_count} strikes
                              </Badge>
                            )}
                            <Select
                              value={role}
                              onValueChange={(value) => handleRoleChange(profile.id, value)}
                            >
                              <SelectTrigger className="w-28">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="user">User</SelectItem>
                                <SelectItem value="moderator">Moderator</SelectItem>
                                <SelectItem value="admin">Admin</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleAddStrike(profile.id, profile.strikes_count)}
                            >
                              +Strike
                            </Button>
                          </div>
                        </div>
                      );
                    })}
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
                    {riskFlags.map((flag) => (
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
                              User: {flag.user_id.slice(0, 8)}... • 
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
                    ))}
                    {riskFlags.length === 0 && (
                      <p className="text-center text-muted-foreground py-8">
                        No risk flags found.
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <GetHelpButton fixed />
      <Footer />
    </div>
  );
}