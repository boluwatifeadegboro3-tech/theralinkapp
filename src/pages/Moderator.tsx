import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Shield, AlertTriangle, Users, Flag, ArrowLeft, Plus, Eye, Check, X, UserX, ExternalLink, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

import { MobileBottomNav } from '@/components/MobileBottomNav';

interface RiskFlag {
  id: string;
  user_id: string;
  reason: string;
  resolved: boolean;
  created_at: string;
}

interface ModerationLog {
  id: string;
  circle_id: string;
  user_id: string;
  incident_type: string;
  notes: string;
  created_at: string;
}

interface CircleWithMembers {
  id: string;
  title: string;
  topic: string;
  member_count: number;
  is_observing?: boolean;
}

interface ProfileWithStrikes {
  id: string;
  email: string;
  nickname: string;
  strikes_count: number;
}

export default function Moderator() {
  const [riskFlags, setRiskFlags] = useState<RiskFlag[]>([]);
  const [logs, setLogs] = useState<ModerationLog[]>([]);
  const [circles, setCircles] = useState<CircleWithMembers[]>([]);
  const [usersWithStrikes, setUsersWithStrikes] = useState<ProfileWithStrikes[]>([]);
  const [resolvingFlagId, setResolvingFlagId] = useState<string | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');
  const [addingStrikeUserId, setAddingStrikeUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [joiningCircleId, setJoiningCircleId] = useState<string | null>(null);
  const [leavingCircleId, setLeavingCircleId] = useState<string | null>(null);

  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && userRole !== 'moderator' && userRole !== 'admin') {
      navigate('/dashboard');
      return;
    }
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (user && (userRole === 'moderator' || userRole === 'admin')) {
      fetchData();
    }
  }, [user, userRole]);

  const fetchData = async () => {
    // Fetch active risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('*')
      .eq('resolved', false)
      .order('created_at', { ascending: false })
      .limit(20);

    if (flagData) setRiskFlags(flagData);

    // Fetch recent moderation logs
    const { data: logData } = await supabase
      .from('moderation_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20);

    if (logData) setLogs(logData);

    // Fetch circles with member counts from public view
    const { data: circleData } = await supabase
      .from('circles_public')
      .select('id, title, topic');

    if (circleData) {
      const { data: memberData } = await supabase
        .from('circle_members')
        .select('circle_id, status')
        .in('status', ['active', 'observer']);

      const counts: Record<string, number> = {};
      const observerMap: Record<string, boolean> = {};
      
      memberData?.forEach((m) => {
        if (m.status === 'active') {
          counts[m.circle_id] = (counts[m.circle_id] || 0) + 1;
        }
      });

      // Check which circles the current user is observing
      const { data: myObservations } = await supabase
        .from('circle_members')
        .select('circle_id')
        .eq('user_id', user!.id)
        .eq('status', 'observer');

      myObservations?.forEach((o) => {
        observerMap[o.circle_id] = true;
      });

      setCircles(
        circleData.map((c) => ({
          ...c,
          member_count: counts[c.id!] || 0,
          is_observing: observerMap[c.id!] || false
        }))
      );
    }

    // Fetch users with strikes
    const { data: strikeData } = await supabase
      .from('profiles')
      .select('id, email, nickname, strikes_count')
      .gt('strikes_count', 0)
      .order('strikes_count', { ascending: false });

    if (strikeData) setUsersWithStrikes(strikeData);
  };

  const handleResolveFlag = async (flagId: string) => {
    setLoading(true);
    try {
      const { error } = await supabase
        .from('risk_flags')
        .update({ resolved: true })
        .eq('id', flagId);

      if (error) throw error;

      // Log the moderation action
      if (resolveNotes.trim()) {
        await supabase.from('moderation_logs').insert({
          moderator_user_id: user?.id,
          incident_type: 'other',
          notes: `Risk flag resolved: ${resolveNotes}`,
        });
      }

      setRiskFlags(prev => prev.filter(f => f.id !== flagId));
      setResolvingFlagId(null);
      setResolveNotes('');
      
      toast({
        title: 'Flag resolved',
        description: 'The risk flag has been marked as resolved.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to resolve flag.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAddStrike = async (userId: string) => {
    setLoading(true);
    try {
      // Get current strike count
      const userProfile = usersWithStrikes.find(u => u.id === userId);
      const currentStrikes = userProfile?.strikes_count || 0;

      const { error } = await supabase
        .from('profiles')
        .update({ strikes_count: currentStrikes + 1 })
        .eq('id', userId);

      if (error) throw error;

      // Log the moderation action
      await supabase.from('moderation_logs').insert({
        moderator_user_id: user?.id,
        user_id: userId,
        incident_type: 'other',
        notes: `Strike added. Total strikes: ${currentStrikes + 1}`,
      });

      setAddingStrikeUserId(null);
      await fetchData();
      
      toast({
        title: 'Strike added',
        description: `User now has ${currentStrikes + 1} strike(s).`,
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to add strike.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleJoinAsObserver = async (circleId: string) => {
    setJoiningCircleId(circleId);
    try {
      // Check if ANY membership exists (not just observer)
      const { data: existing } = await supabase
        .from('circle_members')
        .select('id, status')
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .maybeSingle();

      if (existing) {
        if (existing.status === 'observer') {
          toast({
            title: 'Already observing',
            description: 'You are already an observer in this circle.',
          });
          setJoiningCircleId(null);
          return;
        }
        // Update existing membership to observer status
        const { error } = await supabase
          .from('circle_members')
          .update({ status: 'observer' as any })
          .eq('id', existing.id);

        if (error) throw error;
      } else {
        // Insert new observer membership
        const { error } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleId,
            user_id: user!.id,
            status: 'observer' as any,
          });

        if (error) throw error;
      }

      await fetchData();
      
      toast({
        title: 'Joined as observer',
        description: 'You can now access this circle\'s meeting link.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to join as observer.',
        variant: 'destructive',
      });
    } finally {
      setJoiningCircleId(null);
    }
  };

  const handleLeaveAsObserver = async (circleId: string) => {
    setLeavingCircleId(circleId);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user!.id)
        .eq('status', 'observer');

      if (error) throw error;

      await fetchData();
      
      toast({
        title: 'Left circle',
        description: 'You are no longer observing this circle.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to leave circle.',
        variant: 'destructive',
      });
    } finally {
      setLeavingCircleId(null);
    }
  };

  const getMeetingLink = async (circleId: string) => {
    const { data } = await supabase.rpc('get_circle_meeting_link', { _circle_id: circleId });
    if (data) {
      window.open(data, '_blank');
    } else {
      toast({
        title: 'No meeting link',
        description: 'Meeting link is not available for this circle.',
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
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
            <TheralinkLogo size="lg" />
            <span className="text-xl font-bold text-foreground hidden sm:inline">THERALINK</span>
          </Link>
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <Badge variant="secondary" className="text-xs sm:text-sm">
              <Shield className="h-3 w-3 mr-1" />
              <span className="hidden sm:inline">Moderator</span>
              <span className="sm:hidden">Mod</span>
            </Badge>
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
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-foreground mb-1">Moderator Console</h1>
            <p className="text-muted-foreground">
              Manage circles, review flags, and keep the community safe.
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-destructive">{riskFlags.length}</div>
                <div className="text-sm text-muted-foreground">Active Risk Flags</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-primary">{circles.length}</div>
                <div className="text-sm text-muted-foreground">Active Circles</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-foreground">{logs.length}</div>
                <div className="text-sm text-muted-foreground">Recent Logs</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-4 text-center">
                <div className="text-3xl font-bold text-safety">{usersWithStrikes.length}</div>
                <div className="text-sm text-muted-foreground">Users with Strikes</div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="flags" className="space-y-4">
            <div className="overflow-x-auto -mx-4 px-4 pb-2">
              <TabsList className="inline-flex w-max min-w-full sm:w-auto sm:grid sm:grid-cols-4 gap-0.5">
                <TabsTrigger value="flags" className="text-xs sm:text-sm px-2 sm:px-3">
                  <span className="hidden sm:inline">Risk Flags</span>
                  <span className="sm:hidden">Flags</span>
                </TabsTrigger>
                <TabsTrigger value="circles" className="text-xs sm:text-sm px-2 sm:px-3">Circles</TabsTrigger>
                <TabsTrigger value="strikes" className="text-xs sm:text-sm px-2 sm:px-3">Strikes</TabsTrigger>
                <TabsTrigger value="logs" className="text-xs sm:text-sm px-2 sm:px-3">Logs</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="flags" className="space-y-4">
              {riskFlags.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No active risk flags. Great job!
                  </CardContent>
                </Card>
              ) : (
                riskFlags.map((flag) => (
                  <Card key={flag.id} className="border-destructive/30">
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <AlertTriangle className="h-4 w-4 text-destructive" />
                            <span className="font-medium text-foreground">Risk Flag</span>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">{flag.reason}</p>
                          <p className="text-xs text-muted-foreground">
                            User: {flag.user_id.slice(0, 8)}... • 
                            {new Date(flag.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="destructive">Active</Badge>
                          <Dialog open={resolvingFlagId === flag.id} onOpenChange={(open) => !open && setResolvingFlagId(null)}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setResolvingFlagId(flag.id)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                Resolve
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Resolve Risk Flag</DialogTitle>
                                <DialogDescription>
                                  Add notes about how this flag was resolved.
                                </DialogDescription>
                              </DialogHeader>
                              <Textarea
                                placeholder="Resolution notes (optional)..."
                                value={resolveNotes}
                                onChange={(e) => setResolveNotes(e.target.value)}
                              />
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setResolvingFlagId(null)}>
                                  Cancel
                                </Button>
                                <Button 
                                  variant="hero" 
                                  onClick={() => handleResolveFlag(flag.id)}
                                  disabled={loading}
                                >
                                  {loading ? 'Resolving...' : 'Mark as Resolved'}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="circles" className="space-y-4">
              {circles.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No circles available.
                  </CardContent>
                </Card>
              ) : (
                circles.map((circle) => (
                  <Card key={circle.id} className={circle.is_observing ? 'border-primary/30 bg-primary/5' : ''}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-foreground">{circle.title}</h3>
                            {circle.is_observing && (
                              <Badge variant="outline" className="text-xs">
                                <Eye className="h-3 w-3 mr-1" />
                                Observing
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-muted-foreground">{circle.topic}</p>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                          <Badge variant="secondary">
                            <Users className="h-3 w-3 mr-1" />
                            {circle.member_count}/10
                          </Badge>
                          {circle.is_observing ? (
                            <>
                              <Button
                                variant="hero"
                                size="sm"
                                onClick={() => getMeetingLink(circle.id)}
                              >
                                <ExternalLink className="h-4 w-4 mr-1" />
                                Join Meeting
                              </Button>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleLeaveAsObserver(circle.id)}
                                disabled={leavingCircleId === circle.id}
                              >
                                <LogOut className="h-4 w-4 mr-1" />
                                {leavingCircleId === circle.id ? 'Leaving...' : 'Leave'}
                              </Button>
                            </>
                          ) : (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleJoinAsObserver(circle.id)}
                              disabled={joiningCircleId === circle.id}
                            >
                              <Eye className="h-4 w-4 mr-1" />
                              {joiningCircleId === circle.id ? 'Joining...' : 'Observe'}
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="strikes" className="space-y-4">
              {usersWithStrikes.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No users with strikes.
                  </CardContent>
                </Card>
              ) : (
                usersWithStrikes.map((userProfile) => (
                  <Card key={userProfile.id} className={userProfile.strikes_count >= 3 ? 'border-destructive/30' : ''}>
                    <CardContent className="pt-4">
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <p className="font-medium text-foreground">
                            {userProfile.nickname || userProfile.email}
                          </p>
                          <p className="text-xs text-muted-foreground">{userProfile.id.slice(0, 8)}...</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={userProfile.strikes_count >= 3 ? 'destructive' : 'secondary'}>
                            {userProfile.strikes_count} strike{userProfile.strikes_count !== 1 ? 's' : ''}
                          </Badge>
                          <Dialog open={addingStrikeUserId === userProfile.id} onOpenChange={(open) => !open && setAddingStrikeUserId(null)}>
                            <DialogTrigger asChild>
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setAddingStrikeUserId(userProfile.id)}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add Strike
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Add Strike</DialogTitle>
                                <DialogDescription>
                                  Are you sure you want to add a strike to {userProfile.nickname || userProfile.email}? 
                                  They currently have {userProfile.strikes_count} strike(s).
                                </DialogDescription>
                              </DialogHeader>
                              <DialogFooter>
                                <Button variant="outline" onClick={() => setAddingStrikeUserId(null)}>
                                  Cancel
                                </Button>
                                <Button 
                                  variant="destructive" 
                                  onClick={() => handleAddStrike(userProfile.id)}
                                  disabled={loading}
                                >
                                  {loading ? 'Adding...' : 'Add Strike'}
                                </Button>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>

            <TabsContent value="logs" className="space-y-4">
              {logs.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No moderation logs yet.
                  </CardContent>
                </Card>
              ) : (
                logs.map((log) => (
                  <Card key={log.id}>
                    <CardContent className="pt-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <Badge variant="outline" className="mb-2">
                            {log.incident_type.replace('_', ' ')}
                          </Badge>
                          {log.notes && (
                            <p className="text-sm text-muted-foreground">{log.notes}</p>
                          )}
                          <p className="text-xs text-muted-foreground mt-2">
                            {new Date(log.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}