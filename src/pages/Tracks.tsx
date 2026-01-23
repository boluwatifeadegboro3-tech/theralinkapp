import { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { BookOpen, Brain, Users, HeartHandshake, ChevronRight, CheckCircle2, Lock, ArrowLeft, AlertTriangle, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TheralinkLogo } from '@/components/TheralinkLogo';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { useSubscription } from '@/hooks/useSubscription';
import { SubscriptionCard } from '@/components/subscription/SubscriptionCard';

import { MobileBottomNav } from '@/components/MobileBottomNav';
import { EmergencyRegulationButton } from '@/components/emergency';
import {
  ModuleFeedback,
  GuidedPracticeTimer,
  OutcomeStatement,
  PastSuccessRecall,
  AdaptivePacingBanner,
  TimeAnchorBadge,
  TrackCompletionScreen,
  WeeklyIntegrationPrompt,
  ModuleContent,
  TrackIntro,
  TrackProgressBar,
  MilestoneModal,
  BookmarkButton,
  TrackToolsSection,
} from '@/components/tracks';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';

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

// Check if track is addiction-related
const isAddictionTrack = (trackName: string) => {
  return trackName.toLowerCase().includes('addiction') || 
         trackName.toLowerCase().includes('compulsive');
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
  | 'module-view'
  | 'silent-timer'
  | 'module-feedback'
  | 'track-completion'
  | 'weekly-integration';

export default function Tracks() {
  usePageMeta(PAGE_META.tracks);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [trackProgress, setTrackProgress] = useState<TrackProgress | null>(null);
  const [helpfulActions, setHelpfulActions] = useState<string[]>([]);
  const [showWeeklyPrompt, setShowWeeklyPrompt] = useState(false);
  const [bookmarkedModules, setBookmarkedModules] = useState<Set<string>>(new Set());
  const [milestoneToShow, setMilestoneToShow] = useState<25 | 50 | 75 | 100 | null>(null);
  const [previousProgress, setPreviousProgress] = useState<number>(0);
  
  // View state
  const [viewState, setViewState] = useState<ViewState>('tracks-list');
  const [recommendedTrack, setRecommendedTrack] = useState<Track | null>(null);

  const { user, userRole, loading: authLoading } = useAuth();
  const { isPremium, loading: subscriptionLoading } = useSubscription();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();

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

  // Handle deep linking from dashboard "Continue" button
  useEffect(() => {
    const trackId = searchParams.get('trackId');
    const moduleId = searchParams.get('moduleId');
    
    if (trackId && moduleId && tracks.length > 0 && modules.length > 0) {
      const track = tracks.find(t => t.id === trackId);
      const module = modules.find(m => m.id === moduleId);
      
      if (track && module) {
        // Clear URL params to prevent re-triggering
        setSearchParams({});
        
        // Navigate directly to the module
        setSelectedTrack(track);
        fetchTrackProgress(track.id);
        fetchHelpfulActions(track.id);
        setSelectedModule(module);
        setViewState('module-view');
      }
    }
  }, [tracks, modules, searchParams]);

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

    // Fetch user's bookmarks
    const { data: bookmarkData } = await supabase
      .from('user_module_bookmarks')
      .select('module_id')
      .eq('user_id', user!.id);

    if (bookmarkData) {
      setBookmarkedModules(new Set(bookmarkData.map(b => b.module_id)));
    }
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

  const handleStartModule = async (module: Module) => {
    setSelectedModule(module);
    
    // Update last active timestamp
    if (user && selectedTrack && trackProgress) {
      await supabase
        .from('user_track_progress')
        .update({ last_active_at: new Date().toISOString() })
        .eq('id', trackProgress.id);
    }
    
    setViewState('module-view');
  };

  const handleCompleteModule = async (moduleId: string) => {
    if (!user || !selectedModule) return;

    // Calculate progress before completion
    const trackModules = getTrackModules(selectedModule.track_id);
    const oldCompletedCount = trackModules.filter(m => 
      completions.some(c => c.module_id === m.id)
    ).length;
    const oldProgress = Math.round((oldCompletedCount / trackModules.length) * 100);

    await supabase
      .from('module_completions')
      .upsert({
        user_id: user.id,
        module_id: moduleId
      });

    const newCompletions = [...completions, { module_id: moduleId }];
    setCompletions(newCompletions);

    // Check if this completes the track
    const completedCount = trackModules.filter(m => 
      newCompletions.some(c => c.module_id === m.id)
    ).length;
    const newProgress = Math.round((completedCount / trackModules.length) * 100);

    // Check for milestone achievements
    const milestones = [25, 50, 75, 100] as const;
    for (const milestone of milestones) {
      if (oldProgress < milestone && newProgress >= milestone) {
        setMilestoneToShow(milestone);
        break;
      }
    }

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
      });

    // If positive feedback, store as helpful action
    if (response === 'yes' && selectedModule.minimum_viable_action) {
      await supabase
        .from('user_helpful_actions')
        .insert({
          user_id: user.id,
          module_id: selectedModule.id,
          action_text: selectedModule.minimum_viable_action,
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
          setViewState('module-view');
          return;
        }
      }
      
      setSelectedModule(trackModules[currentIndex + 1]);
      setViewState('module-view');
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
              <CardTitle>Guided Tracks are a Premium Feature</CardTitle>
              <CardDescription>
                Unlock all guided self-help tracks with structured modules to help you build lasting skills.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="text-left space-y-2 mb-6">
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  6+ structured learning tracks
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Expert-designed modules
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Progress tracking & milestones
                </li>
                <li className="flex items-center gap-2 text-sm">
                  <span className="text-primary">✓</span>
                  Personalized pacing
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

  // Calculate track info for milestone modal
  const getMilestoneTrackInfo = () => {
    if (!selectedTrack) return { completedModules: 0, totalModules: 0 };
    const trackModules = getTrackModules(selectedTrack.id);
    const completedCount = trackModules.filter(m => isModuleCompleted(m.id)).length;
    return { completedModules: completedCount, totalModules: trackModules.length };
  };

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
      </>
    );
  }

  // Guided Practice Timer View
  if (viewState === 'silent-timer' && selectedModule) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="max-w-md w-full">
          <GuidedPracticeTimer
            onComplete={handleSilentTimerComplete}
            onCancel={() => setViewState('module-view')}
            exerciseText={selectedModule.exercise_text}
            duration={120}
          />
        </div>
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
      </div>
    );
  }

  // Module View with education + solution structure
  if (viewState === 'module-view' && selectedModule && selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const currentIndex = trackModules.findIndex((m) => m.id === selectedModule.id);
    const isCompleted = isModuleCompleted(selectedModule.id);

    // Education + Solution structure
    const whyThisHappens = selectedModule.content_text || '';
    const todaysAction = selectedModule.minimum_viable_action || '';
    const lowEnergyOption = selectedModule.low_energy_option;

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
                <div className="flex items-center gap-2">
                  {selectedModule.time_anchor && (
                    <TimeAnchorBadge anchor={selectedModule.time_anchor} />
                  )}
                  <BookmarkButton
                    moduleId={selectedModule.id}
                    isBookmarked={bookmarkedModules.has(selectedModule.id)}
                    onToggle={(isBookmarked) => {
                      setBookmarkedModules(prev => {
                        const newSet = new Set(prev);
                        if (isBookmarked) {
                          newSet.add(selectedModule.id);
                        } else {
                          newSet.delete(selectedModule.id);
                        }
                        return newSet;
                      });
                    }}
                  />
                </div>
              </div>
              <CardTitle className="text-2xl">{selectedModule.title}</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Education + Solution module content structure */}
              <ModuleContent
                whyThisHappens={whyThisHappens}
                todaysAction={todaysAction}
                lowEnergyOption={lowEnergyOption}
                timeAnchor={selectedModule.time_anchor}
              />

              {/* Silent support timer button */}
              {selectedModule.supports_silent_mode && (
                <Button
                  variant="outline"
                  className="w-full mt-6 gap-2"
                  onClick={handleSilentTimer}
                >
                  <span className="inline-block w-2 h-2 rounded-full bg-primary animate-pulse" />
                  Practice with Guidance (2 min)
                </Button>
              )}

              <div className="mt-6">
                {isCompleted ? (
                  <div className="flex items-center gap-2 text-success justify-center">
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
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Track Detail View
  if (viewState === 'track-detail' && selectedTrack) {
    const trackModules = getTrackModules(selectedTrack.id);
    const Icon = iconMap[selectedTrack.icon] || BookOpen;
    const outcomePosition = getOutcomePosition(selectedTrack.id);
    const progress = getTrackProgress(selectedTrack.id);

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

              {/* Track Intro - "What this track helps with" */}
              {progress === 0 && (
                <div className="mb-4">
                  <TrackIntro 
                    trackName={selectedTrack.name}
                    outcomeStatement={selectedTrack.track_outcome_statement}
                  />
                </div>
              )}

              {/* Outcome statement at key positions (midpoint/completion) */}
              {selectedTrack.track_outcome_statement && outcomePosition && outcomePosition !== 'start' && (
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

              {/* Safety note for addiction track */}
              {isAddictionTrack(selectedTrack.name) && (
                <div className="mb-4 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-start gap-3">
                  <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-foreground font-medium">Important Note</p>
                    <p className="text-sm text-muted-foreground">
                      This track supports self-help alongside recovery, not as a replacement for professional treatment. 
                      Some addictions require medical supervision for safe withdrawal. If you need specialised support, 
                      please seek help from a qualified provider or visit the{' '}
                      <Link to="/get-help" className="text-primary underline hover:no-underline">Get Help</Link> page.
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

              <TrackProgressBar 
                progress={getTrackProgress(selectedTrack.id)} 
                totalModules={trackModules.length}
                completedModules={trackModules.filter(m => isModuleCompleted(m.id)).length}
                showLabel
                size="md"
              />
            </div>

            {/* Track-specific tools section */}
            <TrackToolsSection trackName={selectedTrack.name} />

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
                        <TrackProgressBar 
                          progress={progress} 
                          showMilestones={false}
                          size="sm" 
                          className="flex-1 max-w-32" 
                        />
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

      <MobileBottomNav />

      {/* Milestone Modal */}
      {milestoneToShow && selectedTrack && (
        <MilestoneModal
          milestone={milestoneToShow}
          trackName={selectedTrack.name}
          completedModules={getMilestoneTrackInfo().completedModules}
          totalModules={getMilestoneTrackInfo().totalModules}
          onClose={() => setMilestoneToShow(null)}
        />
      )}
      <EmergencyRegulationButton />
    </div>
  );
}
