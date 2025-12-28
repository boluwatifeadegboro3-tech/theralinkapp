import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, BookOpen, Brain, Users, HeartHandshake, ChevronRight, CheckCircle2, Lock, ArrowLeft, AlertTriangle, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { GetHelpButton } from '@/components/GetHelpButton';
import { Footer } from '@/components/Footer';
import {
  CapacitySelector,
  ModuleFeedback,
  SilentSupportTimer,
  OutcomeStatement,
  PastSuccessRecall,
  AdaptivePacingBanner,
  TimeAnchorBadge,
  TrackCompletionScreen,
  WeeklyIntegrationPrompt,
} from '@/components/tracks';

interface Track {
  id: string;
  name: string;
  description: string;
  icon: string;
  track_outcome_statement?: string;
}

interface Module {
  id: string;
  track_id: string;
  title: string;
  content_text: string;
  exercise_text: string;
  order_index: number;
  status: string;
  minimum_viable_action?: string;
  low_energy_option?: string;
  time_anchor?: string;
  supports_silent_mode?: boolean;
}

interface Completion {
  module_id: string;
}

interface TrackProgress {
  id: string;
  track_id: string;
  is_active: boolean;
  low_capacity_count: number;
  skip_count: number;
  negative_feedback_count: number;
  pacing_mode: 'normal' | 'slow' | 'stabilize';
}

interface HelpfulAction {
  action_text: string;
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

// Get the start of the current week (Monday)
const getWeekStart = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split('T')[0];
};

type ViewState = 
  | 'tracks-list'
  | 'track-detail'
  | 'capacity-check'
  | 'module-view'
  | 'silent-timer'
  | 'module-feedback'
  | 'track-completion'
  | 'weekly-integration';

export default function Tracks() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [trackProgress, setTrackProgress] = useState<TrackProgress | null>(null);
  const [helpfulActions, setHelpfulActions] = useState<string[]>([]);
  const [showWeeklyPrompt, setShowWeeklyPrompt] = useState(false);
  
  // Capacity and feedback state
  const [currentCapacity, setCurrentCapacity] = useState<'low' | 'medium' | 'high' | null>(null);
  const [viewState, setViewState] = useState<ViewState>('tracks-list');
  const [recommendedTrack, setRecommendedTrack] = useState<Track | null>(null);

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
      checkWeeklyIntegration();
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

  const checkWeeklyIntegration = async () => {
    if (!user) return;
    
    const weekStart = getWeekStart();
    const { data } = await supabase
      .from('weekly_integration')
      .select('id')
      .eq('user_id', user.id)
      .eq('week_of', weekStart)
      .limit(1);
    
    // Show prompt if no entry for this week
    if (!data || data.length === 0) {
      // Check if user has any completions (returning user)
      const { data: completions } = await supabase
        .from('module_completions')
        .select('id')
        .eq('user_id', user.id)
        .limit(1);
      
      if (completions && completions.length > 0) {
        setShowWeeklyPrompt(true);
      }
    }
  };

  const fetchTrackProgress = async (trackId: string) => {
    if (!user) return;

    const { data } = await supabase
      .from('user_track_progress')
      .select('*')
      .eq('user_id', user.id)
      .eq('track_id', trackId)
      .maybeSingle();

    if (data) {
      setTrackProgress(data as TrackProgress);
    } else {
      // Create new progress entry
      const { data: newProgress } = await supabase
        .from('user_track_progress')
        .insert({
          user_id: user.id,
          track_id: trackId,
          is_active: true,
        })
        .select()
        .single();
      
      if (newProgress) setTrackProgress(newProgress as TrackProgress);
    }
  };

  const fetchHelpfulActions = async (trackId: string) => {
    if (!user) return;

    const trackModules = modules.filter(m => m.track_id === trackId);
    const moduleIds = trackModules.map(m => m.id);

    const { data } = await supabase
      .from('user_helpful_actions')
      .select('action_text')
      .eq('user_id', user.id)
      .in('module_id', moduleIds)
      .order('created_at', { ascending: false })
      .limit(2);

    if (data) {
      setHelpfulActions(data.map(d => d.action_text));
    }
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

  const getOutcomePosition = (trackId: string): 'start' | 'midpoint' | 'completion' | null => {
    const progress = getTrackProgress(trackId);
    if (progress === 0) return 'start';
    if (progress >= 40 && progress <= 60) return 'midpoint';
    if (progress === 100) return 'completion';
    return null;
  };

  const handleSelectTrack = async (track: Track) => {
    setSelectedTrack(track);
    await fetchTrackProgress(track.id);
    await fetchHelpfulActions(track.id);
    setViewState('track-detail');
  };

  const handleStartModule = (module: Module) => {
    setSelectedModule(module);
    setCurrentCapacity(null);
    setViewState('capacity-check');
  };

  const handleCapacitySelect = async (capacity: 'low' | 'medium' | 'high') => {
    setCurrentCapacity(capacity);
    
    // Update track progress with capacity count
    if (user && selectedTrack && trackProgress) {
      const updates: any = { last_active_at: new Date().toISOString() };
      
      if (capacity === 'low') {
        updates.low_capacity_count = (trackProgress.low_capacity_count || 0) + 1;
        
        // Check if we need to enter stabilize mode
        if (updates.low_capacity_count >= 3 || trackProgress.negative_feedback_count >= 2) {
          updates.pacing_mode = 'stabilize';
        }
      } else {
        // Reset low capacity count on medium/high
        if (trackProgress.low_capacity_count > 0) {
          updates.low_capacity_count = Math.max(0, trackProgress.low_capacity_count - 1);
        }
      }

      await supabase
        .from('user_track_progress')
        .update(updates)
        .eq('id', trackProgress.id);

      setTrackProgress({ ...trackProgress, ...updates });
    }

    setViewState('module-view');
  };

  const handleCompleteModule = async (moduleId: string) => {
    if (!user) return;

    await supabase
      .from('module_completions')
      .upsert({
        user_id: user.id,
        module_id: moduleId
      });

    const newCompletions = [...completions, { module_id: moduleId }];
    setCompletions(newCompletions);

    // Check if this completes the track
    const trackModules = getTrackModules(selectedModule!.track_id);
    const completedCount = trackModules.filter(m => 
      newCompletions.some(c => c.module_id === m.id)
    ).length;

    if (completedCount === trackModules.length) {
      // Track completed!
      findRecommendedTrack();
      setViewState('track-completion');
    } else {
      // Show feedback prompt
      setViewState('module-feedback');
    }
  };

  const handleModuleFeedback = async (response: 'yes' | 'somewhat' | 'no') => {
    if (!user || !selectedModule) return;

    // Store feedback
    await supabase
      .from('module_feedback')
      .insert({
        user_id: user.id,
        module_id: selectedModule.id,
        response,
        capacity_level: currentCapacity,
      });

    // If positive feedback, store as helpful action
    if (response === 'yes' && selectedModule.minimum_viable_action) {
      await supabase
        .from('user_helpful_actions')
        .insert({
          user_id: user.id,
          module_id: selectedModule.id,
          action_text: currentCapacity === 'low' && selectedModule.low_energy_option 
            ? selectedModule.low_energy_option 
            : selectedModule.minimum_viable_action,
        });
    }

    // Update negative feedback count if needed
    if (response === 'no' && trackProgress) {
      const newCount = (trackProgress.negative_feedback_count || 0) + 1;
      const updates: any = { negative_feedback_count: newCount };
      
      if (newCount >= 2) {
        updates.pacing_mode = 'slow';
      }
      if (newCount >= 3 || trackProgress.low_capacity_count >= 3) {
        updates.pacing_mode = 'stabilize';
      }

      await supabase
        .from('user_track_progress')
        .update(updates)
        .eq('id', trackProgress.id);

      setTrackProgress({ ...trackProgress, ...updates });
    }

    moveToNextModule();
  };

  const handleSkipFeedback = () => {
    moveToNextModule();
  };

  const moveToNextModule = () => {
    if (!selectedModule || !selectedTrack) return;

    const trackModules = getTrackModules(selectedTrack.id);
    const currentIndex = trackModules.findIndex((m) => m.id === selectedModule.id);

    if (currentIndex < trackModules.length - 1) {
      // If in stabilize mode, maybe go back to an earlier module
      if (trackProgress?.pacing_mode === 'stabilize' && currentIndex > 0) {
        // 50% chance to re-surface earlier module
        if (Math.random() < 0.5) {
          const earlierIndex = Math.floor(Math.random() * currentIndex);
          setSelectedModule(trackModules[earlierIndex]);
          setCurrentCapacity(null);
          setViewState('capacity-check');
          return;
        }
      }
      
      setSelectedModule(trackModules[currentIndex + 1]);
      setCurrentCapacity(null);
      setViewState('capacity-check');
    } else {
      // End of track
      findRecommendedTrack();
      setViewState('track-completion');
    }
  };

  const findRecommendedTrack = () => {
    // Simple recommendation: find a track with 0% progress that isn't the current one
    const otherTracks = tracks.filter(t => 
      t.id !== selectedTrack?.id && getTrackProgress(t.id) < 100
    );
    
    if (otherTracks.length > 0) {
      // Prefer tracks with 0% progress
      const unstarted = otherTracks.filter(t => getTrackProgress(t.id) === 0);
      setRecommendedTrack(unstarted.length > 0 ? unstarted[0] : otherTracks[0]);
    }
  };

  const handleSilentTimer = () => {
    setViewState('silent-timer');
  };

  const handleSilentTimerComplete = () => {
    setViewState('module-view');
  };

  const handleWeeklyIntegration = async (
    source: 'track_action' | 'peer_circle' | 'outside_app',
    note?: string
  ) => {
    if (!user) return;

    const weekStart = getWeekStart();
    await supabase
      .from('weekly_integration')
      .insert({
        user_id: user.id,
        source,
        note,
        week_of: weekStart,
      });

    setShowWeeklyPrompt(false);
  };

  const handleTrackCompletionAction = (action: 'repeat' | 'next' | 'circle') => {
    if (action === 'repeat') {
      // Reset to track detail
      setViewState('track-detail');
    } else if (action === 'next' && recommendedTrack) {
      handleSelectTrack(recommendedTrack);
    } else if (action === 'circle') {
      navigate('/circles');
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  // Weekly Integration Prompt (overlay)
  if (showWeeklyPrompt && viewState === 'tracks-list') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <WeeklyIntegrationPrompt
            onSubmit={handleWeeklyIntegration}
            onDismiss={() => setShowWeeklyPrompt(false)}
          />
        </div>
        <GetHelpButton fixed />
      </div>
    );
  }

  // Track Completion Screen
  if (viewState === 'track-completion' && selectedTrack) {
    return (
      <>
        <TrackCompletionScreen
          completedTrack={selectedTrack}
          recommendedTrack={recommendedTrack || undefined}
          onRepeatLater={() => handleTrackCompletionAction('repeat')}
          onStartNext={(trackId) => {
            const track = tracks.find(t => t.id === trackId);
            if (track) handleSelectTrack(track);
          }}
          onJoinCircle={() => handleTrackCompletionAction('circle')}
          onClose={() => navigate('/dashboard')}
        />
        <GetHelpButton fixed />
      </>
    );
  }

  // Silent Timer View
  if (viewState === 'silent-timer' && selectedModule) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <SilentSupportTimer
            onComplete={handleSilentTimerComplete}
            onCancel={() => setViewState('module-view')}
          />
        </div>
      </div>
    );
  }

  // Capacity Check View
  if (viewState === 'capacity-check' && selectedModule && selectedTrack) {
    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-md mx-auto">
          <button
            onClick={() => {
              setSelectedModule(null);
              setViewState('track-detail');
            }}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {selectedTrack.name}
          </button>

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-foreground mb-1">{selectedModule.title}</h2>
            <p className="text-sm text-muted-foreground">Before we begin...</p>
          </div>

          <CapacitySelector onSelect={handleCapacitySelect} />
        </div>
        <GetHelpButton fixed />
      </div>
    );
  }

  // Module Feedback View
  if (viewState === 'module-feedback' && selectedModule) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <ModuleFeedback
            onSubmit={handleModuleFeedback}
            onSkip={handleSkipFeedback}
          />
        </div>
        <GetHelpButton fixed />
      </div>
    );
  }

  // Module View
  if (viewState === 'module-view' && selectedModule && selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const currentIndex = trackModules.findIndex((m) => m.id === selectedModule.id);
    const isCompleted = isModuleCompleted(selectedModule.id);
    const isLowEnergy = currentCapacity === 'low';
    const actionText = isLowEnergy && selectedModule.low_energy_option 
      ? selectedModule.low_energy_option 
      : selectedModule.minimum_viable_action;

    return (
      <div className="min-h-screen bg-background py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => {
              setSelectedModule(null);
              setViewState('track-detail');
            }}
            className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to {selectedTrack.name}
          </button>

          {/* Adaptive pacing banner */}
          {trackProgress?.pacing_mode && trackProgress.pacing_mode !== 'normal' && (
            <div className="mb-4">
              <AdaptivePacingBanner pacingMode={trackProgress.pacing_mode} />
            </div>
          )}

          {/* Past success recall for returning users */}
          {helpfulActions.length > 0 && currentIndex === 0 && (
            <div className="mb-4">
              <PastSuccessRecall actions={helpfulActions} />
            </div>
          )}

          <Card className="animate-scale-in">
            <CardHeader>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span>{selectedTrack.name}</span>
                  <span>•</span>
                  <span>Module {currentIndex + 1} of {trackModules.length}</span>
                </div>
                {selectedModule.time_anchor && (
                  <TimeAnchorBadge anchor={selectedModule.time_anchor} />
                )}
              </div>
              <CardTitle className="text-2xl">{selectedModule.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="prose prose-sm max-w-none">
                <p className="text-foreground leading-relaxed">{selectedModule.content_text}</p>
              </div>

              {/* Low energy encouragement */}
              {isLowEnergy && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  <p className="text-sm text-foreground italic">
                    If today feels heavy, this still counts.
                  </p>
                </div>
              )}

              {/* Today's small action (MVA) */}
              {actionText && (
                <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="h-4 w-4 text-primary" />
                    <h4 className="font-semibold text-foreground text-sm">Today's small action</h4>
                  </div>
                  <p className="text-sm text-foreground">{actionText}</p>
                </div>
              )}

              {/* Original exercise */}
              {selectedModule.exercise_text && !isLowEnergy && (
                <div className="p-4 bg-accent/50 rounded-lg">
                  <h4 className="font-semibold text-accent-foreground mb-2">Full Exercise</h4>
                  <p className="text-sm text-accent-foreground">{selectedModule.exercise_text}</p>
                </div>
              )}

              {/* Silent support timer button */}
              {selectedModule.supports_silent_mode && (
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={handleSilentTimer}
                >
                  Do this with me (2 minutes)
                </Button>
              )}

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

              {/* Supportive closing text */}
              <p className="text-center text-sm text-muted-foreground">
                Showing up counts. This is enough for today.
              </p>
            </CardContent>
          </Card>
        </div>
        <GetHelpButton fixed />
      </div>
    );
  }

  // Track Detail View
  if (viewState === 'track-detail' && selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const Icon = iconMap[selectedTrack.icon] || BookOpen;
    const outcomePosition = getOutcomePosition(selectedTrack.id);

    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="flex-1 py-8 px-4">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={() => {
                setSelectedTrack(null);
                setViewState('tracks-list');
              }}
              className="flex items-center gap-2 text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Tracks
            </button>

            <div className="mb-6 animate-fade-in">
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

              {/* Outcome statement at key positions */}
              {selectedTrack.track_outcome_statement && outcomePosition && (
                <div className="mb-4">
                  <OutcomeStatement 
                    statement={selectedTrack.track_outcome_statement} 
                    position={outcomePosition}
                  />
                </div>
              )}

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

              {/* Adaptive pacing banner */}
              {trackProgress?.pacing_mode && trackProgress.pacing_mode !== 'normal' && (
                <div className="mb-4">
                  <AdaptivePacingBanner pacingMode={trackProgress.pacing_mode} />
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
                    onClick={() => !isLocked && handleStartModule(module)}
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
                        {module.time_anchor && module.time_anchor !== 'anytime' && (
                          <p className="text-xs text-muted-foreground capitalize">{module.time_anchor} anchor</p>
                        )}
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
            <p className="text-sm text-muted-foreground mt-2">
              Low days count. Showing up counts.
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
                  onClick={() => !hasRiskFlag && handleSelectTrack(track)}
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
