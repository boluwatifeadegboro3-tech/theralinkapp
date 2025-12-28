import { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, BookOpen, Brain, Users, HeartHandshake, ChevronRight, CheckCircle2, Lock, ArrowLeft, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { GetHelpButton } from '@/components/GetHelpButton';
import { Footer } from '@/components/Footer';

interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
}

interface Module {
  id: string;
  track_id: string;
  title: string;
  content_text: string;
  exercise_text: string;
  order_index: number;
  status: string;
}

interface Completion {
  module_id: string;
}

const iconMap: Record<string, any> = {
  heart: Heart,
  brain: Brain,
  users: Users,
  'heart-handshake': HeartHandshake,
  'book-open': BookOpen,
};

// Check if track is the depression/low mood track
const isDepressionTrack = (trackName: string) => {
  return trackName.toLowerCase().includes('depression') || 
         trackName.toLowerCase().includes('low mood');
};

export default function Tracks() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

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

  const fetchData = async () => {
    // Fetch tracks
    const { data: trackData } = await supabase
      .from('tracks')
      .select('*')
      .order('name');

    if (trackData) setTracks(trackData);

    // Fetch published modules
    const { data: moduleData } = await supabase
      .from('modules')
      .select('*')
      .eq('status', 'published')
      .order('order_index');

    if (moduleData) setModules(moduleData);

    // Fetch user's completions
    const { data: completionData } = await supabase
      .from('module_completions')
      .select('module_id')
      .eq('user_id', user!.id);

    if (completionData) setCompletions(completionData);

    // Check for risk flags
    const { data: flagData } = await supabase
      .from('risk_flags')
      .select('id')
      .eq('user_id', user!.id)
      .eq('resolved', false)
      .limit(1);

    setHasRiskFlag(flagData && flagData.length > 0);
  };

  const getTrackModules = (trackId: string) => {
    return modules.filter((m) => m.track_id === trackId);
  };

  const getTrackProgress = (trackId: string) => {
    const trackModules = getTrackModules(trackId);
    if (trackModules.length === 0) return 0;
    const completed = trackModules.filter((m) => 
      completions.some((c) => c.module_id === m.id)
    ).length;
    return Math.round((completed / trackModules.length) * 100);
  };

  const isModuleCompleted = (moduleId: string) => {
    return completions.some((c) => c.module_id === moduleId);
  };

  const handleCompleteModule = async (moduleId: string) => {
    if (!user) return;

    await supabase
      .from('module_completions')
      .upsert({
        user_id: user.id,
        module_id: moduleId
      });

    setCompletions([...completions, { module_id: moduleId }]);
    
    // Move to next module or back to track
    const trackModules = getTrackModules(selectedModule!.track_id);
    const currentIndex = trackModules.findIndex((m) => m.id === moduleId);
    
    if (currentIndex < trackModules.length - 1) {
      setSelectedModule(trackModules[currentIndex + 1]);
    } else {
      setSelectedModule(null);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Module View
  if (selectedModule && selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const currentIndex = trackModules.findIndex((m) => m.id === selectedModule.id);
    const isCompleted = isModuleCompleted(selectedModule.id);

    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => setSelectedModule(null)}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {selectedTrack.name}
          </button>

          <Card className="animate-scale-in">
            <CardHeader>
              <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                <span>{selectedTrack.name}</span>
                <span>•</span>
                <span>Module {currentIndex + 1} of {trackModules.length}</span>
              </div>
              <CardTitle className="text-2xl">{selectedModule.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="prose prose-sm max-w-none">
                <p className="text-foreground leading-relaxed">{selectedModule.content_text}</p>
              </div>

              <div className="p-4 bg-accent/50 rounded-lg">
                <h4 className="font-semibold text-accent-foreground mb-2">Today's Exercise</h4>
                <p className="text-sm text-accent-foreground">{selectedModule.exercise_text}</p>
              </div>

              {isCompleted ? (
                <div className="flex items-center gap-2 text-success">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">Completed</span>
                </div>
              ) : (
                <Button 
                  variant="hero" 
                  className="w-full"
                  onClick={() => handleCompleteModule(selectedModule.id)}
                  disabled={hasRiskFlag}
                >
                  Mark as Complete
                  <CheckCircle2 className="h-4 w-4" />
                </Button>
              )}

              {currentIndex < trackModules.length - 1 && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => setSelectedModule(trackModules[currentIndex + 1])}
                >
                  Next Module
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </CardContent>
          </Card>
        </div>
        <GetHelpButton fixed />
      </div>
    );
  }

  // Track Detail View
  if (selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const Icon = iconMap[selectedTrack.icon] || BookOpen;

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 py-8 px-4">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => setSelectedTrack(null)}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Tracks
            </button>

            <div className="mb-8 animate-fade-in">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-7 w-7 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{selectedTrack.name}</h1>
                  <p className="text-muted-foreground">{trackModules.length} modules</p>
                </div>
              </div>
              <p className="text-muted-foreground mb-4">{selectedTrack.description}</p>
              
              {/* Safety note for depression track */}
              {isDepressionTrack(selectedTrack.name) && (
                <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-foreground font-medium">Important Safety Note</p>
                    <p className="text-sm text-muted-foreground">
                      If you are in crisis or thinking about self-harm, please use the{' '}
                      <Link to="/get-help" className="text-primary underline hover:no-underline">Get Help Now</Link>{' '}
                      page for immediate support.
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-3">
                <Progress value={getTrackProgress(selectedTrack.id)} className="flex-1" />
                <span className="text-sm font-medium text-foreground">
                  {getTrackProgress(selectedTrack.id)}%
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {trackModules.map((module, index) => {
                const isCompleted = isModuleCompleted(module.id);
                const isLocked = hasRiskFlag;

                return (
                  <Card 
                    key={module.id}
                    className={`cursor-pointer transition-all hover:shadow-medium animate-slide-up ${
                      isCompleted ? 'bg-success/5 border-success/30' : ''
                    } ${isLocked ? 'opacity-50' : ''}`}
                    style={{ animationDelay: `${index * 50}ms` }}
                    onClick={() => !isLocked && setSelectedModule(module)}
                  >
                    <CardContent className="p-4 flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                        isCompleted ? 'bg-success text-success-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {isLocked ? (
                          <Lock className="h-4 w-4" />
                        ) : isCompleted ? (
                          <CheckCircle2 className="h-5 w-5" />
                        ) : (
                          <span className="font-semibold">{index + 1}</span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-medium text-foreground truncate">{module.title}</h3>
                      </div>
                      <ChevronRight className="h-5 w-5 text-muted-foreground" />
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
        <GetHelpButton fixed />
        <Footer />
      </div>
    );
  }

  // Tracks List View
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
            <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-2">Guided Tracks</h1>
            <p className="text-muted-foreground">
              Non-clinical self-help modules. Work at your own pace.
            </p>
          </div>

          {hasRiskFlag && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <p className="text-sm text-destructive">
                Access to tracks is temporarily limited. Please visit the{' '}
                <Link to="/get-help" className="underline">Get Help page</Link>.
              </p>
            </div>
          )}

          <div className="grid gap-4">
            {tracks.map((track, index) => {
              const Icon = iconMap[track.icon] || BookOpen;
              const progress = getTrackProgress(track.id);
              const moduleCount = getTrackModules(track.id).length;

              return (
                <Card 
                  key={track.id}
                  className={`cursor-pointer transition-all hover:shadow-medium animate-slide-up ${
                    hasRiskFlag ? 'opacity-50 pointer-events-none' : ''
                  }`}
                  style={{ animationDelay: `${index * 100}ms` }}
                  onClick={() => !hasRiskFlag && setSelectedTrack(track)}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Icon className="h-7 w-7 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-foreground mb-1">{track.name}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-1 mb-2">
                        {track.description}
                      </p>
                      <div className="flex items-center gap-3">
                        <Progress value={progress} className="flex-1 max-w-32" />
                        <span className="text-xs text-muted-foreground">
                          {progress}% • {moduleCount} modules
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground shrink-0" />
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