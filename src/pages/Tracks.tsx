import { SplashScreen } from '@/components/SplashScreen';
import { useEffect, useState, useCallback, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth';
import { supabase } from '@/integrations/supabase/client';
import { MobileBottomNav } from '@/components/MobileBottomNav';
import { DesktopShell } from '@/components/layout/DesktopShell';
import { toast } from '@/hooks/use-toast';

import {
  ModuleFeedback,
  GuidedPracticeTimer,
  TrackCompletionScreen,
  
  MilestoneModal,
  TracksHeader,
  TrackDetailView,
  ModuleView,
} from '@/components/tracks';
import type { Track, Module, Completion, TrackProgress, ViewState } from '@/components/tracks';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PAGE_META } from '@/config/pageMeta';
import { useAchievements } from '@/hooks/useAchievements';
import { AchievementUnlockModal } from '@/components/achievements';
import { useTheraMoment } from '@/components/feedback/TheraMoment';
import { useSmartBack } from '@/hooks/useSmartBack';
import { useActionCompletion } from '@/hooks/useActionCompletion';
import { createProgrammePositionSaver, programmeLessonIndex } from '@/lib/programmePosition';

// Get the start of the current week (Monday)
const getWeekStart = () => {
  const now = new Date();
  const day = now.getDay();
  const diff = now.getDate() - day + (day === 0 ? -6 : 1);
  const monday = new Date(now.setDate(diff));
  monday.setHours(0, 0, 0, 0);
  return monday.toISOString().split('T')[0];
};

export default function Tracks() {
  const { t } = useTranslation('tracks');
  usePageMeta(PAGE_META.tracks);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [modules, setModules] = useState<Module[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [selectedTrack, setSelectedTrack] = useState<Track | null>(null);
  const [selectedModule, setSelectedModule] = useState<Module | null>(null);
  const [hasRiskFlag, setHasRiskFlag] = useState(false);
  const [trackProgress, setTrackProgress] = useState<TrackProgress | null>(null);
  const [helpfulActions, setHelpfulActions] = useState<string[]>([]);
  
  const [bookmarkedModules, setBookmarkedModules] = useState<Set<string>>(new Set());
  const [milestoneToShow, setMilestoneToShow] = useState<25 | 50 | 75 | 100 | null>(null);
  
  // View state
  const [viewState, setViewState] = useState<ViewState>('tracks-list');
  const [recommendedTrack, setRecommendedTrack] = useState<Track | null>(null);
  // My programme = the one course the person is actively taking.
  // undefined = still loading, null = none started yet.
  const [activeTrackId, setActiveTrackId] = useState<string | null | undefined>(undefined);
  const autoOpenedRef = useRef(true); // My programme now lists every started course
  type Started = { track_id: string; last_module_id: string | null; last_lesson_index: number; last_active_at: string | null };
  const [started, setStarted] = useState<Started[]>([]);
  const [resumeLessonIndex, setResumeLessonIndex] = useState(0);
  const positionSaver = useRef(createProgrammePositionSaver(async (position) => {
    const { error } = await supabase.from('user_track_progress')
      .update({ last_module_id: position.moduleId, last_lesson_index: position.lessonIndex, last_active_at: new Date().toISOString() })
      .eq('user_id', position.userId).eq('track_id', position.trackId);
    if (error) throw error;
  }));

  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { checkAndUnlockAchievements, newlyUnlocked, dismissNewlyUnlocked } = useAchievements();
  const { trigger: triggerThera } = useTheraMoment();
  const { goBack } = useSmartBack('/dashboard');
  const { logCompletion, logOutcome } = useActionCompletion();
  // True when the current track/module view was opened via a ?trackId= deep link,
  // so back should leave the page instead of showing the tracks list.
  const deepLinkedRef = useRef(false);
  const deepLinkedModuleRef = useRef(false);

  const fetchData = async () => {
    // Five independent queries — run them together instead of one after
    // another.
    const [
      { data: trackData },
      { data: moduleData },
      { data: completionData },
      { data: flagData },
      { data: bookmarkData },
    ] = await Promise.all([
      supabase.from('tracks').select('*').order('name'),
      // Lesson text is fetched only when a lesson opens, so the programme list opens quickly.
      supabase.from('modules').select('id, track_id, title, order_index, status, created_at, time_anchor, supports_silent_mode').eq('status', 'published').order('order_index'),
      supabase.from('module_completions').select('module_id').eq('user_id', user!.id),
      supabase.from('risk_flags').select('id').eq('user_id', user!.id).eq('resolved', false).limit(1),
      supabase.from('user_module_bookmarks').select('module_id').eq('user_id', user!.id).not('module_id', 'is', null),
    ]);
    const { data: startedRows } = await supabase
      .from('user_track_progress')
      .select('track_id, is_active, last_module_id, last_lesson_index, last_active_at')
      .eq('user_id', user!.id)
      .order('last_active_at', { ascending: false, nullsFirst: false });
    const rows = (startedRows ?? []) as (Started & { is_active: boolean })[];
    // Only courses the person actually opened a page of.
    const opened = rows.filter((r) => r.last_module_id || (completionData ?? []).some((c) => (moduleData ?? []).some((m) => m.id === c.module_id && m.track_id === r.track_id)));
    setStarted(opened);
    setActiveTrackId(rows.find((r) => r.is_active)?.track_id ?? null);

    if (trackData) setTracks(trackData);
    if (moduleData) setModules(moduleData as unknown as Module[]);
    if (completionData) setCompletions(completionData);
    setHasRiskFlag(flagData && flagData.length > 0);
    if (bookmarkData) {
      setBookmarkedModules(new Set(bookmarkData.map(b => b.module_id).filter((id): id is string => id !== null)));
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

    if (data && data.is_active) {
      setTrackProgress(data as TrackProgress);
    } else if (data) {
      // Returning to a paused track makes it the one active track again;
      // the database pauses whichever track was active before.
      const { data: resumed } = await supabase
        .from('user_track_progress')
        .update({ is_active: true, last_active_at: new Date().toISOString() })
        .eq('id', data.id)
        .select()
        .single();
      setTrackProgress((resumed ?? data) as TrackProgress);
    } else {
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

  useEffect(() => {
    if (!authLoading && !user) {
      navigate('/auth');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- async fetch-on-mount; setState calls inside fetchData run after its awaited Supabase calls resolve, not synchronously in this effect
      fetchData();
    }
  }, [user]);

  // Handle deep linking: ?trackId=... opens the track, +&moduleId=... opens a lesson.
  useEffect(() => {
    const moduleId = searchParams.get('moduleId');
    const requestedModule = moduleId ? modules.find((m) => m.id === moduleId) : undefined;
    const trackId = searchParams.get('trackId') ?? requestedModule?.track_id;

    if (!trackId || tracks.length === 0) return;
    const track = tracks.find(t => t.id === trackId);
    if (!track) return;

    if (moduleId) {
      if (modules.length === 0) return;
      const module = modules.find(m => m.id === moduleId);
      if (!module) return;
      setSearchParams({}, { replace: true });
      deepLinkedRef.current = true;
      deepLinkedModuleRef.current = true;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- syncing selection + clearing the deep-link URL param together; a genuine external-sync effect, not state derivable during render
      setSelectedTrack(track);
      fetchHelpfulActions(track.id);
      // Create/resume the owned progress row before the reader can save a page.
      void Promise.all([fetchTrackProgress(track.id), loadFullModule(module)]).then(([, fullModule]) => {
        const saved = started.find(row => row.track_id === track.id && row.last_module_id === module.id);
        setResumeLessonIndex(saved?.last_lesson_index ?? 0);
        setSelectedModule(fullModule);
        setViewState('module-view');
      });
      return;
    }

    setSearchParams({}, { replace: true });
    deepLinkedRef.current = true;
    deepLinkedModuleRef.current = false;
    setSelectedTrack(track);
    fetchTrackProgress(track.id);
    fetchHelpfulActions(track.id);
    setViewState('track-detail');
  }, [tracks, modules, searchParams]);

  // Without a deep link, open the active course straight away.
  useEffect(() => {
    if (autoOpenedRef.current || activeTrackId === undefined || tracks.length === 0) return;
    if (searchParams.get('trackId') || searchParams.get('moduleId')) return;
    autoOpenedRef.current = true;
    const track = activeTrackId ? tracks.find((t) => t.id === activeTrackId) : undefined;
    if (!track) return;
    deepLinkedRef.current = true; // Back leaves My programme rather than showing a list
    deepLinkedModuleRef.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time open of the loaded active course
    setSelectedTrack(track);
    fetchTrackProgress(track.id);
    fetchHelpfulActions(track.id);
    setViewState('track-detail');
  }, [activeTrackId, tracks, searchParams]);

  const getTrackModules = useCallback((trackId: string) => {
    return modules.filter((m) => m.track_id === trackId);
  }, [modules]);

  const getTrackProgress = useCallback((trackId: string) => {
    const trackModules = getTrackModules(trackId);
    if (trackModules.length === 0) return 0;
    const completed = trackModules.filter((m) => 
      completions.some((c) => c.module_id === m.id)
    ).length;
    return Math.round((completed / trackModules.length) * 100);
  }, [getTrackModules, completions]);

  const isModuleCompleted = useCallback((moduleId: string) => {
    return completions.some((c) => c.module_id === moduleId);
  }, [completions]);

  const handleSelectTrack = async (track: Track) => {
    deepLinkedRef.current = false;
    deepLinkedModuleRef.current = false;
    setSelectedTrack(track);

    await fetchTrackProgress(track.id);
    await fetchHelpfulActions(track.id);
    setViewState('track-detail');
  };

  const fullModules = useRef(new Map<string, Module>());
  const loadFullModule = async (module: Module): Promise<Module> => {
    const cached = fullModules.current.get(module.id);
    if (cached) return cached;
    const { data } = await supabase.from('modules').select('*').eq('id', module.id).maybeSingle();
    const full = (data as Module | null) ?? module;
    fullModules.current.set(module.id, full);
    return full;
  };

  const handleStartModule = async (lightModule: Module, explicitIndex?: number) => {
    const module = await loadFullModule(lightModule);
    const lessonIndex = programmeLessonIndex(module.id, started.find(row => row.track_id === module.track_id), explicitIndex);
    deepLinkedModuleRef.current = false;
    setResumeLessonIndex(lessonIndex);
    setSelectedModule(module);
    setViewState('module-view');
    if (user) {
      await positionSaver.current({ userId: user.id, trackId: module.track_id, moduleId: module.id, lessonIndex })
        .catch(() => toast({ title: 'Your place could not be saved', description: 'Check your connection before leaving this lesson.', variant: 'destructive' }));
    }
  };

  const saveLessonIndex = useCallback((index: number) => {
    if (!user || !selectedModule) return;
    void positionSaver.current({ userId: user.id, trackId: selectedModule.track_id, moduleId: selectedModule.id, lessonIndex: index })
      .catch(() => toast({ title: 'Your place could not be saved', description: 'Check your connection before leaving this lesson.', variant: 'destructive' }));
    setStarted((prev) => prev.map((r) => r.track_id === selectedModule.track_id ? { ...r, last_module_id: selectedModule.id, last_lesson_index: index } : r));
  }, [user, selectedModule]);

  /** Continue a course exactly where it was left. */
  const resumeTrack = async (row: Started) => {
    const track = tracks.find((t) => t.id === row.track_id);
    if (!track) return;
    deepLinkedRef.current = false;
    setSelectedTrack(track);
    await fetchTrackProgress(track.id);
    void fetchHelpfulActions(track.id);
    const trackModules = getTrackModules(track.id);
    const module = trackModules.find((m) => m.id === row.last_module_id)
      ?? trackModules.find((m) => !completions.some((c) => c.module_id === m.id));
    if (module) {
      const index = module.id === row.last_module_id ? row.last_lesson_index : 0;
      await handleStartModule(module, index);
    } else {
      setViewState('track-detail');
    }
  };

  const handleCompleteModule = async (moduleId: string) => {
    if (!user || !selectedModule || !selectedTrack) return;

    const trackModules = getTrackModules(selectedModule.track_id);
    const oldCompletedCount = trackModules.filter(m => 
      completions.some(c => c.module_id === m.id)
    ).length;
    const oldProgress = Math.round((oldCompletedCount / trackModules.length) * 100);

    const { error: completionError } = await supabase
      .from('module_completions')
      .upsert({
        user_id: user.id,
        module_id: moduleId
      });
    if (completionError) {
      toast({ title: t('page.saveProgressError'), variant: 'destructive' });
      return;
    }

    const newCompletions = [...completions, { module_id: moduleId }];
    setCompletions(newCompletions);
    triggerThera('module_completed');

    const completedCount = trackModules.filter(m =>
      newCompletions.some(c => c.module_id === m.id)
    ).length;
    const newProgress = Math.round((completedCount / trackModules.length) * 100);

    // Check achievements for module and track completions
    const { count: totalModuleCount } = await supabase
      .from('module_completions')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', user.id);

    const isTrackComplete = completedCount === trackModules.length;
    
    // Count how many tracks the user has completed
    let trackCompleteCount = 0;
    if (isTrackComplete) {
      const allTracks = tracks;
      for (const track of allTracks) {
        const tModules = modules.filter(m => m.track_id === track.id);
        const tCompleted = tModules.filter(m => 
          newCompletions.some(c => c.module_id === m.id)
        ).length;
        if (tCompleted === tModules.length && tModules.length > 0) {
          trackCompleteCount++;
        }
      }
    }

    await checkAndUnlockAchievements({
      moduleCount: totalModuleCount || 0,
      trackComplete: trackCompleteCount,
    });

    const milestones = [25, 50, 75, 100] as const;
    for (const milestone of milestones) {
      if (oldProgress < milestone && newProgress >= milestone) {
        setMilestoneToShow(milestone);
        break;
      }
    }

    if (completedCount === trackModules.length) {
      findRecommendedTrack();
      setViewState('track-completion');
    } else {
      setViewState('module-feedback');
    }
  };

  const handleModuleFeedback = async (response: 'yes' | 'somewhat' | 'no') => {
    if (!user || !selectedModule) return;

    const { error: feedbackError } = await supabase
      .from('module_feedback')
      .insert({
        user_id: user.id,
        module_id: selectedModule.id,
        response,
      });
    if (feedbackError) {
      toast({ title: t('page.saveFeedbackError'), variant: 'destructive' });
      return;
    }

    try {
      const completionId = await logCompletion({
        actionTitle: selectedModule.title,
        actionSource: 'track_module',
        sourceId: selectedModule.id,
        checkinId: null,
        focusArea: selectedTrack?.name ?? null,
        route: selectedTrack ? `/tracks?trackId=${selectedTrack.id}` : null,
      });
      if (completionId) {
        await logOutcome(completionId, {
          foundHelpful: response === 'yes' ? true : response === 'no' ? false : null,
        });
      }
    } catch {/* silent */}

    if (response === 'yes' && selectedModule.minimum_viable_action) {
      await supabase
        .from('user_helpful_actions')
        .insert({
          user_id: user.id,
          module_id: selectedModule.id,
          action_text: selectedModule.minimum_viable_action,
        });
    }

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
      if (trackProgress?.pacing_mode === 'stabilize' && currentIndex > 0) {
        // eslint-disable-next-line react-hooks/purity -- only ever invoked from event handlers (handleModuleFeedback, handleSkipFeedback), never during render
        if (Math.random() < 0.5) {
          // eslint-disable-next-line react-hooks/purity -- only ever invoked from event handlers (handleModuleFeedback, handleSkipFeedback), never during render
          const earlierIndex = Math.floor(Math.random() * currentIndex);
          void handleStartModule(trackModules[earlierIndex], 0);
          return;
        }
      }
      
      void handleStartModule(trackModules[currentIndex + 1], 0);
    } else {
      findRecommendedTrack();
      setViewState('track-completion');
    }
  };

  const findRecommendedTrack = () => {
    const otherTracks = tracks.filter(t => 
      t.id !== selectedTrack?.id && getTrackProgress(t.id) < 100
    );
    
    if (otherTracks.length > 0) {
      const unstarted = otherTracks.filter(t => getTrackProgress(t.id) === 0);
      setRecommendedTrack(unstarted.length > 0 ? unstarted[0] : otherTracks[0]);
    } else {
      setRecommendedTrack(null);
    }
  };

  const [practiceExercise, setPracticeExercise] = useState<{ name: string; purpose?: string; instructions: string[] | string } | null>(null);
  const handleSilentTimer = (exercise?: { name: string; purpose?: string; instructions: string[] | string }) => {
    setPracticeExercise(exercise ?? null);
    setViewState('silent-timer');
  };

  const handleSilentTimerComplete = () => {
    setViewState('module-view');
  };

  const handleTrackCompletionAction = (action: 'repeat' | 'next' | 'circle') => {
    if (action === 'repeat') {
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
        <SplashScreen />
      </div>
    );
  }

  // Milestone modal
  const getMilestoneTrackInfo = () => {
    if (!selectedTrack) return { completedModules: 0, totalModules: 0 };
    const trackModules = getTrackModules(selectedTrack.id);
    const completedCount = trackModules.filter(m => isModuleCompleted(m.id)).length;
    return { completedModules: completedCount, totalModules: trackModules.length };
  };

  // Track Completion Screen
  // A ?trackId= / ?moduleId= deep link is still resolving: show a quiet
  // cream frame rather than flashing the full list of guided tracks first.
  if (viewState === 'tracks-list' && (activeTrackId === undefined || (activeTrackId && !autoOpenedRef.current) || searchParams.get('trackId') || searchParams.get('moduleId'))) {
    return <div className="min-h-screen bg-background" aria-busy="true" />;
  }

  if (viewState === 'track-completion' && selectedTrack) {
    return (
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
        allComplete={getTrackModules(selectedTrack.id).length > 0 && getTrackModules(selectedTrack.id).every((m) => isModuleCompleted(m.id))}
      />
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
            exercise={practiceExercise ?? undefined}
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

  // Module View
  if (viewState === 'module-view' && selectedModule && selectedTrack) {
    return (
      <>
        <ModuleView
          key={selectedModule.id}
          track={selectedTrack}
          module={selectedModule}
          trackModules={getTrackModules(selectedTrack.id)}
          trackProgress={trackProgress}
          helpfulActions={helpfulActions}
          bookmarkedModules={bookmarkedModules}
          hasRiskFlag={hasRiskFlag}
          isCompleted={isModuleCompleted(selectedModule.id)}
          initialLessonIndex={resumeLessonIndex}
          onLessonIndexChange={saveLessonIndex}
          onBack={() => {
            if (deepLinkedModuleRef.current) {
              deepLinkedModuleRef.current = false;
              deepLinkedRef.current = false;
              goBack('/dashboard');
              return;
            }
            setSelectedModule(null);
            setViewState('track-detail');
          }}
          onComplete={() => handleCompleteModule(selectedModule.id)}
          onSilentTimer={handleSilentTimer}
          onBookmarkToggle={(isBookmarked) => {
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
        {milestoneToShow !== null && (
          <MilestoneModal
            onClose={() => setMilestoneToShow(null)}
            milestone={milestoneToShow}
            trackName={selectedTrack.name}
            {...getMilestoneTrackInfo()}
          />
        )}
      </>
    );
  }

  // Track Detail View
  if (viewState === 'track-detail' && selectedTrack) {
    return (
      <>
        <TrackDetailView
          track={selectedTrack}
          modules={getTrackModules(selectedTrack.id)}
          trackProgress={trackProgress}
          progress={getTrackProgress(selectedTrack.id)}
          hasRiskFlag={hasRiskFlag}
          isModuleCompleted={isModuleCompleted}
          onBack={() => {
            if (deepLinkedRef.current) {
              deepLinkedRef.current = false;
              goBack('/dashboard');
              return;
            }
            setSelectedTrack(null);
            setViewState('tracks-list');
          }}
          onStartModule={handleStartModule}
        />
        {milestoneToShow !== null && (
          <MilestoneModal
            onClose={() => setMilestoneToShow(null)}
            milestone={milestoneToShow}
            trackName={selectedTrack.name}
            {...getMilestoneTrackInfo()}
          />
        )}
      </>
    );
  }

  // Tracks List View
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <DesktopShell className="flex flex-col flex-1">
      <TracksHeader />

      <main className="flex-1 container mx-auto px-4 py-8 pb-36 md:pb-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-light tracking-tight text-foreground">My programme</h1>
          </div>

          {hasRiskFlag && (
            <div className="mb-6 p-4 bg-destructive/10 border border-destructive/30 rounded-lg">
              <p className="text-sm text-destructive">
                {t('page.riskFlagNotice')}
              </p>
            </div>
          )}

          {started.length > 0 ? (
            <section aria-labelledby="my-programmes-heading">
              <h2 id="my-programmes-heading" className="sr-only">Programmes you've started</h2>
              <ul className="space-y-3">
                {started.map((row) => {
                  const track = tracks.find((t) => t.id === row.track_id);
                  if (!track) return null;
                  const pct = getTrackProgress(track.id);
                  const lastModule = modules.find((m) => m.id === row.last_module_id);
                  return (
                    <li key={row.track_id}>
                      <button
                        type="button"
                        onClick={() => resumeTrack(row)}
                        className="w-full rounded-2xl border border-card-border/70 bg-card p-5 text-left transition-colors hover:border-primary/40"
                      >
                        <div className="flex items-baseline justify-between gap-3">
                          <p className="font-display text-xl text-foreground">{track.name}</p>
                          <span className="shrink-0 text-sm text-muted-foreground">{pct === 100 ? 'Finished' : `${pct}%`}</span>
                        </div>
                        <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
                          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                        </div>
                        <p className="mt-3 text-sm text-muted-foreground">
                          {lastModule ? `Continue: ${lastModule.title}, page ${row.last_lesson_index + 1}` : 'Continue where you left off'}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
              <Button variant="outline" className="mt-6" onClick={() => navigate('/library?section=programmes')}>
                Browse more programmes
              </Button>
            </section>
          ) : (
          <section className="rounded-3xl border border-card-border/70 bg-card p-6 sm:p-8">
            <h2 className="font-display text-2xl text-foreground">You haven't started a programme yet</h2>
            <p className="mt-2 text-muted-foreground leading-relaxed">
              A programme is a short course you follow lesson by lesson. Choose one in the Library and it will appear here, so you can pick up where you left off.
            </p>
            <Button className="mt-6" onClick={() => navigate('/library?section=programmes')}>
              Browse programmes
            </Button>
          </section>
          )}
        </div>
      </main>
      </DesktopShell>

      <MobileBottomNav />

      {/* Achievement Unlock Modal */}
      <AchievementUnlockModal
        achievement={newlyUnlocked}
        onClose={dismissNewlyUnlocked}
      />
    </div>
  );
}
