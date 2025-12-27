import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, Users, Clock, Globe, ArrowLeft, UserPlus, UserMinus, ExternalLink, AlertTriangle, CheckCircle2, BookOpen, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import { GetHelpButton } from '@/components/GetHelpButton';
import { Footer } from '@/components/Footer';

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
  meeting_link: string;
  agenda_template_id: string | null;
}

interface CircleMember {
  id: string;
  circle_id: string;
  user_id: string;
  status: string;
}

const communityRules = [
  'No self-harm instructions or graphic descriptions.',
  'No diagnosis or medical advice.',
  'Be respectful: no harassment, threats, hate, or coercion.',
  'No solicitation, spam, or off-platform recruiting.',
  'Follow session agendas and time limits.',
  'Respect privacy — do not share personal details.'
];

export default function Circles() {
  const [circles, setCircles] = useState<Circle[]>([]);
  const [agendaTemplates, setAgendaTemplates] = useState<AgendaTemplate[]>([]);
  const [memberships, setMemberships] = useState<CircleMember[]>([]);
  const [memberCounts, setMemberCounts] = useState<Record<string, number>>({});
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [reportDialogOpen, setReportDialogOpen] = useState(false);
  const [reportNotes, setReportNotes] = useState('');
  const [reportType, setReportType] = useState('');
  const [reportingCircle, setReportingCircle] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [userTimezone, setUserTimezone] = useState<string>('UTC');

  const { user, profile, loading: authLoading } = useAuth();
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
    // Fetch circles
    const { data: circleData } = await supabase
      .from('circles')
      .select('*')
      .order('title');

    if (circleData) setCircles(circleData);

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

    if (memberData) setMemberships(memberData);

    // Fetch member counts for each circle
    const { data: countData } = await supabase
      .from('circle_members')
      .select('circle_id, status')
      .eq('status', 'active');

    if (countData) {
      const counts: Record<string, number> = {};
      countData.forEach((m) => {
        counts[m.circle_id] = (counts[m.circle_id] || 0) + 1;
      });
      setMemberCounts(counts);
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

  const getAgendaForCircle = (circleId: string): AgendaTemplate | null => {
    const circle = circles.find(c => c.id === circleId);
    if (!circle?.agenda_template_id) return null;
    return agendaTemplates.find(a => a.id === circle.agenda_template_id) || null;
  };

  const getMembershipStatus = (circleId: string) => {
    const membership = memberships.find((m) => m.circle_id === circleId);
    return membership?.status || null;
  };

  const hasActiveCircle = () => {
    return memberships.some((m) => m.status === 'active');
  };

  const formatScheduleInUserTimezone = (scheduleText: string, circleTimezone: string) => {
    // Simple display showing both times
    if (userTimezone !== circleTimezone) {
      return `${scheduleText} (${circleTimezone}) — displayed in your timezone: ${userTimezone}`;
    }
    return scheduleText;
  };

  const handleJoinCircle = async (circleId: string) => {
    if (!user) return;

    const circle = circles.find((c) => c.id === circleId);
    if (!circle) return;

    const currentCount = memberCounts[circleId] || 0;
    const status = currentCount < circle.max_size ? 'active' : 'waitlist';

    // Check if user already has an active circle
    if (status === 'active' && hasActiveCircle()) {
      toast({
        title: 'Already in a circle',
        description: 'You can only be active in one circle at a time. Leave your current circle first.',
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_members')
        .insert({
          circle_id: circleId,
          user_id: user.id,
          status
        });

      if (error) throw error;

      await fetchData();
      
      toast({
        title: status === 'active' ? 'Joined circle' : 'Added to waitlist',
        description: status === 'active' 
          ? 'Welcome to the circle! Check the schedule for upcoming sessions.'
          : "You're on the waitlist. We'll notify you when a spot opens.",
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

    setLoading(true);
    try {
      const { error } = await supabase
        .from('circle_members')
        .delete()
        .eq('circle_id', circleId)
        .eq('user_id', user.id);

      if (error) throw error;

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

  const handleReport = async () => {
    if (!user || !reportingCircle || !reportType) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('moderation_logs')
        .insert({
          circle_id: reportingCircle,
          moderator_user_id: user.id,
          incident_type: reportType as any,
          notes: reportNotes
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
          <Link to="/dashboard">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Dashboard
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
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

          {/* Circles List */}
          <div className="space-y-4">
            {circles.map((circle, index) => {
              const status = getMembershipStatus(circle.id);
              const memberCount = memberCounts[circle.id] || 0;
              const isFull = memberCount >= circle.max_size;
              const agenda = getAgendaForCircle(circle.id);

              return (
                <Card 
                  key={circle.id}
                  className={`animate-slide-up ${hasRiskFlag ? 'opacity-50' : ''}`}
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{circle.title}</CardTitle>
                        <CardDescription className="mt-1">{circle.description}</CardDescription>
                      </div>
                      {status && (
                        <Badge variant={status === 'active' ? 'default' : 'secondary'}>
                          {status === 'active' ? 'Member' : 'Waitlisted'}
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Users className="h-4 w-4" />
                        {memberCount}/{circle.max_size} members
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {circle.schedule_text}
                      </div>
                      <div className="flex items-center gap-1">
                        <Globe className="h-4 w-4" />
                        {circle.timezone}
                      </div>
                    </div>

                    {/* Show timezone note if different */}
                    {circle.timezone && userTimezone && circle.timezone !== userTimezone && (
                      <p className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                        Times shown in circle's timezone. Your timezone: {userTimezone}
                      </p>
                    )}

                    {/* Agenda Section */}
                    {agenda && (
                      <Accordion type="single" collapsible className="w-full">
                        <AccordionItem value="agenda" className="border-none">
                          <AccordionTrigger className="text-sm py-2 hover:no-underline">
                            <div className="flex items-center gap-2">
                              <BookOpen className="h-4 w-4 text-primary" />
                              <span>Session Agenda: {agenda.agenda_title}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-4 pt-2">
                              <div className="flex items-start gap-2">
                                <Target className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                                <div>
                                  <p className="text-xs font-medium text-muted-foreground uppercase">Objective</p>
                                  <p className="text-sm text-foreground">{agenda.objective}</p>
                                </div>
                              </div>
                              
                              <div>
                                <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Session Steps</p>
                                <ul className="space-y-1">
                                  {(agenda.agenda_steps as string[]).map((step, i) => (
                                    <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                                      <span className="w-5 h-5 rounded-full bg-primary/10 flex items-center justify-center text-xs font-medium text-primary shrink-0">
                                        {i + 1}
                                      </span>
                                      {step}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {agenda.guided_exercise && (
                                <div className="p-3 bg-accent/50 rounded-lg">
                                  <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Guided Exercise</p>
                                  <p className="text-sm text-foreground">{agenda.guided_exercise}</p>
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      </Accordion>
                    )}

                    <div className="flex flex-wrap gap-2">
                      {status === 'active' ? (
                        <>
                          <a href={circle.meeting_link} target="_blank" rel="noopener noreferrer">
                            <Button variant="hero" size="sm">
                              <ExternalLink className="h-4 w-4" />
                              Join Meeting
                            </Button>
                          </a>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleLeaveCircle(circle.id)}
                            disabled={loading}
                          >
                            <UserMinus className="h-4 w-4" />
                            Leave Circle
                          </Button>
                          <Dialog open={reportDialogOpen && reportingCircle === circle.id} onOpenChange={(open) => {
                            setReportDialogOpen(open);
                            if (open) setReportingCircle(circle.id);
                          }}>
                            <DialogTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <AlertTriangle className="h-4 w-4" />
                                Report Issue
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
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => handleLeaveCircle(circle.id)}
                          disabled={loading}
                        >
                          <UserMinus className="h-4 w-4" />
                          Leave Waitlist
                        </Button>
                      ) : (
                        <Button 
                          variant={isFull ? 'secondary' : 'hero'} 
                          size="sm"
                          onClick={() => handleJoinCircle(circle.id)}
                          disabled={loading || hasRiskFlag || (hasActiveCircle() && !isFull)}
                        >
                          <UserPlus className="h-4 w-4" />
                          {isFull ? 'Join Waitlist' : 'Join Circle'}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </main>

      <GetHelpButton fixed />
      <Footer />
    </div>
  );
}
