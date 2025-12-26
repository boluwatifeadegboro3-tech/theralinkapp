import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, TrendingUp, BookOpen, Users, CheckCircle2, AlertTriangle, LogOut, User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { GetHelpButton } from '@/components/GetHelpButton';
import { Footer } from '@/components/Footer';

interface CheckIn {
  id: string;
  mood_int: number;
  stress_int: number;
  created_at: string;
}

interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export default function Dashboard() {
  const { user, profile, userRole, loading: authLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [todayCheckedIn, setTodayCheckedIn] = useState(false);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
      return;
    }
    if (!authLoading && profile && !profile.onboarding_completed) {
      navigate('/onboarding');
      return;
    }
  }, [user, profile, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    // Fetch last 7 days of check-ins
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const { data: checkInData } = await supabase
      .from('check_ins')
      .select('*')
      .eq('user_id', user!.id)
      .gte('created_at', sevenDaysAgo.toISOString())
      .order('created_at', { ascending: true });

    if (checkInData) {
      setCheckIns(checkInData);
      // Check if checked in today
      const today = new Date().toDateString();
      const todayCheckIn = checkInData.find(
        (c) => new Date(c.created_at).toDateString() === today
      );
      setTodayCheckedIn(!!todayCheckIn);
    }

    // Fetch tracks
    const { data: trackData } = await supabase
      .from('tracks')
      .select('*')
      .order('name');

    if (trackData) {
      setTracks(trackData);
    }

    // Check for active risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('id')
      .eq('user_id', user!.id)
      .eq('resolved', false)
      .limit(1);

    setHasRiskFlag(flagData && flagData.length > 0);
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  if (authLoading || !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2">
            <Heart className="h-7 w-7 text-primary" />
            <span className="text-xl font-bold text-foreground">THERALINK</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to="/tracks" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Tracks
            </Link>
            <Link to="/circles" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Circles
            </Link>
            <Link to="/get-help" className="text-sm text-muted-foreground hover:text-primary transition-colors">
              Get Help
            </Link>
            {(userRole === 'moderator' || userRole === 'admin') && (
              <Link to="/moderator" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Moderation
              </Link>
            )}
            {userRole === 'admin' && (
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                Admin
              </Link>
            )}
          </nav>
          <div className="flex items-center gap-3">
            <GetHelpButton size="sm" />
            <Link to="/profile">
              <Button variant="ghost" size="icon">
                <User className="h-5 w-5" />
              </Button>
            </Link>
            <Button variant="ghost" size="icon" onClick={handleSignOut}>
              <LogOut className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1 container mx-auto px-4 py-8">
        {/* Risk Flag Warning */}
        {hasRiskFlag && (
          <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-destructive">Your access is currently limited</p>
              <p className="text-sm text-destructive/80">
                Based on your recent check-in, we've temporarily limited some features for your safety.
                Please visit the <Link to="/get-help" className="underline">Get Help page</Link> or contact support.
              </p>
            </div>
          </div>
        )}

        {/* Greeting */}
        <div className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
            {greeting()}, {profile.nickname || 'there'}
          </h1>
          <p className="text-muted-foreground">
            {todayCheckedIn 
              ? "You've checked in today. Keep up the great work!"
              : "Start your day with a quick check-in."
            }
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Daily Check-in Card */}
          <Card className={`md:col-span-2 lg:col-span-1 border-2 transition-colors ${
            todayCheckedIn ? 'border-success/30 bg-success/5' : 'border-primary/30 bg-primary/5'
          }`}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle2 className={`h-5 w-5 ${todayCheckedIn ? 'text-success' : 'text-primary'}`} />
                Daily Check-in
              </CardTitle>
              <CardDescription>
                {todayCheckedIn 
                  ? "You've completed today's check-in"
                  : "Take 60 seconds to reflect on how you're feeling"
                }
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link to="/check-in">
                <Button 
                  variant={todayCheckedIn ? 'outline' : 'hero'} 
                  className="w-full"
                  disabled={hasRiskFlag}
                >
                  {todayCheckedIn ? 'View Check-in' : 'Start Check-in'}
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Mood Trend Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                7-Day Trend
              </CardTitle>
              <CardDescription>Your mood and stress over time</CardDescription>
            </CardHeader>
            <CardContent>
              {checkIns.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Mood</span>
                    <span className="font-semibold text-foreground">
                      {(checkIns.reduce((acc, c) => acc + c.mood_int, 0) / checkIns.length).toFixed(1)}/10
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Avg Stress</span>
                    <span className="font-semibold text-foreground">
                      {(checkIns.reduce((acc, c) => acc + c.stress_int, 0) / checkIns.length).toFixed(1)}/10
                    </span>
                  </div>
                  <div className="flex gap-1 mt-4">
                    {checkIns.slice(-7).map((c, i) => (
                      <div
                        key={c.id}
                        className="flex-1 rounded-full bg-primary/20"
                        style={{ height: `${c.mood_int * 4}px` }}
                        title={`Mood: ${c.mood_int}`}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  Complete your first check-in to see trends.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Guided Tracks Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-primary" />
                Guided Tracks
              </CardTitle>
              <CardDescription>Self-help modules at your own pace</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mb-4">
                {tracks.slice(0, 2).map((track) => (
                  <div key={track.id} className="flex items-center gap-2 text-sm">
                    <div className="w-2 h-2 rounded-full bg-primary" />
                    <span className="text-foreground">{track.name}</span>
                  </div>
                ))}
              </div>
              <Link to="/tracks">
                <Button variant="soft" className="w-full" disabled={hasRiskFlag}>
                  View All Tracks
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Peer Circles Card */}
          <Card className="md:col-span-2 lg:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Peer Circles
              </CardTitle>
              <CardDescription>Moderated group support sessions</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Join a circle to connect with others on similar journeys. 
                All sessions are moderated for safety.
              </p>
              <Link to="/circles">
                <Button variant="soft" className="w-full" disabled={hasRiskFlag}>
                  Browse Circles
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>

      <GetHelpButton fixed />
      <Footer />
    </div>
  );
}