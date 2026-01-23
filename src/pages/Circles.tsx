import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Users, Clock, ArrowLeft, UserPlus, UserMinus, ExternalLink, AlertTriangle, CheckCircle2, BookOpen, Target, Bell, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';

import { MobileBottomNav } from '@/components/MobileBottomNav';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

interface AgendaTemplate {
  id: string;
  agenda_title: string;
  objective: string;
  agenda_steps: unknown[];
  moderator_prompts: unknown[];
  guided_exercise: string | null;
  red_flags_to_watch: unknown[];
  phase: string;
  topic_category: string;
}

interface Circle {
  id: string;
  title: string;
  topic: string;
  description: string;
  timezone: string;
  schedule_text: string;
  max_size: number;
  agenda_template_id: string | null;
  circle_label: string;
  day_of_week: number | null;
  start_time: string | null;
}

interface CircleMember {
  id: string;
  circle_id: string;
  user_id: string;
  status: string;
}

interface WaitlistInvite {
  id: string;
  circle_id: string;
  user_id: string;
  invited_at: string;
  expires_at: string;
  status: string;
}

interface GroupedCircles {
  topic: string;
  topicLabel: string;
  agenda: AgendaTemplate | null;
  circles: Circle[];
}

const communityRules = [
  'No self-harm instructions or graphic descriptions.',
  'No diagnosis or medical advice.',
  'Be respectful: no harassment, threats, hate, or coercion.',
  'No solicitation, spam, or off-platform recruiting.',
  'Follow session agendas and time limits.',
  'Respect privacy — do not share personal details.'
];

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const TOPIC_LABELS: Record<string, string> = {
  anxiety: 'Anxiety',
  burnout: 'Burnout Recovery',
  emotional_regulation: 'Emotional Regulation',
  conflict: 'Conflict & Communication',
  focus: 'Focus & Clarity',
  life_transitions: 'Life Transitions',
  depression: 'Low Mood Support',
  overthinking: 'Overthinking & Rumination',
  self_worth: 'Self-Worth & Confidence',
  loneliness: 'Loneliness & Connection',
  relationships: 'Relationship Support'
};

export default function Circles() {
  usePageMeta(PAGE_META.circles);
  const [circles, setCircles] = useState<Circle[]>([]);
  const [meetingLinks, setMeetingLinks] = useState<Record<string, string | null>>({});
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [memberships, setMemberships] = useState<CircleMember[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [waitlistCounts, setWaitlistCounts] = useState<Record<string, number>>({});
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [pendingInvite, setPendingInvite] = useState<WaitlistInvite | null>(null);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportNotes, setReportNotes] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportingCircle, setReportingCircle] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');

  const { user, profile, userRole, loading: authLoading } = useAuth();
  const { isPremium, loading: subscriptionLoading } = useSubscription();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    if (profile?.timezone) {
      setUserTimezone(profile.timezone);
    } else {
      setUserTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone);
    }
  }, [profile]);

  const fetchData = async () => {
    // Fetch circles from public view (excludes meeting_link for security)
    const { data: circleData } = await supabase
      .from('circles_public')
      .select('id, title, topic, description, timezone, schedule_text, max_size, agenda_template_id, circle_label, day_of_week, start_time')
      .order('topic')
      .order('circle_label');

    if (circleData) setCircles(circleData as Circle[]);

    // Fetch agenda templates
    const { data: agendaData } = await supabase
      .from('agenda_templates')
      .select('*')
      .order('phase', { ascending: true });

    if (agendaData) {
      setAgendaTemplates(agendaData as AgendaTemplate[]);
    }

    // Fetch user's memberships
    const { data: memberData } = await supabase
      .from('circle_members')
      .select('*')
      .eq('user_id', user!.id);

    if (memberData) {
      setMemberships(memberData);
      
      // Fetch meeting links securely for active memberships
      const activeMemberships = memberData.filter(m => m.status === 'active');
      const linkPromises = activeMemberships.map(async (m) => {
        const { data: linkData } = await supabase
          .rpc('get_circle_meeting_link', { _circle_id: m.circle_id });
        return { circleId: m.circle_id, link: linkData };
      });
      
      const links = await Promise.all(linkPromises);
      const linkMap: Record<string, string | null> = {};
      links.forEach(({ circleId, link }) => {
        linkMap[circleId] = link;
      });
      setMeetingLinks(linkMap);
    }

    // Fetch active member counts using RPC function (bypasses RLS for aggregate counts)
    const { data: countData } = await supabase.rpc('get_circle_member_counts');

    if (countData) {
      const activeCounts: Record<string, number> = {};
      const waitCounts: Record<string, number> = {};
      countData.forEach((row: { circle_id: string; active_count: number; waitlist_count: number }) => {
        activeCounts[row.circle_id] = Number(row.active_count) || 0;
        waitCounts[row.circle_id] = Number(row.waitlist_count) || 0;
      });
      setMemberCounts(activeCounts);
      setWaitlistCounts(waitCounts);
    }

    // Check for pending waitlist invites
    const { data: inviteData } = await supabase
      .from('circle_waitlist_invites')
      .select('*')
      .eq('user_id', user!.id)
      .eq('status', 'pending')
      .gt('expires_at', new Date().toISOString())
      .limit(1);

    if (inviteData && inviteData.length > 0) {
      setPendingInvite(inviteData[0] as WaitlistInvite);
    } else {
      setPendingInvite(null);
    }

    // Check for risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('id')
      .eq('user_id', user!.id)
      .eq('resolved', false)
      .limit(1);

    setHasRiskFlag(flagData && flagData.length > 0);
  };

  const getAgendaForCircle = (circle: Circle): AgendaTemplate | null => {
    if (!circle.agenda_template_id) return null;
    return agendaTemplates.find(a => a.id === circle.agenda_template_id) || null;
  };

  const getMembershipStatus = (circleId: string) => {
    const membership = memberships.find((m) => m.circle_id === circleId);
    return membership?.status || null;
  };

  const hasActiveCircle = () => {
    // Admins and moderators can join multiple circles
    if (userRole === 'admin' || userRole === 'moderator') {
      return false;
    }
    return memberships.some((m) => m.status === 'active');
  };

  const getCircleDisplayName = (circle: Circle): string => {
    const dayName = circle.day_of_week !== null ? DAY_NAMES[circle.day_of_week] : '';
    const time = circle.start_time ? formatTime(circle.start_time) : '';
    return `${circle.title} ${circle.circle_label} — ${dayName} ${time}`;
  };

  const formatTime = (timeStr: string): string => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
    return `${displayHour}:${minutes} ${ampm}`;
  };

  const groupCirclesByTopic = (): GroupedCircles[] => {
    const groups: Record<string, GroupedCircles> = {};
    
    circles.forEach(circle => {
      if (!groups[circle.topic]) {
        const agenda = getAgendaForCircle(circle);
        groups[circle.topic] = {
          topic: circle.topic,
          topicLabel: TOPIC_LABELS[circle.topic] || circle.topic,
          agenda,
          circles: []
        };
      }
      groups[circle.topic].circles.push(circle);
    });

    return Object.values(groups).sort((a, b) => a.topicLabel.localeCompare(b.topicLabel));
  };

  const isTopicFullyBooked = (group: GroupedCircles): boolean => {
    return group.circles.every(circle => {
      const count = memberCounts[circle.id] || 0;
      return count >= circle.max_size;
    });
  };

  const handleJoinCircle = async (circleId: string) => {
    if (!user) return;

    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return;

    const currentCount = memberCounts[circleId] || 0;
    const isFull = currentCount >= circle.max_size;

    // If full, add to waitlist
    if (isFull) {
      setLoading(true);
      try {
        const { error } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleId,
            user_id: user.id,
            status: 'waitlist'
          });

        if (error) throw error;

        await fetchData();
        
        toast({
          title: "You're on the waitlist",
          description: "We'll notify you when a spot opens or another session is scheduled.",
        });
      } catch (error: any) {
        toast({
          title: 'Error',
          description: error.message || 'Something went wrong.',
          variant: 'destructive',
        });
      } finally {
        setLoading(false);
      }
      return;
    }

    const isStaff = userRole === 'admin' || userRole === 'moderator';
    
    // Check if user already has an active circle - provide detailed message (skip for staff)
    if (!isStaff && hasActiveCircle()) {
      const activeMembership = memberships.find(m => m.status === 'active');
      const activeCircle = circles.find(c => c.id === activeMembership?.circle_id);
      const circleDisplayName = activeCircle 
        ? `${activeCircle.title} ${activeCircle.circle_label}` 
        : 'another circle';
      toast({
        title: 'Already in a circle',
        description: `You're a member of ${circleDisplayName}. Leave it first to join another.`,
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Check if user already has ANY membership in this circle
      const { data: existingMembership } = await supabase
        .from('circle_members')
        .select('id, status')
        .eq('circle_id', circleId)
        .eq('user_id', user.id)
        .maybeSingle();

      if (existingMembership) {
        // If already active, just show message
        if (existingMembership.status === 'active') {
          setLoading(false);
          toast({
            title: 'Already a member',
            description: 'You are already an active member of this circle.',
          });
          return;
        }
        
        // Update existing membership to active
        const { error } = await supabase
          .from('circle_members')
          .update({ status: 'active' })
          .eq('id', existingMembership.id);

        if (error) throw error;
      } else {
        // No existing membership - insert new one
        const { error } = await supabase
          .from('circle_members')
          .insert({
            circle_id: circleId,
            user_id: user.id,
            status: 'active'
          });

        if (error) throw error;
      }

      await fetchData();
      
      toast({
        title: 'Joined circle',
        description: 'Welcome to the circle! Check the schedule for upcoming sessions.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLeaveCircle = async (circleId: string) => {
    if (!user) return;

    const membership = memberships.find(m => m.circle_id === circleId);
    const wasActive = membership?.status === 'active';

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user.id);

      if (error) throw error;

      // If user was active, trigger waitlist invite for next person
      if (wasActive) {
        await triggerWaitlistInvite(circleId);
      }

      await fetchData();
      
      toast({
        title: 'Left circle',
        description: 'You have left the circle.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const triggerWaitlistInvite = async (circleId: string) => {
    // Get the first person on the waitlist for this circle
    const { data: waitlistMembers } = await supabase
      .from('circle_members')
      .select('*')
      .eq('circle_id', circleId)
      .eq('status', 'waitlist')
      .order('joined_at', { ascending: true })
      .limit(1);

    if (waitlistMembers && waitlistMembers.length > 0) {
      const nextUser = waitlistMembers[0];
      
      // Create a waitlist invite
      await supabase
        .from('circle_waitlist_invites')
        .insert({
          circle_id: circleId,
          user_id: nextUser.user_id,
          status: 'pending'
        });
    }
  };

  const handleAcceptInvite = async () => {
    if (!pendingInvite || !user) return;

    const isStaff = userRole === 'admin' || userRole === 'moderator';
    
    // Check if user already has an active circle (skip for staff)
    if (!isStaff && hasActiveCircle()) {
      toast({
        title: 'Already in a circle',
        description: 'You can only be active in one circle at a time. Leave your current circle first.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      // Update invite status
      await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'accepted' })
        .eq('id', pendingInvite.id);

      // Update membership to active
      await supabase
        .from('circle_members')
        .update({ status: 'active' })
        .eq('circle_id', pendingInvite.circle_id)
        .eq('user_id', user.id);

      await fetchData();
      
      toast({
        title: 'Welcome to the circle!',
        description: 'You are now an active member. Check the schedule for upcoming sessions.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeclineInvite = async () => {
    if (!pendingInvite || !user) return;

    setLoading(true);
    try {
      // Update invite status
      await supabase
        .from('circle_waitlist_invites')
        .update({ status: 'declined' })
        .eq('id', pendingInvite.id);

      // Remove from waitlist
      await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', pendingInvite.circle_id)
        .eq('user_id', user.id);

      // Trigger invite for next person
      await triggerWaitlistInvite(pendingInvite.circle_id);

      await fetchData();
      
      toast({
        title: 'Invite declined',
        description: 'You have been removed from the waitlist.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const getTimeRemaining = (expiresAt: string): string => {
    const now = new Date();
    const expires = new Date(expiresAt);
    const diff = expires.getTime() - now.getTime();
    
    if (diff <= 0) return 'Expired';
    
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    
    if (hours > 0) return `${hours}h ${minutes}m remaining`;
    return `${minutes}m remaining`;
  };

  const handleReport = async () => {
    if (!user || !reportingCircle || !reportType) return;

    // Validate and sanitize report notes (limit to 1000 characters)
    const sanitizedNotes = reportNotes.trim().slice(0, 1000) || null;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('moderation_logs')
        .insert({
          circle_id: reportingCircle,
          reporter_user_id: user.id,
          incident_type: reportType as any,
          notes: sanitizedNotes
        });

      if (error) throw error;

      setReportDialogOpen(false);
      setReportNotes('');
      setReportType('');
      setReportingCircle(null);

      toast({
        title: 'Report submitted',
        description: 'Thank you for helping keep our community safe.',
      });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || subscriptionLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Premium gate - show upgrade prompt for free users
  if (!isPremium) {
    return (
      <div className="min-h-screen flex flex-col bg-background pb-20 md:pb-0">
        {/* Header */}
        <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <Link to="/dashboard" className="flex items-center gap-2">
              <TheralinkLogo size="lg" />
              <span className="text-xl font-bold text-foreground">THERALINK</span>
            </Link>
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center p-6">
          <Card className="max-w-md text-center">
            <CardHeader>
              <div className="w-16 h-16 mx-auto rounded-full bg-muted flex items-center justify-center mb-4">
                <Lock className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle>Peer Circles are a Premium Feature</CardTitle>
              <CardDescription>
                Connect with others on similar journeys in moderated, safe group sessions.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-left space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  11 topic-based support groups
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Weekly live sessions
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Professional moderation
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Structured agendas
                </li>
              </ul>
              <SubscriptionCard compact />
            </CardContent>
          </Card>
        </main>
        <MobileBottomNav />
      </div>
    );
  }

  const groupedCircles = groupCirclesByTopic();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <TheralinkLogo size="lg" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </Link>
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8 pb-24 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Peer Circles</h1>
            <p className="text-muted-foreground">
              Moderated group support sessions. No private messaging. Safe boundaries.
            </p>
          </div>

          {hasRiskFlag && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <p className="text-sm text-destructive">
                Access to circles is temporarily limited. Please visit the{' '}
                <Link to="/get-help" className="underline">Get Help page</Link>.
              </p>
            </div>
          )}

          {/* Pending Invite Banner */}
          {pendingInvite && (
            <Card className="mb-6 border-primary bg-primary/5">
              <CardContent className="py-4">
                <div className="flex items-start gap-3">
                  <Bell className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground mb-1">A spot has opened up!</p>
                    <p className="text-sm text-muted-foreground mb-3">
                      {circles.find(c => c.id === pendingInvite.circle_id)?.title || 'A circle'} has a spot available for you.
                    </p>
                    <p className="text-xs text-primary mb-3">
                      {getTimeRemaining(pendingInvite.expires_at)}
                    </p>
                    <div className="flex gap-2">
                      <Button size="sm" onClick={handleAcceptInvite} disabled={loading}>
                        Accept & Join
                      </Button>
                      <Button variant="outline" size="sm" onClick={handleDeclineInvite} disabled={loading}>
                        Decline
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Community Rules */}
          <Card className="mb-6 border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <Users className="h-4 w-4 text-primary" />
                Community Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="grid gap-1 text-sm text-muted-foreground">
                {communityRules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                    {rule}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Circles Grouped by Topic */}
          <div className="space-y-8">
            {groupedCircles.map((group) => {
              const allFull = isTopicFullyBooked(group);
              
              return (
                <div key={group.topic} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-foreground">{group.topicLabel}</h2>
                    {allFull && (
                      <Badge variant="secondary" className="text-xs">All sessions full</Badge>
                    )}
                  </div>
                  
                  {/* Topic-level full message */}
                  {allFull && (
                    <Card className="border-muted bg-muted/30">
                      <CardContent className="py-4">
                        <p className="text-sm text-muted-foreground">
                          All circles for this topic are currently full. Join the waitlist to be notified when a spot opens or a new circle is created.
                        </p>
                      </CardContent>
                    </Card>
                  )}

                  {/* Agenda Section (show once per topic) */}
                  {group.agenda && (
                    <Accordion type="single" collapsible className="w-full">
                      <AccordionItem value="agenda" className="border rounded-lg bg-card">
                        <AccordionTrigger className="px-4 text-sm hover:no-underline">
                          <div className="flex items-center gap-2">
                            <BookOpen className="h-4 w-4 text-primary" />
                            <span>Session Agenda: {group.agenda.agenda_title}</span>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4">
                          <div className="space-y-4 pt-2">
                            <div className="flex items-start gap-2">
                              <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                              <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase">Objective</p>
                                <p className="text-sm text-foreground">{group.agenda.objective}</p>
                              </div>
                            </div>
                            
                            <div>
                              <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Session Steps</p>
                              <ul className="space-y-1">
                                {(group.agenda.agenda_steps as string[]).map((step, i) => (
                                  <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                    <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                                      {i + 1}
                                    </span>
                                    {step}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {group.agenda.guided_exercise && (
                              <div className="p-3 bg-accent/50 rounded-lg">
                                <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Guided Exercise</p>
                                <p className="text-sm text-foreground">{group.agenda.guided_exercise}</p>
                              </div>
                            )}
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Circle Cards */}
                  <div className="grid gap-3">
                    {group.circles.map((circle) => {
                      const status = getMembershipStatus(circle.id);
                      const memberCount = memberCounts[circle.id] || 0;
                      const isFull = memberCount >= circle.max_size;
                      const spotsLeft = circle.max_size - memberCount;

                      return (
                        <Card 
                          key={circle.id}
                          className={`${hasRiskFlag ? 'opacity-50' : ''}`}
                        >
                          <CardContent className="py-4">
                            <div className="flex items-center justify-between flex-wrap gap-2">
                              <div className="flex items-center gap-3">
                                <div>
                                  <p className="font-medium text-foreground">
                                    {circle.title} {circle.circle_label} — {circle.day_of_week !== null ? DAY_NAMES[circle.day_of_week] : ''} {circle.start_time ? formatTime(circle.start_time) : ''}
                                  </p>
                                  <div className="flex items-center gap-3 mt-1 text-sm text-muted-foreground">
                                    <span className="flex items-center gap-1">
                                      <Users className="h-3 w-3" />
                                      {memberCount}/{circle.max_size}
                                    </span>
                                    {isFull ? (
                                      <Badge variant="secondary" className="text-xs">Full</Badge>
                                    ) : (
                                      <Badge variant="outline" className="text-xs text-primary border-primary/30">
                                        {spotsLeft} {spotsLeft === 1 ? 'spot' : 'spots'} left
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                {status === 'active' ? (
                                  <>
                                    <Badge variant="default" className="mr-2">Member</Badge>
                                    {meetingLinks[circle.id] && (
                                      <a href={meetingLinks[circle.id]!} target="_blank" rel="noopener noreferrer">
                                        <Button variant="hero" size="sm">
                                          <ExternalLink className="h-4 w-4" />
                                          Join Meeting
                                        </Button>
                                      </a>
                                    )}
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleLeaveCircle(circle.id)}
                                      disabled={loading}
                                    >
                                      <UserMinus className="h-4 w-4" />
                                      Leave
                                    </Button>
                                    <Dialog open={reportDialogOpen && reportingCircle === circle.id} onOpenChange={(open) => {
                                      setReportDialogOpen(open);
                                      if (open) setReportingCircle(circle.id);
                                    }}>
                                      <DialogTrigger asChild>
                                        <Button variant="ghost" size="sm">
                                          <AlertTriangle className="h-4 w-4" />
                                        </Button>
                                      </DialogTrigger>
                                      <DialogContent>
                                        <DialogHeader>
                                          <DialogTitle>Report an Issue</DialogTitle>
                                          <DialogDescription>
                                            Help us keep the community safe by reporting any concerns.
                                          </DialogDescription>
                                        </DialogHeader>
                                        <div className="space-y-4">
                                          <div className="space-y-2">
                                            <Label>Type of Issue</Label>
                                            <Select value={reportType} onValueChange={setReportType}>
                                              <SelectTrigger>
                                                <SelectValue placeholder="Select issue type" />
                                              </SelectTrigger>
                                              <SelectContent>
                                                <SelectItem value="harassment">Harassment</SelectItem>
                                                <SelectItem value="self_harm_language">Self-harm language</SelectItem>
                                                <SelectItem value="medical_advice">Medical advice given</SelectItem>
                                                <SelectItem value="boundary_violation">Boundary violation</SelectItem>
                                                <SelectItem value="spam">Spam</SelectItem>
                                                <SelectItem value="other">Other</SelectItem>
                                              </SelectContent>
                                            </Select>
                                          </div>
                                          <div className="space-y-2">
                                            <Label>Details (optional)</Label>
                                            <Textarea
                                              value={reportNotes}
                                              onChange={(e) => setReportNotes(e.target.value)}
                                              placeholder="Describe what happened..."
                                              rows={3}
                                            />
                                          </div>
                                          <Button 
                                            variant="destructive" 
                                            className="w-full"
                                            onClick={handleReport}
                                            disabled={!reportType || loading}
                                          >
                                            Submit Report
                                          </Button>
                                        </div>
                                      </DialogContent>
                                    </Dialog>
                                  </>
                                ) : status === 'waitlist' ? (
                                  <>
                                    <Badge variant="secondary" className="mr-2">Waitlisted</Badge>
                                    <Button 
                                      variant="outline" 
                                      size="sm"
                                      onClick={() => handleLeaveCircle(circle.id)}
                                      disabled={loading}
                                    >
                                      <UserMinus className="h-4 w-4" />
                                      Leave Waitlist
                                    </Button>
                                  </>
                                ) : isFull ? (
                                  <div className="flex flex-col items-end gap-1">
                                    <Button 
                                      variant="secondary" 
                                      size="sm"
                                      onClick={() => handleJoinCircle(circle.id)}
                                      disabled={loading || hasRiskFlag}
                                    >
                                      <UserPlus className="h-4 w-4" />
                                      Join waitlist
                                    </Button>
                                    <p className="text-xs text-muted-foreground max-w-[200px] text-right">
                                      This circle is currently full to keep it safe and supportive.
                                    </p>
                                  </div>
                                ) : (
                                  <Button 
                                    variant="hero" 
                                    size="sm"
                                    onClick={() => handleJoinCircle(circle.id)}
                                    disabled={loading || hasRiskFlag || hasActiveCircle()}
                                  >
                                    <UserPlus className="h-4 w-4" />
                                    Join circle
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <MobileBottomNav />
    </div>
  );
}
