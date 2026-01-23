import { useEffect, useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { 
  Users, UserPlus, FileText, Calendar, ArrowLeft, 
  TrendingUp, TrendingDown, Minus, Clock, CheckCircle2,
  AlertTriangle, ChevronRight, Brain, Clipboard, Mail, Crown,
  MessageCircle, Video
} from 'lucide-react';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { TherapistSubscriptionCard, TherapistUpgradeModal, ModerationTab, CredentialSubmissionForm, VerificationStatus } from '@/components/therapist';
import { useTherapistSubscription } from '@/hooks/useTherapistSubscription';
import { format, differenceInDays, subDays } from 'date-fns';
import { ChatDrawer, ScheduleVideoModal } from '@/components/communication';

interface Client {
  id: string;
  client_user_id: string;
  status: string;
  connected_at: string | null;
  invited_at: string;
  profile: {
    nickname: string | null;
    email: string;
  };
  lastCheckIn?: {
    mood_int: number;
    stress_int: number;
    created_at: string;
  } | null;
  moodTrend?: 'up' | 'down' | 'stable';
  hasRiskFlag?: boolean;
  assignmentCount?: number;
  pendingAssignments?: number;
  therapistClientId?: string;
  unreadMessages?: number;
}

interface Assignment {
  id: string;
  client_id: string;
  assignment_type: string;
  title: string;
  instructions: string | null;
  due_date: string | null;
  status: string;
  created_at: string;
  client?: {
    nickname: string | null;
    email: string;
  };
}

interface Track {
  id: string;
  name: string;
  description: string | null;
}

interface Module {
  id: string;
  track_id: string;
  title: string;
}

interface Skill {
  id: string;
  name: string;
  category: string;
}

export default function Therapist() {
  const { user, userRole, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  
  // Subscription hook
  const { 
    status: subscriptionStatus, 
    canAddClient, 
    usagePercentage, 
    isNearLimit,
    checkSubscription 
  } = useTherapistSubscription();
  
  const [clients, setClients] = useState<Client[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Invite dialog state
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviting, setInviting] = useState(false);
  
  // Assignment dialog state
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignClientId, setAssignClientId] = useState('');
  const [assignType, setAssignType] = useState<string>('');
  const [assignItemId, setAssignItemId] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignInstructions, setAssignInstructions] = useState('');
  const [assignDueDate, setAssignDueDate] = useState('');
  const [assigning, setAssigning] = useState(false);

  // Session prep state
  const [prepClientId, setPrepClientId] = useState<string | null>(null);
  const [sessionPrep, setSessionPrep] = useState<string | null>(null);
  const [prepLoading, setPrepLoading] = useState(false);
  
  // Upgrade modal state
  const [upgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeReason, setUpgradeReason] = useState<'limit_reached' | 'approaching_limit' | 'upgrade'>('upgrade');

  // Chat and video state
  const [chatOpen, setChatOpen] = useState(false);
  const [chatClient, setChatClient] = useState<{ therapistClientId: string; name: string } | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);
  const [videoClient, setVideoClient] = useState<{ therapistClientId: string; name: string } | null>(null);

  // Handle subscription success/cancel from URL params
  useEffect(() => {
    const subscriptionParam = searchParams.get('subscription');
    if (subscriptionParam === 'success') {
      toast({
        title: 'Subscription activated!',
        description: 'Your therapist subscription is now active.',
      });
      checkSubscription();
      // Clean up URL
      navigate('/therapist', { replace: true });
    } else if (subscriptionParam === 'cancelled') {
      toast({
        title: 'Subscription cancelled',
        description: 'You can subscribe anytime from the Subscription tab.',
        variant: 'destructive',
      });
      navigate('/therapist', { replace: true });
    }
  }, [searchParams, toast, navigate, checkSubscription]);

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        navigate('/auth');
        return;
      }
      if (userRole !== 'therapist' && userRole !== 'admin') {
        navigate('/dashboard');
        return;
      }
    }
  }, [user, userRole, authLoading, navigate]);

  useEffect(() => {
    if (user && (userRole === 'therapist' || userRole === 'admin')) {
      fetchData();
    }
  }, [user, userRole]);

  const fetchData = async () => {
    setLoading(true);
    
    // Fetch clients
    const { data: clientsData, error: clientsError } = await supabase
      .from('therapist_clients')
      .select(`
        id,
        client_user_id,
        status,
        connected_at,
        invited_at
      `)
      .eq('therapist_user_id', user!.id)
      .order('connected_at', { ascending: false, nullsFirst: false });

    if (clientsError) {
      console.error('Error fetching clients:', clientsError);
    }

    // Fetch client profiles and enrich data
    if (clientsData && clientsData.length > 0) {
      const enrichedClients: Client[] = [];
      
      for (const client of clientsData) {
        // Get profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('nickname, email')
          .eq('id', client.client_user_id)
          .single();

        // Get last check-in (only for active clients)
        let lastCheckIn = null;
        let moodTrend: 'up' | 'down' | 'stable' = 'stable';
        
        if (client.status === 'active') {
          const { data: checkInData } = await supabase
            .from('check_ins')
            .select('mood_int, stress_int, created_at')
            .eq('user_id', client.client_user_id)
            .order('created_at', { ascending: false })
            .limit(7);

          if (checkInData && checkInData.length > 0) {
            lastCheckIn = checkInData[0];
            
            // Calculate trend
            if (checkInData.length >= 3) {
              const recentAvg = checkInData.slice(0, 3).reduce((a, b) => a + b.mood_int, 0) / 3;
              const olderAvg = checkInData.slice(-3).reduce((a, b) => a + b.mood_int, 0) / Math.min(3, checkInData.length);
              if (recentAvg - olderAvg > 0.5) moodTrend = 'up';
              else if (olderAvg - recentAvg > 0.5) moodTrend = 'down';
            }
          }

          // Check for risk flags
          const { data: flagData } = await supabase
            .from('risk_flags')
            .select('id')
            .eq('user_id', client.client_user_id)
            .eq('resolved', false)
            .limit(1);

          // Get assignment counts
          const { data: assignmentData } = await supabase
            .from('therapist_assignments')
            .select('id, status')
            .eq('client_id', client.client_user_id)
            .eq('therapist_id', user!.id);

          enrichedClients.push({
            ...client,
            profile: profileData || { nickname: null, email: '' },
            lastCheckIn,
            moodTrend,
            hasRiskFlag: flagData && flagData.length > 0,
            assignmentCount: assignmentData?.length || 0,
            pendingAssignments: assignmentData?.filter(a => a.status !== 'completed').length || 0,
            therapistClientId: client.id,
          });
        } else {
          enrichedClients.push({
            ...client,
            profile: profileData || { nickname: null, email: '' },
            therapistClientId: client.id,
          });
        }
      }
      
      setClients(enrichedClients);
    }

    // Fetch assignments
    const { data: assignmentsData } = await supabase
      .from('therapist_assignments')
      .select('*')
      .eq('therapist_id', user!.id)
      .order('created_at', { ascending: false })
      .limit(50);

    if (assignmentsData) {
      // Enrich with client info
      const enrichedAssignments: Assignment[] = [];
      for (const assignment of assignmentsData) {
        const { data: profileData } = await supabase
          .from('profiles')
          .select('nickname, email')
          .eq('id', assignment.client_id)
          .single();
        
        enrichedAssignments.push({
          ...assignment,
          client: profileData || undefined,
        });
      }
      setAssignments(enrichedAssignments);
    }

    // Fetch tracks, modules, skills for assignment options
    const { data: tracksData } = await supabase
      .from('tracks')
      .select('id, name, description')
      .order('name');
    if (tracksData) setTracks(tracksData);

    const { data: modulesData } = await supabase
      .from('modules')
      .select('id, track_id, title')
      .eq('status', 'published')
      .order('order_index');
    if (modulesData) setModules(modulesData);

    const { data: skillsData } = await supabase
      .from('skill_library')
      .select('id, name, category')
      .eq('is_active', true)
      .order('name');
    if (skillsData) setSkills(skillsData);

    setLoading(false);
  };

  const handleInviteClient = async () => {
    if (!inviteEmail.trim()) return;
    
    // Check client limit before inviting
    if (!canAddClient) {
      setUpgradeReason('limit_reached');
      setUpgradeModalOpen(true);
      return;
    }
    
    setInviting(true);
    
    // Find user by email
    const { data: profileData } = await supabase
      .from('profiles')
      .select('id')
      .eq('email', inviteEmail.toLowerCase().trim())
      .single();

    if (!profileData) {
      toast({
        title: "User not found",
        description: "No user found with this email address. They must sign up first.",
        variant: "destructive",
      });
      setInviting(false);
      return;
    }

    // Check if already connected
    const { data: existing } = await supabase
      .from('therapist_clients')
      .select('id')
      .eq('therapist_user_id', user!.id)
      .eq('client_user_id', profileData.id)
      .single();

    if (existing) {
      toast({
        title: "Already connected",
        description: "This user is already in your client list.",
        variant: "destructive",
      });
      setInviting(false);
      return;
    }

    // Create invitation
    const { error } = await supabase
      .from('therapist_clients')
      .insert({
        therapist_user_id: user!.id,
        client_user_id: profileData.id,
        status: 'pending',
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to send invitation. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Invitation sent",
        description: "The client will see your invitation in their app.",
      });
      setInviteEmail('');
      setInviteOpen(false);
      fetchData();
    }
    
    setInviting(false);
  };

  const handleCreateAssignment = async () => {
    if (!assignClientId || !assignTitle.trim()) return;
    
    setAssigning(true);
    
    const { error } = await supabase
      .from('therapist_assignments')
      .insert({
        therapist_id: user!.id,
        client_id: assignClientId,
        assignment_type: assignType || 'custom',
        assignment_id: assignItemId || null,
        title: assignTitle.trim(),
        instructions: assignInstructions.trim() || null,
        due_date: assignDueDate || null,
      });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to create assignment. Please try again.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Assignment created",
        description: "Your client will see this in their dashboard.",
      });
      resetAssignmentForm();
      setAssignOpen(false);
      fetchData();
    }
    
    setAssigning(false);
  };

  const resetAssignmentForm = () => {
    setAssignClientId('');
    setAssignType('');
    setAssignItemId('');
    setAssignTitle('');
    setAssignInstructions('');
    setAssignDueDate('');
  };

  const handleGenerateSessionPrep = async (clientId: string) => {
    setPrepClientId(clientId);
    setPrepLoading(true);
    setSessionPrep(null);

    try {
      const { data, error } = await supabase.functions.invoke('generate-session-prep', {
        body: { clientId },
      });

      if (error) throw error;
      setSessionPrep(data.summary);
    } catch (err) {
      console.error('Error generating session prep:', err);
      toast({
        title: "Error",
        description: "Failed to generate session prep. Please try again.",
        variant: "destructive",
      });
    } finally {
      setPrepLoading(false);
    }
  };

  const activeClients = clients.filter(c => c.status === 'active');
  const pendingClients = clients.filter(c => c.status === 'pending');
  const recentAssignments = assignments.slice(0, 10);

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-3 sm:px-4 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 sm:gap-4 min-w-0">
            <Link to="/dashboard" className="flex items-center gap-2 shrink-0">
              <TheralinkLogo size="lg" />
              <span className="text-xl font-bold text-foreground hidden sm:inline">THERALINK</span>
            </Link>
            <Badge variant="secondary" className="bg-primary/10 text-primary text-xs sm:text-sm shrink-0">
              <span className="hidden sm:inline">Therapist Portal</span>
              <span className="sm:hidden">Therapist</span>
            </Badge>
          </div>
          <Link to="/dashboard" className="shrink-0">
            <Button variant="ghost" size="sm" className="h-8 px-2 sm:px-3">
              <ArrowLeft className="h-4 w-4" />
              <span className="hidden sm:inline ml-2">Dashboard</span>
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                  <Users className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{activeClients.length}</p>
                  <p className="text-xs text-muted-foreground">Active Clients</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-warning/10 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{pendingClients.length}</p>
                  <p className="text-xs text-muted-foreground">Pending Invites</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Clipboard className="h-5 w-5 text-accent-foreground" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {assignments.filter(a => a.status !== 'completed').length}
                  </p>
                  <p className="text-xs text-muted-foreground">Active Assignments</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-destructive/10 flex items-center justify-center">
                  <AlertTriangle className="h-5 w-5 text-destructive" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {activeClients.filter(c => c.hasRiskFlag).length}
                  </p>
                  <p className="text-xs text-muted-foreground">Needs Attention</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Subscription Status Banner */}
        {subscriptionStatus && (
          <Card className={`mb-6 ${isNearLimit ? 'border-amber-500/50 bg-amber-50/50 dark:bg-amber-950/20' : 'border-primary/20'}`}>
            <CardContent className="py-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Crown className={`h-5 w-5 ${subscriptionStatus.tier !== 'free' ? 'text-primary' : 'text-muted-foreground'}`} />
                  <div>
                    <p className="font-medium">
                      {subscriptionStatus.tier === 'free' ? 'Free Trial' : 
                       subscriptionStatus.tier === 'starter' ? 'Starter Plan' : 
                       subscriptionStatus.tier === 'pro' ? 'Pro Plan' : 'Enterprise'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {subscriptionStatus.currentClientCount}/{subscriptionStatus.clientLimit} clients
                      {isNearLimit && ' • Approaching limit'}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <Progress value={usagePercentage} className={`w-24 ${isNearLimit ? '[&>div]:bg-amber-500' : ''}`} />
                  {subscriptionStatus.tier === 'free' && (
                    <Button size="sm" onClick={() => {
                      setUpgradeReason('upgrade');
                      setUpgradeModalOpen(true);
                    }}>
                      Upgrade
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Tabs */}
        <Tabs defaultValue="clients" className="space-y-6">
          {/* Scrollable Tabs Container */}
          <div className="overflow-x-auto -mx-4 px-4 pb-2">
            <TabsList className="inline-flex w-max min-w-full sm:w-auto gap-0.5">
              <TabsTrigger value="clients" className="text-xs sm:text-sm px-2 sm:px-3">Clients</TabsTrigger>
              <TabsTrigger value="assignments" className="text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden sm:inline">Assignments</span>
                <span className="sm:hidden">Assign</span>
              </TabsTrigger>
              <TabsTrigger value="moderation" className="text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden sm:inline">Moderation</span>
                <span className="sm:hidden">Mod</span>
              </TabsTrigger>
              <TabsTrigger value="session-prep" className="text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden sm:inline">Session Prep</span>
                <span className="sm:hidden">Prep</span>
              </TabsTrigger>
              <TabsTrigger value="verification" className="text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden sm:inline">Verification</span>
                <span className="sm:hidden">Verify</span>
              </TabsTrigger>
              <TabsTrigger value="subscription" className="text-xs sm:text-sm px-2 sm:px-3">
                <span className="hidden sm:inline">Subscription</span>
                <span className="sm:hidden">Plan</span>
              </TabsTrigger>
            </TabsList>
          </div>
          
          {/* Action Buttons - Separate Row */}
          <div className="flex gap-2 flex-wrap">
            <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Invite Client</span>
                  <span className="sm:hidden">Invite</span>
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Invite a Client</DialogTitle>
                  <DialogDescription>
                    Enter your client's email address. They must have a TheraLink account.
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="email">Client Email</Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="client@example.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setInviteOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleInviteClient} disabled={inviting || !inviteEmail.trim()}>
                    {inviting ? 'Sending...' : 'Send Invitation'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={assignOpen} onOpenChange={setAssignOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <FileText className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">New Assignment</span>
                  <span className="sm:hidden">Assign</span>
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg">
                <DialogHeader>
                  <DialogTitle>Create Assignment</DialogTitle>
                  <DialogDescription>
                    Assign homework to your client. They'll see it in their dashboard.
                    </DialogDescription>
                  </DialogHeader>
                  <div className="space-y-4 py-4">
                    <div className="space-y-2">
                      <Label>Client</Label>
                      <Select value={assignClientId} onValueChange={setAssignClientId}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a client" />
                        </SelectTrigger>
                        <SelectContent>
                          {activeClients.map((client) => (
                            <SelectItem key={client.client_user_id} value={client.client_user_id}>
                              {client.profile.nickname || client.profile.email}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Assignment Type</Label>
                      <Select value={assignType} onValueChange={setAssignType}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="track">Track</SelectItem>
                          <SelectItem value="module">Module</SelectItem>
                          <SelectItem value="skill">Skill Practice</SelectItem>
                          <SelectItem value="journal_prompt">Journal Prompt</SelectItem>
                          <SelectItem value="custom">Custom</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {assignType === 'track' && (
                      <div className="space-y-2">
                        <Label>Select Track</Label>
                        <Select value={assignItemId} onValueChange={(val) => {
                          setAssignItemId(val);
                          const track = tracks.find(t => t.id === val);
                          if (track) setAssignTitle(`Complete: ${track.name}`);
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a track" />
                          </SelectTrigger>
                          <SelectContent>
                            {tracks.map((track) => (
                              <SelectItem key={track.id} value={track.id}>
                                {track.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {assignType === 'skill' && (
                      <div className="space-y-2">
                        <Label>Select Skill</Label>
                        <Select value={assignItemId} onValueChange={(val) => {
                          setAssignItemId(val);
                          const skill = skills.find(s => s.id === val);
                          if (skill) setAssignTitle(`Practice: ${skill.name}`);
                        }}>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a skill" />
                          </SelectTrigger>
                          <SelectContent>
                            {skills.map((skill) => (
                              <SelectItem key={skill.id} value={skill.id}>
                                {skill.name} ({skill.category})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        placeholder="Assignment title"
                        value={assignTitle}
                        onChange={(e) => setAssignTitle(e.target.value)}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Instructions (optional)</Label>
                      <Textarea
                        placeholder="Add any specific instructions for your client..."
                        value={assignInstructions}
                        onChange={(e) => setAssignInstructions(e.target.value)}
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Due Date (optional)</Label>
                      <Input
                        type="date"
                        value={assignDueDate}
                        onChange={(e) => setAssignDueDate(e.target.value)}
                      />
                    </div>
                  </div>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => {
                      resetAssignmentForm();
                      setAssignOpen(false);
                    }}>
                      Cancel
                    </Button>
                    <Button 
                      onClick={handleCreateAssignment} 
                      disabled={assigning || !assignClientId || !assignTitle.trim()}
                    >
                      {assigning ? 'Creating...' : 'Create Assignment'}
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
          </div>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            {activeClients.length === 0 && pendingClients.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No clients yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Invite your first client to get started with the therapist portal.
                  </p>
                  <Button onClick={() => setInviteOpen(true)}>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Invite Client
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                {/* Clients needing attention */}
                {activeClients.filter(c => c.hasRiskFlag).length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-sm font-medium text-destructive mb-2 flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4" />
                      Needs Attention
                    </h3>
                    <div className="space-y-2">
                      {activeClients.filter(c => c.hasRiskFlag).map((client) => (
                        <Card key={client.id} className="border-destructive/30 bg-destructive/5">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-destructive/20 flex items-center justify-center">
                                  <AlertTriangle className="h-5 w-5 text-destructive" />
                                </div>
                                <div>
                                  <p className="font-medium">
                                    {client.profile.nickname || client.profile.email}
                                  </p>
                                  <p className="text-sm text-destructive">Active risk flag</p>
                                </div>
                              </div>
                              <Link to={`/therapist/client/${client.client_user_id}`}>
                                <Button variant="destructive" size="sm">
                                  View Details
                                  <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                              </Link>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}

                {/* Active clients */}
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    Active Clients ({activeClients.length})
                  </h3>
                  <div className="grid gap-3">
                    {activeClients.filter(c => !c.hasRiskFlag).map((client) => (
                      <Card key={client.id} className="hover:border-primary/30 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-lg font-semibold text-primary">
                                  {(client.profile.nickname || client.profile.email)[0].toUpperCase()}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium">
                                  {client.profile.nickname || client.profile.email}
                                </p>
                                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                                  {client.lastCheckIn && (
                                    <span className="flex items-center gap-1">
                                      {client.moodTrend === 'up' && <TrendingUp className="h-3 w-3 text-success" />}
                                      {client.moodTrend === 'down' && <TrendingDown className="h-3 w-3 text-destructive" />}
                                      {client.moodTrend === 'stable' && <Minus className="h-3 w-3" />}
                                      Mood: {client.lastCheckIn.mood_int}/10
                                    </span>
                                  )}
                                  {client.pendingAssignments !== undefined && client.pendingAssignments > 0 && (
                                    <span>{client.pendingAssignments} pending tasks</span>
                                  )}
                                  {client.lastCheckIn && (
                                    <span>
                                      Last check-in: {differenceInDays(new Date(), new Date(client.lastCheckIn.created_at))} days ago
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setChatClient({
                                    therapistClientId: client.therapistClientId || client.id,
                                    name: client.profile.nickname || client.profile.email,
                                  });
                                  setChatOpen(true);
                                }}
                                title="Chat"
                              >
                                <MessageCircle className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setVideoClient({
                                    therapistClientId: client.therapistClientId || client.id,
                                    name: client.profile.nickname || client.profile.email,
                                  });
                                  setVideoModalOpen(true);
                                }}
                                title="Schedule Video"
                              >
                                <Video className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleGenerateSessionPrep(client.client_user_id)}
                              >
                                <Brain className="h-4 w-4 mr-1" />
                                Prep
                              </Button>
                              <Link to={`/therapist/client/${client.client_user_id}`}>
                                <Button variant="outline" size="sm">
                                  View
                                  <ChevronRight className="h-4 w-4 ml-1" />
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* Pending invitations */}
                {pendingClients.length > 0 && (
                  <div>
                    <h3 className="text-sm font-medium text-muted-foreground mb-2">
                      Pending Invitations ({pendingClients.length})
                    </h3>
                    <div className="grid gap-2">
                      {pendingClients.map((client) => (
                        <Card key={client.id} className="bg-muted/30">
                          <CardContent className="p-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center">
                                  <Mail className="h-5 w-5 text-muted-foreground" />
                                </div>
                                <div>
                                  <p className="font-medium">{client.profile.email}</p>
                                  <p className="text-sm text-muted-foreground">
                                    Invited {format(new Date(client.invited_at), 'MMM d, yyyy')}
                                  </p>
                                </div>
                              </div>
                              <Badge variant="secondary">Pending</Badge>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Assignments Tab */}
          <TabsContent value="assignments" className="space-y-4">
            {assignments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No assignments yet</h3>
                  <p className="text-muted-foreground mb-4">
                    Create homework assignments for your clients to work on between sessions.
                  </p>
                  <Button onClick={() => setAssignOpen(true)}>
                    <FileText className="h-4 w-4 mr-2" />
                    Create Assignment
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {assignments.map((assignment) => (
                  <Card key={assignment.id}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Badge variant={
                              assignment.status === 'completed' ? 'default' :
                              assignment.status === 'started' ? 'secondary' : 'outline'
                            }>
                              {assignment.status}
                            </Badge>
                            <Badge variant="outline" className="capitalize">
                              {assignment.assignment_type.replace('_', ' ')}
                            </Badge>
                          </div>
                          <h4 className="font-medium">{assignment.title}</h4>
                          <p className="text-sm text-muted-foreground">
                            For: {assignment.client?.nickname || assignment.client?.email || 'Unknown'}
                          </p>
                          {assignment.due_date && (
                            <p className="text-sm text-muted-foreground">
                              Due: {format(new Date(assignment.due_date), 'MMM d, yyyy')}
                            </p>
                          )}
                        </div>
                        {assignment.status === 'completed' && (
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Session Prep Tab */}
          <TabsContent value="session-prep" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="h-5 w-5 text-primary" />
                  AI Session Prep
                </CardTitle>
                <CardDescription>
                  Generate an AI-powered summary of your client's recent activity to prepare for your session.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Select value={prepClientId || ''} onValueChange={setPrepClientId}>
                      <SelectTrigger className="w-full sm:w-64">
                        <SelectValue placeholder="Select a client" />
                      </SelectTrigger>
                      <SelectContent>
                        {activeClients.map((client) => (
                          <SelectItem key={client.client_user_id} value={client.client_user_id}>
                            {client.profile.nickname || client.profile.email}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={() => prepClientId && handleGenerateSessionPrep(prepClientId)}
                      disabled={!prepClientId || prepLoading}
                    >
                      {prepLoading ? 'Generating...' : 'Generate Prep'}
                    </Button>
                  </div>

                  {sessionPrep && (
                    <div className="p-4 bg-muted/50 rounded-lg border">
                      <h4 className="font-medium mb-2">Session Prep Summary</h4>
                      <div className="prose prose-sm max-w-none text-muted-foreground whitespace-pre-wrap">
                        {sessionPrep}
                      </div>
                    </div>
                  )}

                  {prepLoading && (
                    <div className="p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4" />
                      <p className="text-muted-foreground">Analyzing client data...</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Moderation Tab */}
          <TabsContent value="moderation" className="space-y-4">
            <ModerationTab />
          </TabsContent>

          {/* Verification Tab */}
          <TabsContent value="verification" className="space-y-6">
            <VerificationStatus />
            <CredentialSubmissionForm />
          </TabsContent>

          {/* Subscription Tab */}
          <TabsContent value="subscription" className="space-y-4">
            <TherapistSubscriptionCard />
          </TabsContent>
        </Tabs>
      </main>

      {/* Upgrade Modal */}
      <TherapistUpgradeModal 
        open={upgradeModalOpen} 
        onOpenChange={setUpgradeModalOpen}
        reason={upgradeReason}
      />

      {/* Chat Drawer */}
      {chatClient && (
        <ChatDrawer
          open={chatOpen}
          onOpenChange={setChatOpen}
          therapistClientId={chatClient.therapistClientId}
          otherPartyName={chatClient.name}
        />
      )}

      {/* Schedule Video Modal */}
      {videoClient && (
        <ScheduleVideoModal
          open={videoModalOpen}
          onOpenChange={setVideoModalOpen}
          therapistClientId={videoClient.therapistClientId}
          clientName={videoClient.name}
        />
      )}

      <MobileBottomNav />
    </div>
  );
}
